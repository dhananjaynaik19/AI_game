import Head from "next/head";
import Link from "next/link";

export default function Home() {
  return (
    <>
      <Head><title>AI Workshop</title></Head>
      <div style={{
        minHeight: "100vh", display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center", gap: 24,
        fontFamily: "var(--sans)",
      }}>
        <div style={{ fontSize: 13, fontFamily: "var(--mono)", color: "var(--muted)", letterSpacing: "0.15em" }}>
          AI WORKSHOP — SENTENCE BUILDER
        </div>
        <div style={{ display: "flex", gap: 16 }}>
          <Link href="/host" style={{
            padding: "16px 32px", borderRadius: 12, fontSize: 16, fontWeight: 600,
            background: "var(--accent)", color: "#fff", textDecoration: "none",
          }}>
            🎛 Open Host View
          </Link>
          <Link href="/vote" style={{
            padding: "16px 32px", borderRadius: 12, fontSize: 16, fontWeight: 600,
            background: "var(--surface)", color: "var(--text)", textDecoration: "none",
            border: "1px solid var(--border)",
          }}>
            🗳 Open Vote Page
          </Link>
        </div>
        <div style={{ fontSize: 12, color: "var(--muted)", fontFamily: "var(--mono)", textAlign: "center", maxWidth: 400 }}>
          Share <code>/vote</code> (or its QR code) with participants.<br />
          Keep <code>/host</code> on your presenter screen.
        </div>
      </div>
    </>
  );
}
