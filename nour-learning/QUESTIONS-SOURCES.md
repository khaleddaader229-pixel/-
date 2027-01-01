# Nour El Din — Question Bank Sources (rebuilt 2027-01-01)

52 lessons × 8 questions = **416 questions** (was 260). English first, Arabic underneath
(question / options / explanation), same HTML pattern as before. Every question carries
`src` (`"past"` or `"exam-style"`) and `srcNote` in the data files and in the embedded
`SUBJECTS` in `index.html`.

## Counts: verbatim past-paper vs exam-style

| Subject | Lessons | Questions | src:"past" | src:"exam-style" |
|---|---|---|---|---|
| Principles of Accounting 1 | 10 | 80 | 11 | 69 |
| Principles of Management | 10 | 80 | 13 | 67 |
| Pure Mathematics | 10 | 80 | 0 | 80 |
| Principles of Microeconomics | 10 | 80 | 8 | 72 |
| English 1 | 12 | 96 | 0 | 96 |
| **Total** | **52** | **416** | **32** | **384** |

Answer positions are evenly spread (20/20/20/20 per 80-question subject, 24 each for English).

## Honest gap: Badr University papers are not public

No Badr University (BUC) past exam papers for these courses were found public on the web
(searched 2027-01-01). The official BUC study plan confirms the exact Level-1 courses and
codes — MGT1101 Principles of Management, ACC1101 Principles of Accounting (1),
ECN1101 Principles of Microeconomics, MTH1105 Pure Math, GNR1101 English (1):
https://buc.edu.eg/new-undergraduate/business-and-economics-new-2/

So `src:"past"` questions come from **other universities' real past papers** for the same
subjects (below), verified by opening the source. Everything else is `src:"exam-style"`:
written in exam format (MCQ, true/false-as-MCQ, calculation MCQ) on the standard textbook
topics of the exact subject/lesson — not invented topics, and never labelled as past-paper.

Adaptation note (honesty): past-paper questions originally in Arabic are translated to
English-first (Nour is examined in English) with the Arabic underneath; where the original
had 3 options (Al-Azhar), a 4th distractor was added; true/false statements keep their
original wording and are presented as 4-option MCQ. English-language past questions
(Cairo, Gaza) keep their original English wording.

## Past-paper sources actually used (opened and verified)

### Accounting — 11 past
- Al-Azhar University, Faculty of Commerce, Principles of Accounting 1, 1st year, 2020
  (7 questions: double-entry rule, compound entry, balance-sheet contents, fixed assets,
  statements prepared from trial balance, accounting equation, notes receivable/payable):
  https://studentsalem.blogspot.com/2024/12/1-2020-1.html
- Cairo University, Faculty of Commerce, English Section, Financial Accounting final,
  27/12/2017 (4 true/false statements verbatim: revenue recognition, adjusting entries vs
  trial balance, book value, depreciation affecting both statements):
  https://www.coursehero.com/file/126371408/Model-1/
  (only page 1 of 8 is publicly previewable; nothing beyond it was used or claimed)

### Management — 13 past
- Islamic University of Gaza, Faculty of Commerce, Business Administration (2) final exam
  2011/2012, in English (productivity definition, Mintzberg interpersonal roles, Fayol vs
  Taylor, directing/goal-setting, goals as foundation of planning, MBO elements, Iowa
  leadership styles, programmed decisions, and 5 communication MCQs/T-F):
  https://www.scribd.com/document/372737238/finanl-exam12012-doc

### Microeconomics — 8 past
- Sana'a University, Faculty of Commerce & Economics, Principles of Microeconomics
  midterm, 04/11/2019 (opportunity cost, PPC concavity, micro definition, expected price
  rise shifting demand, inferior goods, income/substitution effects, necessities inelastic,
  perfectly competitive demand infinitely elastic):
  https://www.scribd.com/document/648794227/%D8%A7%D8%AE%D8%AA%D8%A8%D8%A7%D8%B1%D8%A7%D8%AA-%D8%A7%D9%82%D8%AA%D8%B5%D8%A7%D8%AF-%D8%AC%D8%B2%D8%A6%D9%8A

### Math — 0 past (gap)
Egyptian first-year Faculty of Commerce math papers exist as scanned images on Facebook
(e.g. Ain Shams Business Mathematics Jan 2025; Beni Suef Mathematics final 2025/2026
covering 3×3 determinants, 2×2 inverse, marginal cost/revenue applications), but their
question text could not be verified verbatim from an opened text source, so **none** are
labelled past. Topics/format follow those papers + standard Pure Math for business:
- https://www.facebook.com/groups/279082399773770/permalink/1898009981214329/
- https://www.facebook.com/TegaraBNS.students/posts/pfbid026uPqYTR4moxs8o4L1r1B3aBqezhiZB8cz5rscyPVx42jWas7VWNUzQsvto9awgzTl

### English 1 — 0 past (gap)
No verifiable Badr/Egyptian-university English 1 (GNR1101) past-paper text was found public.
The one opened Egyptian university English exam (Benha Faculty of Computers & Informatics,
2012/2013) is an answer key for a different faculty/course, so nothing was taken from it:
https://mail.fci.bu.edu.eg/images/namazeg/1/اللغة الانجليزية.pdf
English questions are exam-style A2 general/business English on the 12 existing lesson
topics (be/have, present/past/future, questions & negatives, pronouns, prepositions,
adjectives/adverbs, comparatives, modals, business vocabulary, reading & writing).

## Exam-style topic sources (standard outlines, not past papers)

- Accounting: OpenStax *Principles of Accounting, Volume 1* ch. 1–5 outline (accounting
  cycle, adjusting, closing): https://opentechbook.com/book/principles-of-accounting-volume-1/
- Management: standard POLC framework (planning, organizing, leading, controlling),
  Maslow/Herzberg, decision-making, communication — Robbins/Coulter-style outline.
- Microeconomics: standard principles outline (scarcity, demand/supply, equilibrium,
  elasticity, utility, production, costs, perfect competition, monopoly). Some exam-style
  items are adapted from a university question set with answers (Umm Al-Qura University,
  microeconomic analysis question set — a question bank, **not** a dated past paper, hence
  labelled exam-style in `srcNote`):
  https://drive.uqu.edu.sa/_/madjelassi/files/Microeconomics%20Questions%20with%20answers.pdf
- Math: algebra, sets, functions, limits, derivatives + applications, max/min,
  integration, matrices/determinants, equations — first-year Pure Math for business.
- English: A2 grammar/vocabulary/reading-writing per lesson titles above.

## Build / publish notes for parent

- Updated consistently: `data-acc-mgmt-en.json`, `data-math-micro-en.json`,
  `data-english-en.json` (English-first sources), Arabic mirrors `data-acc-mgmt.json`,
  `data-math-micro.json`, `data-english.json` (same questions, Arabic q/opts/why),
  and `index.html` embedded `SUBJECTS` (only that one line changed vs previous index;
  lessons/voice/games/coins/call/back button untouched).
- **Do NOT run `build.py` as-is before publishing**: it regenerates `index.html` from
  `adam-learning/index.html` and would drop Nour's 2027-01-01 patches (version marker,
  back button, auto-update) unless they are re-applied. The index already serves the new
  416 questions; parent only needs the grouped version bump + publish.
- Not published, version not bumped (still `20270101-backbtn1`), per instructions.
- Validation done: JSON parses; 8/lesson; 4 options; answer index in range and evenly
  spread; index embedded questions match the English source files exactly (q/a/src);
  calculation answers re-solved; all inline JS passes `node --check`; node simulation
  read all 416 embedded questions successfully.
