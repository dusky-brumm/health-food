(() => {
  "use strict";

  if (!("IntersectionObserver" in window) ||
      !Element.prototype.animate ||
      !CSS.supports("clip-path", "inset(0)")) return;

  const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const records = new Map();
  const transient = new Map();
  const ease = "cubic-bezier(.22, 1, .36, 1)";
  let observer;

  const effect = (element, frames, duration, delay = 0, name = "reveal", easing = ease) => ({
    element, frames, duration, delay, name, easing,
  });

  function register(target, effects) {
    records.set(target, { target, effects, animations: [], entered: false });
  }

  // Tapered circular ribbon geometry from Kedhareswer Naidu's carousel (MIT).
  function ribbonPath(start, end) {
    const outer = [], inner = [];
    for (let step = 0; step <= 48; step++) {
      const progress = step / 48;
      const angle = (start + (end - start) * progress) * Math.PI / 180;
      const taper = 59 * Math.pow(Math.sin(Math.PI * progress), .45);
      const point = radius => [
        (299 + Math.cos(angle) * radius).toFixed(1),
        (-450 + Math.sin(angle) * radius).toFixed(1),
      ].join(" ");
      outer.push(point(650 + taper));
      inner.push(point(650 - taper));
    }
    return "M" + outer.join("L") + "L" + inner.reverse().join("L") + "Z";
  }

  function headingAccent(heading, index) {
    const namespace = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(namespace, "svg");
    const path = document.createElementNS(namespace, "path");
    const rests = [[44, 112], [50, 124], [40, 106]];
    const finalPath = ribbonPath(...rests[index % rests.length]);
    svg.classList.add("hf-heading-band");
    svg.setAttribute("viewBox", "-160 -60 1040 360");
    svg.setAttribute("width", "1040");
    svg.setAttribute("height", "360");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    path.setAttribute("d", finalPath);
    svg.append(path);
    heading.append(svg);

    const morph = CSS.supports("d", 'path("M0 0L1 1Z")');
    const shape = data => morph ? { d: `path("${data}")` } : {};
    return effect(path, [
      { ...shape(ribbonPath(70, 84)), opacity: 0, easing: "cubic-bezier(.45, 0, .55, 1)" },
      { ...shape(ribbonPath(38, 146)), opacity: .24, offset: .42, easing: ease },
      { ...shape(finalPath), opacity: .24 },
    ], 1450, 0, "ribbon", "linear");
  }

  document.querySelectorAll("main h1, main h2, .hf-menu-heading h3").forEach((heading, index) => {
    if (heading.closest(".dish-orbit-host, .hf-detail-price")) return;
    heading.classList.add("hf-motion-title");
    const lines = [...heading.children].filter(line => line.matches("span, strong, em"));
    if (!lines.length) {
      const copy = document.createElement("span");
      copy.classList.add("hf-title-copy");
      copy.append(...heading.childNodes);
      heading.append(copy);
      lines.push(copy);
    }
    const effects = lines.map((line, index) => effect(line, [
      {
        opacity: 0,
        clipPath: index % 2 ? "inset(0 100% 0 0)" : "inset(0 0 0 100%)",
        transform: "translateY(8px)",
      },
      { opacity: 1, clipPath: "inset(0 0 0 0)", transform: "translateY(0)" },
    ], index % 2 ? 900 : 780, index * 100, "title-wipe"));
    if (!heading.closest(".hf-hero, .hf-trial, .hf-detail-hero, .hf-offer, .hf-menu-heading")) {
      effects.push(headingAccent(heading, index));
    }
    if (!heading.closest("#reviews")) register(heading, effects);
  });

  document.querySelectorAll(
    ".hf-hero-copy > p, .hf-heading > p, .hf-trial p, " +
    ".hf-about p, .hf-kitchen-grid > div > p, .hf-seo p, .hf-contact-grid > div > p, " +
    ".hf-detail-summary > p, .hf-detail-content > .container > div > p, .hf-footer-top > *"
  ).forEach(copy => {
    if (copy.closest("#reviews")) return;
    register(copy, [effect(copy, [
      { opacity: 0, transform: "translateY(6px)" },
      { opacity: 1, transform: "translateY(0)" },
    ], 420, 0, "copy")]);
  });

  function start(record) {
    if (record.entered) return;
    record.target.classList.remove("hf-motion-pending");
    try {
      for (const item of record.effects) {
        const animation = item.element.animate(item.frames, {
          duration: item.duration,
          delay: item.delay,
          easing: item.easing,
          fill: "both",
        });
        animation.id = "hf-" + item.name;
        record.animations.push(animation);
      }
    } catch {
      record.animations.forEach(animation => animation.cancel());
      record.animations = [];
    }
    record.entered = true;
    observer?.unobserve(record.target);
  }

  function stop() {
    observer?.disconnect();
    transient.forEach(animation => animation.cancel());
    transient.clear();
    for (const record of records.values()) {
      record.target.classList.remove("hf-motion-pending");
      record.animations.forEach(animation => animation.cancel());
      record.animations = [];
      record.entered = false;
    }
  }

  function syncPreference() {
    stop();
    if (preference.matches) return;
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const record = records.get(entry.target);
        if (entry.isIntersecting) {
          start(record);
          if (record.target.contains(document.activeElement)) {
            record.animations.forEach(animation => animation.finish());
          }
        }
      }
    }, { rootMargin: "-88px 0px -4%", threshold: .12 });
    for (const record of records.values()) {
      record.target.classList.add("hf-motion-pending");
      observer.observe(record.target);
    }
  }

  document.addEventListener("focusin", event => {
    if (preference.matches) return;
    let target = event.target;
    while (target instanceof Element) {
      const record = records.get(target);
      if (record) {
        start(record);
        record.animations.forEach(animation => animation.finish());
      }
      target = target.parentElement;
    }
  });

  function animateChange(element, index = 0) {
    transient.get(element)?.cancel();
    const animation = element.animate([
      { opacity: .65 },
      { opacity: 1 },
    ], { duration: 220, delay: index * 30, easing: ease });
    animation.id = "hf-value-change";
    transient.set(element, animation);
    const clear = () => {
      if (transient.get(element) === animation) transient.delete(element);
    };
    animation.finished.then(clear, clear);
  }

  document.addEventListener("click", event => {
    if (preference.matches || !(event.target instanceof Element)) return;
    if (event.target.closest("[data-duration]")) {
      document.querySelectorAll("[data-plan-total], #plan-price, #plan-total").forEach((element, index) => {
        animateChange(element, index);
      });
    }
    if (event.target.closest("[data-day]")) {
      document.querySelectorAll("#day-menu .meal-card").forEach(animateChange);
    }
  });

  document.addEventListener("toggle", event => {
    if (preference.matches || !event.target.matches?.("#weekly-menu[open]")) return;
    document.querySelectorAll("#day-menu .meal-card").forEach(animateChange);
  }, true);

  preference.addEventListener("change", syncPreference);
  syncPreference();
})();
