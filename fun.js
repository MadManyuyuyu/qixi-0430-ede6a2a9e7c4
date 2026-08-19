(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    const steps = [...document.querySelectorAll("[data-quiz-step]")];
    const result = document.querySelector("[data-quiz-result]");
    const replay = document.querySelector("[data-replay-quiz]");
    let current = 0;

    function launchHearts() {
      if (window.QIXI.reduceMotion) return;
      const colors = ["#ff7fa8", "#ffd995", "#b39cff", "#ff416c", "#ffffff"];
      for (let index = 0; index < 38; index += 1) {
        const heart = document.createElement("span");
        heart.className = "heart-particle";
        heart.textContent = index % 4 === 0 ? "✦" : "♥";
        heart.style.setProperty("--left", `${(index * 47) % 100}%`);
        heart.style.setProperty("--color", colors[index % colors.length]);
        heart.style.setProperty("--size", `${15 + (index % 5) * 4}px`);
        heart.style.setProperty("--duration", `${3.4 + (index % 7) * 0.27}s`);
        heart.style.setProperty("--drift", `${-70 + (index % 9) * 18}px`);
        heart.style.animationDelay = `${(index % 10) * 0.08}s`;
        document.body.appendChild(heart);
        window.setTimeout(() => heart.remove(), 6000);
      }
    }

    function showStep(index) {
      current = index;
      steps.forEach((step, stepIndex) => step.classList.toggle("active", stepIndex === current));
    }

    steps.forEach((step) => {
      step.querySelectorAll("[data-answer]").forEach((button) => {
        button.addEventListener("click", () => {
          const feedback = step.querySelector(".quiz-feedback");
          if (button.dataset.answer === "wrong") {
            button.classList.remove("wrong");
            void button.offsetWidth;
            button.classList.add("wrong");
            feedback.textContent = button.dataset.feedback;
            return;
          }

          window.QIXI.music.start();
          button.classList.add("correct");
          feedback.textContent = current === 2 ? "认证通过：答案完全正确。正在发放七夕彩蛋……" : "验证通过 ✓";
          window.setTimeout(() => {
            if (current < steps.length - 1) {
              showStep(current + 1);
            } else {
              result.classList.add("show");
              launchHearts();
              result.scrollIntoView({ behavior: window.QIXI.reduceMotion ? "auto" : "smooth", block: "start" });
            }
          }, 620);
        });
      });
    });

    replay.addEventListener("click", () => {
      result.classList.remove("show");
      steps.forEach((step) => {
        step.querySelectorAll("[data-answer]").forEach((button) => button.classList.remove("wrong", "correct"));
        step.querySelector(".quiz-feedback").textContent = "";
      });
      showStep(0);
      document.querySelector(".quiz-console").scrollIntoView({ behavior: window.QIXI.reduceMotion ? "auto" : "smooth", block: "center" });
    });
  });
})();
