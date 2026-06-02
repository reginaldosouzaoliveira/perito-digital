const header = document.querySelector("[data-header]");
const whatsappLinks = document.querySelectorAll("[data-whatsapp-link]");

// Troque pelo WhatsApp oficial com DDI + DDD + número, apenas dígitos.
const whatsappPhone = "5567992128462";
const whatsappMessage = encodeURIComponent(
  "Olá, gostaria de solicitar uma análise pericial técnica."
);

function updateHeader() {
  header.classList.toggle("is-scrolled", window.scrollY > 24);
}

whatsappLinks.forEach((link) => {
  link.href = `https://wa.me/${whatsappPhone}?text=${whatsappMessage}`;
  link.target = "_blank";
  link.rel = "noreferrer";
});

updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });
