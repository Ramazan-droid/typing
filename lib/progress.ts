import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "./firebase";

export type LearnProgress = Record<number, { stars: number; wpm: number }>;
export type CloudStats = { progress: LearnProgress; gameBest: number };

// One document per user: users/{uid}/stats/learn
const ref = (uid: string) => doc(db, "users", uid, "stats", "learn");

/** Keeps the better stars and WPM for every exercise. */
export function mergeProgress(a: LearnProgress, b: LearnProgress): LearnProgress {
  const out: LearnProgress = { ...a };
  for (const [k, v] of Object.entries(b)) {
    const id = Number(k);
    const cur = out[id];
    out[id] = { stars: Math.max(cur?.stars ?? 0, v.stars), wpm: Math.max(cur?.wpm ?? 0, v.wpm) };
  }
  return out;
}

export async function loadStats(uid: string): Promise<CloudStats> {
  const snap = await getDoc(ref(uid));
  const d = snap.exists() ? snap.data() : {};
  return { progress: (d.progress ?? {}) as LearnProgress, gameBest: Number(d.gameBest ?? 0) };
}

export async function saveStats(uid: string, stats: Partial<CloudStats>): Promise<void> {
  await setDoc(ref(uid), { ...stats, updatedAt: serverTimestamp() }, { merge: true });
}