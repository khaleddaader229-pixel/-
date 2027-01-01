# Hamza + Malek — Question Bank Sources (Grade 4 Primary, Term 1, Egypt)

Rebuilt 2027-01-01. **Not published; version not bumped** (parent publishes grouped).

## What changed

- Every curriculum lesson in `curr-ar-en.json`, `curr-math-sci.json`,
  `curr-soc-rel-ict.json` now has **8 questions** (was 5), each with **4 options**
  (was 3): `{q, opts[4], a, why, src}` plus `srcNote` only for verbatim past items.
- The embedded `CURRICULUM_2026` JSON in `index.html` was regenerated from the
  three curr files and verified byte-for-byte equal in content (`embedded == merged curr`).
- Nothing else in `index.html` was touched: separate Hamza/Malek identities,
  progress, coins, games, call, back button and voice code are unchanged.
  The foundational `SUBJECTS` lessons and the separate `EXAM` bank were **not**
  in scope and were left as-is.
- Question types follow real Grade-4 Egyptian papers: اختر (MCQ), أكمل
  (complete), صح أم خطأ (true/false as MCQ), صِل (matching as MCQ), plus
  reading-comprehension items in English/AL. Wording is short and readable
  aloud; difficulty runs easy → exam level within each lesson.
- Answer positions are balanced: a=0 ×111, a=1 ×110, a=2 ×117, a=3 ×110.

## Counts: verbatim past vs exam-style

`src:"past"` is used **only** where question + all four options were verified
verbatim in an opened source. Everything else is `src:"exam-style"`: written
in exam form strictly from the existing lesson content (`ex`/`eg`), which
matches the official Term-1 lesson topics (see curriculum sources below).
No source, topic or answer was fabricated.

| Subject | Lessons | Questions | Verbatim past | Exam-style |
|---|---|---|---|---|
| arabic | 6 | 48 | 0 | 48 |
| english | 6 | 48 | 0 | 48 |
| englishal | 5 | 40 | 0 | 40 |
| german | 5 | 40 | 0 | 40 |
| math | 8 | 64 | 9 | 55 |
| science | 8 | 64 | 1 | 63 |
| social | 6 | 48 | 0 | 48 |
| religion | 6 | 48 | 0 | 48 |
| ict | 6 | 48 | 0 | 48 |
| **Total** | **56** | **448** | **10** | **438** |

### The 10 verbatim past items

Math (9) — first-term 2023/2024 Grade-4 math integration (دمج) paper,
transcribed at شبابيك; answers recomputed and checked:
rounding 34,049; 613−247; 6 hours→minutes; 1L+500ml; rectangle area 6×5;
prime number; GCF(12,6); common multiple of 2,3; 9÷3×4.
Each carries `srcNote` with that citation and URL.

Science (1) — "ماذا يحدث للضوء عند سقوطه على سطح خشن؟" with its four
options, from the official 2025/2026 first-term Grade-4 science paper of
إدارة الشيخ زويد (North Sinai), transcribed at درسولى (the site states the
official papers carry no printed answer key; the answer ينتشر was verified
against the curriculum). Carries `srcNote` with citation and URL.

## Sources opened (browser.open) and used

Curriculum shape / lesson topics:
- Math units 1–8 in textbook order: https://madrsah.com/grade-4-math-term-1/
- Arabic assessment models by the exact lesson texts (كل منا له حلم، صندوق
  الأحلام، من أنا؟، اسلمي يا مصر، قوة الأخلاق، الغالي المجاني، فكّر قليلًا،
  طريق السعادة، رسالة إلى أصدقاء الطبيعة، الشجرة العجوز، أفعال صغيرة، في
  البستان): https://www.daresouli.com/2026/12/selah-telmiz-arabic-primary-4-term-1-2027-assessments-interactive.html
- German second-language exam specification (greetings, numbers, introducing
  self/age; matching, odd-one-out, sentence building):
  https://elearnningcontent.blob.core.windows.net/elearnningcontent/content/prim/semester1/Grade4/pdf/german_exam_paper_second_language_t1.pdf

Past / model exam papers (question forms and, where marked, verbatim items):
- Math past paper (verbatim source): https://shbabbek.com/show/292528
- Science official papers 2025/2026 (verbatim source): https://www.daresouli.com/2026/12/science-grade-4-term-1-2026-interactive-exam.html
- Social studies papers/models (forms: أكمل، صواب/خطأ، بم تفسر، MCQ):
  https://shbabbek.com/show/292482
- English full model exam (listening T/F, vocabulary MCQ, comparatives,
  reading): https://mr-mohammed-amer-english.pages.dev/exams/primary-4-full-model-c
- Religion guidance models with answers (الانفطار/التكوير/عبس، الزكاة،
  الإيمان بالرسل، المؤاخاة، وثيقة المدينة): https://shbabbek.com/show/292424
- ICT model on the official training-model spec (MCQ + true/false):
  https://madrsah.com/grade-4-ict-term-1/mid-year-2027-model/

Searches also run (browser.search) for امتحانات سابقة per subject
(arabic/math/science/english/social/religion/ict/german + curriculum
distribution); only opened pages above were relied on for any verbatim claim.

## Gaps (honest limits)

- **Arabic / English / Social / Religion / ICT:** opened sources were model
  or guidance papers, or transcriptions without complete option sets
  (Arabic MCQ options were not in the extracted text). Copying them as
  "past" would have been unverifiable, so all items are exam-style from the
  lesson content, using those papers' question forms.
- **Science:** the official 2025/2026 papers cover topics wider than this
  app's simplified chapters (adaptation, digestive/respiratory systems,
  forces). Only one verbatim item fit an existing lesson (light) without
  importing an out-of-lesson topic; the rest are exam-style.
- **English AL / German:** no official past paper with extractable
  question+options was found. German questions stay within the existing
  lesson vocabulary; note the official Grade-4 German spec covers only
  Tamburin lessons 1–2 (greetings, numbers to 6, games, age), while this
  app's german lessons 3–5 (family/school, food/animals, sein/haben) go
  beyond that spec — flagged, not changed (lesson content was out of scope).
- Existing lessons are simplified summaries, not the full textbook;
  questions were deliberately bounded by each lesson's `ex`/`eg` so Hamza
  is never tested on material the app has not taught him.
- Local render check: JSON validated, index↔curr equality verified, and the
  page's JS passes `node --check`; no headless browser was available in
  this environment for a visual render, so parent should eyeball one lesson
  per subject after publishing.
