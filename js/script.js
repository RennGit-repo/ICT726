/* PawPerfect Pet Care - script.js */
document.addEventListener("DOMContentLoaded", () => {

  /* 1. Responsive navigation toggle */
  const navBtn = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");
  if (navBtn && nav) {
    navBtn.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      navBtn.setAttribute("aria-expanded", open);
    });
  }

  /* 2. Dark mode toggle (remembered in localStorage) */
  const themeBtn = document.getElementById("themeToggle");
  const applyTheme = (t) => {
    document.documentElement.setAttribute("data-theme", t);
    if (themeBtn) themeBtn.setAttribute("aria-pressed", t === "dark");
  };
  let saved = "light";
  try { saved = localStorage.getItem("theme") || "light"; } catch (e) {}
  applyTheme(saved);
  if (themeBtn) themeBtn.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    try { localStorage.setItem("theme", next); } catch (e) {}
  });

  /* 3. Service filter by pet type */
  const filterBtns = document.querySelectorAll(".filter-btn");
  const cards = document.querySelectorAll(".service-card");
  filterBtns.forEach(btn => btn.addEventListener("click", () => {
    filterBtns.forEach(b => b.setAttribute("aria-pressed", "false"));
    btn.setAttribute("aria-pressed", "true");
    const f = btn.dataset.filter;
    cards.forEach(c => { c.hidden = !(f === "all" || c.dataset.pets.split(" ").includes(f)); });
  }));

  /* 4. Price estimator */
  const est = document.getElementById("estimator");
  if (est) {
    est.addEventListener("submit", e => {
      e.preventDefault();
      const price = Number(est.service.selectedOptions[0].dataset.price);
      const qty = Math.max(1, parseInt(est.qty.value, 10) || 1);
      const pets = Math.max(1, parseInt(est.pets.value, 10) || 1);
      let total = price * qty * pets;
      const discount = pets >= 2 ? total * 0.1 : 0;
      total -= discount;
      document.getElementById("estTotal").textContent = "$" + total.toFixed(2);
      document.getElementById("estNote").textContent = discount
        ? "Includes a multi-pet discount of $" + discount.toFixed(2) + "."
        : "Add a second pet to save 10%.";
      document.getElementById("estResult").hidden = false;
    });
  }

  /* 5. Testimonial carousel */
  const slides = document.querySelectorAll(".slide");
  if (slides.length) {
    let i = 0, timer;
    const show = n => {
      slides[i].classList.remove("active");
      i = (n + slides.length) % slides.length;
      slides[i].classList.add("active");
    };
    document.getElementById("prevSlide").addEventListener("click", () => show(i - 1));
    document.getElementById("nextSlide").addEventListener("click", () => show(i + 1));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const carousel = document.querySelector(".carousel");
    const start = () => { if (!reduce) timer = setInterval(() => show(i + 1), 6000); };
    const stop = () => clearInterval(timer);
    carousel.addEventListener("mouseenter", stop);
    carousel.addEventListener("mouseleave", start);
    carousel.addEventListener("focusin", stop);
    start();
  }

  /* 6. Gallery lightbox */
  const box = document.getElementById("lightbox");
  if (box) {
    const bigImg = box.querySelector("img"), cap = box.querySelector("figcaption");
    document.querySelectorAll(".gallery button").forEach(b => b.addEventListener("click", () => {
      const img = b.querySelector("img");
      bigImg.src = img.src; bigImg.alt = img.alt; cap.textContent = img.alt;
      box.showModal();
    }));
    box.querySelector(".close-lightbox").addEventListener("click", () => box.close());
    box.addEventListener("click", e => { if (e.target === box) box.close(); });
  }

  /* 7 & 8. Form validation (booking + contact) */
  const rules = {
    required: v => v.trim() !== "" || "This field is required.",
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || "Enter a valid email address.",
    phone: v => /^[0-9\s()+-]{8,15}$/.test(v) || "Enter a valid phone number (8-15 digits).",
    future: v => (v && new Date(v) >= new Date(new Date().toDateString())) || "Choose today or a future date.",
    min10: v => v.trim().length >= 10 || "Please write at least 10 characters."
  };
  const validateField = f => {
    const err = document.getElementById(f.id + "-error");
    let msg = "";
    for (const r of (f.dataset.rules || "").split(" ").filter(Boolean)) {
      const res = rules[r](f.value);
      if (res !== true) { msg = res; break; }
    }
    if (err) err.textContent = msg;
    f.classList.toggle("invalid", !!msg);
    f.setAttribute("aria-invalid", !!msg);
    return !msg;
  };
  const dateInput = document.getElementById("date");
  if (dateInput) dateInput.min = new Date().toISOString().split("T")[0];

  document.querySelectorAll("form[data-validate]").forEach(form => {
    const fields = form.querySelectorAll("[data-rules]");
    fields.forEach(f => f.addEventListener("blur", () => validateField(f)));
    form.addEventListener("submit", e => {
      e.preventDefault();
      let ok = true, first = null;
      fields.forEach(f => { if (!validateField(f)) { ok = false; first = first || f; } });
      if (!ok) { first.focus(); return; }
      const out = document.getElementById(form.dataset.success);
      const summary = out.querySelector(".summary");
      if (summary) {
        summary.textContent = form.elements.fullname.value + " - " + form.service.value + " for your " +
          form.pet.value.toLowerCase() + " on " + form.date.value + " at " + form.time.value + ".";
      }
      out.hidden = false; form.reset(); out.focus();
    });
  });
});
