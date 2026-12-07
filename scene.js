import { doneness } from "./engine.js";
// 交互区域和绘图共用同一套摊位坐标，缩放后仍能准确接住手指。
export const zones = [
  {
    id: "noodle0",
    kind: "noodle",
    label: "Yangchun",
    x: 38,
    y: 329,
    w: 150,
    h: 48,
  },
  {
    id: "noodle1",
    kind: "noodle",
    label: "Rice noodles",
    x: 38,
    y: 387,
    w: 150,
    h: 48,
  },
  {
    id: "noodle2",
    kind: "noodle",
    label: "Thin noodles",
    x: 38,
    y: 445,
    w: 150,
    h: 48,
  },
  {
    id: "noodle3",
    kind: "noodle",
    label: "Wide noodles",
    x: 38,
    y: 503,
    w: 150,
    h: 48,
  },
  { id: "pot", x: 220, y: 329, w: 194, h: 164 },
  { id: "bowl", x: 442, y: 408, w: 162, h: 123 },
  { id: "pan", x: 631, y: 344, w: 152, h: 133 },
  {
    id: "egg",
    kind: "topping",
    label: "Raw egg",
    x: 798,
    y: 330,
    w: 122,
    h: 54,
  },
  {
    id: "scallion",
    kind: "topping",
    label: "Scallions",
    x: 798,
    y: 393,
    w: 122,
    h: 48,
  },
  {
    id: "greens",
    kind: "topping",
    label: "Greens",
    x: 798,
    y: 450,
    w: 122,
    h: 48,
  },
  { id: "beef", kind: "topping", label: "Beef", x: 798, y: 507, w: 122, h: 48 },
  { id: "trash", x: 674, y: 515, w: 77, h: 65 },
  { id: "customer", x: 350, y: 133, w: 236, h: 176 },
];
let c;
function rect(x, y, w, h, color) {
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
function poly(points, color) {
  c.fillStyle = color;
  c.beginPath();
  points.forEach(([x, y], i) =>
    i
      ? c.lineTo(Math.round(x), Math.round(y))
      : c.moveTo(Math.round(x), Math.round(y)),
  );
  c.closePath();
  c.fill();
}
function text(str, x, y, size = 12, color = "#ecd5ac", align = "left") {
  c.fillStyle = color;
  c.font = `${size}px "Noto Sans SC", sans-serif`;
  c.textAlign = align;
  c.fillText(str, Math.round(x), Math.round(y));
}
// 用横向色块画椭圆，保留低分辨率像素边缘，避免矢量插画的光滑感。
function oval(x, y, rx, ry, color) {
  for (let dy = -ry; dy < ry; dy += 3) {
    const width = Math.sqrt(Math.max(0, 1 - (dy / ry) ** 2)) * rx;
    rect(x - width, y + dy, width * 2, 3, color);
  }
}
function line(x1, y1, x2, y2, color, width = 3) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.beginPath();
  c.moveTo(Math.round(x1), Math.round(y1));
  c.lineTo(Math.round(x2), Math.round(y2));
  c.stroke();
}
function stars(t) {
  for (let i = 0; i < 45; i++) {
    const x = (i * 137 + 37) % 960,
      y = (i * 59 + 17) % 205;
    rect(
      x,
      y,
      2,
      i % 3 === 0 ? 3 : 2,
      Math.sin(t + i) > 0 ? "#b8b2a2" : "#6e788a",
    );
  }
}
function lamp(x, y, t) {
  const dx = Math.round(Math.sin(t * 1.3 + x) * 3);
  line(x, 0, x + dx, y - 6, "#352d32", 3);
  x += dx;
  c.globalAlpha = 0.08;
  oval(x, y + 28, 72, 80, "#ffc47b");
  c.globalAlpha = 1;
  rect(x - 19, y - 6, 38, 5, "#b6975c");
  rect(x - 25, y, 50, 46, "#a94e43");
  rect(x - 21, y + 3, 42, 40, "#e18c59");
  rect(x - 12, y + 3, 24, 40, "#f0b773");
  rect(x - 4, y + 3, 8, 40, "#f4ca85");
  rect(x - 19, y + 46, 38, 5, "#8e6545");
  line(x, y + 51, x, y + 65, "#c39a60");
  rect(x - 3, y + 63, 6, 12, "#c27a4b");
  text("N", x, y + 29, 21, "#8e493b", "center");
}
function cat(x, y, color, t) {
  const bob = Math.round(Math.sin(t * 1.6) * 2);
  y += bob;
  // 尾巴会从围巾后面探出来，眼睛每隔几秒眨一下。
  const tail = Math.sin(t * 2) * 7;
  poly(
    [
      [x + 53, y + 80],
      [x + 80, y + 70],
      [x + 83, y + 48 + tail],
      [x + 90, y + 47 + tail],
      [x + 91, y + 78],
      [x + 68, y + 91],
    ],
    color,
  );
  rect(x - 47, y + 64, 96, 64, "#776e75");
  rect(x - 39, y + 64, 78, 64, "#9a8b8c");
  poly(
    [
      [x - 54, y + 7],
      [x - 53, y - 30],
      [x - 23, y - 8],
      [x + 25, y - 8],
      [x + 54, y - 30],
      [x + 55, y + 17],
    ],
    "#57424a",
  );
  poly(
    [
      [x - 49, y + 9],
      [x - 48, y - 23],
      [x - 21, y - 3],
      [x + 23, y - 3],
      [x + 49, y - 23],
      [x + 50, y + 17],
    ],
    color,
  );
  poly(
    [
      [x - 43, y - 15],
      [x - 42, y + 6],
      [x - 26, y + 2],
    ],
    "#d79582",
  );
  poly(
    [
      [x + 43, y - 15],
      [x + 42, y + 6],
      [x + 26, y + 2],
    ],
    "#d79582",
  );
  oval(x, y + 29, 61, 49, "#493940");
  oval(x, y + 26, 57, 45, color);
  rect(x - 48, y + 2, 96, 42, color);
  rect(x - 12, y - 15, 7, 19, "#8e6854");
  rect(x + 3, y - 15, 7, 19, "#8e6854");
  rect(x - 55, y + 22, 13, 5, "#8e6854");
  rect(x + 42, y + 22, 13, 5, "#8e6854");
  oval(x, y + 47, 31, 19, "#f0d9b3");
  const blink = t % 5.1 > 4.86;
  rect(x - 28, y + 22, 8, blink ? 3 : 11, "#342f39");
  rect(x + 20, y + 22, 8, blink ? 3 : 11, "#342f39");
  if (!blink) {
    rect(x - 26, y + 22, 2, 3, "#fff1ce");
    rect(x + 22, y + 22, 2, 3, "#fff1ce");
  }
  rect(x - 5, y + 38, 10, 5, "#9d615b");
  line(x, y + 43, x, y + 49, "#71524b", 2);
  line(x, y + 49, x - 7, y + 53, "#71524b", 2);
  line(x, y + 49, x + 7, y + 53, "#71524b", 2);
  rect(x - 42, y + 40, 13, 5, "#da9a7f");
  rect(x + 30, y + 40, 13, 5, "#da9a7f");
  line(x - 63, y + 33, x - 44, y + 37, "#ead4ae", 2);
  line(x + 44, y + 37, x + 64, y + 33, "#ead4ae", 2);
  rect(x - 44, y + 73, 89, 14, "#768c82");
  rect(x + 22, y + 82, 15, 32, "#768c82");
  rect(x + 24, y + 109, 11, 4, "#c3b795");
  oval(x - 43, y + 120, 18, 10, color);
  oval(x + 43, y + 120, 18, 10, color);
}
function noodle(x, y, wide = false, color = "#e4c893") {
  for (let i = 0; i < 6; i++) {
    const yy = y + i * 4;
    line(x - 26, yy, x - 17, yy - 3, color, wide ? 5 : 2);
    line(x - 17, yy - 3, x + 13, yy + 2, color, wide ? 5 : 2);
    line(x + 13, yy + 2, x + 26, yy - 1, color, wide ? 5 : 2);
  }
}
function egg(x, y, burnt = false) {
  oval(x, y, 25, 16, burnt ? "#8a6742" : "#f0e5be");
  rect(x - 20, y - 12, 35, 21, burnt ? "#9c7548" : "#f9edca");
  oval(x + 3, y - 1, 10, 9, burnt ? "#a76c39" : "#e7ac4d");
  rect(x, y - 7, 7, 4, burnt ? "#c69453" : "#f7d977");
}
function greens(x, y) {
  for (let i = 0; i < 5; i++) {
    line(x + i * 4 - 12, y + 12, x + i * 6 - 20, y - 12, "#abb979", 4);
    oval(
      x + i * 6 - 20,
      y - 11 + (i % 2) * 5,
      7,
      12,
      i % 2 ? "#799751" : "#537b50",
    );
  }
}
function scallion(x, y) {
  for (let i = 0; i < 16; i++) {
    const xx = x + ((i * 17) % 47) - 23,
      yy = y + ((i * 7) % 25) - 12;
    rect(xx, yy, 7, 5, i % 3 ? "#759753" : "#adc478");
    rect(xx + 2, yy + 1, 2, 2, "#405e44");
  }
}
function beef(x, y) {
  for (let i = 0; i < 3; i++) {
    oval(x + (i - 1) * 15, y + (i % 2) * 6, 15, 10, "#a96a50");
    oval(x + (i - 1) * 15, y + (i % 2) * 6, 11, 7, "#c58c66");
    line(
      x + (i - 1) * 15 - 7,
      y + (i % 2) * 6,
      x + (i - 1) * 15 + 6,
      y + (i % 2) * 6 + 2,
      "#e2b38a",
      2,
    );
  }
}
function steam(x, y, t, amount = 5) {
  for (let i = 0; i < amount; i++) {
    const age = (t * 0.4 + i * 0.23) % 1;
    const sx = x + (i - amount / 2) * 17 + Math.sin(age * 7 + i) * 8,
      sy = y - age * 75;
    c.globalAlpha = (1 - age) * 0.33;
    rect(sx, sy, 5, 12, "#e9dfc5");
    rect(sx + 4, sy - 8, 5, 8, "#e9dfc5");
    rect(sx + 3, sy - 16, 4, 6, "#e9dfc5");
  }
  c.globalAlpha = 1;
}
function plate(x, y, filled, toppings = []) {
  oval(x, y + 32, 56, 11, "#493635");
  poly(
    [
      [x - 72, y],
      [x + 72, y],
      [x + 57, y + 35],
      [x + 29, y + 51],
      [x - 29, y + 51],
      [x - 57, y + 35],
    ],
    "#a1b0a8",
  );
  poly(
    [
      [x - 64, y + 5],
      [x + 64, y + 5],
      [x + 50, y + 33],
      [x + 27, y + 45],
      [x - 27, y + 45],
      [x - 50, y + 33],
    ],
    "#d6d8bf",
  );
  rect(x - 30, y + 43, 60, 5, "#8a9b96");
  oval(x, y, 74, 26, "#e2dfc4");
  oval(x, y, 64, 20, filled ? "#b17a47" : "#8d9e99");
  oval(x, y - 2, 56, 15, filled ? "#c59252" : "#bac4ae");
  if (filled) {
    noodle(x - 5, y - 11, false);
    if (toppings.includes("Greens")) greens(x - 35, y);
    if (toppings.includes("Beef")) beef(x + 25, y + 1);
    if (toppings.includes("Fried egg")) egg(x + 14, y - 4);
    if (toppings.includes("Scallions")) scallion(x - 8, y - 8);
  }
  line(x - 47, y + 22, x - 33, y + 31, "#66847f", 3);
  line(x + 33, y + 31, x + 47, y + 22, "#66847f", 3);
}
function timer(x, y, seconds, kind) {
  const ready = kind === "egg" ? 5 : 10,
    max = kind === "egg" ? 9 : 15;
  const state = doneness(seconds, kind),
    color =
      state === "burnt" ? "#de8069" : state === "ready" ? "#bad18e" : "#e6bf7e";
  rect(x, y, 150, 27, "#252936");
  rect(x + 5, y + 20, 140, 3, "#535151");
  rect(
    x + 5 + (140 * ready) / max,
    y + 20,
    (140 * (max - ready)) / max,
    3,
    "#657c56",
  );
  rect(x + 5, y + 20, Math.min(seconds / max, 1) * 140, 3, color);
  text(
    `${seconds.toFixed(1)}s  ${state === "burnt" ? "Overcooked" : state === "ready" ? "Lift now!" : "Cooking..."}`,
    x + 75,
    y + 14,
    11,
    color,
    "center",
  );
}
function paw(x, y, side, holding = false) {
  c.save();
  c.translate(Math.round(x), Math.round(y));
  c.rotate(side * 0.12);
  poly(
    [
      [-30, 90],
      [31, 90],
      [27, 24],
      [17, 8],
      [-16, 8],
      [-29, 25],
    ],
    "#b97c54",
  );
  rect(-25, 30, 49, 65, "#dea46c");
  rect(-25, 36, 49, 17, "#718a81");
  rect(-19, 39, 37, 4, "#9db3a0");
  oval(0, 15, 29, 25, "#e8b982");
  rect(-23, -2, 46, 24, "#e8b982");
  for (let i = 0; i < 3; i++) rect(-16 + i * 13, -7, 10, 16, "#efc790");
  if (holding) {
    oval(0, 20, 11, 9, "#c78671");
    rect(-17, 8, 6, 7, "#c78671");
    rect(10, 8, 6, 7, "#c78671");
  } else {
    line(-9, 0, -9, 10, "#b98561", 2);
    line(7, 0, 7, 10, "#b98561", 2);
  }
  c.restore();
}
export function drawScene(ctx, s) {
  c = ctx;
  const { kitchen: k, order, time: t, drag, hover, items } = s;
  rect(0, 0, 960, 600, "#202738");
  stars(t);
  // 月亮、远处窗灯、屋檐和地面：从摊内望出去的一条安静小巷。
  rect(737, 39, 32, 32, "#e5d3a1");
  rect(745, 35, 19, 40, "#e5d3a1");
  rect(751, 35, 21, 27, "#202738");
  poly(
    [
      [0, 138],
      [67, 104],
      [135, 126],
      [135, 81],
      [226, 81],
      [226, 141],
      [320, 116],
      [416, 147],
      [416, 250],
      [0, 250],
    ],
    "#2b3040",
  );
  poly(
    [
      [540, 144],
      [635, 107],
      [735, 132],
      [735, 88],
      [849, 88],
      [849, 130],
      [960, 97],
      [960, 260],
      [540, 260],
    ],
    "#2c3040",
  );
  for (let i = 0; i < 12; i++) {
    const x = 25 + i * 85;
    rect(x, 169 + (i % 3) * 8, 24, 32, i % 3 ? "#55504b" : "#a3875f");
    rect(x + 10, 169 + (i % 3) * 8, 3, 32, "#343442");
  }
  rect(0, 249, 960, 49, "#3e3c43");
  for (let i = 0; i < 22; i++)
    rect(i * 47, 261 + (i % 3) * 9, 31, 2, "#5c5050");
  // 摊位木框，不遮挡顾客的脸和订单。
  rect(0, 0, 960, 29, "#674632");
  rect(0, 27, 960, 9, "#362d31");
  for (let i = 0; i < 10; i++) {
    rect(i * 103 + 5, 4, 94, 3, "#8d6445");
    rect(i * 103 + 28, 19, 65, 2, "#49362e");
  }
  rect(0, 35, 29, 290, "#795139");
  rect(7, 37, 5, 285, "#9e6d46");
  rect(927, 35, 33, 290, "#795139");
  rect(935, 37, 6, 285, "#9e6d46");
  rect(335, 39, 284, 61, "#392f30");
  rect(342, 45, 270, 47, "#a67a4d");
  rect(348, 49, 258, 39, "#473a32");
  text("MOONLIT NOODLES", 480, 76, 21, "#f1d49f", "center");
  rect(385, 94, 190, 4, "#c19659");
  lamp(75, 59, t);
  lamp(880, 58, t);
  // 左右布帘和调味架。
  for (let i = 0; i < 4; i++) {
    rect(133 + i * 35, 36, 31, 36 + (i % 2) * 5, "#6c817b");
    rect(138 + i * 35, 38, 3, 31, "#8e9d89");
  }
  for (let i = 0; i < 4; i++) {
    rect(660 + i * 35, 36, 31, 36 + (i % 2) * 5, "#6c817b");
    rect(665 + i * 35, 38, 3, 31, "#8e9d89");
  }
  rect(76, 259, 205, 8, "#936747");
  for (let i = 0; i < 4; i++) {
    rect(
      94 + i * 41,
      229,
      24,
      30,
      ["#9f6950", "#c2a17c", "#687e6e", "#c6af83"][i],
    );
    rect(97 + i * 41, 223, 18, 7, "#483934");
    rect(101 + i * 41, 238, 10, 14, "#e2c9a0");
  }
  rect(745, 268, 144, 7, "#906b4d");
  for (let i = 0; i < 3; i++) {
    rect(760 + i * 35, 245, 23, 22, "#d0c7a8");
    rect(763 + i * 35, 240, 17, 6, "#85654f");
  }
  cat(470, 169, order.color, t);
  if (items.includes("plant")) {
    rect(817, 242, 29, 26, "#b57c58");
    greens(833, 232);
    greens(822, 221);
  }
  if (items.includes("bell")) {
    const x = 632 + Math.sin(t * 1.8) * 5;
    line(632, 36, x, 103, "#c8b383", 2);
    oval(x, 110, 11, 12, "#8caa9e");
    rect(x - 12, 115, 24, 4, "#b5c3aa");
    line(x, 120, x - 4, 139, "#d2c3a0", 2);
    rect(x - 9, 136, 10, 24, "#e5c488");
  }
  // 宽阔的操作台采用轻微透视，所有锅具都在玩家这一侧。
  rect(0, 292, 960, 24, "#a7764e");
  rect(0, 292, 960, 5, "#c79a62");
  rect(0, 313, 960, 7, "#4c3530");
  poly(
    [
      [19, 320],
      [940, 320],
      [960, 600],
      [0, 600],
    ],
    "#a4734c",
  );
  for (let i = 0; i < 12; i++) {
    line(i * 84 + 15, 320, i * 90 - 20, 600, "#785336", 2);
    line(i * 84 + 20, 320, i * 90 - 15, 600, "#ba8957", 2);
  }
  for (let i = 0; i < 70; i++) {
    const x = (i * 127) % 958,
      y = 334 + ((i * 53) % 264);
    rect(x, y, 18 + (i % 4) * 8, 2, i % 2 ? "#91613f" : "#b68251");
  }
  // 左侧四种面，竖排位置与用户的摊位草图一致。
  for (let i = 0; i < 4; i++) {
    const z = zones[i];
    rect(z.x - 3, z.y - 3, z.w + 6, z.h + 6, "#5a3d31");
    rect(z.x, z.y, z.w, z.h, "#bd9969");
    rect(z.x + 4, z.y + 4, 81, z.h - 8, "#756047");
    for (let j = 0; j < 4; j++)
      rect(z.x + 6 + j * 20, z.y + 5, 1, z.h - 10, "#a48a5f");
    noodle(z.x + 43, z.y + 10, i === 3, i === 1 ? "#e9e2c0" : "#e4c893");
    text(z.label, z.x + 114, z.y + 29, 9, "#47382d", "center");
  }
  // 汤锅：火焰、汤泡和蒸汽分别随时间变化。
  rect(227, 365, 184, 132, "#524f4c");
  rect(234, 374, 170, 116, "#323943");
  rect(252, 454, 132, 28, "#242934");
  for (let i = 0; i < 7; i++) {
    rect(
      265 + i * 16,
      464 - (i % 2) * 4 - Math.sin(t * 9 + i) * 3,
      7,
      16,
      "#d69952",
    );
    rect(267 + i * 16, 471, 3, 8, "#edc575");
  }
  rect(237, 376, 163, 54, "#778c8c");
  oval(318, 430, 81, 26, "#657a7d");
  rect(239, 379, 158, 48, "#7f9492");
  rect(250, 392, 8, 35, "#a6b1a1");
  rect(382, 391, 7, 32, "#526a72");
  rect(217, 382, 24, 13, "#455763");
  rect(396, 382, 24, 13, "#455763");
  oval(318, 376, 88, 34, "#a8b4a4");
  oval(318, 376, 77, 27, "#485e65");
  oval(
    318,
    376,
    71,
    23,
    k.pot && doneness(k.pot.seconds) === "burnt" ? "#746b4b" : "#a6ad8a",
  );
  for (let i = 0; i < 9; i++) {
    const xx = 266 + ((i * 23) % 108),
      yy = 364 + ((i * 11) % 24);
    rect(xx, yy, 3 + Math.sin(t * 4 + i) * 2, 3, "#d9d2a8");
  }
  if (k.pot) {
    noodle(318, 361, k.pot.noodle === "Wide noodles");
    steam(318, 356, t, 6);
    timer(243, 493, k.pot.seconds, "noodle");
  } else {
    steam(318, 354, t, 3);
    text("Pot · Add noodles", 318, 515, 12, "#f2d8ad", "center");
  }
  // 备餐区铺一块棉布，空碗始终在中间等着。
  rect(431, 390, 181, 156, "#5d6c68");
  rect(438, 397, 167, 142, "#849387");
  for (let i = 0; i < 8; i++) {
    rect(443 + i * 21, 398, 2, 140, "#a5ad96");
    rect(439, 404 + i * 18, 165, 2, "#a5ad96");
  }
  plate(522, 454, !!k.bowl.noodle, k.bowl.toppings);
  if (k.bowl.noodle) steam(520, 430, t, 4);
  text(k.bowl.noodle || "Your noodle bowl", 522, 528, 11, "#f6e5bf", "center");
  line(591, 404, 608, 484, "#583f30", 4);
  line(597, 403, 614, 483, "#d9b67c", 3);
  // 右侧煎锅与配菜盒。
  rect(633, 367, 148, 116, "#676963");
  rect(640, 375, 134, 101, "#474e52");
  rect(654, 451, 108, 19, "#2e333d");
  rect(677, 455, 56, 8, "#d89852");
  oval(705, 402, 70, 42, "#262b34");
  oval(705, 398, 64, 35, "#737f7b");
  oval(705, 396, 58, 31, "#343e48");
  poly(
    [
      [753, 423],
      [765, 414],
      [795, 470],
      [784, 478],
    ],
    "#272f39",
  );
  line(785, 465, 791, 473, "#9a7d58", 3);
  if (k.pan) {
    egg(704, 394, doneness(k.pan.seconds, "egg") === "burnt");
    steam(705, 379, t, 3);
    timer(632, 482, k.pan.seconds, "egg");
  } else text("Pan · 5–9 seconds", 705, 487, 11, "#f1d5a7", "center");
  for (const z of zones.filter((z) => z.kind === "topping")) {
    rect(z.x - 3, z.y - 3, z.w + 6, z.h + 6, "#533d32");
    rect(z.x, z.y, z.w, z.h, "#bbb69a");
    rect(z.x + 4, z.y + 4, 69, z.h - 8, "#707f70");
    if (z.id === "egg") {
      for (let i = 0; i < 3; i++)
        oval(z.x + 18 + i * 19, z.y + 24, 9, 13, "#efd7aa");
    }
    if (z.id === "scallion") scallion(z.x + 36, z.y + 25);
    if (z.id === "greens") greens(z.x + 36, z.y + 25);
    if (z.id === "beef") beef(z.x + 36, z.y + 25);
    text(z.label, z.x + 96, z.y + 29, 9, "#4a4637", "center");
  }
  rect(685, 530, 53, 42, "#57635e");
  rect(680, 525, 63, 10, "#8c9480");
  rect(690, 537, 3, 28, "#768474");
  rect(731, 537, 3, 28, "#394a49");
  text("Scraps", 710, 555, 10, "#e1d9b9", "center");
  // 靠近自己的一侧露出围裙和两只爪爪，抓取时右爪跟随食材。
  poly(
    [
      [335, 600],
      [366, 562],
      [563, 562],
      [605, 600],
    ],
    "#405e60",
  );
  line(368, 571, 568, 571, "#81978a", 4);
  paw(388, 575 + Math.sin(t * 1.2) * 2, -1);
  if (!drag) paw(578, 578 + Math.sin(t * 1.2 + 0.5) * 2, 1);
  if (hover && !drag) {
    const z = zones.find((z) => z.id === hover);
    c.strokeStyle = "#f2d29a88";
    c.lineWidth = 2;
    c.strokeRect(z.x, z.y, z.w, z.h);
  }
  if (drag) {
    const target = zones.find(
      (z) =>
        drag.x >= z.x &&
        drag.x <= z.x + z.w &&
        drag.y >= z.y &&
        drag.y <= z.y + z.h &&
        z.id !== drag.source,
    );
    if (target) {
      c.strokeStyle = "#f8d58d";
      c.lineWidth = 3;
      c.strokeRect(target.x, target.y, target.w, target.h);
    }
    paw(drag.x + 12, drag.y + 35, 1, true);
    if (drag.item === "Noodle bowl")
      plate(drag.x, drag.y - 5, true, k.bowl.toppings);
    else if (drag.item === "Fried egg") egg(drag.x, drag.y);
    else if (drag.item === "Raw egg") oval(drag.x, drag.y, 13, 18, "#efd9ae");
    else if (drag.item === "Scallions") scallion(drag.x, drag.y);
    else if (drag.item === "Greens") greens(drag.x, drag.y);
    else if (drag.item === "Beef") beef(drag.x, drag.y);
    else noodle(drag.x, drag.y - 10, drag.item === "Wide noodles");
  }
  if (s.flash > 0) {
    c.globalAlpha = Math.min(1, s.flash);
    text(
      "✦ Served! + coins",
      480,
      126 - (2 - s.flash) * 15,
      18,
      "#f5d08c",
      "center",
    );
    c.globalAlpha = 1;
  }
}
