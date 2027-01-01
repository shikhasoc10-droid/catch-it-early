# Catch It Early

**Create a phishing checker for Falkenstein Automotive's office staff, so a fake email like the one m.weber got is caught before anyone clicks.**

Built by Shikha.

> Practice case. Falkenstein Automotive, m.weber and every email, sign-in and address in this project are made up for training. No real company or person is involved.

Catch It Early is a small, friendly tool for office staff. It has two pages that work together:

- **Email and sign-in checker** (`checker.html`): type in who an email is from, what it says, where its link really goes and what the attachment is called. The tool lists the tricks it finds, in plain words. It also checks a strange sign-in for impossible travel and unknown devices. On a yellow or red result, the worker can write a ready-to-send report for the security team, or watch what the same click started in the replay.
- **Night Replay** (`index.html`): the whole case INC-4471 as a replay on a map and a timeline. The quiet hours fast-forward, the sign-ins slow down, and the impossible sign-in at 02:13:55 lights up red and stays red.

## How to open it

No install, no internet, no server. Everything runs straight from this folder.

- **Windows:** open the folder in File Explorer and double-click `checker.html` (or `index.html`). If it opens in the wrong program, right-click, choose *Open with*, then Edge or Chrome.
- **Mac:** open the folder in Finder and double-click `checker.html`. Or right-click, choose *Open With*, then Safari or Chrome.

Good things to try first:

1. On the checker, press **Fill in m.weber's email**. Four tricks light up: the `rn` that pretends to be an `m`, the link that lies, the `.exe` that is not a browser update, and the rush words.
2. Press **What if someone had clicked?** and watch the night.
3. Scroll to **Odd sign-in?** and press **Fill in my Bengaluru trick**.

## Decisions I made

- **Who it protects:** the office staff, the people who get emails like this one.
- **What surprised me:** how convincing the fake email was.
- **How it feels:** a friendly training app, not a scary control room. The replay keeps a dark control-room look.
- **It explains the reason.** When the tool finds a trick, it says why (for example, "`rn` is pretending to be `m`").
- **Pressure words alone are yellow.** They turn red only together with another trick.
- **An outside sender alone is a grey note.** It turns yellow only if the sender sounds like our IT team. This avoids crying wolf for suppliers and customers. The trade-off: an outside thief who does not pretend to be IT and shows no other trick looks calm.
- **Both buttons after a warning:** "Write my report" and "What if someone had clicked?".
- **I tricked my own tool.** My fake email (`it-support@...` with "your account will be blocked") slipped past the word list, so we added more words and the shape of a threat. My fake sign-in (Bengaluru, 23:40:00) was missed completely, so we added a Sign-in Check.

## What is inside

| File | What it does |
|---|---|
| `checker.html`, `checker.css`, `checker.js` | The email checker |
| `signin.js`, `data/cities.js` | The sign-in check and its small city list (not from the case) |
| `index.html`, `style.css`, `app.js` | The Night Replay |
| `evidence/` | The case as small data files (`case.js`, `email.js`, `signins.js`) |
| `JOURNEY.md` | My build diary and decisions |

## Safety rules I kept

- **Defence only.** The tool helps people spot and report attacks.
- **Nothing leaves the computer.** The tool only reads what a person types. It never opens, visits or looks up any address.
- **Addresses are broken on purpose** with `[.]` and `hxxp`, and are plain text, never links.

## Honest limits

- The tool uses simple rules (letter look-alikes, file endings, word lists, distance and speed). It is not artificial intelligence, and a clever thief can still find a gap. That is why I kept testing it against myself.
- Distances are straight lines, so a real trip would be longer. Reference speeds are typical, for comparison.
- The extra cities and their coordinates are rounded general knowledge, not facts from the case.

## Next upgrades

To be chosen together with my build partner.
