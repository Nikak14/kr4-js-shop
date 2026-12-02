(function () {
  "use strict";
  const { formatPrice } = window.PastryUtils;
  const cart = window.PastryCart;
  const detail = document.querySelector("[data-product-detail]");
  if (detail) {
    const id = new URLSearchParams(location.search).get("id") || "berry-layer-cake";
    const product = window.PASTRY_PRODUCTS.find((item) => item.id === id);
    if (!product) {
      detail.innerHTML = '<section class="section wrap"><h1>Десерт не найден</h1><p>Возможно, ссылка устарела. Выберите десерт в коллекции.</p><a class="button" href="catalog.html">Открыть каталог</a></section>';
    } else {
      document.title = `${product.name} — Шесть двадцать`;
      detail.querySelector("[data-product-name]").textContent = product.name;
      detail.querySelectorAll("[data-product-category]").forEach((node) => { node.textContent = product.category; });
      detail.querySelector("[data-product-description]").textContent = product.short;
      detail.querySelector("[data-product-price]").textContent = formatPrice(product.price);
      detail.querySelectorAll("[data-product-weight]").forEach((node) => { node.textContent = product.weight; });
      detail.querySelector("[data-product-ingredients]").textContent = product.ingredients;
      detail.querySelector("[data-product-allergens]").textContent = product.allergens;
      const image = detail.querySelector("[data-product-image]");
      image.src = `images/${product.image}-960.jpg`; image.srcset = `images/${product.image}-480.jpg 480w, images/${product.image}-960.jpg 960w`; image.alt = product.name;
      detail.querySelector("[data-product-add]").addEventListener("click", () => { window.showToast?.(cart.add(product.id) ? "Товар добавлен в корзину" : "Не больше 20 штук одного товара"); });
      const favorite = detail.querySelector("[data-product-favorite]");
      const syncFavorite = () => { const active = window.PastryFavorites.has(product.id); favorite.setAttribute("aria-pressed", active); favorite.textContent = active ? "В избранном" : "В избранное"; };
      favorite.addEventListener("click", () => { const active = window.PastryFavorites.toggle(product.id); window.showToast?.(active ? "Добавлено в избранное" : "Удалено из избранного"); });
      document.addEventListener("favorites:changed", syncFavorite); syncFavorite();
    }
  }
  const cartRoot = document.querySelector("[data-cart-root]");
  if (cartRoot) {
    const list = cartRoot.querySelector("[data-cart-list]");
    const promoForm = cartRoot.querySelector("[data-promo-form]");
    const promoInput = promoForm.querySelector("input");
    const promoMessage = cartRoot.querySelector("[data-promo-message]");
    const checkout = cartRoot.querySelector("[data-cart-checkout]");
    function renderCart() {
      const items = cart.detailed();
      const focused = document.activeElement;
      const focusedId = focused?.dataset?.cartQuantity;
      cartRoot.querySelector("[data-cart-empty]").hidden = items.length > 0;
      list.innerHTML = items.map(({ product, quantity }) => `<article class="cart-item">
        <img src="images/${product.image}-480.jpg" width="480" height="480" alt="${product.name}">
        <div><h2><a href="product.html?id=${product.id}">${product.name}</a></h2><p>${product.short}</p><span>${formatPrice(product.price)} за шт.</span><p class="cart-line-total">Сумма: ${formatPrice(product.price * quantity)}</p></div>
        <label for="quantity-${product.id}">Количество <input id="quantity-${product.id}" type="number" min="1" max="20" step="1" value="${quantity}" data-cart-quantity="${product.id}" aria-label="Количество: ${product.name}"></label>
        <button class="text-button" type="button" data-cart-remove="${product.id}" aria-label="Удалить ${product.name}">Удалить</button></article>`).join("");
      cartRoot.querySelector("[data-cart-subtotal]").textContent = formatPrice(cart.subtotal());
      cartRoot.querySelector("[data-cart-discount]").textContent = `−${formatPrice(cart.discount())}`;
      cartRoot.querySelector("[data-cart-total]").textContent = formatPrice(cart.total());
      checkout.setAttribute("aria-disabled", String(!items.length));
      checkout.tabIndex = items.length ? 0 : -1;
      cartRoot.querySelector("[data-cart-clear]").disabled = !items.length;
      cartRoot.querySelector("[data-promo-remove]").hidden = !cart.promo();
      promoInput.value = cart.promo();
      promoInput.removeAttribute("aria-invalid");
      const info = cart.promoInfo();
      promoMessage.textContent = info.code ? info.eligible ? `Промокод ${info.code}: скидка ${info.percent}%.` : `Промокод ${info.code} сохранён, но скидка действует от ${formatPrice(info.minimum)} при непустой корзине.` : "";
      if (focusedId) list.querySelector(`[data-cart-quantity="${focusedId}"]`)?.focus({ preventScroll: true });
    }
    list.addEventListener("change", (event) => { if (event.target.matches("[data-cart-quantity]")) cart.set(event.target.dataset.cartQuantity, event.target.value); });
    list.addEventListener("click", (event) => {
      const button = event.target.closest("[data-cart-remove]");
      if (!button) return;
      cart.remove(button.dataset.cartRemove);
      window.showToast?.("Товар удалён");
      (list.querySelector("[data-cart-remove]") || cartRoot.querySelector("[data-cart-empty] a"))?.focus({ preventScroll: true });
    });
    checkout.addEventListener("click", (event) => { if (!cart.count()) { event.preventDefault(); window.showToast?.("Добавьте товары в корзину"); } });
    promoForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const response = cart.applyPromo(promoInput.value);
      promoMessage.textContent = response.message;
      promoInput.setAttribute("aria-invalid", String(!response.ok));
    });
    cartRoot.querySelector("[data-promo-remove]").addEventListener("click", () => { cart.removePromo(); promoInput.focus(); });
    document.addEventListener("cart:changed", renderCart); renderCart();
  }
  document.querySelectorAll("[data-cake-calculator]").forEach((calculator) => {
    const servings = calculator.querySelector("[data-servings]");
    const result = calculator.querySelector("[data-calculator-result]");
    const calculate = () => {
      const count = Number(servings.value);
      const weight = Math.max(1, Math.ceil(count / 8 * 10) / 10);
      calculator.querySelector("label strong").textContent = count;
      result.textContent = `${weight.toFixed(1).replace(".", ",")} кг · от ${formatPrice(weight * 3400)}`;
    };
    servings.addEventListener("input", calculate); calculate();
  });
})();
