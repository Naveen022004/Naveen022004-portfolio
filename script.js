(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Accessible mobile navigation.
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav-links");
  const closeMenu = () => {
    if (!toggle || !nav) return;
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  };

  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(isOpen));
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.classList.contains("open")) {
        closeMenu();
        toggle.focus();
      }
    });

    document.addEventListener("click", (event) => {
      if (nav.classList.contains("open") &&
          !nav.contains(event.target) &&
          !toggle.contains(event.target)) closeMenu();
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 600) closeMenu();
    }, { passive: true });
  }

  // Keep the copyright year current.
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  // Add a keyboard-friendly skip link and a lightweight scroll progress bar.
  if (!document.querySelector(".skip-link")) {
    const skip = document.createElement("a");
    skip.className = "skip-link";
    skip.href = "#main-content";
    skip.textContent = "Skip to content";
    document.body.prepend(skip);
  }
  const main = document.querySelector("main");
  if (main && !main.id) main.id = "main-content";

  const progress = document.createElement("div");
  progress.className = "scroll-progress";
  progress.setAttribute("aria-hidden", "true");
  document.body.appendChild(progress);

  const navWrap = document.querySelector(".nav-wrap");
  let scrollQueued = false;
  const updateScrollUI = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const percentage = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    progress.style.width = Math.min(100, Math.max(0, percentage)) + "%";
    if (navWrap) navWrap.classList.toggle("scrolled", window.scrollY > 12);
    scrollQueued = false;
  };
  window.addEventListener("scroll", () => {
    if (!scrollQueued) {
      scrollQueued = true;
      window.requestAnimationFrame(updateScrollUI);
    }
  }, { passive: true });
  updateScrollUI();

  // Reveal content as it enters the viewport; leave it visible if unsupported.
  const revealTargets = document.querySelectorAll(
    ".section-heading, .about-main, .about-note, .skill-card, .project-card, .education-card, .experience-card, .credential-card, .contact-box"
  );
  if (!prefersReducedMotion && "IntersectionObserver" in window) {
    document.documentElement.classList.add("reveal-ready");
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });

    revealTargets.forEach((element, index) => {
      element.classList.add("reveal");
      if (element.classList.contains("skill-card") || element.classList.contains("project-card")) {
        element.dataset.revealDelay = String((index % 4) + 1);
      }
      revealObserver.observe(element);
    });
  }

  // Keep the active section reflected in the desktop/mobile navigation.
  const sectionLinks = nav ? Array.from(nav.querySelectorAll('a[href^="#"]')) : [];
  const sections = sectionLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);
  if ("IntersectionObserver" in window && sections.length) {
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        sectionLinks.forEach((link) => {
          if (link.getAttribute("href") === "#" + entry.target.id) {
            link.setAttribute("aria-current", "location");
          } else {
            link.removeAttribute("aria-current");
          }
        });
      });
    }, { rootMargin: "-25% 0px -60% 0px" });
    sections.forEach((section) => sectionObserver.observe(section));
  }

  // Project filters animate cards out/in without leaving stale timers on rapid clicks.
  const filters = document.querySelectorAll(".filter");
  const cards = document.querySelectorAll(".project-card");
  const filterTimers = new WeakMap();
  const filterDuration = prefersReducedMotion ? 0 : 220;
  filters.forEach((button) => {
    button.addEventListener("click", () => {
      const category = button.dataset.filter || "all";
      filters.forEach((filter) => {
        const selected = filter === button;
        filter.classList.toggle("active", selected);
        filter.setAttribute("aria-pressed", String(selected));
      });
      cards.forEach((card) => {
        const shouldShow = category === "all" || card.dataset.category === category;
        const pending = filterTimers.get(card);
        if (pending) window.clearTimeout(pending);
        if (shouldShow) {
          card.hidden = false;
          card.classList.remove("filter-out");
          card.classList.add("filter-in");
          window.requestAnimationFrame(() => card.classList.remove("filter-in"));
        } else if (!card.hidden) {
          card.classList.remove("filter-in");
          card.classList.add("filter-out");
          const timer = window.setTimeout(() => {
            card.hidden = true;
            card.classList.remove("filter-out");
            filterTimers.delete(card);
          }, filterDuration);
          filterTimers.set(card, timer);
        }
      });
    });
  });
})();
