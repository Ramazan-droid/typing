export type Mode = "words" | "text" | "paragraphs" | "custom";

const WORDS = `the be to of and a in that have it for not on with he as you do at this but his by from they we say her she or an will my one all would there their what so up out if about who get which go me when make can like time no just him know take people into year your good some could them see other than then now look only come its over think also back after use two how our work first well way even new want because any these give day most us is are was were been has had did said each many may find long down thing great little world still own life hand high old right seem tell small large part place made live where much before move through mean follow keep never start city earth eyes light house point next while study learn plant cover food sun four between state keep never last door water stone river garden window music paper green quiet bridge morning silver forest simple travel market bright planet pocket coffee walk story field train answer balance island candle clock dream engine friend gentle harbor jacket kitchen lantern mirror notebook orange pencil rhythm shadow thunder window yellow`.split(/\s+/);

const SENTENCES = [
  "The quick brown fox jumps over the lazy dog near the river bank.",
  "You should never stop worshipping your goddess",
  "Practice every day and your fingers will learn the way without thinking.",
  "A calm mind and steady hands are the secret to fast typing.",
  "She opened the window and let the morning light fill the quiet room.",
  "Good habits are built one small step at a time, never all at once.",
  "The train left the station just as the first snow began to fall.",
  "He wrote a short note, folded it twice, and slipped it into his pocket.",
  "Accuracy comes first, and speed will follow when you are ready.",
  "Under the old bridge, the water moved slowly toward the distant sea.",
  "They walked through the market, tasting fruit and listening to music.",
  "A clear plan makes a hard task feel much smaller than it first seemed.",
  "The lantern flickered once, then settled into a warm and steady glow.",
  "Keep your eyes on the text and trust your hands to find the keys.",
  "Every expert was once a beginner who simply refused to quit.",
  "The garden was silent except for the soft sound of falling rain.",
  "Small mistakes are fine, but careful repetition turns effort into skill.",
];

const PARAGRAPHS = [
  "Learning to type well is less about speed and more about rhythm. When your fingers move in an even pace, errors drop and words flow naturally. Start slowly, keep your posture relaxed, and let the speed arrive on its own over time.",
  "The city woke up early that morning. Shops opened their doors, bicycles rolled along the wet streets, and the smell of fresh bread drifted from a small bakery on the corner. It was the kind of day that made everything feel possible.",
  "A good tool disappears while you use it. The best keyboards, notebooks, and pencils all share this quality: they let you think about the work instead of the instrument. Typing is the same, and with practice the keys fade from your attention.",
  "Deep in the forest there was a narrow path that few people knew about. It wound past mossy stones and a clear stream before opening onto a meadow full of wildflowers. Travelers who found it often returned again and again.",
  "Every skill grows through steady repetition. A few minutes of focused practice each day will do more than a long session once a week. Track your progress, celebrate small gains, and be patient with the slow days.",
  "The old clock in the hall had not worked for years, yet no one wanted to remove it. It reminded the family of long evenings, quiet conversations, and the simple comfort of being together in one room.",
];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Generates practice text for the given mode. `count` = words / sentences / paragraphs. */
export function generateText(mode: Mode, count?: number): string {
  if (mode === "words") {
    const n = count ?? 120;
    return Array.from({ length: n }, () => WORDS[Math.floor(Math.random() * WORDS.length)]).join(" ");
  }
  if (mode === "text") return shuffle(SENTENCES).slice(0, count ?? 10).join(" ");
  if (mode === "paragraphs") return shuffle(PARAGRAPHS).slice(0, count ?? 3).join(" ");
  return "";
}

/** Collapses whitespace so pasted text never contains line breaks or tabs. */
export function normalizeCustom(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}
