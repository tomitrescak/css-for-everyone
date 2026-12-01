import nspell from "nspell";

type Spellchecker = ReturnType<typeof nspell>;
type TextRange = { start: number; end: number };
type SpellcheckLanguage = "html" | "css" | "markdown";

let spellcheckerPromise: Promise<Spellchecker> | undefined;

export function getSpellingSuggestions(word: string, spellchecker: Spellchecker) {
  const normalized = word.replaceAll("’", "'");
  const transpositions: string[] = [];

  for (let index = 0; index < normalized.length - 1; index += 1) {
    const characters = [...normalized];
    [characters[index], characters[index + 1]] = [characters[index + 1], characters[index]];
    const candidate = characters.join("");
    if (candidate !== normalized && spellchecker.correct(candidate)) {
      transpositions.push(candidate);
    }
  }

  return [...new Set([...transpositions, ...spellchecker.suggest(normalized)])];
}

export function loadSpellchecker() {
  spellcheckerPromise ??= Promise.all([
    fetch("/dictionaries/en/index.aff"),
    fetch("/dictionaries/en/index.dic"),
  ]).then(async ([affResponse, dicResponse]) => {
    if (!affResponse.ok || !dicResponse.ok) {
      throw new Error("The English dictionary could not be loaded.");
    }

    const [aff, dic] = await Promise.all([
      affResponse.text(),
      dicResponse.text(),
    ]);
    return nspell(aff, dic);
  });

  return spellcheckerPromise;
}

function collectWords(source: string, start: number, end: number, output: TextRange[]) {
  const text = source.slice(start, end);
  const pattern = /[A-Za-z]+(?:['’-][A-Za-z]+)*/g;
  for (const match of text.matchAll(pattern)) {
    const word = match[0];
    if (word.length < 3 || word === word.toUpperCase()) continue;

    const wordStart = start + match.index;
    const wordEnd = wordStart + word.length;
    if (source[wordStart - 1] === "&" && source[wordEnd] === ";") continue;
    output.push({ start: wordStart, end: wordEnd });
  }
}

function collectMarkdownWords(source: string, output: TextRange[]) {
  let offset = 0;
  let fence: { character: string; length: number } | null = null;

  for (const line of source.split("\n")) {
    const fenceMatch = line.match(/^\s{0,3}(`{3,}|~{3,})/);
    if (fenceMatch) {
      const marker = fenceMatch[1];
      if (!fence) fence = { character: marker[0], length: marker.length };
      else if (marker[0] === fence.character && marker.length >= fence.length) fence = null;
      offset += line.length + 1;
      continue;
    }

    if (fence) {
      offset += line.length + 1;
      continue;
    }

    const hidden: TextRange[] = [];
    for (const pattern of [/(`+).*?\1/g, /<[^>]*>/g, /https?:\/\/\S+/gi, /\]\([^)]*\)/g]) {
      for (const match of line.matchAll(pattern)) {
        hidden.push({
          start: offset + match.index,
          end: offset + match.index + match[0].length,
        });
      }
    }

    let cursor = offset;
    for (const range of hidden.sort((a, b) => a.start - b.start)) {
      if (range.start < cursor) continue;
      collectWords(source, cursor, range.start, output);
      cursor = range.end;
    }
    collectWords(source, cursor, offset + line.length, output);
    offset += line.length + 1;
  }
}

function collectHtmlWords(source: string, output: TextRange[]) {
  const pattern = /<!--[\s\S]*?-->|<\/?[a-z][^>]*>|[^<]+/gi;
  let ignoredTag: "script" | "style" | null = null;

  for (const match of source.matchAll(pattern)) {
    const token = match[0];
    const start = match.index;
    if (token.startsWith("<!--")) {
      collectWords(source, start + 4, start + token.length - 3, output);
      continue;
    }
    if (token.startsWith("<")) {
      const tag = token.match(/^<\s*(\/?)\s*(script|style)\b/i);
      if (!tag) continue;
      if (tag[1]) ignoredTag = null;
      else if (!/\/\s*>$/.test(token)) ignoredTag = tag[2].toLowerCase() as "script" | "style";
      continue;
    }
    if (!ignoredTag) collectWords(source, start, start + token.length, output);
  }
}

export function findMisspelledWords(
  source: string,
  language: SpellcheckLanguage,
  spellchecker: Spellchecker,
) {
  return findSpellingIssues(source, language, spellchecker);
}

function findSpellingIssues(
  source: string,
  language: SpellcheckLanguage,
  spellchecker: Spellchecker,
) {
  const words: TextRange[] = [];

  if (language === "markdown") collectMarkdownWords(source, words);
  else if (language === "html") collectHtmlWords(source, words);
  else {
    for (const match of source.matchAll(/\/\*[\s\S]*?\*\//g)) {
      collectWords(source, match.index + 2, match.index + match[0].length - 2, words);
    }
  }

  return words.filter(({ start, end }) => {
    const word = source.slice(start, end).replaceAll("’", "'");
    return !spellchecker.correct(word);
  });
}

export function findMisspelledWordAtOffset(
  source: string,
  language: SpellcheckLanguage,
  offset: number,
  spellchecker: Spellchecker,
) {
  const issue = findSpellingIssues(source, language, spellchecker).find(
    ({ start, end }) => offset >= start && offset <= end,
  );
  return issue
    ? { ...issue, word: source.slice(issue.start, issue.end) }
    : null;
}
