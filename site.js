(function () {
  const content = window.siteContent || { news: [], publications: [], education: [] };

  function link(url, label) {
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.textContent = label;
    return anchor;
  }

  function authorsList(authors, highlightAuthor) {
    const fragment = document.createDocumentFragment();
    authors.forEach((author, index) => {
      if (index > 0) fragment.append(", ");
      const authorNode = author === highlightAuthor ? document.createElement("strong") : document.createElement("span");
      authorNode.textContent = author;
      fragment.append(authorNode);
    });
    return fragment;
  }

  function renderNews(newsItems) {
    const newsList = document.querySelector("#news-list");
    if (!newsList || !Array.isArray(newsItems) || !newsItems.length) return;

    newsList.replaceChildren();

    newsItems.forEach((news) => {
      const item = document.createElement("li");
      item.className = "news-item";

      const date = document.createElement("time");
      date.dateTime = news.date;
      date.textContent = news.dateLabel;

      const body = document.createElement("div");
      const venue = document.createElement("span");
      venue.className = "entry-venue";
      venue.textContent = news.venue;

      const message = document.createElement("p");
      message.append(news.prefix || "");
      if (news.link) message.append(link(news.link.url, news.link.label));
      message.append(news.suffix || "");

      body.append(venue, message);
      item.append(date, body);
      newsList.append(item);
    });
  }

  function renderPublications(publications) {
    const publicationList = document.querySelector("#publication-list");
    if (!publicationList || !Array.isArray(publications) || !publications.length) return;

    publicationList.replaceChildren();

    const groups = new Map();
    publications.forEach((publication) => {
      if (!groups.has(publication.category)) groups.set(publication.category, []);
      groups.get(publication.category).push(publication);
    });

    groups.forEach((publicationsInGroup, category) => {
      const group = document.createElement("div");
      group.className = "publication-group";
      const heading = document.createElement("h3");
      heading.textContent = category;
      group.append(heading);

      publicationsInGroup.forEach((publication) => {
        const entry = document.createElement("article");
        entry.className = "publication-entry";

        const figure = document.createElement("figure");
        figure.className = "publication-figure";
        if (publication.figure) {
          const figureLink = link(publication.paperUrl, "View paper: " + publication.title);
          figureLink.setAttribute("aria-label", "View paper: " + publication.title);
          const image = document.createElement("img");
          image.src = publication.figure.src;
          image.alt = publication.figure.alt;
          image.loading = "lazy";
          figureLink.textContent = "";
          figureLink.append(image);
          const caption = document.createElement("figcaption");
          caption.textContent = publication.figure.caption || "Method overview";
          figure.append(figureLink, caption);
        } else {
          figure.classList.add("publication-figure--placeholder");
          figure.textContent = "Method figure forthcoming";
        }

        const details = document.createElement("div");
        const venue = document.createElement("span");
        venue.className = "entry-venue";
        venue.textContent = publication.venue;
        const title = document.createElement("h4");
        title.append(link(publication.paperUrl, publication.title));
        const authors = document.createElement("p");
        authors.className = "publication-authors";
        authors.append(authorsList(publication.authors, publication.highlightAuthor));
        const summary = document.createElement("p");
        summary.className = "publication-summary";
        summary.textContent = publication.summary;
        const links = document.createElement("p");
        links.className = "publication-links";
        (publication.links || [{ label: "Paper", url: publication.paperUrl }]).forEach((publicationLink) => {
          links.append(link(publicationLink.url, publicationLink.label));
        });

        const heading = document.createElement("header");
        heading.append(venue, title);
        details.append(authors, summary, links);
        entry.append(heading, figure, details);
        group.append(entry);
      });

      publicationList.append(group);
    });
  }

  function renderEducation(educationItems) {
    const educationList = document.querySelector("#education-list");
    if (!educationList || !Array.isArray(educationItems) || !educationItems.length) return;

    educationList.replaceChildren();

    educationItems.forEach((education) => {
      const entry = document.createElement("div");
      entry.className = "education-entry";
      const logo = document.createElement("div");
      logo.className = "education-logo";
      if (education.logo) {
        const image = document.createElement("img");
        image.src = education.logo.src;
        image.alt = education.logo.alt;
        image.width = 160;
        image.height = 49;
        image.loading = "lazy";
        logo.append(image);
      }
      const period = document.createElement("time");
      period.dateTime = education.start;
      period.textContent = education.start + "–" + education.end;
      const meta = document.createElement("div");
      meta.className = "education-period";
      const periodLine = document.createElement("p");
      periodLine.append(period);
      meta.append(periodLine);
      if (education.location) {
        const location = document.createElement("p");
        location.textContent = education.location;
        meta.append(location);
      }
      const details = document.createElement("div");
      details.className = "education-details";
      const title = document.createElement("h3");
      title.textContent = education.title;
      const institution = document.createElement("p");
      institution.textContent = education.institution;
      details.append(title, institution);

      if (education.description) {
        const description = document.createElement("p");
        description.className = "education-description";
        description.textContent = education.description;
        details.append(description);
      }

      entry.append(logo, details, meta);
      educationList.append(entry);
    });
  }

  function initResponsiveNavigation() {
    const header = document.querySelector(".home-page .site-header");
    const panel = document.querySelector("#section-nav");
    const toggle = document.querySelector(".nav-toggle");
    if (!header || !panel || !toggle) return null;

    const mobileQuery = window.matchMedia("(max-width: 860px)");

    function closeMenu({ restoreFocus = false } = {}) {
      if (!mobileQuery.matches) return;
      panel.hidden = true;
      toggle.setAttribute("aria-expanded", "false");
      if (restoreFocus) toggle.focus({ preventScroll: true });
    }

    function applyMode() {
      if (mobileQuery.matches) {
        toggle.hidden = false;
        closeMenu();
      } else {
        toggle.hidden = true;
        panel.hidden = false;
        toggle.setAttribute("aria-expanded", "false");
      }
    }

    toggle.addEventListener("click", () => {
      const willOpen = panel.hidden;
      panel.hidden = !willOpen;
      toggle.setAttribute("aria-expanded", String(willOpen));
    });

    panel.addEventListener("click", (event) => {
      if (event.target.closest('a[href^="#"]')) closeMenu();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && mobileQuery.matches && !panel.hidden) {
        closeMenu({ restoreFocus: true });
      }
    });

    document.addEventListener("pointerdown", (event) => {
      if (mobileQuery.matches && !panel.hidden && !header.contains(event.target)) closeMenu();
    });

    if (typeof mobileQuery.addEventListener === "function") {
      mobileQuery.addEventListener("change", applyMode);
    } else {
      mobileQuery.addListener(applyMode);
    }

    header.classList.add("nav-enhanced");
    applyMode();

    return { header, panel };
  }

  function initScrollSpy(header, panel) {
    if (!header || !panel) return { rebuild() {} };

    function idFromHash(hash) {
      const encodedId = hash.replace(/^#/, "");
      try {
        return decodeURIComponent(encodedId);
      } catch (error) {
        return encodedId;
      }
    }

    const records = Array.from(panel.querySelectorAll('a[href^="#"]'))
      .map((navigationLink) => {
        const id = idFromHash(navigationLink.hash);
        return { id, link: navigationLink, section: document.getElementById(id) };
      })
      .filter((record) => record.id && record.section);

    if (!records.length) return { rebuild() {} };

    const footer = document.querySelector(".site-footer");
    let sectionObserver = null;
    let footerObserver = null;
    let footerVisible = false;
    let frame = 0;
    let pinnedId = null;
    const scrollKeys = new Set(["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "]);

    function hasRecord(id) {
      return records.some((record) => record.id === id);
    }

    function setActive(id) {
      records.forEach((record) => record.link.removeAttribute("aria-current"));
      const active = records.find((record) => record.id === id) || records[0];
      active.link.setAttribute("aria-current", "location");
    }

    function activeRecordFromPosition() {
      const root = document.documentElement;
      const pageIsScrollable = root.scrollHeight > window.innerHeight + 1;
      const nearDocumentBottom = window.scrollY + window.innerHeight >= root.scrollHeight - 2;
      if (pageIsScrollable && (footerVisible || nearDocumentBottom)) return records[records.length - 1];

      const headerBottom = header.getBoundingClientRect().bottom;
      const activationLine = Math.min(window.innerHeight - 24, headerBottom + 16);
      let active = records[0];

      records.forEach((record) => {
        if (record.section.getBoundingClientRect().top <= activationLine) active = record;
      });

      return active;
    }

    function update() {
      frame = 0;
      if (pinnedId) {
        setActive(pinnedId);
        return;
      }
      setActive(activeRecordFromPosition().id);
    }

    function scheduleUpdate() {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    }

    function disconnectObservers() {
      if (sectionObserver) sectionObserver.disconnect();
      if (footerObserver) footerObserver.disconnect();
      sectionObserver = null;
      footerObserver = null;
    }

    function rebuild() {
      disconnectObservers();
      footerVisible = false;

      if ("IntersectionObserver" in window) {
        const headerBottom = Math.max(0, Math.ceil(header.getBoundingClientRect().bottom + 16));
        const line = Math.max(0, Math.min(window.innerHeight - 24, headerBottom));
        const bottomInset = Math.max(0, window.innerHeight - line - 2);

        sectionObserver = new IntersectionObserver(scheduleUpdate, {
          rootMargin: `-${line}px 0px -${bottomInset}px 0px`,
          threshold: 0
        });
        records.forEach((record) => sectionObserver.observe(record.section));

        if (footer) {
          footerObserver = new IntersectionObserver((entries) => {
            footerVisible = entries.some((entry) => entry.isIntersecting);
            scheduleUpdate();
          }, { threshold: 0 });
          footerObserver.observe(footer);
        }
      }

      scheduleUpdate();
    }

    function pinToHash(id) {
      if (!hasRecord(id)) return false;
      pinnedId = id;
      setActive(id);
      return true;
    }

    function releaseHashPin() {
      if (!pinnedId) return;
      pinnedId = null;
      scheduleUpdate();
    }

    records.forEach((record) => {
      record.link.addEventListener("click", () => pinToHash(record.id));
    });

    window.addEventListener("hashchange", () => {
      const hashId = idFromHash(window.location.hash);
      if (!pinToHash(hashId)) releaseHashPin();
    });
    window.addEventListener("pageshow", () => {
      const hashId = idFromHash(window.location.hash);
      if (!pinToHash(hashId)) {
        pinnedId = null;
        scheduleUpdate();
      }
    });
    window.addEventListener("load", scheduleUpdate);
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("pointerdown", event => {
      if (!header.contains(event.target) && !event.target.closest(".arm-nav, .page-puller")) releaseHashPin();
    }, { passive: true });
    window.addEventListener("wheel", releaseHashPin, { passive: true });
    window.addEventListener("touchmove", releaseHashPin, { passive: true });
    window.addEventListener("keydown", (event) => {
      if (scrollKeys.has(event.key)) releaseHashPin();
    });

    const initialId = idFromHash(window.location.hash);
    if (!pinToHash(initialId)) setActive(records[0].id);
    rebuild();

    return { rebuild };
  }

  function initHeaderMetrics(header, onChange) {
    if (!header) return;

    let frame = 0;
    function update() {
      frame = 0;
      const offset = Math.ceil(header.getBoundingClientRect().height + 16);
      document.documentElement.style.setProperty("--header-offset", `${offset}px`);
      onChange();
    }

    function scheduleUpdate() {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    }

    if ("ResizeObserver" in window) {
      const resizeObserver = new ResizeObserver(scheduleUpdate);
      resizeObserver.observe(header);
    } else {
      window.addEventListener("resize", scheduleUpdate, { passive: true });
    }

    window.addEventListener("orientationchange", scheduleUpdate);
    scheduleUpdate();
  }

  function initReveal() {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const root = document.documentElement;
    const targets = Array.from(document.querySelectorAll(
      ".hero-copy, .hero-portrait, .hero-contact, .content-column > .page-section"
    ));
    let observer = null;

    function showAll() {
      if (observer) observer.disconnect();
      observer = null;
      root.classList.remove("reveal-ready");
      targets.forEach((target) => {
        target.classList.remove("reveal-item", "is-visible");
        target.style.removeProperty("--reveal-delay");
      });
    }

    if (reduceMotion.matches || !("IntersectionObserver" in window) || !targets.length) return;

    try {
      observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      }, { rootMargin: "0px 0px -6% 0px", threshold: 0.08 });

      targets.forEach((target, index) => {
        target.classList.add("reveal-item");
        const delay = target.closest(".profile-hero") ? Math.min(index * 80, 160) : 0;
        target.style.setProperty("--reveal-delay", `${delay}ms`);
        observer.observe(target);
      });
      root.classList.add("reveal-ready");
    } catch (error) {
      showAll();
    }

    const handleMotionChange = (event) => {
      if (event.matches) showAll();
    };
    if (typeof reduceMotion.addEventListener === "function") {
      reduceMotion.addEventListener("change", handleMotionChange);
    } else {
      reduceMotion.addListener(handleMotionChange);
    }
  }

  const study = document.querySelector(".robot-study");
  study?.addEventListener("toggle", () => {
    if (!study.open) study.querySelectorAll("video").forEach(video => video.pause());
  });

  renderNews(content.news);
  renderPublications(content.publications);
  renderEducation(content.education);

  const navigation = initResponsiveNavigation();
  const scrollSpy = navigation ? initScrollSpy(navigation.header, navigation.panel) : { rebuild() {} };
  if (navigation) initHeaderMetrics(navigation.header, scrollSpy.rebuild);
  initReveal();

  // Load the robot controls only when the side gutters are available.
  const robotPreload = document.getElementById("robot-preload");
  if (robotPreload) {
    const desktop = matchMedia(robotPreload.media);
    function loadRobots() {
      if (!desktop.matches) return;
      desktop.removeEventListener("change", loadRobots);
      const styles = document.createElement("link");
      styles.rel = "stylesheet";
      styles.href = "arm-nav.css?v=native1";
      document.head.append(styles);
      for (const src of ["arm-nav.js?v=desktop1", "page-pull.js?v=elbow1"]) {
        const script = document.createElement("script");
        script.src = src;
        document.head.append(script);
      }
    }
    desktop.addEventListener("change", loadRobots);
    loadRobots();
  }
}());

(function initTheme() {
  const button = document.querySelector(".theme-toggle");
  if (!button) return;
  const system = matchMedia("(prefers-color-scheme: dark)");
  const root = document.documentElement;
  let preference;
  try { preference = localStorage.getItem("site-theme"); } catch {}

  function apply() {
    const explicit = preference === "dark" || preference === "light";
    const dark = explicit ? preference === "dark" : system.matches;
    root.dataset.theme = dark ? "dark" : "light";
    button.setAttribute("aria-pressed", String(dark));
    button.title = dark ? "Switch to light mode" : "Switch to dark mode";
  }

  button.addEventListener("click", () => {
    preference = root.dataset.theme === "dark" ? "light" : "dark";
    try { localStorage.setItem("site-theme", preference); } catch {}
    apply();
  });
  system.addEventListener("change", apply);
  window.addEventListener("storage", event => {
    if (event.key !== "site-theme" && event.key !== null) return;
    preference = event.newValue;
    apply();
  });
  apply();
  button.hidden = false;
}());
