# Math AA · Exercise bank & HL tests

Offline copy of the **Math AA (analysis and approaches)** exercise bank (2024 edition) and the
Math AA HL / old Math HL tests from [christosnikolaidis.com](https://www.christosnikolaidis.com/en/maa-exercise/),
wrapped in a small static page with a per-topic question tracker.

**Live:** https://chxyin.github.io/mathaa/

## What's inside

| | |
|---|---|
| exercise sets | 67 pdfs, each with a plain copy, an `eco` copy (no working space) and a solutions pdf |
| HL tests | 56 papers — questions, solutions and a Word version where the author published one |
| content files | 366 (pdf / doc / docx) |
| questions counted | 2,265, read from each exercise pdf |

Topics: 1 Number and algebra · 2 Functions · 3 Geometry and trigonometry · 4 Statistics and probability · 5 Calculus.
Tests are split into *new (Math AA HL, 2019→)* and *old (Math HL, pre-2019)*.

## The tracker

Each topic is two cards: the wide one lists the pdfs, the narrow one on the right tracks **how many
questions you've done in each pdf**, with a slider, `−`/`+` per pdf, and a per-topic total
(`Topic 1 · 0 / 397` … `Topic 5 · 0 / 633`).

Progress lives in `localStorage` (`maa.archive.v1.qset`), so it is per browser and per origin —
that is, the numbers you type on the Pages site are separate from the ones on a local copy of
`index.html`. Open / closed topics and scroll position are remembered too
(`maa.archive.v1.open`, `maa.archive.v1.scroll`).

## Notes

- Everything is served straight from the repo; all links are relative, so the page also works from
  a local folder (`file://`) with no server.
- `manifest.json` holds the parsed index; `index.html` embeds the same data, `client.js` renders it.
- Word files flagged `Word 缺失` are documents the source site points at but no longer serves
  (Google Docs 410 / deleted). One test, *2023 Vectors P1 P2*, has no solutions file published at
  all and is labelled `答案缺失`.
- Files are mirrored for personal study; all rights belong to the original author.
