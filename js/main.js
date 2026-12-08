document.addEventListener("DOMContentLoaded", () => {
  // 1. Menu mobile: fecha ao clicar em link ou pressionar Escape
  const navToggle = document.getElementById("nav-toggle");
  if (navToggle) {
    document.querySelectorAll(".nav-links a").forEach((link) => {
      link.addEventListener("click", () => {
        navToggle.checked = false;
      });
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && navToggle.checked) {
        navToggle.checked = false;
      }
    });
  }

  // 2. Abas acessíveis com suporte a hash na URL (#tab-asi, #tab-modbus, #exp-modbus) e teclado
  const tabList = document.querySelector('[role="tablist"]');
  const tabBtns = Array.from(document.querySelectorAll(".tab-btn[data-tab]"));
  const tabPanels = Array.from(document.querySelectorAll(".tab-panel"));

  function activateTab(targetId, updateHash = false) {
    const btn = tabBtns.find((b) => b.getAttribute("data-tab") === targetId);
    const panel = document.getElementById(targetId);
    if (!btn || !panel) return;

    tabBtns.forEach((b) => {
      const isSelected = b === btn;
      b.classList.toggle("active", isSelected);
      b.setAttribute("aria-selected", String(isSelected));
      b.setAttribute("tabindex", isSelected ? "0" : "-1");
    });

    tabPanels.forEach((p) => {
      const isTarget = p === panel;
      p.classList.toggle("active", isTarget);
      p.hidden = !isTarget;
    });

    if (updateHash && window.location.hash !== `#${targetId}`) {
      history.replaceState(null, "", `#${targetId}`);
    }
  }

  if (tabBtns.length > 0) {
    tabBtns.forEach((btn, idx) => {
      btn.addEventListener("click", () => {
        activateTab(btn.getAttribute("data-tab"), true);
      });

      btn.addEventListener("keydown", (e) => {
        let nextIdx = null;
        if (e.key === "ArrowRight") nextIdx = (idx + 1) % tabBtns.length;
        if (e.key === "ArrowLeft") nextIdx = (idx - 1 + tabBtns.length) % tabBtns.length;
        if (e.key === "Home") nextIdx = 0;
        if (e.key === "End") nextIdx = tabBtns.length - 1;
        if (nextIdx !== null) {
          e.preventDefault();
          tabBtns[nextIdx].focus();
          activateTab(tabBtns[nextIdx].getAttribute("data-tab"), true);
        }
      });
    });

    const syncFromHash = () => {
      const hashId = window.location.hash.replace(/^#/, "");
      if (hashId && document.getElementById(hashId)) {
        activateTab(hashId, false);
      } else {
        const activeBtn = tabBtns.find((b) => b.classList.contains("active")) || tabBtns[0];
        activateTab(activeBtn.getAttribute("data-tab"), false);
      }
    };

    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
  }

  // 3. Filtro instantâneo no Glossário (quando presente na página)
  const searchInput = document.getElementById("glossary-search");
  const glossaryCount = document.getElementById("glossary-count");
  if (searchInput) {
    const cards = Array.from(document.querySelectorAll(".term"));
    const updateFilter = () => {
      const q = searchInput.value.trim().toLowerCase();
      let visible = 0;
      cards.forEach((card) => {
        const match = !q || card.textContent.toLowerCase().includes(q);
        card.classList.toggle("is-hidden", !match);
        if (match) visible++;
      });
      if (glossaryCount) {
        glossaryCount.textContent = visible === cards.length
          ? `${cards.length} termos no dicionário`
          : `${visible} de ${cards.length} termos encontrados`;
      }
    };
    searchInput.addEventListener("input", updateFilter);
    updateFilter();
  }
});
