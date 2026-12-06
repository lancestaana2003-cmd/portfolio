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
const root = document.documentElement;

const hasStoryLibs = !!(window.gsap && window.ScrollTrigger && window.Lenis);
const storyMode = root.classList.contains("story") && !reducedMotion && hasStoryLibs;

if (!storyMode) {
  root.classList.remove("story");
}

let lenis = null;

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

const splitHighlight = (el) => {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const textNodes = [];

  while (walker.nextNode()) {
    textNodes.push(walker.currentNode);
  }

  textNodes.forEach((node) => {
    if (!node.nodeValue.trim()) {
      return;
    }

    const fragment = document.createDocumentFragment();

    node.nodeValue.split(/(\s+)/).forEach((part) => {
      if (!part) {
        return;
      }

      if (/^\s+$/.test(part)) {
        fragment.appendChild(document.createTextNode(part));
        return;
      }

      const word = document.createElement("span");
      word.className = "word";
      word.textContent = part;
      fragment.appendChild(word);
    });

    node.parentNode.replaceChild(fragment, node);
  });

  return Array.from(el.querySelectorAll(".word"));
};

if (menuToggle && nav) {
  const closeMenu = () => {
    nav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    document.body.classList.remove("no-scroll");
    lenis?.start();
  };

  menuToggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    document.body.classList.toggle("no-scroll", isOpen);
    isOpen ? lenis?.stop() : lenis?.start();
  });

  nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("open")) {
      closeMenu();
    }
  });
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

if (storyMode) {
  window.gsap.registerPlugin(window.ScrollTrigger);
  document.documentElement.style.scrollBehavior = "auto";

  if ("scrollRestoration" in window.history) {
    window.history.scrollRestoration = "manual";
  }

  lenis = new window.Lenis({
    duration: 1.1,
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 1.2,
  });

  lenis.on("scroll", window.ScrollTrigger.update);

  window.gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });
  window.gsap.ticker.lagSmoothing(0);

  const track = document.getElementById("storyTrack");
  const stage = document.getElementById("storyStage");
  const hudCount = document.getElementById("storyCount");
  const hudLabel = document.getElementById("storyLabel");
  const hudFill = document.getElementById("storyFill");
  const hudHint = document.getElementById("storyHint");

  const chapters = [
    { id: "top", label: "Intro", nav: null },
    { id: "about", label: "The beginning", nav: "#about" },
    { id: "story", label: "The story", nav: "#about" },
    { id: "work", label: "The work", nav: "#work" },
    { id: "journey", label: "The toolkit", nav: "#journey" },
    { id: "experience", label: "The path", nav: "#journey" },
    { id: "contact", label: "Next chapter", nav: "#contact" },
  ];

  const scenes = chapters.map((chapter) => document.getElementById(chapter.id));
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));

  const chapterTimes = [];
  const chapterSettleTimes = [];
  const skillTimes = [];

  const skillButtons = Array.from(document.querySelectorAll("[data-skill]"));
  const skillItems = skillButtons.map((button) => button.closest("li"));
  const skillPanels = Array.from(document.querySelectorAll(".skill-panel"));

  const workTrack = document.getElementById("workTrack");
  const workFill = document.getElementById("workFill");
  const workCount = document.getElementById("workCount");
  const workCards = workTrack ? Array.from(workTrack.children) : [];

  const statValues = Array.from(document.querySelectorAll(".stats-stack .stat-value")).map((el) => {
    const raw = el.textContent.trim();
    const match = raw.match(/^(\d+(?:\.\d+)?)(.*)$/);

    return {
      el,
      target: match ? parseFloat(match[1]) : 0,
      suffix: match ? match[2] : "",
    };
  });

  const pad = (value) => String(value).padStart(2, "0");

  let masterTl = null;
  let activeSkill = -1;
  let activeNav = null;
  let workTween = null;
  let lastScrollY = window.scrollY;
  let lastScrollDir = 1;
  let snapTimer = 0;
  let snapToken = 0;
  let isSnapping = false;
  let suppressSnapUntil = 0;

  const setTrackHeight = () => {
    if (!track) {
      return;
    }

    const viewportHeight = window.innerHeight || 800;
    const units = chapters.length * 0.8 + 1.8;
    track.style.height = Math.round(viewportHeight * units) + "px";
  };

  const setSkill = (index) => {
    if (index === activeSkill) {
      return;
    }

    activeSkill = index;

    skillItems.forEach((item, i) => {
      item.classList.toggle("is-active", i === index);
    });

    skillPanels.forEach((panel, i) => {
      panel.classList.toggle("is-active", i === index);
      panel.setAttribute("aria-hidden", String(i !== index));
    });
  };

  const updateStory = (progress) => {
    if (!masterTl || !masterTl.duration()) {
      return;
    }

    const time = progress * masterTl.duration();

    let chapterIndex = 0;

    for (let i = 0; i < chapterTimes.length; i += 1) {
      if (time >= chapterTimes[i] + 0.5) {
        chapterIndex = i;
      }
    }

    const chapter = chapters[chapterIndex];

    if (hudCount) {
      hudCount.textContent = pad(chapterIndex + 1) + " / " + pad(chapters.length);
    }

    if (hudLabel) {
      hudLabel.textContent = chapter.label;
    }

    if (hudFill) {
      hudFill.style.width = (progress * 100).toFixed(2) + "%";
    }

    if (progressBar) {
      progressBar.style.width = (progress * 100).toFixed(2) + "%";
    }

    if (hudHint) {
      hudHint.textContent = chapterIndex === chapters.length - 1 ? "End of story" : "Scroll to continue";
    }

    if (header) {
      header.classList.toggle("scrolled", progress > 0.004);
    }

    if (chapter.nav !== activeNav) {
      activeNav = chapter.nav;

      navLinks.forEach((link) => {
        const isActive = activeNav !== null && link.getAttribute("href") === activeNav;
        link.classList.toggle("active", isActive);
      });
    }

    if (chapter.id === "journey") {
      let skillIndex = 0;

      for (let i = 0; i < skillTimes.length; i += 1) {
        if (time >= skillTimes[i]) {
          skillIndex = i;
        }
      }

      setSkill(skillIndex);
    }
  };

  const highlightWords = new Map();

  document.querySelectorAll("[data-highlight]").forEach((el) => {
    const words = splitHighlight(el);
    highlightWords.set(el, words);

    if (words.length) {
      window.gsap.set(words, { opacity: 0.12 });
    }
  });

  setTrackHeight();

  window.gsap.set(scenes.slice(1), { autoAlpha: 0 });

  const storyParagraphs = Array.from(document.querySelectorAll(".scene-story .about-body p"));
  const storyStats = Array.from(document.querySelectorAll(".stats-stack .stat"));
  const xpCards = Array.from(document.querySelectorAll(".xp-card"));

  if (workCards.length) {
    window.gsap.set(workCards, { autoAlpha: 0, y: 60 });
  }

  if (storyParagraphs.length) {
    window.gsap.set(storyParagraphs, { autoAlpha: 0, y: 34 });
  }

  if (storyStats.length) {
    window.gsap.set(storyStats, { autoAlpha: 0, y: 36 });
  }

  if (xpCards.length) {
    window.gsap.set(xpCards, { autoAlpha: 0, y: 70 });
  }

  setSkill(0);

  masterTl = window.gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: track,
      start: "top top",
      end: "bottom bottom",
      scrub: 0.85,
      invalidateOnRefresh: true,
      onUpdate: (self) => updateStory(self.progress),
      onRefresh: (self) => updateStory(self.progress),
    },
  });

  chapters.forEach((chapter, index) => {
    const scene = scenes[index];

    if (!scene) {
      return;
    }

    const inner = scene.querySelector(".scene-inner");
    const label = "chapter-" + index;

    masterTl.addLabel(label);
    chapterTimes[index] = masterTl.duration();

    if (index > 0) {
      const prevScene = scenes[index - 1];
      const prevInner = prevScene ? prevScene.querySelector(".scene-inner") : null;

      if (prevScene) {
        masterTl.fromTo(
          prevScene,
          { autoAlpha: 1 },
          { autoAlpha: 0, duration: 0.4, ease: "power2.in", immediateRender: false },
          label
        );
      }

      if (prevInner) {
        masterTl.fromTo(
          prevInner,
          { y: 0, scale: 1 },
          { y: -70, scale: 0.98, duration: 0.4, ease: "power2.in", immediateRender: false },
          label
        );
      }

      masterTl.fromTo(scene, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35, ease: "power2.out" }, label + "+=0.4");

      if (inner) {
        masterTl.fromTo(
          inner,
          { autoAlpha: 0, y: 84, scale: 0.988 },
          { autoAlpha: 1, y: 0, scale: 1, duration: 0.7, ease: "power2.out" },
          label + "+=0.45"
        );
      }
    }

    const beat = chapterTimes[index] + (index === 0 ? 0 : 0.7);

    switch (chapter.id) {
      case "top": {
        masterTl.to({}, { duration: 1.5 });
        break;
      }

      case "about": {
        const lede = scene.querySelector(".about-lede");
        const words = lede ? highlightWords.get(lede) : null;

        if (words && words.length) {
          masterTl.fromTo(
            words,
            { opacity: 0.12 },
            { opacity: 1, duration: 0.9, stagger: 0.045, ease: "none" },
            beat + 0.2
          );
        }

        const card = scene.querySelector(".profile-card");

        if (card) {
          masterTl.fromTo(
            card,
            { autoAlpha: 0, y: 70, rotate: 3.4 },
            { autoAlpha: 1, y: 0, rotate: 1.3, duration: 1, ease: "power2.out" },
            beat + 0.1
          );
        }

        const link = scene.querySelector(".text-link");

        if (link) {
          masterTl.fromTo(
            link,
            { autoAlpha: 0, y: 24 },
            { autoAlpha: 1, y: 0, duration: 0.6, ease: "power2.out" },
            beat + 0.45
          );
        }

        chapterSettleTimes[index] = masterTl.duration();
        masterTl.to({}, { duration: 0.4 });
        break;
      }

      case "story": {
        const paragraphs = Array.from(scene.querySelectorAll(".about-body p"));

        masterTl.fromTo(
          paragraphs,
          { autoAlpha: 0, y: 34 },
          { autoAlpha: 1, y: 0, duration: 0.65, stagger: 0.12, ease: "power2.out", immediateRender: false },
          beat + 0.15
        );

        const stats = Array.from(scene.querySelectorAll(".stats-stack .stat"));

        masterTl.fromTo(
          stats,
          { autoAlpha: 0, y: 36 },
          { autoAlpha: 1, y: 0, duration: 0.65, stagger: 0.1, ease: "power2.out", immediateRender: false },
          beat + 0.2
        );

        statValues.forEach((stat) => {
          const proxy = { value: 0 };

          masterTl.fromTo(
            proxy,
            { value: 0 },
            {
              value: stat.target,
              duration: 0.8,
              ease: "none",
              onUpdate: () => {
                stat.el.textContent = Math.round(proxy.value) + stat.suffix;
              },
            },
            beat + 0.35
          );
        });

        const link = scene.querySelector(".text-link");

        if (link) {
          masterTl.fromTo(
            link,
            { autoAlpha: 0, y: 24 },
            { autoAlpha: 1, y: 0, duration: 0.6, ease: "power2.out" },
            beat + 0.5
          );
        }

        chapterSettleTimes[index] = masterTl.duration();
        masterTl.to({}, { duration: 0.4 });
        break;
      }

      case "work": {
        const lede = scene.querySelector(".chapter-lede");
        const words = lede ? highlightWords.get(lede) : null;

        if (words && words.length) {
          masterTl.fromTo(
            words,
            { opacity: 0.12 },
            { opacity: 1, duration: 0.8, stagger: 0.04, ease: "none" },
            beat + 0.1
          );
        }

        masterTl.fromTo(
          workCards,
          { autoAlpha: 0, y: 60 },
          { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.07, ease: "power2.out", immediateRender: false },
          beat - 0.2
        );

        chapterSettleTimes[index] = masterTl.duration();

        if (workTrack && stage) {
          workTween = masterTl.fromTo(
            workTrack,
            { x: 0 },
            {
              x: () => {
                const distance = workTrack.scrollWidth - stage.clientWidth;

                return distance > 0 ? -distance : 0;
              },
              duration: 3.4,
              ease: "none",
              onUpdate: () => {
                const progress = workTween ? workTween.progress() : 0;

                if (workFill) {
                  workFill.style.width = (progress * 100).toFixed(2) + "%";
                }

                if (workCount) {
                  const count = Math.min(workCards.length, Math.floor(progress * workCards.length) + 1);
                  workCount.textContent = pad(count) + " / " + pad(workCards.length);
                }
              },
            },
            beat + 0.85
          );
        }

        masterTl.to({}, { duration: 0.4 });
        break;
      }

      case "journey": {
        chapterSettleTimes[index] = masterTl.duration();

        skillPanels.forEach((panel, skillIndex) => {
          skillTimes[skillIndex] = masterTl.duration();
          masterTl.to({}, { duration: 0.75 });
        });

        masterTl.to({}, { duration: 0.2 });
        break;
      }

      case "experience": {
        const cards = Array.from(scene.querySelectorAll(".xp-card"));

        masterTl.fromTo(
          cards,
          { autoAlpha: 0, y: 70 },
          { autoAlpha: 1, y: 0, duration: 0.65, stagger: 0.14, ease: "power2.out", immediateRender: false },
          label + "+=0.55"
        );

        chapterSettleTimes[index] = masterTl.duration();
        masterTl.to({}, { duration: 0.7 });
        break;
      }

      case "contact": {
        const kicker = scene.querySelector(".story-kicker");
        const title = scene.querySelector(".contact-title");
        const lede = scene.querySelector(".chapter-lede-contact");
        const actions = scene.querySelector(".contact-actions");
        const meta = scene.querySelector(".contact-meta");
        const footer = scene.querySelector(".contact-footer");

        const contactOffsets = [0.1, 0.22, 0.34];

        [kicker, title, lede].forEach((el, elIndex) => {
          if (!el) {
            return;
          }

          masterTl.fromTo(
            el,
            { autoAlpha: 0, y: 36 },
            { autoAlpha: 1, y: 0, duration: 0.7, ease: "power2.out" },
            beat + contactOffsets[elIndex]
          );
        });

        const ledeWords = lede ? highlightWords.get(lede) : null;

        if (ledeWords && ledeWords.length) {
          masterTl.fromTo(
            ledeWords,
            { opacity: 0.16 },
            { opacity: 1, duration: 0.7, stagger: 0.03, ease: "none" },
            beat + 0.3
          );
        }

        if (actions) {
          masterTl.fromTo(
            actions,
            { autoAlpha: 0, y: 30 },
            { autoAlpha: 1, y: 0, duration: 0.6, ease: "power2.out" },
            beat + 0.45
          );
        }

        if (meta) {
          masterTl.fromTo(
            meta,
            { autoAlpha: 0, y: 24 },
            { autoAlpha: 1, y: 0, duration: 0.6, ease: "power2.out" },
            beat + 0.55
          );
        }

        if (footer) {
          masterTl.fromTo(
            footer,
            { autoAlpha: 0, y: 20 },
            { autoAlpha: 1, y: 0, duration: 0.6, ease: "power2.out" },
            beat + 0.65
          );
        }

        chapterSettleTimes[index] = masterTl.duration();
        masterTl.to({}, { duration: 1.1 });
        break;
      }

      default:
        break;
    }
  });

  const scrollToTime = (time) => {
    if (!masterTl || !masterTl.scrollTrigger) {
      return;
    }

    const st = masterTl.scrollTrigger;
    const ratio = Math.max(0, Math.min(1, time / masterTl.duration()));
    const targetY = st.start + ratio * (st.end - st.start);

    window.clearTimeout(snapTimer);
    snapToken += 1;
    isSnapping = false;
    suppressSnapUntil = performance.now() + 1500;

    if (lenis) {
      lenis.scrollTo(targetY, { duration: 1.2 });
    } else {
      window.scrollTo({ top: targetY, behavior: "smooth" });
    }
  };

  const finishSnap = (token) => {
    if (token !== snapToken) {
      return;
    }

    isSnapping = false;
  };

  const snapScrollTo = (targetY) => {
    if (!lenis || lenis.isStopped) {
      return;
    }

    const duration = 0.8;

    snapToken += 1;
    const token = snapToken;

    isSnapping = true;

    const fallback = window.setTimeout(() => finishSnap(token), duration * 1000 + 500);

    lenis.scrollTo(targetY, {
      duration,
      onComplete: () => {
        window.clearTimeout(fallback);
        finishSnap(token);
      },
    });
  };

  const settleTransition = () => {
    if (!masterTl || !masterTl.scrollTrigger || !lenis || isSnapping) {
      return;
    }

    if (performance.now() < suppressSnapUntil) {
      return;
    }

    const st = masterTl.scrollTrigger;
    const duration = masterTl.duration();

    if (!duration) {
      return;
    }

    const time = st.progress * duration;

    for (let i = 1; i < chapterTimes.length; i += 1) {
      const start = chapterTimes[i];
      const settle = chapterSettleTimes[i] || start + 1.3;

      if (time <= start + 0.03 || time >= settle) {
        continue;
      }

      const targetTime = lastScrollDir < 0 ? start - 0.1 : settle + 0.05;
      const ratio = Math.max(0, Math.min(1, targetTime / duration));

      snapScrollTo(st.start + ratio * (st.end - st.start));
      return;
    }
  };

  const scheduleSnap = () => {
    if (isSnapping || performance.now() < suppressSnapUntil) {
      return;
    }

    window.clearTimeout(snapTimer);
    snapTimer = window.setTimeout(settleTransition, 260);
  };

  const cancelSnap = () => {
    if (isSnapping) {
      snapToken += 1;
      isSnapping = false;
    } else if (performance.now() < suppressSnapUntil) {
      suppressSnapUntil = 0;
    }
  };

  window.addEventListener(
    "scroll",
    () => {
      const y = window.scrollY;

      if (Math.abs(y - lastScrollY) > 0.5) {
        lastScrollDir = y > lastScrollY ? 1 : -1;
      }

      lastScrollY = y;
      scheduleSnap();
    },
    { passive: true }
  );

  window.addEventListener("wheel", cancelSnap, { passive: true });
  window.addEventListener("touchstart", cancelSnap, { passive: true });
  window.addEventListener(
    "keydown",
    (event) => {
      if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(event.key)) {
        cancelSnap();
      }
    },
    { passive: true }
  );

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const hash = link.getAttribute("href");

      if (!hash || hash === "#") {
        return;
      }

      const target = document.querySelector(hash);

      if (!target) {
        return;
      }

      const scene = target.closest(".scene");
      const index = scenes.indexOf(scene);

      if (index < 0) {
        return;
      }

      event.preventDefault();

      const settle = chapterSettleTimes[index];
      scrollToTime(index === 0 ? 0 : (settle ? settle + 0.05 : chapterTimes[index] + 1));
    });
  });

  skillButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.skill);

      if (Number.isNaN(index)) {
        return;
      }

      scrollToTime((skillTimes[index] || 0) + 0.02);
    });
  });

  if (workTrack) {
    workTrack.addEventListener("focusin", (event) => {
      const card = event.target.closest(".work-card");
      const item = card ? card.parentElement : null;
      const index = workCards.indexOf(item);

      if (index < 0 || !workTween) {
        return;
      }

      const progress = workCards.length > 1 ? index / (workCards.length - 1) : 0;
      scrollToTime(workTween.startTime() + progress * workTween.duration());
    });
  }

  let resizeTimer;

  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      setTrackHeight();
      window.ScrollTrigger.refresh();
    }, 160);
  });

  const storyMedia = window.matchMedia("(min-width: 900px)");
  const onStoryMediaChange = (event) => {
    if (!event.matches) {
      window.location.reload();
    }
  };

  if (storyMedia.addEventListener) {
    storyMedia.addEventListener("change", onStoryMediaChange);
  } else {
    storyMedia.addListener(onStoryMediaChange);
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      setTrackHeight();
      window.ScrollTrigger.refresh();
    });
  }

  window.addEventListener("load", () => {
    setTrackHeight();
    window.ScrollTrigger.refresh();
  });

  updateStory(0);
  window.__storyReady = true;
} else {
  if (!reducedMotion) {
    const storyMedia = window.matchMedia("(min-width: 900px)");
    const onStoryMediaChange = (event) => {
      if (event.matches) {
        window.location.reload();
      }
    };

    if (storyMedia.addEventListener) {
      storyMedia.addEventListener("change", onStoryMediaChange);
    } else {
      storyMedia.addListener(onStoryMediaChange);
    }
  }

  if (window.gsap && window.ScrollTrigger && !reducedMotion) {
    window.gsap.registerPlugin(window.ScrollTrigger);

    document.querySelectorAll("[data-highlight]").forEach((el) => {
      const words = splitHighlight(el);

      if (!words.length) {
        return;
      }

      window.gsap.fromTo(
        words,
        { opacity: 0.16 },
        {
          opacity: 1,
          ease: "none",
          stagger: 0.1,
          scrollTrigger: {
            trigger: el,
            start: "top 85%",
            end: "bottom 65%",
            scrub: 0.6,
          },
        }
      );
    });
  }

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

  if (window.gsap && window.ScrollTrigger) {
    window.addEventListener("load", () => window.ScrollTrigger.refresh());
  }
}
