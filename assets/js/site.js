// Mc'Kerllon — comportamento compartilhado entre as páginas.
document.documentElement.classList.add("js");

(() => {
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".menu-toggle");

  // Cabeçalho ganha fundo ao rolar
  const onScroll = () => header?.classList.toggle("is-scrolled", window.scrollY > 24);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Menu mobile
  const setMenu = (open) => {
    document.body.classList.toggle("menu-open", open);
    toggle?.setAttribute("aria-expanded", String(open));
    toggle?.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
  };
  toggle?.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
  document.querySelectorAll(".nav a").forEach((a) => a.addEventListener("click", () => setMenu(false)));

  // Revelar ao rolar
  const items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    items.forEach((el, i) => {
      el.style.transitionDelay = `${(i % 3) * 70}ms`;
      io.observe(el);
    });
  } else {
    items.forEach((el) => el.classList.add("is-in"));
  }

  // Lightbox da galeria
  const dialog = document.querySelector(".lightbox");
  if (dialog && typeof dialog.showModal === "function") {
    const img = dialog.querySelector("img");
    const caption = dialog.querySelector(".lightbox__caption");
    document.querySelectorAll(".shot").forEach((shot) => {
      shot.addEventListener("click", (e) => {
        e.preventDefault();
        img.src = shot.getAttribute("href");
        img.alt = shot.querySelector("img").alt;
        caption.textContent = shot.querySelector("figcaption").textContent;
        dialog.showModal();
      });
    });
    dialog.querySelector(".icon-btn").addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
  }

})();
