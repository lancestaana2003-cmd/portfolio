const header = document.getElementById("siteHeader");
const nav = document.getElementById("nav");
const menuToggle = document.getElementById("menuToggle");
const progressBar = document.getElementById("progressBar");
const vantaBg = document.getElementById("vantaBg");
const copyBtn = document.getElementById("copyEmail");
const year = document.getElementById("year");
const clockEls = document.querySelectorAll("[data-clock]");
const revealItems = document.querySelectorAll(".reveal");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (year) {
  year.textContent = new Date().getFullYear();
}

const updateClock = () => {
  const formatted = new Intl.DateTimeFormat("en-PH", {
    timeZone: "Asia/Manila",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date());

  clockEls.forEach((el) => {
    el.textContent = formatted;
  });
};

updateClock();
window.setInterval(updateClock, 30000);

if (vantaBg && window.VANTA && window.VANTA.BIRDS && !reducedMotion) {
  try {
    window.VANTA.BIRDS({
      el: vantaBg,
      mouseControls: true,
      touchControls: true,
      gyroControls: false,
      minHeight: 200,
      minWidth: 200,
      scale: 1,
      scaleMobile: 1.6,
      backgroundColor: 0x050912,
      color1: 0x1e3d6b,
      color2: 0x9fc3ff,
      colorMode: "varianceGradient",
      birdSize: 1.2,
      wingSpan: 26,
      speedLimit: 3.5,
      separation: 22,
      alignment: 26,
      cohesion: 24,
      quantity: 4,
    });
  } catch (error) {
    vantaBg.remove();
  }
}

if (menuToggle && nav) {
  const closeMenu = () => {
    nav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    document.body.classList.remove("no-scroll");
  };

  menuToggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    document.body.classList.toggle("no-scroll", isOpen);
  });

  nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("open")) {
      closeMenu();
    }
  });
}

const onScroll = () => {
  if (header) {
    header.classList.toggle("scrolled", window.scrollY > 12);
  }

  if (window.scrollY < 150) {
    document.querySelectorAll(".nav-link.active").forEach((link) => link.classList.remove("active"));
  }

  if (progressBar) {
    const height = document.documentElement.scrollHeight - window.innerHeight;
    const progress = height > 0 ? (window.scrollY / height) * 100 : 0;
    progressBar.style.width = progress + "%";
  }
};

onScroll();
window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", onScroll);

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );

  revealItems.forEach((item) => {
    const siblings = Array.from(item.parentElement.children).filter((el) => el.classList.contains("reveal"));
    const position = siblings.indexOf(item);
    item.style.transitionDelay = Math.min(position, 4) * 80 + "ms";
    revealObserver.observe(item);
  });

  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if (sections.length) {
    const setActive = (id) => {
      navLinks.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === "#" + id);
      });
    };

    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActive(entry.target.id);
          }
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );

    sections.forEach((section) => sectionObserver.observe(section));
  }
} else {
  revealItems.forEach((item) => item.classList.add("visible"));
}

if (copyBtn) {
  let resetTimer;

  copyBtn.addEventListener("click", async () => {
    const email = copyBtn.getAttribute("data-email");

    if (!email) {
      return;
    }

    try {
      await navigator.clipboard.writeText(email);
      copyBtn.textContent = "Copied ✓";
    } catch (error) {
      window.location.href = "mailto:" + email;
      return;
    }

    window.clearTimeout(resetTimer);
    resetTimer = window.setTimeout(() => {
      copyBtn.textContent = "Copy email";
    }, 2200);
  });
}
