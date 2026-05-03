const header = document.querySelector("[data-site-header]");
const year = document.querySelector("[data-current-year]");

const syncHeaderState = () => {
  header?.classList.toggle("is-scrolled", window.scrollY > 8);
};

syncHeaderState();
window.addEventListener("scroll", syncHeaderState, { passive: true });

if (year) {
  year.textContent = String(new Date().getFullYear());
}
