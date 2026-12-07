// 拿起食材仍要求点在原物件上；放下时给目标留出更宽的容错范围。
export const DROP_PADDING = 36;
const contains = (point, zone, padding = 0) =>
  point.x >= zone.x - padding &&
  point.x <= zone.x + zone.w + padding &&
  point.y >= zone.y - padding &&
  point.y <= zone.y + zone.h + padding;

export function findDropTarget(point, held, zones) {
  // 回收桶保持原尺寸，不能因为扩大判定而误扔掉一份面。
  const trash = zones.find((zone) => zone.id === "trash");
  if (trash && contains(point, trash)) return trash;
  const source = zones.find((zone) => zone.id === held.source);
  if (source && contains(point, source)) return source;
  let targetId;
  if (held.source.startsWith("noodle")) targetId = "pot";
  else if (held.item === "Raw egg") targetId = "pan";
  else if (held.source === "bowl") targetId = "customer";
  else targetId = "bowl";
  const target = zones.find((zone) => zone.id === targetId);
  return target && contains(point, target, DROP_PADDING) ? target : null;
}
