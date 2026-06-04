// In-memory store — persists for the duration of the server process
// On Vercel this lives in a single serverless function instance per region
// which is fine for a single workshop session

const store = {
  openingWord: "The",
  sentence: [],        // committed words so far
  votes: {},           // { word: count } for current round
  roundOpen: true,     // whether voting is currently open
  roundNumber: 1,
};

export function getState() {
  return { ...store, votes: { ...store.votes }, sentence: [...store.sentence] };
}

export function submitVote(word) {
  if (!store.roundOpen) return { ok: false, reason: "Round is closed" };
  const clean = word.trim().toLowerCase().replace(/[^a-z']/g, "");
  if (!clean) return { ok: false, reason: "Invalid word" };
  store.votes[clean] = (store.votes[clean] || 0) + 1;
  return { ok: true };
}

export function lockRound() {
  store.roundOpen = false;
  // Find winner
  const entries = Object.entries(store.votes);
  if (entries.length === 0) return null;
  entries.sort((a, b) => b[1] - a[1]);
  return entries[0][0]; // winning word
}

export function advanceRound(winningWord) {
  store.sentence.push(winningWord);
  store.votes = {};
  store.roundOpen = true;
  store.roundNumber++;
}

export function setOpeningWord(word) {
  store.openingWord = word;
  store.sentence = [];
  store.votes = {};
  store.roundOpen = true;
  store.roundNumber = 1;
}

export function resetAll() {
  store.openingWord = "The";
  store.sentence = [];
  store.votes = {};
  store.roundOpen = true;
  store.roundNumber = 1;
}
