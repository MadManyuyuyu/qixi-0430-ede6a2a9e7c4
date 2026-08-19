(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    const intro = document.querySelector("[data-cinema-intro]");
    const startButton = document.querySelector("[data-start-film]");
    const slides = [...document.querySelectorAll("[data-slide]")];
    const nextButtons = [...document.querySelectorAll("[data-next-slide]")];
    const showLetterButton = document.querySelector("[data-show-film-letter]");
    const letter = document.querySelector("[data-film-letter]");
    const replayButton = document.querySelector("[data-replay-film]");
    const progress = document.querySelector("[data-cinema-progress]");
    let current = 0;
    let typeToken = 0;

    async function typeScene(slide) {
      const node = slide.querySelector("[data-type-text]");
      if (!node) return;
      const text = node.dataset.typeText;
      typeToken += 1;
      const token = typeToken;
      node.textContent = "";
      if (window.QIXI.reduceMotion) {
        node.textContent = text;
        return;
      }
      for (let index = 0; index < text.length; index += 1) {
        if (token !== typeToken) return;
        node.textContent += text[index];
        await new Promise((resolve) => window.setTimeout(resolve, 48));
      }
    }

    function activate(index) {
      current = index;
      slides.forEach((slide, slideIndex) => {
        const active = slideIndex === current;
        slide.classList.toggle("active", active);
        slide.setAttribute("aria-hidden", String(!active));
      });
      progress.style.width = `${((current + 1) / slides.length) * 100}%`;
      typeScene(slides[current]);
    }

    startButton.addEventListener("click", () => {
      intro.classList.add("hidden");
      activate(0);
    });

    nextButtons.forEach((button) => {
      button.addEventListener("click", () => {
        if (current < slides.length - 1) activate(current + 1);
      });
    });

    showLetterButton.addEventListener("click", () => {
      letter.classList.add("show");
      progress.style.width = "100%";
      letter.querySelector("h2").focus?.();
    });

    replayButton.addEventListener("click", () => {
      letter.classList.remove("show");
      intro.classList.remove("hidden");
      activate(0);
    });
  });
})();
