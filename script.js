const PALETTES = [
  { bg: "#fff4d6", ink: "#5a1e12", a: "#d7263d", b: "#f49d37", c: "#1b998b" },
  { bg: "#14213d", ink: "#fdf6e3", a: "#fca311", b: "#ff6b6b", c: "#7bdff2" },
  { bg: "#ffe5ec", ink: "#4a1942", a: "#c9184a", b: "#ff8fab", c: "#7b2cbf" },
  { bg: "#e9f5db", ink: "#1b4332", a: "#d00000", b: "#ffba08", c: "#2d6a4f" },
  { bg: "#3d0a3f", ink: "#fff0d9", a: "#ffd60a", b: "#ff5d8f", c: "#80ffdb" },
  { bg: "#dff3ff", ink: "#0b2545", a: "#e85d04", b: "#3a86ff", c: "#8338ec" },
  { bg: "#8b1e1e", ink: "#fff3d6", a: "#ffc43d", b: "#ff9f68", c: "#b8f2a6" },
  { bg: "#0d3b3e", ink: "#f4f1de", a: "#f2cc8f", b: "#e07a5f", c: "#81b29a" },
  { bg: "#fdfcdc", ink: "#00303f", a: "#f07167", b: "#fed9b7", c: "#00afb9" },
  { bg: "#22223b", ink: "#f2e9e4", a: "#f4a261", b: "#e76f51", c: "#a8dadc" },
  { bg: "#f3e9ff", ink: "#240046", a: "#7b2cbf", b: "#ff9e00", c: "#2a9d8f" },
  { bg: "#fff0e1", ink: "#3d2314", a: "#bc3908", b: "#f6aa1c", c: "#386641" },
];

const HEADING_FONTS = ["Lobster", "Pacifico", "Dancing Script"];
const FRAMES = [null, [], [28, 18], [4, 16]];

const W = 1080, H = 1350;
const $ = (id) => document.getElementById(id);
const view = $("card"); // what the visitor sees
const viewCtx = view.getContext("2d");
const canvas = document.createElement("canvas"); // the finished card
canvas.width = W;
canvas.height = H;
const ctx = canvas.getContext("2d");
let variant = 0;
let current = null;

// Same text always gives the same numbers, so a name keeps its own card.
function makeRandom(text) {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = (rand, list) => list[Math.floor(rand() * list.length)];
const between = (rand, min, max) => min + rand() * (max - min);

function circle(x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function flower(x, y, r, petal, centre, petals) {
  for (let i = 0; i < petals; i++) {
    const angle = (i / petals) * Math.PI * 2;
    circle(x + Math.cos(angle) * r, y + Math.sin(angle) * r, r * 0.62, petal);
  }
  circle(x, y, r * 0.7, centre);
}

function star(x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const radius = i % 2 ? r * 0.45 : r;
    ctx.lineTo(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius);
  }
  ctx.fill();
}

function firework(x, y, r, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(angle) * r * 0.45, y + Math.sin(angle) * r * 0.45);
    ctx.lineTo(x + Math.cos(angle) * r, y + Math.sin(angle) * r);
    ctx.stroke();
    circle(x + Math.cos(angle) * r * 1.18, y + Math.sin(angle) * r * 1.18, 5, color);
  }
}

// Decorations. Each draws around the edges and leaves the middle for text.
const THEMES = [
  function phool(rand, p) {
    for (const [x, y] of [[0, 0], [W, 0], [0, H], [W, H]]) {
      flower(x, y, between(rand, 90, 130), p.a, p.b, 9);
      for (let i = 0; i < 4; i++) {
        flower(Math.abs(x - between(rand, 40, 250)), Math.abs(y - between(rand, 20, 150)),
          between(rand, 18, 34), pick(rand, [p.b, p.c]), p.a, 6);
      }
    }
  },
  function patakhe(rand, p) {
    const colors = [p.a, p.b, p.c];
    for (const [x, y] of [[190, 180], [890, 150], [930, 1180], [150, 1200]]) {
      firework(x + between(rand, -40, 40), y + between(rand, -40, 40),
        between(rand, 75, 125), pick(rand, colors));
    }
    for (let i = 0; i < 60; i++) {
      circle(rand() < 0.5 ? between(rand, 20, 110) : between(rand, 970, 1060),
        between(rand, 20, H - 20), between(rand, 3, 9), pick(rand, colors));
    }
  },
  function toran(rand, p) {
    for (let x = 30; x < W; x += 85) {
      const length = between(rand, 2, 4);
      for (let i = 0; i < length; i++) flower(x, 25 + i * 42, 15, i % 2 ? p.b : p.a, p.c, 7);
    }
    for (let x = 0; x <= W; x += 120) {
      flower(x, H - 40, between(rand, 34, 48), pick(rand, [p.a, p.b, p.c]), p.ink, 8);
    }
  },
  function sitare(rand, p) {
    for (let i = 0; i < 70; i++) {
      const side = rand() < 0.5;
      const x = side ? between(rand, 20, W - 20) : pick(rand, [between(rand, 20, 120), between(rand, 960, 1060)]);
      const y = side ? pick(rand, [between(rand, 20, 230), between(rand, 1190, 1330)]) : between(rand, 20, H - 20);
      star(x, y, between(rand, 8, 30), pick(rand, [p.a, p.b, p.c]));
    }
  },
  function lifafa(rand, p) {
    // airmail border
    const size = 60;
    for (let i = 0; i * size < W; i++) {
      ctx.fillStyle = i % 2 ? p.a : p.c;
      ctx.fillRect(i * size, 0, size * 0.65, 38);
      ctx.fillRect(i * size, H - 38, size * 0.65, 38);
    }
    for (let i = 0; i * size < H; i++) {
      ctx.fillStyle = i % 2 ? p.c : p.a;
      ctx.fillRect(0, i * size, 38, size * 0.65);
      ctx.fillRect(W - 38, i * size, 38, size * 0.65);
    }
    // postage stamp and postmark
    ctx.fillStyle = p.b;
    ctx.fillRect(830, 80, 165, 190);
    for (let y = 90; y < 270; y += 26) {
      circle(830, y, 9, p.bg);
      circle(995, y, 9, p.bg);
    }
    flower(912, 160, 30, p.a, p.bg, 8);
    ctx.fillStyle = p.bg;
    ctx.textAlign = "center";
    ctx.font = "700 34px Kalam, sans-serif";
    ctx.fillText("2027", 912, 250);
    ctx.strokeStyle = p.ink;
    ctx.lineWidth = 4;
    for (const r of [62, 76]) {
      ctx.beginPath();
      ctx.arc(160, 165, r, between(rand, 0, 1), Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = p.ink;
    ctx.font = "700 30px Kalam, sans-serif";
    ctx.fillText("1 JAN", 160, 176);
  },
];

function balloon(x, y, r, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y + r);
  ctx.quadraticCurveTo(x - 30, y + r * 2, x + 10, y + r * 2.8);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.82, r, 0, 0, Math.PI * 2);
  ctx.fill();
}

function heart(x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y + r);
  ctx.bezierCurveTo(x - r * 1.8, y - r * 0.2, x - r * 0.8, y - r * 1.4, x, y - r * 0.4);
  ctx.bezierCurveTo(x + r * 0.8, y - r * 1.4, x + r * 1.8, y - r * 0.2, x, y + r);
  ctx.fill();
}

function polygon(points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fill();
}

// A point in the outer margin, away from the text.
function edgePoint(rand) {
  if (rand() < 0.5) return [between(rand, 30, W - 30), pick(rand, [between(rand, 30, 250), between(rand, 1190, 1320)])];
  return [pick(rand, [between(rand, 25, 100), between(rand, 980, 1055)]), between(rand, 30, H - 30)];
}

THEMES.push(
  function gubbare(rand, p) {
    for (const x of [100, 210, 870, 980]) {
      balloon(x + between(rand, -30, 30), between(rand, 110, 200), between(rand, 55, 75), pick(rand, [p.a, p.b, p.c]));
    }
    for (let i = 0; i < 40; i++) circle(between(rand, 40, W - 40), between(rand, 1200, 1320), between(rand, 4, 14), pick(rand, [p.a, p.b, p.c]));
  },
  function rangoli(rand, p) {
    const colors = [p.a, p.b, p.c];
    const petals = 10 + Math.floor(rand() * 8);
    for (const y of [0, H]) {
      [[150, 24], [105, 20], [60, 16]].forEach(([radius, size], ring) => {
        for (let i = 0; i <= petals; i++) {
          const angle = (i / petals) * Math.PI;
          flower(W / 2 + Math.cos(angle) * radius * 1.6, y + (y ? -1 : 1) * Math.sin(angle) * radius,
            size, colors[ring], colors[(ring + 1) % 3], 6);
        }
      });
    }
  },
  function patang(rand, p) {
    for (const [x, y] of [[150, 170], [920, 190], [120, 1150], [950, 1170]]) {
      const s = between(rand, 60, 95), color = pick(rand, [p.a, p.b, p.c]);
      polygon([[x, y - s], [x + s * 0.75, y], [x, y + s], [x - s * 0.75, y]], color);
      ctx.strokeStyle = p.ink;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, y - s);
      ctx.lineTo(x, y + s);
      ctx.moveTo(x - s * 0.75, y);
      ctx.lineTo(x + s * 0.75, y);
      ctx.moveTo(x, y + s);
      ctx.bezierCurveTo(x + 50, y + s + 30, x - 50, y + s + 60, x + 20, y + s + 100);
      ctx.stroke();
    }
  },
  function confetti(rand, p) {
    for (let i = 0; i < 170; i++) {
      const [x, y] = edgePoint(rand);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rand() * Math.PI);
      ctx.fillStyle = pick(rand, [p.a, p.b, p.c]);
      ctx.fillRect(-12, -5, between(rand, 14, 30), 10);
      ctx.restore();
    }
  },
  function jhandiyan(rand, p) {
    const colors = [p.a, p.b, p.c];
    for (const [top, sag] of [[30, 90], [H - 170, 80]]) {
      for (let i = 0; i < 13; i++) {
        const x = i * 84 + 36, y = top + Math.sin((i / 12) * Math.PI) * sag;
        polygon([[x - 36, y], [x + 36, y], [x, y + between(rand, 60, 80)]], colors[i % 3]);
      }
    }
  },
  function diye(rand, p) {
    for (let x = 90; x < W; x += 150) {
      const y = 1250;
      circle(x, y - 34, 40, p.b + "44");
      polygon([[x - 14, y - 6], [x, y - between(rand, 52, 70)], [x + 14, y - 6]], p.b);
      ctx.fillStyle = p.a;
      ctx.beginPath();
      ctx.ellipse(x, y, 55, 34, 0, 0, Math.PI);
      ctx.fill();
    }
    for (let i = 0; i < 45; i++) star(between(rand, 30, W - 30), between(rand, 30, 250), between(rand, 6, 18), pick(rand, [p.a, p.c]));
  },
  function shehar(rand, p) {
    for (let x = 0; x < W; ) {
      const width = between(rand, 70, 130), height = between(rand, 60, 160);
      ctx.fillStyle = p.c;
      ctx.fillRect(x, H - height, width - 8, height);
      for (let wx = x + 14; wx < x + width - 30; wx += 30) {
        for (let wy = H - height + 16; wy < H - 20; wy += 34) {
          ctx.fillStyle = rand() < 0.6 ? p.b : p.bg;
          ctx.fillRect(wx, wy, 14, 18);
        }
      }
      x += width;
    }
    for (const x of [220, 860]) firework(x, between(rand, 150, 200), between(rand, 80, 120), p.a);
  },
  function dil(rand, p) {
    for (let i = 0; i < 55; i++) {
      const [x, y] = edgePoint(rand);
      heart(x, y, between(rand, 12, 36), pick(rand, [p.a, p.b, p.c]));
    }
  },
  function copy(rand, p) {
    ctx.fillStyle = p.c + "33";
    for (let y = 110; y < H; y += 74) ctx.fillRect(0, y, W, 3);
    ctx.fillStyle = p.a;
    ctx.fillRect(84, 0, 4, H);
    for (const y of [140, 675, 1210]) circle(42, y, 17, p.ink);
    for (let i = 0; i < 3; i++) star(between(rand, 780, 990), between(rand, 80, 220), between(rand, 30, 60), pick(rand, [p.a, p.b]));
    flower(190, 1225, 46, p.a, p.b, 8);
  },
  function bulbule(rand, p) {
    for (let i = 0; i < 45; i++) {
      const [x, y] = edgePoint(rand);
      const r = between(rand, 18, 80), color = pick(rand, [p.a, p.b, p.c]);
      circle(x, y, r, color + "55");
      circle(x, y, r * 0.35, color);
    }
  },
);

// Shrinks the font until the text fits on one line.
function fitText(text, y, size, color, font, weight = 700, maxWidth = 880) {
  do {
    ctx.font = `${weight} ${size}px ${font}`;
    size -= 2;
  } while (ctx.measureText(text).width > maxWidth && size > 16);
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.fillText(text, W / 2, y);
}

function draw({ to, from, kind, lang }) {
  const seed = `${to.toLowerCase()}|${kind}`;
  const rand = makeRandom(seed);
  const text = TEXT[lang];
  // Start from a point chosen by the name, then step once per "Another design".
  const step = (list) => list[(Math.floor(rand() * list.length) + variant) % list.length];
  const theme = step([...(KIND_THEMES[kind] || []), ...THEMES, ...MORE_THEMES]);
  const palette = step(PALETTES);
  const verse = step(VERSES[lang][kind]);
  const greeting = step(text.greetings);
  const heading = step(HEADING_FONTS);
  const frame = step(FRAMES);
  const decorRand = makeRandom(`${seed}|${variant}`);

  envelopeStyle = makeEnvelope(makeRandom(`lifafa|${seed}|${variant}`));

  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, W, H);
  theme(decorRand, palette);
  if (frame) {
    ctx.setLineDash(frame);
    ctx.strokeStyle = palette.a;
    ctx.lineWidth = 5;
    ctx.strokeRect(60, 290, W - 120, 880);
    ctx.setLineDash([]);
  }

  const script = `"${heading}", Kalam, cursive`;
  const hand = "Kalam, sans-serif";
  const formal = ["colleague", "boss", "elder"].includes(kind);

  fitText(text.salute[kind], 370, 42, palette.ink, hand, 400);
  fitText(to, 490, 120, palette.a, script, 400);
  fitText(greeting, 640, 80, palette.ink, script, 400);
  fitText("2027", 815, 170, palette.a, script, 400);
  fitText(verse[0], 940, 46, palette.ink, hand, 700, 840);
  fitText(verse[1], 1015, 46, palette.ink, hand, 700, 840);
  if (from) fitText((formal ? text.fromFormal : text.from)(from), 1125, 44, palette.ink, hand, 400, 640);

  view.setAttribute("aria-label", `${greeting} 2027, ${to}. ${verse.join(" ")}`);
}

async function loadFonts(text) {
  try {
    await Promise.all([
      ...HEADING_FONTS.map((font) => document.fonts.load(`400 80px "${font}"`, text)),
      document.fonts.load("400 40px Kalam", text),
      document.fonts.load("700 40px Kalam", text),
    ]);
  } catch {
    // Offline: the browser's own fonts are used instead.
  }
}

async function render() {
  await loadFonts(`${JSON.stringify(UI[uiLang])}${current.to}${current.from}${JSON.stringify(VERSES[current.lang][current.kind])}`);
  draw(current);
  $("result").hidden = false;
}

let animation = 0;
let closed = false;

function show(t) {
  drawScene(viewCtx, canvas, t, current.to, true, current.lang);
}

function showEnvelope() {
  cancelAnimationFrame(animation);
  closed = true;
  view.style.cursor = "pointer";
  show(0);
}

function showCard() {
  cancelAnimationFrame(animation);
  closed = false;
  view.style.cursor = "default";
  show(OPEN_SECONDS);
}

function openEnvelope() {
  if (!closed) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return showCard();
  closed = false;
  view.style.cursor = "default";
  const start = performance.now();
  const tick = (now) => {
    const t = Math.min(OPEN_SECONDS, Math.max(0.001, (now - start) / 1000));
    show(t);
    if (t < OPEN_SECONDS) animation = requestAnimationFrame(tick);
  };
  animation = requestAnimationFrame(tick);
}

const fileName = (type = "png") => `new-year-2027-${current.to.replace(/[\\/:*?"<>|\s]+/g, "-")}.${type}`;
const toBlob = () => new Promise((resolve) => canvas.toBlob(resolve, "image/png"));

const saved = new Set();

// Records the card. A failure here must never stop the visitor's card.
function recordCard(details) {
  const body = JSON.stringify(details);
  if (!location.protocol.startsWith("http") || saved.has(body)) return;
  saved.add(body);
  fetch("/api/save", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true })
    .then((response) => { if (!response.ok) saved.delete(body); })
    .catch(() => saved.delete(body));
}

$("form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const to = $("to").value.trim();
  if (!to) return $("to").focus();
  current = { to, from: $("from").value.trim(), kind: $("kind").value, lang: $("lang").value };
  variant = 0;
  // Only a real button press counts, not a shared link opening by itself.
  if (event.submitter) recordCard(current);
  await render();
  showEnvelope();
  if (matchMedia("(max-width: 899px)").matches) $("result").scrollIntoView({ behavior: "smooth" }); // phones only
});

// Switching language redraws the card that is already on screen.
$("lang").addEventListener("change", () => {
  if (!current) return;
  current.lang = $("lang").value;
  render().then(showCard);
});

$("shuffle").addEventListener("click", () => {
  variant++;
  draw(current);
  showEnvelope(); // a new lifafa too
});

function save(blob, name) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

view.addEventListener("click", openEnvelope);
view.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    openEnvelope();
  }
});

$("replay").addEventListener("click", () => {
  showEnvelope();
  openEnvelope();
});

$("download").addEventListener("click", async () => save(await toBlob(), fileName()));

$("gif").addEventListener("click", async () => {
  const button = $("gif");
  button.disabled = true;
  button.textContent = UI[uiLang].making;
  try {
    save(await makeGif(canvas, current.to, current.lang), fileName("gif"));
  } catch (error) {
    console.error(error);
    alert(UI[uiLang].gifError);
  } finally {
    button.disabled = false;
    button.textContent = UI[uiLang].gif;
  }
});

// Share button only where the phone can share an image (WhatsApp etc.).
const probe = new File([""], "a.png", { type: "image/png" });
if (navigator.canShare?.({ files: [probe] })) {
  $("share").hidden = false;
  $("share").addEventListener("click", async () => {
    const file = new File([await toBlob()], fileName(), { type: "image/png" });
    try {
      await navigator.share({ files: [file] });
    } catch (error) {
      if (error.name !== "AbortError") console.error(error);
    }
  });
}

// The page language switch also sets the card language; it can still be changed after.
for (const button of document.querySelectorAll("[data-ui]")) {
  button.addEventListener("click", async () => {
    setUiLang(button.dataset.ui);
    saveUiLang(uiLang);
    $("lang").value = uiLang;
    if (!current) return;
    current.lang = uiLang;
    const wasClosed = closed;
    await render();
    if (wasClosed) showEnvelope();
    else showCard();
  });
}

// ?to=Rahul&from=Priya&kind=friend&lang=hi opens a ready card.
const params = new URLSearchParams(location.search);
// A link's language wins over the one chosen on an earlier visit.
setUiLang(params.get("lang") || savedUiLang() || "en");
$("lang").value = uiLang;
if (params.get("to")?.trim()) {
  $("to").value = params.get("to").slice(0, 24);
  $("from").value = (params.get("from") || "").slice(0, 24);
  if (Object.hasOwn(VERSES.en, params.get("kind") || "")) $("kind").value = params.get("kind");
  if (Object.hasOwn(VERSES, params.get("lang") || "")) $("lang").value = params.get("lang");
  $("form").requestSubmit();
}
