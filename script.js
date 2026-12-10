/* =========================================================
   Sandalwood & Steel — Luxury Barbershop
   Vanilla JS, no dependencies.
   ========================================================= */

/* ---------------------------------------------------------
   BUSINESS CONFIG
   Edit these values to rebrand the site. Any element with
   data-config="key" gets its text replaced, data-config-href
   updates links, and [data-whatsapp] links use the number below.
   (Also update the JSON-LD block in index.html for SEO.)
   --------------------------------------------------------- */
const CONFIG = {
  name: "Sandalwood & Steel",
  phone: "+91 98200 00000",            // shown on the page
  phoneLink: "+919820000000",          // used in tel: links
  whatsapp: "919820000000",            // country code + number, digits only (placeholder)
  email: "hello@sandalwoodsteel.in",
  instagramHandle: "@sandalwood.steel",
  instagramUrl: "https://instagram.com/",
  address: "14 Chapel Road, Bandra West,<br>Mumbai, Maharashtra 400050",
  addressShort: "Chapel Road, Bandra West",
  hoursShort: "Tue–Sun · 10 AM – 9 PM",
  mapsUrl: "https://maps.google.com/?q=Chapel+Road+Bandra+West+Mumbai",
  mapEmbed: "https://maps.google.com/maps?q=Chapel%20Road%2C%20Bandra%20West%2C%20Mumbai&z=15&output=embed",

  // Opening hours used by the booking form time slots and the "Today" marker.
  // Day index: 0 = Sunday … 6 = Saturday. null = closed. Times are 24h "HH:MM".
  hours: {
    0: ["10:00", "18:00"],
    1: null,
    2: ["10:00", "21:00"],
    3: ["10:00", "21:00"],
    4: ["10:00", "21:00"],
    5: ["10:00", "21:00"],
    6: ["09:00", "21:00"],
  },
  slotMinutes: 30,        // gap between bookable start times
  lastSlotBeforeClose: 60, // minutes before closing that the last slot starts
  bookingWindowDays: 60,
};

(() => {
  "use strict";

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- Apply config ---------- */
  function applyConfig() {
    const textMap = {
      phone: CONFIG.phone,
      email: CONFIG.email,
      "instagram-handle": CONFIG.instagramHandle,
      "address-short": CONFIG.addressShort,
      "hours-short": CONFIG.hoursShort,
    };
    $$("[data-config]").forEach((el) => {
      const key = el.dataset.config;
      if (key === "address") el.innerHTML = CONFIG.address;
      else if (textMap[key]) el.textContent = textMap[key];
    });

    const hrefMap = {
      tel: `tel:${CONFIG.phoneLink}`,
      mailto: `mailto:${CONFIG.email}`,
      instagram: CONFIG.instagramUrl,
      maps: CONFIG.mapsUrl,
    };
    $$("[data-config-href]").forEach((el) => {
      const href = hrefMap[el.dataset.configHref];
      if (href) el.setAttribute("href", href);
    });

    $$("[data-config-src]").forEach((el) => {
      if (el.dataset.configSrc === "mapEmbed" && el.getAttribute("src") !== CONFIG.mapEmbed) el.src = CONFIG.mapEmbed;
    });

    $$("[data-whatsapp]").forEach((el) => {
      el.href = whatsappLink(el.dataset.waText || `Hi ${CONFIG.name}!`);
      el.target = "_blank";
      el.rel = "noopener";
    });

    const year = $("#year");
    if (year) year.textContent = new Date().getFullYear();
  }

  function whatsappLink(message) {
    return `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(message)}`;
  }

  /* ---------- Page-load reveal ---------- */
  function revealPage() {
    const go = () => requestAnimationFrame(() => document.body.classList.add("is-loaded"));
    // Wait briefly for web fonts so headline lines don't reflow mid-animation.
    if (document.fonts && document.fonts.ready) {
      Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 700))]).then(go);
    } else {
      go();
    }
  }

  /* ---------- Header, back-to-top, parallax (one scroll loop) ---------- */
  function initScroll() {
    const header = $("#siteHeader");
    const toTop = $("#toTop");
    const heroImg = $("[data-parallax]");
    const hero = $(".hero");
    let ticking = false;

    const update = () => {
      const y = window.scrollY;
      header.classList.toggle("is-scrolled", y > 40);
      toTop.classList.toggle("is-visible", y > window.innerHeight * 0.9);

      if (heroImg && !reduceMotion && y < hero.offsetHeight) {
        const speed = parseFloat(heroImg.dataset.parallax) || 0.08;
        heroImg.style.setProperty("--py", `${(y * speed).toFixed(1)}px`);
      }
      ticking = false;
    };

    window.addEventListener("scroll", () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }, { passive: true });
    update();

    toTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
      $(".logo").focus({ preventScroll: true });
    });
  }

  /* ---------- Scroll-spy for nav underline ---------- */
  function initScrollSpy() {
    const links = $$(".nav__link");
    const map = new Map(links.map((l) => [l.getAttribute("href").slice(1), l]));
    // Sections without their own nav item highlight the closest related link.
    const alias = { why: "work", team: "about", booking: "contact" };
    const sections = $$("main section[id]");

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = alias[entry.target.id] || entry.target.id;
        links.forEach((l) => l.classList.remove("is-active"));
        const active = map.get(id);
        if (active) active.classList.add("is-active");
      });
    }, { rootMargin: "-45% 0px -50% 0px" });

    sections.forEach((s) => io.observe(s));
  }

  /* ---------- Mobile menu ---------- */
  function initMenu() {
    const toggle = $("#navToggle");
    const menu = $("#navMenu");
    const header = $("#siteHeader");
    const mq = window.matchMedia("(max-width: 1024px)");

    const setOpen = (open) => {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      menu.classList.toggle("is-open", open);
      header.classList.toggle("menu-active", open);
      document.body.classList.toggle("menu-open", open);
      if (open) setTimeout(() => $(".nav__link", menu).focus({ preventScroll: true }), 350);
    };

    toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));

    menu.addEventListener("click", (e) => {
      if (e.target.closest("a")) setOpen(false);
    });

    document.addEventListener("keydown", (e) => {
      if (!menu.classList.contains("is-open")) return;
      if (e.key === "Escape") {
        setOpen(false);
        toggle.focus();
      }
      // Keep keyboard focus inside the open menu (+ toggle button).
      if (e.key === "Tab") {
        const focusables = [toggle, ...$$("a", menu)];
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    mq.addEventListener("change", (e) => { if (!e.matches) setOpen(false); });
  }

  /* ---------- Scroll reveal ---------- */
  function initReveal() {
    const items = $$("[data-reveal]");
    if (reduceMotion || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    items.forEach((el) => io.observe(el));
  }

  /* ---------- Animated counters ---------- */
  function initCounters() {
    const counters = $$("[data-count]");
    const render = (el, value) => {
      const decimals = parseInt(el.dataset.decimals || "0", 10);
      el.textContent = value.toFixed(decimals) + (el.dataset.suffix || "");
    };
    const animate = (el) => {
      const target = parseFloat(el.dataset.count);
      if (reduceMotion) return render(el, target);
      const duration = 2000;
      const start = performance.now();
      const step = (now) => {
        const t = Math.min((now - start) / duration, 1);
        const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t); // easeOutExpo
        render(el, target * eased);
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animate(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    counters.forEach((el) => io.observe(el));
  }

  /* ---------- Services: cursor-following image preview ---------- */
  function initServicePreview() {
    const preview = $("#servicePreview");
    if (!preview || !finePointer || reduceMotion) return;
    const img = $("img", preview);
    // Preload preview images once the services section is near.
    const preload = () => $$(".service[data-img]").forEach((s) => { new Image().src = s.dataset.img; });
    const io = new IntersectionObserver((e, obs) => { if (e[0].isIntersecting) { preload(); obs.disconnect(); } }, { rootMargin: "400px" });
    io.observe($("#services"));

    let x = 0, y = 0, cx = 0, cy = 0, raf = null;
    const loop = () => {
      cx += (x - cx) * 0.16;
      cy += (y - cy) * 0.16;
      preview.style.setProperty("--mx", `${cx}px`);
      preview.style.setProperty("--my", `${cy}px`);
      raf = Math.abs(x - cx) > 0.5 || Math.abs(y - cy) > 0.5 ? requestAnimationFrame(loop) : null;
    };
    const move = (e) => {
      x = e.clientX + 28;
      y = e.clientY - preview.offsetHeight / 2;
      if (!raf) raf = requestAnimationFrame(loop);
    };

    $$(".service[data-img]").forEach((row) => {
      row.addEventListener("mouseenter", (e) => {
        img.src = row.dataset.img;
        if (!preview.classList.contains("is-visible")) {
          cx = x = e.clientX + 28;
          cy = y = e.clientY - preview.offsetHeight / 2;
          loop();
        }
        preview.classList.add("is-visible");
      });
      row.addEventListener("mousemove", move);
      row.addEventListener("mouseleave", () => preview.classList.remove("is-visible"));
    });
  }

  /* ---------- Gallery filters + lightbox ---------- */
  function initGallery() {
    const items = $$(".gallery__item");
    const filters = $$(".filter");

    filters.forEach((btn) => {
      btn.addEventListener("click", () => {
        const cat = btn.dataset.filter;
        filters.forEach((b) => {
          const on = b === btn;
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-pressed", String(on));
        });
        let n = 0;
        items.forEach((item) => {
          const show = cat === "all" || item.dataset.cat === cat;
          item.classList.remove("is-entering");
          item.classList.toggle("is-hidden", !show);
          if (show && !reduceMotion) {
            item.style.setProperty("--n", n++);
            void item.offsetWidth; // restart animation
            item.classList.add("is-entering");
          }
        });
      });
    });

    // Lightbox
    const lb = $("#lightbox");
    const lbImg = $("#lbImg");
    const lbCap = $("#lbCaption");
    let current = 0;
    let visible = [];
    let lastFocus = null;

    const show = (index) => {
      current = (index + visible.length) % visible.length;
      const btn = $(".gallery__btn", visible[current]);
      const thumb = $("img", btn);
      lbImg.classList.remove("is-loaded");
      lbImg.alt = thumb.alt;
      lbCap.innerHTML = $("figcaption", btn).innerHTML;
      const src = btn.dataset.full;
      const pre = new Image();
      pre.onload = () => { lbImg.src = src; requestAnimationFrame(() => lbImg.classList.add("is-loaded")); };
      pre.onerror = () => { lbImg.src = thumb.currentSrc || thumb.src; lbImg.classList.add("is-loaded"); };
      pre.src = src;
    };

    const open = (item) => {
      visible = items.filter((i) => !i.classList.contains("is-hidden"));
      lastFocus = document.activeElement;
      lb.hidden = false;
      document.body.classList.add("lightbox-open");
      show(visible.indexOf(item));
      requestAnimationFrame(() => lb.classList.add("is-open"));
      $("#lbClose").focus();
    };

    const close = () => {
      lb.classList.remove("is-open");
      document.body.classList.remove("lightbox-open");
      setTimeout(() => { lb.hidden = true; lbImg.classList.remove("is-loaded"); }, reduceMotion ? 0 : 400);
      if (lastFocus) lastFocus.focus();
    };

    items.forEach((item) => $(".gallery__btn", item).addEventListener("click", () => open(item)));
    $("#lbClose").addEventListener("click", close);
    $("#lbPrev").addEventListener("click", () => show(current - 1));
    $("#lbNext").addEventListener("click", () => show(current + 1));
    lb.addEventListener("click", (e) => { if (e.target === lb) close(); });

    document.addEventListener("keydown", (e) => {
      if (lb.hidden) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") show(current - 1);
      else if (e.key === "ArrowRight") show(current + 1);
      else if (e.key === "Tab") {
        const f = $$("button", lb);
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    addSwipe(lb, () => show(current + 1), () => show(current - 1));
  }

  /* ---------- Swipe helper ---------- */
  function addSwipe(el, onLeft, onRight) {
    let sx = 0, sy = 0;
    el.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    el.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - sx;
      const dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) (dx < 0 ? onLeft : onRight)();
    }, { passive: true });
  }

  /* ---------- Testimonial carousel ---------- */
  function initCarousel() {
    const root = $("#reviewCarousel");
    const slides = $$(".review", root);
    const dotsWrap = $("#reviewDots");
    const progress = $("#reviewProgress");
    const indexEl = $("#reviewIndex");
    const AUTOPLAY_MS = 6500;
    let current = 0;
    let timer = null;
    let paused = false;

    $("#reviewTotal").textContent = String(slides.length).padStart(2, "0");
    root.style.setProperty("--autoplay", `${AUTOPLAY_MS}ms`);

    const dots = slides.map((_, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.setAttribute("role", "tab");
      b.setAttribute("aria-label", `Show review ${i + 1}`);
      b.addEventListener("click", () => go(i, true));
      dotsWrap.appendChild(b);
      return b;
    });

    const restartProgress = () => {
      progress.classList.remove("is-running");
      void progress.offsetWidth;
      if (!reduceMotion) progress.classList.add("is-running");
    };

    function go(index, user = false) {
      const prev = slides[current];
      current = (index + slides.length) % slides.length;
      slides.forEach((s, i) => {
        s.classList.toggle("is-active", i === current);
        s.classList.toggle("is-leaving", s === prev && i !== current);
        s.setAttribute("aria-hidden", String(i !== current));
      });
      setTimeout(() => prev.classList.remove("is-leaving"), 900);
      dots.forEach((d, i) => d.setAttribute("aria-selected", String(i === current)));
      indexEl.textContent = String(current + 1).padStart(2, "0");
      if (user) schedule();
    }

    function schedule() {
      clearTimeout(timer);
      if (reduceMotion) return;
      restartProgress();
      if (paused) return;
      timer = setTimeout(() => { go(current + 1); schedule(); }, AUTOPLAY_MS);
    }

    // Pause while hovered or focused; resume from the start of the slide.
    const pause = () => { paused = true; root.classList.add("is-paused"); clearTimeout(timer); };
    const resume = () => { paused = false; root.classList.remove("is-paused"); schedule(); };
    root.addEventListener("mouseenter", pause);
    root.addEventListener("mouseleave", resume);
    root.addEventListener("focusin", pause);
    root.addEventListener("focusout", (e) => { if (!root.contains(e.relatedTarget)) resume(); });
    document.addEventListener("visibilitychange", () => (document.hidden ? pause() : resume()));

    $("#prevReview").addEventListener("click", () => go(current - 1, true));
    $("#nextReview").addEventListener("click", () => go(current + 1, true));
    root.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") go(current - 1, true);
      if (e.key === "ArrowRight") go(current + 1, true);
    });
    addSwipe(root, () => go(current + 1, true), () => go(current - 1, true));

    go(0);
    // Start autoplay only when the carousel is on screen.
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => (entry.isIntersecting ? (!paused && schedule()) : clearTimeout(timer)));
    }, { threshold: 0.3 });
    io.observe(root);
  }

  /* ---------- Opening hours: highlight today ---------- */
  function markToday() {
    const day = new Date().getDay();
    const rows = $$(".hours tbody tr");
    // Row order in the table: Mon, Tue–Fri, Sat, Sun
    const rowIndex = day === 1 ? 0 : day >= 2 && day <= 5 ? 1 : day === 6 ? 2 : 3;
    if (rows[rowIndex]) rows[rowIndex].classList.add("is-today");
  }

  /* ---------------------------------------------------------
     BOOKING FORM (static demo)
     ---------------------------------------------------------
     Nothing is sent or stored. On submit we validate, then show a
     demo confirmation and offer to forward the details via WhatsApp.

     BOOKING BACKEND — how to connect a real service later:
     1. Form service (no server): create a form on Formspree, Getform
        or Basin and POST the data inside submitBooking():
          await fetch("https://formspree.io/f/<your-id>", {
            method: "POST",
            headers: { Accept: "application/json" },
            body: new FormData(form),
          });
     2. Google Sheets: deploy a Google Apps Script web app that appends
        rows to a sheet and fetch() its /exec URL the same way.
     3. Scheduling tools: replace the form with a Cal.com, Calendly,
        Fresha or Setmore embed for real-time availability and reminders.
     4. Own API: POST JSON to a serverless function (e.g. a Cloudflare
        Worker or Pages Function) that checks availability, stores the
        booking (D1/KV/database) and sends an SMS/WhatsApp confirmation.
     Only show "Appointment confirmed" once the backend returns success,
     and keep the client-side checks below — the server must validate too.
     --------------------------------------------------------- */
  function initBooking() {
    const form = $("#bookingForm");
    const success = $("#bookingSuccess");
    const dateInput = $("#bDate");
    const timeSelect = $("#bTime");

    const pad = (n) => String(n).padStart(2, "0");
    const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    const parseISO = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
    const toMinutes = (hhmm) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };
    const label = (mins) => {
      const h = Math.floor(mins / 60), m = mins % 60;
      return `${((h + 11) % 12) + 1}:${pad(m)} ${h < 12 ? "AM" : "PM"}`;
    };

    const today = new Date();
    const maxDate = new Date(today);
    maxDate.setDate(maxDate.getDate() + CONFIG.bookingWindowDays);
    dateInput.min = toISO(today);
    dateInput.max = toISO(maxDate);

    function fillSlots() {
      const prev = timeSelect.value;
      timeSelect.innerHTML = "";
      const add = (text, value = "", disabled = false) => {
        const o = document.createElement("option");
        o.textContent = text; o.value = value; o.disabled = disabled;
        timeSelect.appendChild(o);
      };

      if (!dateInput.value) { add("Pick a date first"); return; }
      const date = parseISO(dateInput.value);
      const hours = CONFIG.hours[date.getDay()];
      if (!hours) { add("Closed on this day"); return; }

      add("Select a time");
      const isToday = toISO(date) === toISO(new Date());
      const nowMins = new Date().getHours() * 60 + new Date().getMinutes() + 30; // 30-min lead time
      const open = toMinutes(hours[0]);
      const last = toMinutes(hours[1]) - CONFIG.lastSlotBeforeClose;
      let count = 0;
      for (let t = open; t <= last; t += CONFIG.slotMinutes) {
        if (isToday && t < nowMins) continue;
        add(label(t), label(t));
        count++;
      }
      if (!count) { timeSelect.innerHTML = ""; add("No slots left today"); }
      if ([...timeSelect.options].some((o) => o.value === prev && prev)) timeSelect.value = prev;
    }
    fillSlots();
    dateInput.addEventListener("change", () => { fillSlots(); validateField("date"); });

    const rules = {
      name: (v) => (v.trim().length < 2 ? "Please enter your name." : /[0-9]/.test(v) ? "Name shouldn't contain numbers." : ""),
      phone: (v) => {
        const digits = v.replace(/[\s\-()]/g, "").replace(/^(\+?91|0)/, "");
        if (!digits) return "Please enter your phone number.";
        return /^[6-9]\d{9}$/.test(digits) ? "" : "Enter a valid 10-digit Indian mobile number.";
      },
      service: (v) => (v ? "" : "Please choose a service."),
      date: (v) => {
        if (!v) return "Please pick a date.";
        const d = parseISO(v);
        if (toISO(d) < toISO(new Date())) return "Please choose today or a future date.";
        if (d > maxDate) return `We take bookings up to ${CONFIG.bookingWindowDays} days ahead.`;
        if (!CONFIG.hours[d.getDay()]) return "We're closed on Mondays — please pick another day.";
        return "";
      },
      time: (v) => (v ? "" : "Please choose a time."),
    };

    const fieldEl = (name) => form.elements[name];

    function validateField(name) {
      const input = fieldEl(name);
      const msg = rules[name](input.value);
      const wrap = input.closest(".field");
      wrap.classList.toggle("has-error", !!msg);
      input.setAttribute("aria-invalid", String(!!msg));
      $(".field__error", wrap).textContent = msg;
      return !msg;
    }

    Object.keys(rules).forEach((name) => {
      const input = fieldEl(name);
      const evt = input.tagName === "SELECT" ? "change" : "blur";
      input.addEventListener(evt, () => validateField(name));
      input.addEventListener("input", () => {
        if (input.closest(".field").classList.contains("has-error")) validateField(name);
      });
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const results = Object.keys(rules).map((n) => [n, validateField(n)]);
      const firstBad = results.find(([, ok]) => !ok);
      if (firstBad) {
        fieldEl(firstBad[0]).focus();
        return;
      }
      submitBooking();
    });

    function submitBooking() {
      const data = Object.fromEntries(new FormData(form));
      const date = parseISO(data.date).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });
      const service = data.service.split(" — ")[0];

      // ↓ Replace this block with a real request (see BOOKING BACKEND notes above).
      $("#successName").textContent = data.name.trim().split(" ")[0];
      $("#successSummary").textContent = `${service} on ${date} at ${data.time}.`;
      $("#successWhatsapp").href = whatsappLink(
        `Hi ${CONFIG.name}, I'd like to book an appointment.\n\nName: ${data.name.trim()}\nPhone: ${data.phone}\nService: ${service}\nDate: ${date}\nTime: ${data.time}`
      );

      form.hidden = true;
      success.hidden = false;
      success.focus({ preventScroll: true });
      const top = $("#booking .booking__form-wrap").getBoundingClientRect().top + window.scrollY - 80;
      if (window.innerWidth <= 1024) window.scrollTo({ top, behavior: reduceMotion ? "auto" : "smooth" });
    }

    $("#bookAgain").addEventListener("click", () => {
      form.reset();
      fillSlots();
      $$(".field", form).forEach((f) => { f.classList.remove("has-error"); $(".field__error", f).textContent = ""; });
      success.hidden = true;
      form.hidden = false;
      fieldEl("name").focus();
    });
  }

  /* ---------- Init ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    applyConfig();
    revealPage();
    initScroll();
    initScrollSpy();
    initMenu();
    initReveal();
    initCounters();
    initServicePreview();
    initGallery();
    initCarousel();
    markToday();
    initBooking();
  });
})();
