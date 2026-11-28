// ==UserScript==
// @name         Flashscore hockey league filter
// @namespace    https://github.com/Agentchow/oddspedia-hockey-league-filter
// @description  Show only selected competitions on Flashscore's hockey pages
// @match        https://flashscoreusa.com/hockey*
// @match        https://www.flashscoreusa.com/hockey*
// @match        https://flashscore.com/hockey*
// @match        https://www.flashscore.com/hockey*
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(function () {
  "use strict";

  const ALLOWED_PATHS = new Set([
    "/hockey/usa/nhl/",
    "/hockey/usa/ahl/",
    "/hockey/usa/ncaa/",
    "/hockey/russia/khl/",
    "/hockey/sweden/shl/",
    "/hockey/finland/liiga/",
    "/hockey/germany/del/",
    "/hockey/czech-republic/extraliga/",
    "/hockey/czechia/extraliga/",
    "/hockey/switzerland/national-league/",
    "/hockey/poland/polish-hockey-league/",
    "/hockey/europe/champions-league/",
    "/hockey/world/world-championship/",
  ]);

  const ALLOWED_HEADERS = new Set([
    "usa nhl",
    "usa ahl",
    "usa ncaa",
    "russia khl",
    "sweden shl",
    "finland liiga",
    "germany del",
    "czech republic extraliga",
    "czechia extraliga",
    "switzerland national league",
    "switzerland nla",
    "poland polish hockey league",
    "poland ekstraliga",
    "europe champions league",
    "europe champions hockey league",
    "world world championship",
    "world iihf world championship",
  ]);

  const LIST_PATH_RE = /^\/hockey\/(?:(?:live|odds|finished|scheduled)\/)?$/i;
  const HIDDEN = "data-flashscore-league-filter-hidden";

  const style = document.createElement("style");
  style.textContent = `[${HIDDEN}]{display:none !important;}`;
  document.documentElement.appendChild(style);

  function normalizePath(href) {
    if (!href) return "";
    try {
      const path = new URL(href, location.origin).pathname.toLowerCase();
      return path.endsWith("/") ? path : `${path}/`;
    } catch {
      return "";
    }
  }

  function normalizeHeader(header) {
    const category =
      header.querySelector(".headerLeague__category-text")?.textContent || "";
    const title =
      header.querySelector(".headerLeague__title-text")?.textContent || "";
    return `${category} ${title}`
      .replace(
        /\s*-\s*(?:play[\s-]?offs|regular\s+season|relegation.*|round\s+\d+)\s*$/i,
        ""
      )
      .replace(/\s+play[\s-]?offs\s*$/i, "")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  }

  function isAllowedHeader(header) {
    const link = header.querySelector("a.headerLeague__title");
    const path = normalizePath(link?.getAttribute("href"));
    if (path && ALLOWED_PATHS.has(path)) return true;
    return ALLOWED_HEADERS.has(normalizeHeader(header));
  }

  function clearHidden() {
    for (const el of document.querySelectorAll(`[${HIDDEN}]`)) {
      el.removeAttribute(HIDDEN);
    }
  }

  function filterCompetitions() {
    if (!LIST_PATH_RE.test(location.pathname)) {
      clearHidden();
      return;
    }

    for (const container of document.querySelectorAll(".sportName.hockey")) {
      let hideCurrent = false;
      for (const el of container.children) {
        if (el.classList.contains("headerLeague__wrapper")) {
          hideCurrent = !isAllowedHeader(el);
        }
        if (hideCurrent) {
          el.setAttribute(HIDDEN, "");
        } else {
          el.removeAttribute(HIDDEN);
        }
      }
    }
  }

  let scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      filterCompetitions();
    });
  }

  filterCompetitions();
  new MutationObserver(schedule).observe(document.documentElement, {
    childList: true,
    subtree: true,
  });
  window.addEventListener("popstate", schedule);
})();
