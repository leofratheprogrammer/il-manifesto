/* ==========================================================================
   Manifesto del Sistema Politico Ideale — Client-side interactivity
   100% offline, zero external dependencies
   ========================================================================== */

(function () {
  const root = document.documentElement;
  const savedTheme = localStorage.getItem("manifesto_theme");
  if (savedTheme === "dark" || savedTheme === "light") {
    root.setAttribute("data-theme", savedTheme);
  }

  document.addEventListener("DOMContentLoaded", () => {
    // 1. Theme toggle (localized per <html lang>)
    const pageLang = (root.getAttribute("lang") || "it").toLowerCase().slice(0, 2);
    const themeLabels = {
      it: { light: "Chiaro", dark: "Scuro", toLight: "Passa al tema chiaro", toDark: "Passa al tema scuro" },
      en: { light: "Light", dark: "Dark", toLight: "Switch to light theme", toDark: "Switch to dark theme" },
      es: { light: "Claro", dark: "Oscuro", toLight: "Cambiar al tema claro", toDark: "Cambiar al tema oscuro" },
    }[pageLang] || { light: "Light", dark: "Dark", toLight: "Switch to light theme", toDark: "Switch to dark theme" };

    const themeBtn = document.getElementById("themeToggle");
    const sunIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"/></svg>';
    const moonIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

    function syncThemeBtn() {
      if (!themeBtn) return;
      const isDark = root.getAttribute("data-theme") === "dark";
      themeBtn.innerHTML = (isDark ? sunIcon : moonIcon) + '<span class="hide-sm">' + (isDark ? themeLabels.light : themeLabels.dark) + "</span>";
      themeBtn.setAttribute("aria-label", isDark ? themeLabels.toLight : themeLabels.toDark);
    }
    syncThemeBtn();
    if (themeBtn) {
      themeBtn.addEventListener("click", () => {
        const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
        root.setAttribute("data-theme", next);
        localStorage.setItem("manifesto_theme", next);
        syncThemeBtn();
      });
    }

    // 1b. Remember language preference on switch click
    document.querySelectorAll(".lang-btn[data-lang]").forEach((btn) => {
      btn.addEventListener("click", () => {
        localStorage.setItem("manifesto_lang", btn.dataset.lang);
      });
    });

    // 2. Mobile sidebar drawer
    const menuBtn = document.getElementById("menuToggle");
    const sidebar = document.getElementById("sidebar");
    const backdrop = document.getElementById("sidebarBackdrop");
    function setSidebar(open) {
      if (!sidebar || !backdrop) return;
      sidebar.classList.toggle("open", open);
      backdrop.classList.toggle("open", open);
    }
    if (menuBtn) menuBtn.addEventListener("click", () => setSidebar(!sidebar.classList.contains("open")));
    if (backdrop) backdrop.addEventListener("click", () => setSidebar(false));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setSidebar(false);
    });

    // 3. Reading progress bar
    const progressBar = document.getElementById("readProgress");
    if (progressBar) {
      const updateProgress = () => {
        const doc = document.documentElement;
        const max = doc.scrollHeight - doc.clientHeight;
        const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
        progressBar.style.width = pct.toFixed(1) + "%";
      };
      window.addEventListener("scroll", updateProgress, { passive: true });
      updateProgress();
    }

    // 4. Home page category filter + search
    const filterPills = document.querySelectorAll(".filter-pill");
    const searchInput = document.getElementById("chapterSearch");
    const cards = document.querySelectorAll(".chapter-card");
    let activeCat = "all";

    function applyFilter() {
      const q = (searchInput ? searchInput.value : "").trim().toLowerCase();
      cards.forEach((card) => {
        const cat = card.dataset.category || "";
        const haystack = (card.dataset.search || card.textContent || "").toLowerCase();
        const catOk = activeCat === "all" || cat === activeCat;
        const searchOk = !q || haystack.includes(q);
        card.classList.toggle("hidden", !(catOk && searchOk));
      });
    }

    filterPills.forEach((pill) => {
      pill.addEventListener("click", () => {
        filterPills.forEach((p) => p.classList.remove("active"));
        pill.classList.add("active");
        activeCat = pill.dataset.filter || "all";
        applyFilter();
      });
    });
    if (searchInput) {
      searchInput.addEventListener("input", applyFilter);
    }

    // 5. Interactive SVG chart tabs (Chapter 13)
    const tabGroups = document.querySelectorAll("[data-tab-group]");
    tabGroups.forEach((group) => {
      const groupName = group.dataset.tabGroup;
      const buttons = group.querySelectorAll(".chart-tab");
      const panels = document.querySelectorAll(`[data-tab-panel="${groupName}"]`);
      buttons.forEach((btn) => {
        btn.addEventListener("click", () => {
          const target = btn.dataset.tab;
          buttons.forEach((b) => b.classList.toggle("active", b === btn));
          panels.forEach((panel) => {
            panel.style.display = panel.dataset.tabValue === target ? "block" : "none";
          });
        });
      });
    });

    // 6. Auto-open extended analysis dropdown when navigated via #analisi-estesa
    function openIfExtendedHash() {
      if (window.location.hash === "#analisi-estesa") {
        const det = document.getElementById("analisi-estesa");
        if (det && det.tagName === "DETAILS") det.open = true;
      }
    }
    openIfExtendedHash();
    window.addEventListener("hashchange", openIfExtendedHash);
    document.querySelectorAll('a[href="#analisi-estesa"]').forEach((link) => {
      link.addEventListener("click", () => {
        const det = document.getElementById("analisi-estesa");
        if (det && det.tagName === "DETAILS") det.open = true;
      });
    });

    // 7. Lightweight tooltips for interactive SVG elements
    const tipNodes = document.querySelectorAll("[data-tip]");
    if (tipNodes.length > 0) {
      const tip = document.createElement("div");
      tip.className = "svg-tooltip";
      document.body.appendChild(tip);

      tipNodes.forEach((el) => {
        el.style.cursor = "pointer";
        el.addEventListener("mouseenter", (e) => {
          tip.innerHTML = el.dataset.tip;
          tip.classList.add("visible");
          positionTip(e);
        });
        el.addEventListener("mousemove", positionTip);
        el.addEventListener("mouseleave", () => {
          tip.classList.remove("visible");
        });
      });

      function positionTip(e) {
        const x = Math.min(window.innerWidth - 130, Math.max(130, e.clientX));
        const y = Math.max(54, e.clientY);
        tip.style.left = x + "px";
        tip.style.top = y + "px";
      }
    }
  });
})();
