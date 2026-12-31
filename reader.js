// THE BLEED — Webtoon Reader & Black/Gold Thumbnail Controller
(function () {
  const STORAGE_KEY_MODE = "the_bleed_text_mode_v3";
  const STORAGE_KEY_PROGRESS = "the_bleed_last_chapter_page";

  const CHAPTER_META = {
    "chapter-1.html": { label: "CH. 01", title: "First Ash", meta: "Arc 1 • Opening" },
    "chapter-2.html": { label: "CH. 02", title: "Basalt Ledger", meta: "Arc 1 • Basin" },
    "chapter-3.html": { label: "CH. 03", title: "Fault-Read", meta: "Arc 1 • Rift" },
    "chapter-4.html": { label: "CH. 04", title: "Second Health Bar", meta: "34 Pages • [Ember-Sink] • 74%" },
    "chapter-5.html": { label: "CH. 05", title: "Three Days in the Static", meta: "Rust-Weald • Next" },
  };

  function makeThumbSvg(label, title, meta) {
    const esc = (s) =>
      String(s)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="270" viewBox="0 0 480 270">' +
      "<defs><linearGradient id='bg' x1='0' y1='0' x2='1' y2='1'>" +
      "<stop offset='0%' stop-color='#17120a'/><stop offset='100%' stop-color='#070607'/>" +
      "</linearGradient></defs>" +
      "<rect width='480' height='270' fill='url(#bg)'/>" +
      "<rect x='8' y='8' width='464' height='254' rx='8' fill='none' stroke='#d4a64a' stroke-width='2.5'/>" +
      "<text x='28' y='46' fill='#e5b84b' font-family='monospace' font-size='18' font-weight='700' letter-spacing='3'>" +
      esc(label) +
      "</text>" +
      "<text x='28' y='132' fill='#f4efe6' font-family='sans-serif' font-size='30' font-weight='800'>" +
      esc(title) +
      "</text>" +
      "<text x='28' y='228' fill='#b5aa96' font-family='monospace' font-size='15'>" +
      esc(meta) +
      "</text></svg>";
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  // Hydrate chapter card thumbnails on index.html if missing or broken
  document.querySelectorAll("[data-chapter-thumb]").forEach((el) => {
    const href = el.getAttribute("href") || el.dataset.chapterThumb || "";
    const info = CHAPTER_META[href] || {
      label: el.dataset.label || "CH.",
      title: el.dataset.title || "The Bleed",
      meta: el.dataset.meta || "Arc 1",
    };
    const img = el.querySelector("img");
    const fallback = makeThumbSvg(info.label, info.title, info.meta);
    if (!img) {
      const created = document.createElement("img");
      created.src = fallback;
      created.alt = `${info.label} ${info.title}`;
      el.appendChild(created);
    } else {
      img.addEventListener("error", () => {
        img.src = fallback;
      });
      if (!img.getAttribute("src")) img.src = fallback;
    }
  });

  // Continue Reading button on index.html
  const continueBtn = document.getElementById("continueReadingBtn");
  if (continueBtn) {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_PROGRESS);
      if (raw) {
        const saved = JSON.parse(raw);
        if (saved && saved.href && Number(saved.page) > 1) {
          continueBtn.href = `${saved.href}#page-${saved.page}`;
          continueBtn.textContent = `Continue Reading (Ch. ${saved.chapter || "4"}, Pg. ${saved.page})`;
          continueBtn.style.display = "inline-flex";
        }
      }
    } catch (_) {}
  }

  // Reader page logic
  const pages = Array.from(document.querySelectorAll(".comic-page"));
  if (!pages.length) return;

  const progressFill = document.getElementById("progressFill");
  const pageCounter = document.getElementById("pageCounter");
  const nav = document.getElementById("readerNav");
  const modeButtons = Array.from(document.querySelectorAll("[data-mode]"));
  const chapterSelect = document.getElementById("chapterSelect");

  function setMode(mode) {
    document.body.classList.remove("mode-manga", "mode-below", "mode-art");
    document.body.classList.add(`mode-${mode}`);
    localStorage.setItem(STORAGE_KEY_MODE, mode);
    modeButtons.forEach((btn) => btn.classList.toggle("active", btn.dataset.mode === mode));
  }

  setMode(localStorage.getItem(STORAGE_KEY_MODE) || "manga");
  modeButtons.forEach((btn) => btn.addEventListener("click", () => setMode(btn.dataset.mode)));

  const quickToggle = document.getElementById("quickTextToggle");
  if (quickToggle) {
    const order = ["manga", "below", "art"];
    const labels = { manga: "Text: Manga", below: "Text: Below", art: "Text: Off" };
    const syncLabel = () => {
      const cur = localStorage.getItem(STORAGE_KEY_MODE) || "manga";
      quickToggle.textContent = labels[cur] || "Text: Manga";
    };
    syncLabel();
    quickToggle.addEventListener("click", () => {
      const cur = localStorage.getItem(STORAGE_KEY_MODE) || "manga";
      setMode(order[(order.indexOf(cur) + 1) % order.length]);
      syncLabel();
    });
  }

  if (chapterSelect) {
    chapterSelect.addEventListener("change", () => {
      const val = chapterSelect.value;
      if (val === "all") {
        window.location.href = "index.html#chapters";
      } else if (val && val !== window.location.pathname.split("/").pop()) {
        window.location.href = val;
      }
    });
  }

  let lastScrollY = window.scrollY;
  let currentPage = 1;
  const currentFile = window.location.pathname.split("/").pop() || "chapter-4.html";
  const chapterMatch = currentFile.match(/chapter-(\d+)\.html/i);
  const chapterNum = chapterMatch ? chapterMatch[1] : "4";

  function updateScroll() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
    if (progressFill) progressFill.style.width = `${pct.toFixed(1)}%`;

    if (nav) {
      if (scrollTop > 180 && scrollTop > lastScrollY + 8) nav.classList.add("nav-hidden");
      else if (scrollTop < lastScrollY - 8 || scrollTop <= 180) nav.classList.remove("nav-hidden");
    }
    lastScrollY = scrollTop;

    const mid = window.innerHeight * 0.45;
    for (const el of pages) {
      const rect = el.getBoundingClientRect();
      if (rect.top <= mid && rect.bottom >= mid * 0.4) {
        const num = Number(el.dataset.page);
        if (num && num !== currentPage) {
          currentPage = num;
          if (pageCounter) pageCounter.textContent = `Page ${currentPage} / ${pages.length}`;
          localStorage.setItem(
            STORAGE_KEY_PROGRESS,
            JSON.stringify({ href: currentFile, chapter: chapterNum, page: currentPage })
          );
        }
        break;
      }
    }
  }

  window.addEventListener("scroll", updateScroll, { passive: true });
  updateScroll();

  document.addEventListener("keydown", (e) => {
    if (e.target.tagName === "SELECT" || e.target.tagName === "INPUT") return;
    if (e.key === "ArrowRight" || e.key.toLowerCase() === "j") {
      const target = Math.min(pages.length, currentPage + 1);
      document.getElementById(`page-${target}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
    } else if (e.key === "ArrowLeft" || e.key.toLowerCase() === "k") {
      const target = Math.max(1, currentPage - 1);
      document.getElementById(`page-${target}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
    } else if (e.key.toLowerCase() === "t") {
      quickToggle?.click();
    }
  });
})();
