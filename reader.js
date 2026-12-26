// THE BLEED — Webtoon Reader Controls
(function () {
  const STORAGE_KEY_MODE = "the_bleed_text_mode_v2";
  const STORAGE_KEY_PROGRESS = "the_bleed_ch01_page";

  // Continue Reading button on index.html
  const continueBtn = document.getElementById("continueReadingBtn");
  if (continueBtn) {
    const savedPage = localStorage.getItem(STORAGE_KEY_PROGRESS);
    if (savedPage && Number(savedPage) > 1) {
      continueBtn.href = `chapter-01.html#page-${savedPage}`;
      continueBtn.textContent = `Continue Reading (Page ${savedPage})`;
      continueBtn.style.display = "inline-flex";
    }
  }

  // Reader page logic
  const pages = Array.from(document.querySelectorAll(".comic-page"));
  if (!pages.length) return;

  const progressFill = document.getElementById("progressFill");
  const pageCounter = document.getElementById("pageCounter");
  const nav = document.getElementById("readerNav");
  const modeButtons = Array.from(document.querySelectorAll("[data-mode]"));
  const chapterSelect = document.getElementById("chapterSelect");
  const modal = document.getElementById("nextChapterModal");

  // Text Mode switching (manga | below | art)
  function setMode(mode) {
    document.body.classList.remove("mode-manga", "mode-below", "mode-art");
    document.body.classList.add(`mode-${mode}`);
    localStorage.setItem(STORAGE_KEY_MODE, mode);
    modeButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.mode === mode);
    });
  }

  const initialMode = localStorage.getItem(STORAGE_KEY_MODE) || "manga";
  setMode(initialMode);

  modeButtons.forEach((btn) => {
    btn.addEventListener("click", () => setMode(btn.dataset.mode));
  });

  // Cycle text mode with quick button in top nav
  const quickToggle = document.getElementById("quickTextToggle");
  if (quickToggle) {
    const order = ["manga", "below", "art"];
    const labels = { manga: "Text: Manga", below: "Text: Below", art: "Text: Off" };
    function syncQuickLabel() {
      const cur = localStorage.getItem(STORAGE_KEY_MODE) || "manga";
      quickToggle.textContent = labels[cur] || "Text: Manga";
    }
    syncQuickLabel();
    quickToggle.addEventListener("click", () => {
      const cur = localStorage.getItem(STORAGE_KEY_MODE) || "manga";
      const next = order[(order.indexOf(cur) + 1) % order.length];
      setMode(next);
      syncQuickLabel();
    });
    modeButtons.forEach((b) => b.addEventListener("click", syncQuickLabel));
  }

  // Next Chapter modal handlers
  function openNextModal() {
    if (modal) modal.classList.add("open");
  }
  function closeNextModal() {
    if (modal) modal.classList.remove("open");
  }
  document.querySelectorAll(".js-next-chapter").forEach((el) => {
    el.addEventListener("click", (e) => {
      const href = el.getAttribute("href");
      if (!href || href === "#next-chapter") {
        e.preventDefault();
        openNextModal();
      }
    });
  });
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal || e.target.closest(".js-close-modal")) closeNextModal();
    });
  }

  // Chapter dropdown selector
  if (chapterSelect) {
    chapterSelect.addEventListener("change", () => {
      if (chapterSelect.value === "ch02") {
        openNextModal();
        chapterSelect.value = "ch01";
      } else if (chapterSelect.value === "all") {
        window.location.href = "index.html#chapters";
      }
    });
  }

  // Scroll progress + active page tracking + auto-hide nav
  let lastScrollY = window.scrollY;
  let currentPage = 1;

  function updateScroll() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
    if (progressFill) progressFill.style.width = pct.toFixed(1) + "%";

    if (nav) {
      if (scrollTop > 180 && scrollTop > lastScrollY + 8) {
        nav.classList.add("nav-hidden");
      } else if (scrollTop < lastScrollY - 8 || scrollTop <= 180) {
        nav.classList.remove("nav-hidden");
      }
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
          localStorage.setItem(STORAGE_KEY_PROGRESS, String(currentPage));
        }
        break;
      }
    }
  }

  window.addEventListener("scroll", updateScroll, { passive: true });
  updateScroll();

  // Keyboard shortcuts
  document.addEventListener("keydown", (e) => {
    if (e.target.tagName === "SELECT" || e.target.tagName === "INPUT") return;
    if (e.key === "Escape") { closeNextModal(); return; }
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
