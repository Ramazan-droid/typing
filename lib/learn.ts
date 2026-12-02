export type Finger = { id: string; label: string; hue: number; keys: string };

// Same colour for the same finger on both hands (classic touch-typing chart).
export const FINGERS: Finger[] = [
  { id: "lp", label: "Left pinky", hue: 335, keys: "qaz" },
  { id: "lr", label: "Left ring", hue: 24, keys: "wsx" },
  { id: "lm", label: "Left middle", hue: 150, keys: "edc" },
  { id: "li", label: "Left index", hue: 210, keys: "rfvtgb" },
  { id: "th", label: "Thumbs", hue: 48, keys: " " },
  { id: "ri", label: "Right index", hue: 210, keys: "yhnujm" },
  { id: "rm", label: "Right middle", hue: 150, keys: "ik," },
  { id: "rr", label: "Right ring", hue: 24, keys: "ol." },
  { id: "rp", label: "Right pinky", hue: 335, keys: "p;/" },
];

export const ROWS = ["qwertyuiop", "asdfghjkl;", "zxcvbnm,./"];

export const fingerOf = (key: string) => FINGERS.find((f) => f.keys.includes(key));

export type Guide = "full" | "colors" | "blind";
// full   = keyboard with finger colours + the next key lit up
// colors = keyboard with finger colours only
// blind  = keyboard hidden (can be revealed with the Show keyboard button)

export type Exercise = {
  id: number;
  title: string;
  intro: string;
  focus: string;
  guide: Guide;
  pool: string;
  len: [number, number];
  count: number;
  words?: string[];
  phrases?: string[];
};

const WORDS = ["silk", "dark", "flash", "glass", "half", "hold", "joke", "kind", "leaf", "mask", "nest", "open", "pink", "quick", "rope", "salt", "tank", "user", "vast", "wolf", "yarn", "zero", "brave", "crowd", "drift", "eagle", "frost", "gentle", "honey", "index"];

export const EXERCISES: Exercise[] = [
  { id: 1, title: "Index fingers: F and J", focus: "F J", guide: "full", pool: "fj", len: [2, 3], count: 14,
    intro: "Place your left index finger on F and your right index finger on J. Feel the small bumps on these keys: they are your anchors. Press each key with its own finger, then let the finger rest back on its bump. Keep your eyes on the screen." },
  { id: 2, title: "The home row", focus: "A S D F  J K L ;", guide: "full", pool: "asdfjkl;", len: [2, 3], count: 16,
    intro: "Your other fingers rest beside the anchors: A S D F on the left, J K L ; on the right. Each finger presses only its own key, and your thumbs wait over the space bar. Type slowly and aim for zero mistakes." },
  { id: 3, title: "Reaching G and H", focus: "G H", guide: "full", pool: "gfhjgh", len: [2, 3], count: 16,
    intro: "Your index fingers also cover the middle keys G and H. Stretch sideways with the same finger, press, and return to F or J right away. Do not slide your whole hand." },
  { id: 4, title: "Top row: E and I", focus: "E I", guide: "full", pool: "edikdkei", len: [2, 3], count: 16,
    intro: "Middle fingers reach up to E and I. Lift only the finger, keep the hand still, press, then drop back to D or K. The reach is short, so speed will come later." },
  { id: 5, title: "Top row: R U T Y", focus: "R U T Y", guide: "colors", pool: "rutyfjgh", len: [2, 3], count: 16,
    intro: "Index fingers reach up to R and U, and further to T and Y in the middle. From now on the keyboard shows only finger colours, not the next key. Use the colours to remember which finger owns each key." },
  { id: 6, title: "Ring and pinky reaches", focus: "W O Q P", guide: "colors", pool: "wolsqpa;", len: [2, 3], count: 16,
    intro: "Ring fingers take W and O, pinkies take Q and P. These fingers are weaker, so move slowly and keep your wrist still." },
  { id: 7, title: "The bottom row", focus: "Z X C V B N M , . /", guide: "colors", pool: "zxcvbnm,./dfjk", len: [2, 3], count: 18,
    intro: "Curl your fingers down to reach the bottom row: Z X C V on the left, B N M , . / on the right. Press, then return to the home row after every key." },
  { id: 8, title: "Weak fingers: pinkies", focus: "A Q Z  ; P /", guide: "blind", pool: "aqz;p/sl", len: [2, 3], count: 18,
    intro: "Pinkies press A Q Z on the left and ; P / on the right. They need the most practice. The keyboard is hidden now: press Show keyboard only if you get lost." },
  { id: 9, title: "Blind combinations", focus: "All letters", guide: "blind", pool: "abcdefghijklmnopqrstuvwxyz", len: [3, 3], count: 18,
    intro: "Now every letter is mixed into three-letter combinations like sdl or kfj. Do not look at the keyboard or your hands. If you are unsure where a key is, reach with the right finger and use the bumps on F and J to find your place." },
  { id: 10, title: "Blind words", focus: "Real words", guide: "blind", pool: "", len: [0, 0], count: 12, words: WORDS,
    intro: "Finally, real words, typed without looking down. Keep an even rhythm: steady speed beats fast and messy. Finish with 97% accuracy or better to earn three stars." },
    // ---- Exercises 11-20, medium level ----
  { id: 11, title: "Everyday words", focus: "Common words", guide: "colors", pool: "", len: [0, 0], count: 16,
    words: ["the", "and", "for", "are", "but", "not", "you", "all", "can", "had", "her", "was", "one", "our", "out", "day", "get", "has", "him", "his", "how", "its", "may", "new", "now", "old", "see", "two", "way", "who", "did", "use"],
    intro: "Time to move from letter combinations to real words. These are some of the most common words in English. Type each one as a single smooth movement, with every finger on its own key, and let your hands return home between words." },
  { id: 12, title: "Alternating hands", focus: "Left, right, left, right", guide: "colors", pool: "", len: [0, 0], count: 16,
    words: ["city", "dish", "down", "eight", "enough", "fork", "form", "formal", "giant", "gland", "handy", "height", "island", "kept", "lake", "name", "neighbor", "panel", "right", "sign", "social", "tick", "visit", "wish", "work", "body", "paid", "soap", "wise", "zone"],
    intro: "In these words your hands take turns, which is the easiest way to type fast: one hand prepares while the other presses. Feel the rhythm of left, right, left, right, and keep it even." },
  { id: 13, title: "Common letter patterns", focus: "th er ing tion", guide: "blind", pool: "", len: [0, 0], count: 16,
    words: ["the", "and", "ing", "ion", "tio", "ent", "for", "nde", "has", "nce", "tis", "oft", "men", "ter", "ere", "her", "ate", "ver", "all", "est", "ons", "res", "con", "ant", "ive", "ble", "ous", "ght", "ough", "tion", "ment", "ness"],
    intro: "Certain letter groups appear again and again in English, like th, er, ing and tion. Practising them turns three separate keystrokes into one familiar movement. The keyboard is hidden from here on." },
  { id: 14, title: "Double letters", focus: "ll ee tt ss", guide: "blind", pool: "", len: [0, 0], count: 16,
    words: ["letter", "coffee", "little", "summer", "bubble", "hammer", "spell", "grass", "balloon", "green", "happy", "butter", "village", "yellow", "ladder", "mirror", "apple", "shall", "press", "dinner", "pillow", "sunny", "cross", "tennis", "button", "errand", "assist", "ripple", "kitten", "mitten"],
    intro: "Double letters need the same finger twice in a row. Do not rush: tap the key twice with a steady, even rhythm instead of hammering it." },
  { id: 15, title: "Tricky finger reaches", focus: "E D C  U N M Y  H G T B R", guide: "blind", pool: "edcunmyhgtbrjf", len: [3, 4], count: 16,
    intro: "Some pairs make one finger jump between rows, like ed, un or my. They are a common cause of mistakes. Go slowly, keep the rest of your hand still, and let the finger return home each time." },
  { id: 16, title: "Home row words", focus: "A S D F G H J K L", guide: "blind", pool: "", len: [0, 0], count: 16,
    words: ["ask", "add", "all", "dad", "sad", "lad", "fall", "hall", "flag", "flask", "glad", "half", "hash", "jade", "lads", "salad", "shall", "slash", "glass", "flash", "dash", "falls", "flags", "halls", "sash", "alfalfa"],
    intro: "Words made only from the home row let you practise smooth rhythm with no big reaches. Push for speed here, but keep your accuracy at 95% or better." },
  { id: 17, title: "Top row words", focus: "Q W E R T Y U I O P", guide: "blind", pool: "", len: [0, 0], count: 14,
    words: ["type", "write", "power", "quote", "outer", "tower", "upper", "pure", "ripe", "wire", "tire", "rope", "quit", "pretty", "pepper", "proper", "equity", "require", "pewter", "tryout", "typewriter", "pottery", "property", "quiet", "tripod", "report"],
    intro: "Now the top row. Reach up with the correct finger and bring it back to the home row between words. Typewriter is a classic example of a word typed from the top row alone." },
  { id: 18, title: "Bottom row words", focus: "Z X C V B N M", guide: "blind", pool: "", len: [0, 0], count: 14,
    words: ["zebra", "zinc", "cabin", "vixen", "bunch", "combine", "convex", "climb", "numb", "mix", "next", "cave", "balm", "bank", "bench", "click", "cube", "dumb", "exam", "exit", "maze", "nice", "vase", "blank", "comb", "exact", "venue", "zoom"],
    intro: "The bottom row is the hardest to reach. Curl the finger down, press, and let it spring back to the home row. Short, clean movements beat big ones." },
  { id: 19, title: "Commas, periods and semicolons", focus: ", . ;", guide: "blind", pool: "", len: [0, 0], count: 16,
    words: ["yes,", "no.", "stop,", "go.", "wait;", "end.", "here,", "there.", "now,", "then.", "first,", "next;", "last.", "okay,", "done.", "well,", "soon.", "again;", "later.", "right,", "fine.", "also,", "still;", "once."],
    intro: "Punctuation uses your right hand: the comma with your middle finger, the period with your ring finger and the semicolon with your pinky. They belong in every sentence, so practise them until they feel natural." },
  { id: 20, title: "Short sentences", focus: "Whole phrases", guide: "blind", pool: "", len: [0, 0], count: 18,
    phrases: ["see you soon", "how are you", "good morning", "thank you", "please wait", "let us begin", "keep it simple", "a quiet night", "time to type", "practice every day", "slow and steady", "focus on the screen", "the home row", "fingers on the keys", "never look down", "one key at a time", "small steps count", "type with a calm mind"],
    intro: "Finally, whole phrases. Keep a steady rhythm across the spaces, press the space bar with a thumb, and do not look at the keyboard. Finish with 97% accuracy or better for three stars." },
];

/** Builds the random groups (e.g. "sdl", "jf") for one run of an exercise. */
export function generate(ex: Exercise): string[] {
  const rnd = (n: number) => Math.floor(Math.random() * n);
  const out: string[] = [];
  while (out.length < ex.count) {
    if (ex.phrases) {
      out.push(...ex.phrases[rnd(ex.phrases.length)].split(" "));
      continue;
    }
    let g: string;
    if (ex.words) g = ex.words[rnd(ex.words.length)];
    else {
      const len = ex.len[0] + rnd(ex.len[1] - ex.len[0] + 1);
      g = Array.from({ length: len }, () => ex.pool[rnd(ex.pool.length)]).join("");
    }
    if (g !== out[out.length - 1]) out.push(g);
  }
  return out.slice(0, ex.count);
}