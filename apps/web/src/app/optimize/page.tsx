"use client";

import { useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4010";

interface OptimizeResult {
  requestId: string;
  optimizedReply: { text: string; changeNote: string };
  meta: { model: string; durationMs: number };
}

export default function OptimizePage() {
  const [tweetText, setTweetText] = useState("");
  const [draftReply, setDraftReply] = useState("");
  const [userId, setUserId] = useState("user_dev");
  const [result, setResult] = useState<OptimizeResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  async function handleOptimize() {
    if (!tweetText.trim() || !draftReply.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await fetch(`${API}/api/v1/optimization/reply`, {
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

  function copyResult() {
    if (result?.optimizedReply.text) {
      navigator.clipboard.writeText(result.optimizedReply.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  }

  return (
    <main className="app-main">
      <section className="hero">
        <h1>Optimize a Draft Into a Cleaner, Stronger Reply</h1>
        <p>Compare before vs after instantly, then ship the improved copy or send it to scoring.</p>
      </section>

      <section className="grid-two">
        <div className="panel">
          <h2 className="section-title">Optimize Request</h2>
          <p className="section-copy">Provide source context and draft text. The model rewrites with explicit change notes.</p>

          <div className="field">
            <label>Original Tweet</label>
            <textarea className="textarea" value={tweetText} onChange={(e) => setTweetText(e.target.value)} placeholder="Paste the original tweet..." />
          </div>

          <div className="field">
            <label>Your Draft Reply</label>
            <textarea className="textarea" value={draftReply} onChange={(e) => setDraftReply(e.target.value)} placeholder="Type your draft..." />
          </div>

          <div className="field">
            <label>User Id (local auth)</label>
            <input className="input" value={userId} onChange={(e) => setUserId(e.target.value)} placeholder="user_dev" />
          </div>

          <button className="cta" onClick={handleOptimize} disabled={!tweetText.trim() || !draftReply.trim() || !userId.trim() || loading}>
            {loading ? "Optimizing..." : "Optimize Reply"}
          </button>
        </div>

        <div className="panel">
          <h2 className="section-title">Optimized Output</h2>
          <p className="section-copy">Review the rewritten copy and rationale delta before posting.</p>

          {error && <div className="error-banner">{error}</div>}

          {!result && !error && <p className="section-copy">No optimized result yet. Submit a draft to render output.</p>}

          {result && (
            <>
              <div className="stats-grid" style={{ marginBottom: "12px" }}>
                <article className="reply-card" style={{ borderLeftColor: "#d0d8ec" }}>
                  <div className="reply-chip" style={{ color: "#5d6a86", background: "#eef2fb", marginBottom: "8px", display: "inline-block" }}>Before</div>
                  <p style={{ color: "#4d5f80", fontSize: "13px" }}>{draftReply}</p>
                </article>
                <article className="reply-card" style={{ borderLeftColor: "#148a5a", background: "#f2fff9" }}>
                  <div className="reply-head">
                    <span className="reply-chip" style={{ color: "#148a5a", background: "#d8f8e9" }}>Optimized</span>
                    <button className={`ghost-btn ${copied ? "active" : ""}`} onClick={copyResult}>
                      {copied ? "Copied" : "Copy"}
                    </button>
                  </div>
                  <p style={{ color: "#1d523e", fontSize: "13px" }}>{result.optimizedReply.text}</p>
                </article>
              </div>

              <article className="reply-card" style={{ borderLeftColor: "#1b4fd8" }}>
                <div className="reply-chip" style={{ color: "#1b4fd8", background: "#e2ecff", marginBottom: "8px", display: "inline-block" }}>What changed</div>
                <p style={{ color: "#30415f", fontSize: "13px" }}>{result.optimizedReply.changeNote}</p>
              </article>

              <div className="meta-strip">
                {result.meta.durationMs}ms | model: {result.meta.model} | <a className="text-link" href="/score">Score this output</a>
              </div>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
