(function () {
  const grid = document.querySelector("[data-catalog-grid]");
  if (!grid) return;

  const search = document.querySelector("[data-catalog-search]");
  const category = document.querySelector("[data-catalog-category]");
  const sort = document.querySelector("[data-catalog-sort]");
  const result = document.querySelector("[data-catalog-result]");
  const template = document.querySelector("#product-card-template");
  const heartIcon = (filled = false) => `
    <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="${filled ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.8">
      <path d="M20.8 4.7a5.4 5.4 0 0 0-7.6 0L12 5.9l-1.2-1.2a5.4 5.4 0 0 0-7.6 7.6l1.2 1.2L12 21l7.6-7.5 1.2-1.2a5.4 5.4 0 0 0 0-7.6Z"/>
    </svg>`;

  const picture = (product) => `
    <picture>
      <source media="(min-width: 700px)" srcset="images/${product.image}-960.jpg 960w">
      <img src="images/${product.image}-480.jpg" srcset="images/${product.image}-480.jpg 480w, images/${product.image}-960.jpg 960w" sizes="(min-width: 1100px) 30vw, (min-width: 700px) 46vw, 92vw" width="960" height="960" loading="lazy" decoding="async" alt="${product.name}">
    </picture>`;

  function render() {
    const term = (search?.value || "").trim().toLowerCase();
    const selected = category?.value || "Все";
    const order = sort?.value || "default";
    let products = window.PASTRY_PRODUCTS.filter((item) => {
      const byCategory = selected === "Все" || item.category === selected;
      const byTerm = !term || `${item.name} ${item.short} ${item.category}`.toLowerCase().includes(term);
      return byCategory && byTerm;
    });
    if (order === "price-asc") products = [...products].sort((a, b) => a.price - b.price);
    if (order === "price-desc") products = [...products].sort((a, b) => b.price - a.price);
    if (order === "name") products = [...products].sort((a, b) => a.name.localeCompare(b.name, "ru"));

    grid.innerHTML = products.map((product, index) => `
      <article class="product-card ${index % 7 === 0 ? "product-card--wide" : ""}" data-reveal>
        <a class="product-card__media specimen specimen--${(index % 4) + 1}" href="product.html?id=${product.id}">${picture(product)}</a>
        <div class="product-card__body">
          <p class="product-card__category">${product.category}</p>
          <h2><a href="product.html?id=${product.id}">${product.name}</a></h2>
          <p>${product.short}</p>
          <div class="product-card__meta"><strong>${product.price.toLocaleString("ru-RU")} ₽</strong><span>${product.weight}</span></div>
          <div class="product-card__actions">
            <button class="button button--small" type="button" data-add-cart="${product.id}">В корзину</button>
            <button class="icon-button" type="button" data-favorite="${product.id}" aria-pressed="${window.PastryFavorites.has(product.id)}" aria-label="Добавить ${product.name} в избранное">${heartIcon(window.PastryFavorites.has(product.id))}</button>
          </div>
        </div>
      </article>`).join("");
    if (result) result.textContent = products.length ? `Найдено товаров: ${products.length}` : "По вашему запросу ничего не найдено";
    bindActions();
  }

  function bindActions() {
    grid.querySelectorAll("[data-add-cart]").forEach((button) => button.addEventListener("click", () => {
      window.PastryCart.add(button.dataset.addCart);
      window.showToast?.("Товар добавлен в корзину");
    }));
    grid.querySelectorAll("[data-favorite]").forEach((button) => button.addEventListener("click", () => {
      const active = window.PastryFavorites.toggle(button.dataset.favorite);
      button.setAttribute("aria-pressed", active);
      button.innerHTML = heartIcon(active);
    }));
  }

  [search, category, sort].forEach((control) => control?.addEventListener(control === search ? "input" : "change", render));
  render();
})();
