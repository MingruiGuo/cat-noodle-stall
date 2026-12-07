import test from "node:test";
import assert from "node:assert/strict";
import { findDropTarget } from "../interaction.js";
import { zones } from "../scene.js";
const target = (x, y, source, item) =>
  findDropTarget({ x, y }, { source, item }, zones)?.id;
test("noodles and toppings snap to the bowl 30 pixels outside each edge", () => {
  for (const [x, y] of [
    [412, 470],
    [634, 470],
    [522, 378],
    [522, 561],
  ]) {
    assert.equal(target(x, y, "scallion", "Scallions"), "bowl");
  }
  assert.equal(target(634, 470, "pot", "Yangchun"), "bowl");
  assert.equal(target(522, 570, "pot", "Yangchun"), undefined);
});
test("noodles and raw eggs snap only to their intended cooking vessels", () => {
  assert.equal(target(200, 380, "noodle0", "Yangchun"), "pot");
  assert.equal(target(705, 320, "egg", "Raw egg"), "pan");
  assert.equal(target(522, 455, "egg", "Raw egg"), undefined);
});
test("source and scrap bin remain precise so nearby drops never discard food", () => {
  assert.equal(target(400, 400, "pot", "Yangchun"), "pot");
  assert.equal(target(660, 545, "pot", "Yangchun"), undefined);
  assert.equal(target(710, 545, "pot", "Yangchun"), "trash");
});
