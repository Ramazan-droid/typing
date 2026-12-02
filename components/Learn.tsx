"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import KeyboardMap from "./KeyboardMap";
import Minigame from "./Minigame";
import { EXERCISES, FINGERS, fingerOf, generate } from "@/lib/learn";
import { useAuth } from "./AuthProvider";
import { loadStats, saveStats, mergeProgress } from "@/lib/progress";

type Status = "idle" | "running" | "finished";
type Progress = Record<number, { stars: number; wpm: number }>;
const STORE = "keystroke-learn-v1";
const RING = 276.46; // circumference of the result ring (r = 44)

const HOME = [["a", "lp"], ["s", "lr"], ["d", "lm"], ["f", "li"], ["j", "ri"], ["k", "rm"], ["l", "rr"], [";", "rp"]] as const;

const TOPICS = [
  { id: "posture", title: "Sit and place your hands" },
  { id: "keyboard", title: "Meet the keyboard" },
  { id: "homerow", title: "The home row" },
  { id: "rules", title: "Three rules of blind typing" },
] as const;

function Disclosure({
  id,
  title,
  open,
  onToggle,
  small,
  children,
}: {
  id: string;
  title: string;
  open: boolean;
  onToggle: () => void;
  small?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={`disc ${open ? "open" : ""} ${small ? "small" : ""}`}>
      <button className="disc-head" aria-expanded={open} aria-controls={`${id}-body`} onClick={onToggle}>
        <span>{title}</span>
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      <div id={`${id}-body`} className="disc-body" role="region" aria-label={title}>
        <div className="disc-inner">
          <div className="disc-content">{children}</div>
        </div>
      </div>
    </div>
  );
}

export default function Learn() {
  const [focusFinger, setFocusFinger] = useState<string | null>(null);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [gameHelp, setGameHelp] = useState(false);
  const allOpen = TOPICS.every((t) => open[t.id]);
  const toggle = (id: string) => setOpen((o) => ({ ...o, [id]: !o[id] }));
  const setAll = (v: boolean) => setOpen(Object.fromEntries(TOPICS.map((t) => [t.id, v])));
  const D = (id: (typeof TOPICS)[number]["id"], children: React.ReactNode) => (
    <Disclosure id={id} title={TOPICS.find((t) => t.id === id)!.title} open={!!open[id]} onToggle={() => toggle(id)}>
      {children}
    </Disclosure>
  );

  return (
    <div className="learn">
      <header className="learn-head">
        <h1>Learn to touch type</h1>
        <p className="lead">Open any topic when you want to read it, or go straight to the exercises.</p>
        <div className="head-actions">
          <a className="btn-ghost" href="#exercises">
            Jump to the exercises
          </a>
          <button className="btn-ghost" onClick={() => setAll(!allOpen)}>
            {allOpen ? "Collapse all topics" : "Expand all topics"}
          </button>
        </div>
      </header>

      <section className="lsec">
        <div className="acc">
          {D(
            "posture",
            <div className="rows">
              <div className="row"><h3>Sit tall</h3><p>Back straight, feet flat on the floor, and the screen at eye level so your neck stays relaxed.</p></div>
              <div className="row"><h3>Elbows and wrists</h3><p>Elbows bent at about 90 degrees. Keep your wrists straight and floating above the keys, not resting on the desk.</p></div>
              <div className="row"><h3>Curved fingers</h3><p>Curve your fingers as if holding a small ball, and press keys with the fingertips.</p></div>
              <div className="row"><h3>Eyes on the screen</h3><p>Never look down. Trust your fingers and let your mistakes teach you where the keys are.</p></div>
            </div>
          )}
          {D(
            "keyboard",
            <>
              <p className="ltext">
                Every finger owns a column of keys. The colours show which finger presses which key. The three letter rows
                are the top row (reach up), the home row (rest here) and the bottom row (reach down). Click a finger to see
                its keys.
              </p>
              <KeyboardMap focusFinger={focusFinger} />
              <div className="chips">
                {FINGERS.map((f) => (
                  <button
                    key={f.id}
                    className="fchip"
                    aria-pressed={focusFinger === f.id}
                    style={{ "--h": f.hue } as CSSProperties}
                    onClick={() => setFocusFinger(focusFinger === f.id ? null : f.id)}
                  >
                    <i /> {f.label}
                  </button>
                ))}
              </div>
            </>
          )}
          {D(
            "homerow",
            <>
              <p className="ltext">
                Rest your fingers on A S D F and J K L ;. Find the small bumps on F and J with your index fingers: they let
                you find the home row again without looking. Your thumbs rest on the space bar. After every reach, return
                here.
              </p>
              <div className="hr-demo" role="img" aria-label="Eight fingers resting on the home row, tapping one after another">
                <div className="hr-fingers">
                  {HOME.map(([k, id], i) => {
                    const f = FINGERS.find((x) => x.id === id)!;
                    return (
                      <div key={k} className={`fb ${i === 4 ? "gap" : ""}`} style={{ "--h": f.hue, animationDelay: `${i * 0.3}s` } as CSSProperties}>
                        <span>{k.toUpperCase()}</span>
                        <small>{f.label.replace(/^(Left|Right) /, "")}</small>
                      </div>
                    );
                  })}
                </div>
                <div className="hr-thumbs" style={{ "--h": 48 } as CSSProperties}>thumbs on space</div>
              </div>
            </>
          )}
          {D(
            "rules",
            <ol className="steps">
              <li><strong>Eyes on the screen</strong><span>Look at the text you are typing, never at the keys or your hands.</span></li>
              <li><strong>One finger per key</strong><span>Each key has one finger. Using the right one builds speed that lasts.</span></li>
              <li><strong>Return home</strong><span>After every key, bring the finger back to the home row.</span></li>
            </ol>
          )}
        </div>
      </section>

      <section className="lsec" id="exercises">
        <h2>Ten exercises</h2>
        <ExercisePanel />
      </section>

      <section className="lsec" id="minigame">
        <h2>Test minigame: dodge the cannon</h2>
        <Disclosure id="game-help" title="How to play" open={gameHelp} onToggle={() => setGameHelp(!gameHelp)} small>
          <p className="ltext">
            A cannon fires bullets at you. Each bullet carries a short combination taken from the exercises above. Type it
            correctly and your stick figure jumps over the bullet. One wrong key and the bullet hits you. You have three
            lives, the bullets get faster as your score grows, and harder combinations from the later exercises appear the
            longer you survive.
          </p>
        </Disclosure>
        <Minigame />
      </section>
    </div>
  );
}

function ExercisePanel() {
  const [current, setCurrent] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [progress, setProgress] = useState<Progress>({});
  const { user } = useAuth();
  const [cloudReady, setCloudReady] = useState(false);
  const wasSignedIn = useRef(false);
  const [groups, setGroups] = useState<string[]>([]);
  const [pos, setPos] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [status, setStatus] = useState<Status>("idle");
  const [elapsed, setElapsed] = useState(0);
  const [wrongKey, setWrongKey] = useState<string | null>(null);
  const [hit, setHit] = useState<{ ch: string; n: number } | null>(null);
  const [showKb, setShowKb] = useState(true);
  const [focused, setFocused] = useState(false);
  const [introOpen, setIntroOpen] = useState(false);

  const inputRef = useRef<HTMLTextAreaElement>(null);
  const startRef = useRef(0);
  const wrongTimer = useRef<ReturnType<typeof setTimeout>>();
  const loaded = useRef(false);
  const live = useRef({ pos: 0, c: 0, w: 0, status: "idle" as Status });

  const ex = EXERCISES[current];
  const target = useMemo(() => groups.join(" "), [groups]);

  // Load saved progress (browser only).
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORE);
      if (raw) setProgress(JSON.parse(raw));
    } catch {}
    loaded.current = true;
  }, []);

  // Save progress whenever it changes.
  // TODO(firebase): also write this to Firestore (users/{uid}/learn) when signed in.
  // useEffect(() => {
  //   if (!loaded.current) return;
  //   try {
  //     localStorage.setItem(STORE, JSON.stringify(progress));
  //   } catch {}
  // }, [progress]);
    // Signed in: load saved progress from Firebase and merge it with this browser's.
  useEffect(() => {
    if (!user) {
      setCloudReady(false);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const cloud = await loadStats(user.uid);
        if (cancelled) return;
        setProgress((local) => mergeProgress(local, cloud.progress));
        setCloudReady(true);
      } catch (e) {
        console.error("Could not load progress", e);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  // Signed out: clear this browser's progress so the next person starts clean.
  useEffect(() => {
    if (user) {
      wasSignedIn.current = true;
    } else if (wasSignedIn.current) {
      wasSignedIn.current = false;
      setProgress({});
      try {
        localStorage.removeItem(STORE);
      } catch {}
    }
  }, [user]);

  // Save whenever progress changes: in this browser, and to Firebase when signed in.
  useEffect(() => {
    if (!loaded.current) return;
    try {
      localStorage.setItem(STORE, JSON.stringify(progress));
    } catch {}
    if (user && cloudReady) {
      saveStats(user.uid, { progress }).catch((e) => console.error("Could not save progress", e));
    }
  }, [progress, user, cloudReady]);

  // Start a fresh run whenever the exercise changes or the user retries.
  useEffect(() => {
    const e = EXERCISES[current];
    setGroups(generate(e));
    live.current = { pos: 0, c: 0, w: 0, status: "idle" };
    setPos(0);
    setCorrect(0);
    setMistakes(0);
    setStatus("idle");
    setElapsed(0);
    setWrongKey(null);
    setHit(null);
    setShowKb(e.guide !== "blind");
    startRef.current = 0;
    setTimeout(() => inputRef.current?.focus(), 0);
  }, [current, attempt]);

  // The explanation starts closed for every exercise.
  useEffect(() => setIntroOpen(false), [current]);

  // Esc restarts the exercise.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAttempt((a) => a + 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Stopwatch.
  useEffect(() => {
    if (status !== "running") return;
    const id = setInterval(() => setElapsed(Date.now() - startRef.current), 100);
    return () => clearInterval(id);
  }, [status]);

  const accuracy = correct + mistakes > 0 ? Math.round((100 * correct) / (correct + mistakes)) : 100;
  const wpm = elapsed > 0 ? Math.round(correct / 5 / (Math.max(elapsed, 1500) / 60000)) : 0;
  const stars = accuracy >= 97 ? 3 : accuracy >= 90 ? 2 : 1;

  // Remember the best result for this exercise.
  useEffect(() => {
    if (status !== "finished") return;
    setProgress((p) => {
      const prev = p[ex.id];
      return { ...p, [ex.id]: { stars: Math.max(prev?.stars ?? 0, stars), wpm: Math.max(prev?.wpm ?? 0, wpm) } };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const press = (raw: string) => {
    const s = live.current;
    if (s.status === "finished" || s.pos >= target.length) return;
    const ch = raw.toLowerCase();
    if (s.status === "idle") {
      s.status = "running";
      startRef.current = Date.now();
      setStatus("running");
    }
    if (ch === target[s.pos]) {
      s.c++;
      s.pos++;
      setCorrect(s.c);
      setPos(s.pos);
      setHit((h) => ({ ch, n: (h?.n ?? 0) + 1 }));
      setWrongKey(null);
      if (s.pos >= target.length) {
        s.status = "finished";
        setElapsed(Date.now() - startRef.current);
        setStatus("finished");
      }
    } else {
      s.w++;
      setMistakes(s.w);
      setWrongKey(ch);
      clearTimeout(wrongTimer.current);
      wrongTimer.current = setTimeout(() => setWrongKey(null), 450);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key.length === 1) {
      e.preventDefault();
      press(e.key);
    } else if (e.key === "Backspace" || e.key === "Enter") {
      e.preventDefault();
    }
  };
  const onChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    for (const ch of e.target.value) press(ch);
  };

  const nextCh = target[pos];
  const nextFinger = nextCh ? fingerOf(nextCh) : undefined;
  const cls = (i: number) =>
    i < pos ? "ok" : i === pos && status !== "finished" ? (wrongKey ? "caret bad" : "caret") : "";

  let idx = 0;
  const view = groups.map((g, gi) => {
    const chars = g.split("").map((c) => {
      const i = idx++;
      return (
        <span key={i} className={cls(i)}>
          {c}
        </span>
      );
    });
    let sp = null;
    if (gi < groups.length - 1) {
      const i = idx++;
      sp = <span key={`s${i}`} className={`sp ${cls(i)}`} />;
    }
    return (
      <span className="grp" key={gi}>
        {chars}
        {sp}
      </span>
    );
  });

  const done = Object.keys(progress).length;
  const guideLabel = { full: "Next key lit up", colors: "Finger colours only", blind: "Keyboard hidden" }[ex.guide];
  const hint =
    ex.guide === "full" && showKb && nextCh
      ? nextCh === " "
        ? "Press Space with a thumb."
        : `Press ${nextCh.toUpperCase()} with your ${nextFinger?.label.toLowerCase()} finger.`
      : "Eyes on the text, not on the keyboard.";

  return (
    <div className="ex">
      <div className="ex-nav" role="group" aria-label="Exercises">
        {EXERCISES.map((e, i) => (
          <button
            key={e.id}
            className={`${current === i ? "on" : ""} ${progress[e.id] ? "done" : ""}`}
            onClick={() => setCurrent(i)}
            aria-label={`Exercise ${e.id}: ${e.title}${progress[e.id] ? ", completed" : ""}`}
          >
            {e.id}
          </button>
        ))}
        <span className="ex-count">{done} of 10 completed</span>
      </div>

      <div className="ex-head">
        <h3>
          Exercise {ex.id}: {ex.title}
        </h3>
        <div className="badges">
          <span className="badge">Keys: {ex.focus}</span>
          <span className="badge">{guideLabel}</span>
          {progress[ex.id] && <span className="badge">Best: {"★".repeat(progress[ex.id].stars)} · {progress[ex.id].wpm} wpm</span>}
        </div>
        <Disclosure id={`ex-${ex.id}-intro`} title="Read the explanation" open={introOpen} onToggle={() => setIntroOpen(!introOpen)} small>
          <p className="ex-intro">{ex.intro}</p>
        </Disclosure>
      </div>

      <div className="stats">
        <Stat label="Time" value={`${Math.round(elapsed / 1000)}s`} />
        <Stat label="WPM" value={`${wpm}`} big />
        <Stat label="Accuracy" value={`${accuracy}%`} />
        <Stat label="Mistakes" value={`${mistakes}`} bad={mistakes > 0} />
      </div>

      {status === "finished" ? (
        <div className="result ex-result">
          <svg className="ring" viewBox="0 0 100 100" role="img" aria-label={`Accuracy ${accuracy} percent`}>
            <circle className="ring-bg" cx="50" cy="50" r="44" />
            <circle className="ring-fg" cx="50" cy="50" r="44" style={{ "--off": RING * (1 - accuracy / 100) } as CSSProperties} />
            <text x="50" y="57" textAnchor="middle">
              {accuracy}%
            </text>
          </svg>
          <div className="stars" aria-label={`${stars} of 3 stars`}>
            {[1, 2, 3].map((n) => (
              <span key={n} className={n <= stars ? "on" : ""} style={{ animationDelay: `${n * 0.18}s` }}>
                ★
              </span>
            ))}
          </div>
          <p>
            {wpm} wpm &middot; {mistakes} mistakes &middot; {Math.round(elapsed / 1000)}s
          </p>
          <div className="actions">
            {current < EXERCISES.length - 1 ? (
              <button className="primary" onClick={() => setCurrent(current + 1)}>
                Next exercise
              </button>
            ) : (
              <a className="primary" href="#minigame">
                Play the minigame
              </a>
            )}
            <button onClick={() => setAttempt((a) => a + 1)}>Try again</button>
          </div>
        </div>
      ) : (
        <>
          <div className={`area ${focused ? "focused" : ""}`} onClick={() => inputRef.current?.focus()}>
            <div className="drill-text" aria-label="Letters to type">
              {view}
            </div>
            {!focused && <div className="hint">Click here to start typing</div>}
            <textarea
              ref={inputRef}
              className="capture"
              value=""
              onChange={onChange}
              onKeyDown={onKeyDown}
              onPaste={(e) => e.preventDefault()}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              aria-label="Type the letters here"
            />
          </div>
          <p className="learn-note" role="status">
            {hint}
          </p>
          <div className="kb-toggle">
            <button className="link" onClick={() => setShowKb(!showKb)}>
              {showKb ? "Hide keyboard" : "Show keyboard"}
            </button>
          </div>
          {showKb && (
            <KeyboardMap
              colors
              next={ex.guide === "full" ? nextCh : undefined}
              wrong={wrongKey}
              hit={hit}
            />
          )}
        </>
      )}
    </div>
  );
}

function Stat({ label, value, big, bad }: { label: string; value: string; big?: boolean; bad?: boolean }) {
  return (
    <div className={`stat ${big ? "big" : ""} ${bad ? "bad" : ""}`}>
      <span className="v">{value}</span>
      <span className="l">{label}</span>
    </div>
  );
}
