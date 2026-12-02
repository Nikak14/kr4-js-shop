(function () {
  "use strict";
  const grid = document.querySelector("[data-catalog-grid]");
  if (!grid) return;
  const { normalize, formatPrice, productStatus, shortDescription } = window.PastryUtils;
  const search = document.querySelector("[data-catalog-search]");
  const category = document.querySelector("[data-catalog-category]");
  const sort = document.querySelector("[data-catalog-sort]");
  const favoritesOnly = document.querySelector("[data-favorites-only]");
  const result = document.querySelector("[data-catalog-result]");
  const reset = document.querySelector("[data-catalog-reset]");
  const params = new URLSearchParams(location.search);
  search.value = params.get("q") || "";
  if (window.PASTRY_CATEGORIES.includes(params.get("category"))) category.value = params.get("category");
  if (["default", "price-asc", "price-desc", "name"].includes(params.get("sort"))) sort.value = params.get("sort");
  favoritesOnly.checked = params.get("favorites") === "1";
  document.querySelector(".filters").addEventListener("submit", (event) => event.preventDefault());
  const heartIcon = (filled) => `<svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="${filled ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.8"><path d="M20.8 4.7a5.4 5.4 0 0 0-7.6 0L12 5.9l-1.2-1.2a5.4 5.4 0 0 0-7.6 7.6l1.2 1.2L12 21l7.6-7.5 1.2-1.2a5.4 5.4 0 0 0 0-7.6Z"/></svg>`;
  // Поиск по нескольким словам, составу и категории; ё/е и регистр не влияют.
  function render() {
    const terms = normalize(search.value).split(" ").filter(Boolean);
    let products = window.PASTRY_PRODUCTS.filter((product) => {
      const haystack = normalize(`${product.name} ${product.short} ${product.category} ${product.ingredients}`);
      return (category.value === "Все" || product.category === category.value)
        && terms.every((term) => haystack.includes(term))
        && (!favoritesOnly.checked || window.PastryFavorites.has(product.id));
    });
    if (sort.value === "price-asc") products.sort((a, b) => a.price - b.price);
    if (sort.value === "price-desc") products.sort((a, b) => b.price - a.price);
    if (sort.value === "name") products.sort((a, b) => a.name.localeCompare(b.name, "ru"));
    const query = new URLSearchParams();
    if (search.value.trim()) query.set("q", search.value.trim());
    if (category.value !== "Все") query.set("category", category.value);
    if (sort.value !== "default") query.set("sort", sort.value);
    if (favoritesOnly.checked) query.set("favorites", "1");
    history.replaceState(null, "", `${location.pathname}${query.size ? "?" + query : ""}`);
    grid.innerHTML = products.map((product, index) => {
      const selected = window.PastryFavorites.has(product.id);
      return `<article class="product-card is-in" data-reveal>
        <a class="product-card__media specimen specimen--${index % 4 + 1}" href="product.html?id=${product.id}"><img src="images/${product.image}-480.jpg" srcset="images/${product.image}-480.jpg 480w, images/${product.image}-960.jpg 960w" sizes="(min-width: 900px) 30vw, (min-width: 700px) 46vw, 92vw" width="960" height="960" loading="lazy" alt="${product.name}"></a>
        <div class="product-card__body"><p class="product-card__category">${product.category} · ${productStatus(product)}</p><h2><a href="product.html?id=${product.id}">${product.name}</a></h2><p>${shortDescription(product)}</p><div class="product-card__meta"><strong>${formatPrice(product.price)}</strong><span>${product.weight}</span></div><div class="product-card__actions"><button class="button button--small" type="button" data-add-cart="${product.id}">В корзину</button><button class="icon-button" type="button" data-favorite="${product.id}" aria-pressed="${selected}" aria-label="${selected ? "Удалить" : "Добавить"} ${product.name} ${selected ? "из избранного" : "в избранное"}">${heartIcon(selected)}</button></div></div></article>`;
    }).join("");
    result.textContent = products.length ? `Найдено товаров: ${products.length}${favoritesOnly.checked ? " · в избранном" : ""}` : favoritesOnly.checked ? "В избранном нет подходящих товаров. Добавьте десерты кнопкой с сердцем или измените фильтры." : "Ничего не найдено. Попробуйте другое название, ингредиент или сбросьте фильтры.";
    reset.hidden = !query.size;
  }
  grid.addEventListener("click", (event) => {
    const addButton = event.target.closest("[data-add-cart]");
    if (addButton) { const added = window.PastryCart.add(addButton.dataset.addCart); window.showToast?.(added ? "Товар добавлен в корзину" : "Не больше 20 штук одного товара"); }
    const favorite = event.target.closest("[data-favorite]");
    if (favorite) {
      const id = favorite.dataset.favorite;
      const active = window.PastryFavorites.toggle(id);
      window.showToast?.(active ? "Добавлено в избранное" : "Удалено из избранного");
      const focusTarget = grid.querySelector(`[data-favorite="${id}"]`) || grid.querySelector("[data-favorite]") || favoritesOnly;
      focusTarget.focus({ preventScroll: true });
    }
  });
  reset.addEventListener("click", () => { search.value = ""; category.value = "Все"; sort.value = "default"; favoritesOnly.checked = false; render(); search.focus(); });
  [search, category, sort, favoritesOnly].forEach((control) => control.addEventListener(control === search ? "input" : "change", render));
  document.addEventListener("favorites:changed", render);
  render();
})();
