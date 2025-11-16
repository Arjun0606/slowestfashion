const header = document.querySelector("[data-header]");
const navToggle = document.querySelector("[data-nav-toggle]");
const navLinks = document.querySelectorAll("[data-nav] a");
const filterButtons = document.querySelectorAll("[data-filter]");
const productCards = document.querySelectorAll(".product-card");
const cartCounters = document.querySelectorAll("[data-cart-counter]");
const cartTotalEl = document.querySelector("[data-cart-total]");
const cartButtons = document.querySelectorAll("[data-add-to-cart]");
const ctaForm = document.querySelector(".cta-form");
const timelineItems = document.querySelectorAll(".timeline-item");

// Mobile navigation
navToggle?.addEventListener("click", () => {
  const expanded = navToggle.getAttribute("aria-expanded") === "true";
  navToggle.setAttribute("aria-expanded", String(!expanded));
  header?.classList.toggle("is-open", !expanded);
});

navLinks.forEach((link) =>
  link.addEventListener("click", () => {
    navToggle?.setAttribute("aria-expanded", "false");
    header?.classList.remove("is-open");
  }),
);

// Product filtering
filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filterButtons.forEach((btn) => btn.classList.remove("is-active"));
    button.classList.add("is-active");
    const filter = button.dataset.filter ?? "all";

    productCards.forEach((card) => {
      const match = filter === "all" || card.dataset.collection === filter;
      card.hidden = !match;
    });
  });
});

// Cart interactions
const cartState = {
  items: [],
  total: 0,
};

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

function updateCart() {
  cartCounters.forEach((counter) => {
    counter.textContent = cartState.items.length.toString().padStart(1, "0");
  });

  if (cartTotalEl) {
    cartTotalEl.textContent = currency.format(cartState.total);
  }
}

cartButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const card = button.closest(".product-card");
    if (!card) return;

    const price = Number(card.dataset.price ?? 0);
    const name = card.dataset.name ?? "Capsule look";

    cartState.items.push({ name, price });
    cartState.total = cartState.items.reduce((sum, item) => sum + item.price, 0);
    updateCart();

    button.disabled = true;
    const originalLabel = button.textContent;
    button.textContent = "Added";

    setTimeout(() => {
      button.disabled = false;
      button.textContent = originalLabel;
    }, 1600);
  });
});

// CTA form faux submission
ctaForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const status =
    ctaForm.querySelector(".form-status") ??
    Object.assign(document.createElement("p"), {
      className: "form-status",
      role: "status",
    });

  status.textContent = "Reserved. Concierge will reach out within 24h.";
  ctaForm.append(status);
  ctaForm.reset();
});

// Timeline observer to highlight active milestone
if (timelineItems.length) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          timelineItems.forEach((item) => item.classList.remove("is-active"));
          entry.target.classList.add("is-active");
        }
      });
    },
    { threshold: 0.5 },
  );

  timelineItems.forEach((item) => observer.observe(item));
}
