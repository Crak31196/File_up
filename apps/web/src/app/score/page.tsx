"use client";

import { useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4010";

interface ScoreResult {
  requestId: string;
  score: {
    overallScore: number;
    clarityScore: number;
    hookScore: number;
    relevanceScore: number;
    engagementScore: number;
    verdict: "weak" | "average" | "strong" | "excellent";
    rationale: string;
    suggestions: string[];
    improvedReply: string;
    engagementSignals?: {
      predictedLike: number;
      predictedReply: number;
      predictedRepost: number;
      predictedBookmark: number;
      predictedFollow: number;
      authenticityScore: number;
    };
  };
  meta: { model: string; durationMs: number };
}

const VERDICT_CONFIG = {
  weak: { color: "#cb2f44", label: "Weak", bg: "#fff1f4" },
  average: { color: "#d8841f", label: "Average", bg: "#fff6e9" },
  strong: { color: "#1b4fd8", label: "Strong", bg: "#ecf2ff" },
  excellent: { color: "#148a5a", label: "Excellent", bg: "#e9fff4" }
};

function ScoreBar({ label, value }: { label: string; value: number }) {
  const color = value >= 80 ? "#148a5a" : value >= 60 ? "#1b4fd8" : value >= 40 ? "#d8841f" : "#cb2f44";
  return (
    <div className="score-bar">
      <div className="score-top">
        <span>{label}</span>
        <span style={{ color, fontWeight: 700 }}>{value}</span>
      </div>
      <div className="score-track">
        <div className="score-fill" style={{ width: `${value}%`, background: color }} />
      </div>
    </div>
  );
}

export default function ScorePage() {
  const [tweetText, setTweetText] = useState("");
  const [draftReply, setDraftReply] = useState("");
  const [userId, setUserId] = useState("user_dev");
  const [result, setResult] = useState<ScoreResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  async function handleScore() {
    if (!tweetText.trim() || !draftReply.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await fetch(`${API}/api/v1/scoring/reply`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": userId.trim() || "user_dev"
        },
        body: JSON.stringify({
          context: { postText: tweetText.trim() },
          draftReply: draftReply.trim()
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

  function copyImproved() {
    if (result?.score.improvedReply) {
      navigator.clipboard.writeText(result.score.improvedReply);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  }

  return (
    <main className="app-main">
      <section className="hero">
        <h1>Score Any Draft Before You Post</h1>
        <p>Get a breakdown of clarity, hook strength, relevance, and engagement with concrete improvement guidance.</p>
      </section>

      <section className="grid-two">
        <div className="panel">
          <h2 className="section-title">Score Request</h2>
          <p className="section-copy">Submit the source post and your draft. The response returns both diagnostics and a better rewrite.</p>

          <div className="field">
            <label>Original Tweet</label>
            <textarea
              className="textarea"
              value={tweetText}
              onChange={(e) => setTweetText(e.target.value)}
              placeholder="Paste the original tweet..."
            />
          </div>

          <div className="field">
            <label>Your Draft Reply</label>
            <textarea
              className="textarea"
              value={draftReply}
              onChange={(e) => setDraftReply(e.target.value)}
              placeholder="Type your draft reply..."
            />
          </div>

          <div className="field">
            <label>User Id (local auth)</label>
            <input className="input" value={userId} onChange={(e) => setUserId(e.target.value)} placeholder="user_dev" />
          </div>

          <button className="cta" onClick={handleScore} disabled={!tweetText.trim() || !draftReply.trim() || !userId.trim() || loading}>
            {loading ? "Scoring..." : "Score This Reply"}
          </button>
        </div>

        <div className="panel">
          <h2 className="section-title">Scoring Result</h2>
          <p className="section-copy">Verdict label, sub-scores, suggestions, and one improved version.</p>

          {error && <div className="error-banner">{error}</div>}

          {!result && !error && <p className="section-copy">No score yet. Run a request to see diagnostics.</p>}

          {result && (
            <>
              <div style={{ display: "flex", gap: "16px", alignItems: "center", marginBottom: "12px" }}>
                <div style={{ minWidth: "92px", textAlign: "center" }}>
                  <div style={{ fontSize: "48px", fontWeight: 800, lineHeight: 1, color: VERDICT_CONFIG[result.score.verdict].color }}>
                    {result.score.overallScore}
                  </div>
                  <div style={{ fontSize: "12px", color: "#5e6d8d" }}>/100</div>
                </div>
                <div>
                  <span
                    style={{
                      display: "inline-block",
                      fontSize: "12px",
                      fontWeight: 700,
                      padding: "5px 10px",
                      borderRadius: "999px",
                      color: VERDICT_CONFIG[result.score.verdict].color,
                      background: VERDICT_CONFIG[result.score.verdict].bg,
                      marginBottom: "6px"
                    }}
                  >
                    {VERDICT_CONFIG[result.score.verdict].label}
                  </span>
                  <p style={{ color: "#374867", fontSize: "14px" }}>{result.score.rationale}</p>
                </div>
              </div>

              <div style={{ marginBottom: "12px" }}>
                <ScoreBar label="Clarity" value={result.score.clarityScore} />
                <ScoreBar label="Hook Strength" value={result.score.hookScore} />
                <ScoreBar label="Relevance" value={result.score.relevanceScore} />
                <ScoreBar label="Engagement" value={Math.min(100, result.score.engagementScore)} />
              </div>

              {result.score.engagementSignals && (
                <div style={{ marginBottom: "16px" }}>
                  <h3 style={{ fontSize: "14px", marginBottom: "8px", color: "#1b4fd8" }}>Predicted Engagement Signals</h3>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "8px" }}>
                    {[
                      { label: "Like", value: result.score.engagementSignals.predictedLike, icon: "♡" },
                      { label: "Reply", value: result.score.engagementSignals.predictedReply, icon: "💬" },
                      { label: "Repost", value: result.score.engagementSignals.predictedRepost, icon: "🔁" },
                      { label: "Bookmark", value: result.score.engagementSignals.predictedBookmark, icon: "🔖" },
                      { label: "Follow", value: result.score.engagementSignals.predictedFollow, icon: "➕" },
                      { label: "Authentic", value: result.score.engagementSignals.authenticityScore, icon: "✓" },
                    ].map((s) => (
                      <div key={s.label} style={{
                        padding: "8px 10px",
                        borderRadius: "8px",
                        background: s.value > 0.5 ? "#e9fff4" : s.value > 0.3 ? "#f7f9fc" : "#fff6f0",
                        textAlign: "center",
                        fontSize: "12px",
                      }}>
                        <div style={{ fontSize: "16px", marginBottom: "2px" }}>{s.icon}</div>
                        <div style={{ fontWeight: 700, fontSize: "16px", color: s.value > 0.5 ? "#148a5a" : s.value > 0.3 ? "#374867" : "#d8841f" }}>
                          {Math.round(s.value * 100)}%
                        </div>
                        <div style={{ color: "#5e6d8d" }}>{s.label}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div style={{ marginBottom: "12px" }}>
                <h3 style={{ fontSize: "14px", marginBottom: "7px" }}>Improvements</h3>
                <ol style={{ paddingLeft: "20px", color: "#324564" }}>
                  {result.score.suggestions.map((suggestion, idx) => (
                    <li key={idx} style={{ marginBottom: "7px", fontSize: "13px" }}>{suggestion}</li>
                  ))}
                </ol>
              </div>

              <article className="reply-card" style={{ borderLeftColor: "#148a5a", background: "#f2fff9" }}>
                <div className="reply-head">
                  <span className="reply-chip" style={{ color: "#148a5a", background: "#d8f8e9" }}>Improved Reply</span>
                  <button className={`ghost-btn ${copied ? "active" : ""}`} onClick={copyImproved}>
                    {copied ? "Copied" : "Copy"}
                  </button>
                </div>
                <p style={{ fontSize: "14px", color: "#1d523e" }}>{result.score.improvedReply}</p>
              </article>

              <div className="meta-strip">{result.meta.durationMs}ms | model: {result.meta.model}</div>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
