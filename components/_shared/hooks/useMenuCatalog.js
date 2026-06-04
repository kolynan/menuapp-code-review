// components/_shared/hooks/useMenuCatalog.js
//
// Shared React Query hooks для menu catalog data (dishes + categories).
// Created S574 (BACKLOG #674) per Q-C1 LOCKED Discovery: refactor BEFORE Б6.2 UI
// implementation, иначе WaiterMenuPicker (Б6.2) дублирует Dish/Category fetch logic.
//
// First consumer: pages/PublicMenu/x.jsx (L2891-2904 inline useQuery → these hooks).
// Future consumers: pages/StaffOrdersMobile WaiterMenuPicker (Б6.2),
//   potentially DishAvailability + MenuTranslations + MenuDishes (out of scope S574).
//
// Design choices (validated by ССП+КП dual-GO review S574):
//   - Passthrough useQuery result (Option α): caller destructures whatever it needs
//     (data, isLoading, error, refetch, isFetching, dataUpdatedAt, etc).
//   - Hook self-guards via `enabled: !!partnerId`. Caller MUST pass `partner?.id`
//     (optional chain) when partner may not yet be loaded — hook stays disabled
//     until truthy, but does NOT crash-protect the caller's expression itself.
//   - retry: callers pass `{ retry: shouldRetry }` from their own module-scope
//     predicate (Option γ — no shouldRetry duplication; caller owns retry policy).
//   - staleTime: NOT set — preserve current PublicMenu behavior. Caller can
//     override via options if needed in future.
//   - Cache keys MUST be exact: `["dishes", partnerId]` and `["categories", partnerId]`.
//     ⚠️ DO NOT "improve" the key shape (e.g. adding ["menu", "dishes", partnerId])
//     even though no current consumer invalidates these keys — silent breakage
//     trap для future invalidate calls.

import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

const isArchivedDish = (dish) =>
  !!dish?.description && dish.description.toLowerCase().includes(":::archived:::");

const getCatalogLinkId = (field) => {
  if (field == null) return null;
  if (typeof field === "string" || typeof field === "number") return String(field);

  if (typeof field === "object") {
    const value = field.id ?? field._id ?? field.value ?? null;
    if (typeof value === "string" || typeof value === "number") return String(value);
    if (value && typeof value === "object") {
      const nestedValue = value.id ?? value._id ?? null;
      if (typeof nestedValue === "string" || typeof nestedValue === "number") {
        return String(nestedValue);
      }
    }
  }

  return null;
};

const getCategoryId = (category) =>
  getCatalogLinkId(category?.id ?? category?._id ?? category);

const sortCategoriesByOrder = (categories) =>
  (categories || [])
    .map((category, index) => ({ category, index }))
    .sort((a, b) => {
      const bySortOrder = (a.category?.sort_order || 0) - (b.category?.sort_order || 0);
      return bySortOrder || a.index - b.index;
    })
    .map(({ category }) => category);

export function isHallDishAvailableForGuest(dish, categoriesMap) {
  if (!dish) return false;
  if (isArchivedDish(dish)) return false;
  if (dish.enabled_hall === false) return false;
  if (!dish.name?.trim()) return false;
  if (dish.price == null || dish.price < 0) return false;

  const categoryId = getCatalogLinkId(dish.category);
  if (categoryId && categoriesMap) {
    const category = categoriesMap.get(String(categoryId));
    if (category && category.is_active === false) return false;
  }

  return true;
}

export function buildHallMenuProjection(dishes = [], categories = []) {
  const categoriesMap = new Map(
    (categories || [])
      .map((category) => [getCategoryId(category), category])
      .filter(([categoryId]) => categoryId)
  );
  const sortedCategories = sortCategoriesByOrder(categories || []);
  const categoryIds = new Set(sortedCategories.map(getCategoryId).filter(Boolean));
  const availableDishes = (dishes || []).filter((dish) =>
    isHallDishAvailableForGuest(dish, categoriesMap)
  );
  const dishesByCategory = new Map();
  const uncategorizedDishes = [];

  availableDishes.forEach((dish) => {
    const categoryId = getCatalogLinkId(dish.category);
    if (!categoryId || !categoryIds.has(categoryId)) {
      uncategorizedDishes.push(dish);
      return;
    }

    if (!dishesByCategory.has(categoryId)) {
      dishesByCategory.set(categoryId, []);
    }
    dishesByCategory.get(categoryId).push(dish);
  });

  const visibleCategories = sortedCategories.filter((category) => {
    const categoryId = getCategoryId(category);
    return categoryId && (dishesByCategory.get(categoryId) || []).length > 0;
  });

  return {
    dishes: availableDishes,
    categories: visibleCategories,
    dishesByCategory,
    uncategorizedDishes,
  };
}

/**
 * Fetch all dishes for a partner.
 *
 * @param {string|undefined} partnerId — pass `partner?.id` (optional chain)
 *   when partner may be undefined; hook is internally guarded.
 * @param {object} [options] — passthrough useQuery options. Common: `{ retry, staleTime }`.
 * @returns {object} raw useQuery result: { data, isLoading, error, refetch, ... }
 */
export function useMenuData(partnerId, options = {}) {
  return useQuery({
    queryKey: ["dishes", partnerId],
    enabled: !!partnerId,
    queryFn: () => base44.entities.Dish.filter({ partner: partnerId }),
    ...options,
  });
}

/**
 * Fetch all categories for a partner.
 *
 * @param {string|undefined} partnerId — pass `partner?.id` (optional chain).
 * @param {object} [options] — passthrough useQuery options.
 * @returns {object} raw useQuery result: { data, isLoading, error, refetch, ... }
 */
export function useCategories(partnerId, options = {}) {
  return useQuery({
    queryKey: ["categories", partnerId],
    enabled: !!partnerId,
    queryFn: () => base44.entities.Category.filter({ partner: partnerId }),
    ...options,
  });
}

// useDishAvailability deferred (BACKLOG #674 originally listed it; Discovery S574
// confirmed PublicMenu has NO existing stop-list / per-table availability logic
// to extract. Will be added when real availability business logic lands).
