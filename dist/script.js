/* Aditya Raj — VS Code-inspired portfolio interactions */
(function () {
  "use strict";

  document.documentElement.classList.remove("no-js");

  // Type the hero once while retaining its final text for assistive technology.
  var heroTitle = document.getElementById("hero-title");
  var heroLines = heroTitle ? Array.prototype.slice.call(heroTitle.querySelectorAll(".hero-line")) : [];
  if (heroLines.length && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var heroTexts = heroLines.map(function (line) { return line.textContent; });
    heroTitle.setAttribute("aria-label", heroTexts.join(" "));
    heroLines.forEach(function (line) { line.setAttribute("aria-hidden", "true"); line.textContent = ""; });
    var lineIndex = 0;
    var charIndex = 0;
    function typeHero() {
      if (lineIndex >= heroLines.length) return;
      charIndex++;
      heroLines[lineIndex].textContent = heroTexts[lineIndex].slice(0, charIndex);
      if (charIndex >= heroTexts[lineIndex].length) {
        lineIndex++;
        charIndex = 0;
        window.setTimeout(typeHero, 110);
      } else {
        window.setTimeout(typeHero, 45);
      }
    }
    window.setTimeout(typeHero, 100);
  }


  var EMAIL = "aditya.swe.work@gmail.com";
  var CV_PATH = "Aditya-2027.pdf";

  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  function $$(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function prefersReducedMotion() {
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function scrollBehavior() {
    return prefersReducedMotion() ? "auto" : "smooth";
  }

  /* ---------------------------------------------------------------- */
  /* Live IST clock                                                    */
  /* ---------------------------------------------------------------- */

  var clockEl = document.getElementById("clock-time");
  if (clockEl) {
    var timeFormat = null;
    try {
      timeFormat = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true
      });
    } catch (err) {
      timeFormat = null;
    }
    var tickClock = function () {
      var now = new Date();
      var time;
      try {
        time = timeFormat ? timeFormat.format(now) : now.toLocaleTimeString();
      } catch (err2) {
        time = now.toLocaleTimeString();
      }
      clockEl.textContent = time;
    };
    tickClock();
    window.setInterval(tickClock, 1000);
  }

  /* ---------------------------------------------------------------- */
  /* Theme: VS Code Light+ / Dark+                                     */
  /* ---------------------------------------------------------------- */

  var THEME_KEY = "portfolio-theme";
  var themeToggle = document.getElementById("theme-toggle");
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  var themeMode = "system";
  var themeQuery = window.matchMedia ? window.matchMedia("(prefers-color-scheme: light)") : null;

  function currentTheme() {
    return document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
  }

  function resolvedTheme(mode) {
    if (mode === "light" || mode === "dark") return mode;
    return themeQuery && themeQuery.matches ? "light" : "dark";
  }

  function applyTheme(mode, persist) {
    themeMode = mode === "light" || mode === "dark" ? mode : "system";
    var light = resolvedTheme(themeMode) === "light";
    if (light) {
      document.documentElement.setAttribute("data-theme", "light");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    if (themeToggle) {
      var label = light ? "Switch to dark theme" : "Switch to light theme";
      themeToggle.setAttribute("aria-label", label);
      themeToggle.setAttribute("title", label + (light ? " (VS Code Dark+)" : " (VS Code Light+)"));
      themeToggle.setAttribute("aria-pressed", light ? "true" : "false");
    }
    if (themeMeta) themeMeta.setAttribute("content", light ? "#FFFFFF" : "#1E1E1E");
    if (persist) {
      try {
        window.localStorage.setItem(THEME_KEY, themeMode);
      } catch (err) {}
    }
  }

  function toggleTheme() {
    applyTheme(currentTheme() === "light" ? "dark" : "light", true);
  }

  function loadThemeMode() {
    try {
      var saved = window.localStorage.getItem(THEME_KEY);
      return saved === "light" || saved === "dark" ? saved : "system";
    } catch (err) {
      return "system";
    }
  }

  if (themeQuery) {
    var onSystemThemeChange = function () {
      if (themeMode === "system") applyTheme("system", false);
    };
    if (themeQuery.addEventListener) themeQuery.addEventListener("change", onSystemThemeChange);
    else if (themeQuery.addListener) themeQuery.addListener(onSystemThemeChange);
  }

  window.addEventListener("storage", function (event) {
    if (event.key !== THEME_KEY) return;
    applyTheme(event.newValue === "light" || event.newValue === "dark" ? event.newValue : "system", false);
  });

  if (themeToggle) {
    themeToggle.addEventListener("click", toggleTheme);
  }
  applyTheme(loadThemeMode(), false);

  /* ---------------------------------------------------------------- */
  /* Tabs + scroll spy                                                 */
  /* ---------------------------------------------------------------- */

  var tabs = $$(".tab");
  var activityButtons = $$("[data-activity]");
  var explorerItems = $$("[data-file]");
  var spyLinks = $$("[data-spy]");
  var mobileJump = $(".mobile-jump");
  var activeSpyId = null;
  var sections = $$("main section[id]");

  function setActiveTab(name) {
    tabs.forEach(function (tab) {
      var match = tab.getAttribute("data-tab") === name;
      tab.classList.toggle("is-active", match);
      if (match) {
        tab.setAttribute("aria-current", "true");
      } else {
        tab.removeAttribute("aria-current");
      }
    });
  }

  function revealJumpLink(id) {
    if (!mobileJump || mobileJump.scrollWidth <= mobileJump.clientWidth + 1) return;
    var link = mobileJump.querySelector('.jump-link[data-spy="' + id + '"]');
    if (!link) return;
    var barRect = mobileJump.getBoundingClientRect();
    var linkRect = link.getBoundingClientRect();
    if (linkRect.left >= barRect.left + 8 && linkRect.right <= barRect.right - 8) return;
    var target = mobileJump.scrollLeft + (linkRect.left - barRect.left) - (mobileJump.clientWidth - linkRect.width) / 2;
    var maxScroll = mobileJump.scrollWidth - mobileJump.clientWidth;
    target = Math.max(0, Math.min(maxScroll, target));
    mobileJump.scrollTo({ left: target, behavior: scrollBehavior() });
  }

  function setActiveSpy(id) {
    var changed = activeSpyId !== id;
    activeSpyId = id;
    spyLinks.forEach(function (link) {
      link.classList.toggle("active", link.getAttribute("data-spy") === id);
    });
    if (changed && id) revealJumpLink(id);
  }

  function setActiveActivity(name) {
    var root = document.documentElement;
    activityButtons.forEach(function (button) {
      var activity = button.getAttribute("data-activity");
      var active = activity === name;
      if (activity === "Explorer") active = !root.classList.contains("sidebar-hidden") && !root.classList.contains("sidebar-closing");
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  function setActiveFile(name) {
    explorerItems.forEach(function (item) {
      var active = item.getAttribute("data-file") === name;
      item.classList.toggle("is-active", active);
      if (active) item.setAttribute("aria-current", "page");
      else item.removeAttribute("aria-current");
    });
    var breadcrumb = document.getElementById("active-breadcrumb");
    if (breadcrumb) breadcrumb.textContent = name;
  }

  function applySection(id) {
    setActiveSpy(id);
    if (id === "work") setActiveActivity("Work");
    else if (id === "experience") setActiveActivity("Experience");
    else if (id === "tech-stack") setActiveActivity("Tech Stack");
    else setActiveActivity("Explorer");
    if (id === "work") setActiveFile("work.done");
    else if (id === "tech-stack") setActiveFile("stack.json");
    else if (id === "experience") setActiveFile("experience.md");
    else if (id === "about") setActiveFile("profile.jpg");
    else setActiveFile("aditya.info");
    if (id === "work") {
      setActiveTab("work.done");
    } else if (id === "tech-stack") {
      setActiveTab("stack.json");
    } else {
      setActiveTab("aditya.info");
    }
  }

  function scrollToSection(id) {
    if (id === "top") {
      window.scrollTo({ top: 0, behavior: scrollBehavior() });
      return;
    }
    var target = document.getElementById(id);
    if (target) target.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
  }

  var explorerToggleButtons = $$("[data-sidebar-toggle]");
  var explorerActivityButton = $('[data-activity="Explorer"]');
  var explorerCloseTimer = null;
  function setExplorerVisible(visible, persist, immediate) {
    var root = document.documentElement;
    var sidebar = document.querySelector(".sidebar");
    if (explorerCloseTimer) {
      window.clearTimeout(explorerCloseTimer);
      explorerCloseTimer = null;
    }
    if (visible) {
      if (root.classList.contains("sidebar-hidden")) {
        root.classList.remove("sidebar-hidden");
        if (!immediate) {
          root.classList.add("sidebar-opening");
          if (sidebar) void sidebar.offsetWidth;
          window.requestAnimationFrame(function () { root.classList.remove("sidebar-opening"); });
        }
      }
      root.classList.remove("sidebar-closing");
    } else if (immediate) {
      root.classList.remove("sidebar-closing", "sidebar-opening");
      root.classList.add("sidebar-hidden");
    } else if (!root.classList.contains("sidebar-hidden")) {
      root.classList.remove("sidebar-opening");
      root.classList.add("sidebar-closing");
      explorerCloseTimer = window.setTimeout(function () {
        root.classList.remove("sidebar-closing");
        root.classList.add("sidebar-hidden");
        explorerCloseTimer = null;
      }, 340);
    }
    if (explorerActivityButton) {
      explorerActivityButton.setAttribute("aria-pressed", visible ? "true" : "false");
      explorerActivityButton.setAttribute("aria-expanded", visible ? "true" : "false");
    }
    explorerToggleButtons.forEach(function (button) {
      button.setAttribute("aria-label", visible ? "Hide Explorer sidebar" : "Show Explorer sidebar");
      button.setAttribute("aria-expanded", visible ? "true" : "false");
      button.setAttribute("aria-pressed", visible ? "true" : "false");
      button.setAttribute("title", visible ? "Hide Explorer sidebar" : "Show Explorer sidebar");
    });
    setActiveActivity("Explorer");
    if (persist) {
      try { window.localStorage.setItem("portfolio-explorer-visible-v2", visible ? "true" : "false"); } catch (err) {}
    }
  }
  var savedExplorerVisible = true;
  try { savedExplorerVisible = window.localStorage.getItem("portfolio-explorer-visible-v2") !== "false"; } catch (err) {}
  setExplorerVisible(savedExplorerVisible, false, true);
  explorerToggleButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      var root = document.documentElement;
      var currentlyVisible = !root.classList.contains("sidebar-hidden") && !root.classList.contains("sidebar-closing");
      setExplorerVisible(!currentlyVisible, true);
    });
  });

  $$('[data-tree-toggle]').forEach(function (button) {
    var controlled = document.getElementById(button.getAttribute("aria-controls") || "");
    var key = "portfolio-tree-" + (button.getAttribute("data-tree-toggle") || "folder");
    var saved = null;
    try { saved = window.localStorage.getItem(key); } catch (err) {}
    if (saved === "closed" && controlled) {
      controlled.hidden = true;
      button.setAttribute("aria-expanded", "false");
      button.classList.add("is-collapsed");
    }
    button.addEventListener("click", function () {
      if (!controlled) return;
      var open = controlled.hidden;
      controlled.hidden = !open;
      button.setAttribute("aria-expanded", open ? "true" : "false");
      button.classList.toggle("is-collapsed", !open);
      try { window.localStorage.setItem(key, open ? "open" : "closed"); } catch (err2) {}
    });
  });

  var pageIndex = document.querySelector(".index");
  var indexToggleButtons = $$('[data-index-toggle]');
  var indexCloseTimer = null;
  function setIndexPanel(open, persist, immediate) {
    var root = document.documentElement;
    if (indexCloseTimer) {
      window.clearTimeout(indexCloseTimer);
      indexCloseTimer = null;
    }
    if (open) {
      root.classList.remove("index-hidden", "index-closing");
      root.classList.toggle("index-open-responsive", window.innerWidth < 1280);
    } else if (immediate || root.classList.contains("index-hidden")) {
      root.classList.remove("index-closing", "index-open-responsive");
      root.classList.add("index-hidden");
    } else {
      root.classList.add("index-closing");
      indexCloseTimer = window.setTimeout(function () {
        root.classList.remove("index-closing", "index-open-responsive");
        root.classList.add("index-hidden");
        indexCloseTimer = null;
      }, 340);
    }
    if (pageIndex) pageIndex.setAttribute("aria-hidden", open ? "false" : "true");
    indexToggleButtons.forEach(function (button) {
      button.setAttribute("aria-pressed", open ? "true" : "false");
      button.setAttribute("aria-expanded", open ? "true" : "false");
      button.setAttribute("aria-label", open ? "Hide right panel" : "Show Outline panel");
      button.setAttribute("title", open ? "Hide right panel" : "Show Outline panel");
    });
    setActiveActivity("Explorer");
    if (persist) {
      try { window.localStorage.setItem("portfolio-index-open-v2", open ? "true" : "false"); } catch (err) {}
    }
  }
  var indexOpen = false;
  try {
    var savedIndex = window.localStorage.getItem("portfolio-index-open-v2");
    if (savedIndex === "true") indexOpen = true;
    else if (savedIndex === "false") indexOpen = false;
  } catch (err) {}
  setIndexPanel(indexOpen, false, true);
  indexToggleButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      var root = document.documentElement;
      var opening = root.classList.contains("index-hidden") || root.classList.contains("index-closing");
      setIndexPanel(opening, true);
      setActiveActivity("Explorer");
    });
  });
  document.addEventListener("click", function (event) {
    var root = document.documentElement;
    if (!root.classList.contains("index-open-responsive")) return;
    if (root.classList.contains("index-hidden") || root.classList.contains("index-closing")) return;
    var target = event.target;
    if (target && target.closest && (target.closest(".index") || target.closest("[data-index-toggle]"))) return;
    setIndexPanel(false, true);
  });

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }
  function wirePanelResize(handle, property, min, max, invert, storageKey) {
    if (!handle) return;
    var saved = null;
    try { saved = parseInt(window.localStorage.getItem(storageKey) || "", 10); } catch (err) {}
    if (!isNaN(saved)) document.documentElement.style.setProperty(property, clamp(saved, min, max) + "px");
    var startX = 0;
    var startSize = 0;
    var dragging = false;
    var readSize = function () {
      return parseFloat(window.getComputedStyle(document.documentElement).getPropertyValue(property)) || min;
    };
    handle.addEventListener("pointerdown", function (event) {
      if (event.button !== 0) return;
      startX = event.clientX;
      startSize = readSize();
      dragging = true;
      document.documentElement.classList.add("is-resizing");
      if (handle.setPointerCapture) handle.setPointerCapture(event.pointerId);
      event.preventDefault();
    });
    handle.addEventListener("pointermove", function (event) {
      if (!dragging) return;
      var delta = event.clientX - startX;
      var nextSize = startSize + (invert ? -delta : delta);
      if (!invert && nextSize < 220) {
        finishResize();
        setExplorerVisible(false, true);
        return;
      }
      if (invert && nextSize < 240) {
        finishResize();
        setIndexPanel(false, true);
        return;
      }
      var size = clamp(nextSize, min, max);
      document.documentElement.style.setProperty(property, size + "px");
      handle.setAttribute("aria-valuenow", String(Math.round(size)));
    });
    var finishResize = function () {
      if (!dragging) return;
      dragging = false;
      document.documentElement.classList.remove("is-resizing");
      try { window.localStorage.setItem(storageKey, String(Math.round(readSize()))); } catch (err) {}
    };
    handle.addEventListener("pointerup", finishResize);
    handle.addEventListener("pointercancel", finishResize);
    handle.addEventListener("keydown", function (event) {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      var delta = event.key === "ArrowRight" ? 16 : -16;
      var size = clamp(readSize() + (invert ? -delta : delta), min, max);
      document.documentElement.style.setProperty(property, size + "px");
      handle.setAttribute("aria-valuenow", String(Math.round(size)));
      try { window.localStorage.setItem(storageKey, String(Math.round(size))); } catch (err) {}
    });
  }
  wirePanelResize(document.getElementById("sidebar-resize"), "--sidebar-w", 240, 520, false, "portfolio-sidebar-width-v3");
  wirePanelResize(document.getElementById("index-resize"), "--index-w", 270, 480, true, "portfolio-index-width");

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      var id = tab.getAttribute("data-target") || "top";
      setActiveTab(tab.getAttribute("data-tab") || "aditya.info");
      if (id !== "top") setActiveSpy(id);
      if (id === "top") {
        setActiveFile("aditya.info");
        setActiveActivity("Explorer");
      }
      else applySection(id);
      scrollToSection(id);
    });
  });

  explorerItems.forEach(function (item) {
    item.addEventListener("click", function () {
      var target = item.getAttribute("data-target") || "top";
      if (target === "top") {
        setActiveTab("aditya.info");
        setActiveFile("aditya.info");
        setActiveActivity("Explorer");
        scrollToSection("top");
      } else {
        applySection(target);
        scrollToSection(target);
      }
    });
  });

  activityButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      var target = button.getAttribute("data-target") || "top";
      if (target === "top") {
        var sidebar = document.querySelector(".sidebar");
        var explorerVisible = !document.documentElement.classList.contains("sidebar-hidden") && !document.documentElement.classList.contains("sidebar-closing");
        setExplorerVisible(!explorerVisible);
        if (!explorerVisible && sidebar) setActiveActivity("Explorer");
        scrollToSection("top");
        return;
      }
      applySection(target);
      scrollToSection(target);
    });
  });

  spyLinks.forEach(function (link) {
    link.addEventListener("click", function () {
      var id = link.getAttribute("data-spy");
      if (id) applySection(id);
      if (link.closest(".index") && document.documentElement.classList.contains("index-open-responsive")) {
        setIndexPanel(false, true);
      }
    });
  });

  if ("IntersectionObserver" in window && sections.length) {
    var visibleSections = {};
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        visibleSections[entry.target.id] = entry.isIntersecting;
      });
      for (var i = sections.length - 1; i >= 0; i--) {
        var id = sections[i].id;
        if (visibleSections[id]) {
          applySection(id);
          break;
        }
      }
    }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });
    sections.forEach(function (section) {
      spy.observe(section);
    });
  }

  /* ---------------------------------------------------------------- */
  /* Featured work: grid / list toggle                                 */
  /* ---------------------------------------------------------------- */

  var workGrid = document.getElementById("work-grid");
  var viewButtons = $$("[data-layout]");
  var VIEW_KEY = "portfolio-work-view";

  function setWorkView(view, persist) {
    if (!workGrid) return;
    var isList = view === "list";
    workGrid.classList.toggle("is-list", isList);
    viewButtons.forEach(function (btn) {
      var active = btn.getAttribute("data-layout") === view;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
    if (persist) {
      try {
        window.localStorage.setItem(VIEW_KEY, view);
      } catch (err) {}
    }
  }

  viewButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      setWorkView(btn.getAttribute("data-layout") || "grid", true);
    });
  });

  if (workGrid) {
    var savedView = "grid";
    try {
      var stored = window.localStorage.getItem(VIEW_KEY);
      if (stored === "list") savedView = "list";
    } catch (err2) {}
    setWorkView(savedView, false);
  }

  var projectFilterButtons = $$('[data-project-filter]');
  var projectCards = workGrid ? $$(".work-card", workGrid) : [];
  var projectFilterStatus = document.getElementById("project-filter-status");

  function setProjectFilter(filter) {
    var shown = 0;
    projectCards.forEach(function (card) {
      var categories = (card.getAttribute("data-categories") || "").split(/\s+/);
      var visible = filter === "all" || categories.indexOf(filter) !== -1;
      card.hidden = !visible;
      if (visible) shown++;
    });
    projectFilterButtons.forEach(function (button) {
      var active = button.getAttribute("data-project-filter") === filter;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });
    if (projectFilterStatus) {
      if (shown === 0) projectFilterStatus.textContent = "No featured projects currently list this area.";
      else if (filter === "all") projectFilterStatus.textContent = "Showing all featured projects";
      else projectFilterStatus.textContent = "Showing " + shown + (shown === 1 ? " project" : " projects") + " in " + filter;
    }
  }

  projectFilterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      setProjectFilter(button.getAttribute("data-project-filter") || "all");
    });
  });

  var projectDialog = document.getElementById("project-dialog");
  var projectOpenButtons = $$('[data-project-open]');
  var projectCloseButton = $("[data-project-close]");
  var projectStack = document.getElementById("project-dialog-stack");

  function openProjectDetails(button) {
    if (!projectDialog) return;
    var card = button.closest ? button.closest(".work-card") : null;
    if (!card) return;
    var title = $(".work-title", card);
    var tagline = $(".work-tagline", card);
    var description = $(".work-desc", card);
    var repository = $(".work-arrow", card);
    var dialogTitle = document.getElementById("project-dialog-title");
    var dialogTagline = document.getElementById("project-dialog-tagline");
    var dialogDescription = document.getElementById("project-dialog-description");
    var dialogLink = document.getElementById("project-dialog-link");
    var dialogDemo = document.getElementById("project-dialog-demo");
    if (dialogTitle) dialogTitle.textContent = title ? title.textContent : "Project";
    if (dialogTagline) dialogTagline.textContent = tagline ? tagline.textContent : "";
    if (dialogDescription) dialogDescription.textContent = description ? description.textContent : "";
    if (dialogLink && repository) dialogLink.href = repository.href;
    var demo = $(".work-demo-link", card);
    if (dialogDemo) {
      if (demo) {
        dialogDemo.href = demo.href;
        dialogDemo.hidden = false;
      } else {
        dialogDemo.hidden = true;
      }
    }
    if (projectStack) {
      projectStack.textContent = "";
      var originalStack = $(".stack-pills", card);
      if (originalStack) {
        $$("li", originalStack).forEach(function (item) {
          var copy = document.createElement("li");
          copy.textContent = item.textContent;
          projectStack.appendChild(copy);
        });
      } else {
        var item = document.createElement("li");
        item.textContent = "More repositories on GitHub";
        projectStack.appendChild(item);
      }
    }
    if (projectDialog.showModal) projectDialog.showModal();
    else projectDialog.setAttribute("open", "open");
  }

  projectOpenButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      openProjectDetails(button);
    });
  });
  if (projectCloseButton && projectDialog) {
    projectCloseButton.addEventListener("click", function () { projectDialog.close(); });
    projectDialog.addEventListener("click", function (event) {
      if (event.target === projectDialog) projectDialog.close();
    });
  }

  var techFilterButtons = $$('[data-tech-filter]');
  var techTiles = $$(".tech-tile[data-group]");
  techFilterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      var group = button.getAttribute("data-tech-filter") || "all";
      techTiles.forEach(function (tile) {
        tile.hidden = group !== "all" && tile.getAttribute("data-group") !== group;
      });
      techFilterButtons.forEach(function (candidate) {
        var active = candidate === button;
        candidate.classList.toggle("is-active", active);
        candidate.setAttribute("aria-pressed", active ? "true" : "false");
      });
    });
  });

  var experienceList = $(".xp-list");
  var experienceViewButtons = $$('[data-xp-view]');
  experienceViewButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      var timeline = button.getAttribute("data-xp-view") === "timeline";
      if (experienceList) experienceList.classList.toggle("is-timeline", timeline);
      experienceViewButtons.forEach(function (candidate) {
        var active = candidate === button;
        candidate.classList.toggle("is-active", active);
        candidate.setAttribute("aria-pressed", active ? "true" : "false");
      });
    });
  });

  /* ---------------------------------------------------------------- */
  /* Toasts + copy to clipboard                                        */
  /* ---------------------------------------------------------------- */

  function showToast(message) {
    var wrap = document.getElementById("toast-wrap");
    if (!wrap) return;
    var toast = document.createElement("div");
    toast.className = "toast";
    toast.setAttribute("role", "status");
    var svgNS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("class", "ic");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.8");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    var path = document.createElementNS(svgNS, "path");
    path.setAttribute("d", "M5 12.5l4.4 4.4L19 7.4");
    svg.appendChild(path);
    var label = document.createElement("span");
    label.textContent = message;
    toast.appendChild(svg);
    toast.appendChild(label);
    wrap.appendChild(toast);
    window.requestAnimationFrame(function () {
      toast.classList.add("is-show");
    });
    window.setTimeout(function () {
      toast.classList.remove("is-show");
      window.setTimeout(function () {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 240);
    }, 2200);
  }

  function copyText(value, okMessage) {
    var done = function () {
      showToast(okMessage || "Copied to clipboard");
    };
    var fallback = function () {
      try {
        var area = document.createElement("textarea");
        area.value = value;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.top = "-1000px";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        var ok = document.execCommand("copy");
        document.body.removeChild(area);
        if (ok) {
          done();
        } else {
          showToast("Copy failed — select the address manually");
        }
      } catch (err) {
        showToast("Copy failed — select the address manually");
      }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(value).then(done, fallback);
    } else {
      fallback();
    }
  }

  $$("[data-copy-email]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      copyText(btn.getAttribute("data-copy-email") || EMAIL);
    });
  });

  $$('a[download]').forEach(function (link) {
    link.addEventListener("click", function () {
      showToast("CV download started. Check your downloads.");
    });
  });

  /* ---------------------------------------------------------------- */
  /* Contact form (direct Web3Forms submission)                        */
  /* ---------------------------------------------------------------- */

  var WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";

  var form = document.getElementById("contact-form");
  if (form) {
    var sendBtn = document.getElementById("send-btn");
    var sendLabel = sendBtn ? $(".btn-label", sendBtn) : null;
    var statusEl = document.getElementById("form-status");
    var submitting = false;

    var setStatus = function (text, cls) {
      if (!statusEl) return;
      statusEl.textContent = text;
      statusEl.className = "form-status" + (cls ? " " + cls : "");
    };

    var clearInvalid = function () {
      ["first-name", "last-name", "email", "subject", "message"].forEach(function (id) {
        var el = document.getElementById(id);
        if (el) el.removeAttribute("aria-invalid");
      });
    };

    form.addEventListener("input", function (event) {
      var target = event.target;
      if (target && target.removeAttribute) target.removeAttribute("aria-invalid");
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (submitting) return;
      var value = function (id) {
        var el = document.getElementById(id);
        return el ? (el.value || "").trim() : "";
      };
      var firstName = value("first-name");
      var lastName = value("last-name");
      var email = value("email");
      var subject = value("subject");
      var message = value("message");

      var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!firstName || !lastName || !email || !message || !emailOk) {
        var required = ["first-name", "last-name", "email", "message"];
        var firstInvalid = null;
        required.forEach(function (id) {
          var el = document.getElementById(id);
          if (!el) return;
          var v = (el.value || "").trim();
          var bad = !v || (id === "email" && !emailOk);
          if (bad) {
            el.setAttribute("aria-invalid", "true");
            if (!firstInvalid) firstInvalid = el;
          } else {
            el.removeAttribute("aria-invalid");
          }
        });
        var missing = !firstName || !lastName || !email || !message;
        setStatus(
          missing ? "Please fill in your first name, last name, email and message." : "Please enter a valid email address.",
          "is-err"
        );
        if (firstInvalid && firstInvalid.focus) firstInvalid.focus();
        return;
      }

      var fullName = (firstName + " " + lastName).trim();
      var subjectLine = subject || ("Portfolio enquiry from " + fullName);
      var accessKeyEl = form.querySelector('input[name="access_key"]');
      var accessKey = accessKeyEl ? accessKeyEl.value : "";
      var honeypot = form.querySelector('input[name="botcheck"]');

      if (honeypot && honeypot.checked) {
        setStatus("Message sent. Thanks — I'll get back to you soon.", "is-ok");
        form.reset();
        clearInvalid();
        return;
      }

      var payload = new FormData();
      payload.append("access_key", accessKey);
      payload.append("subject", subjectLine);
      payload.append("from_name", fullName);
      payload.append("name", fullName);
      payload.append("email", email);
      payload.append("replyto", email);
      payload.append("message", message);

      submitting = true;
      if (sendBtn) sendBtn.disabled = true;
      if (sendLabel) sendLabel.textContent = "Sending…";
      setStatus("Sending your message…", "");

      fetch(WEB3FORMS_ENDPOINT, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: payload
      }).then(function (response) {
        return response.json().catch(function () { return {}; }).then(function (data) {
          if (!response.ok || !data || (data.success !== true && data.success !== "true")) {
            var detail = data && data.message ? data.message : "Request failed";
            throw new Error(detail);
          }
          return data;
        });
      }).then(function () {
        if (sendLabel) sendLabel.textContent = "Message sent";
        setStatus("Message sent. Thanks — I'll get back to you soon.", "is-ok");
        form.reset();
        clearInvalid();
      }).catch(function (error) {
        if (window.console && window.console.warn) {
          window.console.warn("Contact form submission failed:", error);
        }
        if (sendLabel) sendLabel.textContent = "Send message";
        setStatus("Could not send your message. Please try again, or email " + EMAIL + " directly.", "is-err");
      }).then(function () {
        submitting = false;
        if (sendBtn) sendBtn.disabled = false;
        if (sendLabel) sendLabel.textContent = "Send message";
      });
    });
  }

  /* ---------------------------------------------------------------- */
  /* Command palette (Ctrl/Cmd+K)                                      */
  /* ---------------------------------------------------------------- */

  var palette = document.getElementById("palette");
  var paletteInput = document.getElementById("palette-input");
  var paletteList = document.getElementById("palette-list");
  var paletteEmpty = document.getElementById("palette-empty");
  var paletteOpenBtn = document.getElementById("palette-open");
  var paletteItems = paletteList ? $$(".palette-item", paletteList) : [];
  var paletteIndex = 0;
  var paletteMotion = null;
  var lastFocused = null;

  var EXT_URLS = {
    "open-github": "https://github.com/adityadivine",
    "open-linkedin": "https://www.linkedin.com/in/adityadivine/",
    "open-leetcode": "https://leetcode.com/u/adityadivinepc/"
  };

  function paletteVisible() {
    return paletteItems.filter(function (item) {
      return !item.hidden;
    });
  }

  function highlightPalette(index) {
    var vis = paletteVisible();
    paletteItems.forEach(function (item) {
      item.classList.remove("is-selected");
      item.setAttribute("aria-selected", "false");
    });
    if (!vis.length) {
      paletteIndex = -1;
      return;
    }
    paletteIndex = ((index % vis.length) + vis.length) % vis.length;
    var current = vis[paletteIndex];
    current.classList.add("is-selected");
    current.setAttribute("aria-selected", "true");
    if (current.scrollIntoView) current.scrollIntoView({ block: "nearest" });
  }

  function filterPalette(query) {
    var q = (query || "").trim().toLowerCase();
    paletteItems.forEach(function (item) {
      var haystack = (item.getAttribute("data-label") || "") + " " + (item.getAttribute("data-kind") || "");
      item.hidden = !!q && haystack.toLowerCase().indexOf(q) === -1;
    });
    var vis = paletteVisible();
    if (paletteEmpty) paletteEmpty.classList.toggle("is-show", vis.length === 0);
    highlightPalette(0);
  }

  function openPalette() {
    if (!palette) return;
    lastFocused = document.activeElement;
    if (paletteMotion) paletteMotion.cancel();
    var launcherRect = paletteOpenBtn ? paletteOpenBtn.getBoundingClientRect() : null;
    var paletteSurface = palette.querySelector(".palette");
    var paletteRect = paletteSurface.getBoundingClientRect();
    var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var startTransform = "translate(0px, 0px) scale(1, 1)";
    var startOpacity = 1;
    if (launcherRect && launcherRect.width && !reducedMotion) {
      var sx = Math.max(0.08, Math.min(1, launcherRect.width / paletteRect.width));
      var sy = Math.max(0.08, Math.min(1, launcherRect.height / paletteRect.height));
      var dx = Math.round(launcherRect.left - paletteRect.left);
      var dy = Math.round(launcherRect.top - paletteRect.top);
      startTransform = "translate(" + dx + "px, " + dy + "px) scale(" + sx + ", " + sy + ")";
      startOpacity = 0.82;
    }
    palette.classList.add("is-open");
    palette.setAttribute("aria-hidden", "false");
    if (!reducedMotion && paletteSurface.animate) {
      paletteMotion = paletteSurface.animate([
        { transform: startTransform, opacity: startOpacity, boxShadow: "0 12px 40px rgba(0, 0, 0, 0.6)" },
        { transform: "translate(0px, 0px) scale(1, 1)", opacity: 1, boxShadow: "0 18px 52px rgba(0, 0, 0, 0.5)" },
      ], { duration: 460, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "both" });
    }
    if (paletteInput) {
      paletteInput.value = "";
      filterPalette("");
      paletteInput.focus();
    }
    highlightPalette(0);
  }

  function closePalette(restoreFocus) {
    if (!palette || !palette.classList.contains("is-open")) return;
    palette.classList.remove("is-open");
    palette.setAttribute("aria-hidden", "true");
    if (paletteMotion && paletteMotion.playState !== "idle") paletteMotion.reverse();
    if (restoreFocus && lastFocused && lastFocused.focus) {
      try { lastFocused.focus(); } catch (err) {}
    }
  }

  function runCommand(cmd) {
    if (!cmd) return;
    if (cmd === "copy-email") {
      copyText(EMAIL);
      return;
    }
    if (cmd === "toggle-theme") {
      toggleTheme();
      return;
    }
    if (cmd === "theme-dark") {
      applyTheme("dark", true);
      return;
    }
    if (cmd === "theme-light") {
      applyTheme("light", true);
      return;
    }
    if (cmd === "theme-system") {
      applyTheme("system", true);
      return;
    }
    if (cmd === "download-cv") {
      var a = document.createElement("a");
      a.href = CV_PATH;
      a.setAttribute("download", "Aditya-2027.pdf");
      a.style.display = "none";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      return;
    }
    if (cmd.indexOf("project-") === 0) {
      var projectPreview = cmd.slice(8);
      var projectButton = $('[data-project-open="' + projectPreview + '"]');
      if (projectButton) openProjectDetails(projectButton);
      return;
    }
    if (EXT_URLS[cmd]) {
      window.open(EXT_URLS[cmd], "_blank", "noopener");
      return;
    }
    if (cmd.indexOf("go-") === 0) {
      var id = cmd.slice(3);
      applySection(id);
      scrollToSection(id);
    }
  }

  function activatePaletteItem(item) {
    if (!item) return;
    var cmd = item.getAttribute("data-cmd");
    closePalette(true);
    runCommand(cmd);
  }

  if (palette) {
    paletteItems.forEach(function (item, idx) {
      item.addEventListener("click", function () {
        activatePaletteItem(item);
      });
      item.addEventListener("mousemove", function () {
        if (!item.classList.contains("is-selected")) highlightPalette(idx);
      });
    });

    if (paletteOpenBtn) {
      paletteOpenBtn.addEventListener("click", openPalette);
    }

    $$ ("[data-menu-action]").forEach(function (menuButton) {
      menuButton.addEventListener("click", function () {
        var action = menuButton.getAttribute("data-menu-action");
        if (action === "view") {
          toggleTheme();
        } else if (action === "help") {
          showToast("Ctrl/Cmd+K commands · Ctrl/Cmd+Shift+F search · Ctrl/Cmd+B theme · F6 focus");
        } else {
          openPalette();
        }
      });
    });

    var breadcrumbRoot = $(".breadcrumb-root");
    if (breadcrumbRoot) {
      breadcrumbRoot.addEventListener("click", function () {
        setActiveTab("aditya.info");
        setActiveFile("aditya.info");
        setActiveActivity("Explorer");
        scrollToSection("top");
      });
    }

    if (paletteInput) {
      paletteInput.addEventListener("input", function () {
        filterPalette(paletteInput.value);
      });
      paletteInput.addEventListener("keydown", function (event) {
        var vis = paletteVisible();
        if (event.key === "ArrowDown") {
          event.preventDefault();
          highlightPalette(paletteIndex + 1);
        } else if (event.key === "ArrowUp") {
          event.preventDefault();
          highlightPalette(paletteIndex - 1);
        } else if (event.key === "Enter") {
          event.preventDefault();
          var current = vis[paletteIndex];
          if (current) activatePaletteItem(current);
        } else if (event.key === "Escape") {
          event.preventDefault();
          closePalette(true);
        }
      });
    }

    palette.addEventListener("mousedown", function (event) {
      if (event.target === palette) closePalette(true);
    });

    document.addEventListener("keydown", function (event) {
      var key = (event.key || "").toLowerCase();
      if ((event.metaKey || event.ctrlKey) && key === "b") {
        event.preventDefault();
        toggleTheme();
      } else if ((event.metaKey || event.ctrlKey) && key === "k") {
        event.preventDefault();
        if (palette.classList.contains("is-open")) {
          closePalette(true);
        } else {
          openPalette();
        }
      } else if ((event.metaKey || event.ctrlKey) && event.shiftKey && key === "f") {
        event.preventDefault();
        openPalette();
      } else if (key === "f6") {
        event.preventDefault();
        var focusStops = $$(".activity-bar .activity-button, .tab.is-active, .breadcrumb-root, .breadcrumb-panel-toggle, .statusbar a").filter(function (el) {
          return !!(el.getClientRects && el.getClientRects().length);
        });
        if (focusStops.length) {
          var current = focusStops.indexOf(document.activeElement);
          focusStops[(current + 1) % focusStops.length].focus();
        }
      } else if (key === "escape" && palette.classList.contains("is-open")) {
        closePalette(true);
      }
    });
  }

  /* ---------------------------------------------------------------- */
  /* Scroll progress bar + reveal-on-scroll                             */
  /* ---------------------------------------------------------------- */

  var progressEl = document.getElementById("scroll-progress");
  if (progressEl) {
    var progressTicking = false;
    var updateProgress = function () {
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var y = window.pageYOffset || doc.scrollTop || 0;
      var ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      progressEl.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
      progressTicking = false;
    };
    var requestProgress = function () {
      if (progressTicking) return;
      progressTicking = true;
      window.requestAnimationFrame(updateProgress);
    };
    window.addEventListener("scroll", requestProgress, { passive: true });
    window.addEventListener("resize", requestProgress);
    window.addEventListener("load", requestProgress);
    updateProgress();
  }

  var revealEls = $$("[data-reveal]");
  if (revealEls.length && "IntersectionObserver" in window && !prefersReducedMotion()) {
    revealEls.forEach(function (el) {
      var explicit = el.getAttribute("data-reveal-delay");
      if (explicit !== null) {
        var ms = parseInt(explicit, 10);
        if (!isNaN(ms) && ms >= 0) el.style.setProperty("--reveal-delay", ms + "ms");
        return;
      }
      var parent = el.parentElement;
      if (parent && parent.hasAttribute && parent.hasAttribute("data-reveal-stagger")) {
        var step = parseInt(parent.getAttribute("data-reveal-stagger") || "45", 10);
        if (isNaN(step) || step < 0) step = 45;
        var index = 0;
        var sibling = el.previousElementSibling;
        while (sibling) {
          if (sibling.hasAttribute && sibling.hasAttribute("data-reveal")) index++;
          sibling = sibling.previousElementSibling;
        }
        el.style.setProperty("--reveal-delay", Math.min(index * step, 300) + "ms");
      }
    });
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.05 });
    document.documentElement.classList.add("reveal-on");
    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* ---------------------------------------------------------------- */
  /* Line-number gutter                                                */
  /* ---------------------------------------------------------------- */

  var gutterLines = document.getElementById("gutter-lines");
  var editorFrame = document.getElementById("editor-frame");
  if (gutterLines && editorFrame) {
    var renderGutter = function () {
      var content = $(".editor-content", editorFrame);
      var height = content ? content.scrollHeight : editorFrame.clientHeight;
      var count = Math.max(1, Math.ceil(height / 24));
      var text = "";
      for (var n = 1; n <= count; n++) {
        text += (n === 1 ? "" : "\n") + n;
      }
      if (gutterLines.textContent !== text) gutterLines.textContent = text;
    };
    var gutterTimer = null;
    window.addEventListener("resize", function () {
      if (gutterTimer) window.clearTimeout(gutterTimer);
      gutterTimer = window.setTimeout(renderGutter, 120);
    });
    renderGutter();
    window.setTimeout(renderGutter, 300);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(renderGutter, function () {});
    }
  }
})();
