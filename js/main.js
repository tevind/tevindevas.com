(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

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
  }

  // Everything below needs the data file (projects + hobbies pages)
  if (typeof PROJECTS === "undefined") return;

  const TYPE_LABEL = { A: "Academic", E: "Team & research", P: "Personal" };
  const src = (p) => (/^https?:|^\//.test(p) ? p : IMG + p);

  // ---------- Featured projects ----------
  const featured = $("#featured");
  if (featured) {
    PROJECTS.filter((p) => p.featured).forEach((p) => {
      const el = document.createElement("article");
      el.className = "feature";
      el.id = p.id;
      el.innerHTML = `
        <button class="feature__media" data-open="${p.id}" aria-label="Open ${esc(p.title)}">
          ${p.images[0] ? `<img loading="lazy" src="${src(p.images[0])}" alt="${esc(p.title)}">` : ""}
        </button>
        <div class="feature__body">
          <p class="meta">${TYPE_LABEL[p.type]}</p>
          <h3>${esc(p.title)}</h3>
          <p>${esc(p.summary)}</p>
          ${p.stats ? `<dl class="stats">${p.stats.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>` : ""}
          <button class="link-arrow" data-open="${p.id}">Read more</button>
        </div>`;
      featured.appendChild(el);
    });
  }

  // ---------- Project grid + filters ----------
  const grid = $("#project-grid");
  if (grid) {
    const rest = PROJECTS.filter((p) => !p.featured);
    rest.forEach((p) => {
      const el = document.createElement("button");
      el.className = "card";
      el.id = p.id;
      el.dataset.type = p.type;
      el.dataset.open = p.id;
      el.innerHTML = `
        <div class="card__media">
          ${p.images[0] ? `<img loading="lazy" src="${src(p.images[0])}" alt="">` : `<div class="card__placeholder" aria-hidden="true"><span>NO IMAGE</span></div>`}
        </div>
        <div class="card__body">
          <p class="meta">${TYPE_LABEL[p.type]}${p.wip ? ' · <span class="wip">In progress</span>' : ""}</p>
          <h3>${esc(p.title)}</h3>
          <p>${esc(p.summary)}</p>
        </div>`;
      grid.appendChild(el);
    });

    const chips = $$(".chip");
    chips.forEach((c) => {
      const f = c.dataset.filter;
      $(".count", c).textContent = f === "all" ? rest.length : rest.filter((p) => p.type === f).length;
      c.addEventListener("click", () => {
        chips.forEach((x) => x.classList.toggle("is-active", x === c));
        $$(".card", grid).forEach((card) => {
          card.hidden = !(f === "all" || card.dataset.type === f);
        });
      });
    });
  }

  // ---------- Project modal ----------
  const modal = $("#project-modal");
  const openProject = (id) => {
    const p = PROJECTS.find((x) => x.id === id);
    if (!p || !modal) return;
    $("#modal-title").textContent = p.title;
    $("#modal-meta").innerHTML = `${TYPE_LABEL[p.type]}${p.wip ? " · In progress" : ""}${p.tools ? " · " + p.tools.map(esc).join(" · ") : ""}`;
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

  // ---------- Gallery ----------
  const gallery = $("#gallery");
  if (gallery && typeof GALLERY !== "undefined") {
    gallery.innerHTML = GALLERY.map((it) => {
      const alt = it.alt || it.caption || "";
      return `
        <figure class="photo">
          <button class="photo__btn" data-full="${src(it.src)}" data-caption="${esc(it.caption || "")}">
            <img loading="lazy" src="${src(it.src)}" alt="${esc(alt)}">
          </button>
          ${it.caption ? `<figcaption>${esc(it.caption)}</figcaption>` : ""}
        </figure>`;
    }).join("");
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
  document.addEventListener(
    "error",
    (e) => {
      if (e.target.tagName === "IMG") e.target.closest(".photo, .thumb")?.remove();
    },
    true
  );
})();
