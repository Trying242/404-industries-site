(function () {
  "use strict";

  const fieldMessages = {
    name: {
      valueMissing: "Enter your name.",
      tooShort: "Use at least 2 characters."
    },
    email: {
      valueMissing: "Enter an email address.",
      typeMismatch: "Use a complete email address, like name@studio.com."
    },
    phone: {
      valueMissing: "Enter a phone number so we can call you back."
    },
    site: {
      typeMismatch: "Use a full web address, including https://."
    },
    project: {
      valueMissing: "Select a project type."
    },
    message: {
      valueMissing: "Tell us a little about the project.",
      tooShort: "Add a bit more detail — at least 20 characters."
    },
    consent: {
      valueMissing: "Confirm you understand this demo stays in the browser."
    }
  };

  function start() {
    initTheme();
    initNav();
    initProgress();
    initSpy();
    initRegions();
    initWork();
    initTabs();
    initSort();
    initSpecimen();
    initGlossary();
    initDialog();
    initForm();
    initCounts();
    initSlash();
  }

  function initTheme() {
    const button = document.getElementById("themeToggle");
    const meta = document.querySelector('meta[name="theme-color"]');
    const paint = (theme) => {
      if (meta) meta.content = theme === "dark" ? "#12110e" : "#f4f0e7";
    };
    paint(document.documentElement.dataset.theme || "light");
    if (!button) return;
    button.addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      try {
        localStorage.setItem("theme", next);
      } catch (error) {
        /* Storage can be blocked. The theme still applies for this view. */
      }
      paint(next);
    });
  }

  function initNav() {
    const toggle = document.getElementById("navToggle");
    const panel = document.getElementById("navPanel");
    if (!toggle || !panel) return;
    const label = toggle.querySelector(".visually-hidden");

    const close = (focusToggle) => {
      panel.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      if (label) label.textContent = "Menu";
      if (focusToggle) toggle.focus();
    };

    toggle.addEventListener("click", () => {
      const open = !panel.classList.contains("is-open");
      panel.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      if (label) label.textContent = open ? "Close menu" : "Menu";
    });

    panel.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => close(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && panel.classList.contains("is-open")) close(true);
    });

    document.addEventListener("click", (event) => {
      if (!panel.classList.contains("is-open")) return;
      if (panel.contains(event.target) || toggle.contains(event.target)) return;
      close(false);
    });

    let wide = window.innerWidth > 860;
    window.addEventListener("resize", () => {
      const nowWide = window.innerWidth > 860;
      if (nowWide && !wide) close(false);
      wide = nowWide;
    });
  }

  function initProgress() {
    const bar = document.getElementById("readProgress");
    const header = document.querySelector(".site-header");
    if (!bar) return;
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.value = max > 0 ? Math.round((window.scrollY / max) * 100) : 0;
      header?.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    onScroll();
    document.addEventListener("scroll", onScroll, { passive: true });
  }

  function initSpy() {
    const links = [...document.querySelectorAll("[data-spy]")];
    const sections = [...document.querySelectorAll("main section[id]")];
    if (!links.length || !sections.length || !("IntersectionObserver" in window)) return;
    const visible = new Set();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        });
        const current = sections.find((section) => visible.has(section.id));
        links.forEach((link) => {
          const on = current && link.getAttribute("href") === `#${current.id}`;
          if (on) link.setAttribute("aria-current", "true");
          else link.removeAttribute("aria-current");
        });
      },
      { rootMargin: "-40% 0px -50% 0px", threshold: 0 }
    );
    sections.forEach((section) => observer.observe(section));
  }

  function initRegions() {
    const buttons = [...document.querySelectorAll("[data-region]")];
    const lines = [...document.querySelectorAll("[data-line]")];
    const label = document.getElementById("regionLabel");
    if (!buttons.length) return;

    const select = (region) => {
      buttons.forEach((button) => {
        button.setAttribute("aria-pressed", String(button.dataset.region === region));
      });
      lines.forEach((line) => line.classList.toggle("is-hot", line.dataset.line === region));
      if (label) label.textContent = region;
    };

    buttons.forEach((button) => {
      button.addEventListener("click", () => select(button.dataset.region));
    });
  }

  function initWork() {
    const form = document.getElementById("workFinder");
    const search = document.getElementById("workSearch");
    const cards = [...document.querySelectorAll(".work-card")].map((article) => article.closest("li"));
    const chips = [...document.querySelectorAll("[data-filter]")];
    const empty = document.getElementById("workEmpty");
    const count = document.getElementById("workCount");
    let filter = "all";

    const apply = () => {
      const query = (search?.value || "").trim().toLowerCase();
      let shown = 0;
      cards.forEach((item) => {
        const article = item.querySelector(".work-card");
        const kind = article?.dataset.kind || "";
        const text = article?.textContent.toLowerCase() || "";
        const match = (filter === "all" || kind === filter) && (!query || text.includes(query));
        item.hidden = !match;
        if (match) shown += 1;
      });
      if (empty) empty.hidden = shown !== 0;
      if (count) {
        const noun = shown === 1 ? "project" : "projects";
        count.textContent = shown === cards.length && !query && filter === "all"
          ? `Showing all ${shown} projects`
          : `Showing ${shown} ${noun}`;
      }
    };

    chips.forEach((chip) => {
      chip.addEventListener("click", () => {
        filter = chip.dataset.filter || "all";
        chips.forEach((item) => item.setAttribute("aria-pressed", String(item === chip)));
        apply();
      });
    });

    search?.addEventListener("input", apply);
    form?.addEventListener("submit", (event) => {
      event.preventDefault();
      apply();
    });
  }

  function initTabs() {
    const tabs = [...document.querySelectorAll('[role="tab"]')];
    if (!tabs.length) return;

    const activate = (tab, focus) => {
      tabs.forEach((item) => {
        const selected = item === tab;
        item.setAttribute("aria-selected", String(selected));
        item.tabIndex = selected ? 0 : -1;
        const panel = document.getElementById(item.getAttribute("aria-controls"));
        if (panel) panel.hidden = !selected;
      });
      if (focus) tab.focus();
    };

    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => activate(tab, false));
      tab.addEventListener("keydown", (event) => {
        let next = null;
        if (event.key === "ArrowRight" || event.key === "ArrowDown") next = tabs[(index + 1) % tabs.length];
        if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = tabs[(index - 1 + tabs.length) % tabs.length];
        if (event.key === "Home") next = tabs[0];
        if (event.key === "End") next = tabs[tabs.length - 1];
        if (!next) return;
        event.preventDefault();
        activate(next, true);
      });
    });
  }

  function initSort() {
    const table = document.getElementById("patternTable");
    if (!table) return;
    const headers = [...table.querySelectorAll("thead th")];
    const body = table.querySelector("tbody");

    headers.forEach((header, index) => {
      const button = header.querySelector("button");
      if (!button) return;
      button.addEventListener("click", () => {
        const direction = header.getAttribute("aria-sort") === "ascending" ? "descending" : "ascending";
        headers.forEach((item) => item.setAttribute("aria-sort", "none"));
        header.setAttribute("aria-sort", direction);
        const rows = [...body.querySelectorAll("tr")];
        rows.sort((a, b) => {
          const result = a.cells[index].textContent.trim().localeCompare(
            b.cells[index].textContent.trim(),
            undefined,
            { numeric: true, sensitivity: "base" }
          );
          return direction === "ascending" ? result : -result;
        });
        rows.forEach((row) => body.appendChild(row));
      });
    });
  }

  function initSpecimen() {
    const form = document.getElementById("specimenForm");
    const email = document.getElementById("specimenEmail");
    const note = document.getElementById("specimenNote");
    const meter = document.getElementById("specimenMeter");
    const count = document.getElementById("specimenCount");
    const result = document.getElementById("specimenResult");
    if (!form || !email || !note || !meter || !count || !result) return;

    const syncNote = () => {
      const length = note.value.length;
      meter.value = length;
      count.textContent = `${length} / ${note.maxLength}`;
    };

    const report = () => {
      if (!email.value.trim()) {
        result.textContent = "Type an address. The result updates as you go.";
        email.removeAttribute("aria-invalid");
        return;
      }
      if (email.validity.typeMismatch) {
        result.textContent = "Not valid yet. Try a form like name@studio.com.";
        email.setAttribute("aria-invalid", "true");
        return;
      }
      result.textContent = "That address is valid. This specimen does not send it.";
      email.removeAttribute("aria-invalid");
    };

    note.addEventListener("input", syncNote);
    email.addEventListener("input", report);
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      report();
      if (!email.value.trim()) {
        result.textContent = "Enter an email address to check.";
        email.setAttribute("aria-invalid", "true");
        email.focus();
      }
    });
  }

  function initGlossary() {
    const glossary = document.getElementById("glossary");
    if (!glossary || typeof glossary.showPopover === "function") return;
    glossary.removeAttribute("popover");
    glossary.classList.add("is-inline");
    document.querySelectorAll("[popovertarget='glossary']").forEach((button) => {
      button.hidden = true;
    });
  }

  function initDialog() {
    const dialog = document.getElementById("briefDialog");
    if (!dialog || typeof dialog.showModal !== "function") return;
    document.querySelectorAll("[data-open-brief]").forEach((button) => {
      button.addEventListener("click", () => dialog.showModal());
    });
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });
    document.getElementById("briefToForm")?.addEventListener("click", () => {
      dialog.close();
    });
  }

  function messageFor(field) {
    const map = fieldMessages[field.name] || {};
    const reason = Object.keys(map).find((key) => field.validity[key]);
    if (reason) return map[reason];
    if (field.validity.valid) return "";
    return field.validationMessage;
  }

  function showFieldError(field) {
    const error = document.getElementById(`${field.id}-error`);
    if (!error) return;
    const active = field.dataset.touched === "true" || field.form?.dataset.submitted === "true";
    const message = active ? messageFor(field) : "";
    error.hidden = !message;
    error.textContent = message;
    const wrapper = field.closest(".field");
    if (message) {
      field.setAttribute("aria-invalid", "true");
      wrapper?.classList.add("is-invalid");
    } else {
      field.removeAttribute("aria-invalid");
      wrapper?.classList.remove("is-invalid");
    }
  }

  function formatBudget(value) {
    return `$${value}k`;
  }

  function initForm() {
    const form = document.getElementById("contactForm");
    if (!form) return;
    const confirmation = document.getElementById("confirmation");
    const list = document.getElementById("confirmationList");
    const message = document.getElementById("message");
    const messageCount = document.getElementById("messageCount");
    const meter = document.getElementById("messageMeter");
    const budget = document.getElementById("budget");
    const budgetOut = document.getElementById("budgetOut");
    const phone = document.getElementById("phone");
    const phoneOptional = document.getElementById("phoneOptional");

    const syncMessage = () => {
      if (!message) return;
      const length = message.value.length;
      if (messageCount) messageCount.textContent = `${length} / ${message.maxLength}`;
      if (meter) meter.value = length;
    };

    const syncBudget = () => {
      if (!budget) return;
      const label = formatBudget(budget.value);
      if (budgetOut) budgetOut.textContent = label;
      budget.setAttribute("aria-valuetext", `${budget.value} thousand dollars`);
    };

    const syncReply = () => {
      const usePhone = form.querySelector('input[name="reply"]:checked')?.value === "phone";
      if (phone) phone.required = usePhone;
      if (phoneOptional) phoneOptional.textContent = usePhone ? "(required)" : "(optional)";
      if (phone && (phone.dataset.touched === "true" || form.dataset.submitted === "true")) {
        showFieldError(phone);
      }
    };

    const fields = [...form.querySelectorAll("input, select, textarea")].filter((field) => field.id && document.getElementById(`${field.id}-error`));

    message?.addEventListener("input", () => {
      syncMessage();
      if (message.dataset.touched === "true" || form.dataset.submitted === "true") showFieldError(message);
    });
    budget?.addEventListener("input", syncBudget);
    form.querySelectorAll('input[name="reply"]').forEach((radio) => {
      radio.addEventListener("change", syncReply);
    });

    fields.forEach((field) => {
      field.addEventListener("blur", () => {
        field.dataset.touched = "true";
        showFieldError(field);
      });
      field.addEventListener("input", () => {
        if (field.dataset.touched === "true" || form.dataset.submitted === "true") showFieldError(field);
      });
    });

    syncMessage();
    syncBudget();
    syncReply();

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      form.dataset.submitted = "true";
      fields.forEach(showFieldError);
      const firstInvalid = fields.find((field) => !field.validity.valid);
      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }
      fillConfirmation(form, list);
      form.hidden = true;
      if (confirmation) {
        confirmation.hidden = false;
        confirmation.focus();
      }
    });

    document.getElementById("resetForm")?.addEventListener("click", () => {
      form.reset();
      delete form.dataset.submitted;
      fields.forEach((field) => {
        delete field.dataset.touched;
        showFieldError(field);
      });
      syncMessage();
      syncBudget();
      syncReply();
      if (confirmation) confirmation.hidden = true;
      form.hidden = false;
      document.getElementById("name")?.focus();
    });
  }

  function fillConfirmation(form, list) {
    if (!list) return;
    list.replaceChildren();
    const data = new FormData(form);
    const labels = [
      ["name", "Name"],
      ["email", "Email"],
      ["reply", "Reply by"],
      ["phone", "Phone"],
      ["site", "Website"],
      ["project", "Project type"],
      ["budget", "Budget"],
      ["start", "Target start"],
      ["referral", "Found us through"],
      ["message", "Project"]
    ];

    labels.forEach(([key, label]) => {
      let value = String(data.get(key) || "").trim();
      if (!value) return;
      if (key === "budget") value = formatBudget(value);
      if (key === "reply") value = value === "phone" ? "Phone" : "Email";
      if (key === "start") {
        const date = new Date(`${value}T00:00:00`);
        if (!Number.isNaN(date.getTime())) {
          value = new Intl.DateTimeFormat("en-US", { dateStyle: "long" }).format(date);
        }
      }
      const term = document.createElement("dt");
      term.textContent = label;
      const detail = document.createElement("dd");
      detail.textContent = value;
      list.append(term, detail);
    });
  }

  function initCounts() {
    const patternCount = document.getElementById("patternCount");
    const studyCount = document.getElementById("studyCount");
    if (patternCount) patternCount.textContent = String(document.querySelectorAll("[data-pattern]").length);
    if (studyCount) studyCount.textContent = String(document.querySelectorAll(".work-card").length);
  }

  function initSlash() {
    document.addEventListener("keydown", (event) => {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
      const active = document.activeElement;
      const tag = active?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || active?.isContentEditable) return;
      if (document.querySelector("dialog[open]")) return;
      event.preventDefault();
      const search = document.getElementById("workSearch");
      if (!search) return;
      search.scrollIntoView({ block: "center" });
      search.focus();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
