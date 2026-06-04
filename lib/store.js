// In-memory store
// NOTE: On Vercel, multiple serverless instances can exist simultaneously.
// We add a stateVersion (timestamp) so the client can always prefer the freshest response.

const store = {
  openingWord: "The",
  sentence: [],
  votes: {},
  roundOpen: true,
  roundNumber: 1,
  stateVersion: Date.now(),
};

function touch() {
  store.stateVersion = Date.now();
}

export function getState() {
  return {
    ...store,
    votes: { ...store.votes },
    sentence: [...store.sentence],
  };
}

export function submitVote(word) {
  if (!store.roundOpen) return { ok: false, reason: "Round is closed" };
  const clean = word.trim().toLowerCase().replace(/[^a-z']/g, "");
  if (!clean) return { ok: false, reason: "Invalid word" };
  store.votes[clean] = (store.votes[clean] || 0) + 1;
  touch();
  return { ok: true };
}

export function lockRound() {
  store.roundOpen = false;
  touch();
  const entries = Object.entries(store.votes);
  if (entries.length === 0) return null;
  entries.sort((a, b) => b[1] - a[1]);
  return entries[0][0];
}

export function advanceRound(winningWord) {
  store.sentence.push(winningWord);
  store.votes = {};
  store.roundOpen = true;
  store.roundNumber++;
  touch();
}

export function setOpeningWord(word) {
  store.openingWord = word;
  store.sentence = [];
  store.votes = {};
  store.roundOpen = true;
  store.roundNumber = 1;
  touch();
}

export function resetAll() {
  store.openingWord = "The";
  store.sentence = [];
  store.votes = {};
  store.roundOpen = true;
  store.roundNumber = 1;
  touch();
}
