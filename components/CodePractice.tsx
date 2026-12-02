"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { LANGUAGES, SNIPPETS, type Language } from "@/lib/snippets";
import { highlight } from "@/lib/highlight";
import { saveResult } from "@/lib/results";

type Status = "idle" | "running" | "finished";
type Source = "preset" | "custom";

const DURATIONS = [15, 30, 60] as const;
const MAX_STREAK = 2; // mistakes in a row before typing is locked
const MAX_CUSTOM = 2000; // max characters of custom code

/** Keeps indentation and line breaks, but removes things that can't be typed (tabs, trailing spaces). */
function normalizeCode(raw: string): string {
  return raw
    .replace(/\r\n?/g, "\n")
    .replace(/\t/g, "    ")
    .split("\n")
    .map((l) => l.replace(/\s+$/, ""))
    .join("\n")
    .replace(/^\n+/, "")
    .slice(0, MAX_CUSTOM)
    .replace(/\s+$/, "");
}

export default function CodePractice() {
  const [lang, setLang] = useState<Language>("C++");
  const [source, setSource] = useState<Source>("preset");
  const [index, setIndex] = useState(0);
  const [duration, setDuration] = useState<number>(60);
  const [draft, setDraft] = useState("");
  const [custom, setCustom] = useState("");

  const [pos, setPos] = useState(0);
  const [status, setStatus] = useState<Status>("idle");
  const [completed, setCompleted] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [keys, setKeys] = useState({ c: 0, w: 0 });
  const [streak, setStreak] = useState(0);
  const [focused, setFocused] = useState(false);

  const inputRef = useRef<HTMLTextAreaElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const startRef = useRef(0);
  // Synchronous copy of the typing state, so several keys in one event can't read stale values.
  const live = useRef({ pos: 0, streak: 0, status: "idle" as Status, c: 0, w: 0 });

  const list = useMemo(() => SNIPPETS.filter((s) => s.language === lang), [lang]);
  const snippet = list[index] ?? list[0];
  const isCustom = source === "custom";
  const target = isCustom ? custom : snippet.code;
  const title = isCustom ? "Custom code" : snippet.title;
  const needsEditor = isCustom && !custom;
  const tokens = useMemo(() => highlight(target, lang), [target, lang]);
  const lineCount = target.split("\n").length;

  const reset = useCallback(() => {
    live.current = { pos: 0, streak: 0, status: "idle", c: 0, w: 0 };
    setPos(0);
    setStatus("idle");
    setCompleted(false);
    setElapsed(0);
    setKeys({ c: 0, w: 0 });
    setStreak(0);
    startRef.current = 0;
    if (boxRef.current) boxRef.current.scrollTop = 0;
    setTimeout(() => inputRef.current?.focus(), 0);
  }, []);

  useEffect(() => {
    reset();
  }, [lang, source, index, custom, duration, reset]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") reset();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [reset]);

  const finish = useCallback(
    (done: boolean) => {
      if (live.current.status === "finished") return;
      live.current.status = "finished";
      setElapsed(Math.min(Date.now() - startRef.current, duration * 1000));
      setCompleted(done);
      setStatus("finished");
    },
    [duration]
  );

  // Countdown timer.
  useEffect(() => {
    if (status !== "running") return;
    const id = setInterval(() => {
      const e = Date.now() - startRef.current;
      if (e >= duration * 1000) finish(false);
      else setElapsed(e);
    }, 100);
    return () => clearInterval(id);
  }, [status, duration, finish]);

  const wpm = elapsed > 0 ? Math.round(keys.c / 5 / (Math.max(elapsed, 1500) / 60000)) : 0;
  const accuracy = keys.c + keys.w > 0 ? Math.round((100 * keys.c) / (keys.c + keys.w)) : 100;
  const timeLeft = Math.max(0, Math.ceil((duration * 1000 - elapsed) / 1000));
  const locked = streak >= MAX_STREAK;
  const nextCh = target[pos];
  const keyLabel = nextCh === "\n" ? "Enter" : nextCh === " " ? "Space" : nextCh;

  useEffect(() => {
    if (status === "finished") {
      // TODO(firebase): extend saveResult to accept code results (snippet id, language).
      saveResult({
        mode: "custom",
        duration: duration as 15 | 30 | 60,
        wpm,
        accuracy,
        correctChars: keys.c,
        incorrectChars: keys.w,
        elapsedMs: elapsed,
        finishedAt: Date.now(),
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  // Keep the caret on the third visible line.
  useEffect(() => {
    const box = boxRef.current;
    const caret = box?.querySelector<HTMLElement>(".caret");
    if (!box || !caret) return;
    const lh = parseFloat(getComputedStyle(box).lineHeight) || 28;
    box.scrollTop = Math.max(0, caret.offsetTop - lh * 2);
  }, [pos, target]);

  /**
   * One typed character.
   * - Right key: move on (and auto-fill indentation after Enter).
   * - Wrong key: no movement, counts as a mistake.
   * - After MAX_STREAK mistakes in a row typing is locked: wrong keys are ignored
   *   until the correct key is pressed.
   */
  const press = (ch: string) => {
    const s = live.current;
    if (s.status === "finished" || s.pos >= target.length) return;
    if (s.status === "idle") {
      s.status = "running";
      startRef.current = Date.now();
      setStatus("running");
    }
    if (ch === target[s.pos]) {
      s.c++;
      s.streak = 0;
      s.pos++;
      if (ch === "\n") while (target[s.pos] === " ") s.pos++;
      setKeys({ c: s.c, w: s.w });
      setStreak(0);
      setPos(s.pos);
      if (s.pos >= target.length) finish(true);
    } else if (s.streak < MAX_STREAK) {
      s.w++;
      s.streak++;
      setKeys({ c: s.c, w: s.w });
      setStreak(s.streak);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; // shortcuts and AltGr characters
    if (e.key === "Enter") {
      e.preventDefault();
      press("\n");
    } else if (e.key.length === 1) {
      e.preventDefault();
      press(e.key);
    } else if (e.key === "Backspace") {
      e.preventDefault(); // nothing to delete: only correct characters are ever kept
    }
  };

  // Fallback for on-screen keyboards, which don't report real keys.
  const onChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    for (const ch of e.target.value) press(ch);
  };

  const applyCustom = () => {
    const t = normalizeCode(draft);
    if (t) setCustom(t);
  };

  const chars = useMemo(
    () =>
      target.split("").map((ch, i) => {
        let cls = "";
        if (i < pos) cls = "ok";
        else if (i === pos && status !== "finished") cls = streak > 0 ? "caret bad" : "caret";
        return (
          <span key={i} className={`${cls} t-${tokens[i]}`}>
            {ch === "\n" ? "\u21B5\n" : ch}
          </span>
        );
      }),
    [target, pos, streak, status, tokens]
  );

  const draftClean = normalizeCode(draft);

  return (
    <section className="test">
      <div className="controls">
        <div className="group" role="group" aria-label="Language">
          {LANGUAGES.map((l) => (
            <button
              key={l}
              className={lang === l ? "on" : ""}
              onClick={() => {
                setLang(l);
                if (!isCustom) setIndex(0);
              }}
            >
              {l}
            </button>
          ))}
        </div>
        <div className="group" role="group" aria-label="Snippet">
          {list.map((s, i) => (
            <button
              key={s.id}
              className={!isCustom && index === i ? "on" : ""}
              onClick={() => {
                setSource("preset");
                setIndex(i);
              }}
            >
              {s.title}
            </button>
          ))}
          <button className={isCustom ? "on" : ""} onClick={() => setSource("custom")}>
            Custom
          </button>
        </div>
        <div className="group" role="group" aria-label="Duration">
          {DURATIONS.map((d) => (
            <button key={d} className={duration === d ? "on" : ""} onClick={() => setDuration(d)}>
              {d}s
            </button>
          ))}
        </div>
      </div>

      <div className="stats">
        <Stat label="Time" value={`${timeLeft}`} big />
        <Stat label="WPM" value={`${wpm}`} big />
        <Stat label="Accuracy" value={`${accuracy}%`} />
        <Stat label="Correct" value={`${keys.c}`} />
        <Stat label="Incorrect" value={`${keys.w}`} bad={keys.w > 0} />
      </div>

      {!needsEditor && (
        <div className="bar" aria-hidden="true">
          <i style={{ width: `${target.length ? (pos / target.length) * 100 : 0}%` }} />
        </div>
      )}

      {needsEditor ? (
        <div className="editor">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Paste or write your own code. Pick its language above to get the right colours."
            rows={10}
            spellCheck={false}
            aria-label="Custom code"
          />
          <div className="editor-row">
            <button className="primary" onClick={applyCustom} disabled={!draftClean}>
              Start typing
            </button>
            <span className="note-inline">
              {draftClean.length}/{MAX_CUSTOM} characters &middot; colours for {lang}
              {draft.length > MAX_CUSTOM ? " (longer code is cut off)" : ""}
            </span>
          </div>
        </div>
      ) : status === "finished" ? (
        <div className="result">
          <div className="big-wpm">
            {wpm}
            <small>wpm</small>
          </div>
          <p>
            {completed ? "Snippet completed" : "Time's up"} &middot; {title} &middot; {accuracy}% accuracy &middot;{" "}
            {keys.w} mistakes
          </p>
          <div className="actions">
            {isCustom ? (
              <button
                className="primary"
                onClick={() => {
                  setDraft(custom);
                  setCustom("");
                }}
              >
                Edit code
              </button>
            ) : (
              <button className="primary" onClick={() => setIndex((index + 1) % list.length)}>
                Next snippet
              </button>
            )}
            <button onClick={reset}>Try again</button>
          </div>
        </div>
      ) : (
        <>
          <div className={`area code-area ${focused ? "focused" : ""}`} onClick={() => inputRef.current?.focus()}>
            <div ref={boxRef} className="text code" aria-label="Code to type">
              {chars}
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
              aria-label="Type the code here"
            />
          </div>
          <p className={`note ${locked ? "warn" : ""}`} role="status">
            {locked
              ? `Two mistakes in a row. Press ${keyLabel} to continue.`
              : `${title} · ${lineCount} lines · wrong keys won't move you on`}
          </p>
          {isCustom && status === "idle" && (
            <button
              className="link"
              onClick={() => {
                setDraft(custom);
                setCustom("");
              }}
            >
              Edit code
            </button>
          )}
        </>
      )}
    </section>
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
