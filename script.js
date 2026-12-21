
(() => {
  "use strict";

  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];

  const links = window.CRYSLIN_LINKS || {};

  /* Mobile navigation */

  const toggle = $(".menu-toggle");
  const navigation = $("#navigation");

  function closeMenu() {
    navigation?.classList.remove("open");
    toggle?.setAttribute("aria-expanded", "false");
  }

  toggle?.addEventListener("click", () => {
    const open = navigation.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });

  $$("#navigation a").forEach(link => {
    link.addEventListener("click", closeMenu);
  });

  /* Dropdown navigation */

  const groups = $$(".nav-group");

  groups.forEach(group => {
    group.addEventListener("toggle", () => {
      if (group.open) {
        groups.forEach(other => {
          if (other !== group) other.open = false;
        });
      }
    });

    group.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        group.open = false;
      });
    });
  });

  document.addEventListener("click", event => {
    groups.forEach(group => {
      if (!group.contains(event.target)) {
        group.open = false;
      }
    });
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      const openGroup = groups.find(group => group.open);
      groups.forEach(group => group.open = false);

      if (openGroup) {
        openGroup.querySelector("summary").focus();
      } else {
        closeMenu();
        toggle?.focus();
      }
    }
  });

  /* Original logo loads automatically when uploaded */

  $$("[data-logo]").forEach(slot => {
    const image = new Image();

    image.alt = "Cryslin Shepard monogram";

    image.onload = () => {
      slot.replaceChildren(image);
    };

    image.src = "assets/cryslin-logo.webp";
  });

  /* Official external links */

  function validLink(value, key) {
    if (typeof value !== "string" || !value) return false;

    try {
      const url = new URL(value);

      if (key === "email") {
        return url.protocol === "mailto:" &&
          !url.search && !url.hash;
      }

      return url.protocol === "https:";

    } catch {
      return false;
    }
  }

  $$("[data-link]").forEach(element => {
    const key = element.dataset.link;
    const value = links[key];

    if (validLink(value, key)) {
      const anchor = document.createElement("a");

      anchor.href = value;
      anchor.className = element.className;
      anchor.textContent = element.textContent;

      if (key !== "email") {
        anchor.target = "_blank";
        anchor.rel = "noopener noreferrer";
      }

      element.replaceWith(anchor);

    } else {
      element.classList.add("link-pending");

      const note = document.createElement("small");
      note.textContent = "Link awaiting confirmation";

      element.append(note);
    }
  });

  /* Official cover artwork */

  $$("[data-cover]").forEach(container => {
    const image = new Image();

    image.alt = container.closest("article")
      ?.querySelector("h3")?.textContent || "Audiobook cover";

    image.onload = () => {
      container.replaceChildren(image);
      container.classList.add("has-cover");
    };

    image.src = container.dataset.cover;
  });

  /* Manual accessible carousels */

  $$("[data-carousel]").forEach(track => {
    const slides = [...track.children];

    if (slides.length < 2) return;

    let index = 0;

    track.classList.add("carousel-ready");

    const controls = document.createElement("div");
    controls.className = "carousel-controls";

    const previous = document.createElement("button");
    previous.type = "button";
    previous.textContent = "‹";
    previous.setAttribute("aria-label",
      `Previous ${track.dataset.carousel}`);

    const next = document.createElement("button");
    next.type = "button";
    next.textContent = "›";
    next.setAttribute("aria-label",
      `Next ${track.dataset.carousel}`);

    const count = document.createElement("span");
    count.setAttribute("aria-live", "polite");

    controls.append(previous, count, next);
    track.after(controls);

    function render() {
      slides.forEach((slide, i) => {
        slide.hidden = i !== index;
      });

      count.textContent =
        `${String(index + 1).padStart(2, "0")} / ` +
        `${String(slides.length).padStart(2, "0")}`;
    }

    previous.addEventListener("click", () => {
      index = (index - 1 + slides.length) % slides.length;
      render();
    });

    next.addEventListener("click", () => {
      index = (index + 1) % slides.length;
      render();
    });

    render();
  });

  /* Decorative sound waves */

  $$(".sound-wave").forEach(wave => {
    for (let i = 0; i < 36; i++) {
      const bar = document.createElement("span");
      bar.style.height =
        `${12 + Math.abs(Math.sin(i * 1.7)) * 45}px`;
      wave.append(bar);
    }
  });

  /* Audio recordings */

  $$("[data-audio]").forEach(async slot => {
    try {
      const response = await fetch(slot.dataset.audio, {
        method: "HEAD"
      });

      if (!response.ok ||
        !response.headers.get("content-type")
          ?.startsWith("audio/")) return;

      const audio = document.createElement("audio");

      audio.controls = true;
      audio.preload = "none";
      audio.src = slot.dataset.audio;

      const label = document.createElement("label");
      label.className = "audio-speed";
      label.textContent = "Playback Speed";

      const select = document.createElement("select");

      [0.75, 1, 1.25, 1.5, 2].forEach(rate => {
        const option = document.createElement("option");
        option.value = String(rate);
        option.textContent = `${rate}×`;
        option.selected = rate === 1;
        select.append(option);
      });

      select.addEventListener("change", () => {
        audio.playbackRate = Number(select.value);
      });

      audio.addEventListener("play", () => {
        $$("audio").forEach(other => {
          if (other !== audio) other.pause();
        });
      });

      label.append(select);
      slot.replaceChildren(audio, label);

    } catch {
      /* Keep the unavailable recording notice. */
    }
  });

  /* Project inquiry draft */

  const form = $("#project-form");
  const draft = $("#draft");
  const status = $("#form-status");

  form?.addEventListener("submit", event => {
    event.preventDefault();

    const data = new FormData(form);
    const get = key => String(data.get(key) || "").trim();

    draft.value = [
      "Hello Cryslin,",
      "",
      "I would like to discuss an audiobook project.",
      "",
      `Name: ${get("name")}`,
      `Email: ${get("email")}`,
      `Book title: ${get("book")}`,
      `Genre: ${get("genre") || "Not specified"}`,
      `Word count: ${get("words") || "Not specified"}`,
      `Timeline: ${get("timeline") || "Not specified"}`,
      "",
      get("message"),
      "",
      "Thank you!"
    ].join("\n");

    $("#draft-area").hidden = false;

    const emailButton = $("#email-inquiry");

    if (validLink(links.email, "email")) {
      emailButton.href = links.email +
        "?subject=" +
        encodeURIComponent("Audiobook Project Inquiry") +
        "&body=" + encodeURIComponent(draft.value);

      emailButton.hidden = false;
    }

    status.textContent =
      "Your inquiry draft is ready. Nothing has been sent.";
  });

  $("#copy-inquiry")?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(draft.value);
      status.textContent = "Inquiry copied.";
    } catch {
      draft.focus();
      draft.select();
      status.textContent = "Select and copy your inquiry.";
    }
  });

  /* Back to top */

  const back = $(".back-top");

  function updateScroll() {
    if (back) back.hidden = window.scrollY < 500;
  }

  window.addEventListener("scroll", updateScroll, {
    passive: true
  });

  updateScroll();

  $("#year").textContent = new Date().getFullYear();

})();
