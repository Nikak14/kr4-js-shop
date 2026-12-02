document.documentElement.classList.add("js");

(function () {
  const money = (value) => `${value.toLocaleString("ru-RU")} ₽`;
  window.showToast = (message) => {
    let toast = document.querySelector("[data-toast]");
    if (!toast) {
      toast = document.createElement("div");
      toast.className = "toast";
      toast.dataset.toast = "";
      toast.setAttribute("role", "status");
      document.body.append(toast);
    }
    toast.textContent = message;
    toast.classList.add("toast--show");
    clearTimeout(window.toastTimer);
    window.toastTimer = setTimeout(() => toast.classList.remove("toast--show"), 2600);
  };

  const menuButton = document.querySelector("[data-menu-toggle]");
  const menu = document.querySelector("[data-menu]");
  menuButton?.addEventListener("click", () => {
    const open = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!open));
    menu.hidden = open;
    document.body.classList.toggle("menu-open", !open);
  });
  menu?.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
    if (innerWidth < 900) { menu.hidden = true; menuButton?.setAttribute("aria-expanded", "false"); document.body.classList.remove("menu-open"); }
  }));

  const current = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll("[data-menu] a").forEach((link) => {
    if (new URL(link.href).pathname.split("/").pop() === current) link.setAttribute("aria-current", "page");
  });

  const updateCartCount = () => document.querySelectorAll("[data-cart-count]").forEach((node) => { node.textContent = window.PastryCart?.count() || 0; });
  updateCartCount();
  document.addEventListener("cart:changed", updateCartCount);
  document.querySelectorAll("[data-quick-add]").forEach((button) => button.addEventListener("click", () => { window.PastryCart.add(button.dataset.quickAdd); window.showToast("Товар добавлен в корзину"); }));

  const dateInput = document.querySelector('input[type="date"]');
  if (dateInput) {
    const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
    const lastDay = new Date(); lastDay.setDate(lastDay.getDate() + 60);
    dateInput.min = tomorrow.toISOString().slice(0, 10); dateInput.max = lastDay.toISOString().slice(0, 10);
  }

  const backTop = document.querySelector("[data-back-top]");
  const syncTop = () => backTop?.classList.toggle("back-top--visible", scrollY > 500);
  addEventListener("scroll", syncTop, { passive: true });
  backTop?.addEventListener("click", () => scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));
  syncTop();

  const chatToggle = document.querySelector("[data-chat-toggle]");
  const chat = document.querySelector("[data-chat]");
  const chatClose = document.querySelector("[data-chat-close]");
  const setChat = (open) => { if (!chat) return; chat.hidden = !open; chatToggle?.setAttribute("aria-expanded", String(open)); if (open) chat.querySelector("input")?.focus(); };
  chatToggle?.addEventListener("click", () => setChat(chat.hidden));
  chatClose?.addEventListener("click", () => setChat(false));
  document.querySelector("[data-chat-form]")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const input = event.currentTarget.querySelector("input");
    const log = document.querySelector("[data-chat-log]");
    if (!input.value.trim()) return;
    log.insertAdjacentHTML("beforeend", `<p class="chat__message chat__message--user">${input.value.replace(/[<>]/g, "")}</p><p class="chat__message">Спасибо за сообщение. Это учебный чат: администратор ответит в демонстрационном режиме.</p>`);
    input.value = "";
    log.scrollTop = log.scrollHeight;
  });

  document.querySelectorAll(".section-heading > *, .reviews-layout > *, .contact-layout > *, .section--dark .calculator").forEach((item) => item.setAttribute("data-reveal", ""));
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add("is-in"); observer.unobserve(entry.target); } }), { threshold: .08, rootMargin: "0px 0px -8%" });
    document.querySelectorAll("[data-reveal]").forEach((item) => observer.observe(item));
  } else document.querySelectorAll("[data-reveal]").forEach((item) => item.classList.add("is-in"));

  const reviewForm = document.querySelector("[data-review-form]");
  const reviewList = document.querySelector("[data-review-list]");
  if (reviewForm && reviewList) {
    const saved = JSON.parse(localStorage.getItem("sixTwentyReviews") || "[]");
    const addReview = (review) => reviewList.insertAdjacentHTML("beforeend", `<blockquote class="review"><p>«${review.text.replace(/[<>]/g, "") }»</p><footer>${review.name.replace(/[<>]/g, "")} · ${review.product.replace(/[<>]/g, "")}</footer></blockquote>`);
    saved.forEach(addReview);
    reviewForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const data = Object.fromEntries(new FormData(reviewForm));
      if (!data.name?.trim() || !data.text?.trim()) return;
      saved.push(data); localStorage.setItem("sixTwentyReviews", JSON.stringify(saved)); addReview(data); reviewForm.reset(); window.showToast("Отзыв добавлен");
    });
  }

  const heroTabs = document.querySelectorAll("[data-hero-product]");
  const heroImage = document.querySelector("[data-hero-image]");
  const heroFact = document.querySelector("[data-hero-fact]");
  heroTabs.forEach((tab) => tab.addEventListener("click", () => {
    const product = window.PASTRY_PRODUCTS.find((item) => item.id === tab.dataset.heroProduct);
    if (!product || !heroImage) return;
    heroTabs.forEach((item) => item.setAttribute("aria-pressed", String(item === tab)));
    heroImage.classList.add("is-changing");
    setTimeout(() => { heroImage.src = `images/${product.image}-960.jpg`; heroImage.alt = product.name; heroFact.textContent = `${product.short} ${money(product.price)}.`; heroImage.classList.remove("is-changing"); }, 180);
  }));

  document.querySelectorAll("[data-cake-calculator]").forEach((calculator) => {
    const servings = calculator.querySelector("[data-servings]");
    const label = calculator.querySelector("[data-servings-label]");
    servings?.addEventListener("input", () => { if (label) label.textContent = servings.value; });
  });
})();
