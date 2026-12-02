document.documentElement.classList.add("js");
(function () {
  "use strict";
  window.showToast = (message) => {
    let toast = document.querySelector("[data-toast]");
    if (!toast) { toast = document.createElement("div"); toast.className = "toast"; toast.dataset.toast = ""; toast.setAttribute("role", "status"); document.body.append(toast); }
    toast.textContent = message; toast.classList.add("toast--show");
    clearTimeout(window.toastTimer); window.toastTimer = setTimeout(() => toast.classList.remove("toast--show"), 3200);
  };
  const menuButton = document.querySelector("[data-menu-toggle]");
  const menu = document.querySelector("[data-menu]");
  const setMenu = (open) => { menuButton?.setAttribute("aria-expanded", String(open)); if (menu) menu.hidden = !open; document.body.classList.toggle("menu-open", open && innerWidth < 900); };
  menuButton?.addEventListener("click", () => setMenu(menuButton.getAttribute("aria-expanded") !== "true"));
  menu?.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setMenu(false)));
  addEventListener("resize", () => { if (innerWidth >= 900) setMenu(false); });
  const current = location.pathname.split("/").pop() || "index.html";
  const isFavorites = new URLSearchParams(location.search).get("favorites") === "1";
  menu?.querySelectorAll("a").forEach((link) => {
    const url = new URL(link.href);
    if (url.pathname.split("/").pop() === current && (url.searchParams.get("favorites") === "1") === isFavorites) link.setAttribute("aria-current", "page");
  });
  const updateCartCount = () => document.querySelectorAll("[data-cart-count]").forEach((node) => { node.textContent = window.PastryCart.count(); });
  updateCartCount(); document.addEventListener("cart:changed", updateCartCount);
  document.querySelectorAll("[data-quick-add]").forEach((button) => button.addEventListener("click", () => { window.showToast(window.PastryCart.add(button.dataset.quickAdd) ? "Товар добавлен в корзину" : "Не больше 20 штук одного товара"); }));
  // Локальная дата: без UTC-сдвига около полуночи.
  const dateString = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  document.querySelectorAll('input[type="date"]').forEach((field) => {
    const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
    const lastDay = new Date(); lastDay.setDate(lastDay.getDate() + 60);
    field.min = dateString(tomorrow); field.max = dateString(lastDay);
  });
  const backTop = document.querySelector("[data-back-top]");
  const syncTop = () => backTop?.classList.toggle("back-top--visible", scrollY > 500);
  addEventListener("scroll", syncTop, { passive: true }); syncTop();
  backTop?.addEventListener("click", () => scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));
  const chatToggle = document.querySelector("[data-chat-toggle]");
  const chat = document.querySelector("[data-chat]");
  const setChat = (open, restore = true) => {
    if (!chat) return;
    chat.hidden = !open; chatToggle?.setAttribute("aria-expanded", String(open));
    if (open) chat.querySelector("input")?.focus(); else if (restore) chatToggle?.focus();
  };
  chatToggle?.addEventListener("click", () => setChat(chat.hidden));
  document.querySelector("[data-chat-close]")?.addEventListener("click", () => setChat(false));
  addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (chat && !chat.hidden) setChat(false);
    if (menuButton?.getAttribute("aria-expanded") === "true") { setMenu(false); menuButton.focus(); }
  });
  document.querySelector("[data-chat-form]")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const input = event.currentTarget.querySelector("input"), log = document.querySelector("[data-chat-log]");
    const text = input.value.trim().slice(0, 500);
    if (!text) return;
    const user = document.createElement("p"); user.className = "chat__message chat__message--user"; user.textContent = text;
    const reply = document.createElement("p"); reply.className = "chat__message";
    reply.textContent = /состав|аллерг|орех/i.test(text) ? "Состав и аллергены есть в карточке каждого десерта. На производстве используются орехи, молоко, яйца и мука." : /время|когда|работ/i.test(text) ? "Самовывоз ежедневно с 06:20 до 21:00. Торт лучше оформить минимум за 48 часов." : "Это учебный чат. Посмотрите состав в карточке, выберите десерты в каталоге или заполните форму заказа — реальная заявка не отправляется.";
    log.append(user, reply); input.value = ""; log.scrollTop = log.scrollHeight;
  });
  const reveal = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add("is-in"); observer.unobserve(entry.target); } }), { threshold: .05 });
    reveal.forEach((element) => observer.observe(element));
  } else reveal.forEach((element) => element.classList.add("is-in"));
})();
