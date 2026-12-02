(function () {
  "use strict";
  const { readStorage, writeStorage, calculateDiscount } = window.PastryUtils;
  const CART_KEY = "sixTwentyCart", FAVORITES_KEY = "sixTwentyFavorites", PROMO_KEY = "sixTwentyPromo";
  const productById = (id) => window.PASTRY_PRODUCTS.find((product) => product.id === id);
  const quantity = (value) => Number.isFinite(Number(value)) ? Math.max(1, Math.min(20, Math.floor(Number(value)))) : 1;
  function normalizeCart(value) {
    const normalized = [];
    if (!Array.isArray(value)) return normalized;
    value.forEach((item) => {
      if (!item || !productById(item.id)) return;
      const existing = normalized.find((entry) => entry.id === item.id);
      if (existing) existing.quantity = quantity(existing.quantity + quantity(item.quantity));
      else normalized.push({ id: item.id, quantity: quantity(item.quantity) });
    });
    return normalized;
  }
  const normalizeFavorites = (value) => Array.isArray(value) ? [...new Set(value.filter((id) => productById(id)))] : [];
  let items = normalizeCart(readStorage(CART_KEY, []));
  let saved = normalizeFavorites(readStorage(FAVORITES_KEY, []));
  const promos = { SIX20: { percent: 10, minimum: 0 }, SWEET15: { percent: 15, minimum: 2000 } };
  let promo = readStorage(PROMO_KEY, "");
  if (typeof promo !== "string" || !Object.hasOwn(promos, promo)) promo = "";
  const announce = (event) => document.dispatchEvent(new CustomEvent(event));
  function persist(key, value) {
    if (!writeStorage(key, value)) window.showToast?.("Хранилище недоступно. Изменения сохранятся только до закрытия страницы.");
  }
  function saveCart() { persist(CART_KEY, items); announce("cart:changed"); }
  const cart = {
    items: () => items.map((item) => ({ ...item })),
    add(id, value = 1) {
      if (!productById(id)) return false;
      const existing = items.find((item) => item.id === id);
      if (existing?.quantity === 20) return false;
      if (existing) existing.quantity = quantity(existing.quantity + quantity(value));
      else items.push({ id, quantity: quantity(value) });
      saveCart(); return true;
    },
    set(id, value) {
      if (!productById(id)) return;
      const existing = items.find((item) => item.id === id);
      if (existing) existing.quantity = quantity(value);
      saveCart();
    },
    remove(id) { items = items.filter((item) => item.id !== id); saveCart(); },
    clear() { items = []; promo = ""; persist(PROMO_KEY, promo); saveCart(); },
    count: () => items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal: () => items.reduce((sum, item) => sum + productById(item.id).price * item.quantity, 0),
    promo: () => promo,
    promoInfo() {
      const rule = promos[promo];
      const eligible = !!rule && this.subtotal() > 0 && this.subtotal() >= rule.minimum;
      return { code: promo, eligible, percent: eligible ? rule.percent : 0, minimum: rule?.minimum || 0 };
    },
    discount() { return calculateDiscount(this.subtotal(), this.promoInfo().percent); },
    total() { return this.subtotal() - this.discount(); },
    applyPromo(code) {
      const next = String(code).trim().toUpperCase();
      if (!Object.hasOwn(promos, next)) return { ok: false, message: "Такого промокода нет. Попробуйте SIX20 или SWEET15." };
      if (!this.count()) return { ok: false, message: "Сначала добавьте товары в корзину." };
      if (this.subtotal() < promos[next].minimum) return { ok: false, message: "SWEET15 действует от 2 000 ₽." };
      promo = next; persist(PROMO_KEY, promo); announce("cart:changed");
      return { ok: true, message: `Промокод ${promo} применён: скидка ${promos[promo].percent}%.` };
    },
    removePromo() { promo = ""; persist(PROMO_KEY, promo); announce("cart:changed"); },
    detailed: () => items.map((item) => ({ ...item, product: productById(item.id) }))
  };
  const favorites = {
    items: () => [...saved],
    has: (id) => saved.includes(id),
    toggle(id) {
      if (!productById(id)) return false;
      saved = saved.includes(id) ? saved.filter((item) => item !== id) : [...saved, id];
      persist(FAVORITES_KEY, saved); announce("favorites:changed");
      return saved.includes(id);
    }
  };
  addEventListener("storage", (event) => {
    if (event.key === CART_KEY || event.key === PROMO_KEY || event.key === null) {
      items = normalizeCart(readStorage(CART_KEY, []));
      const storedPromo = readStorage(PROMO_KEY, "");
      promo = typeof storedPromo === "string" && Object.hasOwn(promos, storedPromo) ? storedPromo : "";
      announce("cart:changed");
    }
    if (event.key === FAVORITES_KEY || event.key === null) { saved = normalizeFavorites(readStorage(FAVORITES_KEY, [])); announce("favorites:changed"); }
  });
  window.PastryCart = cart;
  window.PastryFavorites = favorites;
})();
