import { initializePreferencesUI } from "./preferencesUI.mjs";
async function loadPartial(selector, path) {
  const element = document.querySelector(selector);

  if (!element) {
    return;
  }

  try {
    const response = await fetch(path);

    if (!response.ok) {
      throw new Error(`Failed to load ${path}: ${response.status}`);
    }

    element.innerHTML = await response.text();
  } catch (error) {
    console.error(error);
    element.textContent = "Unable to load this section.";
  }
}

function normalizePath(path) {
  return path.replace(/index\.html$/, "").replace(/\/+$/, "") || "/";
}

function setActiveNavigation() {
  const currentPath = normalizePath(window.location.pathname);
  const links = document.querySelectorAll(".main-nav a");

  links.forEach((link) => {
    const linkPath = normalizePath(new URL(link.href).pathname);

    if (linkPath === currentPath) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
    } else {
      link.classList.remove("active");
      link.removeAttribute("aria-current");
    }
  });
}

function initializeMobileMenu() {
  const menuToggle = document.querySelector("#menu-toggle");
  const navigation = document.querySelector("#main-nav");

  if (!menuToggle || !navigation) {
    return;
  }

  menuToggle.addEventListener("click", () => {
    const isOpen = navigation.classList.toggle("open");

    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navigation.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

function setCurrentYear() {
  const yearElement = document.querySelector("#current-year");

  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }
}

export async function loadHeaderFooter() {
  await Promise.all([
    loadPartial("#main-header", "/partials/header.html"),
    loadPartial("#main-footer", "/partials/footer.html"),
  ]);

  setActiveNavigation();
  initializeMobileMenu();
  setCurrentYear();
  initializePreferencesUI();
}
