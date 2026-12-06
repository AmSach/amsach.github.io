(function () {
  "use strict";

  var state = {
    tier: "ALL",
    domain: "ALL",
    lang: "ALL",
    vis: "ALL",
    sort: "rank",
    testsOnly: false,
    query: "",
    view: "table",
    ossTab: "merged",
    ossCat: "ALL",
    lastTrigger: null,
  };

  var els = {
    themeBtn: document.getElementById("theme-toggle-btn"),
    themeLabel: document.getElementById("theme-label"),
    mobileBtn: document.getElementById("mobile-menu-btn"),
    mobileDrawer: document.getElementById("mobile-drawer"),
    openSearchBtn: document.getElementById("open-search-btn"),
    calGrid: document.getElementById("calendar-grid"),
    calReadout: document.getElementById("cal-hover-readout"),
    tierSStrip: document.getElementById("tier-s-strip"),
    domainBars: document.getElementById("domain-bars"),
    ossList: document.getElementById("oss-list"),
    ossCatPills: document.getElementById("oss-cat-pills"),
    ledgerSearch: document.getElementById("ledger-search"),
    clearSearchBtn: document.getElementById("clear-search-btn"),
    tierPills: document.getElementById("tier-pills"),
    domainFilter: document.getElementById("domain-filter"),
    langFilter: document.getElementById("lang-filter"),
    visFilter: document.getElementById("vis-filter"),
    sortSelect: document.getElementById("sort-select"),
    testsOnlyBtn: document.getElementById("tests-only-btn"),
    countLabel: document.getElementById("ledger-count-label"),
    resetBtn: document.getElementById("reset-filters-btn"),
    emptyResetBtn: document.getElementById("empty-reset-btn"),
    loadingBox: document.getElementById("ledger-loading"),
    errorBox: document.getElementById("ledger-error"),
    emptyBox: document.getElementById("ledger-empty"),
    emptyHeading: document.getElementById("empty-heading"),
    tableWrap: document.getElementById("ledger-table-wrap"),
    cardsWrap: document.getElementById("ledger-cards-wrap"),
    tbody: document.getElementById("ledger-tbody"),
    papersGrid: document.getElementById("papers-grid"),
    modal: document.getElementById("repo-modal"),
    modalClose: document.getElementById("modal-close-btn"),
    modalBadges: document.getElementById("modal-badges"),
    modalTitle: document.getElementById("modal-title"),
    modalHighlight: document.getElementById("modal-highlight"),
    modalSummary: document.getElementById("modal-summary"),
    modalWhy: document.getElementById("modal-why"),
    modalAxes: document.getElementById("modal-axes"),
    modalTelemetry: document.getElementById("modal-telemetry"),
    modalActions: document.getElementById("modal-actions"),
  };

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatBytes(kb) {
    if (!kb || kb <= 0) return "0 KB";
    if (kb >= 1024) return (kb / 1024).toFixed(1) + " MB";
    return kb + " KB";
  }

  function syncThemeUI() {
    var current = document.documentElement.getAttribute("data-theme") || "dark";
    var nextLabel = current === "dark" ? "Monograph" : "Obsidian";
    if (els.themeLabel) els.themeLabel.textContent = nextLabel;
    if (els.themeBtn) els.themeBtn.setAttribute("aria-pressed", String(current === "light"));
  }

  if (els.themeBtn) {
    syncThemeUI();
    els.themeBtn.addEventListener("click", function () {
      var current = document.documentElement.getAttribute("data-theme") || "dark";
      var next = current === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try {
        localStorage.setItem("amsach_theme", next);
      } catch (e) {}
      syncThemeUI();
    });
  }

  if (els.mobileBtn && els.mobileDrawer) {
    els.mobileBtn.addEventListener("click", function () {
      var open = !els.mobileDrawer.hidden;
      els.mobileDrawer.hidden = open;
      els.mobileBtn.setAttribute("aria-expanded", String(!open));
    });
    els.mobileDrawer.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        els.mobileDrawer.hidden = true;
        els.mobileBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  function jumpToSearch() {
    if (!els.ledgerSearch) return;
    els.ledgerSearch.scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(function () {
      els.ledgerSearch.focus();
    }, 150);
  }

  if (els.openSearchBtn) {
    els.openSearchBtn.addEventListener("click", jumpToSearch);
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (els.modal && !els.modal.hidden) {
        closeModal();
      } else if (els.mobileDrawer && !els.mobileDrawer.hidden) {
        els.mobileDrawer.hidden = true;
        els.mobileBtn.setAttribute("aria-expanded", "false");
      }
      return;
    }
    var tag = (document.activeElement && document.activeElement.tagName) || "";
    var isTyping = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
    if (!isTyping && (e.key === "/" || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k"))) {
      e.preventDefault();
      jumpToSearch();
    }
  });

  var DATA = window.__AMSACH_CATALOG__;
  if (!DATA || !Array.isArray(DATA.repos)) {
    if (els.loadingBox) els.loadingBox.hidden = true;
    if (els.tableWrap) els.tableWrap.hidden = true;
    if (els.errorBox) els.errorBox.hidden = false;
    return;
  }

  var REPO_MAP = {};
  DATA.repos.forEach(function (r) {
    REPO_MAP[r.name] = r;
  });

  // Render hero contribution heatmap from real GraphQL days
  if (els.calGrid && Array.isArray(DATA.calendar)) {
    var frag = document.createDocumentFragment();
    DATA.calendar.forEach(function (day) {
      var cell = document.createElement("span");
      cell.className = "cal-day";
      var lvl = day.count === 0 ? 0 : day.count <= 2 ? 1 : day.count <= 6 ? 2 : day.count <= 15 ? 3 : 4;
      cell.setAttribute("data-level", String(lvl));
      cell.title = day.date + ": " + day.count + " contributions";
      cell.addEventListener("mouseenter", function () {
        if (els.calReadout) els.calReadout.textContent = day.date + ": " + day.count + " contributions";
      });
      frag.appendChild(cell);
    });
    els.calGrid.appendChild(frag);
  }

  // Render Ranks #5 - #17 Tier-S compact strip
  if (els.tierSStrip) {
    var tierSRem = DATA.repos.filter(function (r) {
      return r.tier === "S" && r.rank >= 5;
    });
    els.tierSStrip.innerHTML = tierSRem
      .map(function (r) {
        return (
          '<button type="button" class="tier-s-mini" data-repo="' + esc(r.name) + '">' +
          '<span class="tier-s-mini-top"><span>RANK #' + r.rank + '</span><span>' + r.score + '/100 &middot; ' + esc(r.primaryLang) + '</span></span>' +
          '<strong>' + esc(r.name) + (r.isPrivate ? ' (Private Arch)' : '') + '</strong>' +
          '<span class="mini-desc">' + esc(r.highlight) + '</span>' +
          '</button>'
        );
      })
      .join("");
  }

  // Render Domain Breakdown Bars (clickable filter triggers)
  if (els.domainBars) {
    var dCounts = {};
    var dScores = {};
    DATA.repos.forEach(function (r) {
      dCounts[r.domain] = (dCounts[r.domain] || 0) + 1;
      dScores[r.domain] = (dScores[r.domain] || 0) + r.score;
    });
    var domainsSorted = Object.keys(dCounts).sort(function (a, b) {
      return dCounts[b] - dCounts[a];
    });
    var maxCount = Math.max.apply(null, domainsSorted.map(function (d) { return dCounts[d]; }));

    els.domainBars.innerHTML = domainsSorted
      .map(function (d) {
        var cnt = dCounts[d];
        var avg = (dScores[d] / cnt).toFixed(1);
        var pct = Math.round((cnt / maxCount) * 100);
        return (
          '<button type="button" class="domain-bar-btn" data-domain-jump="' + esc(d) + '">' +
          '<div class="domain-bar-top"><span>' + esc(d) + '</span><span class="domain-bar-meta">' + cnt + ' repos &middot; avg ' + avg + '</span></div>' +
          '<div class="bar-track"><div class="bar-fill bar-emerald" style="width:' + pct + '%"></div></div>' +
          '</button>'
        );
      })
      .join("");

    // Populate Domain <select>
    domainsSorted.forEach(function (d) {
      var opt = document.createElement("option");
      opt.value = d;
      opt.textContent = d + " (" + dCounts[d] + ")";
      els.domainFilter.appendChild(opt);
    });
  }

  // Populate Language <select>
  if (els.langFilter) {
    var lCounts = {};
    DATA.repos.forEach(function (r) {
      lCounts[r.primaryLang] = (lCounts[r.primaryLang] || 0) + 1;
    });
    Object.keys(lCounts)
      .sort(function (a, b) { return lCounts[b] - lCounts[a]; })
      .forEach(function (l) {
        var opt = document.createElement("option");
        opt.value = l;
        opt.textContent = l + " (" + lCounts[l] + ")";
        els.langFilter.appendChild(opt);
      });
  }

  // Render OSS Section
  function renderOSS() {
    if (!els.ossList) return;
    els.ossCatPills.hidden = state.ossTab !== "merged";
    var items = [];
    if (state.ossTab === "merged") {
      items = DATA.mergedPRs.filter(function (p) {
        return state.ossCat === "ALL" || p.category === state.ossCat;
      });
      els.ossList.innerHTML = items
        .map(function (p) {
          return (
            '<a class="oss-item" href="' + esc(p.url) + '" target="_blank" rel="noopener">' +
            '<div class="oss-item-top"><span class="oss-repo">' + esc(p.repo) + ' #' + p.number + '</span><span class="oss-state">MERGED</span></div>' +
            '<span class="oss-title">' + esc(p.title) + '</span>' +
            '</a>'
          );
        })
        .join("");
    } else if (state.ossTab === "open") {
      items = DATA.openHighlights;
      els.ossList.innerHTML = items
        .map(function (p) {
          return (
            '<a class="oss-item" href="' + esc(p.url) + '" target="_blank" rel="noopener">' +
            '<div class="oss-item-top"><span class="oss-repo">' + esc(p.repo) + ' #' + p.number + '</span><span class="oss-state oss-state-open">' + esc(p.state) + '</span></div>' +
            '<span class="oss-title">' + esc(p.title) + '</span>' +
            '</a>'
          );
        })
        .join("");
    } else {
      items = DATA.submittedArchived;
      els.ossList.innerHTML = items
        .map(function (p) {
          return (
            '<a class="oss-item" href="' + esc(p.url) + '" target="_blank" rel="noopener">' +
            '<div class="oss-item-top"><span class="oss-repo">' + esc(p.repo) + ' #' + p.number + '</span><span class="oss-state oss-state-sub">' + esc(p.state) + '</span></div>' +
            '<span class="oss-title">' + esc(p.title) + '</span>' +
            '</a>'
          );
        })
        .join("");
    }
  }

  document.querySelectorAll("[data-oss-tab]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      state.ossTab = btn.getAttribute("data-oss-tab");
      document.querySelectorAll("[data-oss-tab]").forEach(function (b) {
        var active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      renderOSS();
    });
  });

  document.querySelectorAll("[data-oss-cat]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      state.ossCat = btn.getAttribute("data-oss-cat");
      document.querySelectorAll("[data-oss-cat]").forEach(function (b) {
        b.classList.toggle("is-active", b === btn);
      });
      renderOSS();
    });
  });

  renderOSS();

  // Render Hosted Papers & Sites
  if (els.papersGrid && Array.isArray(DATA.hostedPapers)) {
    els.papersGrid.innerHTML = DATA.hostedPapers
      .map(function (p) {
        return (
          '<article class="outer-bezel"><div class="inner-core paper-card-inner">' +
          '<div>' +
          '<span class="mono-badge">' + esc(p.venue) + '</span>' +
          '<h3>' + esc(p.title) + '</h3>' +
          '<p>' + esc(p.summary) + '</p>' +
          '</div>' +
          '<div>' +
          '<span class="bench-note">' + esc(p.meta) + '</span>' +
          '<div class="spotlight-links">' +
          '<a href="' + esc(p.url) + '" target="_blank" rel="noopener">Open Manuscript</a>' +
          '<a href="' + esc(p.extraUrl) + '" target="_blank" rel="noopener">' + esc(p.extraLabel) + '</a>' +
          '</div></div></div></article>'
        );
      })
      .join("");
  }

  // Ledger Filtering & Rendering
  function getFilteredRepos() {
    var q = state.query.trim().toLowerCase();
    var list = DATA.repos.filter(function (r) {
      if (state.tier !== "ALL" && r.tier !== state.tier) return false;
      if (state.domain !== "ALL" && r.domain !== state.domain) return false;
      if (state.lang !== "ALL" && r.primaryLang !== state.lang) return false;
      if (state.vis === "PUBLIC" && r.isPrivate) return false;
      if (state.vis === "PRIVATE" && !r.isPrivate) return false;
      if (state.testsOnly && !r.hasTests && !r.hasCI) return false;
      if (q) {
        var hay = (
          r.name + " " + r.domain + " " + r.primaryLang + " " +
          r.langs.join(" ") + " " + r.highlight + " " + r.summary + " " + r.why + " " + r.status
        ).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    list.sort(function (a, b) {
      if (state.sort === "stars") return b.stars - a.stars || a.rank - b.rank;
      if (state.sort === "commits") return b.commits - a.commits || a.rank - b.rank;
      if (state.sort === "size") return b.diskKB - a.diskKB || a.rank - b.rank;
      if (state.sort === "pushed") return b.pushedAt.localeCompare(a.pushedAt) || a.rank - b.rank;
      return a.rank - b.rank;
    });
    return list;
  }

  function rankClass(tier) {
    return "rank-" + tier.toLowerCase();
  }

  function hasActiveFilters() {
    return (
      state.tier !== "ALL" ||
      state.domain !== "ALL" ||
      state.lang !== "ALL" ||
      state.vis !== "ALL" ||
      state.testsOnly ||
      state.query.trim() !== ""
    );
  }

  function renderLedger() {
    var list = getFilteredRepos();
    els.countLabel.textContent = "Showing " + list.length + " of " + DATA.repos.length + " ranked repositories";
    els.resetBtn.hidden = !hasActiveFilters();
    els.clearSearchBtn.hidden = state.query.trim() === "";

    if (list.length === 0) {
      els.tableWrap.hidden = true;
      els.cardsWrap.hidden = true;
      els.emptyBox.hidden = false;
      els.emptyHeading.textContent = state.query.trim()
        ? 'No repositories match "' + state.query.trim() + '".'
        : "No repositories match the active filters.";
      return;
    }

    els.emptyBox.hidden = true;
    els.tableWrap.hidden = state.view !== "table";
    els.cardsWrap.hidden = state.view !== "cards";

    if (state.view === "table") {
      els.tbody.innerHTML = list
        .map(function (r) {
          var rigor = [];
          if (r.hasTests) rigor.push("Tests");
          if (r.hasCI) rigor.push("CI");
          if (r.isPrivate) rigor.push("Private");
          if (r.isArchived || r.status === "ARCHIVED") rigor.push("Archived");
          var rigorText = rigor.length ? rigor.join(" + ") : "Verified Src";
          var actText = (r.stars ? "*" + r.stars + " / " : "") + r.commits + "c / " + formatBytes(r.diskKB);
          var extLink = r.url
            ? '<a class="meta-tag" href="' + esc(r.url) + '" target="_blank" rel="noopener">Repo</a>'
            : '<span class="meta-tag">Private</span>';

          return (
            "<tr>" +
            '<td class="td-rank"><span class="rank-pill ' + rankClass(r.tier) + '">#' + r.rank + " &middot; " + r.tier + "</span></td>" +
            '<td class="td-score"><span class="score-cell-val">' + r.score + '/100</span><div class="mini-meter ' + (r.tier === "S" ? "mini-meter-s" : "") + '"><span style="width:' + r.score + '%"></span></div></td>' +
            '<td><div class="repo-cell-name"><button type="button" class="repo-cell-link" data-repo="' + esc(r.name) + '">' + esc(r.name) + "</button>" + extLink + '</div><p class="repo-cell-summary">' + esc(r.highlight) + "</p></td>" +
            '<td><span class="meta-tag">' + esc(r.domain) + "</span></td>" +
            '<td><span class="mono-kicker">' + esc(r.primaryLang) + "</span></td>" +
            '<td><span class="mono-kicker">' + esc(rigorText) + "</span></td>" +
            '<td><span class="mono-kicker">' + esc(actText) + "</span></td>" +
            '<td><button type="button" class="table-action-btn" data-repo="' + esc(r.name) + '">Inspect</button></td>' +
            "</tr>"
          );
        })
        .join("");
    } else {
      els.cardsWrap.innerHTML = list
        .map(function (r) {
          return (
            '<article class="repo-card">' +
            '<div>' +
            '<div class="repo-card-top"><span class="rank-pill ' + rankClass(r.tier) + '">#' + r.rank + " &middot; " + r.score + '/100</span><span class="meta-tag">' + esc(r.primaryLang) + '</span></div>' +
            '<h3><button type="button" class="repo-cell-link" data-repo="' + esc(r.name) + '">' + esc(r.name) + '</button></h3>' +
            '<p>' + esc(r.summary) + '</p>' +
            '</div>' +
            '<div class="repo-card-foot"><span>' + esc(r.domain) + '</span><button type="button" class="table-action-btn" data-repo="' + esc(r.name) + '">Inspect</button></div>' +
            '</article>'
          );
        })
        .join("");
    }
  }

  function resetAllFilters() {
    state.tier = "ALL";
    state.domain = "ALL";
    state.lang = "ALL";
    state.vis = "ALL";
    state.testsOnly = false;
    state.query = "";
    els.ledgerSearch.value = "";
    els.domainFilter.value = "ALL";
    els.langFilter.value = "ALL";
    els.visFilter.value = "ALL";
    els.testsOnlyBtn.classList.remove("is-active");
    els.testsOnlyBtn.setAttribute("aria-pressed", "false");
    els.tierPills.querySelectorAll(".pill-filter").forEach(function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-tier") === "ALL");
    });
    renderLedger();
  }

  els.ledgerSearch.addEventListener("input", function (e) {
    state.query = e.target.value;
    renderLedger();
  });

  els.clearSearchBtn.addEventListener("click", function () {
    state.query = "";
    els.ledgerSearch.value = "";
    els.ledgerSearch.focus();
    renderLedger();
  });

  els.tierPills.querySelectorAll("[data-tier]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      state.tier = btn.getAttribute("data-tier");
      els.tierPills.querySelectorAll("[data-tier]").forEach(function (b) {
        b.classList.toggle("is-active", b === btn);
      });
      renderLedger();
    });
  });

  els.domainFilter.addEventListener("change", function (e) {
    state.domain = e.target.value;
    renderLedger();
  });

  els.langFilter.addEventListener("change", function (e) {
    state.lang = e.target.value;
    renderLedger();
  });

  els.visFilter.addEventListener("change", function (e) {
    state.vis = e.target.value;
    renderLedger();
  });

  els.sortSelect.addEventListener("change", function (e) {
    state.sort = e.target.value;
    renderLedger();
  });

  els.testsOnlyBtn.addEventListener("click", function () {
    state.testsOnly = !state.testsOnly;
    els.testsOnlyBtn.classList.toggle("is-active", state.testsOnly);
    els.testsOnlyBtn.setAttribute("aria-pressed", String(state.testsOnly));
    renderLedger();
  });

  document.querySelectorAll("[data-view]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      state.view = btn.getAttribute("data-view");
      document.querySelectorAll("[data-view]").forEach(function (b) {
        b.classList.toggle("is-active", b === btn);
      });
      renderLedger();
    });
  });

  els.resetBtn.addEventListener("click", resetAllFilters);
  els.emptyResetBtn.addEventListener("click", resetAllFilters);

  // Event delegation for domain bars + inspect buttons
  document.addEventListener("click", function (e) {
    var domainBtn = e.target.closest("[data-domain-jump]");
    if (domainBtn) {
      var dom = domainBtn.getAttribute("data-domain-jump");
      state.domain = dom;
      els.domainFilter.value = dom;
      renderLedger();
      document.getElementById("ledger").scrollIntoView({ behavior: "smooth" });
      return;
    }

    var repoBtn = e.target.closest("[data-repo]");
    if (repoBtn) {
      var name = repoBtn.getAttribute("data-repo");
      if (REPO_MAP[name]) openModal(REPO_MAP[name], repoBtn);
    }
  });

  function openModal(r, trigger) {
    state.lastTrigger = trigger || null;
    els.modalBadges.innerHTML =
      '<span class="rank-pill ' + rankClass(r.tier) + '">RANK #' + r.rank + " &middot; TIER " + r.tier + " (" + r.score + "/100)</span>" +
      '<span class="meta-tag">' + esc(r.domain) + "</span>" +
      '<span class="meta-tag">' + esc(r.status) + "</span>";

    els.modalTitle.textContent = r.name;
    els.modalHighlight.textContent = r.highlight;
    els.modalSummary.textContent = r.summary;
    els.modalWhy.textContent = r.why;

    var axisMeta = [
      ["Algorithmic Depth", r.axes.algo, 30],
      ["Systems Surface", r.axes.systems, 25],
      ["Verification Rigor", r.axes.soundness, 25],
      ["Zero-Wrapper Indep.", r.axes.independence, 10],
      ["Validation & Scale", r.axes.validation, 10],
    ];
    els.modalAxes.innerHTML = axisMeta
      .map(function (row) {
        var pct = Math.round((row[1] / row[2]) * 100);
        return (
          '<div class="modal-axis-row">' +
          "<span>" + row[0] + "</span>" +
          '<div class="bar-track"><div class="bar-fill ' + (r.tier === "S" ? "bar-amber" : "bar-emerald") + '" style="width:' + pct + '%"></div></div>' +
          "<strong>" + row[1] + " / " + row[2] + "</strong>" +
          "</div>"
        );
      })
      .join("");

    els.modalTelemetry.innerHTML =
      '<div class="tel-cell"><span>LANGUAGE</span><strong>' + esc(r.primaryLang) + "</strong></div>" +
      '<div class="tel-cell"><span>COMMITS / SIZE</span><strong>' + r.commits + "c / " + formatBytes(r.diskKB) + "</strong></div>" +
      '<div class="tel-cell"><span>RIGOR</span><strong>' + (r.hasTests ? "Tests " : "") + (r.hasCI ? "+ CI" : !r.hasTests ? "Manual/Src" : "") + "</strong></div>" +
      '<div class="tel-cell"><span>PUSHED / LIC</span><strong>' + esc(r.pushedAt) + " / " + esc(r.license) + "</strong></div>";

    var actions = [];
    if (r.url) {
      actions.push('<a class="btn-primary" href="' + esc(r.url) + '" target="_blank" rel="noopener">Open GitHub Repository</a>');
    } else {
      actions.push('<span class="meta-tag">Private Repository (Architectural Summary Only)</span>');
    }
    if (r.homepage) {
      actions.push('<a class="btn-secondary" href="' + esc(r.homepage) + '" target="_blank" rel="noopener">Open Live Deployment</a>');
    }
    if (r.name === "maple" || r.name === "qwen4-maple") {
      actions.push('<a class="btn-secondary" href="https://amsach.github.io/maple/" target="_blank" rel="noopener">MAPLE Benchmark Site</a>');
    }
    els.modalActions.innerHTML = actions.join("");

    els.modal.hidden = false;
    els.modalClose.focus();
  }

  function closeModal() {
    els.modal.hidden = true;
    if (state.lastTrigger && typeof state.lastTrigger.focus === "function") {
      state.lastTrigger.focus();
    }
  }

  if (els.modalClose) els.modalClose.addEventListener("click", closeModal);
  if (els.modal) {
    els.modal.addEventListener("click", function (e) {
      if (e.target === els.modal) closeModal();
    });
  }

  renderLedger();
})();
