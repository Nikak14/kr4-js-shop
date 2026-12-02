(function () {
  "use strict";
  const dialog = document.querySelector("[data-modal]");
  if (!dialog) return;
  let returnFocus;
  document.querySelectorAll("[data-modal-open]").forEach((button) => button.addEventListener("click", () => { returnFocus = button; dialog.showModal(); dialog.querySelector("[data-modal-close]")?.focus(); }));
  dialog.querySelectorAll("[data-modal-close]").forEach((button) => button.addEventListener("click", () => dialog.close()));
  dialog.querySelector("[data-confirm-clear]")?.addEventListener("click", () => { window.PastryCart.clear(); dialog.close(); window.showToast?.("Корзина очищена"); });
  dialog.addEventListener("close", () => { if (returnFocus?.isConnected && !returnFocus.disabled) returnFocus.focus(); else document.querySelector("[data-cart-empty] a")?.focus(); });
  dialog.addEventListener("click", (event) => { if (event.target === dialog) { const box = dialog.getBoundingClientRect(); if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close(); } });
})();
