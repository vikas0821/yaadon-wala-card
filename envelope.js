// The lifafa: draws one moment of the opening animation, and saves it as a GIF.
const OPEN_SECONDS = 3;

const ease = (x) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);
const phase = (t, from, to) => ease(Math.min(1, Math.max(0, (t - from) / (to - from))));
const mix = (a, b, k) => a + (b - a) * k;

// back = inside, front = pocket, flap = outer flap, line = edges, deco = pattern and border
const PAPERS = [
  { back: "#c99355", front: "#f0c78c", flap: "#e8b978", line: "#a9743f", deco: "#b3261e" },
  { back: "#a4243b", front: "#d8455a", flap: "#c93a50", line: "#7c1a2c", deco: "#ffd166" },
  { back: "#1f6f6b", front: "#3aa6a0", flap: "#2f948f", line: "#14524f", deco: "#fff3b0" },
  { back: "#d98cab", front: "#ffc2d4", flap: "#f7adc5", line: "#b45d80", deco: "#8a1c4a" },
  { back: "#5b4a9e", front: "#8d7bd1", flap: "#7c69c2", line: "#43357a", deco: "#ffe066" },
  { back: "#d9a404", front: "#ffd449", flap: "#f7c52b", line: "#a87c00", deco: "#7a2e0e" },
  { back: "#3f7d3f", front: "#8cc084", flap: "#7ab372", line: "#2f5f2f", deco: "#ffffff" },
  { back: "#2b4570", front: "#5c7fb8", flap: "#4d6fa8", line: "#1c2f4f", deco: "#ffc857" },
  { back: "#d35f2a", front: "#ff9b66", flap: "#f78a50", line: "#a14318", deco: "#fff1d6" },
  { back: "#b9c6d3", front: "#eef3f8", flap: "#dfe7ef", line: "#8496a8", deco: "#d7263d" },
];
const PATTERNS = ["plain", "dots", "stripes", "checks", "flowers", "stars", "hearts"];
const BORDERS = ["airmail", "beads", "zigzag", "lace", "lines", "flags"];
const SEALS = ["round", "heart", "star", "flower"];
const SEAL_COLOURS = ["#b3261e", "#7b2cbf", "#1d5fa8", "#1b7a4b", "#c9184a"];

let envelopeStyle;

function makeEnvelope(rand) {
  return {
    paper: pick(rand, PAPERS),
    pattern: pick(rand, PATTERNS),
    border: pick(rand, BORDERS),
    seal: pick(rand, SEALS),
    sealColour: pick(rand, SEAL_COLOURS),
    gap: between(rand, 70, 120),
  };
}

// Small shapes, drawn on any canvas.
function motif(g, kind, x, y, r, color) {
  g.fillStyle = color;
  g.beginPath();
  if (kind === "dots" || kind === "round") {
    g.arc(x, y, r, 0, Math.PI * 2);
  } else if (kind === "stars" || kind === "star") {
    for (let i = 0; i < 10; i++) {
      const angle = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const radius = i % 2 ? r * 0.45 : r;
      g.lineTo(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius);
    }
  } else if (kind === "hearts" || kind === "heart") {
    g.moveTo(x, y + r);
    g.bezierCurveTo(x - r * 1.8, y - r * 0.2, x - r * 0.8, y - r * 1.4, x, y - r * 0.4);
    g.bezierCurveTo(x + r * 0.8, y - r * 1.4, x + r * 1.8, y - r * 0.2, x, y + r);
  } else {
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const px = x + Math.cos(angle) * r * 0.65, py = y + Math.sin(angle) * r * 0.65;
      g.moveTo(px + r * 0.45, py);
      g.arc(px, py, r * 0.45, 0, Math.PI * 2);
    }
    g.moveTo(x + r * 0.6, y);
    g.arc(x, y, r * 0.6, 0, Math.PI * 2);
  }
  g.fill();
}

// Paints the chosen pattern inside whatever shape was last drawn.
function paintPattern(g) {
  const { pattern, paper, gap } = envelopeStyle;
  if (pattern === "plain") return;
  g.save();
  g.clip();
  g.globalAlpha = 0.28;
  g.fillStyle = paper.deco;
  if (pattern === "stripes" || pattern === "checks") {
    for (let x = 80; x < 1000; x += gap) g.fillRect(x, 0, gap * 0.3, 1350);
    if (pattern === "checks") for (let y = 100; y < 1350; y += gap) g.fillRect(0, y, 1080, gap * 0.3);
  } else {
    for (let row = 0, y = 100; y < 1300; row++, y += gap) {
      for (let x = 100 + (row % 2) * (gap / 2); x < 1000; x += gap) motif(g, pattern, x, y, gap * 0.16, paper.deco);
    }
  }
  g.restore();
}

function drawBorder(g, x, bottom, w) {
  const { border, paper } = envelopeStyle;
  g.fillStyle = paper.deco;
  g.strokeStyle = paper.deco;
  g.lineWidth = 6;
  if (border === "lines") {
    g.fillRect(x + 12, bottom - 32, w - 24, 7);
    g.fillRect(x + 12, bottom - 16, w - 24, 4);
  } else if (border === "zigzag") {
    g.beginPath();
    for (let i = 0; i <= 30; i++) g.lineTo(x + 10 + i * 30, bottom - (i % 2 ? 36 : 10));
    g.stroke();
  } else {
    for (let i = 0; i < 20; i++) {
      const left = x + 6 + i * 45.5;
      if (border === "airmail") {
        g.fillStyle = i % 2 ? "#d7263d" : "#1d5fa8";
        g.fillRect(left, bottom - 34, 30, 28);
      } else if (border === "beads") {
        motif(g, "dots", left + 22, bottom - 22, i % 2 ? 9 : 15, paper.deco);
      } else if (border === "lace") {
        g.beginPath();
        g.arc(left + 22, bottom, 24, Math.PI, 0);
        g.fill();
      } else {
        g.beginPath();
        g.moveTo(left + 4, bottom - 38);
        g.lineTo(left + 40, bottom - 38);
        g.lineTo(left + 22, bottom - 4);
        g.fill();
      }
    }
  }
}

function shape(g, color, points) {
  g.fillStyle = color;
  g.strokeStyle = envelopeStyle.paper.line;
  g.lineWidth = 4;
  g.beginPath();
  for (const [x, y] of points) g.lineTo(x, y);
  g.closePath();
  g.fill();
  g.stroke();
}

// t = 0 is the closed envelope, t = OPEN_SECONDS is the card filling the picture.
function drawScene(g, card, t, to, hint, lang) {
  const addressee = `${UI[lang].envelopeTo}: ${to}`;
  const x = 80, y = 580, w = 920, h = 600, cx = x + w / 2;
  g.fillStyle = "#fbf3e0";
  g.fillRect(0, 0, 1080, 1350);
  g.fillStyle = "#9bb8d355";
  for (let line = 90; line < 1350; line += 72) g.fillRect(0, line, 1080, 3);

  const open = phase(t, 0.3, 1.1);      // flap lifts
  const rise = phase(t, 1.1, 2.1);      // card slides out
  const grow = phase(t, 2.2, OPEN_SECONDS); // card comes to the front

  // Flap tip moves from below the top edge (closed) to above it (open).
  const flapTip = y + mix(h * 0.6, -h * 0.5, open);
  const { paper, seal, sealColour } = envelopeStyle;
  const flap = () => {
    shape(g, paper.flap, [[x, y], [x + w, y], [cx, flapTip]]);
    if (open < 0.5) paintPattern(g); // the inside of the flap stays plain
  };

  shape(g, paper.back, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
  if (open >= 0.5) flap();

  const cardW = 1080 * 0.42, cardH = 1350 * 0.42;
  const inside = { x: cx - cardW / 2, y: mix(y + 20, 40, rise) };
  const drawCard = () => g.drawImage(card, mix(inside.x, 0, grow), mix(inside.y, 0, grow),
    mix(cardW, 1080, grow), mix(cardH, 1350, grow));
  if (grow === 0) drawCard();

  // Front pocket of the envelope.
  shape(g, paper.front, [[x, y], [cx, y + h * 0.55], [x + w, y], [x + w, y + h], [x, y + h]]);
  paintPattern(g);
  drawBorder(g, x, y + h, w);
  if (open < 0.5) flap();

  // Wax seal, only while the envelope is closed.
  if (open === 0) {
    motif(g, seal, cx, y + h * 0.6, seal === "round" ? 62 : 80, sealColour);
    g.fillStyle = "#fff3d6";
    g.textAlign = "center";
    g.font = "400 44px Lobster, cursive";
    g.fillText("2027", cx, y + h * 0.6 + 15);
  }

  g.textAlign = "center";
  let size = 68;
  do g.font = `700 ${size--}px Kalam, sans-serif`;
  while (g.measureText(addressee).width > w - 100 && size > 20);
  // A paper label keeps the name readable on any pattern.
  const label = g.measureText(addressee).width + 60;
  g.fillStyle = "#fffdf7";
  g.fillRect(cx - label / 2, y + h - 144, label, 90);
  g.fillStyle = "#3b2a1a";
  g.fillText(addressee, cx, y + h - 78);

  if (t === 0 && hint) {
    g.fillStyle = "#b3261e";
    g.font = "400 76px Lobster, cursive";
    g.fillText(UI[uiLang].gotCard, cx, 300);
    g.font = "700 48px Kalam, sans-serif";
    g.fillText(UI[uiLang].tap, cx, 390);
  }
  if (grow > 0) drawCard();
}

async function makeGif(card, to, lang) {
  const { GIFEncoder, quantize, applyPalette } =
    await import("https://unpkg.com/gifenc@1.0.3/dist/gifenc.esm.js");
  const width = 432, height = 540, fps = 12;
  const frame = document.createElement("canvas");
  frame.width = width;
  frame.height = height;
  const g = frame.getContext("2d", { willReadFrequently: true });
  g.scale(width / 1080, height / 1350);
  const gif = GIFEncoder();
  const count = OPEN_SECONDS * fps;
  for (let i = 0; i <= count; i++) {
    drawScene(g, card, i / fps, to, false, lang);
    const { data } = g.getImageData(0, 0, width, height);
    const palette = quantize(data, 256);
    // Hold the closed envelope briefly and the finished card longer.
    const delay = i === 0 ? 900 : i === count ? 3500 : 1000 / fps;
    gif.writeFrame(applyPalette(data, palette), width, height, { palette, delay, repeat: 0 });
    if (i % 6 === 0) await new Promise((resolve) => setTimeout(resolve)); // keep the page responsive
  }
  gif.finish();
  return new Blob([gif.bytes()], { type: "image/gif" });
}
