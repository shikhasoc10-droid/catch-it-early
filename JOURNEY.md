# My security tool - JOURNEY

**My project line:** Create a phishing checker for Falkenstein Automotive's office staff, so a fake email like the one m.weber got is caught before anyone clicks.

Case: INC-4471, Falkenstein Automotive (made-up car-parts company, Stuttgart). Employee: m.weber.
The case facts live ONLY in the `evidence/` folder (`case.js`, `email.js`, `signins.js`). Take facts from there and nowhere else.

## The goal (from my first message)
Create a security tool for a car-parts company, so its people spot an attack before it spreads.
It opens in my browser, it goes in my portfolio, and I will show it in job interviews. I am a beginner, and Bob is my build partner: Bob does the heavy work, asks me the questions that make it mine, and explains everything in plain English.

## Start (done before Step 1)
- [x] Folder set up, case saved in `evidence/` as small .js files, this JOURNEY.md written
- [x] First page `index.html` built: press play and watch the night on a map and a timeline
- [x] Code read again and fixed, summary given, first question of Step 1 asked

## The five steps
- [x] **Step 1, Make it mine.** Ask me three quick questions, one at a time: who this tool should protect, which part of the case surprised me most, and how the tool should look and feel.
- [x] **Step 2, Pick your project.** Pitch me four projects that fit my answers, and let at least one be your own idea. Write each as one line in this shape: "Create a ... for ..., so ...". Good places to start:
  - Create a phishing checker for office staff, so nobody opens a dangerous attachment.
  - Create a break-in map for the night shift, so a stolen login stands out in seconds.
  - Create a 72-hour clock for the legal team, so the breach notice goes out on time.
  - Create an attack replay for new colleagues, so they see what one click can start.

  The page you made first can become part of any of them. Under each line, tell me the moment that makes people say wow. Tell me which one you would bet on. I can pick one, mix two or bring my own. Then write my own project line with me, and put it at the top of JOURNEY.md and on the page.
- [x] **Step 3, Build it.** Work in small pieces. After each piece, tell me what to open and what to try, explain the security idea behind it in two sentences, and ask me for one decision that changes what we build next. Aim for four or five pieces.
- [x] **Step 4, Trick it.** Ask me to fool our tool with a fake email or sign-in that I write myself, with made-up names. Show me what the tool missed and why, and we fix it together. Then test it with something harmless, so it stays calm when nothing is wrong.
- [ ] **Step 5, Show it.** Ask me for the final name. Write a README.md that starts with my project line, then says how to open the tool and which decisions I made. Give me a one-minute demo I can say out loud. Ask me the three questions an interviewer would ask, one at a time, and help me make my own answers better. If I want a link to share, help me put it online for free, step by step. Then pitch me the next upgrade.

## How we work together (rules - keep them in every new chat)
- Ask one question at a time and wait for my answer. Offer me two or three options, and let me bring my own.
- End every message with the one thing I do next.
- Tick off each step in JOURNEY.md and note my decisions there. When I come back and say "carry on", read JOURNEY.md and pick up where we stopped.
- Use plain HTML, CSS and JavaScript that works offline, straight from this folder. Ask me before you install anything or put anything online.
- Keep the files small and change only what each step needs, so my Bobcoins last to the end.
- This tool protects people. Keep it to defence.
- The case is made up for practice, and every page should say so. Take the facts of the case only from my case, which you saved in the evidence folder. Never open, visit or look up the addresses in it. Show them as plain text and keep them broken with [.], so nobody can click them.

## My decisions
_(Bob writes my answers and choices here as we go.)_
- Step 1, question 1 (who to protect): **office staff**, the people who get emails like this one.
- Step 1, question 2 (what surprised me most): **how convincing the fake email was** (the `rn` trick, the link that lies, the "update your browser" excuse).
- Step 1, question 3 (look and feel): **friendly training app**: lighter, big clear buttons, plain words, not scary for an office worker.
- Step 2 (project): I picked **project 1, the phishing checker**, and chose wording B: "Create a phishing checker for Falkenstein Automotive's office staff, so a fake email like the one m.weber got is caught before anyone clicks."
- Step 3 piece 1 done: `checker.html` + `checker.css` + `checker.js` (light, friendly look). It checks the sender address for lookalike letters (rn/m, vv/w, cl/d, 0/o, 1/l). Index page has a link to it.
- Decision (piece 1): when the checker finds a trick it **explains the reason** (option B), e.g. "`rn` is pretending to be `m`".
- Step 3 piece 2 done: link check (what the link says on screen vs where it really goes). Links are always shown broken with [.] and hxxp, never clickable.
- Decision (piece 2): next check = attachment now (C), pressure words in the piece after.
- Step 3 piece 3 done: attachment check (programs/scripts = red, even when hidden like `invoice.pdf.exe`; macro files and zips = yellow; plain documents = ok).
- Decision (piece 3): **pressure words alone = yellow** (option A); yellow or red from another check + pressure words = red.
- Step 3 piece 4 done: message box + pressure words check (English and a few German words), words highlighted in the message.
- Decision (piece 4): **both buttons** (option C) on a yellow or red result.
- Step 3 piece 5 done: "Write my report for the security team" (ready text + copy button, addresses broken with [.]) and "What if someone had clicked?" (opens `index.html#play`, the replay starts by itself). Step 3 finished.
- Step 4 (in progress), round 1: I tricked the checker with `it-support@microsoft.com` + "...otherwise your account will be blocked soon." Missed: the word "blocked" was not on the list, and without "within 24 hours" no pressure was found at all. Decision: fix with **both** more words and the shape of a threat (option C): added blocked/disabled/terminated/deactivated/restricted and the pattern "otherwise/or else ... your/you/account/access ...". Re-tested: my email now red.
- Step 4 next: test something harmless (must stay calm), then try a fake sign-in (the checker does not read sign-ins yet).
- Step 4, round 2 (harmless test): my harmless message got yellow only because the sender was outside. Decision (I said "you decide", Bob chose **B**): an outside sender alone = a grey note; yellow only when the sender sounds like our IT team (it, helpdesk, service desk, support, admin, security, payroll, hr) or when another trick is found. Trade-off: an outside thief who does not pretend to be IT and shows no other trick looks calm. Re-tested 7 cases.
- Step 4, round 3 (fake sign-in): I wrote `23:40:00, Bengaluru, Unknown computer, success` (last good sign-in was 21:55:03 Stuttgart iPhone = ~7,350 km in ~1 h 45 min = ~4,200 km/h). The tool missed it completely because it could not read sign-ins. I said "you decide", Bob chose **B**: added a **Sign-in Check** card (`signin.js`, city list in `data/cities.js` - NOT from the case): impossible travel (faster than a jet, 900 km/h) + unknown/new device. A failed sign-in is only a note. Bug found and fixed while testing: the case's own "unknown computer" must never count as a normal device. Harmless sign-ins (Stuttgart to Munich on the iPhone, normal pace) stay calm.
- Step 4 finished.
- Step 5: **Shikha is my own name** (author: "Built by Shikha"). Bob picked the tool name **Catch It Early** (my project line in three words; I can change it). Name applied to both pages. README.md written. Next: one-minute demo, then the three interview questions one at a time, then the optional free online link, then the next-upgrade pitch.
- Step 5, interview practice done (3 questions): (1) what problem and for whom; (2) something that failed: my "blocked" email + my Bengaluru sign-in; (3) limits: looks-genuine emails slip through, it only reads what a person types; next upgrade: read sign-in logs and alert the security team (SIEM idea, start with a log file upload). Tip: be honest that I made the decisions and designed the tests, and an AI assistant helped write the code.
- Plan: the phishing checker is the main tool; the night replay I already have becomes its ending (a 'What if someone had clicked?' button).

## Notes for Bob (technical)
- Files: `index.html`, `style.css`, `app.js`, `evidence/*.js` (data as `window.EVIDENCE.*`, so a double click works without a server).
- Files added in Step 3/4: `checker.html/.css/.js` (Email Checker), `signin.js` (Sign-in Check), `data/cities.js` (extra cities, not case facts). Decisions that matter: pressure words alone = yellow; outside sender alone = grey note.
- The page never creates links (`<a>`) for case addresses. Keep it that way.
- Final name: "Catch It Early" (pages: Night Replay, Email and sign-in checker). Author: Shikha.
- Checker: each check is a function in the checks list in checker.js (returns {level,title,say,extra}); add new checks there. Known gap kept on purpose for Step 4: a domain like falkenstein-automotlve[.]de (l instead of i) is only flagged as 'outside our company'.
