---
name: ideas
description: Show Matt video ideas one card at a time and save his yes or no with the reason. Use for "show me ideas", "next idea", an answer to a card, "show my yeses", "save this one", or "find new stories".
---

# Ideas

**Show a card.** Run `python tools/ideas.py next`. Give the title, the hook, the twist in one or two plain sentences, and the source. End with "Yes or no, and why?" Don't argue for the idea or guess his answer, because that spoils what his answer teaches.

**Save an answer.** Run `python tools/ideas.py answer <number> yes|no "<his words>"`. Save his words exactly. If he gave no reason, ask once. Then show the next card. "Skip" means leave it waiting: move it back by putting the next few ahead of it with `order`.

**After about every 10 answers,** read all the reasons in `ideas/ideas.jsonl`. Work out what he is really saying yes and no to, which is rarely the topic. Use `order` to put the 10 waiting ideas he's most likely to want first, plus one from outside his usual taste in the middle. Tell him in one line what his answers changed. Don't write rules about his taste anywhere: read the answers again next time.

**Save one he found.** From a link, pasted text or a screenshot, pull out the title, hook and twist, and use `add`. Many social sites block you. If a link won't open, ask for a screenshot. If what he liked is the hook or format and not the story, say so in the title, such as "Format: guess the price".

**Find new stories.** Only when he asks. Search the web for real Canadian cases like his yeses, starting from local news, court decisions and trade papers. Open the source before adding anything. Add at most 10, with links, and tell him you can't see view counts on social media.

A yes only saves the idea. Offer the `script` skill; don't start writing.
