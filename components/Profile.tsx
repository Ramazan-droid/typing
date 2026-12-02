"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { collection, doc, getDoc, getDocs, limit, orderBy, query, serverTimestamp, setDoc, type Timestamp } from "firebase/firestore";
import { useAuth } from "./AuthProvider";
import { db } from "@/lib/firebase";
import { EXERCISES } from "@/lib/learn";

type Result = { mode: string; duration: number; wpm: number; accuracy: number; createdAt?: Timestamp | null };
type Progress = Record<string, { stars: number; wpm: number }>;
type Status = "loading" | "ready" | "error";

const NAME_MAX = 40;
const BIO_MAX = 200;
const MODE_LABEL: Record<string, string> = { words: "Words", text: "Text", paragraphs: "Paragraphs", custom: "Custom / code" };

export default function Profile() {
  const { user, loading, signOut } = useAuth();
  const router = useRouter();

  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [draftBio, setDraftBio] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const [results, setResults] = useState<Result[]>([]);
  const [progress, setProgress] = useState<Progress>({});
  const [gameBest, setGameBest] = useState(0);
  const [status, setStatus] = useState<Status>("loading");

  // Load everything for this user from Firestore.
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    setStatus("loading");
    (async () => {
      try {
        const [profileSnap, learnSnap, resultsSnap] = await Promise.all([
          getDoc(doc(db, "users", user.uid, "stats", "profile")),
          getDoc(doc(db, "users", user.uid, "stats", "learn")),
          getDocs(query(collection(db, "users", user.uid, "results"), orderBy("createdAt", "desc"), limit(500))),
        ]);
        if (cancelled) return;
        const p = profileSnap.data() ?? {};
        const l = learnSnap.data() ?? {};
        setName(p.name ?? "");
        setBio(p.bio ?? "");
        setProgress((l.progress ?? {}) as Progress);
        setGameBest(Number(l.gameBest ?? 0));
        setResults(resultsSnap.docs.map((d) => d.data() as Result));
        setStatus("ready");
      } catch (e) {
        console.error("Could not load profile", e);
        if (!cancelled) setStatus("error");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const typing = useMemo(() => {
    const best = (list: Result[]) => list.reduce((m, r) => Math.max(m, r.wpm ?? 0), 0);
    return {
      count: results.length,
      best: best(results),
      avgAccuracy: results.length ? Math.round(results.reduce((s, r) => s + (r.accuracy ?? 0), 0) / results.length) : 0,
      byDuration: [15, 30, 60].map((d) => ({ d, best: best(results.filter((r) => r.duration === d)) })),
    };
  }, [results]);

  const learn = useMemo(() => {
    const done = EXERCISES.filter((e) => progress[String(e.id)]);
    const stars = done.reduce((s, e) => s + (progress[String(e.id)]?.stars ?? 0), 0);
    return { done: done.length, total: EXERCISES.length, stars, maxStars: EXERCISES.length * 3 };
  }, [progress]);

  if (loading) return <p className="p-empty">Loading…</p>;

  if (!user) {
    return (
      <div className="profile-empty">
        <h1>Your profile</h1>
        <p>Sign in to see your best scores and your learning progress.</p>
        <Link href="/login" className="primary">
          Sign in
        </Link>
      </div>
    );
  }

  const shownName = name || user.displayName || user.email?.split("@")[0] || "Typist";
  const since = user.metadata.creationTime
    ? new Date(user.metadata.creationTime).toLocaleDateString(undefined, { year: "numeric", month: "long" })
    : "";

  const startEdit = () => {
    setDraftName(name || shownName);
    setDraftBio(bio);
    setSaveError("");
    setEditing(true);
  };

  const save = async () => {
    setSaving(true);
    setSaveError("");
    try {
      const n = draftName.trim().slice(0, NAME_MAX);
      const b = draftBio.trim().slice(0, BIO_MAX);
      await setDoc(doc(db, "users", user.uid, "stats", "profile"), { name: n, bio: b, updatedAt: serverTimestamp() }, { merge: true });
      setName(n);
      setBio(b);
      setEditing(false);
    } catch (e) {
      console.error("Could not save profile", e);
      setSaveError("Could not save. Check your connection and your Firestore rules.");
    } finally {
      setSaving(false);
    }
  };

  const onSignOut = async () => {
    await signOut();
    router.push("/");
  };

  return (
    <div className="profile">
      <section className="p-head">
        <div className="avatar" aria-hidden="true">
          {shownName.charAt(0).toUpperCase()}
        </div>
        <div className="p-info">
          {editing ? (
            <div className="p-form">
              <label>
                Name
                <input value={draftName} maxLength={NAME_MAX} onChange={(e) => setDraftName(e.target.value)} />
              </label>
              <label>
                Description
                <textarea value={draftBio} maxLength={BIO_MAX} onChange={(e) => setDraftBio(e.target.value)} placeholder="Tell us about yourself or your typing goals." />
                <span className="p-count">
                  {draftBio.length}/{BIO_MAX}
                </span>
              </label>
              {saveError && (
                <p className="p-error" role="alert">
                  {saveError}
                </p>
              )}
              <div className="p-actions">
                <button className="primary" onClick={save} disabled={saving || !draftName.trim()}>
                  {saving ? "Saving…" : "Save"}
                </button>
                <button className="p-btn" onClick={() => setEditing(false)} disabled={saving}>
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <>
              <h1>{shownName}</h1>
              <div className="p-meta">
                {user.email}
                {since && ` · Member since ${since}`}
              </div>
              <p className={`p-bio ${bio ? "" : "empty"}`}>{bio || "No description yet."}</p>
              <div className="p-actions">
                <button className="p-btn" onClick={startEdit}>
                  Edit profile
                </button>
              </div>
            </>
          )}
        </div>
      </section>

      {status === "loading" && <p className="p-empty">Loading your stats…</p>}
      {status === "error" && <p className="p-error">Could not load your stats. Check your connection and your Firestore rules, then refresh.</p>}

      {status === "ready" && (
        <>
          <section className="psec">
            <h2>Typing tests</h2>
            {typing.count === 0 ? (
              <p className="p-empty">
                No tests saved yet. <Link href="/practice">Take a typing test</Link> and your best scores will appear here.
              </p>
            ) : (
              <>
                <div className="tiles">
                  <div className="tile main">
                    <span className="v">{typing.best}</span>
                    <span className="l">Best WPM</span>
                  </div>
                  <div className="tile">
                    <span className="v">{typing.count}</span>
                    <span className="l">Tests taken</span>
                  </div>
                  <div className="tile">
                    <span className="v">{typing.avgAccuracy}%</span>
                    <span className="l">Average accuracy</span>
                  </div>
                </div>
                <div className="tiles small">
                  {typing.byDuration.map(({ d, best }) => (
                    <div className="tile" key={d}>
                      <span className="v">{best || "–"}</span>
                      <span className="l">Best WPM in {d}s</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </section>

          <section className="psec">
            <h2>Learning progress</h2>
            <div className="tiles">
              <div className="tile main">
                <span className="v">
                  {learn.done}
                  <small>/{learn.total}</small>
                </span>
                <span className="l">Exercises finished</span>
              </div>
              <div className="tile">
                <span className="v">
                  {learn.stars}
                  <small>/{learn.maxStars}</small>
                </span>
                <span className="l">Stars earned</span>
              </div>
              <div className="tile">
                <span className="v">{gameBest}</span>
                <span className="l">Minigame best</span>
              </div>
            </div>
            <div className="p-bar" role="progressbar" aria-valuenow={learn.done} aria-valuemin={0} aria-valuemax={learn.total} aria-label="Exercises finished">
              <i style={{ width: `${(learn.done / learn.total) * 100}%` }} />
            </div>
            <ul className="p-ex-list">
              {EXERCISES.map((e) => {
                const r = progress[String(e.id)];
                return (
                  <li key={e.id} className={`p-ex-row ${r ? "done" : ""}`}>
                    <span className="pcircle">{r ? "✓" : e.id}</span>
                    <span className="t">{e.title}</span>
                    <span className="pstars" aria-label={r ? `${r.stars} of 3 stars` : "not finished"}>
                      {[1, 2, 3].map((n) => (
                        <span key={n} className={r && n <= r.stars ? "on" : ""}>
                          ★
                        </span>
                      ))}
                    </span>
                    <span className="pwpm">{r ? `${r.wpm} wpm` : "not done"}</span>
                  </li>
                );
              })}
            </ul>
          </section>

          {results.length > 0 && (
            <section className="psec">
              <h2>Recent tests</h2>
              <div className="p-table-wrap">
                <table className="p-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Type</th>
                      <th>Length</th>
                      <th>WPM</th>
                      <th>Accuracy</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.slice(0, 5).map((r, i) => (
                      <tr key={i}>
                        <td>{r.createdAt?.toDate ? r.createdAt.toDate().toLocaleDateString() : "–"}</td>
                        <td>{MODE_LABEL[r.mode] ?? r.mode}</td>
                        <td>{r.duration}s</td>
                        <td>{r.wpm}</td>
                        <td>{r.accuracy}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </>
      )}

      <section className="psec">
        <h2>Account</h2>
        <button className="p-btn" onClick={onSignOut}>
          Sign out
        </button>
      </section>
    </div>
  );
}
