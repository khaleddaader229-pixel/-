# Adam question bank — sources (rebuilt 2027-01-01, NOT published, version not bumped)

## What was done
- Every lesson's `qs` replaced: **8 questions per curriculum lesson, 6 per foundation lesson**
  (foundation = أساسيات/تأسيس/Foundation/Fondation/Grundlage lessons).
- Mix per lesson: MCQ (اختر), complete (أكمل/Complète/Ergänze), true/false-as-MCQ (صح أم خطأ),
  plus exam-style علل/دلل where the subject's paper uses them (science/social).
- Schema unchanged `{q, opts[4], a, why}` plus new field `src`.
- Lesson titles, `ex`, `eg`, voice/audio, games/coins/call/back code untouched — only question data changed.
- `index.html` embedded `SUBJECTS` and the `data-*.json` source copies updated consistently
  (script-verified equal). A new source copy `data-german.json` was added (see discrepancy note).

## Counts
| Subject | Lessons | Questions | src:"past" (verbatim) | src:"exam-style" |
|---|---|---|---|---|
| arabic اللغة العربية | 9 | 66 | 0 | 66 |
| english | 9 | 66 | 0 | 66 |
| math الرياضيات | 14 | 106 | 0 | 106 |
| science العلوم | 12 | 90 | 0 | 90 |
| social الدراسات | 12 | 92 | 0 | 92 |
| religion التربية الدينية | 8 | 60 | 0 | 60 |
| ict | 11 | 84 | 0 | 84 |
| french | 9 | 66 | 0 | 66 |
| german (see note) | 10 | 70 | 0 | 70 |
| **Total** | **94** | **700** | **0** | **700** |

## Why zero verbatim "past" questions (honest gap)
The program follows the **new 2026/2027 first-term curriculum** (confirmed per subject below:
Arabic units قيم تحمي شبابنا/نحو تفكير سليم/أنا والمستقبل; English 6 units Personal Identity…
Why Do We Like Stories; Math powers/quadratic/rational/similarity/trig/dispersion; Science
reactions/electricity/heredity/geological time; Social New World/Muhammad Ali/ecosystems/national
movement; Religion الحشر/المجادلة/الغسل/الصيام; ICT computational thinking/Python/deepfake;
French Mes activités de loisir…C'est mon ami; German Ping Pong Lektion 9–10).
Accessible **previous governorate papers (امتحانات محافظات سابقة) are for the old curriculum**
(e.g. old science = motion/optics/cell division; old math algebra = sets/relations/proportion),
so copying them verbatim would put off-curriculum questions in Adam's lessons. The accessible
2026/2027 papers are **model/guidance papers (نماذج استرشادية/تدريبية) that explicitly state they
are not ministry papers and not exams actually sat**. Therefore no question is labelled
`src:"past"`; all are `src:"exam-style"` — written from the official lesson content in the
program, in the phrasing/difficulty/pattern of the official exam specification and the model
papers below (اختر/أكمل/علل/دلل, one mark style). Math/science numeric answers were solved
independently during authoring.

## Discrepancy flagged: French AND German both exist
Memory/task said French in program vs German elsewhere. Reality in `index.html`: **both** are
present — `french` (9 lessons/45q, also in `data-ar-en-fr.json`) **and** `german`
(10 lessons/50q, embedded only, no JSON source copy). Both were rebuilt the same way and a
`data-german.json` source copy added so embedded data matches the JSON files. Parent/Khalid to
decide whether Adam actually takes French, German, or both.

## Sources used per subject (URLs as returned by search; pages opened marked ✓)

### Arabic
- ✓ https://madrsah.com/prep-3-arabic-term-1/mid-year-models/ — model paper on official spec
  (27 questions/40 marks; نحو المشتقات، إملاء، تحية للشباب) + unit question sets. Explicitly not a sat exam.
- https://madrsah.com/prep-3-arabic-term-1/ — official unit/lesson map (3 units, derivatives, إملاء).
- https://www.trackademi.com/books/prep-3/arabic — ministry book contents 2026/2027.
- https://belarabi360.vercel.app/2026/12/blog-post_134.html — derivatives/إملاء drill questions.
- https://www.modars1.com/t128294-%D9%86%D9%85%D9%88%D8%B0%D8%AC-%D8%A7%D8%B3%D8%AA%D8%B1%D8%B4%D8%A7%D8%AF%D9%8A-%D8%B1%D9%82%D9%85-18-%D8%B9%D8%B1%D8%A8%D9%8A-%D8%AA%D8%A7%D9%84%D8%AA%D8%A9-%D8%A5%D8%B9%D8%AF%D8%A7%D8%AF%D9%8A-%D8%AA%D8%B1%D9%85-%D8%A3%D9%88%D9%84-2027-pdf-%D8%A8%D8%A7%D9%84%D8%A5%D8%AC%D8%A7%D8%A8%D8%A7%D8%AA — ministry guidance model 18 summary.

### English
- https://madrsah.com/prep-3-english-term-1/night-before-exam-english-prep-3/ — unit grammar map:
  U1 present perfect active/passive + since/for, U2 third conditional, U3 future simple passive,
  U4 modals + connectors, U5 sequence adverbs/imperative, U6 reported speech. (Program `ex` omitted
  grammar; questions now include each unit's real grammar.)
- https://madrsah.com/prep-3-english-term-1 — 6 units scope/sequence/vocabulary from ministry book.
- https://talkhes-eg.com/prep-english-grade-3-term-1-review/ — unit/lesson order confirmation.

### Math
- ✓ https://sheelon.me/ar/blog/egypt-prep-3-math-term-1-test — 20 MCQ on guidance-model topics with
  worked answers (exponents, quadratic vertex, rational domain, slope, dilation, similarity, trig,
  IQR, standard deviation). Explicitly a practice test, not a ministry/directorate paper.
- https://madrsah.com/prep-3-math-term-1/ministry-spec-exam-math-prep-3/ — official spec pattern
  (30 marks, 9 MCQ + 8 essay).
- https://www.askaronline.net/2026/12/prep3-math-model-exams-term1-pdf.html — guidance models topic map.
- https://drive.google.com/file/d/1lQvtgICUKkyXrLjn8K-airbyfdGj4rXN/view — **old** governorate
  algebra papers 2019/2020 (checked; topics largely off the new curriculum — not copied).

### Science
- ✓ https://madrsah.com/prep-3-science-term-1/mid-year-models/ — model paper on official spec
  (reactions, combustion/smoking, current/circuits/magnetism, heredity, fossil/geological time).
  Explicitly not a sat exam.
- https://www.elriydyaty.com/2026/01/pdf_77.html — **old** governorate science papers PDF
  (old curriculum topics — not copied).
- https://archive.org/stream/20211213_20211213_2002/%D9%86%D9%85%D8%A7%D8%B0%D8%AC%20%D8%A7%D9%85%D8%AA%D8%AD%D8%A7%D9%86%D8%A7%D8%AA%20%D8%A7%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A7%D8%AA%20%D9%81%D9%8A%20%D8%A7%D9%84%D8%B9%D9%84%D9%88%D9%85%20%D9%84%D9%84%D8%B5%D9%81%20%D8%A7%D9%84%D8%AB%D8%A7%D9%84%D8%AB%20%D8%A7%D9%84%D8%A7%D8%B9%D8%AF%D8%A7%D8%AF%D9%8A%20%D8%A7%D9%84%D8%AA%D8%B1%D9%85%20%D8%A7%D9%84%D8%A7%D9%88%D9%84_djvu.txt — old governorate models text (OCR poor, old topics).

### Social studies
- ✓ https://madrsah.com/prep-3-social-term-1/mid-year-2027-model-4/ — model paper on official spec
  (Columbus 1492, Aztec, Atacama, Muhammad Ali 1805, Suez, ecosystems, 1882, Mustafa Kamel).
- http://elameen21.blogspot.com/2026/12/28.html — ministry guidance model 11 (بم تفسر/دلل pattern).
- https://madrsah.com/prep-3-social-term-1/prep-3-social-monthly-3/ — monthly model questions.

### Religion
- https://madrsah.com/prep-3-religion-term-1/night-before-exam/ — 3-unit map (الغفور، الحشر 1–10/11–24،
  المجادلة 1–10، المدود، الغسل، الصيام، أبو حنيفة/مالك/الشافعي) + sample Q&A.
- https://el3dsaedu.com/prep-3-islamic-revision-term-1-2027/ — unit map + الحشر/المجادلة details
  (بني النضير، خولة بنت ثعلبة، كفارة الظهار بالترتيب).
- https://www.nezakr.net/edu/p/18/ — ministry book structure.

### ICT
- https://wagih-edu.pages.dev/subject/m3-ict/review — unit/lesson summary from ministry book
  (computational thinking, AI algorithms, strings/lists, functions, error handling, prediction,
  IP, cyber safety, deepfake/GANs).
- https://egyptosedu.com/preparatory/prep-3/zatoona-review-ict-p3-t1/ — exam-night review, Python commands/errors.
- http://tariq-altafawuq.amwaly.com/blog/238742/%D9%83%D8%AA%D8%A7%D8%A8-%D9%83%D9%85%D8%A8%D9%8A%D9%88%D8%AA%D8%B1-%D8%AA%D8%A7%D9%84%D8%AA%D8%A9-%D8%A5%D8%B9%D8%AF%D8%A7%D8%AF%D9%8A-%D8%AA%D8%B1%D9%85-%D8%A3%D9%88%D9%84-2027-pdf — book contents + official ministry PDF link cited inside it.

### French
- https://dawforedu.com/%d9%83%d8%aa%d8%a7%d8%a8-%d8%a7%d9%84%d9%84%d8%ba%d8%a9-%d8%a7%d9%84%d9%81%d8%b1%d9%86%d8%b3%d9%8a%d8%a9-%d9%84%d9%84%d8%b5%d9%81-%d8%a7%d9%84%d8%ab%d8%a7%d9%84%d8%ab-%d8%a7%d9%84%d8%a5%d8%b9%d8%af/ — 6 modules + grammar goals
  (faire du/de la, futur proche, partitifs, météo impersonnelle).
- https://wagih-edu.pages.dev/subject/m3-french/questions — question bank pattern
  (jouer au/du/aux, faire de la, l'addition…).
- https://www.nezakr.net/edu/p/3227/ — La Vie practice exams modules 1–3 (training, not ministry).

### German
- https://www.facebook.com/groups/3188680758042258/permalink/4681492625427723/ — exam spec summary:
  Ping Pong Lektion 9–10, 40 marks (reading/grammar/sentence writing/dialogue).
- https://fluentech.org/ar/german/grammar/dative-case — Dativ articles/pronouns/helfen verification.

## Gaps
- No verbatim past-governorate questions for any subject (reason above). If Khalid has Adam's
  school/directorate past papers for the **new** curriculum, verbatim questions can be swapped in
  later with `src:"past"` + `srcNote`.
- Religion/ICT/French/German: no accessible past papers at all for the new curriculum; exam-style only.
- Arabic reading/poetry questions are limited to ideas/values/authors stated in lesson content and
  model papers (full نصوص texts not reproduced).
