/**
 * One page per NCERT lesson (/[lang]/modules/school-prep/class-7/lesson-1): every question of the
 * lesson as study notes, answers behind "Show answer". These are the pages students land on when
 * they search "class 7 sanskrit chapter 1 question answer". English and Hindi only; web only.
 * Server-only: imports every class's questions.
 */
import type { QuizTopic } from "./quizContent.ts";
import { BOOK_LATIN, NCERT_CLASSES, booksFor, chaptersFor, classSlug } from "./ncertClasses.ts";
import { SUMMARIES_HI } from "./ncert/summariesHi.ts";
import { devanagariToPlain } from "./transliterate.ts";
import { fitTitle, titleWidth } from "./gitaPageText.ts";

export const LESSON_LOCALES = ["en", "hi"] as const;
export type LessonLang = (typeof LESSON_LOCALES)[number];
export const lessonLang = (lang: string): LessonLang => (lang === "hi" ? "hi" : "en");

export interface Lesson {
  cls: number;
  topic: QuizTopic;
  /** Textbook name in Devanagari, e.g. "भास्वती". */
  book: string;
  /** Lesson number within its textbook. */
  num: number;
  /** URL segment: "lesson-1", or "bhaswati-lesson-1" in classes with two textbooks. */
  slug: string;
  /** True when the class has more than one textbook, so titles name the book. */
  multiBook: boolean;
}

export const ALL_LESSONS: Lesson[] = NCERT_CLASSES.flatMap((cls) => {
  const multiBook = booksFor(cls).length > 1;
  return chaptersFor(cls).map((topic): Lesson => {
    const m = /^c\d+-(?:([a-z]+)-)?(\d+)$/.exec(topic.id);
    if (!m) throw new Error(`Unexpected NCERT topic id ${topic.id}`);
    const num = Number(m[2]);
    return {
      cls,
      topic,
      book: topic.text.split(" · ")[1],
      num,
      slug: multiBook && m[1] ? `${m[1]}-lesson-${num}` : `lesson-${num}`,
      multiBook,
    };
  });
});

export const lessonPath = (lang: string, l: Lesson) => `/${lang}/modules/school-prep/${classSlug(l.cls)}/${l.slug}`;

/** Lesson page for a topic id ("c7-01"), if the page exists for that language. */
export function lessonForTopic(topicId: string): Lesson | undefined {
  return ALL_LESSONS.find((l) => l.topic.id === topicId);
}

export function lessonNeighbours(l: Lesson): { prev?: Lesson; next?: Lesson } {
  const same = ALL_LESSONS.filter((x) => x.cls === l.cls);
  const i = same.indexOf(l);
  return { prev: same[i - 1], next: same[i + 1] };
}

export const lessonSummary = (lang: LessonLang, l: Lesson) => (lang === "hi" ? SUMMARIES_HI[l.topic.id] : l.topic.summary);

/** "Vande Bharatamataram": the lesson title in plain roman letters, as people type it. */
export function plainTitle(dev: string): string {
  return devanagariToPlain(dev)
    .replace(/[^A-Za-z ]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(" ");
}

/** Book names as students type them ("class 11 sanskrit bhaswati chapter 1"). */
const BOOK_SEARCH: Record<string, string> = { "भास्वती": "Bhaswati", "शाश्वती": "Shashwati" };

export function lessonTitle(lang: LessonLang, l: Lesson): string {
  const bookLatin = BOOK_SEARCH[l.book] ?? l.book;
  if (lang === "hi") {
    const base = `कक्षा ${l.cls} संस्कृत ${l.multiBook ? `${l.book} ` : ""}पाठ ${l.num} प्रश्न उत्तर`;
    return fitTitle([base, `: ${l.topic.title}`, " | Sanskritbhashi"]);
  }
  const base = `Class ${l.cls} Sanskrit ${l.multiBook ? `${bookLatin} ` : ""}Chapter ${l.num} Question Answer`;
  return fitTitle([base, `: ${plainTitle(l.topic.title)}`, " | Sanskritbhashi"]);
}

export function lessonDescription(lang: LessonLang, l: Lesson): string {
  const q = l.topic.questions.length;
  const bookLatin = BOOK_LATIN[l.book] ?? l.book;
  const tail = lang === "hi"
    ? ` ${q} प्रश्न, उत्तर और व्याख्या सहित (एनसीईआरटी ${l.book})।`
    : ` ${q} questions with answers and explanations (NCERT ${bookLatin}).`;
  const summary = lessonSummary(lang, l);
  const budget = 165 - titleWidth(tail);
  if (titleWidth(summary) <= budget) return summary + tail;
  const cut = summary.slice(0, budget - 1);
  return cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:]$/, "") + "…" + tail;
}

/** Stable shuffle so the correct option (always index 0 in the data) is not always first. */
export function shuffledOptions(options: string[], seed: string): { text: string; correct: boolean }[] {
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const items = options.map((text, i) => ({ text, correct: i === 0 }));
  for (let i = items.length - 1; i > 0; i--) {
    h = (h * 1103515245 + 12345) >>> 0;
    const j = h % (i + 1);
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

export const lessonUi: Record<LessonLang, {
  lesson: (n: number) => string;
  about: string;
  qa: string;
  qaNote: string;
  showAnswer: string;
  answer: string;
  hint: string;
  practise: string;
  prev: string;
  next: string;
  allLessons: (cls: number) => string;
  count: (n: number) => string;
}> = {
  en: {
    lesson: (n) => `Lesson ${n}`,
    about: "About this lesson",
    qa: "Questions and answers",
    qaNote: "Try each question first, then open the answer to check yourself.",
    showAnswer: "Show answer",
    answer: "Answer",
    hint: "Hint",
    practise: "Practise this lesson as a quiz →",
    prev: "Previous lesson",
    next: "Next lesson",
    allLessons: (c) => `All Class ${c} lessons`,
    count: (n) => `${n} questions`,
  },
  hi: {
    lesson: (n) => `पाठ ${n}`,
    about: "इस पाठ के बारे में",
    qa: "प्रश्न और उत्तर",
    qaNote: "पहले हर प्रश्न का उत्तर स्वयं सोचिए, फिर जाँचने के लिए उत्तर खोलिए। प्रश्न अंग्रेज़ी और संस्कृत में हैं।",
    showAnswer: "उत्तर देखें",
    answer: "उत्तर",
    hint: "संकेत",
    practise: "इस पाठ का प्रश्नोत्तरी के रूप में अभ्यास कीजिए →",
    prev: "पिछला पाठ",
    next: "अगला पाठ",
    allLessons: (c) => `कक्षा ${c} के सभी पाठ`,
    count: (n) => `${n} प्रश्न`,
  },
};
