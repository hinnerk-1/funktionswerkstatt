"use strict";
{
const $ = id => document.getElementById(id);
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const MINUS = s => String(s).replace(/-/g, "−");
const fmt = (n, d = 2) => MINUS(Number.isInteger(n) ? n : (+n.toFixed(d)).toLocaleString("de-DE", { maximumFractionDigits: d }));
const abs = Math.abs;

/* ---------- Funktionsfamilien ---------- */
// cls: Parameterfarbe (m, a = Streckung blau · d, c = nach rechts grün · b, e = nach oben violett · q = Faktor orange)
const P = (k, v, klammer) => `<span class="p p-${k}">${klammer && v < 0 ? "(" + fmt(v) + ")" : fmt(v)}</span>`;
const vz = (v) => (v < 0 ? "−" : "+");
const richtung = (v, plus, minus, null0 = "keine Verschiebung") => (v > 0 ? `${fmt(v)} ${plus}` : v < 0 ? `${fmt(-v)} ${minus}` : null0);

const FAM = {
  prop: {
    name: "Proportional", kurz: "Prop.", kl: "Klasse 5–7", stufe: "Doppelt so viel x, doppelt so viel y.",
    params: [{ k: "m", min: -4, max: 4, step: .5, def: 2 }], basis: { m: 1 }, basisText: "y = x",
    f: (x, p) => p.m * x,
    formel: p => `y = ${P("m", p.m, true)}·x`,
    hinweis: p => `<b>m = ${fmt(p.m)}</b>: Pro 1 nach rechts geht der Graph ${p.m === 0 ? "nicht hoch oder runter" : fmt(abs(p.m)) + (p.m > 0 ? " hoch" : " runter")}. Er läuft immer durch den Ursprung (0 | 0).`,
    zeilen: ["x", "y", "yx"], muster: "yx",
    caption: p => `y : x ist in jeder Spalte gleich: m = ${fmt(p.m)}.`
  },
  lin: {
    name: "Linear", kurz: "Linear", kl: "Klasse 7–9", stufe: "Startwert b, dazu m pro Schritt.",
    params: [{ k: "m", min: -4, max: 4, step: .5, def: 1 }, { k: "b", min: -5, max: 5, step: .5, def: 1 }], basis: { m: 1, b: 0 }, basisText: "y = x",
    f: (x, p) => p.m * x + p.b,
    formel: p => `y = ${P("m", p.m, true)}·x ${vz(p.b)} ${P("b", abs(p.b))}`,
    hinweis: p => `<b>m = ${fmt(p.m)}</b> ist die Steigung: Δy : Δx. <b>b = ${fmt(p.b)}</b>: Der Graph schneidet die y-Achse bei (0 | ${fmt(p.b)}).`,
    zeilen: ["x", "y", "d", "yx"], muster: "d",
    caption: p => p.b === 0 ? `Δ ist in jeder Spalte gleich: m. Wegen b = 0 ist auch y : x gleich, die Funktion ist proportional.` : `Δ ist in jeder Spalte gleich: m = ${fmt(p.m)}. y : x ändert sich, denn b ≠ 0: nicht proportional.`
  },
  quad: {
    name: "Quadratisch", kurz: "Quadr.", kl: "Klasse 9–10", stufe: "Parabel mit Scheitel (d | e).",
    params: [{ k: "a", min: -3, max: 3, step: .5, def: 1 }, { k: "d", min: -4, max: 4, step: .5, def: 2 }, { k: "e", min: -5, max: 5, step: .5, def: 1 }], basis: { a: 1, d: 0, e: 0 }, basisText: "y = x²",
    f: (x, p) => p.a * (x - p.d) ** 2 + p.e,
    formel: p => `y = ${P("a", p.a, true)}·(x − ${P("d", p.d, true)})² ${vz(p.e)} ${P("e", abs(p.e))}`,
    hinweis: p => `<b>a = ${fmt(p.a)}</b>: ${p.a === 0 ? "keine Parabel mehr, nur eine Gerade" : (p.a > 0 ? "nach oben" : "nach unten") + " geöffnet" + (abs(p.a) > 1 ? ", enger als y = x²" : abs(p.a) < 1 ? ", weiter als y = x²" : "")}. <b>d = ${fmt(p.d)}</b>: ${richtung(p.d, "nach rechts", "nach links")} (in (x − d) steht ein Minus). <b>e = ${fmt(p.e)}</b>: ${richtung(p.e, "nach oben", "nach unten")}.`,
    zeilen: ["x", "y", "d", "dd"], muster: "dd",
    caption: p => `Δ wächst von Spalte zu Spalte, aber Δ der Δ ist immer gleich: 2a = ${fmt(2 * p.a)}.`
  },
  exp: {
    name: "Exponentiell", kurz: "Exp.", kl: "Klasse 10–11", stufe: "Pro Schritt mal b.",
    params: [{ k: "a", min: -4, max: 4, step: .5, def: 2 }, { k: "q", min: .5, max: 3, step: .1, def: 1.5 }], basis: { a: 1, q: 2 }, basisText: "y = 2ˣ",
    f: (x, p) => p.a * p.q ** x,
    formel: p => `y = ${P("a", p.a, true)}·${P("q", p.q)}<sup>x</sup>`,
    hinweis: p => `<b>a = ${fmt(p.a)}</b> ist der Startwert bei x = 0. <b>b = ${fmt(p.q)}</b>: Pro Schritt nach rechts wird y mit ${fmt(p.q)} multipliziert (${p.q > 1 ? "wächst" : p.q < 1 ? "fällt" : "bleibt gleich"}).`,
    zeilen: ["x", "y", "d", "f"], muster: "f",
    caption: p => `Der Faktor ist in jeder Spalte gleich: b = ${fmt(p.q)}. Die Differenzen Δ ändern sich dagegen.`
  },
  sin: {
    name: "Sinus", kurz: "Sinus", kl: "Klasse 11–13", stufe: "Wiederholt sich nach 2π/b.",
    params: [{ k: "a", min: .5, max: 4, step: .5, def: 2 }, { k: "b", cls: "q", min: .5, max: 3, step: .5, def: 1 }, { k: "c", min: -3, max: 3, step: .5, def: 1 }, { k: "d", cls: "e", min: -3, max: 3, step: .5, def: 0 }], basis: { a: 1, b: 1, c: 0, d: 0 }, basisText: "y = sin x",
    f: (x, p) => p.a * Math.sin(p.b * (x - p.c)) + p.d,
    formel: p => `y = ${P("a", p.a)}·sin(${P("q", p.b)}·(x − ${P("c", p.c, true)})) ${vz(p.d)} ${P("e", abs(p.d))}`,
    hinweis: p => `<b>a = ${fmt(p.a)}</b>: Ausschlag nach oben und unten. <b>b = ${fmt(p.b)}</b>: Die Periode ist 2π/b = ${fmt(2 * Math.PI / p.b)}, nicht b. <b>c = ${fmt(p.c)}</b>: ${richtung(p.c, "nach rechts", "nach links")}. <b>d = ${fmt(p.d)}</b>: Mittellinie bei y = ${fmt(p.d)}.`,
    zeilen: ["x", "y"], muster: null,
    caption: p => `Die Werte wiederholen sich nach einer Periode von 2π/b = ${fmt(2 * Math.PI / p.b)}.`
  }
};
const ORDER = ["prop", "lin", "quad", "exp", "sin"];
// Parameterfarbe je Schlüssel
const FARBE = { m: "#1d4ed8", a: "#1d4ed8", d: "#15803d", c: "#15803d", b: "#7e22ce", e: "#7e22ce", q: "#c2410c" };

/* ---------- Zustand ---------- */
const werte = {};
for (const f of ORDER) werte[f] = Object.fromEntries(FAM[f].params.map(p => [p.k, p.def]));
const z = { fam: "quad", spur: true, streck: false, vgl: false };
const XR = 6;
const yr = () => (z.streck ? 2 : 6);

/* ---------- Graph ---------- */
const cv = $("graph"), ctx = cv.getContext("2d");
let S = 0, DPR = 1;
const px = x => (x + XR) / (2 * XR) * S, py = y => (yr() - y) / (2 * yr()) * S;
function groesse() {
  const box = cv.parentElement, w = box.clientWidth - 16, h = box.clientHeight - 16;
  const neu = Math.max(220, Math.floor(Math.min(w, h)));
  DPR = Math.min(2, devicePixelRatio || 1);
  if (neu === S && cv.width === Math.round(S * DPR)) return;
  S = neu; cv.style.width = cv.style.height = S + "px";
  cv.width = cv.height = Math.round(S * DPR);
  zeichne();
}
function pfad(f, farbe, breite, strich) {
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, S, S); ctx.clip();
  ctx.strokeStyle = farbe; ctx.lineWidth = breite; ctx.lineJoin = "round"; ctx.setLineDash(strich || []);
  ctx.beginPath();
  const n = Math.max(300, S); let offen = false, letzt = null;
  for (let i = 0; i <= n; i++) {
    const x = -XR + 2 * XR * i / n, y = f(x);
    if (!isFinite(y) || abs(y) > 1e4) { offen = false; continue; }
    const X = px(x), Y = py(y);
    if (!offen) { ctx.moveTo(X, Y); offen = true; } else ctx.lineTo(X, Y);
    letzt = [X, Y];
  }
  ctx.stroke(); ctx.restore();
}
function punkt(x, y, farbe, text, dx = 8, dy = -8) {
  const X = px(x), Y = py(y);
  if (X < 0 || X > S || Y < 0 || Y > S) return;
  ctx.save();
  ctx.fillStyle = farbe; ctx.strokeStyle = "#fff"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(X, Y, 6, 0, 7); ctx.stroke(); ctx.fill();
  if (text) { ctx.font = `600 ${S < 380 ? 11 : 13}px "Nunito Sans", sans-serif`; ctx.lineWidth = 4; ctx.strokeStyle = "#fff"; ctx.textAlign = dx < 0 ? "right" : "left"; ctx.strokeText(text, X + dx, Y + dy); ctx.fillStyle = farbe; ctx.fillText(text, X + dx, Y + dy); }
  ctx.restore();
}
function beschriftung(t, x, y, farbe, ausr = "left", gr = 13) {
  ctx.save(); ctx.font = `600 ${S < 380 ? gr - 2 : gr}px "Nunito Sans", sans-serif`; ctx.textAlign = ausr; ctx.lineWidth = 4; ctx.strokeStyle = "#fff"; ctx.strokeText(t, x, y); ctx.fillStyle = farbe; ctx.fillText(t, x, y); ctx.restore();
}
function zeichne() {
  if (!S) return;
  const fam = FAM[z.fam], p = werte[z.fam], Y = yr();
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.clearRect(0, 0, S, S);
  ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, S, S);
  // Karo und Achsen
  ctx.lineWidth = 1; ctx.strokeStyle = "#dbe5f5";
  for (let x = -XR; x <= XR; x++) { ctx.beginPath(); ctx.moveTo(Math.round(px(x)) + .5, 0); ctx.lineTo(Math.round(px(x)) + .5, S); ctx.stroke(); }
  for (let y = -Y; y <= Y; y++) { ctx.beginPath(); ctx.moveTo(0, Math.round(py(y)) + .5); ctx.lineTo(S, Math.round(py(y)) + .5); ctx.stroke(); }
  ctx.strokeStyle = "#14234f"; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(0, py(0)); ctx.lineTo(S, py(0)); ctx.moveTo(px(0), 0); ctx.lineTo(px(0), S); ctx.stroke();
  ctx.fillStyle = "#4a577a"; ctx.font = `500 ${S < 380 ? 10 : 12}px "Fira Code", monospace`;
  ctx.textAlign = "center"; ctx.textBaseline = "top";
  for (let x = -XR + 1; x < XR; x++) if (x !== 0 && x % 2 === 0) ctx.fillText(MINUS(x), px(x), py(0) + 4);
  ctx.textAlign = "right"; ctx.textBaseline = "middle";
  const schr = Y > 3 ? 2 : 1;
  for (let y = -Y + 1; y < Y; y++) if (y !== 0 && y % schr === 0) ctx.fillText(MINUS(y), px(0) - 5, py(y));
  ctx.textBaseline = "alphabetic";
  // Vergleichskurven
  if (z.spur) pfad(x => fam.f(x, fam.basis), "rgba(74,87,122,.6)", 2, [7, 6]);
  if (z.vgl && z.fam === "exp") pfad(x => x * x, "#c8372d", 2, [2, 5]);
  // Steigungsdreieck (Proportional, Linear)
  if (z.fam === "prop" || z.fam === "lin") {
    const y1 = fam.f(1, p), y2 = fam.f(2, p);
    if (abs(y1) < Y && abs(y2) < Y) {
      ctx.save(); ctx.fillStyle = "rgba(29,78,216,.1)"; ctx.strokeStyle = "#c8372d"; ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(px(1), py(y1)); ctx.lineTo(px(2), py(y1)); ctx.lineTo(px(2), py(y2)); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
      beschriftung("Δx = 1", (px(1) + px(2)) / 2, py(y1) + (p.m >= 0 ? 16 : -8), "#c8372d", "center");
      beschriftung(`Δy = ${fmt(p.m)}`, px(2) + 8, (py(y1) + py(y2)) / 2 + 4, "#c8372d");
    }
  }
  // Marken je Familie
  if (z.fam === "lin") punkt(0, p.b, FARBE.b, `b = ${fmt(p.b)}`, S < 380 ? -12 : 10, S < 380 ? -12 : -10);
  if (z.fam === "prop") punkt(0, 0, FARBE.m, null);
  if (z.fam === "quad") {
    ctx.save(); ctx.setLineDash([4, 5]); ctx.strokeStyle = "rgba(21,128,61,.7)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(px(p.d), 0); ctx.lineTo(px(p.d), S); ctx.stroke(); ctx.restore();
    pfad(x => p.a * (x - p.d) ** 2 + p.e, "#1d4ed8", 3.5);
    punkt(p.d, p.e, FARBE.d, `Scheitel (${fmt(p.d)} | ${fmt(p.e)})`, p.d > 2 ? -10 : 10, p.a > 0 ? 24 : -12);
    drawEnde(); return;
  }
  if (z.fam === "exp") { pfad(x => fam.f(x, p), "#1d4ed8", 3.5); punkt(0, p.a, FARBE.b, `(0 | ${fmt(p.a)})`, 12, -14); drawEnde(); return; }
  if (z.fam === "sin") {
    ctx.save(); ctx.setLineDash([4, 5]); ctx.strokeStyle = "rgba(126,34,206,.7)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, py(p.d)); ctx.lineTo(S, py(p.d)); ctx.stroke(); ctx.restore();
    pfad(x => fam.f(x, p), "#1d4ed8", 3.5);
    const T = 2 * Math.PI / p.b, x0 = p.c;
    // Periode als Klammer an der Mittellinie
    let s = x0; while (s < -XR) s += T; while (s - T > -XR) s -= T;
    if (s + T <= XR + .01) {
      const yy = py(p.d) - (p.a > 0 ? -16 : 16) * 0 + 18;
      ctx.save(); ctx.strokeStyle = "#c2410c"; ctx.lineWidth = 2; ctx.beginPath();
      ctx.moveTo(px(s), yy - 5); ctx.lineTo(px(s), yy + 5); ctx.moveTo(px(s), yy); ctx.lineTo(px(s + T), yy); ctx.moveTo(px(s + T), yy - 5); ctx.lineTo(px(s + T), yy + 5); ctx.stroke(); ctx.restore();
      beschriftung(`Periode 2π/b = ${fmt(T)}`, (px(s) + px(s + T)) / 2, yy + 18, "#c2410c", "center");
    }
    drawEnde(); return;
  }
  pfad(x => fam.f(x, p), "#1d4ed8", 3.5);
  drawEnde();
}
function drawEnde() {
  // Legende unten links, damit sie nichts verdeckt
  const fam = FAM[z.fam]; let y = S - 12;
  const zeile = (t, farbe, strich) => {
    ctx.save(); ctx.font = `600 ${S < 380 ? 10 : 12}px "Nunito Sans", sans-serif`;
    const w = ctx.measureText(t).width + 40;
    ctx.fillStyle = "rgba(255,255,255,.92)"; ctx.fillRect(6, y - 14, w, 20);
    ctx.strokeStyle = farbe; ctx.lineWidth = 3; ctx.setLineDash(strich || []); ctx.beginPath(); ctx.moveTo(12, y - 4); ctx.lineTo(30, y - 4); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = "#14234f"; ctx.textAlign = "left"; ctx.fillText(t, 36, y); ctx.restore(); y -= 22;
  };
  zeile("deine Funktion", "#1d4ed8");
  if (z.spur) zeile(`Ausgangsfunktion ${fam.basisText}`, "rgba(74,87,122,.8)", [6, 5]);
  if (z.vgl && z.fam === "exp") zeile("y = x²", "#c8372d", [2, 4]);
}

/* ---------- Tabelle ---------- */
const XS = [-2, -1, 0, 1, 2, 3];
function tabelle() {
  const fam = FAM[z.fam], p = werte[z.fam], ys = XS.map(x => fam.f(x, p));
  const zeile = (name, vals, klasse) => `<tr class="${klasse || ""}"><th scope="row">${name}</th>${vals.map(v => `<td>${v}</td>`).join("")}</tr>`;
  const diff = a => a.map((v, i) => i ? v - a[i - 1] : null);
  const d1 = diff(ys), d2 = diff(d1.map(v => v ?? 0)).map((v, i) => (i >= 2 ? v : null));
  const q = ys.map((v, i) => (i && abs(ys[i - 1]) > 1e-9 ? v / ys[i - 1] : null));
  const yx = ys.map((v, i) => (XS[i] !== 0 ? v / XS[i] : null));
  const z_ = v => (v == null ? "–" : fmt(v));
  const ROW = {
    x: () => zeile("x", XS.map(fmt)),
    y: () => zeile("y", ys.map(z_)),
    d: () => zeile("Δ: y minus vorheriges y", d1.map(z_), fam.muster === "d" ? "muster" : ""),
    dd: () => zeile("Δ der Δ", d2.map(z_), fam.muster === "dd" ? "muster" : ""),
    f: () => zeile("Faktor: y geteilt durch vorheriges y", q.map(z_), fam.muster === "f" ? "muster" : ""),
    yx: () => zeile("y : x", yx.map(z_), fam.muster === "yx" ? "muster" : "")
  };
  $("tabelle").innerHTML = `<table><caption>${fam.caption(p)}</caption><tbody>${fam.zeilen.map(r => ROW[r]()).join("")}</tbody></table>`;
}

/* ---------- Alltagsszenen (SVG 320 × 124) ---------- */
const sv = inner => `<svg viewBox="0 10 320 100" preserveAspectRatio="xMidYMid slice" role="img">${inner}</svg>`;
const schild = (x, y, w, t1, t2) => `<g><rect x="${x}" y="${y}" width="${w}" height="${t2 ? 38 : 24}" rx="6" fill="#fff8d6" stroke="#8a6d1f" stroke-width="2"/><text x="${x + w / 2}" y="${y + 16}" text-anchor="middle" font-family="Nunito Sans,sans-serif" font-weight="800" font-size="13" fill="#3a2d08">${t1}</text>${t2 ? `<text x="${x + w / 2}" y="${y + 31}" text-anchor="middle" font-family="Fira Code,monospace" font-size="12" fill="#3a2d08">${t2}</text>` : ""}</g>`;
const SZ = {
  prop: p => sv(`<rect width="320" height="124" fill="#e8f0fb"/><rect y="92" width="320" height="32" fill="#d9c49b"/>
    ${schild(16, 18, 124, "Äpfel", `${fmt(p.m)} € pro kg`)}
    <rect x="176" y="80" width="108" height="12" rx="4" fill="#51607f"/><rect x="214" y="92" width="32" height="14" fill="#51607f"/>
    <path d="M188 80 a42 42 0 0 1 84 0" fill="#fff" stroke="#51607f" stroke-width="3"/><line x1="230" y1="80" x2="248" y2="58" stroke="#c8372d" stroke-width="3" stroke-linecap="round"/>
    ${[[200, 72, 9], [218, 74, 9], [236, 72, 9], [209, 63, 9], [227, 64, 9]].map(([x, y, r]) => `<circle cx="${x}" cy="${y - 4}" r="${r}" fill="#d63a3a"/><path d="M${x} ${y - 13} q4 -6 8 -4" stroke="#2f7d3b" stroke-width="2" fill="none"/>`).join("")}`),
  lin: p => sv(`<rect width="320" height="124" fill="#e8f0fb"/><rect y="96" width="320" height="28" fill="#4b5470"/><path d="M0 110 H320" stroke="#e8c84a" stroke-width="3" stroke-dasharray="14 12"/>
    <rect x="34" y="62" width="120" height="28" rx="10" fill="#ffcf33"/><path d="M58 62 l14 -20 h46 l14 20z" fill="#ffd95e" stroke="#e0b21c" stroke-width="2"/><rect x="82" y="30" width="38" height="12" rx="3" fill="#14234f"/><text x="101" y="40" text-anchor="middle" font-family="Nunito Sans,sans-serif" font-weight="800" font-size="10" fill="#ffe566">TAXI</text>
    <circle cx="66" cy="92" r="11" fill="#222"/><circle cx="124" cy="92" r="11" fill="#222"/><circle cx="66" cy="92" r="4" fill="#aaa"/><circle cx="124" cy="92" r="4" fill="#aaa"/>
    <rect x="178" y="22" width="126" height="58" rx="8" fill="#14234f"/><text x="241" y="42" text-anchor="middle" font-family="Fira Code,monospace" font-size="12" fill="#6ee7a0">Grundpreis ${fmt(p.b)} €</text><text x="241" y="60" text-anchor="middle" font-family="Fira Code,monospace" font-size="12" fill="#6ee7a0">+ ${fmt(p.m)} € je km</text><text x="241" y="75" text-anchor="middle" font-family="Fira Code,monospace" font-size="10" fill="#9bb0e8">Taxameter</text>`),
  quad: p => sv(`<rect width="320" height="124" fill="#e8f0fb"/><rect x="190" y="96" width="130" height="28" fill="#8fc0ee"/><rect y="104" width="60" height="20" fill="#9aa5bd"/><rect x="14" y="90" width="26" height="14" rx="3" fill="#6b7792"/>
    <path d="M32 92 Q106 -22 188 96" fill="none" stroke="#3f8fe0" stroke-width="5" stroke-linecap="round"/>
    ${[[60, 50], [86, 34], [110, 30], [140, 44], [164, 66]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#7fb8f0"/>`).join("")}
    ${schild(212, 20, 96, "Wasserstrahl", null)}<text x="312" y="62" text-anchor="end" font-family="Nunito Sans,sans-serif" font-size="11" fill="#14234f">Scheitel: höchster Punkt</text>`),
  exp: p => {
    const dish = (cx, n) => `<circle cx="${cx}" cy="66" r="30" fill="#f2f7ff" stroke="#51607f" stroke-width="3"/>` + Array.from({ length: n }, (_, i) => { const a = i * 2.4, r = 6 + (i % 3) * 7; return `<circle cx="${cx + Math.cos(a) * r}" cy="${66 + Math.sin(a) * r}" r="4" fill="#3da35d"/>`; }).join("");
    return sv(`<rect width="320" height="124" fill="#e8f0fb"/>${schild(12, 14, 100, "Bakterien", null)}${dish(52, 1)}${dish(160, 2)}${dish(268, 4)}
    <path d="M86 66 h42" stroke="#14234f" stroke-width="3"/><path d="M122 60 l8 6 -8 6" fill="none" stroke="#14234f" stroke-width="3"/><path d="M194 66 h42" stroke="#14234f" stroke-width="3"/><path d="M230 60 l8 6 -8 6" fill="none" stroke="#14234f" stroke-width="3"/>
    <text x="108" y="56" text-anchor="middle" font-family="Fira Code,monospace" font-size="12" fill="#c2410c">×${fmt(p.q)}</text><text x="215" y="56" text-anchor="middle" font-family="Fira Code,monospace" font-size="12" fill="#c2410c">×${fmt(p.q)}</text>
    <text x="52" y="104" text-anchor="middle" font-size="11" font-family="Nunito Sans,sans-serif" fill="#14234f">Start</text><text x="160" y="104" text-anchor="middle" font-size="11" font-family="Nunito Sans,sans-serif" fill="#14234f">1 Stunde</text><text x="268" y="104" text-anchor="middle" font-size="11" font-family="Nunito Sans,sans-serif" fill="#14234f">2 Stunden</text>`);
  },
  sin: p => sv(`<rect width="320" height="124" fill="#e8f0fb"/><rect y="108" width="320" height="16" fill="#b8c7a1"/><path d="M104 68 L80 108 M104 68 L128 108" stroke="#51607f" stroke-width="5" stroke-linecap="round"/>
    <circle cx="104" cy="64" r="40" fill="none" stroke="#51607f" stroke-width="4"/>${[0, 1, 2, 3, 4, 5].map(i => { const a = i * Math.PI / 3; return `<line x1="104" y1="64" x2="${104 + Math.cos(a) * 40}" y2="${64 + Math.sin(a) * 40}" stroke="#8a97b6" stroke-width="2"/><circle cx="${104 + Math.cos(a) * 40}" cy="${64 + Math.sin(a) * 40}" r="${i === 4 ? 7 : 5}" fill="${i === 4 ? "#ffcf33" : "#d9577a"}" stroke="#14234f" stroke-width="1.5"/>`; }).join("")}
    ${schild(196, 12, 108, "Riesenrad", null)}<path d="M196 74 q15 -26 30 0 t30 0 t30 0" fill="none" stroke="#1d4ed8" stroke-width="3"/><text x="250" y="98" text-anchor="middle" font-family="Nunito Sans,sans-serif" font-size="11" fill="#14234f">Höhe einer Gondel</text>`)
};
const SATZ = {
  prop: p => p.m > 0 ? `Äpfel kosten ${fmt(p.m)} € pro kg: 3 kg kosten ${fmt(3 * p.m)} €, 6 kg kosten ${fmt(6 * p.m)} €. Doppelt so viel Ware, doppelt so viel Preis.` : `Negative oder gar keine Preise gibt es im Laden nicht. Hier rechnet nur die Mathematik.`,
  lin: p => p.m >= 0 && p.b >= 0 ? `Das Taxi kostet ${fmt(p.b)} € Grundpreis plus ${fmt(p.m)} € je km: 4 km kosten ${fmt(4 * p.m + p.b)} €.` : `Ein Taxi mit negativem Preis oder Grundpreis gibt es nicht. Probiere positive Werte.`,
  quad: p => `Scheitel bei (${fmt(p.d)} | ${fmt(p.e)}): ${p.a < 0 ? "wie ein Wasserstrahl oder Ballwurf, nach unten geöffnet." : p.a > 0 ? "wie eine Schale oder Hängebrücke, nach oben geöffnet." : "mit a = 0 ist es nur eine Gerade."}`,
  exp: p => `Start ${fmt(p.a)}, jede Stunde mal ${fmt(p.q)}: nach 1 h ${fmt(p.a * p.q)}, nach 2 h ${fmt(p.a * p.q ** 2)}, nach 3 h ${fmt(p.a * p.q ** 3)}.`,
  sin: p => `Die Höhe schwankt um die Mittellinie ${fmt(p.d)} mit dem Ausschlag ${fmt(p.a)}. Eine volle Runde dauert ${fmt(2 * Math.PI / p.b)}.`
};
const GRENZE = {
  prop: "Im Laden gibt es oft Mengenrabatt. Dann ist der Preis nicht mehr proportional zum Gewicht.",
  lin: "Ein Taxi fährt nicht rückwärts: Im Alltag gilt nur x ≥ 0. Der Graph läuft mathematisch weiter.",
  quad: "Ein echter Wasserstrahl bildet nur ohne Luftwiderstand eine genaue Parabel.",
  exp: "Kein Wachstum geht ewig exponentiell weiter: Irgendwann fehlen Nahrung oder Platz.",
  sin: "Ein Riesenrad dreht sich nicht unendlich lange. Die Formel gilt für eine gleichmäßige Drehung."
};

/* ---------- Oberfläche ---------- */
function baueFamilien() {
  $("familien").innerHTML = ORDER.map(k => `<button type="button" data-fam="${k}" aria-pressed="${k === z.fam}" aria-label="${FAM[k].name}, ${FAM[k].kl}"><span>${FAM[k].name}</span><small>${FAM[k].kl.replace("Klasse ", "Kl. ")}</small></button>`).join("");
  document.querySelectorAll("#familien button").forEach(b => { if (innerWidth <= 600) b.firstElementChild.textContent = FAM[b.dataset.fam].kurz; });
}
function baueRegler() {
  const fam = FAM[z.fam];
  $("regler").innerHTML = fam.params.map(pa => {
    const lab = pa.k === "q" ? "b" : pa.k, col = FARBE[pa.cls || pa.k];
    return `<div class="reihe" style="--c:${col}"><label for="r-${pa.k}" style="color:${col}">${lab}</label><input type="range" id="r-${pa.k}" data-k="${pa.k}" min="${pa.min}" max="${pa.max}" step="${pa.step}" value="${werte[z.fam][pa.k]}" aria-label="Parameter ${lab}"><output for="r-${pa.k}" id="o-${pa.k}"></output></div>`;
  }).join("");
  $("regler").querySelectorAll("input").forEach(inp => inp.addEventListener("input", () => { werte[z.fam][inp.dataset.k] = +inp.value; aktualisiere(); }));
}
function baueOptionen() {
  const list = [["spur", "Ausgangsfunktion zeigen"], ["streck", "y-Achse strecken"]];
  if (z.fam === "exp") list.push(["vgl", "Vergleich mit y = x²"]);
  $("optionen").innerHTML = list.map(([k, t]) => `<button type="button" data-opt="${k}" aria-pressed="${z[k]}">${t}</button>`).join("");
}
function aktualisiere() {
  const fam = FAM[z.fam], p = werte[z.fam];
  $("formel").innerHTML = fam.formel(p);
  $("stufe").textContent = `${fam.kl} · ${fam.stufe}`;
  fam.params.forEach(pa => { const o = $("o-" + pa.k); if (o) o.textContent = fmt(p[pa.k]); });
  $("hinweis").innerHTML = fam.hinweis(p) + (z.streck ? ` Die y-Achse ist gestreckt: Der Graph sieht steiler aus, die Funktion ist dieselbe.` : "");
  $("szene").innerHTML = SZ[z.fam](p);
  $("szene-satz").textContent = SATZ[z.fam](p);
  $("grenze").textContent = GRENZE[z.fam];
  document.querySelectorAll("#familien button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.fam === z.fam)));
  cv.setAttribute("aria-label", `Graph von ${fam.name.toLowerCase()}: ${$("formel").textContent}`);
  tabelle();
  zeichne();
}
function waehleFamilie(k) {
  z.fam = k; if (k !== "exp") z.vgl = false;
  baueRegler(); baueOptionen(); aktualisiere();
}
$("familien").addEventListener("click", e => { const b = e.target.closest("button"); if (b) waehleFamilie(b.dataset.fam); });
$("optionen").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; z[b.dataset.opt] = !z[b.dataset.opt]; b.setAttribute("aria-pressed", String(z[b.dataset.opt])); aktualisiere(); });

/* ---------- Lernweg und Prüfkarten ---------- */
const WEG = [
  ["prop", "Klasse 5–7", "Proportional", "Doppelt so viele Äpfel, doppelt so viel Preis. Schau in die Tabelle: y : x bleibt in jeder Spalte gleich.", { m: 2 }],
  ["lin", "Klasse 7–9", "Linear", "Grundgebühr plus Preis pro Kilometer. b ist der Startwert, m die Steigung. Lies beides am Graphen ab.", { m: 2, b: 3 }],
  ["quad", "Klasse 9–10", "Quadratisch", "Die Parabel hat einen Scheitel. Verschiebe sie und lies d und e ab. Die Tabelle zeigt: Δ der Δ bleibt gleich.", { a: 1, d: 2, e: 1 }],
  ["exp", "Klasse 10–11", "Exponentiell", "Wachstum mit Faktor: In der Tabelle zählt nicht die Differenz, sondern der Faktor von Spalte zu Spalte.", { a: 1, q: 2 }],
  ["sin", "Klasse 11–13", "Sinus", "Schwingungen wiederholen sich. Lies Ausschlag, Periode, Verschiebung und Mittellinie am Graphen ab.", { a: 2, b: 1, c: 1, d: 0 }]
];
const KARTEN = [
  ["Bei (x − 2)² wird der Graph um 2 nach links verschoben.", "<b>Nach rechts.</b> In (x − d) steht ein Minus: d = 2 verschiebt um 2 nach rechts, der Scheitel liegt bei x = 2. Nach links geht es mit d = −2, dann steht (x − (−2)) = (x + 2).", ["quad", { a: 1, d: 2, e: 0 }, {}]],
  ["Je steiler eine Gerade aussieht, desto größer ist ihre Steigung.", "<b>Nicht unbedingt.</b> Das Bild hängt von den Achsen ab. Die Steigung ist Δy : Δx und bleibt m = 1, auch wenn die y-Achse gestreckt ist. Schalte „y-Achse strecken“ aus und an.", ["lin", { m: 1, b: 0 }, { streck: true }]],
  ["Exponentielles Wachstum ist dasselbe wie quadratisches.", "<b>Nein.</b> Bei x² wachsen die Differenzen gleichmäßig, bei 2ˣ wird y in jedem Schritt verdoppelt (Faktor in der Tabelle). Ab x = 4 liegt 2ˣ dauerhaft über x².", ["exp", { a: 1, q: 2 }, { vgl: true }]],
  ["Proportional und linear ist dasselbe.", "<b>Proportional ist ein Sonderfall.</b> Linear mit b = 0 geht durch den Ursprung. Sonst ändert sich y : x von Spalte zu Spalte, siehe Tabelle. Setze b auf 0, dann bleibt y : x gleich.", ["lin", { m: 2, b: 1 }, {}]],
  ["Beim Sinus ist b die Periode.", "<b>Nein.</b> Die Periode ist 2π/b. Bei b = 2 wiederholt sich der Graph schon nach π: Er ist enger, nicht breiter.", ["sin", { a: 2, b: 2, c: 0, d: 0 }, {}]],
  ["Eine Parabel öffnet nach unten, wenn e negativ ist.", "<b>Nein.</b> e verschiebt nach unten, geöffnet wird die Parabel durch a. Erst mit a < 0 öffnet sie nach unten.", ["quad", { a: 1, d: 0, e: -3 }, {}]]
];
function zeige(fam, params, opt = {}) {
  Object.assign(werte[fam], params);
  z.spur = true; z.streck = !!opt.streck; z.vgl = !!opt.vgl;
  z.fam = fam; baueRegler(); baueOptionen(); aktualisiere();
  document.querySelector(".held").scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
}
$("schritte").innerHTML = WEG.map(([k, kl, titel, text], i) => `<li><span class="kl">${kl}</span><b>${titel}</b><p>${text}</p><button type="button" class="knopf" data-w="${i}">Zeigen</button></li>`).join("");
$("schritte").addEventListener("click", e => { const b = e.target.closest("[data-w]"); if (b) { const [k, , , , pa] = WEG[+b.dataset.w]; zeige(k, pa); } });
$("karten").innerHTML = KARTEN.map(([q, a], i) => `<div class="karte"><q>${q}</q><p class="loes" id="l${i}" hidden>${a}</p><button type="button" class="knopf" data-k="${i}">Im Modell prüfen</button></div>`).join("");
$("karten").addEventListener("click", e => { const b = e.target.closest("[data-k]"); if (!b) return; const i = +b.dataset.k; $("l" + i).hidden = false; const [, , [fam, pa, opt]] = KARTEN[i]; zeige(fam, pa, opt); });

/* ---------- Start ---------- */
baueFamilien(); baueRegler(); baueOptionen(); aktualisiere();
new ResizeObserver(groesse).observe(cv.parentElement);
document.fonts?.ready.then(() => { zeichne(); });
groesse();
}
