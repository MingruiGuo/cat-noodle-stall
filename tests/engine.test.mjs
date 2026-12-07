import test from "node:test";
import assert from "node:assert/strict";
import { doneness, matchesOrder, makeOrder } from "../engine.js";
test("Noodles are ready from 10 through 15 seconds", () => {
  assert.equal(doneness(9.999), "raw");
  assert.equal(doneness(10), "ready");
  assert.equal(doneness(15), "ready");
  assert.equal(doneness(15.001), "burnt");
});
test("Eggs have their own cooking window", () => {
  assert.equal(doneness(4.9, "egg"), "raw");
  assert.equal(doneness(5, "egg"), "ready");
  assert.equal(doneness(9, "egg"), "ready");
  assert.equal(doneness(9.01, "egg"), "burnt");
});
test("Orders require matching noodles and exact toppings", () => {
  const order = makeOrder(0, "relaxed");
  assert.ok(
    matchesOrder({ noodle: "Yangchun", toppings: ["Scallions"] }, order),
  );
  assert.ok(
    !matchesOrder({ noodle: "Rice noodles", toppings: ["Scallions"] }, order),
  );
  assert.ok(
    !matchesOrder(
      { noodle: "Yangchun", toppings: ["Scallions", "Beef"] },
      order,
    ),
  );
  assert.ok(!matchesOrder({ noodle: "Yangchun", toppings: [] }, order));
});
test("Cozy mode has unlimited patience; difficulty never mutates recipes", () => {
  assert.equal(makeOrder(0, "relaxed").limit, Infinity);
  assert.equal(makeOrder(1, "normal").limit, 90);
  assert.equal(makeOrder(0, "busy").limit, 50);
  assert.ok(makeOrder(0, "busy").toppings.includes("Fried egg"));
  assert.deepEqual(makeOrder(0, "relaxed").toppings, ["Scallions"]);
});
