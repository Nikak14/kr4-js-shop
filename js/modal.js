(function () {
  const dialog = document.querySelector("[data-modal]");
  if (!dialog) return;
  let returnFocus = null;
  const close = () => { dialog.close(); returnFocus?.focus(); };
  document.querySelectorAll("[data-modal-open]").forEach((button) => button.addEventListener("click", () => { returnFocus = button; dialog.showModal(); dialog.querySelector("button, a, input")?.focus(); }));
  dialog.querySelectorAll("[data-modal-close]").forEach((button) => button.addEventListener("click", close));
  dialog.addEventListener("click", (event) => { if (event.target === dialog) close(); });
})();
