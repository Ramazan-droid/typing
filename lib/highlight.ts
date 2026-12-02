import type { Language } from "./snippets";

/** v = variable (blue), c = comment (green), o = everything else. One entry per character. */
export type Tok = "v" | "c" | "o";

const KW: Record<Language, Set<string>> = {
  "C++": new Set("if else for while do return int long char bool void auto const struct class true false nullptr using namespace new delete static unsigned signed double float short template typename public private sizeof break continue switch case default std".split(" ")),
  Python: new Set("def class return if elif else for while in not and or is import from as with try except raise pass None True False print len range self lambda yield re __name__ __main__".split(" ")),
  JavaScript: new Set("function return const let var if else for while async await try catch throw new this true false null undefined console typeof of in fetch".split(" ")),
};
const PREFIXES = new Set(["r", "f", "b", "rb", "br", "fr", "rf"]);

export function highlight(code: string, lang: Language): Tok[] {
  const n = code.length;
  const out: Tok[] = new Array(n).fill("o");
  const lineComment = lang === "Python" ? "#" : "//";
  let i = 0;

  while (i < n) {
    const ch = code[i];

    // C++ preprocessor lines (#include ...) stay plain.
    if (lang === "C++" && ch === "#") {
      const eol = code.indexOf("\n", i);
      i = eol === -1 ? n : eol;
      continue;
    }
    // Line comments.
    if (code.startsWith(lineComment, i)) {
      const eol = code.indexOf("\n", i);
      const end = eol === -1 ? n : eol;
      for (let k = i; k < end; k++) out[k] = "c";
      i = end;
      continue;
    }
    // Strings and char literals stay plain.
    if (ch === '"' || ch === "'") {
      let j = i + 1;
      while (j < n && code[j] !== ch && code[j] !== "\n") {
        if (code[j] === "\\") j++;
        j++;
      }
      i = code[j] === ch ? j + 1 : Math.min(j, n);
      continue;
    }
    // Numbers.
    if (/[0-9]/.test(ch)) {
      while (i < n && /[\w.]/.test(code[i])) i++;
      continue;
    }
    // Identifiers.
    if (/[A-Za-z_]/.test(ch)) {
      let j = i;
      while (j < n && /\w/.test(code[j])) j++;
      const word = code.slice(i, j);
      let k = j;
      while (code[k] === " ") k++;
      const isPrefix = (code[j] === '"' || code[j] === "'") && PREFIXES.has(word);
      const isCall = code[k] === "(";
      const isScope = code.startsWith("::", k) || code.slice(i - 2, i) === "::";
      const isType = /^[A-Z]/.test(word);
      if (!isPrefix && !isCall && !isScope && !isType && !KW[lang].has(word)) {
        for (let m = i; m < j; m++) out[m] = "v";
      }
      i = j;
      continue;
    }
    i++;
  }
  return out;
}
