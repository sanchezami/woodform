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
    nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.textContent = "☰";
    }));
  }

  // Ненавязчивое появление блоков при прокрутке.
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("is-visible"));
  }

  // Фильтр категорий каталога.
  const filterButtons = document.querySelectorAll("[data-filter]");
  const catalogItems = document.querySelectorAll("[data-category]");
  filterButtons.forEach(button => button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    filterButtons.forEach(item => item.classList.toggle("active", item === button));
    catalogItems.forEach(item => {
      item.hidden = filter !== "all" && item.dataset.category !== filter;
    });
  }));

  // Заявка формируется в Telegram, пользователь сам подтверждает отправку.
  const form = document.querySelector("#request-form");
  if (form) {
    form.addEventListener("submit", event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      const name = data.get("name");
      const phone = data.get("phone");
      const type = data.get("type");
      const comment = data.get("comment") || "Не указан";
      const message = `Здравствуйте! Хочу обсудить заказ мебели.\n\nИмя: ${name}\nТелефон: ${phone}\nИнтересует: ${type}\nКомментарий: ${comment}\n\nОтправлено с сайта WOODFORM.`;
      const status = form.querySelector(".form-status");
      status.textContent = "Открываем Telegram с подготовленной заявкой. Осталось нажать «Отправить» в чате.";
      const telegramUrl = `https://t.me/oguzok3351?text=${encodeURIComponent(message)}`;
      window.open(telegramUrl, "_blank", "noopener,noreferrer");
    });
  }
});
