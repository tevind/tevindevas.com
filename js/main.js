(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ---------- Email: assembled at runtime so the address isn't in the page source ----------
  $$("[data-m]").forEach((a) => {
    const [d, u] = a.dataset.m.split("|").map((s) => [...s].reverse().join(""));
    const addr = u + "@" + d;
    a.href = "mailto:" + addr;
    if (a.hasAttribute("data-m-show")) a.textContent = addr;
  });

  // ---------- Analytics: count email and LinkedIn clicks as "contact_click" (live site only) ----------
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("a[href]");
    if (!a || typeof window.gtag !== "function" || !location.hostname.endsWith("tevindevas.com")) return;
    const method = a.protocol === "mailto:" ? "email" : /(^|\.)linkedin\.com$/.test(a.hostname) ? "linkedin" : "";
    if (method) window.gtag("event", "contact_click", { contact_method: method });
  });

  // ---------- Image fade-in (images inside .media) ----------
  document.documentElement.classList.add("fade");
  const markLoaded = (img) => img.classList.add("is-loaded");
  document.addEventListener("load", (e) => { if (e.target.tagName === "IMG") markLoaded(e.target); }, true);
  const sweepLoaded = () => $$(".media img").forEach((img) => { if (img.complete && img.naturalWidth) markLoaded(img); });
  // Safety net: never leave an image hidden if a load event was missed.
  setTimeout(() => $$(".media img").forEach(markLoaded), 2500);

  // ---------- Nav: mark current page + mobile toggle ----------
  const page = document.body.dataset.page;
  $$("[data-nav]").forEach((a) => {
    if (a.dataset.nav === page) a.setAttribute("aria-current", "page");
  });

  const toggle = $(".nav__toggle");
  const links = $("#nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      links.classList.toggle("is-open", !open);
    });
    $$("a", links).forEach((a) => a.addEventListener("click", () => {
      toggle.setAttribute("aria-expanded", "false");
      links.classList.remove("is-open");
    }));
  }

  sweepLoaded();

  // Everything below needs the data file (projects + hobbies pages)
  if (typeof PROJECTS === "undefined") return;

  const TYPE_LABEL = { A: "Academic", E: "Team & research", P: "Personal" };
  const src = (p) => (/^https?:|^\//.test(p) ? p : IMG + p);
  const metaLine = (p) => [TYPE_LABEL[p.type], p.year].filter(Boolean).join(" · ");
  // Projects without photos get a quiet blueprint-style tile instead of an empty box
  const PLACEHOLDER = `<div class="card__placeholder" aria-hidden="true">
      <svg viewBox="0 0 120 40" width="96" height="32" fill="none" stroke="currentColor" stroke-width="1.5">
        <circle cx="16" cy="20" r="10"/><circle cx="60" cy="20" r="10"/><circle cx="104" cy="20" r="10"/>
        <path d="M26 17h24M26 23h24M70 17h24M70 23h24"/>
      </svg>
      <span>No photos yet</span>
    </div>`;

  // ---------- Featured projects ----------
  const featured = $("#featured");
  if (featured) {
    featured.innerHTML = PROJECTS.filter((p) => p.featured).map((p) => `
      <button class="feature surface" id="${p.id}" data-open="${p.id}">
        <div class="feature__media media">
          ${p.images[0] ? `<img loading="lazy" src="${src(p.images[0])}" alt="${esc(p.title)}">` : PLACEHOLDER}
        </div>
        <div class="feature__body">
          <h3>${esc(p.title)}</h3>
          <p class="meta">${esc(metaLine(p))}</p>
          <p>${esc(p.summary)}</p>
        </div>
      </button>`).join("");
  }

  // ---------- Project grid + filters ----------
  const grid = $("#project-grid");
  if (grid) {
    const rest = PROJECTS.filter((p) => !p.featured);
    grid.innerHTML = rest.map((p) => `
      <button class="card surface" id="${p.id}" data-type="${p.type}" data-open="${p.id}">
        <div class="card__media media">
          ${p.images[0] ? `<img loading="lazy" src="${src(p.images[0])}" alt="">` : PLACEHOLDER}
        </div>
        <div class="card__body">
          <h3>${esc(p.title)}</h3>
          <p class="meta">${esc(metaLine(p))}${p.wip ? ' · <span class="wip">In progress</span>' : ""}</p>
        </div>
      </button>`).join("");

    // Segmented control: a pill slides under the active filter
    const chips = $$(".chip");
    const thumb = $(".seg__thumb");
    const moveThumb = (instant) => {
      const c = $(".chip.is-active");
      if (!thumb || !c) return;
      if (instant) thumb.style.transition = "none";
      thumb.style.width = c.offsetWidth + "px";
      thumb.style.transform = `translateX(${c.offsetLeft}px)`;
      if (instant) { thumb.offsetWidth; thumb.style.transition = ""; }
    };
    chips.forEach((c) => {
      const f = c.dataset.filter;
      $(".count", c).textContent = f === "all" ? rest.length : rest.filter((p) => p.type === f).length;
      c.addEventListener("click", () => {
        chips.forEach((x) => {
          x.classList.toggle("is-active", x === c);
          x.setAttribute("aria-pressed", String(x === c));
        });
        moveThumb();
        c.scrollIntoView({ block: "nearest", inline: "nearest" });
        $$(".card", grid).forEach((card) => {
          card.hidden = !(f === "all" || card.dataset.type === f);
        });
      });
    });
    moveThumb(true);
    document.fonts?.ready.then(() => moveThumb(true));
    window.addEventListener("resize", () => moveThumb(true));
  }

  // ---------- Project modal ----------
  const modal = $("#project-modal");
  const openProject = (id) => {
    const p = PROJECTS.find((x) => x.id === id);
    if (!p || !modal) return;
    $("#modal-title").textContent = p.title;
    $("#modal-meta").innerHTML = `${esc(metaLine(p))}${p.wip ? " · In progress" : ""}${p.tools ? " · " + p.tools.map(esc).join(" · ") : ""}`;
    const stats = $("#modal-stats");
    if (stats) stats.innerHTML = (p.stats || []).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("");
    $("#modal-points").innerHTML = [p.summary, ...p.points].map((t) => `<li>${esc(t)}</li>`).join("");
    const media = $("#modal-media");
    media.innerHTML = p.images
      .map((im) => `<button class="thumb" data-full="${src(im)}"><img loading="lazy" src="${src(im)}" alt=""></button>`)
      .join("");
    media.hidden = !p.images.length;
    modal.showModal();
    history.replaceState(null, "", "#" + p.id);
  };
  if (modal) {
    document.addEventListener("click", (e) => {
      const t = e.target.closest("[data-open]");
      if (t) openProject(t.dataset.open);
    });
    modal.addEventListener("close", () => history.replaceState(null, "", location.pathname));

    // Deep links like /projects/#p-haptic open that project directly
    if (location.hash.startsWith("#p-")) {
      const id = location.hash.slice(1);
      document.getElementById(id)?.scrollIntoView({ block: "center" });
      openProject(id);
    }
  }

  // ---------- Gallery: row-first masonry ----------
  // Each image goes into the currently shortest column, so GALLERY order reads left-to-right.
  const gallery = $("#gallery");
  if (gallery && typeof GALLERY !== "undefined") {
    const colsFor = () => (window.innerWidth >= 900 ? 3 : 2);
    let current = 0;
    const render = () => {
      const n = colsFor();
      if (n === current) return;
      current = n;
      const cols = Array.from({ length: n }, () => ({ h: 0, html: [] }));
      GALLERY.forEach((it) => {
        const col = cols.reduce((a, b) => (b.h < a.h ? b : a));
        col.h += 1 / (it.r || 1.4);
        const alt = it.alt || it.caption || "";
        const hover = it.caption || it.alt || "";
        // Optional pre-sized versions (name-640.webp etc.) so the browser doesn't shrink the full file
        const sized = (w) => src(it.src).replace(/\.webp$/, `-${w}.webp`);
        const srcset = it.sizes ? ` srcset="${it.sizes.map((w) => `${sized(w)} ${w}w`).join(", ")}" sizes="(min-width: 900px) 360px, 50vw"` : "";
        col.html.push(`
          <figure class="photo">
            <button class="photo__btn media${it.paper ? " is-paper" : ""}" data-full="${src(it.src)}" data-caption="${esc(it.caption || "")}"${it.paper ? " data-paper" : ""}
                    style="aspect-ratio:${it.r || "auto"}">
              <img loading="lazy" src="${it.sizes ? sized(it.sizes[1] || it.sizes[0]) : src(it.src)}"${srcset} alt="${esc(alt)}">
              ${hover ? `<span class="photo__cap" aria-hidden="true">${esc(hover)}</span>` : ""}
            </button>
            ${it.caption ? `<figcaption>${esc(it.caption)}</figcaption>` : ""}
          </figure>`);
      });
      gallery.innerHTML = cols.map((c) => `<div class="gallery__col">${c.html.join("")}</div>`).join("");
      sweepLoaded();
    };
    render();
    window.addEventListener("resize", render);
  }

  // ---------- Lightbox ----------
  const lightbox = $("#lightbox");
  if (lightbox) {
    const lbImg = $("#lightbox-img");
    const lbCap = $("#lightbox-cap");
    document.addEventListener("click", (e) => {
      const t = e.target.closest("[data-full]");
      if (!t) return;
      lbImg.src = t.dataset.full;
      lbImg.alt = $("img", t)?.alt || "";
      lbImg.classList.toggle("is-paper", t.hasAttribute("data-paper"));
      if (lbCap) lbCap.textContent = t.dataset.caption || "";
      lightbox.showModal();
    });
  }

  // Close dialogs on backdrop click or close button
  [modal, lightbox].filter(Boolean).forEach((d) => {
    d.addEventListener("click", (e) => {
      if (e.target === d || e.target.closest(".modal__close")) d.close();
    });
  });

  // Hide gallery/thumb images that fail to load
  document.addEventListener("error", (e) => {
    if (e.target.tagName === "IMG") e.target.closest(".photo, .thumb")?.remove();
  }, true);

  sweepLoaded();
})();
