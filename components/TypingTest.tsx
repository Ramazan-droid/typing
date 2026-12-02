"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { generateText, normalizeCustom, type Mode } from "@/lib/text";
import { saveResult } from "@/lib/results";

type Duration = 15 | 30 | 60;
type Status = "idle" | "running" | "finished";

const MAX_STREAK = 2; // mistakes in a row before typing is locked
const MODES: { key: Mode; label: string }[] = [
  { key: "words", label: "Words" },
  { key: "text", label: "Text" },
  { key: "paragraphs", label: "Paragraphs" },
  { key: "custom", label: "Custom" },
];
const DURATIONS: Duration[] = [15, 30, 60];

export default function TypingTest() {
  const [mode, setMode] = useState<Mode>("words");
  const [duration, setDuration] = useState<Duration>(30);
  const [draft, setDraft] = useState("");
  const [customText, setCustomText] = useState("");
  const [target, setTarget] = useState("");
  const [pos, setPos] = useState(0);
  const [status, setStatus] = useState<Status>("idle");
  const [elapsed, setElapsed] = useState(0);
  const [keys, setKeys] = useState({ c: 0, w: 0 });
  const [streak, setStreak] = useState(0);
  const [focused, setFocused] = useState(false);

  const inputRef = useRef<HTMLTextAreaElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const startRef = useRef(0);
  const targetRef = useRef("");
  // Synchronous copy of the typing state, so several keys in one event can't read stale values.
  const live = useRef({ pos: 0, streak: 0, status: "idle" as Status, c: 0, w: 0 });

  const needsEditor = mode === "custom" && !customText;

  const reset = useCallback(
    (keepText = false) => {
      live.current = { pos: 0, streak: 0, status: "idle", c: 0, w: 0 };
      setPos(0);
      setStatus("idle");
      setElapsed(0);
      setKeys({ c: 0, w: 0 });
      setStreak(0);
      startRef.current = 0;
      if (!keepText) {
        const t = mode === "custom" ? customText : generateText(mode);
        targetRef.current = t;
        setTarget(t);
      }
      if (boxRef.current) boxRef.current.scrollTop = 0;
      setTimeout(() => inputRef.current?.focus(), 0);
    },
    [mode, customText]
  );

  // New test whenever the setup changes.
  useEffect(() => {
    reset();
  }, [mode, duration, customText, reset]);

  // Esc restarts from anywhere.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") reset();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [reset]);

  const finish = useCallback(() => {
    if (live.current.status === "finished") return;
    live.current.status = "finished";
    setElapsed(Math.min(Date.now() - startRef.current, duration * 1000));
    setStatus("finished");
  }, [duration]);

  // Countdown timer.
  useEffect(() => {
    if (status !== "running") return;
    const id = setInterval(() => {
      const e = Date.now() - startRef.current;
      if (e >= duration * 1000) finish();
      else setElapsed(e);
    }, 100);
    return () => clearInterval(id);
  }, [status, duration, finish]);

  const wpm = elapsed > 0 ? Math.round(keys.c / 5 / (Math.max(elapsed, 1500) / 60000)) : 0;
  const accuracy = keys.c + keys.w > 0 ? Math.round((100 * keys.c) / (keys.c + keys.w)) : 100;
  const timeLeft = Math.max(0, Math.ceil((duration * 1000 - elapsed) / 1000));
  const locked = streak >= MAX_STREAK;
  const nextCh = target[pos];
  const keyLabel = nextCh === " " ? "Space" : nextCh;

  // Save hook (no-op until Firebase is connected).
  useEffect(() => {
    if (status === "finished") {
      saveResult({
        mode,
        duration,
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

  // Keep the caret on the second visible line.
  useEffect(() => {
    const box = boxRef.current;
    const caret = box?.querySelector<HTMLElement>(".caret");
    if (!box || !caret) return;
    const lh = parseFloat(getComputedStyle(box).lineHeight) || 40;
    box.scrollTop = Math.max(0, caret.offsetTop - lh);
  }, [pos, target]);

  /**
   * One typed character.
   * - Right key: move on.
   * - Wrong key: no movement, counts as a mistake.
   * - After MAX_STREAK mistakes in a row typing is locked: wrong keys are ignored
   *   until the correct key is pressed.
   */
  const press = (ch: string) => {
    const s = live.current;
    const t = targetRef.current;
    if (s.status === "finished" || s.pos >= t.length) return;
    if (s.status === "idle") {
      s.status = "running";
      startRef.current = Date.now();
      setStatus("running");
    }
    if (ch === t[s.pos]) {
      s.c++;
      s.streak = 0;
      s.pos++;
      setKeys({ c: s.c, w: s.w });
      setStreak(0);
      setPos(s.pos);
      if (mode === "custom") {
        if (s.pos >= t.length) finish();
      } else if (s.pos > t.length - 120) {
        targetRef.current = t + " " + generateText(mode, mode === "words" ? 60 : 3);
        setTarget(targetRef.current);
      }
    } else if (s.streak < MAX_STREAK) {
      s.w++;
      s.streak++;
      setKeys({ c: s.c, w: s.w });
      setStreak(s.streak);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; // shortcuts and AltGr characters
    if (e.key.length === 1) {
      e.preventDefault();
      press(e.key);
    } else if (e.key === "Backspace" || e.key === "Enter") {
      e.preventDefault(); // only correct characters are ever kept
    }
  };

  // Fallback for on-screen keyboards, which don't report real keys.
  const onChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    for (const ch of e.target.value) press(ch);
  };

  const applyCustom = () => {
    const t = normalizeCustom(draft);
    if (t) setCustomText(t);
  };

  const chars = useMemo(
    () =>
      target.split("").map((ch, i) => {
        let cls = "";
        if (i < pos) cls = "ok";
        else if (i === pos && status !== "finished") cls = streak > 0 ? "caret bad" : "caret";
        return (
          <span key={i} className={cls}>
            {ch}
          </span>
        );
      }),
    [target, pos, streak, status]
  );

  return (
    <section className="test">
      <div className="controls">
        <div className="group" role="group" aria-label="Text type">
          {MODES.map((m) => (
            <button key={m.key} className={mode === m.key ? "on" : ""} onClick={() => setMode(m.key)}>
              {m.label}
            </button>
          ))}
        </div>
        <div className="group" role="group" aria-label="Duration">
          {DURATIONS.map((d) => (
            <button key={d} className={duration === d ? "on" : ""} onClick={() => setDuration(d)}>
              {d}s
            </button>
          ))}
        </div>
      </div>

      <div className="stats" aria-live="off">
        <Stat label="Time" value={`${timeLeft}`} big />
        <Stat label="WPM" value={`${wpm}`} big />
        <Stat label="Accuracy" value={`${accuracy}%`} />
        <Stat label="Correct" value={`${keys.c}`} />
        <Stat label="Incorrect" value={`${keys.w}`} bad={keys.w > 0} />
      </div>

      {needsEditor ? (
        <div className="editor">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Paste or write the text you want to practise."
            rows={6}
            aria-label="Custom text"
          />
          <button className="primary" onClick={applyCustom} disabled={!normalizeCustom(draft)}>
            Start typing
          </button>
        </div>
      ) : status === "finished" ? (
        <div className="result">
          <div className="big-wpm">
            {wpm}
            <small>wpm</small>
          </div>
          <p>
            {accuracy}% accuracy &middot; {keys.c} correct &middot; {keys.w} incorrect &middot;{" "}
            {Math.round(elapsed / 1000)}s
          </p>
          <div className="actions">
            <button className="primary" onClick={() => reset()}>
              {mode === "custom" ? "Try again" : "New test"}
            </button>
            {mode !== "custom" && <button onClick={() => reset(true)}>Repeat this text</button>}
            {mode === "custom" && <button onClick={() => setCustomText("")}>Edit text</button>}
          </div>
        </div>
      ) : (
        <>
          <div className={`area ${focused ? "focused" : ""}`} onClick={() => inputRef.current?.focus()}>
            <div ref={boxRef} className="text" aria-label="Text to type">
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
              aria-label="Type here"
            />
          </div>
          <p className={`note ${locked ? "warn" : ""}`} role="status">
            {locked ? `Two mistakes in a row. Press ${keyLabel} to continue.` : "Wrong keys won't move you on."}
          </p>
          {mode === "custom" && status === "idle" && (
            <button className="link" onClick={() => setCustomText("")}>
              Edit text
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
