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
    "/hockey/france/ligue-magnus/",
    "/hockey/europe/champions-league/",
    "/hockey/world/world-championship/",
    // IIHF World Junior Championship: "WJC" on flashscoreusa.com and
    // "WCH U20" on flashscore.com. The lower divisions, such as
    // /hockey/world/wch-u20-ia/, are separate competitions and stay hidden.
    "/hockey/world/wjc/",
    "/hockey/world/wch-u20/",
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
    "france ligue magnus",
    "europe champions league",
    "europe champions hockey league",
    "world world championship",
    "world iihf world championship",
    "world wjc",
    "world wch u20",
  ]);

  const LIST_SEGMENT_RE =
    /^(?:live|odds|finished|scheduled|all|today|yesterday|tomorrow|day[+-]\d+|\d{4}-\d{2}-\d{2})$/i;
  const HIDDEN = "data-flashscore-league-filter-hidden";
  const STYLE_ID = "flashscore-hockey-league-filter-style";

  function ensureStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `html body [${HIDDEN}],[${HIDDEN}]{display:none !important;}`;
    (document.head || document.documentElement).appendChild(style);
  }

  function isHockeyListPage() {
    const segments = location.pathname
      .toLowerCase()
      .split("/")
      .filter(Boolean);
    if (segments[0] !== "hockey") return false;
    return segments.slice(1).every((seg) => LIST_SEGMENT_RE.test(seg));
  }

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
    ensureStyle();
    if (!isHockeyListPage()) {
      clearHidden();
      return;
    }

    for (const header of document.querySelectorAll(".headerLeague__wrapper")) {
      const hide = !isAllowedHeader(header);
      let el = header;
      do {
        if (hide) {
          el.setAttribute(HIDDEN, "");
        } else {
          el.removeAttribute(HIDDEN);
        }
        el = el.nextElementSibling;
      } while (el && !el.classList.contains("headerLeague__wrapper"));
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

  for (const method of ["pushState", "replaceState"]) {
    const original = history[method];
    history[method] = function (...args) {
      const result = original.apply(this, args);
      schedule();
      return result;
    };
  }

  filterCompetitions();
  new MutationObserver(schedule).observe(document.documentElement, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ["href"],
  });
  window.addEventListener("popstate", schedule);
  window.addEventListener("hashchange", schedule);
})();
