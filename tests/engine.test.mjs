import test from "node:test";
import assert from "node:assert/strict";
import { doneness, matchesOrder, makeOrder } from "../engine.js";
test("面条仅在10至15秒可吃，边界包含15秒", () => {
  assert.equal(doneness(9.999), "raw");
  assert.equal(doneness(10), "ready");
  assert.equal(doneness(15), "ready");
  assert.equal(doneness(15.001), "burnt");
});
test("煎蛋有独立火候", () => {
  assert.equal(doneness(4.9, "egg"), "raw");
  assert.equal(doneness(5, "egg"), "ready");
  assert.equal(doneness(9, "egg"), "ready");
  assert.equal(doneness(9.01, "egg"), "burnt");
});
test("订单要求面型和配菜一致，额外配菜也不算完成", () => {
  const order = makeOrder(0, "relaxed");
  assert.ok(matchesOrder({ noodle: "阳春面", toppings: ["葱花"] }, order));
  assert.ok(!matchesOrder({ noodle: "米线", toppings: ["葱花"] }, order));
  assert.ok(
    !matchesOrder({ noodle: "阳春面", toppings: ["葱花", "牛肉"] }, order),
  );
  assert.ok(!matchesOrder({ noodle: "阳春面", toppings: [] }, order));
});
test("悠闲无限等待，其他难度计时且不会修改原菜单", () => {
  assert.equal(makeOrder(0, "relaxed").limit, Infinity);
  assert.equal(makeOrder(1, "normal").limit, 90);
  assert.equal(makeOrder(0, "busy").limit, 50);
  assert.ok(makeOrder(0, "busy").toppings.includes("煎蛋"));
  assert.deepEqual(makeOrder(0, "relaxed").toppings, ["葱花"]);
});
