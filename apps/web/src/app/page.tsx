"use client";

import { useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4010";

interface GeneratedReply {
  angle: string;
  text: string;
  rationale: string;
  engagementScore?: number;
  signals?: {
    likeScore: number;
    replyScore: number;
    repostScore: number;
    bookmarkScore: number;
    copyScore: number;
    clarityScore: number;
    hookScore: number;
    relevanceScore: number;
    authenticityScore: number;
  };
}

interface GenerateResult {
  requestId: string;
  replies: GeneratedReply[];
  meta: { model: string; durationMs: number; pipelineMs?: number; candidatesGenerated?: number; candidatesFiltered?: number; candidatesScored?: number };
}

const ANGLE_LABELS: Record<string, string> = {
  insightful: "Insightful",
  witty: "Witty",
  contrarian_respectful: "Contrarian"
};

const ANGLE_COLORS: Record<string, string> = {
  insightful: "#1b4fd8",
  witty: "#148a5a",
  contrarian_respectful: "#d8841f"
};

export default function Home() {
  const [tweetText, setTweetText] = useState("");
  const [authorHandle, setAuthorHandle] = useState("");
  const [userId, setUserId] = useState("user_dev");
  const [tone, setTone] = useState("professional");
  const [audience, setAudience] = useState("general");
  const [result, setResult] = useState<GenerateResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  async function handleGenerate() {
    if (!tweetText.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await fetch(`${API}/api/v1/content/reply/generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": userId.trim() || "user_dev"
        },
        body: JSON.stringify({
          context: {
            postText: tweetText.trim(),
            authorHandle: authorHandle.trim() || undefined
          },
          personaOverride: { tone, audience }
        })
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error?.message ?? "Request failed");
      }
      setResult(await res.json());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }

  function copyText(text: string, id: string) {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 1800);
  }

  return (
    <main className="app-main">
      <section className="hero">
        <h1>Generate Replies That Sound Human, Sharp, and Native to X</h1>
        <p>
          Drop in a post and instantly get three distinct reply angles tuned to your tone and audience.
          Built for fast iteration, not bland generic output.
        </p>
        <div className="hero-tags">
          <span className="hero-tag">Insightful lane</span>
          <span className="hero-tag">Witty lane</span>
          <span className="hero-tag">Contrarian lane</span>
        </div>
      </section>

      <section className="grid-two">
        <div className="panel">
          <h2 className="section-title">Compose Request</h2>
          <p className="section-copy">Give the model context and constraints before generating replies.</p>

          <div className="field">
            <label>Tweet to reply to</label>
            <textarea
              className="textarea"
              value={tweetText}
              onChange={(e) => setTweetText(e.target.value)}
              placeholder="Paste the tweet text here..."
            />
          </div>

          <div className="form-inline">
            <div className="field">
              <label>Author Handle</label>
              <input
                className="input"
                value={authorHandle}
                onChange={(e) => setAuthorHandle(e.target.value)}
                placeholder="@username"
              />
            </div>
            <div className="field">
              <label>Tone</label>
              <select className="select" value={tone} onChange={(e) => setTone(e.target.value)}>
                <option value="professional">Professional</option>
                <option value="casual">Casual</option>
                <option value="bold">Bold</option>
                <option value="witty">Witty</option>
                <option value="contrarian">Contrarian</option>
              </select>
            </div>
            <div className="field">
              <label>Audience</label>
              <select className="select" value={audience} onChange={(e) => setAudience(e.target.value)}>
                <option value="general">General</option>
                <option value="builders">Builders</option>
                <option value="founders">Founders</option>
                <option value="creators">Creators</option>
              </select>
            </div>
          </div>

          <div className="field">
            <label>User Id (local auth)</label>
            <input
              className="input"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              placeholder="user_dev"
            />
          </div>

          <button className="cta" onClick={handleGenerate} disabled={!tweetText.trim() || loading || !userId.trim()}>
            {loading ? "Generating..." : "Generate Reply Set"}
          </button>

          <div className="meta-strip">Endpoint: {API}/api/v1/content/reply/generate</div>
        </div>

        <div className="panel">
          <h2 className="section-title">Generated Options</h2>
          <p className="section-copy">Each card includes final copy and rationale for the angle.</p>

          {error && <div className="error-banner">{error}</div>}

          {!result && !error && (
            <p className="section-copy">No replies yet. Submit a tweet to render suggestions here.</p>
          )}

          {result && (
            <>
              <div className="meta-strip" style={{ marginBottom: "10px" }}>
                {result.meta.durationMs}ms | model: {result.meta.model}
              </div>
              <div className="result-list">
                {result.replies.map((reply, idx) => {
                  const color = ANGLE_COLORS[reply.angle] ?? "#1b4fd8";
                  const copiedId = `reply-${idx}`;
                  return (
                    <article className="reply-card" key={copiedId} style={{ borderLeftColor: color }}>
                      <div className="reply-head">
                        <span className="reply-chip" style={{ color, background: `${color}1A` }}>
                          {ANGLE_LABELS[reply.angle] ?? reply.angle}
                        </span>
                        <button
                          className={`ghost-btn ${copied === copiedId ? "active" : ""}`}
                          onClick={() => copyText(reply.text, copiedId)}
                        >
                          {copied === copiedId ? "Copied" : "Copy"}
                        </button>
                      </div>
                      <p style={{ fontSize: "15px", lineHeight: 1.55, marginBottom: "8px" }}>{reply.text}</p>
                      <p style={{ color: "#5a6988", fontSize: "12px" }}>Why: {reply.rationale}</p>
                    </article>
                  );
                })}
              </div>
              <div className="link-row">
                <a className="text-link" href="/score">Go to score</a>
                <a className="text-link" href="/optimize">Go to optimize</a>
              </div>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
