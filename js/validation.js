(function () {
  document.querySelectorAll("[data-validate]").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      let valid = true;
      form.querySelectorAll("[required]").forEach((field) => {
        const message = form.querySelector(`[data-error-for="${field.id}"]`);
        const empty = !field.value.trim();
        const phoneBad = field.type === "tel" && field.value.replace(/\D/g, "").length < 11;
        const emailBad = field.type === "email" && !/^\S+@\S+\.\S+$/.test(field.value);
        const bad = empty || phoneBad || emailBad || !field.checkValidity();
        field.setAttribute("aria-invalid", String(bad));
        if (message) message.textContent = bad ? (field.dataset.error || "Проверьте это поле") : "";
        if (bad && valid) field.focus();
        if (bad) valid = false;
      });
      if (!valid) return;
      const success = form.querySelector("[data-form-success]");
      if (success) success.textContent = form.dataset.success || "Спасибо. Заявка сохранена в демонстрационном режиме.";
      form.reset();
      window.showToast?.("Форма успешно отправлена");
    });
  });
})();
