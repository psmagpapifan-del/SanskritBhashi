// NCERT lesson pages (src/lib/ncertLessonPages.ts): every lesson has a unique URL, a Hindi summary,
// and titles/descriptions that fit search results.
import { test } from "node:test";
import assert from "node:assert/strict";
import { ALL_LESSONS, lessonDescription, lessonTitle, LESSON_LOCALES } from "../../src/lib/ncertLessonPages.ts";
import { SUMMARIES_HI } from "../../src/lib/ncert/summariesHi.ts";
import { titleWidth } from "../../src/lib/gitaPageText.ts";

test("every NCERT lesson has a page with a unique URL", () => {
  assert.equal(ALL_LESSONS.length, 105);
  const urls = new Set(ALL_LESSONS.map((l) => `${l.cls}/${l.slug}`));
  assert.equal(urls.size, ALL_LESSONS.length);
  assert.ok(ALL_LESSONS.some((l) => l.slug === "bhaswati-lesson-1" && l.cls === 11));
  assert.ok(ALL_LESSONS.some((l) => l.slug === "lesson-1" && l.cls === 10), "single-book classes use lesson-N");
});

test("every lesson has a Hindi summary, and no summary is orphaned", () => {
  const ids = new Set(ALL_LESSONS.map((l) => l.topic.id));
  for (const id of ids) assert.ok(SUMMARIES_HI[id]?.trim(), `missing Hindi summary for ${id}`);
  for (const id of Object.keys(SUMMARIES_HI)) assert.ok(ids.has(id), `summary for unknown lesson ${id}`);
});

test("lesson titles and descriptions fit search results", () => {
  for (const l of ALL_LESSONS) {
    for (const lang of LESSON_LOCALES) {
      const t = lessonTitle(lang, l);
      const d = lessonDescription(lang, l);
      assert.ok(titleWidth(t) <= 66, `${lang} ${l.topic.id} title too long: ${t}`);
      assert.ok(titleWidth(d) <= 165, `${lang} ${l.topic.id} description too long: ${d}`);
      assert.match(t, lang === "hi" ? /प्रश्न उत्तर/ : /Question Answer/);
    }
  }
});
