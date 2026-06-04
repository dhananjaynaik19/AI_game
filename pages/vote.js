import { useState, useEffect, useRef } from "react";
import Head from "next/head";

const s = {
  page: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "24px",
    background: "var(--bg)",
    position: "relative",
    overflow: "hidden",
  },
  glow: {
    position: "absolute",
    width: 400,
    height: 400,
    borderRadius: "50%",
    background: "radial-gradient(circle, rgba(124,106,255,0.12) 0%, transparent 70%)",
    pointerEvents: "none",
  },
  card: {
    width: "100%",
    maxWidth: 420,
    background: "var(--surface)",
    border: "1px solid var(--border)",
    borderRadius: 20,
    padding: "36px 28px",
    position: "relative",
    zIndex: 1,
  },
  label: {
    fontFamily: "var(--mono)",
    fontSize: 11,
    letterSpacing: "0.12em",
    color: "var(--muted)",
    textTransform: "uppercase",
    marginBottom: 8,
  },
  sentence: {
    fontSize: 22,
    fontWeight: 500,
    lineHeight: 1.4,
    marginBottom: 28,
    minHeight: 32,
    color: "var(--text)",
  },
  accent: { color: "var(--accent)" },
  divider: {
    height: 1,
    background: "var(--border)",
    margin: "24px 0",
  },
  inputWrap: { position: "relative" },
  input: {
    width: "100%",
    background: "var(--surface2)",
    border: "1.5px solid var(--border)",
    borderRadius: 12,
    padding: "14px 18px",
    fontSize: 20,
    fontFamily: "var(--mono)",
    color: "var(--text)",
    outline: "none",
    transition: "border-color 0.2s",
    caretColor: "var(--accent)",
  },
  btn: {
    width: "100%",
    marginTop: 14,
    padding: "15px",
    borderRadius: 12,
    border: "none",
    background: "var(--accent)",
    color: "#fff",
    fontSize: 16,
    fontWeight: 600,
    fontFamily: "var(--sans)",
    cursor: "pointer",
    transition: "opacity 0.15s, transform 0.1s",
  },
  status: {
    marginTop: 18,
    textAlign: "center",
    fontSize: 14,
    fontFamily: "var(--mono)",
    minHeight: 20,
  },
  closedBox: {
    textAlign: "center",
    padding: "24px 0 8px",
  },
  closedIcon: { fontSize: 48, marginBottom: 12 },
  closedText: { fontSize: 18, fontWeight: 500, color: "var(--muted)" },
  roundBadge: {
    display: "inline-block",
    background: "rgba(124,106,255,0.15)",
    color: "var(--accent)",
    borderRadius: 20,
    padding: "4px 12px",
    fontSize: 12,
    fontFamily: "var(--mono)",
    letterSpacing: "0.08em",
    marginBottom: 20,
  },
};

export default function Vote() {
  const [state, setState] = useState(null);
  const [word, setWord] = useState("");
  const [status, setStatus] = useState(null); // null | 'ok' | 'error' | 'closed'
  const [msg, setMsg] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submittedRound, setSubmittedRound] = useState(null);

  const latestVersion = useRef(0);

  useEffect(() => {
    const poll = () =>
      fetch("/api/session", { cache: "no-store" })
        .then((r) => r.json())
        .then((data) => {
          if (!data || !data.stateVersion) return;
          if (data.stateVersion < latestVersion.current) return; // ignore stale
          latestVersion.current = data.stateVersion;
          setState(data);
          if (submittedRound !== null && data.roundNumber !== submittedRound) {
            setSubmitted(false);
            setSubmittedRound(null);
            setStatus(null);
            setWord("");
          }
        })
        .catch(() => {});
    poll();
    const id = setInterval(poll, 1500);
    return () => clearInterval(id);
  }, [submittedRound]);

  const currentSentence = state
    ? [state.openingWord, ...state.sentence].join(" ")
    : "…";

  async function handleSubmit() {
    if (!word.trim()) return;
    const res = await fetch("/api/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "vote", word }),
    });
    const data = await res.json();
    if (data.ok) {
      setStatus("ok");
      setMsg(`"${word.trim().toLowerCase()}" submitted!`);
      setSubmitted(true);
      setSubmittedRound(state.roundNumber);
      setWord("");
    } else {
      setStatus("error");
      setMsg(data.reason || "Something went wrong");
    }
  }

  const roundClosed = state && !state.roundOpen;
  const alreadyVoted = submitted && submittedRound === state?.roundNumber;

  return (
    <>
      <Head>
        <title>Vote — AI Workshop</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <div style={s.page}>
        <div style={{ ...s.glow, top: -100, left: "50%", transform: "translateX(-50%)" }} />
        <div style={s.card}>
          {state && (
            <div style={s.roundBadge}>Round {state.roundNumber}</div>
          )}
          <div style={s.label}>Sentence so far</div>
          <div style={s.sentence}>
            {currentSentence}{" "}
            <span style={s.accent}>▌</span>
          </div>

          <div style={s.divider} />

          {roundClosed ? (
            <div style={s.closedBox}>
              <div style={s.closedIcon}>🔒</div>
              <div style={s.closedText}>Voting is closed</div>
              <div style={{ ...s.label, marginTop: 8, textAlign: "center" }}>
                Wait for the next round
              </div>
            </div>
          ) : alreadyVoted ? (
            <div style={s.closedBox}>
              <div style={s.closedIcon}>✅</div>
              <div style={s.closedText}>Vote submitted!</div>
              <div style={{ ...s.label, marginTop: 8, textAlign: "center" }}>
                Waiting for others…
              </div>
            </div>
          ) : (
            <>
              <div style={s.label}>What comes next?</div>
              <div style={s.inputWrap}>
                <input
                  style={s.input}
                  placeholder="type one word…"
                  value={word}
                  maxLength={32}
                  onChange={(e) => setWord(e.target.value.replace(/\s/g, ""))}
                  onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                  autoFocus
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                />
              </div>
              <button
                style={{ ...s.btn, opacity: word.trim() ? 1 : 0.4 }}
                onClick={handleSubmit}
                disabled={!word.trim()}
              >
                Submit word →
              </button>
              <div
                style={{
                  ...s.status,
                  color:
                    status === "ok"
                      ? "var(--accent3)"
                      : status === "error"
                      ? "var(--accent2)"
                      : "transparent",
                }}
              >
                {msg || "."}
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
