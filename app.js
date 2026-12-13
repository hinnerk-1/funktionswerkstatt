"use strict";
{
const $ = id => document.getElementById(id);
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const MINUS = s => String(s).replace(/-/g, "−");
const fmt = (n, d = 2) => MINUS(Number.isInteger(n) ? n : (+n.toFixed(d)).toLocaleString("de-DE", { maximumFractionDigits: d }));
const abs = Math.abs;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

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
    caption: p => `y : x ist in jeder Spalte (für x ≠ 0) gleich: m = ${fmt(p.m)}.`
  },
  lin: {
    name: "Linear", kurz: "Linear", kl: "Klasse 7–9", stufe: "Startwert b, dazu m pro Schritt.",
    params: [{ k: "m", min: -4, max: 4, step: .5, def: 1 }, { k: "b", min: -5, max: 5, step: .5, def: 1 }], basis: { m: 1, b: 0 }, basisText: "y = x",
    f: (x, p) => p.m * x + p.b,
    formel: p => `y = ${P("m", p.m, true)}·x ${vz(p.b)} ${P("b", abs(p.b))}`,
    hinweis: p => `<b>m = ${fmt(p.m)}</b> ist die Steigung: Δy : Δx. <b>b = ${fmt(p.b)}</b>: Der Graph schneidet die y-Achse bei (0 | ${fmt(p.b)}).`,
    zeilen: ["x", "y", "d", "yx"], muster: "d",
    caption: p => p.b === 0 ? `Δ ist in jeder Spalte gleich: m = ${fmt(p.m)}. Wegen b = 0 ist auch y : x (für x ≠ 0) gleich, die Funktion ist proportional.` : `Δ ist in jeder Spalte gleich: m = ${fmt(p.m)}. y : x ändert sich, denn b ≠ 0: nicht proportional.`
  },
  quad: {
    name: "Quadratisch", kurz: "Quadr.", kl: "Klasse 9–10", stufe: "Parabel mit Scheitel (d | e).",
    params: [{ k: "a", min: -3, max: 3, step: .5, def: 1 }, { k: "d", min: -4, max: 4, step: .5, def: 2 }, { k: "e", min: -5, max: 5, step: .5, def: 1 }], basis: { a: 1, d: 0, e: 0 }, basisText: "y = x²",
    f: (x, p) => p.a * (x - p.d) ** 2 + p.e,
    formel: p => `y = ${P("a", p.a, true)}·(x − ${P("d", p.d, true)})² ${vz(p.e)} ${P("e", abs(p.e))}`,
    hinweis: p => `<b>a = ${fmt(p.a)}</b>: ${p.a === 0 ? "keine Parabel mehr, nur eine Gerade" : (p.a > 0 ? "nach oben" : "nach unten") + " geöffnet" + (abs(p.a) > 1 ? ", enger als y = x²" : abs(p.a) < 1 ? ", weiter als y = x²" : "")}. <b>d = ${fmt(p.d)}</b>: ${richtung(p.d, "nach rechts", "nach links")} (in (x − d) steht ein Minus). <b>e = ${fmt(p.e)}</b>: ${richtung(p.e, "nach oben", "nach unten")}.`,
    zeilen: ["x", "y", "d", "dd"], muster: "dd",
    caption: p => p.a === 0 ? `Mit a = 0 ist y konstant (alle Δ sind 0) – keine Parabel mehr.` : `Δ ${p.a > 0 ? "wächst" : "fällt"} von Spalte zu Spalte, aber Δ der Δ ist immer gleich: 2a = ${fmt(2 * p.a)}.`
  },
  exp: {
    name: "Exponentiell", kurz: "Exp.", kl: "Klasse 10–11", stufe: "Pro Schritt mal b.",
    params: [{ k: "a", min: -4, max: 4, step: .5, def: 2 }, { k: "q", min: .5, max: 3, step: .1, def: 1.5 }], basis: { a: 1, q: 2 }, basisText: "y = 2ˣ",
    f: (x, p) => p.a * p.q ** x,
    formel: p => `y = ${P("a", p.a, true)}·${P("q", p.q)}<sup>x</sup>`,
    hinweis: p => {
      if (p.a === 0) return `<b>a = 0</b>: Nullfunktion (y = 0 für alle x) – kein Wachstum, kein Faktor.`;
      if (p.a < 0) return `<b>a = ${fmt(p.a)}</b> ist der negative Startwert bei x = 0. <b>b = ${fmt(p.q)}</b>: Pro Schritt nach rechts wird y mit ${fmt(p.q)} multipliziert (der Graph ${p.q > 1 ? "fällt immer stärker ins Negative" : p.q < 1 ? "nähert sich von unten der 0" : "bleibt konstant"}).`;
      return `<b>a = ${fmt(p.a)}</b> ist der Startwert bei x = 0. <b>b = ${fmt(p.q)}</b>: Pro Schritt nach rechts wird y mit ${fmt(p.q)} multipliziert (${p.q > 1 ? "wächst" : p.q < 1 ? "fällt" : "bleibt konstant"}).`;
    },
    zeilen: ["x", "y", "d", "f"], muster: "f",
    caption: p => p.a === 0
      ? `Mit a = 0 ist y immer 0 (Nullfunktion) – kein Wachstum, kein Faktor.`
      : p.q === 1
        ? `Bei b = 1 bleibt y konstant (Faktor 1, alle Differenzen Δ sind 0).`
        : `Der Faktor ist in jeder Spalte gleich: b = ${fmt(p.q)}. Die Differenzen Δ ändern sich dagegen.`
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
function bereich() {
  if (z.fam === "sin") {
    const Y = z.streck ? 2 : 6;
    return { xMin: -2 * Math.PI, xMax: 2 * Math.PI, yMin: -Y, yMax: Y };
  }
  if (z.fam === "exp" && z.vgl) {
    return z.streck ? { xMin: -2, xMax: 6, yMin: -1, yMax: 8 } : { xMin: -2, xMax: 6, yMin: -2, yMax: 22 };
  }
  const Y = z.streck ? 2 : 6;
  return { xMin: -6, xMax: 6, yMin: -Y, yMax: Y };
}

/* ---------- Graph ---------- */
const cv = $("graph"), ctx = cv.getContext("2d");
let S = 0, DPR = 1, B = bereich();
const px = x => (x - B.xMin) / (B.xMax - B.xMin) * S;
const py = y => (B.yMax - y) / (B.yMax - B.yMin) * S;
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
  const n = Math.max(300, S); let offen = false;
  for (let i = 0; i <= n; i++) {
    const x = B.xMin + (B.xMax - B.xMin) * i / n, y = f(x);
    if (!isFinite(y) || abs(y) > 1e4) { offen = false; continue; }
    const X = px(x), Y = py(y);
    if (!offen) { ctx.moveTo(X, Y); offen = true; } else ctx.lineTo(X, Y);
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
  const fam = FAM[z.fam], p = werte[z.fam];
  B = bereich();
  const ySpan = B.yMax - B.yMin;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.clearRect(0, 0, S, S);
  ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, S, S);
  // Karo und Achsen
  ctx.lineWidth = 1; ctx.strokeStyle = "#dbe5f5";
  if (z.fam === "sin") {
    for (let k = -4; k <= 4; k++) { const gx = Math.round(px(k * Math.PI / 2)) + .5; ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, S); ctx.stroke(); }
  } else {
    for (let x = B.xMin; x <= B.xMax; x++) { const gx = Math.round(px(x)) + .5; ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, S); ctx.stroke(); }
  }
  const gy = ySpan > 14 ? 2 : 1;
  for (let y = Math.ceil(B.yMin / gy) * gy; y <= B.yMax; y += gy) { const gyP = Math.round(py(y)) + .5; ctx.beginPath(); ctx.moveTo(0, gyP); ctx.lineTo(S, gyP); ctx.stroke(); }
  ctx.strokeStyle = "#14234f"; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(0, py(0)); ctx.lineTo(S, py(0)); ctx.moveTo(px(0), 0); ctx.lineTo(px(0), S); ctx.stroke();
  ctx.fillStyle = "#4a577a"; ctx.font = `500 ${S < 380 ? 10 : 12}px "Fira Code", monospace`;
  ctx.textBaseline = "top";
  const xLabY = Math.min(py(0) + 4, S - 14);
  if (z.fam === "sin") {
    for (const [val, txt, ausr, off] of [[-2 * Math.PI, "−2π", "left", 4], [-Math.PI, "−π", "center", 0], [Math.PI, "π", "center", 0], [2 * Math.PI, "2π", "right", -4]]) {
      ctx.textAlign = ausr; ctx.fillText(txt, px(val) + off, xLabY);
    }
  } else {
    ctx.textAlign = "center";
    const xSchr = B.xMax - B.xMin <= 8 ? 1 : 2;
    for (let x = B.xMin + 1; x < B.xMax; x++) if (x !== 0 && x % xSchr === 0) ctx.fillText(MINUS(x), px(x), xLabY);
  }
  ctx.textAlign = "right"; ctx.textBaseline = "middle";
  const schr = ySpan > 14 ? 4 : ySpan > 6 ? 2 : 1;
  for (let y = Math.ceil(B.yMin / schr) * schr; y < B.yMax; y += schr) if (y > B.yMin && y !== 0) ctx.fillText(MINUS(y), px(0) - 5, py(y));
  ctx.textBaseline = "alphabetic";
  // Vergleichskurven
  if (z.spur) pfad(x => fam.f(x, fam.basis), "rgba(74,87,122,.6)", 2, [7, 6]);
  if (z.vgl && z.fam === "exp") pfad(x => x * x, "#c8372d", 2, [2, 5]);
  // Dynamisches Steigungsdreieck (Proportional, Linear)
  if (z.fam === "prop" || z.fam === "lin") {
    const Y = B.yMax, kands = [0, 1, -1, 2, -2, 3, -3, -4, 4];
    const passt = tol => kands.find(x0 => abs(fam.f(x0, p)) <= Y + tol && abs(fam.f(x0 + 1, p)) <= Y + tol);
    let x0 = passt(-0.1);
    if (x0 === undefined) x0 = passt(1e-6);
    if (x0 !== undefined) {
      const y1 = fam.f(x0, p), y2 = fam.f(x0 + 1, p);
      const X1 = px(x0), X2 = px(x0 + 1), Y1 = py(y1), Y2 = py(y2);
      ctx.save(); ctx.fillStyle = "rgba(29,78,216,.1)"; ctx.strokeStyle = "#c8372d"; ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(X1, Y1); ctx.lineTo(X2, Y1); ctx.lineTo(X2, Y2); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
      const dxX = clamp((X1 + X2) / 2, 32, S - 32);
      let dxY = Y1 + (p.m >= 0 ? 16 : -8);
      if (dxY > S - 10) dxY = Y1 - 8;
      if (dxY < 16) dxY = Y1 + 16;
      beschriftung("Δx = 1", dxX, clamp(dxY, 16, S - 10), "#c8372d", "center");
      const rechtsPlatz = X2 + 68 <= S;
      beschriftung(`Δy = ${fmt(p.m)}`, rechtsPlatz ? X2 + 8 : X2 - 8, clamp((Y1 + Y2) / 2 + 4, 16, S - 10), "#c8372d", rechtsPlatz ? "left" : "right");
    }
  }
  // Marken je Familie
  if (z.fam === "lin") punkt(0, p.b, FARBE.b, `b = ${fmt(p.b)}`, S < 380 ? -12 : 10, S < 380 ? -12 : (p.m < 0 ? 20 : -10));
  if (z.fam === "prop") punkt(0, 0, FARBE.m, null);
  if (z.fam === "quad") {
    if (p.a !== 0) {
      ctx.save(); ctx.setLineDash([4, 5]); ctx.strokeStyle = "rgba(21,128,61,.7)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(px(p.d), 0); ctx.lineTo(px(p.d), S); ctx.stroke(); ctx.restore();
    }
    pfad(x => p.a * (x - p.d) ** 2 + p.e, "#1d4ed8", 3.5);
    if (p.a !== 0) punkt(p.d, p.e, FARBE.d, `Scheitel (${fmt(p.d)} | ${fmt(p.e)})`, p.d > 2 ? -10 : 10, p.a > 0 ? 24 : -12);
    drawEnde(); return;
  }
  if (z.fam === "exp") {
    pfad(x => fam.f(x, p), "#1d4ed8", 3.5);
    punkt(0, p.a, FARBE.b, `(0 | ${fmt(p.a)})`, 12, -14);
    if (z.vgl && abs(fam.f(4, p) - 16) < 1e-6) punkt(4, 16, "#c8372d", "(4 | 16)", -10, -10);
    drawEnde(); return;
  }
  if (z.fam === "sin") {
    ctx.save(); ctx.setLineDash([4, 5]); ctx.strokeStyle = "rgba(126,34,206,.7)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, py(p.d)); ctx.lineTo(S, py(p.d)); ctx.stroke(); ctx.restore();
    pfad(x => fam.f(x, p), "#1d4ed8", 3.5);
    const T = 2 * Math.PI / p.b;
    let s;
    if (T >= B.xMax - B.xMin - 1e-6) {
      s = B.xMin;
    } else {
      s = p.c;
      while (s + T > B.xMax + 1e-6) s -= T;
      while (s < B.xMin - 1e-6) s += T;
      if (s + T > B.xMax + 1e-6) s = -T / 2;
    }
    const yy = clamp(py(p.d) + (abs(p.d) < 0.6 ? 26 : 18), 24, S - 48);
    const bx1 = Math.max(2, px(s)), bx2 = Math.min(S - 2, px(s + T));
    ctx.save(); ctx.strokeStyle = "#c2410c"; ctx.lineWidth = 2; ctx.beginPath();
    ctx.moveTo(bx1, yy - 5); ctx.lineTo(bx1, yy + 5); ctx.moveTo(bx1, yy); ctx.lineTo(bx2, yy); ctx.moveTo(bx2, yy - 5); ctx.lineTo(bx2, yy + 5); ctx.stroke(); ctx.restore();
    beschriftung(`Periode 2π/b = ${fmt(T)}`, clamp((bx1 + bx2) / 2, 72, S - 72), yy + 18, "#c2410c", "center");
    drawEnde(); return;
  }
  pfad(x => fam.f(x, p), "#1d4ed8", 3.5);
  drawEnde();
}
function drawEnde() {
  // Legende unten links (bei exp+vgl oben links, damit Ursprung und Kurven frei bleiben)
  const fam = FAM[z.fam], oben = z.fam === "exp" && z.vgl;
  let y = oben ? 22 : S - 12;
  const schritt = oben ? 22 : -22;
  const zeile = (t, farbe, strich) => {
    ctx.save(); ctx.font = `600 ${S < 380 ? 10 : 12}px "Nunito Sans", sans-serif`;
    const w = ctx.measureText(t).width + 40;
    ctx.fillStyle = "rgba(255,255,255,.92)"; ctx.fillRect(6, y - 14, w, 20);
    ctx.strokeStyle = farbe; ctx.lineWidth = 3; ctx.setLineDash(strich || []); ctx.beginPath(); ctx.moveTo(12, y - 4); ctx.lineTo(30, y - 4); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = "#14234f"; ctx.textAlign = "left"; ctx.fillText(t, 36, y); ctx.restore(); y += schritt;
  };
  zeile("deine Funktion", "#1d4ed8");
  if (z.spur) zeile(`Ausgangsfunktion ${fam.basisText}`, "rgba(74,87,122,.8)", [6, 5]);
  if (z.vgl && z.fam === "exp") zeile("y = x²", "#c8372d", [2, 4]);
}

/* ---------- Tabelle ---------- */
const XS_STD = [-2, -1, 0, 1, 2, 3];
const XS_EXP = [0, 1, 2, 3, 4, 5];
function tabelle() {
  const fam = FAM[z.fam], p = werte[z.fam], XS = z.fam === "exp" ? XS_EXP : XS_STD, ys = XS.map(x => fam.f(x, p));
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
  prop: p => {
    const frac = p.m > 0 ? clamp(p.m / 4, 0, 1) : 0;
    const ang = -Math.PI * (0.85 - 0.7 * frac);
    const zx = (230 + Math.cos(ang) * 30).toFixed(1), zy = (82 + Math.sin(ang) * 30).toFixed(1);
    const ticks = [0, 0.25, 0.5, 0.75, 1].map(t => {
      const a = -Math.PI * (0.85 - 0.7 * t);
      return `<line x1="${(230 + Math.cos(a) * 34).toFixed(1)}" y1="${(82 + Math.sin(a) * 34).toFixed(1)}" x2="${(230 + Math.cos(a) * 40).toFixed(1)}" y2="${(82 + Math.sin(a) * 40).toFixed(1)}" stroke="#8a97b6" stroke-width="2"/>`;
    }).join("");
    const text2 = p.m > 0 ? `${fmt(p.m)} € pro kg` : "m ≤ 0 (kein Preis)";
    return sv(`<rect width="320" height="124" fill="#e8f0fb"/><rect y="92" width="320" height="32" fill="#d9c49b"/>
      ${schild(14, 16, 146, "Äpfel", text2)}
      ${[[44, 86, 8], [62, 86, 8], [80, 86, 8], [53, 76, 8], [71, 76, 8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#d63a3a"/><path d="M${x} ${y - 8} q3 -5 6 -3" stroke="#2f7d3b" stroke-width="2" fill="none"/>`).join("")}
      <rect x="176" y="82" width="108" height="10" rx="4" fill="#51607f"/><rect x="214" y="92" width="32" height="14" fill="#51607f"/>
      <path d="M188 82 a42 42 0 0 1 84 0" fill="#fff" stroke="#51607f" stroke-width="3"/>${ticks}
      <text x="197" y="77" font-family="Fira Code,monospace" font-size="9" fill="#4a577a">0</text>
      <line x1="230" y1="82" x2="${zx}" y2="${zy}" stroke="#c8372d" stroke-width="3" stroke-linecap="round"/><circle cx="230" cy="82" r="4" fill="#14234f"/>`);
  },
  lin: p => sv(`<rect width="320" height="124" fill="#e8f0fb"/><rect y="96" width="320" height="28" fill="#4b5470"/><path d="M0 110 H320" stroke="#e8c84a" stroke-width="3" stroke-dasharray="14 12"/>
    <rect x="34" y="62" width="120" height="28" rx="10" fill="#ffcf33"/><path d="M58 62 l14 -20 h46 l14 20z" fill="#ffd95e" stroke="#e0b21c" stroke-width="2"/><rect x="82" y="30" width="38" height="12" rx="3" fill="#14234f"/><text x="101" y="40" text-anchor="middle" font-family="Nunito Sans,sans-serif" font-weight="800" font-size="10" fill="#ffe566">TAXI</text>
    <circle cx="66" cy="92" r="11" fill="#222"/><circle cx="124" cy="92" r="11" fill="#222"/><circle cx="66" cy="92" r="4" fill="#aaa"/><circle cx="124" cy="92" r="4" fill="#aaa"/>
    <rect x="178" y="22" width="126" height="58" rx="8" fill="#14234f"/><text x="241" y="42" text-anchor="middle" font-family="Fira Code,monospace" font-size="12" fill="#6ee7a0">Grundpreis ${fmt(p.b)} €</text><text x="241" y="60" text-anchor="middle" font-family="Fira Code,monospace" font-size="12" fill="#6ee7a0">+ ${fmt(p.m)} € je km</text><text x="241" y="75" text-anchor="middle" font-family="Fira Code,monospace" font-size="10" fill="#9bb0e8">Taxameter</text>`),
  quad: p => {
    if (p.a === 0) {
      return sv(`<rect width="320" height="124" fill="#e8f0fb"/><rect y="96" width="320" height="28" fill="#d9e2f0"/>
        <line x1="20" y1="68" x2="188" y2="68" stroke="#1d4ed8" stroke-width="4" stroke-linecap="round"/>
        ${schild(204, 20, 104, "Gerade", null)}<text x="312" y="62" text-anchor="end" font-family="Nunito Sans,sans-serif" font-size="11" fill="#14234f">a = 0: Gerade, kein Scheitel</text>`);
    }
    if (p.a > 0) {
      const seile = [62, 84, 106, 128, 150].map(x => {
        const t = (x - 106) / 68, y = 74 - 44 * t * t;
        return `<line x1="${x}" y1="${y.toFixed(1)}" x2="${x}" y2="88" stroke="#6b7792" stroke-width="1.5"/>`;
      }).join("");
      return sv(`<rect width="320" height="124" fill="#e8f0fb"/><rect y="98" width="320" height="26" fill="#8fc0ee"/>
        <rect x="33" y="26" width="10" height="74" rx="2" fill="#51607f"/><rect x="169" y="26" width="10" height="74" rx="2" fill="#51607f"/>
        <line x1="12" y1="88" x2="196" y2="88" stroke="#51607f" stroke-width="4" stroke-linecap="round"/>
        ${seile}<path d="M38 30 Q106 118 174 30" fill="none" stroke="#1d4ed8" stroke-width="4" stroke-linecap="round"/>
        <circle cx="106" cy="74" r="4.5" fill="#15803d" stroke="#fff" stroke-width="2"/>
        ${schild(204, 20, 104, "Hängebrücke", null)}<text x="312" y="62" text-anchor="end" font-family="Nunito Sans,sans-serif" font-size="11" fill="#14234f">Scheitel: tiefster Punkt</text>`);
    }
    return sv(`<rect width="320" height="124" fill="#e8f0fb"/><rect x="190" y="96" width="130" height="28" fill="#8fc0ee"/><rect y="104" width="60" height="20" fill="#9aa5bd"/><rect x="14" y="90" width="26" height="14" rx="3" fill="#6b7792"/>
      <path d="M32 92 Q106 -22 188 96" fill="none" stroke="#3f8fe0" stroke-width="5" stroke-linecap="round"/>
      ${[[60, 50], [86, 34], [110, 30], [140, 44], [164, 66]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#7fb8f0"/>`).join("")}
      <circle cx="108" cy="36" r="4.5" fill="#15803d" stroke="#fff" stroke-width="2"/>
      ${schild(204, 20, 104, "Wasserstrahl", null)}<text x="312" y="62" text-anchor="end" font-family="Nunito Sans,sans-serif" font-size="11" fill="#14234f">Scheitel: höchster Punkt</text>`);
  },
  exp: p => {
    const anz = p.a <= 0 ? [0, 0, 0] : p.q > 1 ? (p.q >= 2.3 ? [1, 3, 9] : [1, 2, 4]) : p.q === 1 ? [3, 3, 3] : (p.q <= 0.6 ? [8, 4, 2] : [9, 6, 4]);
    const dish = (cx, n) => `<circle cx="${cx}" cy="66" r="30" fill="#f2f7ff" stroke="#51607f" stroke-width="3"/>` + Array.from({ length: n }, (_, i) => {
      if (n === 1) return `<circle cx="${cx}" cy="66" r="4.5" fill="#3da35d"/>`;
      const a = i * 2.4, r = Math.sqrt((i + .5) / n) * 20;
      return `<circle cx="${(cx + Math.cos(a) * r).toFixed(1)}" cy="${(66 + Math.sin(a) * r).toFixed(1)}" r="4" fill="#3da35d"/>`;
    }).join("");
    return sv(`<rect width="320" height="124" fill="#e8f0fb"/>${schild(12, 14, 100, "Bakterien", null)}${dish(52, anz[0])}${dish(160, anz[1])}${dish(268, anz[2])}
    <path d="M86 66 h42" stroke="#14234f" stroke-width="3"/><path d="M122 60 l8 6 -8 6" fill="none" stroke="#14234f" stroke-width="3"/><path d="M194 66 h42" stroke="#14234f" stroke-width="3"/><path d="M230 60 l8 6 -8 6" fill="none" stroke="#14234f" stroke-width="3"/>
    <text x="108" y="56" text-anchor="middle" font-family="Fira Code,monospace" font-size="12" fill="#c2410c">×${fmt(p.q)}</text><text x="215" y="56" text-anchor="middle" font-family="Fira Code,monospace" font-size="12" fill="#c2410c">×${fmt(p.q)}</text>
    <text x="52" y="104" text-anchor="middle" font-size="11" font-family="Nunito Sans,sans-serif" fill="#14234f">Start</text><text x="160" y="104" text-anchor="middle" font-size="11" font-family="Nunito Sans,sans-serif" fill="#14234f">1 Stunde</text><text x="268" y="104" text-anchor="middle" font-size="11" font-family="Nunito Sans,sans-serif" fill="#14234f">2 Stunden</text>`);
  },
  sin: p => {
    const radR = 36, cx = 104, cy = 64;
    const speichen = [0, 1, 2, 3, 4, 5].map(i => {
      const a = i * Math.PI / 3 - p.c;
      const gx = (cx + Math.cos(a) * radR).toFixed(1), gy = (cy + Math.sin(a) * radR).toFixed(1);
      return `<line x1="${cx}" y1="${cy}" x2="${gx}" y2="${gy}" stroke="#8a97b6" stroke-width="2"/><circle cx="${gx}" cy="${gy}" r="${i === 4 ? 7 : 5}" fill="${i === 4 ? "#ffcf33" : "#d9577a"}" stroke="#14234f" stroke-width="1.5"/>`;
    }).join("");
    const amp = 5 + (p.a / 4) * 18;
    const pts = Array.from({ length: 61 }, (_, i) => {
      const t = i / 60, wx = 190 + t * 116, wy = 68 - amp * Math.sin(t * 2 * Math.PI * p.b - p.c);
      return `${wx.toFixed(1)},${wy.toFixed(1)}`;
    }).join(" ");
    const wy0 = (68 - amp * Math.sin(-p.c)).toFixed(1);
    return sv(`<rect width="320" height="124" fill="#e8f0fb"/><rect y="106" width="320" height="18" fill="#b8c7a1"/><path d="M104 64 L80 106 M104 64 L128 106" stroke="#51607f" stroke-width="5" stroke-linecap="round"/>
      <circle cx="${cx}" cy="${cy}" r="${radR}" fill="none" stroke="#51607f" stroke-width="4"/>${speichen}
      ${schild(194, 12, 110, "Riesenrad", null)}<polyline points="${pts}" fill="none" stroke="#1d4ed8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="190" cy="${wy0}" r="4" fill="#ffcf33" stroke="#14234f" stroke-width="1.5"/>
      <text x="249" y="102" text-anchor="middle" font-family="Nunito Sans,sans-serif" font-size="11" fill="#14234f">Höhe einer Gondel</text>`);
  }
};
const SATZ = {
  prop: p => p.m > 0 ? `Äpfel kosten ${fmt(p.m)} € pro kg: 3 kg kosten ${fmt(3 * p.m)} €, 6 kg kosten ${fmt(6 * p.m)} €. Doppelt so viel Ware, doppelt so viel Preis.` : `Negative oder gar keine Preise gibt es im Laden nicht. Hier rechnet nur die Mathematik.`,
  lin: p => p.m >= 0 && p.b >= 0 ? `Das Taxi kostet ${fmt(p.b)} € Grundpreis plus ${fmt(p.m)} € je km: 4 km kosten ${fmt(4 * p.m + p.b)} €.` : `Ein Taxi mit negativem Preis oder Grundpreis gibt es nicht. Probiere positive Werte.`,
  quad: p => p.a === 0 ? `Mit a = 0 entsteht eine waagerechte Gerade bei y = ${fmt(p.e)} – keine Parabel, kein Scheitel.` : `Scheitel bei (${fmt(p.d)} | ${fmt(p.e)}): ${p.a < 0 ? "wie ein Wasserstrahl oder Ballwurf, nach unten geöffnet." : "wie eine Schale oder Hängebrücke, nach oben geöffnet."}`,
  exp: p => p.a === 0 ? `Startwert 0: Ohne Bakterien am Anfang bleibt die Schale leer (y = 0, kein Wachstum).` : p.a < 0 ? `Negative Bakterienzahlen gibt es in der Natur nicht. Probiere positive Startwerte a > 0.` : `Start ${fmt(p.a)}, jede Stunde mal ${fmt(p.q)}: nach 1 h ${fmt(p.a * p.q)}, nach 2 h ${fmt(p.a * p.q ** 2)}, nach 3 h ${fmt(p.a * p.q ** 3)}.`,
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
  $("familien").innerHTML = ORDER.map(k => `<button type="button" data-fam="${k}" aria-pressed="${k === z.fam}" aria-label="${FAM[k].name}, ${FAM[k].kl}"><span class="lang">${FAM[k].name}</span><span class="kurz">${FAM[k].kurz}</span><small>${FAM[k].kl.replace("Klasse ", "Kl. ")}</small></button>`).join("");
}
function baueRegler() {
  const fam = FAM[z.fam];
  $("regler").innerHTML = fam.params.map(pa => {
    const lab = pa.k === "q" ? "b" : pa.k, col = FARBE[pa.cls || pa.k];
    return `<div class="reihe" style="--c:${col}"><label for="r-${pa.k}" style="color:${col}">${lab}</label><input type="range" id="r-${pa.k}" data-k="${pa.k}" min="${pa.min}" max="${pa.max}" step="${pa.step}" value="${werte[z.fam][pa.k]}" aria-label="Parameter ${lab}" aria-valuetext="${lab} = ${fmt(werte[z.fam][pa.k])}"><output for="r-${pa.k}" id="o-${pa.k}"></output></div>`;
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
  fam.params.forEach(pa => {
    const lab = pa.k === "q" ? "b" : pa.k, txt = fmt(p[pa.k]);
    const o = $("o-" + pa.k); if (o) o.textContent = txt;
    const r = $("r-" + pa.k); if (r) r.setAttribute("aria-valuetext", `${lab} = ${txt}`);
  });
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
let hervorTimer = 0;
function zeige(fam, params, opt = {}, fokus = false) {
  Object.assign(werte[fam], params);
  z.spur = true; z.streck = !!opt.streck; z.vgl = !!opt.vgl;
  z.fam = fam; baueRegler(); baueOptionen(); aktualisiere();
  document.querySelector(".held").scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
  if (fokus) {
    const h = $("hinweis");
    h.classList.remove("aktiv"); void h.offsetWidth; h.classList.add("aktiv");
    clearTimeout(hervorTimer); hervorTimer = setTimeout(() => h.classList.remove("aktiv"), 1500);
    h.focus({ preventScroll: true });
  }
}
$("schritte").innerHTML = WEG.map(([k, kl, titel, text], i) => `<li><span class="kl">${kl}</span><b>${titel}</b><p>${text}</p><button type="button" class="knopf" data-w="${i}">Zeigen</button></li>`).join("");
$("schritte").addEventListener("click", e => { const b = e.target.closest("[data-w]"); if (b) { const [k, , , , pa] = WEG[+b.dataset.w]; zeige(k, pa); } });
$("karten").innerHTML = KARTEN.map(([q, a], i) => `<div class="karte"><q>${q}</q><p class="loes" id="l${i}" hidden>${a}</p><div class="karte-akt"><button type="button" class="knopf sek" data-a="${i}" aria-expanded="false" aria-controls="l${i}">Aufdecken</button><button type="button" class="knopf" data-k="${i}">Im Modell prüfen</button></div></div>`).join("");
$("karten").addEventListener("click", e => {
  const auf = e.target.closest("[data-a]");
  if (auf) {
    const i = +auf.dataset.a, l = $("l" + i), offen = l.hidden;
    l.hidden = !offen;
    auf.setAttribute("aria-expanded", String(offen));
    auf.textContent = offen ? "Zudecken" : "Aufdecken";
    return;
  }
  const b = e.target.closest("[data-k]");
  if (!b) return;
  const i = +b.dataset.k;
  $("l" + i).hidden = false;
  const aufB = b.parentElement.querySelector(`[data-a="${i}"]`);
  if (aufB) { aufB.setAttribute("aria-expanded", "true"); aufB.textContent = "Zudecken"; }
  const [, , [fam, pa, opt]] = KARTEN[i];
  zeige(fam, pa, opt, true);
});

/* ---------- Start ---------- */
baueFamilien(); baueRegler(); baueOptionen(); aktualisiere();
new ResizeObserver(groesse).observe(cv.parentElement);
document.fonts?.ready.then(() => { zeichne(); });
groesse();
}
