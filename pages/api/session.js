import { getState, submitVote, lockRound, advanceRound, setOpeningWord, resetAll } from "../../lib/store";

export default function handler(req, res) {
  // Prevent Vercel and browsers from caching API responses
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
  res.setHeader("Pragma", "no-cache");
  res.setHeader("Surrogate-Control", "no-store");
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
      return res.status(200).json({ winner, ...getState() });
    }
    if (action === "advance") {
      advanceRound(req.body.winningWord);
      return res.status(200).json(getState());
    }
    if (action === "setOpening") {
      setOpeningWord(word);
      return res.status(200).json(getState());
    }
    if (action === "reset") {
      resetAll();
      return res.status(200).json(getState());
    }

    return res.status(400).json({ error: "Unknown action" });
  }

  return res.status(405).json({ error: "Method not allowed" });
}
