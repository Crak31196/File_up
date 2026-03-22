import { supabaseAdmin } from "@replyforgeai/supabase-client";
import { randomBytes, createHash } from "node:crypto";

const X_AUTH_URL = "https://twitter.com/i/oauth2/authorize";
const X_TOKEN_URL = "https://api.twitter.com/2/oauth2/token";
const X_API_BASE = "https://api.twitter.com/2";

// In-memory store for PKCE verifiers and CSRF states (use Redis in production)
const pendingOAuth = new Map<string, { userId: string; codeVerifier: string; expiresAt: number }>();

function generateCodeVerifier(): string {
  return randomBytes(32).toString("base64url");
}

function generateCodeChallenge(verifier: string): string {
  return createHash("sha256").update(verifier).digest("base64url");
}

export class IntegrationsService {
  getXAuthUrl(userId: string): string {
    const codeVerifier = generateCodeVerifier();
    const codeChallenge = generateCodeChallenge(codeVerifier);
    const csrfState = randomBytes(16).toString("hex");

    // Store verifier and userId keyed by CSRF state (expire after 10 minutes)
    pendingOAuth.set(csrfState, {
      userId,
      codeVerifier,
      expiresAt: Date.now() + 10 * 60 * 1000,
    });

    const params = new URLSearchParams({
      response_type: "code",
      client_id: process.env.X_CLIENT_ID || "",
      redirect_uri: process.env.X_REDIRECT_URI || "http://localhost:3000/auth/callback",
      scope: "tweet.read tweet.moderate.write users.read follows.read offline.access",
      state: csrfState,
      code_challenge: codeChallenge,
      code_challenge_method: "S256"
    });

    return `${X_AUTH_URL}?${params.toString()}`;
  }

  async handleXCallback(state: string, code: string) {
    // Validate CSRF state and retrieve stored verifier
    const pending = pendingOAuth.get(state);
    if (!pending) {
      throw new Error("Invalid or expired OAuth state");
    }
    pendingOAuth.delete(state);

    if (Date.now() > pending.expiresAt) {
      throw new Error("OAuth state expired");
    }

    const { userId, codeVerifier } = pending;

    try {
      // Exchange code for access token
      const tokenResponse = await fetch(X_TOKEN_URL, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          grant_type: "authorization_code",
          code,
          client_id: process.env.X_CLIENT_ID || "",
          client_secret: process.env.X_CLIENT_SECRET || "",
          redirect_uri: process.env.X_REDIRECT_URI || "http://localhost:3000/auth/callback",
          code_verifier: codeVerifier
        }).toString()
      });

      if (!tokenResponse.ok) {
        throw new Error(`X token exchange failed: ${tokenResponse.statusText}`);
      }

      const tokens = await tokenResponse.json();

      // Get authenticated user info
      const userResponse = await fetch(`${X_API_BASE}/users/me`, {
        headers: { Authorization: `Bearer ${tokens.access_token}` }
      });

      if (!userResponse.ok) {
        throw new Error(`Failed to fetch X user: ${userResponse.statusText}`);
      }

      const xUser = await userResponse.json();

      // Save connected account
      const { data, error } = await supabaseAdmin
        .from("ConnectedAccount")
        .insert({
          userId,
          provider: "X",
          externalId: xUser.data.id,
          username: xUser.data.username,
          accessToken: tokens.access_token,
          refreshToken: tokens.refresh_token,
          expiresAt: new Date(Date.now() + tokens.expires_in * 1000).toISOString(),
          automationMode: "ASSISTED",
          isActive: true,
          connectedAt: new Date().toISOString()
        })
        .select()
        .single();

      if (error) throw new Error(`Failed to save account: ${error.message}`);

      return {
        success: true,
        account: {
          id: data.id,
          username: data.username,
          provider: "X",
          automationMode: data.automationMode
        }
      };
    } catch (err: any) {
      throw new Error(`X OAuth callback failed: ${err.message}`);
    }
  }

  async getConnectedAccounts(userId: string) {
    const { data, error } = await supabaseAdmin
      .from("ConnectedAccount")
      .select("*")
      .eq("userId", userId)
      .eq("isActive", true);

    if (error) throw new Error(`Failed to get accounts: ${error.message}`);

    return (data || []).map(acc => ({
      id: acc.id,
      provider: acc.provider,
      username: acc.username,
      automationMode: acc.automationMode,
      connectedAt: acc.connectedAt,
      expiresAt: acc.expiresAt
    }));
  }

  async getConnectedAccount(userId: string, accountId: string) {
    const { data, error } = await supabaseAdmin
      .from("ConnectedAccount")
      .select("*")
      .eq("userId", userId)
      .eq("id", accountId)
      .single();

    if (error) throw new Error(`Failed to get account: ${error.message}`);
    return data;
  }

  async updatePermissions(userId: string, accountId: string, input: {
    automationMode: string; // "ASSISTED" | "LIMITED_AUTOMATION" | "FULL_AUTOMATION"
  }) {
    const { data, error } = await supabaseAdmin
      .from("ConnectedAccount")
      .update({
        automationMode: input.automationMode,
        updatedAt: new Date().toISOString()
      })
      .eq("userId", userId)
      .eq("id", accountId)
      .select()
      .single();

    if (error) throw new Error(`Failed to update permissions: ${error.message}`);

    return {
      id: data.id,
      automationMode: data.automationMode,
      updatedAt: data.updatedAt
    };
  }

  async revokeAccount(userId: string, accountId: string) {
    const account = await this.getConnectedAccount(userId, accountId);
    if (!account) throw new Error("Account not found");

    // Revoke token on X
    try {
      await fetch(`${X_API_BASE}/revoke`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          token: account.accessToken,
          client_id: process.env.X_CLIENT_ID || "",
          client_secret: process.env.X_CLIENT_SECRET || ""
        }).toString()
      });
    } catch (err) {
      console.error("Failed to revoke token on X:", err);
    }

    // Mark as inactive in DB
    const { error } = await supabaseAdmin
      .from("ConnectedAccount")
      .update({
        isActive: false,
        revokedAt: new Date().toISOString()
      })
      .eq("userId", userId)
      .eq("id", accountId);

    if (error) throw new Error(`Failed to revoke account: ${error.message}`);
    return true;
  }

  async refreshToken(userId: string, accountId: string) {
    const account = await this.getConnectedAccount(userId, accountId);
    if (!account || !account.refreshToken) throw new Error("No refresh token available");

    try {
      const response = await fetch(X_TOKEN_URL, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          grant_type: "refresh_token",
          refresh_token: account.refreshToken,
          client_id: process.env.X_CLIENT_ID || "",
          client_secret: process.env.X_CLIENT_SECRET || ""
        }).toString()
      });

      if (!response.ok) throw new Error(`Token refresh failed: ${response.statusText}`);

      const tokens = await response.json();

      // Update account with new tokens
      const { data, error } = await supabaseAdmin
        .from("ConnectedAccount")
        .update({
          accessToken: tokens.access_token,
          refreshToken: tokens.refresh_token || account.refreshToken,
          expiresAt: new Date(Date.now() + tokens.expires_in * 1000).toISOString()
        })
        .eq("id", accountId)
        .select()
        .single();

      if (error) throw new Error(`Failed to save refreshed token: ${error.message}`);
      return data;
    } catch (err: any) {
      throw new Error(`Token refresh error: ${err.message}`);
    }
  }
}
