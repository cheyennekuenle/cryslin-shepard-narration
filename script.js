
(() => {
  "use strict";

  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];

  const links = window.CRYSLIN_LINKS || {};

  document.documentElement.classList.add("enhanced");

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
    link.addEventListener("click", () => {
      if (navigation.classList.contains("open")) {
        const destination = $(link.hash);
        if (destination) {
          destination.setAttribute("tabindex", "-1");
          destination.focus({ preventScroll: true });
        }
      }
      closeMenu();
    });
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
      } else if (navigation?.classList.contains("open")) {
        closeMenu();
        toggle?.focus();
      }
    }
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

  $$("[data-cover] img").forEach(image => {
    function updateCover() {
      image.hidden = !image.naturalWidth;
      image.parentElement.classList.toggle("has-cover", !image.hidden);
    }

    image.addEventListener("load", updateCover);
    image.addEventListener("error", updateCover);
    if (image.complete) updateCover();
  });

  /* Manual accessible carousels */

  $$("[data-carousel]").forEach(track => {
    const slides = [...track.children];

    if (slides.length < 2) return;

    let index = 0;
    const kind = track.dataset.carousel;

    track.classList.add("carousel-ready");

    const controls = document.createElement("div");
    controls.className = "carousel-controls";

    const previous = document.createElement("button");
    previous.className = "carousel-arrow";
    previous.type = "button";
    previous.textContent = "‹";
    previous.setAttribute("aria-label",
      `Previous ${track.dataset.carousel}`);

    const next = document.createElement("button");
    next.className = "carousel-arrow";
    next.type = "button";
    next.textContent = "›";
    next.setAttribute("aria-label",
      `Next ${track.dataset.carousel}`);

    const count = document.createElement("span");
    count.setAttribute("aria-live", "polite");
    count.setAttribute("aria-atomic", "true");

    const thumbnails = [];
    if (kind === "audiobook") {
      const gallery = document.createElement("div");
      gallery.className = "project-thumbnails";
      gallery.setAttribute("role", "group");
      gallery.setAttribute("aria-label", "Audiobooks");

      slides.forEach((slide, slideIndex) => {
        const title = slide.querySelector("h3").textContent;
        const cover = slide.querySelector("[data-cover]").dataset.cover;
        const button = document.createElement("button");
        const thumb = new Image(160, 160);
        thumb.alt = "";
        thumb.loading = "lazy";
        thumb.decoding = "async";
        thumb.src = cover.replace("assets/books/", "assets/books/display/").replace(".webp", "-160.webp");
        button.type = "button";
        button.setAttribute("aria-label", title);
        button.append(thumb);
        button.addEventListener("click", () => show(slideIndex));
        gallery.append(button);
        thumbnails.push(button);
      });
      controls.append(gallery);
    }

    controls.append(previous, count, next);
    track.after(controls);

    function show(slideIndex) {
      index = (slideIndex + slides.length) % slides.length;
      slides.forEach((slide, position) => {
        if (kind === "testimonial") {
          slide.inert = position !== index;
        } else {
          slide.hidden = position !== index;
        }
        thumbnails[position]?.setAttribute("aria-current", String(position === index));
      });

      const positionLabel =
        `${String(index + 1).padStart(2, "0")} / ` +
        `${String(slides.length).padStart(2, "0")}`;
      const heading = slides[index].querySelector("h3, figcaption strong");
      const name = document.createElement("span");
      name.className = "screen-reader-text";
      name.textContent = `: ${heading.textContent}`;
      count.replaceChildren(positionLabel, name);
    }

    previous.addEventListener("click", () => show(index - 1));
    next.addEventListener("click", () => show(index + 1));
    show(0);
  });

  /* Audio recordings */

  const envelopes = {
    "emotional-dialogue.mp3": [68,53,44,41,45,60,48,58,35,35,39,45,32,46,55,48,57,61,91,39,83,81,74,56,50,54,49,60,45,67,63,60,69,64,60,76,63,53,61,58,70,51,67,52,60,74,60,57,55,62,57,32,36,54,55,50,32,38],
    "narrative.mp3": [65,80,37,36,69,56,57,52,50,11,52,85,70,49,21,66,64,55,58,11,62,62,57,31,46,91,63,60,59,56,12,67,70,58,26,16,88,85,61,48,61,49,78,64,63,66,68,77,65,57,40,89,72,54,12,70,73,55],
    "character-dialogue.mp3": [89,91,62,67,78,82,41,45,33,44,43,39,80,73,60,32,42,32,39,33,46,34,42,40,30,37,39,80,58,26,41,41,40,41,20,70,35,37,32,34,32,35,42,27,35,58,62,50,42,34,43,27,66,44,73,28,52,71]
  };

  const metadataObserver = "IntersectionObserver" in window && !navigator.connection?.saveData
    ? new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        entry.target.querySelector("audio").preload = "metadata";
      });
    }, { rootMargin: "180px" })
    : null;

  const recordings = $$(".audio-slot audio");

  function formatTime(seconds) {
    const whole = Math.floor(seconds);
    return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
  }

  recordings.forEach(audio => {
    const slot = audio.parentElement;
    const card = slot.closest(".audio-card");
    const title = audio.getAttribute("aria-label");
    const notice = slot.querySelector(".sample-status");
    const player = document.createElement("div");
    player.className = "player";

    const play = document.createElement("button");
    play.type = "button";
    play.className = "player-play";

    const timeline = document.createElement("div");
    timeline.className = "player-timeline";

    const wave = document.createElement("div");
    wave.className = "sound-wave";
    wave.setAttribute("aria-hidden", "true");
    const recording = audio.getAttribute("src").split("/").pop();
    (envelopes[recording] || Array(58).fill(20)).forEach(height => {
      const bar = document.createElement("span");
      bar.style.setProperty("--height", `${height}%`);
      wave.append(bar);
    });
    const progress = wave.cloneNode(true);
    progress.classList.add("is-progress");

    const seek = document.createElement("input");
    seek.className = "audio-seek";
    seek.type = "range";
    seek.min = "0";
    seek.step = "1";
    seek.value = "0";
    seek.disabled = true;
    seek.setAttribute("aria-label", `Seek in ${title}`);
    timeline.append(wave, progress, seek);

    const meta = document.createElement("div");
    meta.className = "player-meta";
    const time = document.createElement("span");
    time.className = "audio-time";

    const options = document.createElement("details");
    options.className = "audio-options";
    const summary = document.createElement("summary");
    summary.textContent = "Audio controls";
    options.append(summary, audio);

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
    label.append(select);
    meta.append(time, label);
    player.append(play, timeline, meta);
    slot.prepend(player, options);

    function updatePlayback() {
      const playing = !audio.paused && !audio.ended;
      play.setAttribute("aria-label", `${playing ? "Pause" : "Play"} ${title}`);
      play.toggleAttribute("data-playing", playing);
      card.classList.toggle("is-playing", playing);
    }

    function updateTime() {
      const duration = audio.duration;
      const ready = Number.isFinite(duration) && duration > 0;
      const ranges = audio.seekable;
      const current = audio.currentTime;
      time.textContent = `${formatTime(current)} / ${ready ? formatTime(duration) : "–:––"}`;
      timeline.style.setProperty("--played", `${ready ? current / duration * 100 : 0}%`);
      seek.disabled = !ready || !ranges.length || ranges.end(ranges.length - 1) <= 0;
      if (ready) {
        seek.max = String(Math.ceil(duration));
        seek.value = String(Math.floor(current));
        seek.setAttribute("aria-valuetext", time.textContent);
      }
    }

    function unavailable() {
      player.hidden = true;
      options.hidden = true;
      notice.hidden = false;
    }

    play.addEventListener("click", async () => {
      if (!audio.paused) {
        audio.pause();
        return;
      }
      try {
        await audio.play();
      } catch (error) {
        if (audio.error) unavailable();
        else if (error.name !== "AbortError") options.open = true;
      }
    });
    seek.addEventListener("input", () => {
      audio.currentTime = Math.min(Number(seek.value), audio.duration);
      updateTime();
    });
    select.addEventListener("change", () => {
      audio.playbackRate = Number(select.value);
    });
    audio.addEventListener("ratechange", () => {
      const speed = [...select.options].find(option => Number(option.value) === audio.playbackRate);
      if (speed) select.value = speed.value;
    });
    audio.addEventListener("play", () => {
      recordings.forEach(other => {
        if (other !== audio && !other.paused) other.pause();
      });
      updatePlayback();
    });
    ["pause", "ended"].forEach(event => audio.addEventListener(event, updatePlayback));
    ["loadedmetadata", "durationchange", "progress", "canplay", "timeupdate"].forEach(event => {
      audio.addEventListener(event, updateTime);
    });
    audio.addEventListener("error", unavailable);
    if (audio.error) unavailable();
    updatePlayback();
    updateTime();
    metadataObserver?.observe(slot);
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
