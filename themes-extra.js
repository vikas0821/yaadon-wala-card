// Designs that appear only for one relationship. They stay in the margins, like the others.
function box(x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function label(text, x, y, size, color) {
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.font = `700 ${size}px Kalam, sans-serif`;
  ctx.fillText(text, x, y);
}

function mug(x, y, s, color, steam) {
  ctx.strokeStyle = color;
  ctx.lineWidth = s * 0.14;
  ctx.beginPath();
  ctx.arc(x + s * 0.5, y + s * 0.4, s * 0.25, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x - s * 0.5, y, s, s * 0.85, [6, 6, s * 0.3, s * 0.3]);
  ctx.fill();
  ctx.strokeStyle = steam;
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  for (const dx of [-0.25, 0, 0.25]) {
    ctx.beginPath();
    ctx.moveTo(x + dx * s, y - 12);
    ctx.bezierCurveTo(x + dx * s - 22, y - 36, x + dx * s + 22, y - 56, x + dx * s, y - 82);
    ctx.stroke();
  }
}

const KIND_THEMES = {
  family: [
    function ghar(rand, p) {
      circle(900, 150, 70, p.b);
      for (let x = 30; x < W - 100; x += 175) {
        const height = between(rand, 65, 95), top = H - height - 20, color = pick(rand, [p.a, p.b, p.c]);
        box(x, top, 130, height, color);
        polygon([[x - 16, top], [x + 65, top - 60], [x + 146, top]], p.ink);
        box(x + 50, H - 68, 30, 48, p.bg);
        box(x + 14, top + 16, 24, 22, p.bg);
        box(x + 92, top + 16, 24, 22, p.bg);
      }
      box(0, H - 20, W, 20, p.c);
      for (let i = 0; i < 12; i++) heart(between(rand, 60, 780), between(rand, 60, 240), between(rand, 12, 26), pick(rand, [p.a, p.b]));
    },
    function chai(rand, p) {
      for (const [x, y] of [[170, 150], [910, 150], [170, 1225], [910, 1225]]) {
        mug(x, y, between(rand, 95, 120), pick(rand, [p.a, p.c]), p.b);
      }
      for (let x = 310; x <= 770; x += 92) {
        flower(x, 90 + between(rand, -20, 20), 22, p.b, p.a, 8);
        circle(x, 1265 + between(rand, -12, 12), 24, p.b);
        circle(x, 1265, 8, p.c);
      }
    },
    function bel(rand, p) {
      for (const side of [42, W - 42]) {
        ctx.strokeStyle = p.c;
        ctx.lineWidth = 8;
        ctx.beginPath();
        for (let y = 0; y <= H; y += 15) ctx.lineTo(side + Math.sin(y / 55) * 22, y);
        ctx.stroke();
        for (let y = 50; y < H; y += 90) {
          ctx.fillStyle = p.c;
          ctx.beginPath();
          ctx.ellipse(side + (side < W / 2 ? 30 : -30), y, 30, 14, between(rand, -0.8, 0.8), 0, Math.PI * 2);
          ctx.fill();
          if (rand() < 0.5) flower(side, y + 40, 20, pick(rand, [p.a, p.b]), p.ink, 6);
        }
      }
      for (let x = 160; x < W - 100; x += 125) flower(x, between(rand, 80, 200), between(rand, 22, 40), pick(rand, [p.a, p.b]), p.c, 8);
    },
    function kandeel(rand, p) {
      for (const x of [120, 300, 780, 960]) {
        const y = between(rand, 110, 190), color = pick(rand, [p.a, p.b, p.c]);
        box(x - 2, 0, 4, y - 55, p.ink);
        polygon([[x, y - 65], [x + 55, y], [x, y + 65], [x - 55, y]], color);
        circle(x, y, 18, p.bg);
        for (const dx of [-24, 0, 24]) box(x + dx - 4, y + 62, 8, between(rand, 30, 60), color);
      }
      circle(540, 120, 62, p.b);
      circle(566, 104, 56, p.bg);
      for (let i = 0; i < 50; i++) star(between(rand, 30, W - 30), between(rand, 1190, 1320), between(rand, 7, 20), pick(rand, [p.a, p.b, p.c]));
    },
  ],
  colleague: [
    function coffee(rand, p) {
      for (const [x, y] of [[180, 140], [900, 1220]]) mug(x, y, 130, p.a, p.c);
      for (let i = 0; i < 70; i++) {
        const [x, y] = edgePoint(rand);
        if ((x < 300 && y < 300) || (x > 780 && y > 1080)) continue;
        const angle = rand() * Math.PI;
        ctx.fillStyle = p.b;
        ctx.beginPath();
        ctx.ellipse(x, y, 17, 11, angle, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = p.bg;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x - Math.cos(angle) * 14, y - Math.sin(angle) * 14);
        ctx.lineTo(x + Math.cos(angle) * 14, y + Math.sin(angle) * 14);
        ctx.stroke();
      }
    },
    function stickyNotes(rand, p) {
      const notes = [[170, 150, "Celebrate!"], [430, 130, "Chai @ 4"], [890, 155, "No bugs"],
        [190, 1225, "Team lunch"], [650, 1240, "Big goals"], [900, 1220, "Take leave"]];
      for (const [x, y, text] of notes) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(between(rand, -0.18, 0.18));
        box(-95, -70, 190, 150, pick(rand, ["#ffe66d", "#a8e6cf", "#ffaaa5", "#bde0fe"]));
        box(-38, -84, 76, 28, "#ffffffaa");
        label(text, 0, 24, 36, "#2b2b2b");
        ctx.restore();
      }
    },
    function growth(rand, p) {
      for (let i = 0; i < 12; i++) {
        const height = 30 + i * 11 + between(rand, 0, 20);
        box(i * 90 + 14, H - height, 62, height, [p.a, p.b, p.c][i % 3]);
      }
      // rocket
      ctx.save();
      ctx.translate(890, 160);
      ctx.rotate(Math.PI / 4);
      polygon([[-30, 30], [-62, 80], [-28, 66]], p.a);
      polygon([[30, 30], [62, 80], [28, 66]], p.a);
      polygon([[-22, 68], [0, 130], [22, 68]], p.b);
      polygon([[0, -100], [34, -40], [30, 68], [-30, 68], [-34, -40]], p.ink);
      circle(0, -18, 18, p.c);
      ctx.restore();
      for (let i = 0; i < 25; i++) star(between(rand, 40, 700), between(rand, 40, 250), between(rand, 8, 20), pick(rand, [p.a, p.b, p.c]));
    },
    function keyboard(rand, p) {
      for (const [word, y] of [["CHEERS", 100], ["2027", 1190]]) {
        const start = W / 2 - (word.length * 120) / 2;
        [...word].forEach((letter, i) => {
          const x = start + i * 120 + 8, top = y + between(rand, -14, 14);
          box(x, top + 12, 104, 100, p.c);
          box(x, top, 104, 100, p.ink);
          label(letter, x + 52, top + 72, 62, p.bg);
        });
      }
      for (let i = 0; i < 40; i++) {
        circle(pick(rand, [between(rand, 15, 50), between(rand, 1030, 1065)]), between(rand, 30, H - 30), between(rand, 4, 12), pick(rand, [p.a, p.b]));
      }
    },
  ],
};
