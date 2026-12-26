document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-year]").forEach(el => el.textContent = new Date().getFullYear());
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.textContent = open ? "✕" : "☰";
    });
  }
  const form = document.querySelector("#request-form");
  if (form) {
    form.addEventListener("submit", event => {
      event.preventDefault();
      const data = new FormData(form);
      const name = data.get("name");
      const phone = data.get("phone");
      const type = data.get("type");
      const comment = data.get("comment") || "Нет комментария";
      const subject = encodeURIComponent("Заявка на мебель — WOODFORM");
      const body = encodeURIComponent(`Имя: ${name}\nТелефон: ${phone}\nИнтересует: ${type}\nКомментарий: ${comment}`);
      const status = form.querySelector(".form-status");
      status.textContent = "Открываем почтовое приложение с подготовленной заявкой. Для отправки нужно подтвердить письмо.";
      window.location.href = `mailto:hello@woodform.by?subject=${subject}&body=${body}`;
    });
  }
});