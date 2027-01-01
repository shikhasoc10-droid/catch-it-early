/* Email Checker - case INC-4471 (made-up practice case).
   It only READS text that a person types. It never opens, visits or looks up anything. */
(() => {
"use strict";
const C = window.EVIDENCE.case, M = window.EVIDENCE.email;
const $ = s => document.querySelector(s);
const h = (tag, cls, ...kids) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  kids.flat().forEach(k => { if (k != null) n.append(k.nodeType ? k : document.createTextNode(k)); });
  return n;
};
const plain = s => s.trim().toLowerCase().replace(/\[\.\]/g, ".");      // undo the [.] so we can compare
const defang = s => s.replace(/\./g, "[.]");                            // show with [.] so nothing is clickable
const COMPANY = plain(C.companyDomain);

// Letters that look alike: "rn" looks like "m", "vv" like "w", "0" like "o", "1" like "l".
const skeleton = d => d.replace(/rn/g, "m").replace(/vv/g, "w").replace(/cl/g, "d").replace(/0/g, "o").replace(/1/g, "l");

// Show the part that differs: same start, same end, different middle.
function diff(a, b) {
  let p = 0; while (p < a.length && p < b.length && a[p] === b[p]) p++;
  let s = 0; while (s < a.length - p && s < b.length - p && a[a.length - 1 - s] === b[b.length - 1 - s]) s++;
  return { pre: a.slice(0, p), a: a.slice(p, a.length - s), b: b.slice(p, b.length - s), post: a.slice(a.length - s) };
}
const marked = (pre, mid, post, cls) => h("span", "", defang(pre), h("mark", cls, defang(mid)), defang(post));

const hostOf = s => plain(s).replace(/^[a-z]+:\/\//, "").split(/[\/?#:]/)[0];      // "hxxp://a.b/x" -> "a.b"
const safeLink = s => defang(plain(s).replace(/^http(s?)(?=:)/, "hxxp$1"));       // show links broken, never clickable
const ours = d => d === COMPANY || d.endsWith("." + COMPANY);
// File endings (the letters after the last dot) and what they mean
const PROGRAMS = ["exe", "scr", "com", "bat", "cmd", "msi", "pif", "dll"];
const SCRIPTS = ["js", "jse", "vbs", "vbe", "ps1", "wsf", "hta", "jar", "lnk", "iso"];
const MACROS = ["docm", "xlsm", "pptm", "xlsb", "doc", "xls", "ppt"];
const ARCHIVES = ["zip", "rar", "7z", "gz", "tar"];
// Words that rush you, and the SHAPE of a threat: "otherwise ... your account ..." (English and a few German words)
const PRESSURE = /within \d+ (?:hours?|days?|minutes?)|immediately|urgent(?:ly)?|right away|act now|as soon as possible|final (?:warning|notice)|last chance|will be (?:locked|suspended|closed|deleted|blocked|disabled|terminated|deactivated|restricted)|(?:otherwise|or else)\b[^.!?]{0,40}?\b(?:your|you|account|access)\b[^.!?]{0,40}|sofort|dringend|innerhalb von \d+ stunden|gesperrt/gi;
const DOCS = ["pdf", "docx", "xlsx", "pptx", "txt", "csv", "jpg", "jpeg", "png"];
/* ---- the checks. Each one returns null (nothing to say) or { level, title, say, extra } ---- */
const checks = [
  function sender(mail) {
    const addr = plain(mail.from.replace(/^.*</, "").replace(/>.*$/, ""));
    const at = addr.lastIndexOf("@");
    if (at < 1 || !addr.slice(at + 1).includes(".")) return { level: "warn", title: "That does not look like an email address", say: "An address looks like name@company.com. Check what you typed." };
    const domain = addr.slice(at + 1);
    if (domain === COMPANY || domain.endsWith("." + COMPANY))
      return { level: "ok", title: "The sender's address is from our company", say: "The part after the @ is " + defang(domain) + ". Careful: a real-looking address can still be sent by a thief, so keep reading the other clues." };
    if (skeleton(domain) === skeleton(COMPANY)) {
      const d = diff(domain, COMPANY);
      return { level: "bad", title: "Fake address: it copies our company's name", say: "Some letters are swapped for ones that look the same. Here, “" + d.a + "” is pretending to be “" + d.b + "”.",
        extra: h("div", "compare", h("div", "", h("span", "", "This email:"), marked(d.pre, d.a, d.post, "")), h("div", "", h("span", "", "Our company:"), marked(d.pre, d.b, d.post, "real"))) };
    }
    // Decision (Step 4): an outside sender alone is just a grey note. It is yellow only when it sounds like OUR IT team.
    const who = mail.from.toLowerCase().replace(/<.*$/, "") + " " + addr.slice(0, at);
    if (/\b(?:it|helpdesk|help desk|service.?desk|support|admin|security|payroll|hr)\b/.test(who))
      return { level: "warn", title: "Outside address, but it sounds like our IT team", say: "The address ends in " + defang(domain) + ", not " + defang(COMPANY) + ". Our IT team writes from our own address, so someone else may be pretending to be them." };
    return { level: "note", title: "The sender is from outside our company", say: "The address ends in " + defang(domain) + ". That is normal for suppliers and customers. Nothing else is wrong with the address so far." };
  },
  function link(mail) {
    const shown = hostOf(mail.shown), real = hostOf(mail.real);
    if (!shown && !real) return null;
    if (!shown || !real) return { level: "warn", title: "Fill in both link boxes", say: "To check a link we need the address shown on screen and the address it really goes to." };
    if (shown !== real) {
      const extra = h("div", "compare", h("div", "", h("span", "", "On screen:"), safeLink(mail.shown)), h("div", "", h("span", "", "Really goes to:"), h("mark", "", safeLink(mail.real))));
      return ours(real)
        ? { level: "warn", title: "The link goes to a different page than it shows", say: "Both pages belong to our company, but the text on screen is not where the link goes. Ask the security team if you are unsure.", extra }
        : { level: "bad", title: "The link lies", say: "The text on screen says one place, but the link really goes somewhere else. Thieves do this to send you to their own page.", extra };
    }
    return ours(real)
      ? { level: "ok", title: "The link goes where it says", say: "It goes to " + defang(real) + ", which is our company." }
      : { level: "warn", title: "The link goes outside our company", say: "It goes to " + defang(real) + ", not to " + defang(COMPANY) + ". Only follow it if you know and trust that place." };
  },
  function attachment(mail) {
    const name = mail.file.trim();
    if (!name) return null;
    const parts = name.toLowerCase().split("."), ext = parts.length > 1 ? parts[parts.length - 1] : "";
    const shown = ext ? h("div", "compare", h("div", "", h("span", "", "File name:"), name.slice(0, name.length - ext.length - 1), h("mark", "", "." + name.slice(name.length - ext.length)))) : null;
    if (PROGRAMS.includes(ext) || SCRIPTS.includes(ext)) {
      const disguised = parts.length > 2 && DOCS.includes(parts[parts.length - 2]);
      return { level: "bad", extra: shown,
        title: disguised ? "The file name hides a program" : PROGRAMS.includes(ext) ? "This file is a program, not a document" : "This file is a script, not a document",
        say: (disguised ? "It looks like a ." + parts[parts.length - 2] + " document, but the name really ends in ." + ext + ". " : "") + "Files ending in ." + ext + " run by themselves when you open them, and then they can do anything on your computer. A real browser update never comes as an email attachment." };
    }
    if (MACROS.includes(ext)) return { level: "warn", extra: shown, title: "An Office file that can run hidden steps", say: "Files ending in ." + ext + " can contain macros, small programs that start when you open them. Only open it if you were expecting it from someone you know." };
    if (ARCHIVES.includes(ext)) return { level: "warn", extra: shown, title: "A packed folder can hide a dangerous file", say: "Files ending in ." + ext + " hold other files inside. Thieves pack programs in them so they are harder to spot." };
    if (DOCS.includes(ext)) return { level: "ok", extra: shown, title: "This kind of file is usually just a document", say: "Files ending in ." + ext + " are normally safe to look at. Still, only open it if you were expecting it." };
    return { level: "warn", extra: shown, title: ext ? "We do not know this kind of file" : "The file has no ending", say: "When you are not sure what a file is, do not open it. Ask the security team." };
  },
  function pressure(mail, others) {
    const text = mail.msg.trim();
    if (!text) return null;
    const hits = [...text.matchAll(new RegExp(PRESSURE.source, "gi"))];
    if (!hits.length) return null;
    // Decision: pressure words alone = yellow. Yellow or red with another trick = red.
    const withOther = others.some(f => f.level === "bad" || f.level === "warn");
    const words = [...new Set(hits.map(m => "“" + m[0].toLowerCase() + "”"))].join(", ");
    const parts = []; let at = 0;
    hits.forEach(m => { parts.push(text.slice(at, m.index), h("mark", "", m[0])); at = m.index + m[0].length; });
    parts.push(text.slice(at));
    return { level: withOther ? "bad" : "warn", extra: h("div", "msg", parts),
      title: "Pressure words: the email tries to rush you",
      say: "Found: " + words + ". Thieves make you hurry so you do not stop to think. " + (withOther ? "Together with the other tricks above, this looks like a planned attack." : "On its own this can happen in real emails too, so use it as a reminder to slow down.") };
  }
];

/* ---- what a worker can do after a warning: write a report, or see what a click can start ---- */
function reportText(mail, found) {
  const L = ["Subject: Suspicious email - please check", "", "Hello security team,", "",
    "I received an email that looks like phishing. I have NOT clicked anything, opened the attachment or replied.", "",
    "From: " + defang(plain(mail.from))];
  if (mail.real.trim()) L.push("Link really goes to: " + safeLink(mail.real));
  if (mail.file.trim()) L.push("Attachment: " + mail.file.trim());
  L.push("", "What the Email Checker found:");
  found.filter(f => f.level === "bad" || f.level === "warn").forEach(f => L.push("- " + f.title + ". " + f.say));
  L.push("", "Thank you,", "(your name)");
  return L.join("\n");
}
function actions(mail, found) {
  const wrap = h("div", "actions-wrap"), bar = h("div", "actions");
  const open = h("button", "btn primary", "Write my report for the security team");
  const replay = h("a", "btn", "What if someone had clicked? See the night →"); replay.href = "index.html#play";
  const panel = h("div", "report"); panel.hidden = true;
  open.addEventListener("click", () => {
    panel.textContent = "";
    const box = h("textarea"); box.readOnly = true; box.rows = 12; box.value = reportText(mail, found);
    const copy = h("button", "btn", "Copy the report");
    copy.addEventListener("click", () => { box.select(); try { document.execCommand("copy"); copy.textContent = "Copied. Now paste it into an email to the security team."; } catch (e) { copy.textContent = "Select the text and press Ctrl+C (Cmd+C on a Mac)."; } });
    const t = (a, b) => (toMin(a) - toMin(b) + 1440) % 1440;
    const mins = t(C.alarm.time, M.arrivedAt.time);
    panel.append(h("p", "lead", "Read it, add your name, then send it. The report never leaves this page by itself."), box, h("div", "actions", copy),
      h("p", "callout", "In the real case, the email arrived at " + M.arrivedAt.time + " and the alarm only went off at " + C.alarm.time + ", " + Math.floor(mins / 60) + " h " + mins % 60 + " min later. A report right away is how a team hears about an attack early."));
    panel.hidden = false; box.focus();
  });
  bar.append(open, replay); wrap.append(bar, panel);
  return wrap;
}
const toMin = hm => { const [a, b] = hm.split(":").map(Number); return a * 60 + b; };
/* ---- the screen ---- */
const box = $("#result");
function run() {
  const mail = { from: $("#from").value, shown: $("#shown").value, real: $("#real").value, file: $("#file").value, msg: $("#msg").value };
  box.textContent = ""; box.hidden = false;
  if (!mail.from.trim()) { box.append(h("p", "lead", "Type the sender's address first, then press “Check this email”.")); return; }
  const found = []; checks.forEach(c => { const r = c(mail, found); if (r) found.push(r); });
  const level = found.some(f => f.level === "bad") ? "bad" : found.some(f => f.level === "warn") ? "warn" : "ok";
  const v = {
    bad: ["Do not trust this email", "Do not click, open or reply. Show it to the security team."],
    warn: ["Be careful with this email", "Something is not quite right. Ask the security team before you do anything."],
    ok: ["No trick found so far", "Only some things have been checked. More checks are coming."]
  }[level];
  box.append(h("div", "verdict " + level, v[0], h("small", "", v[1])));
  found.forEach(f => box.append(h("div", "finding " + f.level, h("h3", "", f.title), h("p", "", f.say), f.extra)));
  if (level !== "ok") box.append(actions(mail, found));
  box.append(h("p", "note", "Checks so far: the sender's address, the link, the attachment and pressure words."));
}
$("#check").addEventListener("click", run);
$("#from").addEventListener("keydown", e => { if (e.key === "Enter") run(); });
$("#demo").addEventListener("click", () => { $("#from").value = M.fromAddress; $("#shown").value = M.linkShown; $("#real").value = M.linkReal; $("#file").value = M.attachment; $("#msg").value = M.body; run(); });
})();
