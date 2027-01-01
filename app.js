/* Night Replay - case INC-4471 (made-up practice case).
   All facts come from evidence/*.js. Nothing here ever opens an address from the case. */
(() => {
"use strict";
const EV = window.EVIDENCE, C = EV.case, M = EV.email;

/* ---------- tiny helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const NS = "http://www.w3.org/2000/svg";
const h = (tag, cls, ...kids) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  kids.flat().forEach(k => { if (k != null && k !== false) n.append(k.nodeType ? k : document.createTextNode(k)); });
  return n;
};
const sv = (tag, attrs = {}, text) => {
  const n = document.createElementNS(NS, tag);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  if (text != null) n.textContent = text;
  return n;
};
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const pad = n => String(n).padStart(2, "0");
const nf = n => Math.round(n).toLocaleString("en-GB");
const DAY = 86400, JET = 900; // a passenger jet flies about 900 km/h
const toSec = (day, hms) => { const [a, b, c = 0] = hms.split(":").map(Number); return (day - 1) * DAY + a * 3600 + b * 60 + c; };
const dayOf = t => Math.floor(t / DAY) + 1;
const clock = (t, sec = true) => { const s = Math.floor(t) % DAY; return pad(Math.floor(s / 3600)) + ":" + pad(Math.floor(s % 3600 / 60)) + (sec ? ":" + pad(s % 60) : ""); };
const dur = s => { s = Math.round(s); const hh = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return hh ? `${hh} h ${m} min` : m ? `${m} min ${x} s` : `${x} s`; };
const km = (a, b) => { // straight-line distance on the globe (haversine)
  const r = Math.PI / 180, dLa = (b.lat - a.lat) * r, dLo = (b.lon - a.lon) * r;
  const q = Math.sin(dLa / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLo / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(q));
};
function pw(x, xs, ys) { // piecewise-linear lookup
  if (x <= xs[0]) return ys[0];
  for (let i = 0; i < xs.length - 1; i++) if (x <= xs[i + 1]) return ys[i] + (x - xs[i]) / (xs[i + 1] - xs[i]) * (ys[i + 1] - ys[i]);
  return ys[ys.length - 1];
}

/* ---------- the night, as a list of events ---------- */
const events = [{ kind: "email", t: toSec(M.arrivedAt.day, M.arrivedAt.time) }];
EV.signins.forEach(s => events.push({ kind: "signin", t: toSec(s.day, s.time), ...s, ok: s.result === "success" }));
events.push({ kind: "alarm", t: toSec(C.alarm.day, C.alarm.time) });
events.sort((a, b) => a.t - b.t);
const alarm = events.find(e => e.kind === "alarm"), mail = events.find(e => e.kind === "email");

// Compare each successful sign-in with the one before it: how far, how fast?
const wins = events.filter(e => e.kind === "signin" && e.ok);
const legs = wins.slice(1).map((b, i) => {
  const a = wins[i], d = a.place === b.place ? 0 : km(C.places[a.place], C.places[b.place]), gap = b.t - a.t;
  return { a, b, d, gap, speed: d / (gap / 3600), impossible: d / (gap / 3600) > JET };
});
legs.forEach(l => { if (l.impossible) l.b.impossible = true; });
const key = legs.find(l => l.impossible);

/* ---------- time maps: the timeline is zoomed where things happen ---------- */
const AX_T = [toSec(1, "18:00"), toSec(2, "02:05"), toSec(2, "02:10"), toSec(2, "02:25")];
const AX_P = [0, 50, 72, 100];
const T0 = AX_T[0], T1 = AX_T[3];
const pct = t => pw(t, AX_T, AX_P);

// Playback: quiet gaps are fast-forwarded, a window around every event is slow.
const PAD = 15, wnd = [];
events.map(e => ({ a: Math.max(T0, e.t - PAD), b: Math.min(T1, e.t + PAD), n: 1 })).forEach(w => {
  const l = wnd[wnd.length - 1];
  if (l && w.a <= l.b) { l.b = Math.max(l.b, w.b); l.n++; } else wnd.push(w);
});
const segs = []; let cur = T0, total = 0;
const addSeg = (t0, t1, d, slow) => { if (t1 > t0) { segs.push({ t0, t1, d, slow, r0: total }); total += d; } };
wnd.forEach(w => {
  const gap = w.a - cur;
  addSeg(cur, w.a, Math.min(5, Math.max(gap / 1200, Math.min(2, gap / 40))), false);
  addSeg(w.a, w.b, 2.3 * w.n, true);
  cur = w.b;
});
addSeg(cur, T1, Math.min(5, Math.max((T1 - cur) / 1200, 2)), false);
const tToR = t => { for (const s of segs) if (t <= s.t1) return s.r0 + (Math.max(t, s.t0) - s.t0) / (s.t1 - s.t0) * s.d; return total; };
const rToT = r => { for (const s of segs) if (r <= s.r0 + s.d) return s.t0 + (r - s.r0) / s.d * (s.t1 - s.t0); return T1; };
const segAt = t => segs.find(s => t < s.t1) || segs[segs.length - 1];

/* ---------- the map ---------- */
const SC = 86, LAT_MAX = 53.75, LON_MIN = -0.4, COS = Math.cos(50.35 * Math.PI / 180);
const pos = {};
for (const n in C.places) pos[n] = { x: (C.places[n].lon - LON_MIN) * SC * COS, y: (LAT_MAX - C.places[n].lat) * SC };
const map = $("#map"), cityEl = {}, pulses = sv("g");
let routeEl, failsEl;

function buildMap() {
  const g = sv("g"), S = pos.Stuttgart, R = pos.Rotterdam;
  for (let lat = 48; lat <= 52; lat++) {
    const y = (LAT_MAX - lat) * SC;
    g.append(sv("line", { class: "grid-line", x1: 0, x2: 800, y1: y, y2: y }));
    if (lat > 48 && lat < 52) g.append(sv("text", { class: "map-text", x: 8, y: y - 5 }, lat + "°N"));
  }
  for (let lon = 2; lon <= 12; lon += 2) {
    const x = (lon - LON_MIN) * SC * COS;
    g.append(sv("line", { class: "grid-line", x1: x, x2: x, y1: 0, y2: 510 }));
    g.append(sv("text", { class: "map-text", x: x + 5, y: 466 }, lon + "°E"));
  }
  [100, 200, 300, 400, 500].forEach(k => {
    const r = k / 111.195 * SC;
    g.append(sv("circle", { class: "ring", cx: S.x, cy: S.y, r }));
    const a = -60 * Math.PI / 180, lx = S.x + r * Math.cos(a), ly = S.y + r * Math.sin(a);
    if (ly > 120 && lx < 780) g.append(sv("text", { class: "map-text", x: lx + 4, y: ly }, k + " km"));
  });
  map.append(g);

  // the red route, drawn when the impossible sign-in happens
  const mx = (S.x + R.x) / 2 + 65, my = (S.y + R.y) / 2 - 62;
  routeEl = sv("g", { class: "route", hidden: "" });
  routeEl.append(
    sv("path", { class: "route-line", d: `M${S.x} ${S.y} L${R.x} ${R.y}`, pathLength: 1 }),
    sv("rect", { class: "route-pill", x: mx - 100, y: my - 26, width: 200, height: 52, rx: 10 }),
    sv("text", { class: "route-text", x: mx, y: my - 4 }, `${nf(key.d)} km in ${dur(key.gap)}`),
    sv("text", { class: "route-sub", x: mx, y: my + 15 }, `needs ≈ ${nf(Math.round(key.speed / 10) * 10)} km/h`)
  );
  map.append(routeEl, pulses);

  const city = (name, sub, anchor, dx) => {
    const p = pos[name], c = sv("g", { class: "city", transform: `translate(${p.x} ${p.y})` });
    c.append(sv("circle", { class: "city-halo", r: 15 }), sv("circle", { class: "city-core", r: 8 }),
      sv("text", { class: "city-name", x: dx, y: -2, "text-anchor": anchor }, name),
      sv("text", { class: "city-sub", x: dx, y: 15, "text-anchor": anchor }, sub));
    map.append(c); cityEl[name] = c; return c;
  };
  city("Stuttgart", "Falkenstein Automotive · office laptop, iPhone", "start", 20);
  city("Rotterdam", "unknown computer", "end", -20);
  failsEl = sv("text", { class: "fails", x: -20, y: 32, "text-anchor": "end" });
  cityEl.Rotterdam.append(failsEl);
}

function pulse(place, cls) {
  const p = pos[place], c = sv("circle", { class: "pulse " + cls, cx: p.x, cy: p.y, r: 10 });
  pulses.append(c); setTimeout(() => c.remove(), 1700);
}

/* ---------- the timeline ---------- */
const axis = $("#axis"), markers = [];
let ph, unk, unkLbl, alarmLine;

function buildAxis() {
  const at = (cls, t, style = {}, ...kids) => { const n = h("div", cls, ...kids); n.style.left = pct(t) + "%"; Object.assign(n.style, style); axis.append(n); return n; };
  axis.append(h("div", "track"));
  const base = (AX_P[1] - AX_P[0]) / (AX_T[1] - AX_T[0]);
  [1, 2].forEach(i => {
    const z = h("div", "zoom", h("span", "", `zoom ×${Math.round((AX_P[i + 1] - AX_P[i]) / (AX_T[i + 1] - AX_T[i]) / base)}`));
    z.style.left = AX_P[i] + "%"; z.style.width = (AX_P[i + 1] - AX_P[i]) + "%"; axis.append(z);
  });
  const mid = toSec(2, "00:00");
  at("mid", mid);
  at("day", mid, { left: "auto", right: (100 - pct(mid)) + "%", marginRight: "7px" }, "DAY 1");
  at("day", mid, { marginLeft: "7px" }, "DAY 2");
  [[1, "18:00"], [1, "20:00"], [1, "22:00"], [2, "00:00"], [2, "02:05"], [2, "02:10"], [2, "02:15"], [2, "02:20"], [2, "02:25"]].forEach(([d, x]) => {
    at("tick", toSec(d, x)); at("tick-l", toSec(d, x), {}, x);
  });
  ["02:06", "02:07", "02:08", "02:09"].forEach(x => at("tick", toSec(2, x)));

  unk = at("unk", mail.t); unk.hidden = true;
  unkLbl = at("unk-lbl", mail.t, { top: "84px", background: "#0f1830", padding: "0 4px", marginLeft: "-7px" }, "Attachment run: time unknown"); unkLbl.hidden = true;
  alarmLine = at("alarm-line", alarm.t, { height: "62px" }, h("span", "", "ALARM " + C.alarm.time)); alarmLine.hidden = true;

  const fails = events.filter(e => e.kind === "signin" && !e.ok), mid3 = fails[Math.floor(fails.length / 2)];
  events.forEach((e, i) => {
    if (e.kind === "alarm") { markers.push(null); return; }
    const isMail = e.kind === "email";
    const cls = isMail ? "mail" : e.impossible ? "bad" : e.ok ? "ok" : "warn";
    const desc = isMail ? "Email arrives" : `${e.ok ? "Sign-in worked" : "Sign-in failed"}: ${e.place}, ${e.device}`;

    const btn = h("button", "mk " + cls); btn.style.left = pct(e.t) + "%";

    btn.dataset.i = i; btn.title = `${clock(e.t)}  ${desc}`; btn.setAttribute("aria-label", `${clock(e.t)} ${desc}`);
    btn.addEventListener("click", ev => { if (ev.detail === 0) jump(e.t); });
    axis.append(btn);
    let label = null;
    if (isMail) label = ["up", "Email " + clock(e.t, false), ""];
    else if (e.ok) label = ["down", clock(e.t), e.impossible ? "bad" : ""];
    else if (e === mid3) label = ["down", `${fails.length} failed`, ""];
    const l = label ? at(`ml ${label[0]} ${label[2]}`, e.t, {}, label[1]) : null;
    if (l) l.hidden = true;
    markers.push({ btn, l });
    btn.hidden = true;
  });
  ph = at("ph", T0);
}

/* ---------- side panels ---------- */
const tabs = [...document.querySelectorAll(".tabs button")];
let userTab = false;
function showTab(name, auto) {
  if (!auto) userTab = true;
  tabs.forEach(b => b.setAttribute("aria-selected", b.dataset.tab === name));
  ["feed", "email", "travel", "clues"].forEach(n => { $("#p-" + n).hidden = n !== name; });
}
tabs.forEach(b => b.addEventListener("click", () => showTab(b.dataset.tab, false)));

function feedItem(e) {
  const tm = `D${dayOf(e.t)} ${clock(e.t, e.kind === "signin")}`;
  if (e.kind === "email") return h("li", "item mail", h("span", "t", tm), h("div", "", h("div", "h", "Email arrives for m.weber"), h("div", "d", `“${M.subject}” from ${M.fromName}`)));
  if (e.kind === "alarm") return h("li", "item bad", h("span", "t", tm), h("div", "", h("div", "h", "Alarm: the company knows"), h("div", "d", `The ${C.lawHours}-hour clock for the data protection authority starts now.`)));
  const cls = e.impossible ? "bad" : e.ok ? "ok" : "warn";
  return h("li", "item " + cls, h("span", "t", tm), h("div", "",
    h("div", "h", `Sign-in ${e.ok ? "worked" : "failed"}`, e.impossible ? h("span", "badge", "IMPOSSIBLE") : null),
    h("div", "d", `${e.place} · ${e.device}`),
    e.impossible ? h("div", "d", `Stuttgart sign-in was only ${dur(key.gap)} earlier.`) : null));
}

function buildEmail() {
  const a = M.fromAddress, i = a.indexOf(M.fakeLetters, a.indexOf("@"));
  const row = (label, ...kids) => h("div", "row", h("span", "lbl", label), ...kids);
  const card = h("div", "mailcard",
    row("From", h("span", "", M.fromName + " "), h("span", "mono", a.slice(0, i), h("span", "fake", M.fakeLetters), a.slice(i + M.fakeLetters.length)), h("div", "note", M.fakeLettersNote)),
    row("Received", `Day ${M.arrivedAt.day}, ${M.arrivedAt.time}`),
    row("Subject", h("b", "", M.subject)),
    row("Message", M.body),
    row("Attachment", h("span", "chip", M.attachment)),
    row("Link on screen", h("span", "mono", M.linkShown)),
    row("Where the link really goes", h("span", "mono", M.linkReal), h("div", "note", "Not the same place. Shown as plain text on purpose.")));
  const flags = h("ul", "flags",
    h("li", "", h("b", "", "Lookalike sender: "), "the domain is not the company's own."),
    h("li", "", h("b", "", "Link lies: "), "the text on screen and the real target are different."),
    h("li", "", h("b", "", "Runs a program: "), "a .exe file is not a browser update."),
    h("li", "", h("b", "", "Pressure: "), "24 hours, then your account is locked."),
    h("li", "", h("b", "", "Generic greeting: "), "“Dear User”."));
  $("#p-email").append(h("div", "empty", "The email has not arrived yet."), h("div", "", card, h("div", "unknown", h("b", "", "Unknown time. "), M.attachmentRunNote), flags));
}

function buildTravel() {
  const jet = 900, car = 130, train = 300, sp = Math.round(key.speed / 10) * 10;
  const bar = (name, v, bad) => h("div", "", h("div", "bar-top", h("span", "", name), h("span", "", bad ? `≈ ${nf(v)} km/h` : `${nf(v)} km/h · ${dur(key.d / v * 3600)}`)),
    h("div", "bar" + (bad ? " bad" : ""), (() => { const i = h("i"); i.style.width = Math.max(1.5, v / sp * 100) + "%"; return i; })()));
  const st = (p, x) => h("div", "stop " + (x ? "bad" : "ok"), h("b", "", p.place), h("div", "mono", clock(p.t)), h("div", "", p.device));
  const rows = legs.map(l => h("tr", l.impossible ? "bad" : "",
    h("td", "", `${clock(l.a.t)} → ${clock(l.b.t)}`),
    h("td", "", l.a.place === l.b.place ? "same city" : `${l.a.place} → ${l.b.place}`),
    h("td", "", dur(l.gap)),
    h("td", "", l.impossible ? "IMPOSSIBLE" : "plausible")));
  $("#p-travel").append(h("div", "empty", "Waiting for a sign-in to compare. Keep watching."), h("div", "",
    h("div", "verdict", h("b", "", "IMPOSSIBLE TRAVEL"), h("div", "", "Both sign-ins worked, but nobody can be in both places this fast.")),
    h("div", "route-row", st(key.a, false), h("span", "arrow", "→"), st(key.b, true)),
    h("div", "stats", h("div", "stat", h("b", "", dur(key.gap)), h("span", "", "time between")), h("div", "stat", h("b", "", `${nf(key.d)} km`), h("span", "", "straight line")), h("div", "stat bad", h("b", "", `${nf(sp)}`), h("span", "", "km/h needed"))),
    h("div", "h3", `How fast is that? (${nf(key.d)} km)`),
    h("div", "bars", bar("Car on a motorway", car), bar("High-speed train", train), bar("Passenger jet", jet), bar("This sign-in", sp, true)),
    h("div", "h3", "All worked sign-ins, one after the other"),
    h("table", "", h("thead", "", h("tr", "", h("th", "", "From → to"), h("th", "", "Place"), h("th", "", "Time between"), h("th", "", "Verdict"))), h("tbody", "", rows)),
    h("div", "small", "Speeds are typical, for comparison. The straight line is the shortest way, so a real trip would be longer. The Rotterdam sign-in came from an unknown computer, straight after three failed tries.")));
}

function buildClues() {
  const c = (label, value, note) => h("div", "clue", h("span", "lbl", label), h("span", "mono", value), note ? h("div", "small", note) : null);
  $("#p-clues").append(
    c("Fake sender", M.fromAddress, M.fakeLettersNote),
    c("Link on screen", M.linkShown),
    c("Where the link really goes", M.linkReal),
    c("Attachment", M.attachment),
    c("The intruder's address", C.intruderAddress),
    c("Where the bad file asked for orders", C.badFileOrdersAddress),
    h("div", "small", "All addresses are plain text and broken with [.] on purpose. Never open or visit them. The case does not say when the last two were seen."));
}

/* ---------- state + drawing ---------- */
let t = T0, playing = false, shown = -1, last = 0;
const STATUS = [
  [v => v.some(e => e.kind === "alarm"), "bad", "Alarm raised · company knows"],
  [v => v.some(e => e.impossible), "bad", "ALERT · impossible sign-in"],
  [v => v.some(e => e.kind === "signin" && !e.ok), "warn", "Failed sign-ins from Rotterdam"],
  [v => v.some(e => e.kind === "email"), "warn", "Suspicious email delivered"],
  [v => true, "calm", "Quiet evening"]
];

function sync(vis, added) {
  // feed
  const feed = $("#p-feed"); feed.textContent = "";
  feed.append(vis.length ? h("ul", "feed", vis.slice().reverse().map(feedItem)) : h("div", "empty", "Nothing has happened yet. Press “Play the night”."));
  // timeline markers
  events.forEach((e, i) => { const m = markers[i]; if (m) { m.btn.hidden = e.t > t; if (m.l) m.l.hidden = e.t > t; } });
  const vis0 = new Set(vis);
  alarmLine.hidden = !vis0.has(alarm);
  // map
  const st = cityEl.Stuttgart, ro = cityEl.Rotterdam;
  st.setAttribute("class", "city" + (vis.some(e => e.kind === "signin" && e.place === "Stuttgart" && e.ok) ? " ok" : ""));
  const rv = vis.filter(e => e.kind === "signin" && e.place === "Rotterdam"), nFail = rv.filter(e => !e.ok).length;
  ro.toggleAttribute("hidden", !rv.length);
  ro.setAttribute("class", "city" + (vis.some(e => e.impossible) ? " bad" : rv.length ? " warn" : ""));
  failsEl.textContent = nFail ? `${nFail} failed ${nFail === 1 ? "try" : "tries"}` : "";
  const showRoute = vis.some(e => e.impossible);
  const drawing = routeEl.hasAttribute("hidden") && showRoute && added.length;
  routeEl.setAttribute("class", drawing ? "route draw" : "route");
  routeEl.toggleAttribute("hidden", !showRoute);
  // status + deadline
  const s = STATUS.find(x => x[0](vis)); $("#status").className = "pill " + s[1]; $("#status").textContent = s[2];
  $("#deadline").hidden = !vis0.has(alarm);
  // panels
  const [el, tr] = [$("#p-email"), $("#p-travel")];
  el.firstChild.hidden = vis0.has(mail); el.lastChild.hidden = !vis0.has(mail);
  tr.firstChild.hidden = showRoute; tr.lastChild.hidden = !showRoute;
  // things that only happen while watching
  added.forEach(e => {
    if (e.kind === "email") pulse("Stuttgart", "mail");
    else if (e.kind === "signin") pulse(e.place, e.impossible ? "bad" : e.ok ? "ok" : "warn");
  });
  if (added.length && !userTab) {
    const want = added.some(e => e.impossible) ? "travel" : added.some(e => e.kind === "email") ? "email" : showRoute ? null : "feed";
    if (want) showTab(want, true);
  }
}

function render(animate) {
  $("#day").textContent = "DAY " + dayOf(t); $("#time").textContent = clock(t);
  const p = pct(t); ph.style.left = p + "%";
  const started = t >= mail.t; unk.hidden = unkLbl.hidden = !started;
  unk.style.width = Math.max(0, p - pct(mail.t)) + "%";
  const vis = events.filter(e => e.t <= t);
  if (vis.length !== shown) {
    const added = animate && shown >= 0 && vis.length > shown ? vis.slice(shown) : [];
    shown = vis.length; sync(vis, added);
  }
  const sg = segAt(t), sp = (sg.t1 - sg.t0) / sg.d;
  $("#speed").textContent = sg.slow ? "Slowed down: sign-ins happening" : `Quiet hours: fast-forward (1 second = ${sp >= 120 ? Math.round(sp / 60) + " min" : Math.round(sp) + " s"})`;
  $("#btn-play").textContent = playing ? "Pause" : t >= T1 ? "Replay the night" : t > T0 ? "Resume" : "Play the night";
}

function tick(ts) {
  if (!playing) return;
  const dt = Math.min((ts - last) / 1000, 0.1); last = ts;
  const r = tToR(t) + dt;
  if (r >= total) { t = T1; playing = false; } else t = rToT(r);
  render(true);
  if (playing) requestAnimationFrame(tick);
}
function play() {
  if (t >= T1) restart(false);
  playing = true; last = performance.now(); render(false); requestAnimationFrame(tick);
}
function pause() { playing = false; render(false); }
function restart(go) {
  playing = false; t = T0; shown = -1; userTab = false; showTab("feed", true); render(false);
  if (go) play();
}
function jump(to) { playing = false; t = to; render(true); }
function step(dir) {
  const e = dir > 0 ? events.find(x => x.t > t + 0.01) : events.slice().reverse().find(x => x.t < t - 0.01);
  if (e) jump(e.t); else jump(dir > 0 ? T1 : T0);
}

/* ---------- controls ---------- */
$("#btn-play").addEventListener("click", () => playing ? pause() : play());
$("#btn-next").addEventListener("click", () => step(1));
$("#btn-restart").addEventListener("click", () => restart(false));
document.addEventListener("keydown", ev => {
  if (ev.key === "ArrowRight") step(1);
  else if (ev.key === "ArrowLeft") step(-1);
  else if (ev.key === " " && !ev.target.closest("button")) { ev.preventDefault(); playing ? pause() : play(); }
});
let dragging = false;
const seek = ev => {
  const b = axis.getBoundingClientRect();
  t = pw(clamp((ev.clientX - b.left) / b.width * 100, 0, 100), AX_P, AX_T); render(false);
};
axis.addEventListener("pointerdown", ev => {
  dragging = true; axis.setPointerCapture(ev.pointerId); playing = false;
  const m = ev.target.closest("[data-i]");
  if (m) jump(events[m.dataset.i].t); else seek(ev);
});
axis.addEventListener("pointermove", ev => { if (dragging) seek(ev); });
axis.addEventListener("pointerup", () => { dragging = false; });
axis.addEventListener("pointercancel", () => { dragging = false; });

/* ---------- start ---------- */
buildMap(); buildAxis(); buildEmail(); buildTravel(); buildClues();
const dl = alarm.t + C.lawHours * 3600;
$("#deadline-text").textContent = `Notice due by Day ${dayOf(dl)}, ${clock(dl, false)}`;
render(false);
if (location.hash === "#play") play(); // the Email Checker links here: "What if someone had clicked?"
})();
