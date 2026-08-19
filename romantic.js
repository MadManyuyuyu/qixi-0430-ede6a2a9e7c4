(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    const stars = [...document.querySelectorAll(".collect-star")];
    const countLabel = document.querySelector("[data-game-count]");
    const bar = document.querySelector("[data-game-bar]");
    const toast = document.querySelector("[data-word-toast]");
    const result = document.querySelector("[data-romantic-result]");
    const replay = document.querySelector("[data-replay-stars]");
    let collected = 0;
    let toastTimer = null;

    function showWord(word) {
      toast.textContent = `第 ${collected} 颗 · ${word}`;
      toast.classList.add("show");
      if (toastTimer) window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => toast.classList.remove("show"), 900);
    }

    function finish() {
      window.setTimeout(() => {
        result.classList.add("show");
        result.scrollIntoView({ behavior: window.QIXI.reduceMotion ? "auto" : "smooth", block: "start" });
      }, 650);
    }

    stars.forEach((star) => {
      star.addEventListener("click", () => {
        if (star.classList.contains("collected")) return;
        window.QIXI.music.start();
        star.classList.add("collected");
        star.setAttribute("aria-pressed", "true");
        collected += 1;
        countLabel.textContent = `${collected} / ${stars.length}`;
        bar.style.width = `${(collected / stars.length) * 100}%`;
        showWord(star.dataset.word);
        if (collected === stars.length) finish();
      });
    });

    replay.addEventListener("click", () => {
      collected = 0;
      countLabel.textContent = `0 / ${stars.length}`;
      bar.style.width = "0%";
      result.classList.remove("show");
      stars.forEach((star) => {
        star.classList.remove("collected");
        star.removeAttribute("aria-pressed");
      });
      document.querySelector("[data-romantic-stage]").scrollIntoView({ behavior: window.QIXI.reduceMotion ? "auto" : "smooth", block: "center" });
    });
  });
})();
