"use client";

import { useEffect, useReducer, useRef, useState } from "react";
import { EXERCISES, generate } from "@/lib/learn";
import { useAuth } from "./AuthProvider";
import { loadStats, saveStats } from "@/lib/progress";

type Bullet = { id: number; combo: string; typed: number; x: number; dodged: boolean; jumped: boolean; hit: boolean; hitAt: number };
type Phase = "idle" | "playing" | "over";
type GameState = { bullets: Bullet[]; lives: number; score: number; nextId: number; spawnIn: number; now: number; jumpAt: number; hurtAt: number; shotAt: number };

const W = 640;
const H = 320;
const GROUND = 282;
const MUZZLE_X = 172;
const BULLET_Y = 227;
const PLAYER_X = 548;
const LIVES = 3;
const BEST_KEY = "keystroke-game-best";

const fresh = (): GameState => ({ bullets: [], lives: LIVES, score: 0, nextId: 1, spawnIn: 0.8, now: 0, jumpAt: -10, hurtAt: -10, shotAt: -10 });

export default function Minigame() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [best, setBest] = useState(0);
  const [focused, setFocused] = useState(false);
  const [, tick] = useReducer((n: number) => n + 1, 0);

  const inputRef = useRef<HTMLTextAreaElement>(null);
  const g = useRef<GameState>(fresh());
  const bestRef = useRef(0);
  const { user } = useAuth();
  const userRef = useRef(user);
  userRef.current = user;
  const wasSignedIn = useRef(false);
  const focusedRef = useRef(false);

  // Load the saved best score.
  // TODO(firebase): keep the best score in the user's account instead.
  useEffect(() => {
    try {
      const v = Number(localStorage.getItem(BEST_KEY));
      if (v > 0) {
        bestRef.current = v;
        setBest(v);
      }
    } catch {}
  }, []);
    // Signed in: use the higher of this browser's best and the saved one.
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    loadStats(user.uid)
      .then((cloud) => {
        if (cancelled) return;
        const merged = Math.max(bestRef.current, cloud.gameBest);
        bestRef.current = merged;
        setBest(merged);
        if (merged > cloud.gameBest) saveStats(user.uid, { gameBest: merged }).catch(console.error);
      })
      .catch((e) => console.error("Could not load best score", e));
    return () => {
      cancelled = true;
    };
  }, [user]);

  // Signed out: clear this browser's best score.
  useEffect(() => {
    if (user) {
      wasSignedIn.current = true;
    } else if (wasSignedIn.current) {
      wasSignedIn.current = false;
      bestRef.current = 0;
      setBest(0);
      try {
        localStorage.removeItem(BEST_KEY);
      } catch {}
    }
  }, [user]);

  // Game loop.
  useEffect(() => {
    if (phase !== "playing") return;
    let raf = 0;
    let last = performance.now();

    const loop = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      const s = g.current;

      // The game pauses while the typing area isn't focused.
      if (focusedRef.current) {
        s.now += dt;
        const speed = Math.min(230, 95 + s.score * 5);

        // The cannon fires; later shots use combinations from harder exercises.
        s.spawnIn -= dt;
        if (s.spawnIn <= 0) {
          const maxEx = Math.min(EXERCISES.length, 2 + Math.floor(s.score / 3));
          const ex = EXERCISES[Math.floor(Math.random() * maxEx)];
          const combo = generate({ ...ex, count: 1 })[0];
          s.bullets.push({ id: s.nextId++, combo, typed: 0, x: MUZZLE_X, dodged: false, jumped: false, hit: false, hitAt: 0 });
          s.shotAt = s.now;
          s.spawnIn = Math.max(1.5, 3.6 - s.score * 0.08);
        }

        for (const b of s.bullets) {
          if (b.hit) continue;
          b.x += speed * dt;
          if (b.dodged) {
            // Jump just in time so the bullet passes underneath.
            if (!b.jumped && b.x >= PLAYER_X - speed * 0.275) {
              b.jumped = true;
              s.jumpAt = s.now;
            }
          } else if (b.x >= PLAYER_X - 14) {
            b.hit = true;
            b.hitAt = s.now;
            s.lives--;
            s.hurtAt = s.now;
          }
        }
        s.bullets = s.bullets.filter((b) => (b.hit ? s.now - b.hitAt < 0.5 : b.x < W + 30));

        if (s.lives <= 0) {
          if (s.score > bestRef.current) {
            bestRef.current = s.score;
            setBest(s.score);
            try {
              localStorage.setItem(BEST_KEY, String(s.score));
            } catch {}
            if (userRef.current) saveStats(userRef.current.uid, { gameBest: s.score }).catch(console.error);
          }
          setPhase("over");
          tick();
          return;
        }
      }
      tick();
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  const start = () => {
    g.current = fresh();
    setPhase("playing");
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  // The bullet closest to you is the one you are typing.
  const nearest = () => g.current.bullets.filter((b) => !b.dodged && !b.hit).sort((a, b) => b.x - a.x)[0];

  const press = (raw: string) => {
    if (phase !== "playing") return;
    const s = g.current;
    const target = nearest();
    if (!target) return;
    const ch = raw.toLowerCase();
    if (ch === target.combo[target.typed]) {
      target.typed++;
      if (target.typed === target.combo.length) {
        target.dodged = true;
        s.score++;
      }
    } else {
      // One wrong key and the bullet hits you.
      target.hit = true;
      target.hitAt = s.now;
      target.x = PLAYER_X - 14;
      s.lives--;
      s.hurtAt = s.now;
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

  // ----- drawing -----
  const s = g.current;
  const target = nearest();
  const jp = (s.now - s.jumpAt) / 0.55;
  const jumpY = jp >= 0 && jp <= 1 ? -Math.sin(Math.PI * jp) * 78 : 0;
  const hp = (s.now - s.hurtAt) / 0.45;
  const hurt = hp >= 0 && hp <= 1;
  const shake = hurt ? Math.sin(hp * 28) * 5 * (1 - hp) : 0;
  const flash = s.now - s.shotAt;

  return (
    <div className="game">
      <div className="game-hud">
        <span>
          Lives{" "}
          <b className="hearts" aria-label={`${s.lives} lives`}>
            {"♥".repeat(Math.max(0, s.lives))}
            {"♡".repeat(LIVES - Math.max(0, s.lives))}
          </b>
        </span>
        <span>
          Score <b>{s.score}</b>
        </span>
        <span>
          Best <b>{best}</b>
        </span>
      </div>

      <div className="arena">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="A cannon on the left fires bullets at a stick figure on the right">
          <line className="g-ground" x1="0" y1={GROUND} x2={W} y2={GROUND} />

          {/* cannon */}
          <rect className="g-ink" x="58" y="214" width="104" height="26" rx="6" />
          <rect className="g-ink" x="154" y="209" width="14" height="36" rx="5" />
          <circle className="g-ink" cx="64" cy="232" r="22" />
          <circle className="g-wheel" cx="90" cy="262" r="20" />
          <circle className="g-ink" cx="90" cy="262" r="4" />
          <line className="g-spoke" x1="72" y1="262" x2="108" y2="262" />
          <line className="g-spoke" x1="90" y1="244" x2="90" y2="280" />
          {phase === "playing" && flash >= 0 && flash < 0.15 && (
            <circle className="g-flash" cx={MUZZLE_X + 6} cy={BULLET_Y} r={8 + flash * 120} opacity={1 - flash / 0.15} />
          )}

          {/* bullets */}
          {s.bullets.map((b) => {
            if (b.hit) {
              const p = (s.now - b.hitAt) / 0.5;
              return <circle key={b.id} className="g-boom" cx={b.x} cy={BULLET_Y} r={14 + p * 30} opacity={Math.max(0, 0.75 * (1 - p))} />;
            }
            const fade = b.dodged ? Math.max(0.15, 1 - Math.max(0, b.x - PLAYER_X) / 90) : 1;
            const isTarget = target?.id === b.id;
            const w = b.combo.length * 12.5 + 24;
            return (
              <g key={b.id} transform={`translate(${b.x} ${BULLET_Y})`} opacity={fade}>
                <line className="g-trail" x1="-46" y1="0" x2="-12" y2="0" />
                <circle className="g-ink" r="11" />
                <circle className="g-shine" cx="-3.5" cy="-3.5" r="3" />
                {b.dodged ? (
                  <text className="g-check" y="-24">✓</text>
                ) : (
                  <>
                    <rect className={`pill ${isTarget ? "target" : ""}`} x={-w / 2} y="-52" width={w} height="30" rx="9" />
                    <text className="blabel" y="-31">
                      <tspan className="done">{b.combo.slice(0, b.typed)}</tspan>
                      {b.combo.slice(b.typed)}
                    </text>
                  </>
                )}
              </g>
            );
          })}

          {/* player */}
          <g transform={`translate(${PLAYER_X + shake} ${GROUND + jumpY})`} className={hurt ? "hurt" : ""}>
            <circle className="g-head" cx="0" cy="-68" r="11" />
            <line className="g-limb" x1="0" y1="-57" x2="0" y2="-26" />
            <line className="g-limb" x1="-17" y1="-44" x2="17" y2="-44" />
            <line className="g-limb" x1="0" y1="-26" x2="-12" y2="0" />
            <line className="g-limb" x1="0" y1="-26" x2="12" y2="0" />
          </g>
        </svg>

        {phase === "playing" && (
          <textarea
            ref={inputRef}
            className="capture"
            value=""
            onChange={onChange}
            onKeyDown={onKeyDown}
            onPaste={(e) => e.preventDefault()}
            onFocus={() => {
              focusedRef.current = true;
              setFocused(true);
            }}
            onBlur={() => {
              focusedRef.current = false;
              setFocused(false);
            }}
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            aria-label="Type the letters on the bullet"
          />
        )}
        {phase === "playing" && !focused && <div className="hint">Click here to keep playing</div>}

        {phase === "idle" && (
          <div className="arena-overlay">
            <h3>Dodge the cannon</h3>
            <p>Type the letters on each bullet to jump over it. One wrong key and it hits you. You have three lives.</p>
            <button className="primary" onClick={start}>
              Start game
            </button>
          </div>
        )}
        {phase === "over" && (
          <div className="arena-overlay">
            <h3>Game over</h3>
            <p>
              You dodged {s.score} {s.score === 1 ? "bullet" : "bullets"}. Best: {best}.
            </p>
            <button className="primary" onClick={start}>
              Play again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
