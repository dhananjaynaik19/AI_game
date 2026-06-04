import { getState, submitVote, lockRound, advanceRound, setOpeningWord, resetAll } from "../../lib/store";

export default function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");

  if (req.method === "GET") {
    return res.status(200).json(getState());
  }

  if (req.method === "POST") {
    const { action, word } = req.body || {};

    if (action === "vote") {
      const result = submitVote(word);
      return res.status(result.ok ? 200 : 400).json(result);
    }

    if (action === "lock") {
      const winner = lockRound();
      return res.status(200).json({ winner });
    }

    if (action === "advance") {
      const { winningWord } = req.body;
      advanceRound(winningWord);
      return res.status(200).json({ ok: true });
    }

    if (action === "setOpening") {
      setOpeningWord(word);
      return res.status(200).json({ ok: true });
    }

    if (action === "reset") {
      resetAll();
      return res.status(200).json({ ok: true });
    }

    return res.status(400).json({ error: "Unknown action" });
  }

  return res.status(405).json({ error: "Method not allowed" });
}
