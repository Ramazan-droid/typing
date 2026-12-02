import type { Mode } from "./text";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { auth, db } from "./firebase";

export type TestResult = {
  mode: Mode;
  duration: 15 | 30 | 60;
  wpm: number;
  accuracy: number;
  correctChars: number;
  incorrectChars: number;
  elapsedMs: number;
  finishedAt: number;
};

/**
 * Called once whenever a test finishes.
 * TODO(firebase): write the result to Firestore (e.g. users/{uid}/results)
 * once auth and database are connected. For now this is a no-op.
 */
export async function saveResult(result: TestResult): Promise<void> {
  const user = auth.currentUser;
  if (!user) return; // guests aren't saved
  await addDoc(collection(db, "users", user.uid, "results"), {
    ...result,
    createdAt: serverTimestamp(),
  });
}
