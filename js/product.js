(function () {
  const detail = document.querySelector("[data-product-detail]");
  if (detail) {
    const id = new URLSearchParams(location.search).get("id") || "berry-layer-cake";
    const product = window.PASTRY_PRODUCTS.find((item) => item.id === id) || window.PASTRY_PRODUCTS[0];
    document.title = `${product.name} — Шесть двадцать`;
    detail.querySelector("[data-product-name]").textContent = product.name;
    detail.querySelectorAll("[data-product-category]").forEach((node) => { node.textContent = product.category; });
    detail.querySelector("[data-product-description]").textContent = product.short;
    detail.querySelector("[data-product-price]").textContent = `${product.price.toLocaleString("ru-RU")} ₽`;
    detail.querySelectorAll("[data-product-weight]").forEach((node) => { node.textContent = product.weight; });
    detail.querySelector("[data-product-ingredients]").textContent = product.ingredients;
    detail.querySelector("[data-product-allergens]").textContent = product.allergens;
    const image = detail.querySelector("[data-product-image]");
    image.src = `images/${product.image}-960.jpg`; image.srcset = `images/${product.image}-480.jpg 480w, images/${product.image}-960.jpg 960w`; image.alt = product.name;
    const add = detail.querySelector("[data-product-add]");
    add.addEventListener("click", () => { window.PastryCart.add(product.id); window.showToast?.("Товар добавлен в корзину"); });
    detail.querySelector("[data-product-favorite]").addEventListener("click", (event) => {
      const active = window.PastryFavorites.toggle(product.id); event.currentTarget.setAttribute("aria-pressed", active); event.currentTarget.textContent = active ? "В избранном" : "В избранное";
    });
  }

  const cartRoot = document.querySelector("[data-cart-root]");
  if (cartRoot) {
    const renderCart = () => {
      const items = window.PastryCart.detailed();
      const list = cartRoot.querySelector("[data-cart-list]");
      const empty = cartRoot.querySelector("[data-cart-empty]");
      empty.hidden = items.length > 0;
      list.innerHTML = items.map(({ product, quantity }) => `<article class="cart-item">
        <img src="images/${product.image}-480.jpg" width="480" height="480" alt="${product.name}">
        <div><h2><a href="product.html?id=${product.id}">${product.name}</a></h2><p>${product.short}</p><strong>${product.price.toLocaleString("ru-RU")} ₽</strong></div>
        <label>Количество <input type="number" min="1" max="20" value="${quantity}" data-cart-quantity="${product.id}"></label>
        <button class="text-button" type="button" data-cart-remove="${product.id}">Удалить</button>
      </article>`).join("");
      cartRoot.querySelector("[data-cart-total]").textContent = `${window.PastryCart.total().toLocaleString("ru-RU")} ₽`;
      cartRoot.querySelector("[data-cart-checkout]").toggleAttribute("aria-disabled", items.length === 0);
      list.querySelectorAll("[data-cart-quantity]").forEach((input) => input.addEventListener("change", () => window.PastryCart.set(input.dataset.cartQuantity, Number(input.value))));
      list.querySelectorAll("[data-cart-remove]").forEach((button) => button.addEventListener("click", () => window.PastryCart.remove(button.dataset.cartRemove)));
    };
    document.addEventListener("cart:changed", renderCart); renderCart();
  }

  const calculator = document.querySelector("[data-cake-calculator]");
  if (calculator) {
    const servings = calculator.querySelector("[data-servings]");
    const result = calculator.querySelector("[data-calculator-result]");
    const calculate = () => { const count = Number(servings.value); const weight = Math.max(1, Math.ceil(count / 8 * 10) / 10); result.textContent = `${weight.toFixed(1).replace(".", ",")} кг · от ${(weight * 3400).toLocaleString("ru-RU")} ₽`; };
    servings.addEventListener("input", calculate); calculate();
  }
})();
