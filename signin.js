/* Sign-in Check - case INC-4471 (made-up practice case). Only reads what a person types. */
(() => {
"use strict";
const EV = window.EVIDENCE, JET = 900; // a passenger jet flies about 900 km/h
const $ = s => document.querySelector(s);
const h = (tag, cls, ...kids) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  kids.flat().forEach(k => { if (k != null) n.append(k.nodeType ? k : document.createTextNode(k)); });
  return n;
};
const CITIES = Object.assign({}, window.CITIES, EV.case.places);
const KNOWN = [...new Set(EV.signins.filter(s => s.result === "success" && !/unknown/i.test(s.device)).map(s => s.device))]; // devices m.weber really uses (never "unknown")
const nf = n => Math.round(n).toLocaleString("en-GB");
const km = (a, b) => {
  const r = Math.PI / 180, dLa = (b.lat - a.lat) * r, dLo = (b.lon - a.lon) * r;
  const q = Math.sin(dLa / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLo / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(q));
};
const secs = s => { const m = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(s.trim()); return !m || +m[1] > 23 || +m[2] > 59 ? null : +m[1] * 3600 + +m[2] * 60 + +(m[3] || 0); };
const dur = s => { s = Math.round(s); const hh = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return hh ? `${hh} h ${m} min` : m ? `${m} min ${x} s` : `${x} s`; };

Object.keys(CITIES).sort().forEach(c => ["#lastCity", "#newCity"].forEach(id => $(id).append(h("option", "", c))));

const box = $("#signinResult");
function run() {
  box.textContent = ""; box.hidden = false;
  const t0 = secs($("#lastTime").value), t1 = secs($("#newTime").value);
  if (t0 == null || t1 == null) { box.append(h("p", "lead", "Write both times like 21:55:03 (hours:minutes:seconds), then press “Check this sign-in”.")); return; }
  const gap = (t1 - t0 + 86400) % 86400 || 86400;            // if the new time is earlier, we assume it is the next day
  const from = $("#lastCity").value, to = $("#newCity").value, device = $("#newDevice").value.trim().toLowerCase();
  const worked = $("#newResult").value === "success";
  const dist = from === to ? 0 : km(CITIES[from], CITIES[to]), speed = dist / (gap / 3600);
  const found = [];
  if (!worked) found.push({ level: "note", title: "This sign-in failed", say: "A failed try is not a break-in. Watch for more tries from the same place, because thieves guess passwords many times." });
  else if (speed > JET) found.push({ level: "bad", title: "Impossible travel",
    say: `${from} to ${to} is about ${nf(dist)} km. The last good sign-in was only ${dur(gap)} earlier, so someone would need about ${nf(Math.round(speed / 10) * 10)} km/h. A passenger jet flies about ${JET} km/h.` });
  else found.push({ level: "ok", title: dist ? "The trip is possible" : "Same place as the last good sign-in", say: dist ? `${nf(dist)} km in ${dur(gap)} is possible (about ${nf(speed)} km/h).` : "Nothing strange about the place." });
  if (worked) found.push(!device || device.includes("unknown") || !KNOWN.some(k => k.toLowerCase() === device)
    ? { level: "warn", title: "Unknown or new device", say: `m.weber normally signs in from: ${KNOWN.join(", ")}. “${device || "no device"}” is not one of them.` }
    : { level: "ok", title: "A device m.weber knows", say: `“${device}” is one of m.weber's usual devices.` });
  const level = found.some(f => f.level === "bad") ? "bad" : found.some(f => f.level === "warn") ? "warn" : "ok";
  const v = { bad: ["Possible stolen login", "Tell the security team now, and change the password."], warn: ["Look closer at this sign-in", "Ask the person if it was them."], ok: ["This sign-in looks normal", "Nothing suspicious in what was checked."] }[level];
  if (!worked && level === "ok") v[0] = "A failed sign-in", v[1] = "Not a break-in, but keep watching for more tries.";
  box.append(h("div", "verdict " + level, v[0], h("small", "", v[1])));
  found.forEach(f => box.append(h("div", "finding " + f.level, h("h3", "", f.title), h("p", "", f.say))));
  box.append(h("p", "note", "Checks: impossible travel and unknown device."));
}
$("#checkSignin").addEventListener("click", run);
const fill = (lt, lc, nt, nc, dv, res) => { $("#lastTime").value = lt; $("#lastCity").value = lc; $("#newTime").value = nt; $("#newCity").value = nc; $("#newDevice").value = dv; $("#newResult").value = res; run(); };
$("#demoMine").addEventListener("click", () => fill("21:55:03", "Stuttgart", "23:40:00", "Bengaluru", "unknown computer", "success"));
$("#demoCase").addEventListener("click", () => fill("02:09:41", "Stuttgart", "02:13:55", "Rotterdam", "unknown computer", "success"));
fill("21:55:03", "Stuttgart", "21:55:03", "Stuttgart", "", "success"); box.hidden = true;
})();