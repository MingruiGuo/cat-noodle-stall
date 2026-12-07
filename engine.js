// 火候只看游戏内经过的时间，弹窗和后台标签页不会偷偷把面煮坏。
export const NOODLES = ["阳春面", "米线", "细面", "宽面"];
export const TOPPINGS = ["葱花", "青菜", "牛肉", "煎蛋"];
export function doneness(seconds, kind = "noodle") {
  const [ready, burnt] = kind === "egg" ? [5, 9] : [10, 15];
  return seconds > burnt ? "burnt" : seconds >= ready ? "ready" : "raw";
}
export function matchesOrder(bowl, order) {
  return (
    bowl.noodle === order.noodle &&
    bowl.toppings.length === order.toppings.length &&
    order.toppings.every((t) => bowl.toppings.includes(t))
  );
}
export function makeOrder(index, difficulty) {
  const recipes = [
    {
      noodle: "阳春面",
      toppings: ["葱花"],
      name: "阿橘",
      color: "#cb905b",
      intro: "今晚有点凉，想吃碗葱香的阳春面。",
      thanks: "呼噜……这一口，暖到尾巴尖了。",
    },
    {
      noodle: "米线",
      toppings: ["青菜", "煎蛋"],
      name: "小雪",
      color: "#e9dac5",
      intro: "老板，想要一颗圆圆的煎蛋，像月亮那样。",
      thanks: "把月亮吃掉啦！明天还来找你。",
    },
    {
      noodle: "宽面",
      toppings: ["牛肉", "葱花"],
      name: "煤球",
      color: "#666474",
      intro: "刚下夜班。来碗宽面，多一点幸福感。",
      thanks: "今天的辛苦，都被这碗面接住了。",
    },
    {
      noodle: "细面",
      toppings: ["青菜"],
      name: "豆豆",
      color: "#b8a390",
      intro: "在巷子里散步，闻着香味就过来了。",
      thanks: "你煮面，我听风。这样的晚上真好。",
    },
  ];
  const base = recipes[index % recipes.length];
  const toppings = [...base.toppings];
  if (difficulty === "busy" && !toppings.includes("煎蛋"))
    toppings.push("煎蛋");
  return {
    ...base,
    toppings,
    limit:
      difficulty === "relaxed" ? Infinity : difficulty === "normal" ? 90 : 50,
  };
}
export function freshKitchen() {
  return { pot: null, pan: null, bowl: { noodle: null, toppings: [] } };
}
