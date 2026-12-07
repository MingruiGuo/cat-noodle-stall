import {
  NOODLES,
  TOPPINGS,
  doneness,
  matchesOrder,
  makeOrder,
  freshKitchen,
} from "./engine.js";
import { drawScene, zones } from "./scene.js";
const $ = (id) => document.getElementById(id);
const canvas = $("scene");
const ctx = canvas.getContext("2d");
ctx.imageSmoothingEnabled = false;
const defaults = {
  coins: 0,
  served: 0,
  difficulty: "relaxed",
  sound: false,
  animation: true,
  volume: 35,
  items: [],
};
let saved;
try {
  saved = JSON.parse(localStorage.getItem("moonlit-noodles-v1") || "null");
} catch {
  /* 损坏的旧存档不影响开摊。 */
}
const profile = { ...defaults, ...saved };
if (!["relaxed", "normal", "busy"].includes(profile.difficulty))
  profile.difficulty = "relaxed";
profile.coins = Math.max(0, Number(profile.coins) || 0);
profile.served = Math.max(0, Math.floor(Number(profile.served) || 0));
profile.items = Array.isArray(profile.items)
  ? profile.items.filter((x) => ["plant", "bell"].includes(x))
  : [];
let kitchen = freshKitchen();
let order = makeOrder(profile.served, profile.difficulty);
let elapsed = 0,
  clock = 0,
  paused = false,
  transition = 0,
  drag = null,
  hover = null;
let last = performance.now(),
  audio = null,
  lastBubble = 0,
  flash = 0;
function save() {
  try {
    localStorage.setItem("moonlit-noodles-v1", JSON.stringify(profile));
  } catch {
    message("浏览器暂时无法保存；本次营业仍可继续。");
  }
}
function message(text) {
  $("message").textContent = text;
}
function speech(text) {
  $("speech").textContent = text;
}
function updateHUD() {
  $("coins").textContent = profile.coins;
  $("served").textContent = profile.served;
  $("nightNumber").textContent = 1 + Math.floor(profile.served / 8);
  $("customerName").textContent = order.name + "的晚饭";
  $("orderTitle").textContent = order.noodle;
  $("orderExtras").textContent = "＋ " + order.toppings.join(" · ");
  $("modeLabel").textContent =
    order.limit === Infinity
      ? "悠闲营业 · 不用着急"
      : `每单 ${order.limit} 秒 · 慢中有序`;
}
// 声音由短振荡器生成，不需要下载音频；只能在玩家主动操作后启动。
function sound(freq = 500, duration = 0.12, type = "sine") {
  if (!profile.sound) return;
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    audio.resume();
    const oscillator = audio.createOscillator(),
      gain = audio.createGain();
    oscillator.type = type;
    oscillator.frequency.value = freq;
    gain.gain.setValueAtTime((profile.volume / 100) * 0.07, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start();
    oscillator.stop(audio.currentTime + duration);
  } catch {
    /* 没有 Web Audio 的浏览器仍然可以玩。 */
  }
}
const dialogs = ["settings", "help", "shop"];
const blocked = () =>
  paused || document.hidden || dialogs.some((id) => $(id).open);
function openDialog(id) {
  drag = null;
  $(id).showModal();
}
$("settingsButton").onclick = () => openDialog("settings");
$("helpButton").onclick = () => openDialog("help");
$("shopButton").onclick = () => {
  renderShop();
  openDialog("shop");
};
$("pauseButton").onclick = () => {
  paused = !paused;
  drag = null;
  $("pauseOverlay").hidden = !paused;
  $("pauseButton").textContent = paused ? "▷ 继续" : "Ⅱ 暂停";
};
for (const id of ["difficulty", "sound", "animation", "volume"]) {
  const input = $(id);
  if (input.type === "checkbox") input.checked = profile[id];
  else input.value = profile[id];
  input.onchange = () => {
    profile[id] =
      input.type === "checkbox"
        ? input.checked
        : id === "volume"
          ? +input.value
          : input.value;
    save();
  };
}
function renderShop() {
  for (const button of document.querySelectorAll(".buy")) {
    const owned = profile.items.includes(button.dataset.item);
    button.disabled = owned;
    button.querySelector("b").textContent = owned
      ? "已摆上小摊"
      : (button.dataset.item === "plant" ? "60" : "100") + " 金币";
  }
  $("shopMessage").textContent = `零钱罐里有 ${profile.coins} 金币。`;
}
for (const button of document.querySelectorAll(".buy"))
  button.onclick = () => {
    const item = button.dataset.item,
      price = item === "plant" ? 60 : 100;
    if (profile.items.includes(item)) return;
    if (profile.coins < price) {
      $("shopMessage").textContent = "零钱还不够，再给几只小猫煮碗面吧。";
      return;
    }
    profile.coins -= price;
    profile.items.push(item);
    save();
    updateHUD();
    renderShop();
    sound(800);
  };
function point(event) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - r.left) / r.width) * 960,
    y: ((event.clientY - r.top) / r.height) * 600,
  };
}
const inside = (p, z) =>
  p.x >= z.x && p.x <= z.x + z.w && p.y >= z.y && p.y <= z.y + z.h;
function hit(p) {
  return zones.find((z) => inside(p, z));
}
canvas.addEventListener("pointerdown", (event) => {
  if (blocked() || transition) return;
  const p = point(event),
    z = hit(p);
  if (!z) return;
  let item;
  if (z.kind === "noodle") item = z.label;
  else if (z.kind === "topping") item = z.label;
  else if (z.id === "pot" && kitchen.pot) item = kitchen.pot.noodle;
  else if (z.id === "pan" && kitchen.pan) item = "煎蛋";
  else if (z.id === "bowl" && kitchen.bowl.noodle) item = "面碗";
  if (!item) return;
  canvas.setPointerCapture(event.pointerId);
  drag = { source: z.id, item, ...p };
  sound(350, 0.05);
});
canvas.addEventListener("pointermove", (event) => {
  const p = point(event);
  hover = hit(p)?.id;
  if (drag) Object.assign(drag, p);
});
canvas.addEventListener("pointercancel", () => {
  drag = null;
});
canvas.addEventListener("lostpointercapture", () => {
  drag = null;
});
canvas.addEventListener("pointerup", (event) => {
  if (!drag) return;
  const held = drag;
  drag = null;
  if (blocked()) return;
  const target = hit(point(event));
  if (target) drop(held, target.id);
  else message("没有放到容器里，食物已放回原处。对准碗再松开爪爪吧。");
});
function drop(held, target) {
  const { source, item } = held;
  if (source === target) return;
  // 食物在放下成功时才从原处移除，误拖到空地不会丢失。
  if (target === "trash") {
    if (source === "pot") kitchen.pot = null;
    else if (source === "pan") kitchen.pan = null;
    else if (source === "bowl") kitchen.bowl = { noodle: null, toppings: [] };
    else return;
    message("清理好了。没关系，下一份会刚刚好。");
    sound(180);
    return;
  }
  if (
    NOODLES.includes(item) &&
    source.startsWith("noodle") &&
    target === "pot"
  ) {
    if (kitchen.pot) return message("锅里已经有面了，先捞出这一份吧。");
    kitchen.pot = { noodle: item, seconds: 0 };
    message(`${item}下锅了。10 秒后可以捞，别超过 15 秒哦。`);
    sound(440);
    return;
  }
  if (item === "生鸡蛋" && target === "pan") {
    if (kitchen.pan) return message("煎锅里还有一颗蛋呢。");
    kitchen.pan = { seconds: 0 };
    message("滋啦——煎 5 到 9 秒，就有一颗漂亮的太阳蛋。");
    sound(140, 0.3, "sawtooth");
    return;
  }
  if (source === "pot" && target === "bowl") {
    const status = doneness(kitchen.pot.seconds);
    if (status === "raw") return message("面心还硬，再煮一会儿；10 秒才熟。");
    if (status === "burnt")
      return message("这份面已经煮坏啦，拖到右下角回收桶重新来吧。");
    if (kitchen.bowl.noodle)
      return message("碗里已经有面了，先把这一碗做好吧。");
    kitchen.bowl.noodle = kitchen.pot.noodle;
    kitchen.pot = null;
    message("捞面！汤热面香，按订单加上配菜吧。");
    sound(620);
    return;
  }
  if (target === "bowl" && (TOPPINGS.includes(item) || item === "生鸡蛋")) {
    if (!kitchen.bowl.noodle)
      return message("先把煮好的面捞进碗里，再放配菜。");
    if (item === "生鸡蛋") return message("鸡蛋要先拖到右边煎锅里煎熟哦。");
    if (source === "pan") {
      const status = doneness(kitchen.pan.seconds, "egg");
      if (status !== "ready")
        return message(
          status === "raw"
            ? "蛋白还没有凝固，再等到 5 秒。"
            : "鸡蛋焦了，拖进回收桶再煎一个吧。",
        );
    }
    if (kitchen.bowl.toppings.includes(item))
      return message("这份配菜已经放过了。");
    kitchen.bowl.toppings.push(item);
    if (source === "pan") kitchen.pan = null;
    message(`加好${item}了。做好后，把整碗面拖给猫咪。`);
    sound(700);
    return;
  }
  if (source === "bowl" && target === "customer") {
    if (!matchesOrder(kitchen.bowl, order)) {
      speech(
        "咦，我想要的是" +
          order.noodle +
          "，加" +
          order.toppings.join("、") +
          "。",
      );
      message("订单还没对上；少了可以补，多了或面型不对可回收重做。");
      return;
    }
    const tip = order.limit === Infinity || elapsed < order.limit * 0.6 ? 5 : 0;
    const reward = 20 + order.toppings.length * 5 + tip;
    profile.coins += reward;
    profile.served++;
    save();
    updateHUD();
    flash = 2;
    kitchen.bowl = { noodle: null, toppings: [] };
    speech(order.thanks);
    message(`热汤送达！收到 ${reward} 金币${tip ? "（含 5 金币小费）" : ""}。`);
    transition = 4;
    sound(880, 0.25);
    return;
  }
  message("面条进汤锅，生蛋进煎锅，熟食和配菜放进面碗。");
}
function nextCustomer() {
  transition = 0;
  kitchen = freshKitchen();
  order = makeOrder(profile.served, profile.difficulty);
  elapsed = 0;
  updateHUD();
  speech(order.intro);
}
// 后台不追赶时间；前台使用真实帧间隔，避免帧率影响火候。
function frame(now) {
  const dt = Math.max(0, (now - last) / 1000);
  last = now;
  if (!blocked()) {
    clock += dt;
    if (transition > 0) {
      transition -= dt;
      if (transition <= 0) nextCustomer();
    } else {
      elapsed += dt;
      for (const key of ["pot", "pan"])
        // 爪爪拿起的食物已经离火，不能在拖到碗的途中继续煮坏。
        // 取消拖动或放回原处后，drag 清空，原来的火候继续累计。
        if (kitchen[key] && drag?.source !== key) kitchen[key].seconds += dt;
      if (elapsed > order.limit) {
        speech("今晚要赶末班车啦，下次再来吃。");
        message("客人先走了。别灰心，下一碗重新开始。");
        transition = 4;
      }
      if (
        profile.sound &&
        (kitchen.pot || kitchen.pan) &&
        clock - lastBubble > 0.8
      ) {
        sound(kitchen.pan ? 100 + Math.random() * 120 : 180, 0.06, "triangle");
        lastBubble = clock;
      }
    }
    flash = Math.max(0, flash - dt);
  }
  const remaining =
    order.limit === Infinity
      ? 100
      : Math.max(0, 100 * (1 - elapsed / order.limit));
  $("patienceBar").style.width = remaining + "%";
  drawScene(ctx, {
    kitchen,
    order,
    time: profile.animation ? clock : 0,
    drag,
    hover,
    items: profile.items,
    flash,
    transition,
  });
  requestAnimationFrame(frame);
}
document.addEventListener("visibilitychange", () => {
  last = performance.now();
  drag = null;
});
updateHUD();
speech(order.intro);
requestAnimationFrame(frame);
