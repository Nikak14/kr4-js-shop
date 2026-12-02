(function () {
  const CART_KEY = "sixTwentyCart";
  const FAVORITES_KEY = "sixTwentyFavorites";

  const read = (key) => {
    try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; }
  };
  const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
  const productById = (id) => (window.PASTRY_PRODUCTS || []).find((item) => item.id === id);

  const cart = {
    items: () => read(CART_KEY),
    add(id, quantity = 1) {
      const items = read(CART_KEY);
      const existing = items.find((item) => item.id === id);
      if (existing) existing.quantity += quantity;
      else items.push({ id, quantity });
      write(CART_KEY, items);
      document.dispatchEvent(new CustomEvent("cart:changed"));
    },
    set(id, quantity) {
      const items = read(CART_KEY).filter((item) => item.id !== id);
      if (quantity > 0) items.push({ id, quantity });
      write(CART_KEY, items);
      document.dispatchEvent(new CustomEvent("cart:changed"));
    },
    remove(id) { this.set(id, 0); },
    clear() { write(CART_KEY, []); document.dispatchEvent(new CustomEvent("cart:changed")); },
    count() { return read(CART_KEY).reduce((sum, item) => sum + item.quantity, 0); },
    total() { return read(CART_KEY).reduce((sum, item) => sum + (productById(item.id)?.price || 0) * item.quantity, 0); },
    detailed() { return read(CART_KEY).map((item) => ({ ...item, product: productById(item.id) })).filter((item) => item.product); }
  };

  const favorites = {
    items: () => read(FAVORITES_KEY),
    has: (id) => read(FAVORITES_KEY).includes(id),
    toggle(id) {
      const items = read(FAVORITES_KEY);
      const next = items.includes(id) ? items.filter((item) => item !== id) : [...items, id];
      write(FAVORITES_KEY, next);
      document.dispatchEvent(new CustomEvent("favorites:changed", { detail: { id } }));
      return next.includes(id);
    }
  };

  window.PastryCart = cart;
  window.PastryFavorites = favorites;
})();
