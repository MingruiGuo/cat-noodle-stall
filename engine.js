// 火候只看游戏内经过的时间，弹窗和后台标签页不会偷偷把面煮坏。
export const NOODLES = [
  "Yangchun",
  "Rice noodles",
  "Thin noodles",
  "Wide noodles",
];
export const TOPPINGS = ["Scallions", "Greens", "Beef", "Fried egg"];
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
      noodle: "Yangchun",
      toppings: ["Scallions"],
      name: "Ginger",
      color: "#cb905b",
      intro: "A chilly night calls for Yangchun noodles with scallions.",
      thanks: "Purr... warm all the way to the tip of my tail.",
    },
    {
      noodle: "Rice noodles",
      toppings: ["Greens", "Fried egg"],
      name: "Snowy",
      color: "#e9dac5",
      intro: "One sunny egg, please. Round as the moon!",
      thanks: "I ate the moon! See you tomorrow.",
    },
    {
      noodle: "Wide noodles",
      toppings: ["Beef", "Scallions"],
      name: "Soot",
      color: "#666474",
      intro: "Just finished my shift. Wide noodles would make my night.",
      thanks: "A long day feels a little lighter now. Thank you.",
    },
    {
      noodle: "Thin noodles",
      toppings: ["Greens"],
      name: "Bean",
      color: "#b8a390",
      intro: "I followed that lovely smell down the alley.",
      thanks: "Hot noodles, a soft breeze. My kind of evening.",
    },
  ];
  const base = recipes[index % recipes.length];
  const toppings = [...base.toppings];
  if (difficulty === "busy" && !toppings.includes("Fried egg"))
    toppings.push("Fried egg");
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
