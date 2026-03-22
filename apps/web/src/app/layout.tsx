import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "ReplyForgeAI — X Reply Engine",
  description: "Generate, score, and optimize X replies with AI"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="site-shell">
          <header className="nav-wrap">
            <nav className="nav">
              <div>
                <div className="brand">ReplyForgeAI</div>
                <div className="brand-sub">Creator Reply Intelligence</div>
              </div>
              <div className="nav-links">
                <Link className="nav-pill" href="/">Generate</Link>
                <Link className="nav-pill" href="/score">Score</Link>
                <Link className="nav-pill" href="/optimize">Optimize</Link>
                <Link className="nav-pill" href="/pricing">Pricing</Link>
              </div>
            </nav>
          </header>
          {children}
        </div>
      </body>
    </html>
  );
}
