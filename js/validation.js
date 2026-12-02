(function () {
  "use strict";
  document.querySelectorAll("[data-validate]").forEach((form) => {
    const required = [...form.querySelectorAll("[required]")];
    const summary = document.createElement("p"); summary.className = "form__error form__group--wide"; summary.setAttribute("role", "alert"); summary.tabIndex = -1; summary.hidden = true; form.prepend(summary);
    required.forEach((field) => {
      let message = form.querySelector(`[data-error-for="${field.id}"]`);
      if (!message) { message = document.createElement("p"); message.className = "form__error"; message.dataset.errorFor = field.id; field.parentElement.append(message); }
      message.id = `${field.id}-error`; field.setAttribute("aria-describedby", message.id);
    });
    function validate(field) {
      let bad = field.type === "checkbox" ? !field.checked : !field.value.trim();
      let message = field.dataset.error || "Проверьте это поле";
      if (field.type === "tel") bad ||= !/^[78]\d{10}$/.test(field.value.replace(/\D/g, ""));
      if (field.type === "email") bad ||= !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value);
      if (field.type === "date" && field.value && (field.value < field.min || field.value > field.max)) { bad = true; message = "Выберите дату от завтрашнего дня до 60 дней вперёд"; }
      bad ||= !field.checkValidity();
      field.setAttribute("aria-invalid", String(bad));
      form.querySelector(`[data-error-for="${field.id}"]`).textContent = bad ? message : "";
      return !bad;
    }
    required.forEach((field) => field.addEventListener("input", () => { if (field.hasAttribute("aria-invalid")) validate(field); }));
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const success = form.querySelector("[data-form-success]"); if (success) success.textContent = "";
      const invalid = required.filter((field) => !validate(field));
      summary.hidden = !invalid.length;
      if (invalid.length) { summary.textContent = `Проверьте поля: ${invalid.length}. Ошибки указаны рядом с ними.`; invalid[0].focus(); return; }
      // Демонстрационная форма: персональные данные не отправляются и не сохраняются.
      if (success) success.textContent = "Форма заполнена верно. Это учебная демонстрация: реальная заявка не отправлена.";
      form.reset(); required.forEach((field) => field.removeAttribute("aria-invalid"));
      window.showToast?.("Форма проверена успешно");
    });
  });
})();
