import { SHOP_ITEMS, CATS } from "@/lib/brainShopData";

const OVERRIDE_KEY = "shop_overrides_v1";

function loadOverrides() {
  try {
    return JSON.parse(localStorage.getItem(OVERRIDE_KEY) || "{}");
  } catch {
    return {};
  }
}

export function getShopItems() {
  const overrides = loadOverrides();
  return SHOP_ITEMS.map((item) => {
    const ov = overrides[item.id];
    return ov ? { ...item, ...ov } : item;
  });
}

export function saveOverride(id, fields) {
  const overrides = loadOverrides();
  overrides[id] = { ...(overrides[id] || {}), ...fields };
  localStorage.setItem(OVERRIDE_KEY, JSON.stringify(overrides));
}

export function resetOverrides() {
  localStorage.removeItem(OVERRIDE_KEY);
}

export { CATS };