(function () {
  "use strict";

  const config = window.QIXI_CONFIG;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function chinaDateParts(date) {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: config.timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).formatToParts(date);
    return Object.fromEntries(parts.filter((part) => part.type !== "literal").map((part) => [part.type, Number(part.value)]));
  }

  function elapsedDays() {
    const today = chinaDateParts(new Date());
    const [year, month, day] = config.startDate.split("-").map(Number);
    const startUtc = Date.UTC(year, month - 1, day);
    const todayUtc = Date.UTC(today.year, today.month - 1, today.day);
    return Math.max(0, Math.floor((todayUtc - startUtc) / 86400000));
  }

  function bindConfig() {
    document.querySelectorAll("[data-recipient]").forEach((node) => { node.textContent = config.recipientName; });
    document.querySelectorAll("[data-sender]").forEach((node) => { node.textContent = config.senderName; });
    document.querySelectorAll("[data-start-date]").forEach((node) => { node.textContent = config.startDateDisplay; });
    document.querySelectorAll("[data-days]").forEach((node) => { node.textContent = String(elapsedDays()); });
  }

  function buildStars() {
    if (reduceMotion) return;
    document.querySelectorAll("[data-star-field]").forEach((field, fieldIndex) => {
      const count = Number(field.dataset.starCount || 34);
      for (let index = 0; index < count; index += 1) {
        const star = document.createElement("i");
        const seed = index + fieldIndex * 41;
        star.style.setProperty("--x", `${(seed * 37) % 100}%`);
        star.style.setProperty("--y", `${(seed * 61) % 100}%`);
        star.style.setProperty("--s", `${1 + (seed % 3)}px`);
        star.style.setProperty("--d", `${2.8 + (seed % 7) * 0.55}s`);
        star.style.setProperty("--delay", `${-((seed % 11) * 0.47)}s`);
        field.appendChild(star);
      }
    });
  }

  const music = {
    context: null,
    master: null,
    timer: null,
    step: 0,
    playing: false,
    notes: [523.25, 659.25, 783.99, 880, 783.99, 659.25, 587.33, 659.25],

    ensureContext() {
      if (this.context) return;
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      this.context = new AudioContext();
      this.master = this.context.createGain();
      this.master.gain.value = 0.055;
      this.master.connect(this.context.destination);
    },

    chime(frequency, when) {
      if (!this.context || !this.master) return;
      const oscillator = this.context.createOscillator();
      const overtone = this.context.createOscillator();
      const gain = this.context.createGain();
      oscillator.type = "sine";
      overtone.type = "triangle";
      oscillator.frequency.value = frequency;
      overtone.frequency.value = frequency * 2;
      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.exponentialRampToValueAtTime(0.24, when + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, when + 1.8);
      oscillator.connect(gain);
      overtone.connect(gain);
      gain.connect(this.master);
      oscillator.start(when);
      overtone.start(when);
      oscillator.stop(when + 1.9);
      overtone.stop(when + 1.9);
    },

    playPhrase() {
      if (!this.playing || !this.context) return;
      const now = this.context.currentTime;
      const first = this.notes[this.step % this.notes.length];
      const second = this.notes[(this.step + 2) % this.notes.length];
      this.chime(first, now);
      this.chime(second, now + 0.72);
      this.step = (this.step + 1) % this.notes.length;
    },

    async start() {
      if (!config.musicEnabled) return;
      this.ensureContext();
      if (!this.context) return;
      await this.context.resume();
      if (this.playing) return;
      this.playing = true;
      this.playPhrase();
      this.timer = window.setInterval(() => this.playPhrase(), 2700);
      localStorage.setItem("qixi-music", "on");
      updateMusicButtons(true);
    },

    stop() {
      this.playing = false;
      if (this.timer) window.clearInterval(this.timer);
      this.timer = null;
      if (this.context && this.context.state === "running") this.context.suspend();
      localStorage.setItem("qixi-music", "off");
      updateMusicButtons(false);
    },

    toggle() {
      if (this.playing) this.stop(); else this.start();
    }
  };

  function updateMusicButtons(isPlaying) {
    document.querySelectorAll("[data-music-toggle]").forEach((button) => {
      button.classList.toggle("is-playing", isPlaying);
      button.setAttribute("aria-pressed", String(isPlaying));
      const label = button.querySelector("[data-music-label]");
      if (label) label.textContent = isPlaying ? "音乐播放中" : "开启音乐";
    });
  }

  function bindMusic() {
    document.querySelectorAll("[data-music-toggle]").forEach((button) => {
      button.addEventListener("click", () => music.toggle());
    });
    document.querySelectorAll("[data-start-music]").forEach((button) => {
      button.addEventListener("click", () => music.start(), { once: true });
    });
    updateMusicButtons(false);
  }

  function revealOnScroll() {
    const nodes = [...document.querySelectorAll("[data-reveal]")];
    if (reduceMotion || !("IntersectionObserver" in window)) {
      nodes.forEach((node) => node.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.16 });
    nodes.forEach((node) => observer.observe(node));
  }

  function bindCopyLink() {
    document.querySelectorAll("[data-copy-link]").forEach((button) => {
      button.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(window.location.href);
          const old = button.textContent;
          button.textContent = "链接已复制 ✓";
          window.setTimeout(() => { button.textContent = old; }, 1800);
        } catch (_error) {
          button.textContent = "请长按地址栏复制";
        }
      });
    });
  }

  window.QIXI = Object.freeze({ config, elapsedDays, music, reduceMotion });
  document.addEventListener("DOMContentLoaded", () => {
    bindConfig();
    buildStars();
    bindMusic();
    bindCopyLink();
    revealOnScroll();
  });
})();
