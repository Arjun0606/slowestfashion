const header = document.querySelector('[data-header]');
const toggle = document.querySelector('[data-menu-toggle]');
const drawer = document.querySelector('[data-drawer]');
const drawerLinks = document.querySelectorAll('[data-menu-link]');
const panels = document.querySelectorAll('[data-panel]');
const progress = document.querySelector('[data-progress]');

function setMenuState(open) {
  if (!toggle || !drawer || !header) return;
  toggle.setAttribute('aria-expanded', String(open));
  header.classList.toggle('is-open', open);
  drawer.classList.toggle('is-open', open);
}

toggle?.addEventListener('click', () => {
  const open = toggle.getAttribute('aria-expanded') === 'true';
  setMenuState(!open);
});

drawerLinks.forEach((link) =>
  link.addEventListener('click', () => {
    setMenuState(false);
  }),
);

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const currentIndex = entry.target.getAttribute('data-index');
        if (progress && currentIndex) {
          progress.textContent = String(currentIndex).padStart(2, '0');
        }
      }
    });
  },
  {
    threshold: 0.5,
  },
);

panels.forEach((panel) => observer.observe(panel));

window.addEventListener('keydown', (event) => {
  if (event.key.toLowerCase() === 'escape') {
    setMenuState(false);
  }
});
