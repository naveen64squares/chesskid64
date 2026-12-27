/* =====================================================================
   chesskids64.com — Interactive Logic
   Features:
   - Sticky nav scroll & active link tracking + mobile menu
   - Program format switcher (All / 1-on-1 / Small Group)
   - Accurate Time Zone slot converter (IST, EST, CST, PST, CET)
   - Accessible FAQ accordion
   - Smart Free Trial Booking Modal & Inline Form (WhatsApp + Email + Copy)
   ===================================================================== */

(function () {
  "use strict";

  const WHATSAPP_NUMBER = "916369703862";
  const EMAIL_ADDRESS = "narendranvenugopal99@gmail.com";

  // Update footer year safely
  const yearEl = document.getElementById("currentYear");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* -------------------------------------------------------------------
     1. Sticky Header, Mobile Drawer & Active Nav Tracking
     ------------------------------------------------------------------- */
  const header = document.getElementById("siteHeader");
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mobileDrawer = document.getElementById("mobileDrawer");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  function updateHeaderState() {
    if (window.scrollY > 24) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
    }
  }

  function updateActiveNav() {
    const scrollPos = window.scrollY + 130;
    let activeId = "home";
    for (const sec of sections) {
      if (sec.offsetTop <= scrollPos) {
        activeId = sec.id;
      }
    }
    for (const link of navLinks) {
      const isActive = link.getAttribute("href") === `#${activeId}`;
      link.classList.toggle("active", isActive);
    }
  }

  window.addEventListener("scroll", () => {
    updateHeaderState();
    updateActiveNav();
  }, { passive: true });
  updateHeaderState();
  updateActiveNav();

  function closeMobileDrawer() {
    mobileDrawer.classList.remove("open");
    mobileDrawer.setAttribute("aria-hidden", "true");
    mobileMenuBtn.classList.remove("open");
    mobileMenuBtn.setAttribute("aria-expanded", "false");
  }

  mobileMenuBtn.addEventListener("click", () => {
    const isOpen = mobileDrawer.classList.toggle("open");
    mobileDrawer.setAttribute("aria-hidden", String(!isOpen));
    mobileMenuBtn.classList.toggle("open", isOpen);
    mobileMenuBtn.setAttribute("aria-expanded", String(isOpen));
  });

  document.querySelectorAll(".mobile-nav-link").forEach((link) => {
    link.addEventListener("click", closeMobileDrawer);
  });

  /* -------------------------------------------------------------------
     2. Scroll Reveal Observer
     ------------------------------------------------------------------- */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("visible"));
  }

  /* -------------------------------------------------------------------
     3. Program Format Switcher
     ------------------------------------------------------------------- */
  const formatBtns = document.querySelectorAll(".toggle-btn");
  const formatNotes = document.querySelectorAll("[data-format-note]");

  const formatNoteCopy = {
    all: [
      "Available: 1-on-1 & Small Group",
      "Available: 1-on-1 & Small Group",
      "Available: 1-on-1 & Small Group",
      "Best as: 1-on-1 Intensive or Pod",
    ],
    "1on1": [
      "1-on-1 Private · Custom pace & schedule",
      "1-on-1 Private · Dedicated coach focus",
      "1-on-1 Private · Personalized game review",
      "1-on-1 Private · Tournament repertoire",
    ],
    group: [
      "Small Group · Fun beginner cohort",
      "Small Group · Interactive tactic drills",
      "Small Group · Guided sparring & review",
      "Small Group Pod · Matched rated peers",
    ],
  };

  formatBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selected = btn.dataset.format;
      formatBtns.forEach((b) => {
        b.classList.toggle("active", b === btn);
        b.setAttribute("aria-selected", String(b === btn));
      });
      const copyArr = formatNoteCopy[selected] || formatNoteCopy.all;
      formatNotes.forEach((note, idx) => {
        note.textContent = copyArr[idx] || copyArr[0];
      });
    });
  });

  /* -------------------------------------------------------------------
     4. Time Zone Slot Converter (Accurate DST via Intl.DateTimeFormat)
     ------------------------------------------------------------------- */
  // Reference slots defined in UTC for reliable conversion across IST, EST/EDT, CST/CDT, PST/PDT, CET/CEST
  // Day anchor: Monday (2026-12-28) & Saturday (2027-01-02)
  const SAMPLE_SLOTS = [
    {
      label: "Weekday Batch A",
      utcIso: "2026-12-28T11:30:00Z", // 5:00 PM IST
      durationMin: 60,
      daysPattern: "Mon & Wed",
      level: "Pawn Starters & Knight Explorers",
      badge: "Popular in India & SE",
    },
    {
      label: "Weekday Batch B",
      utcIso: "2026-12-28T14:30:00Z", // 8:00 PM IST | 9:30 AM EST | 3:30 PM CET
      durationMin: 60,
      daysPattern: "Tue & Thu",
      level: "Knight Explorers & Intermediate",
      badge: "Global Overlap",
    },
    {
      label: "US After-School Slot",
      utcIso: "2026-12-28T22:00:00Z", // 5:00 PM EST | 2:00 PM PST | 3:30 AM IST next day
      durationMin: 60,
      daysPattern: "Tue & Thu",
      level: "All Levels (1-on-1 & Group)",
      badge: "US & Canada Friendly",
    },
    {
      label: "Weekend Global Slot",
      utcIso: "2027-01-02T14:00:00Z", // 7:30 PM IST | 9:00 AM EST | 3:00 PM CET
      durationMin: 60,
      daysPattern: "Sat & Sun",
      level: "Foundation to Tournament Prep",
      badge: "All 4 Countries",
    },
  ];

  const tzTabs = document.querySelectorAll(".tz-tab");
  const selectedTzNameEl = document.getElementById("selectedTzName");
  const liveClockEl = document.getElementById("liveLocalClock");
  const slotsGridEl = document.getElementById("slotsGrid");
  const tzRequestBtn = document.getElementById("tzRequestBtn");

  let activeTz = "Asia/Kolkata";
  let activeTzLabel = "India (IST)";

  function formatTimeRange(utcIso, durationMin, timeZone) {
    const start = new Date(utcIso);
    const end = new Date(start.getTime() + durationMin * 60000);
    const timeFmt = new Intl.DateTimeFormat("en-US", {
      timeZone,
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
    const tzPartFmt = new Intl.DateTimeFormat("en-US", {
      timeZone,
      timeZoneName: "short",
    });
    const tzShort = (tzPartFmt.formatToParts(start).find((p) => p.type === "timeZoneName") || {}).value || "";
    const weekday = new Intl.DateTimeFormat("en-US", { timeZone, weekday: "short" }).format(start);
    return {
      range: `${timeFmt.format(start)} – ${timeFmt.format(end)}`,
      shortTime: timeFmt.format(start),
      tzShort,
      weekday,
    };
  }

  function renderSlots() {
    if (!slotsGridEl) return;
    const isIndia = activeTz === "Asia/Kolkata";
    const refTz = isIndia ? "America/New_York" : "Asia/Kolkata";
    const refLabel = isIndia ? "EST" : "IST";

    slotsGridEl.innerHTML = SAMPLE_SLOTS.map((slot) => {
      const local = formatTimeRange(slot.utcIso, slot.durationMin, activeTz);
      const ref = formatTimeRange(slot.utcIso, slot.durationMin, refTz);
      return `
        <article class="slot-card">
          <div class="slot-tag-row">
            <span class="slot-days">${slot.daysPattern}</span>
            <span class="slot-pill">${slot.badge}</span>
          </div>
          <div class="slot-time-main">${local.range}</div>
          <div class="slot-time-ref">${local.tzShort} · Also ${ref.shortTime} ${refLabel}</div>
          <div class="slot-level">${slot.level}</div>
          <button
            type="button"
            class="btn btn-outline-dark btn-sm"
            data-open-modal="trial"
            data-prefill-tz="${mapIanaToSelectValue(activeTz)}"
            data-prefill-notes="Interested in ${slot.daysPattern} at ${local.range} (${local.tzShort})"
          >
            Reserve Trial Slot
          </button>
        </article>
      `;
    }).join("");

    // Bind dynamic buttons inside slot cards
    slotsGridEl.querySelectorAll("[data-open-modal='trial']").forEach((btn) => {
      btn.addEventListener("click", handleModalTriggerClick);
    });
  }

  function mapIanaToSelectValue(iana) {
    switch (iana) {
      case "Asia/Kolkata": return "India (IST)";
      case "America/New_York": return "USA — East (EST/EDT)";
      case "America/Chicago": return "USA — Central (CST/CDT)";
      case "America/Los_Angeles": return "USA — West (PST/PDT)";
      case "Europe/Stockholm": return "Sweden (CET/CEST)";
      default: return "India (IST)";
    }
  }

  function updateLiveClock() {
    if (!liveClockEl) return;
    const now = new Date();
    const formatted = new Intl.DateTimeFormat("en-US", {
      timeZone: activeTz,
      weekday: "short",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZoneName: "short",
    }).format(now);
    liveClockEl.textContent = `Now: ${formatted}`;
  }

  tzTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      activeTz = tab.dataset.tz;
      activeTzLabel = tab.dataset.tzLabel;
      tzTabs.forEach((t) => {
        t.classList.toggle("active", t === tab);
        t.setAttribute("aria-selected", String(t === tab));
      });
      if (selectedTzNameEl) selectedTzNameEl.textContent = activeTzLabel;
      if (tzRequestBtn) tzRequestBtn.dataset.prefillTz = mapIanaToSelectValue(activeTz);
      renderSlots();
      updateLiveClock();
    });
  });

  renderSlots();
  updateLiveClock();
  setInterval(updateLiveClock, 30000);

  /* -------------------------------------------------------------------
     5. FAQ Accordion
     ------------------------------------------------------------------- */
  const faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach((item) => {
    const qBtn = item.querySelector(".faq-question");
    const answer = item.querySelector(".faq-answer");
    qBtn.addEventListener("click", () => {
      const willOpen = !item.classList.contains("open");
      faqItems.forEach((other) => {
        other.classList.remove("open");
        other.querySelector(".faq-question").setAttribute("aria-expanded", "false");
        other.querySelector(".faq-answer").classList.remove("open");
      });
      if (willOpen) {
        item.classList.add("open");
        qBtn.setAttribute("aria-expanded", "true");
        answer.classList.add("open");
      }
    });
  });

  /* -------------------------------------------------------------------
     6. Quick Trial Modal & Smart Booking Form Logic
     ------------------------------------------------------------------- */
  const modalBackdrop = document.getElementById("trialModal");
  const modalCloseBtn = document.getElementById("modalCloseBtn");
  const modalForm = document.getElementById("modalTrialForm");
  let lastFocusedTrigger = null;

  function openTrialModal(prefill = {}) {
    lastFocusedTrigger = document.activeElement;
    closeMobileDrawer();

    // Reset success view when opening fresh
    const modalSuccess = modalBackdrop.querySelector(".form-success");
    if (modalSuccess && !modalSuccess.hidden) {
      modalSuccess.hidden = true;
      modalForm.hidden = false;
    }

    if (prefill.program) {
      const sel = document.getElementById("modalLevel");
      if (sel) sel.value = prefill.program;
    }
    if (prefill.format) {
      const sel = document.getElementById("modalFormat");
      if (sel) sel.value = prefill.format;
    }
    if (prefill.tz) {
      const sel = document.getElementById("modalTimezone");
      if (sel) sel.value = prefill.tz;
    }
    if (prefill.notes) {
      const inp = document.getElementById("modalNotes");
      if (inp) inp.value = prefill.notes;
    }

    modalBackdrop.classList.add("open");
    modalBackdrop.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");

    setTimeout(() => {
      const firstInput = document.getElementById("modalParent");
      if (firstInput) firstInput.focus();
    }, 60);
  }

  function closeTrialModal() {
    modalBackdrop.classList.remove("open");
    modalBackdrop.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === "function") {
      lastFocusedTrigger.focus();
    }
  }

  function handleModalTriggerClick(e) {
    const btn = e.currentTarget;
    openTrialModal({
      program: btn.dataset.prefillProgram || "",
      format: btn.dataset.prefillFormat || "",
      tz: btn.dataset.prefillTz || "",
      notes: btn.dataset.prefillNotes || "",
    });
  }

  document.querySelectorAll("[data-open-modal='trial']").forEach((btn) => {
    btn.addEventListener("click", handleModalTriggerClick);
  });

  if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeTrialModal);

  modalBackdrop.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) closeTrialModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modalBackdrop.classList.contains("open")) {
      closeTrialModal();
    }
  });

  function setupBookingForm(formEl) {
    if (!formEl) return;
    const container = formEl.parentElement;
    const errorEl = formEl.querySelector(".form-error");
    const successBox = container.querySelector(".form-success");
    const summaryEl = successBox.querySelector(".summary-preview");
    const waBtn = successBox.querySelector(".js-send-whatsapp");
    const emailBtn = successBox.querySelector(".js-send-email");
    const copyBtn = successBox.querySelector(".js-copy-summary");
    const resetBtn = successBox.querySelector(".js-reset-form");

    let latestSummary = "";

    formEl.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(formEl);
      const parentName = (data.get("parentName") || "").toString().trim();
      const studentName = (data.get("studentName") || "").toString().trim();
      const timezone = (data.get("timezone") || "").toString().trim();
      const format = (data.get("format") || "").toString().trim();
      const program = (data.get("program") || "").toString().trim();
      const contact = (data.get("contact") || "").toString().trim();
      const notes = (data.get("notes") || "").toString().trim();

      if (!parentName || !studentName || !contact) {
        errorEl.textContent = "Please fill in Parent Name, Child's Name & Age, and your Email or WhatsApp.";
        errorEl.hidden = false;
        return;
      }

      errorEl.hidden = true;

      const lines = [
        "Hi chesskids64.com! I would like to book a Free Trial Class.",
        "",
        `Parent Name: ${parentName}`,
        `Student Name & Age: ${studentName}`,
        `Country / Time Zone: ${timezone}`,
        `Class Format: ${format}`,
        `Program / Level: ${program}`,
        `Contact: ${contact}`,
      ];
      if (notes) lines.push(`Preferred Days / Notes: ${notes}`);

      latestSummary = lines.join("\n");
      summaryEl.textContent = latestSummary;

      const encodedMsg = encodeURIComponent(latestSummary);
      const encodedSubject = encodeURIComponent(`Free Trial Class Request — ${studentName} (${timezone}) | chesskids64.com`);

      waBtn.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMsg}`;
      emailBtn.href = `mailto:${EMAIL_ADDRESS}?subject=${encodedSubject}&body=${encodedMsg}`;

      formEl.hidden = true;
      successBox.hidden = false;
    });

    copyBtn.addEventListener("click", async () => {
      if (!latestSummary) return;
      try {
        await navigator.clipboard.writeText(latestSummary);
        copyBtn.innerHTML = `<svg width="15" height="15"><use href="#icon-check"/></svg> Copied!`;
        setTimeout(() => {
          copyBtn.innerHTML = `<svg width="15" height="15"><use href="#icon-copy"/></svg> Copy Booking Details`;
        }, 2200);
      } catch {
        const range = document.createRange();
        range.selectNodeContents(summaryEl);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      }
    });

    resetBtn.addEventListener("click", () => {
      successBox.hidden = true;
      formEl.hidden = false;
    });
  }

  setupBookingForm(document.getElementById("inlineTrialForm"));
  setupBookingForm(modalForm);
})();
