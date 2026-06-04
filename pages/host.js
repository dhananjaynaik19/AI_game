import { useState, useEffect, useRef } from "react";
import Head from "next/head";

export default function Host() {
  const [state, setState] = useState(null);
  const [pending, setPending] = useState(false);
  const [winner, setWinner] = useState(null);
  const [openingInput, setOpeningInput] = useState("");
  const [editingOpening, setEditingOpening] = useState(false);
  const pollRef = useRef(null);
  const latestVersion = useRef(0); // track freshest stateVersion seen

  // Only update state if the incoming data is newer than what we have
  function applyIfFresh(data) {
    if (!data || !data.stateVersion) return;
    if (data.stateVersion >= latestVersion.current) {
      latestVersion.current = data.stateVersion;
      setState(data);
    }
  }

  useEffect(() => {
    const poll = () =>
      fetch("/api/session", { cache: "no-store" })
        .then((r) => r.json())
        .then(applyIfFresh)
        .catch(() => {});
    poll();
    pollRef.current = setInterval(poll, 1000);
    return () => clearInterval(pollRef.current);
  }, []);

  async function api(body) {
    setPending(true);
    const r = await fetch("/api/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await r.json();
    setPending(false);
    applyIfFresh(data);
    return data;
  }

  async function handleLock() {
    const data = await api({ action: "lock" });
    setWinner(data.winner);
  }

  async function handleAdvance() {
    if (!winner) return;
    await api({ action: "advance", winningWord: winner });
    setWinner(null);
  }

  async function handleReset() {
    latestVersion.current = 0;
    await api({ action: "reset" });
    setWinner(null);
  }

  async function handleSetOpening() {
    const w = openingInput.trim();
    if (!w) return;
    latestVersion.current = 0;
    await api({ action: "setOpening", word: w });
    setEditingOpening(false);
    setOpeningInput("");
  }

  const votes = state?.votes || {};
  const sorted = Object.entries(votes).sort((a, b) => b[1] - a[1]);
  const maxVotes = sorted[0]?.[1] || 1;
  const totalVotes = sorted.reduce((s, [, c]) => s + c, 0);
  const sentence = state ? [state.openingWord, ...state.sentence].join(" ") : "";
  const roundOpen = state?.roundOpen;

  const COLORS = [
    "#7c6aff", "#43e8a0", "#ff6b6b", "#ffd166",
    "#06d6a0", "#ff9f1c", "#a0c4ff", "#f72585",
  ];

  return (
    <>
      <Head>
        <title>Host — AI Workshop</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=DM+Sans:wght@300;400;500;600&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        :root {
          --bg: #0a0a0f; --surface: #13131a; --surface2: #1c1c26;
          --border: rgba(255,255,255,0.07); --accent: #7c6aff;
          --accent2: #ff6b6b; --accent3: #43e8a0; --text: #f0eff8;
          --muted: #6e6d82; --mono: 'Space Mono', monospace; --sans: 'DM Sans', sans-serif;
        }
        html, body { height: 100%; background: var(--bg); color: var(--text); font-family: var(--sans); }
        .bar-fill { transition: width 0.5s cubic-bezier(0.4,0,0.2,1); }
        .word-row { transition: all 0.4s ease; }
        .btn { cursor: pointer; border: none; border-radius: 10px; font-family: var(--sans); font-weight: 600; transition: opacity 0.15s, transform 0.1s; }
        .btn:active { transform: scale(0.97); }
        .btn:disabled { opacity: 0.35; cursor: not-allowed; }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
        .live-dot { animation: pulse 1.5s ease-in-out infinite; }
        .fade-up { animation: fadeUp 0.4s ease forwards; }
      `}</style>

      <div style={{ height: "100vh", display: "flex", flexDirection: "column", overflow: "hidden" }}>

        {/* TOP BAR */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "14px 28px", borderBottom: "1px solid var(--border)",
          background: "var(--surface)", flexShrink: 0,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ fontFamily: "var(--mono)", fontSize: 13, color: "var(--accent)" }}>
              AI WORKSHOP
            </div>
            <div style={{
              background: "rgba(124,106,255,0.15)", color: "var(--accent)",
              borderRadius: 20, padding: "3px 10px", fontSize: 11,
              fontFamily: "var(--mono)", letterSpacing: "0.08em",
            }}>
              ROUND {state?.roundNumber || 1}
            </div>
            {roundOpen && (
              <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, color: "var(--accent3)" }}>
                <span className="live-dot" style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--accent3)", display: "inline-block" }} />
                LIVE · {totalVotes} vote{totalVotes !== 1 ? "s" : ""}
              </div>
            )}
          </div>

          {/* Controls */}
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <button className="btn" style={{ padding: "8px 14px", fontSize: 13, background: "var(--surface2)", color: "var(--muted)", border: "1px solid var(--border)" }}
              onClick={() => setEditingOpening(true)}>
              Set opening word
            </button>
            {roundOpen ? (
              <button className="btn" style={{ padding: "8px 20px", fontSize: 14, background: "var(--accent2)", color: "#fff" }}
                disabled={pending || totalVotes === 0} onClick={handleLock}>
                🔒 Lock voting
              </button>
            ) : (
              <button className="btn" style={{ padding: "8px 20px", fontSize: 14, background: "var(--accent3)", color: "#0a0a0f" }}
                disabled={pending || !winner} onClick={handleAdvance}>
                ✓ Accept "{winner}" →
              </button>
            )}
            <button className="btn" style={{ padding: "8px 14px", fontSize: 13, background: "rgba(255,107,107,0.12)", color: "var(--accent2)", border: "1px solid rgba(255,107,107,0.2)" }}
              onClick={handleReset} disabled={pending}>
              Reset
            </button>
          </div>
        </div>

        {/* SENTENCE BAR */}
        <div style={{
          padding: "20px 28px 16px",
          borderBottom: "1px solid var(--border)",
          flexShrink: 0,
          background: "var(--surface)",
        }}>
          <div style={{ fontSize: 11, fontFamily: "var(--mono)", color: "var(--muted)", letterSpacing: "0.1em", marginBottom: 8 }}>
            BUILDING SENTENCE
          </div>
          <div style={{ fontSize: 32, fontWeight: 500, lineHeight: 1.3, letterSpacing: "-0.01em" }}>
            {sentence || "…"}
            {" "}<span style={{ color: "var(--accent)", opacity: 0.8 }}>▌</span>
          </div>
        </div>

        {/* MAIN: chart + winner panel */}
        <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>

          {/* BAR CHART */}
          <div style={{ flex: 1, padding: "24px 28px", overflowY: "auto" }}>
            <div style={{ fontSize: 11, fontFamily: "var(--mono)", color: "var(--muted)", letterSpacing: "0.1em", marginBottom: 20 }}>
              WORD VOTES
            </div>

            {sorted.length === 0 ? (
              <div style={{ textAlign: "center", padding: "60px 0", color: "var(--muted)", fontFamily: "var(--mono)", fontSize: 14 }}>
                Waiting for votes…
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {sorted.map(([word, count], i) => {
                  const pct = (count / maxVotes) * 100;
                  const isWinner = !roundOpen && winner === word;
                  const color = COLORS[i % COLORS.length];
                  return (
                    <div key={word} className="word-row fade-up" style={{
                      display: "flex", alignItems: "center", gap: 16,
                      background: isWinner ? "rgba(67,232,160,0.06)" : "transparent",
                      borderRadius: 10, padding: "6px 10px",
                      border: isWinner ? "1px solid rgba(67,232,160,0.25)" : "1px solid transparent",
                      transition: "all 0.4s",
                    }}>
                      {/* Rank */}
                      <div style={{ fontFamily: "var(--mono)", fontSize: 12, color: "var(--muted)", width: 20, textAlign: "right", flexShrink: 0 }}>
                        {i + 1}
                      </div>
                      {/* Word */}
                      <div style={{
                        fontFamily: "var(--mono)", fontSize: 18, fontWeight: 700,
                        width: 160, flexShrink: 0, color: isWinner ? "var(--accent3)" : "var(--text)",
                      }}>
                        {isWinner && "👑 "}{word}
                      </div>
                      {/* Bar */}
                      <div style={{ flex: 1, height: 28, background: "var(--surface2)", borderRadius: 6, overflow: "hidden" }}>
                        <div className="bar-fill" style={{
                          height: "100%", width: `${pct}%`,
                          background: isWinner ? "var(--accent3)" : color,
                          borderRadius: 6, opacity: isWinner ? 1 : 0.75,
                        }} />
                      </div>
                      {/* Count */}
                      <div style={{ fontFamily: "var(--mono)", fontSize: 16, fontWeight: 700, width: 40, textAlign: "right", flexShrink: 0, color }}>
                        {count}
                      </div>
                      {/* Pct */}
                      <div style={{ fontFamily: "var(--mono)", fontSize: 11, color: "var(--muted)", width: 36, textAlign: "right", flexShrink: 0 }}>
                        {Math.round((count / totalVotes) * 100)}%
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* RIGHT PANEL — QR + status */}
          <div style={{
            width: 260, borderLeft: "1px solid var(--border)",
            padding: "24px 20px", display: "flex", flexDirection: "column", gap: 20,
            flexShrink: 0, overflowY: "auto",
          }}>
            <div>
              <div style={{ fontSize: 11, fontFamily: "var(--mono)", color: "var(--muted)", letterSpacing: "0.1em", marginBottom: 12 }}>
                PARTICIPANTS OPEN
              </div>
              {/* QR code via Google Charts API */}
              <div style={{ background: "#fff", borderRadius: 12, padding: 12, display: "inline-block", marginBottom: 10 }}>
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(
                    typeof window !== "undefined" ? window.location.origin + "/vote" : "/vote"
                  )}`}
                  alt="QR code to vote page"
                  width={180} height={180}
                  style={{ display: "block", borderRadius: 4 }}
                />
              </div>
              <div style={{ fontFamily: "var(--mono)", fontSize: 11, color: "var(--muted)", wordBreak: "break-all" }}>
                {typeof window !== "undefined" ? window.location.origin + "/vote" : "/vote"}
              </div>
            </div>

            <div style={{ height: 1, background: "var(--border)" }} />

            <div>
              <div style={{ fontSize: 11, fontFamily: "var(--mono)", color: "var(--muted)", letterSpacing: "0.1em", marginBottom: 12 }}>
                STATUS
              </div>
              <div style={{
                padding: "12px 14px",
                borderRadius: 10,
                background: roundOpen ? "rgba(67,232,160,0.08)" : "rgba(255,107,107,0.08)",
                border: `1px solid ${roundOpen ? "rgba(67,232,160,0.2)" : "rgba(255,107,107,0.2)"}`,
                fontSize: 13, fontFamily: "var(--mono)",
                color: roundOpen ? "var(--accent3)" : "var(--accent2)",
              }}>
                {roundOpen ? "🟢 Voting open" : `🔴 Locked — winner: "${winner || "—"}"`}
              </div>
            </div>

            <div>
              <div style={{ fontSize: 11, fontFamily: "var(--mono)", color: "var(--muted)", letterSpacing: "0.1em", marginBottom: 8 }}>
                SENTENCE WORDS
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {state && [state.openingWord, ...state.sentence].map((w, i) => (
                  <span key={i} style={{
                    background: "var(--surface2)", border: "1px solid var(--border)",
                    borderRadius: 6, padding: "3px 8px", fontSize: 12,
                    fontFamily: "var(--mono)", color: i === 0 ? "var(--accent)" : "var(--text)",
                  }}>
                    {w}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* OPENING WORD MODAL */}
      {editingOpening && (
        <div style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)",
          display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100,
        }}>
          <div style={{
            background: "var(--surface)", border: "1px solid var(--border)",
            borderRadius: 16, padding: "32px", width: 360,
          }}>
            <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>Set opening word</div>
            <input
              autoFocus
              style={{
                width: "100%", background: "var(--surface2)", border: "1px solid var(--border)",
                borderRadius: 10, padding: "12px 14px", fontSize: 18,
                fontFamily: "var(--mono)", color: "var(--text)", outline: "none",
              }}
              placeholder="The"
              value={openingInput}
              onChange={(e) => setOpeningInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSetOpening()}
            />
            <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
              <button className="btn" style={{ flex: 1, padding: "12px", background: "var(--accent)", color: "#fff", fontSize: 14 }}
                onClick={handleSetOpening}>Set & reset</button>
              <button className="btn" style={{ padding: "12px 16px", background: "var(--surface2)", color: "var(--muted)", fontSize: 14, border: "1px solid var(--border)" }}
                onClick={() => setEditingOpening(false)}>Cancel</button>
            </div>
            <div style={{ marginTop: 12, fontSize: 12, color: "var(--muted)", fontFamily: "var(--mono)" }}>
              ⚠ This will clear all votes and restart from round 1
            </div>
          </div>
        </div>
      )}
    </>
  );
}
