import { base44 } from "@/api/base44Client";

export const ORDER_ITEM_LOAD_TIMEOUT_MS = 7000;

function getLinkId(field) {
  if (field == null) return null;

  if (typeof field === "string" || typeof field === "number") return String(field);

  if (typeof field === "object") {
    const v = field.id ?? field._id ?? field.value ?? null;

    if (typeof v === "string" || typeof v === "number") return String(v);

    if (v && typeof v === "object") {
      const vv = v.id ?? v._id ?? null;
      if (typeof vv === "string" || typeof vv === "number") return String(vv);
    }
  }

  return null;
}

function getOrderItemsQueryState(result, enabled, itemsForOrder) {
  if (!enabled) return { status: "idle", items: [] };
  if (!result) return { status: "loading", items: [] };
  if (result.isError) return { status: "error", items: [] };
  if (result.isSuccess || Array.isArray(result.data)) {
    const items = Array.isArray(itemsForOrder) ? itemsForOrder : [];
    return { status: items.length > 0 ? "ready" : "empty", items };
  }
  if (result.isLoading || result.isFetching || result.isPending) return { status: "loading", items: [] };
  return { status: "empty", items: [] };
}

export function getOrderRecordId(order) {
  return getLinkId(order?.id) || getLinkId(order?._id);
}

function withTimeout(promise, timeoutMs, label) {
  let timerId;
  const timeout = new Promise((_, reject) => {
    timerId = setTimeout(() => reject(new Error(`${label} timed out`)), timeoutMs);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timerId));
}

export async function loadOrderItemsForOrders(orderIds) {
  const ids = Array.from(new Set((orderIds || []).filter(Boolean)));
  if (ids.length === 0) return [];

  try {
    const result = await withTimeout(
      base44.entities.OrderItem.filter({ order: { $in: ids } }),
      ORDER_ITEM_LOAD_TIMEOUT_MS,
      "OrderItem grouped load"
    );
    if (Array.isArray(result)) return result;
  } catch (groupedError) {
    console.warn("[SOM] grouped OrderItem load failed; falling back to per-order load", groupedError);
  }

  const results = await Promise.allSettled(
    ids.map((orderId) => withTimeout(
      base44.entities.OrderItem.filter({ order: orderId }),
      ORDER_ITEM_LOAD_TIMEOUT_MS,
      `OrderItem load ${orderId}`
    ))
  );
  const items = [];
  const rejected = [];

  results.forEach((result) => {
    if (result.status === "fulfilled" && Array.isArray(result.value)) {
      items.push(...result.value);
    } else if (result.status === "rejected") {
      rejected.push(result.reason);
    }
  });

  if (rejected.length === ids.length) {
    throw rejected[0] || new Error("OrderItem load failed");
  }
  return items;
}

export function buildOrderItemsStateMap(orders, query, enabled, timedOut = false) {
  const itemsMap = {};
  if (Array.isArray(query?.data)) {
    query.data.forEach((item) => {
      const orderId = getLinkId(item.order);
      if (!orderId) return;
      if (!itemsMap[orderId]) itemsMap[orderId] = [];
      itemsMap[orderId].push(item);
    });
  }

  const stateMap = {};
  (orders || []).forEach((order) => {
    const orderId = getOrderRecordId(order);
    if (!orderId) return;
    const state = getOrderItemsQueryState(query, enabled, itemsMap[orderId] || []);
    stateMap[orderId] = timedOut && (state.status === "idle" || state.status === "loading")
      ? { status: "error", items: [] }
      : state;
  });
  return stateMap;
}
