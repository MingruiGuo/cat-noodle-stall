import {
  NOODLES,
  TOPPINGS,
  doneness,
  matchesOrder,
  makeOrder,
  freshKitchen,
} from "./engine.js";
import { drawScene, zones } from "./scene.js";
import { findDropTarget } from "./interaction.js";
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
    message("Saving is unavailable, but you can keep cooking.");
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
  $("customerName").textContent = order.name + "’s order";
  $("orderTitle").textContent = order.noodle;
  $("orderExtras").textContent = "＋ " + order.toppings.join(" · ");
  $("modeLabel").textContent =
    order.limit === Infinity
      ? "Cozy mode · Take your time"
      : `${order.limit}s per order · Find your rhythm`;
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
  $("pauseButton").textContent = paused ? "Resume" : "Pause";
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
      ? "On your stall"
      : (button.dataset.item === "plant" ? "60" : "100") + " coins";
  }
  $("shopMessage").textContent = `Your coin jar holds ${profile.coins} coins.`;
}
for (const button of document.querySelectorAll(".buy"))
  button.onclick = () => {
    const item = button.dataset.item,
      price = item === "plant" ? 60 : 100;
    if (profile.items.includes(item)) return;
    if (profile.coins < price) {
      $("shopMessage").textContent =
        "Not quite enough coins. A few more happy cats will help!";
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
  else if (z.id === "pan" && kitchen.pan) item = "Fried egg";
  else if (z.id === "bowl" && kitchen.bowl.noodle) item = "Noodle bowl";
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
  const target = findDropTarget(point(event), held, zones);
  if (target) drop(held, target.id);
  else
    message(
      "Missed the bowl! Food is back where it was. Aim at the bowl and release.",
    );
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
    message("All cleared. No worries, the next bowl will be just right.");
    sound(180);
    return;
  }
  if (
    NOODLES.includes(item) &&
    source.startsWith("noodle") &&
    target === "pot"
  ) {
    if (kitchen.pot)
      return message("The pot is busy. Lift out these noodles first.");
    kitchen.pot = { noodle: item, seconds: 0 };
    message(`${item} in the pot! Lift out at 10–15 seconds.`);
    sound(440);
    return;
  }
  if (item === "Raw egg" && target === "pan") {
    if (kitchen.pan) return message("There is already an egg in the pan.");
    kitchen.pan = { seconds: 0 };
    message("Sizzle... fry for 5–9 seconds for a sunny egg.");
    sound(140, 0.3, "sawtooth");
    return;
  }
  if (source === "pot" && target === "bowl") {
    const status = doneness(kitchen.pot.seconds);
    if (status === "raw")
      return message(
        "Still raw. Let the noodles cook for at least 10 seconds.",
      );
    if (status === "burnt")
      return message(
        "Overcooked! Drag these noodles to the scrap bin and try again.",
      );
    if (kitchen.bowl.noodle)
      return message(
        "There are noodles in this bowl already. Finish this one first.",
      );
    kitchen.bowl.noodle = kitchen.pot.noodle;
    kitchen.pot = null;
    message("Noodles lifted! Add the toppings on the order ticket.");
    sound(620);
    return;
  }
  if (target === "bowl" && (TOPPINGS.includes(item) || item === "Raw egg")) {
    if (!kitchen.bowl.noodle)
      return message("Put cooked noodles in the bowl before adding toppings.");
    if (item === "Raw egg")
      return message("Fry the egg in the pan on the right first.");
    if (source === "pan") {
      const status = doneness(kitchen.pan.seconds, "egg");
      if (status !== "ready")
        return message(
          status === "raw"
            ? "The egg is still raw. Fry it for at least 5 seconds."
            : "The egg is burnt. Drop it in the scrap bin and fry another.",
        );
    }
    if (kitchen.bowl.toppings.includes(item))
      return message("That topping is already in the bowl.");
    kitchen.bowl.toppings.push(item);
    if (source === "pan") kitchen.pan = null;
    message(`Added ${item}. When ready, drag the bowl to your guest.`);
    sound(700);
    return;
  }
  if (source === "bowl" && target === "customer") {
    if (!matchesOrder(kitchen.bowl, order)) {
      speech(
        "Oh, I ordered " +
          order.noodle +
          " with " +
          order.toppings.join(", ") +
          "。",
      );
      message(
        "Not quite the order. Add missing toppings, or scrap the bowl to start over.",
      );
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
    message(
      `Dinner served! +${reward} coins${tip ? " (includes a 5-coin tip)" : ""}.`,
    );
    transition = 4;
    sound(880, 0.25);
    return;
  }
  message(
    "Noodles go in the pot, raw eggs in the pan, cooked food and toppings in the bowl.",
  );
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
        speech("My last bus is coming. I will visit another night!");
        message("Your guest had to leave. A fresh bowl, a fresh start.");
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
