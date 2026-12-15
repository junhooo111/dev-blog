---
title: "My AI coworker starts day one every day, so I gave my repo four drawers"
description: "AI forgets yesterday when a session ends. So I built a map, a status log, a decision log, and a research drawer into the repo. 15 ADRs and a chick's story."
tags: ai, claudecode, documentation, productivity
canonical_url: https://velog.io/@junhooo111/ai-coworker-first-day
cover_image: https://raw.githubusercontent.com/junhooo111/dev-blog/main/posts/2026-12-repo-as-memory/img/thumbnail.png
---

![Chick walking](https://raw.githubusercontent.com/junhooo111/dev-blog/main/posts/2026-12-repo-as-memory/img/chick-walk.gif)

*(A chick lives on my desktop. Most of the time it says nothing. Now and then it nags: "This button has no name." It's the mascot of this post, and when a hard term shows up, it explains it in the "Chirp Glossary".)*

> This chick is one of the animals in **[Dotchi Pet](https://github.com/junhooo111/dotchi-pet)**, a desktop pet I built. It wanders around your desktop, and when a localhost page you're developing misses basics like image alt text or a button with no name, it tells you in a speech bubble. It's free and open source, for Windows and macOS. This post is a dev log from building that project together with AI.

I spent today on homework. The homework was 15 decision records. The project is only three weeks old, and I already can't remember why I did half of it. The answers are somewhere in about 900 lines of work log. Somewhere.

The culprit is the AI. More precisely, its memory. It doesn't remember what it did yesterday. Complaining doesn't change that, so I decided to change myself.

## An employee who starts day one, every day

![A chick who lost its memory](https://raw.githubusercontent.com/junhooo111/dev-blog/main/posts/2026-12-repo-as-memory/img/chick-amnesia.gif)

*(Every time I open a new session, the chick makes this face. So do I.)*

AI coding tools like Claude Code forget a conversation (a session) once it ends. Every new session is day one on the job: full of energy, knowing nothing.

Say I told it yesterday, "The auction house takes no fees." Today's new hire doesn't know why, so it happily builds fee logic, eyes sparkling, expecting praise. Just imagining it is a little scary.

At first I kept repeating the same explanation in the chat window. After about three weeks, there was too much to explain. That couldn't go on.

> **Stop trying to give the AI a memory. Turn the repo into the memory.**

I wrote the handover document a new hire would read on arrival: what is where, why things were decided that way, how far we've got. Then it doesn't matter if the employee changes, or if I come back after a month off. Honestly, it's less for the AI and more for me a month from now. I won't remember either.

## A memory box with four drawers

![A chick reading documents](https://raw.githubusercontent.com/junhooo111/dev-blog/main/posts/2026-12-repo-as-memory/img/chick-reader.gif)

*(With glasses on, it looks the part. It's not pretending to read. It's really reading.)*

The `docs/` folder of this repo is split into four drawers. A collection of documents like this is called a KB.

> <img src="https://raw.githubusercontent.com/junhooo111/dev-blog/main/posts/2026-12-repo-as-memory/img/chick-chirp.gif" width="36" alt="chirp">
>
> **Chirp Glossary: KB**
> Short for Knowledge Base. It's an encyclopedia just for one project, read by people and AI alike. `CLAUDE.md` in the list below is the instruction file Claude Code reads first when it opens a session. Chirp.

- **Map** (`CLAUDE.md`, `docs/README.md`): What's where? What should I run?
- **Status** (`docs/progress.md`, `docs/worklog.md`): Where are we now? What's next?
- **Decisions** (`docs/DECISIONS.md`, ADR for short): **Why** did we decide this?
- **Research** (`docs/research/`): Where did this come from? How far can I trust it?

I set the new hire's job in advance. Read `CLAUDE.md`, the doc map, and `progress.md`, in that order. At the end of the day, write to `worklog.md` and update `progress.md`. And finally, I made the AI ask itself this:

> "Could the next session pick up from these documents alone?"

If a decision lives only in the conversation, it moves into a document before we clock out. That one question prevents more than I expected.

## The day I wrote 15 "whys" at once

Code tells you "what", but not "why". When the AI doesn't know the reason, it **rebuilds something plausible.** People do that too, to be fair.

So I write decisions down separately, as ADRs.

> <img src="https://raw.githubusercontent.com/junhooo111/dev-blog/main/posts/2026-12-repo-as-memory/img/chick-chirp.gif" width="36" alt="chirp">
>
> **Chirp Glossary: ADR**
> Architecture Decision Record. One entry per decision, recording not just what you decided but **why, and what you gave up.** Chirp.

Here's what one real entry looks like (the actual file is in Korean; I translated it here).

```markdown
## ADR-012 The README image script only deletes its own folder
- Status: Accepted
- Date: 2026-12-15
- Context: make-readme-images.mjs wiped all of docs/images and rebuilt it,
  so my hand-made banner and GIFs had silently disappeared since v0.32.0.
- Decision: The script only clears the subfolders it creates.
- Alternatives: Move the hand-made images to another folder
  (rejected: too many paths to change).
```

There are two rules. Old decisions are never deleted; they're marked `Superseded (ADR-NNN)`. Numbers are never renumbered. The reason a decision was reversed has to stay, so we don't have the same argument twice.

But I wrote all 15 of these today (2026-12-15), in one sitting. It's like writing your whole summer diary on the last night of vacation. Diaries like that get the dates wrong. So at the top of the document I said up front that these are **records written after the fact.** I pulled the evidence from the work log and design docs, and where the record had no "alternatives", I didn't invent any; I wrote `no record`. The dates are "the first day it appears in the record", so they may differ from the real decision day. I can cram the diary, but I won't lie in it.

## Every accident added one line to the rules

![A chick knight](https://raw.githubusercontent.com/junhooo111/dev-blog/main/posts/2026-12-repo-as-memory/img/chick-knight.gif)

*(A knight guarding the hooks. The helmet is a bit big. I'm not sure it can see.)*

I didn't design the rules in advance. They grew with every accident.

**The images that were gone for weeks**
The script that builds the README images was deleting the whole `docs/images` folder and rebuilding it. My hand-made banner and five GIFs had been missing since v0.32.0, and I didn't notice for a while. I only found out when I saw a broken image in the README myself. If I can miss it for weeks, I should be the first one to get nagged by the chick. Now the script only deletes its own subfolder.

**The push that almost went out under someone else's name**
Another GitHub account was logged in on one PC. A push to my personal repo went out as that account and was rejected with a 403. Strictly speaking it wasn't someone else's name, just a different account. The person is me. Writing "use only this account" in a document didn't feel like enough, so I blocked it with a git hook.

> <img src="https://raw.githubusercontent.com/junhooo111/dev-blog/main/posts/2026-12-repo-as-memory/img/chick-chirp.gif" width="36" alt="chirp">
>
> **Chirp Glossary: hook**
> A check script that runs automatically right before a commit or push. If it fails, the commit or push is refused. Like a security guard at the door. Chirp.

If I commit with another account's name or email, `pre-commit` refuses; if I push, `pre-push` refuses. I gave the AI a rule too: never bypass a hook (`--no-verify`).

**Before the penguin's eye moves one pixel**
This one I blocked before any accident. Every animal in [Dotchi Pet](https://github.com/junhooo111/dotchi-pet) is drawn by code. There isn't a single image file. There are 80 species and no files. So while fixing a cat's ear, I could move a penguin's eye by one pixel without touching it. A penguin whose eye moves one pixel is winking. A winking penguin is cute, but it wasn't on purpose. So I added a "picture fingerprint" test that stores a hash of every animal's finished drawing. If a drawing changes, the fingerprint changes and the test fails, and I only save new fingerprints when I changed something on purpose. One more rule comes with it: look at the changed picture with my own eyes before committing. A hash only says "it changed", not "it got better".

> <img src="https://raw.githubusercontent.com/junhooo111/dev-blog/main/posts/2026-12-repo-as-memory/img/chick-chirp.gif" width="36" alt="chirp">
>
> **Chirp Glossary: hash**
> A short string, a "fingerprint", made from some data. The same picture always gives the same fingerprint, and changing a single pixel gives a completely different one. Chirp.

The lesson is one thing. Don't just write rules in documents. Where you can, **make a test or a hook block it by machine.** AI and people both skip documents sometimes. I skip them too, even the ones I wrote.

## A box for "I don't know"

![A chick researching](https://raw.githubusercontent.com/junhooo111/dev-blog/main/posts/2026-12-repo-as-memory/img/chick-researcher.gif)

*(A monocle makes you suspicious. Research documents need this chick.)*

When I have the AI do research and keep the result as a document, I call it a DR.

> <img src="https://raw.githubusercontent.com/junhooo111/dev-blog/main/posts/2026-12-repo-as-memory/img/chick-chirp.gif" width="36" alt="chirp">
>
> **Chirp Glossary: DR**
> Deep Research record. One document with what was researched, the sources, and how far you can trust it. Chirp.

The problem is that when AI does research, it writes a plausible story with great confidence. Confidence arrives before facts. So I forced a format on research documents.

```markdown
# <Title>
- Date: YYYY-MM-DD
- Question: the one thing this research answers
- Confidence: official / verified myself / user report / guess
## Summary
## What I verified
## What I couldn't verify      <- the test fails if this section is missing
## Proposal
## Sources
```

If `## What I couldn't verify` is missing, the test fails. Saying "I don't know" isn't easy for an AI, so I just made a box for it. Making an "I don't know" box was faster than teaching it to say "I don't know".

## I put tests on the documents too

![Tests passing](https://raw.githubusercontent.com/junhooo111/dev-blog/main/posts/2026-12-repo-as-memory/img/chick-tests-pass.gif)

*(When tests pass, the chick sparkles. I write tests to see this face.)*

Documents rot when they pile up. So `docs-structure.test.ts` checks the structure.

- Do ADR numbers run from 001 without gaps?
- Does every ADR have a status and a date?
- Does every document directly under `docs/` appear in the doc map at least once?
- Do the links in the doc map and the research index point to real files?

It can't tell whether the content is right. But it does protect "can you find it?". If I add a document and forget the map, the test tells me, "add a row to the table". That's exactly what the chick does with its nagging. Oddly reassuring.

## What I'd flag after trying it

- It has a maintenance cost. More documents means more places to fix. Don't write the same thing in two documents; point to one original. When the drawers multiply, you need a drawer for tidying the drawers.
- Verification is still on the human. A test can't tell whether a drawing is cute.
- Records written after the fact aren't exact. That's why I labeled them.
- More rules means the AI spends more time reading rules. It's fine now, but at some point I'll need to prune.

## Wrapping up

![A graduating chick](https://raw.githubusercontent.com/junhooo111/dev-blog/main/posts/2026-12-repo-as-memory/img/chick-scholar.gif)

I spent a whole day writing 15 decision records. If me a month from now, and the AI in the next session, can read them and carry on, it was worth it. Next, I'd like to unpack the picture-fingerprint test on its own: how animals drawn by code stay unchanged.

I wrote this post with AI too. The AI read this repo's decision records and work log and wrote a draft, and I fixed it while checking the facts. Dotchi Pet itself is built the same way. I decide what to build and what to trust, and I hand the repetitive implementation and first drafts to the AI. Once I put the memory in the repo, I could hand off the writing too.

This is an English translation of my Korean post on velog, adapted for this audience: https://velog.io/@junhooo111/ai-coworker-first-day

## If you want to take the chick home

Dotchi Pet is free and open source (MIT), and runs on Windows and macOS. An egg appears, and when you pet it, it hatches. If you keep a localhost page open, the chick shows accessibility hints in a speech bubble. You collect animals by gacha, and you can even pin an animated card to your GitHub profile.

The installers aren't code-signed yet, so you'll see a security warning on first launch. The README explains how to get past it. If you find something odd, or a hint that's wrong (a false positive), please leave an issue or a comment. I'm especially curious about cases where an accessibility hint is wrong.

- Repository (install instructions in the README): https://github.com/junhooo111/dotchi-pet
- Latest installer: https://github.com/junhooo111/dotchi-pet/releases/latest
- Site: https://dotchi-pet.vercel.app

![The Dotchi Pet zoo](https://raw.githubusercontent.com/junhooo111/dotchi-pet/main/docs/images/gif/zoo.gif)
