(() => {
  const mast = document.querySelector(".mast");
  const button = mast.querySelector(".menu-trigger");
  const mobile = matchMedia("(max-width: 50rem)");
  const open = () => button.getAttribute("aria-expanded") === "true";
  function toggle(show) {
    button.setAttribute("aria-expanded", String(show));
  }
  mast.classList.add("interactive");
  button.addEventListener("click", () => toggle(!open()));
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && open()) {
      toggle(false);
      button.focus();
    }
  });
  document.addEventListener("click", e => {
    if (!button.contains(e.target)) toggle(false);
  });
  mast.addEventListener("focusout", e => {
    if (e.relatedTarget && !mast.contains(e.relatedTarget)) toggle(false);
  });
  mobile.addEventListener("change", () => toggle(false));
  window.addEventListener("pageshow", () => toggle(false));
  function syncLanguageLinks() {
    for (const a of mast.querySelectorAll(".languages a")) {
      a.hash = location.hash;
      a.search = location.search;
    }
  }
  syncLanguageLinks();
  window.addEventListener("hashchange", syncLanguageLinks);
  window.addEventListener("workchange", syncLanguageLinks);
})();
