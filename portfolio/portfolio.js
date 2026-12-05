(() => {
  // Reveal blocks as they enter the viewport.
  const revealed = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      }
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    revealed.forEach((el) => io.observe(el));
  } else {
    revealed.forEach((el) => el.classList.add("is-visible"));
  }

  // Highlight the section in view.
  const navLinks = [...document.querySelectorAll(".dock nav a")];
  const sections = navLinks.map((a) => document.querySelector(a.getAttribute("href")));
  const markActive = () => {
    const line = window.innerHeight * 0.35;
    let current = null;
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= line) current = i;
    });
    navLinks.forEach((a, i) => a.classList.toggle("is-active", i === current));
  };
  markActive();
  window.addEventListener("scroll", markActive, { passive: true });

  // Videos play only while on screen, so off-screen ones don't use the CPU or keep downloading.
  // The Sketch video keeps the autoplay attribute: Safari on the Mac didn't start it from play() alone.
  const videos = document.querySelectorAll("video[data-autoplay]");
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    videos.forEach((video) => { video.autoplay = false; video.pause(); });
  } else if ("IntersectionObserver" in window) {
    const player = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) target.play().catch((error) => console.warn("Video didn't start:", error));
        else target.pause();
      }
    }, { threshold: 0.25 });
    videos.forEach((video) => player.observe(video));
  }

  // Lightbox: every link with data-group opens here, browsing within its group.
  const dialog = document.querySelector(".lightbox");
  if (!dialog || typeof dialog.showModal !== "function") return;
  const image = dialog.querySelector("img");
  const caption = dialog.querySelector(".lb-caption");
  const counter = dialog.querySelector(".lb-count");
  const prev = dialog.querySelector(".lb-prev");
  const next = dialog.querySelector(".lb-next");
  const links = [...document.querySelectorAll("a[data-group]")];
  let group = [];
  let index = 0;

  const show = (i) => {
    index = (i + group.length) % group.length;
    const link = group[index];
    const thumb = link.querySelector("img");
    image.classList.toggle("is-icon", link.matches(".icon, .spot"));
    image.src = link.href;
    image.alt = thumb.alt;
    caption.textContent = link.dataset.caption;
    counter.textContent = group.length > 1 ? `${index + 1} / ${group.length}` : "";
    prev.hidden = next.hidden = group.length < 2;
  };

  links.forEach((link) => {
    link.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      group = links.filter((other) => other.dataset.group === link.dataset.group);
      show(group.indexOf(link));
      dialog.showModal();
      document.documentElement.style.overflow = "hidden";
    });
  });

  prev.addEventListener("click", () => show(index - 1));
  next.addEventListener("click", () => show(index + 1));
  dialog.querySelector(".lb-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog || event.target.tagName === "FIGURE") dialog.close();
  });
  dialog.addEventListener("close", () => {
    document.documentElement.style.overflow = "";
    image.removeAttribute("src");
  });
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") show(index - 1);
    if (event.key === "ArrowRight") show(index + 1);
  });

  let touchX = null;
  dialog.addEventListener("touchstart", (event) => { touchX = event.touches[0].clientX; }, { passive: true });
  dialog.addEventListener("touchend", (event) => {
    if (touchX === null || group.length < 2) return;
    const dx = event.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
    touchX = null;
  });
})();
