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

  // Примерная оценка стоимости: демонстрационные диапазоны в BYN.
  const estimateType = document.querySelector("#estimate-type");
  const estimateLength = document.querySelector("#estimate-length");
  const estimatePrice = document.querySelector("#estimate-price");
  const addEstimate = document.querySelector("#add-estimate");
  const estimateRates = {
    kitchen: { min: 900, max: 1600, label: "Кухня" },
    wardrobe: { min: 550, max: 1100, label: "Шкафы и гардеробные" },
    living: { min: 350, max: 850, label: "Мебель для гостиной" },
    bedroom: { min: 300, max: 1000, label: "Мебель для спальни" },
    hallway: { min: 220, max: 650, label: "Мебель для прихожей" },
    office: { min: 150, max: 600, label: "Рабочие зоны и кабинеты" },
    tables: { min: 80, max: 550, label: "Столы и отдельные изделия" }
  };
  let currentEstimate = "";
  const formatBYN = value => Math.round(value).toLocaleString("ru-RU").replace(/\u00a0/g, " ");
  function updateEstimate() {
    if (!estimateType || !estimateLength || !estimatePrice) return;
    const length = Math.min(8, Math.max(1, Number(estimateLength.value) || 1));
    estimateLength.value = length;
    const rate = estimateRates[estimateType.value] || estimateRates.kitchen;
    const low = rate.min * length;
    const high = rate.max * length;
    currentEstimate = `${rate.label}, ориентировочная длина: ${length} м; примерный бюджет: ${formatBYN(low)}–${formatBYN(high)} BYN`;
    estimatePrice.textContent = `${formatBYN(low)}–${formatBYN(high)} BYN`;
  }
  if (estimateType && estimateLength) {
    estimateType.addEventListener("change", updateEstimate);
    estimateLength.addEventListener("input", updateEstimate);
    updateEstimate();
  }
  if (addEstimate) addEstimate.addEventListener("click", () => {
    const comment = document.querySelector('#request-form [name="comment"]');
    if (comment) {
      comment.value = `${comment.value ? comment.value + "\n\n" : ""}${currentEstimate}`;
      document.querySelector("#request-form")?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  });

  // Отправка через защищённый серверный endpoint. Без него — безопасный Telegram fallback.
  const TELEGRAM_WORKER_URL = ""; // Вставить URL развёрнутого Cloudflare Worker после настройки.
  const form = document.querySelector("#request-form");
  if (form) {
    const phoneInput = form.querySelector('[name="phone"]');
    if (phoneInput) {
      // Разрешаем международные номера, но не буквы и не посторонние символы.
      phoneInput.addEventListener("input", () => {
        let value = phoneInput.value.replace(/[^0-9+()\s-]/g, "");
        value = value.replace(/(?!^)\+/g, "");
        phoneInput.value = value.slice(0, 20);
        const digits = phoneInput.value.replace(/\D/g, "").length;
        phoneInput.setCustomValidity(digits >= 7 && digits <= 15 ? "" : "Введите номер, содержащий от 7 до 15 цифр.");
      });
    }
    form.addEventListener("submit", async event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      const name = data.get("name");
      const phone = data.get("phone");
      const type = data.get("type");
      const comment = data.get("comment") || "Не указан";
      const message = `Новая заявка с сайта WOODFORM\n\nИмя: ${name}\nТелефон: ${phone}\nИнтересует: ${type}\nКомментарий: ${comment}`;
      const status = form.querySelector(".form-status");
      const submitButton = form.querySelector('button[type="submit"]');
      if (TELEGRAM_WORKER_URL) {
        status.textContent = "Отправляем заявку…";
        if (submitButton) submitButton.disabled = true;
        try {
          const response = await fetch(TELEGRAM_WORKER_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message })
          });
          if (!response.ok) throw new Error("Не удалось отправить заявку");
          status.textContent = "Заявка отправлена в Telegram. Спасибо!";
          form.reset();
        } catch (error) {
          status.textContent = "Автоотправка временно недоступна. Открываем Telegram для ручной отправки.";
          window.open(`https://t.me/oguzok3351?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
        } finally {
          if (submitButton) submitButton.disabled = false;
        }
      } else {
        status.textContent = "Откроется Telegram с подготовленной заявкой — нажмите «Отправить» в чате.";
        window.open(`https://t.me/oguzok3351?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
      }
    });
  }
});
