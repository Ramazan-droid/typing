import Link from "next/link";

const ROWS = [
  { n: 10, x: 20, y: 18 },
  { n: 10, x: 34, y: 58 },
  { n: 9, x: 54, y: 98 },
];

function KeyboardArt() {
  return (
    <svg className="kbd-art" viewBox="0 0 440 170" role="img" aria-label="A keyboard with keys lighting up one by one">
      <rect className="kb-body" x="2" y="2" width="436" height="166" rx="16" />
      {ROWS.map((row, r) =>
        Array.from({ length: row.n }, (_, i) => {
          const lit = (r * 7 + i * 3) % 4 === 0;
          return (
            <rect
              key={`${r}-${i}`}
              className={lit ? "kb-key k" : "kb-key"}
              style={lit ? { animationDelay: `${((r * 3 + i) % 8) * 0.4}s` } : undefined}
              x={row.x + i * 40}
              y={row.y}
              width="34"
              height="32"
              rx="7"
            />
          );
        })
      )}
      <rect className="kb-key" x="120" y="138" width="200" height="24" rx="7" />
    </svg>
  );
}

export default function Home() {
  return (
    <div className="home">
      <section className="hero">
        <div className="blob b1" aria-hidden="true" />
        <div className="blob b2" aria-hidden="true" />
        <div className="hero-top">
          <div className="hero-copy">
            <h1>Type faster, with fewer mistakes.</h1>
          </div>
          <KeyboardArt />
        </div>
        <div className="text demo" aria-hidden="true">
          <span className="ok">the quick brown </span>
          <span className="bad">f</span>
          <span className="caret">o</span>x jumps over the lazy dog
        </div>
      </section>

      <section className="block">
        <h2>What you can practise</h2>
        <div className="rows">
          <div className="row">
            <h3>Timed tests</h3>
            <p>Fifteen, thirty or sixty seconds of random words, sentences or paragraphs.</p>
          </div>
          <div className="row">
            <h3>Your own text</h3>
            <p>Paste anything you want to get faster at and type it through to the end.</p>
          </div>
          <div className="row">
            <h3>Learning mode</h3>
            <p>Finger placement, the home row, and ten exercises that train you to type without looking.</p>
          </div>
          <div className="row">
            <h3>Code</h3>
            <p>Nine snippets in C++, Python and JavaScript, with brackets, symbols and indentation.</p>
          </div>
        </div>
      </section>

      <section className="block">
        <h2>How it works</h2>
        <ol className="steps">
          <li>
            <strong>Pick a test</strong>
            <span>Choose the text type and length, or a language for code.</span>
          </li>
          <li>
            <strong>Start typing</strong>
            <span>The clock starts on your first key. Mistakes are marked in red.</span>
          </li>
          <li>
            <strong>Read your result</strong>
            <span>See your speed and accuracy, then go again with new text.</span>
          </li>
        </ol>
      </section>

      <section className="block">
        <h2>What the numbers mean</h2>
        <dl className="defs">
          <div>
            <dt>WPM</dt>
            <dd>Correct characters divided by five, per minute.</dd>
          </div>
          <div>
            <dt>Accuracy</dt>
            <dd>The share of your keystrokes that were right, including ones you fixed later.</dd>
          </div>
          <div>
            <dt>Correct and incorrect</dt>
            <dd>How many characters on screen match the text right now.</dd>
          </div>
        </dl>
      </section>

      <section className="cta">
        <h2>Ready when you are.</h2>
        <Link href="/practice" className="primary">
          Start a typing test
        </Link>
      </section>
    </div>
  );
}
