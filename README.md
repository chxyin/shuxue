# Math AA · Exercise bank & HL tests

Offline copy of the **Math AA (analysis and approaches)** exercise bank (2024 edition) and the
Math AA HL / old Math HL tests from [christosnikolaidis.com](https://www.christosnikolaidis.com/en/maa-exercise/),
wrapped in a small static page with a per-topic question tracker.

**Live:** https://chxyin.github.io/shuxue/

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

Progress is saved to `localStorage` (`maa.archive.v1.qset` + per-topic timestamps in
`maa.archive.v1.qset.t`), so it survives reloads. Open / closed topics and scroll position are
remembered too (`maa.archive.v1.open`, `maa.archive.v1.scroll`).

### Sync across devices

`localStorage` is per browser per site, so on its own it can't follow you from laptop to phone.
The **云同步** button in the toolbar fixes that:

1. Create a GitHub token once — [github.com/settings/tokens/new?scopes=gist](https://github.com/settings/tokens/new?scopes=gist)
   (`gist` scope only, no expiration is fine) — and paste it into the panel.
2. The page stores the numbers in a **secret gist** in your own account (`maa-tracker.json`) and
   finds it again automatically.
3. On the other device, open the site, paste the same token, and the digits appear.

Nothing is written to this repo; the token lives only in that browser's `localStorage`
(`maa.archive.v1.sync`). Edits are pushed ~1 s after you stop clicking, and pulled on load, on
tab focus and every 60 s. Merging is per topic, newest edit wins, so working on topic 1 on one
device and topic 5 on another keeps both; a topic cleared on one device clears on the other.
Without a token the page is unchanged and fully offline.

There are also **导出备份 / 导入备份** buttons in the panel (plain JSON) if you prefer a file.

## Notes

- Everything is served straight from the repo; all links are relative, so the page also works from
  a local folder (`file://`) with no server.
- `manifest.json` holds the parsed index; `index.html` embeds the same data, `client.js` renders it.
- Word files flagged `Word 缺失` are documents the source site points at but no longer serves
  (Google Docs 410 / deleted). One test, *2023 Vectors P1 P2*, has no solutions file published at
  all and is labelled `答案缺失`.
- Files are mirrored for personal study; all rights belong to the original author.
- This repo is public (free GitHub Pages only serves public repos); it contains the mirrored PDFs,
  never the token or the progress gist.
