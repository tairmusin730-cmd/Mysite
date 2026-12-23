/* =========================================================
   Мусин Таир — История · ЕГЭ 2026
   Interactions: navigation, reveal, counters, tabs,
   checklist with localStorage, mini quiz
   ========================================================= */

(function () {
  "use strict";

  var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Footer year ---------- */
  var yearNode = document.getElementById("year");
  if (yearNode) {
    yearNode.textContent = String(new Date().getFullYear());
  }

  /* ---------- Header shadow on scroll ---------- */
  var header = document.getElementById("header");
  if (header) {
    var setHeaderState = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    setHeaderState();
    window.addEventListener("scroll", setHeaderState, { passive: true });
  }

  /* ---------- Mobile navigation ---------- */
  var burger = document.getElementById("burger");
  var nav = document.getElementById("nav");

  if (burger && nav) {
    var closeNav = function () {
      burger.setAttribute("aria-expanded", "false");
      burger.setAttribute("aria-label", "Открыть меню");
      nav.classList.remove("is-open");
      document.body.classList.remove("nav-open");
    };

    burger.addEventListener("click", function () {
      var isOpen = burger.getAttribute("aria-expanded") === "true";
      if (isOpen) {
        closeNav();
      } else {
        burger.setAttribute("aria-expanded", "true");
        burger.setAttribute("aria-label", "Закрыть меню");
        nav.classList.add("is-open");
        document.body.classList.add("nav-open");
      }
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        closeNav();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        closeNav();
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 900) {
        closeNav();
      }
    });
  }

  /* ---------- Reveal on scroll ---------- */
  var revealNodes = Array.prototype.slice.call(document.querySelectorAll(".reveal"));

  if (revealNodes.length) {
    if ("IntersectionObserver" in window && !prefersReducedMotion) {
      var revealObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
      );

      revealNodes.forEach(function (node) {
        revealObserver.observe(node);
      });
    } else {
      revealNodes.forEach(function (node) {
        node.classList.add("is-visible");
      });
    }
  }

  /* ---------- Animated counters ---------- */
  var counters = Array.prototype.slice.call(document.querySelectorAll("[data-count]"));

  var animateCounter = function (node) {
    var target = parseInt(node.getAttribute("data-count"), 10);
    if (isNaN(target)) return;

    if (prefersReducedMotion) {
      node.textContent = String(target);
      return;
    }

    var start = null;
    var duration = 1100;

    var step = function (timestamp) {
      if (start === null) start = timestamp;
      var progress = Math.min((timestamp - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      node.textContent = String(Math.round(target * eased));
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };

    window.requestAnimationFrame(step);
  };

  if (counters.length) {
    if ("IntersectionObserver" in window) {
      var counterObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              animateCounter(entry.target);
              counterObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.6 }
      );

      counters.forEach(function (node) {
        counterObserver.observe(node);
      });
    } else {
      counters.forEach(animateCounter);
    }
  }

  /* ---------- Tabs ---------- */
  var tablists = Array.prototype.slice.call(document.querySelectorAll('[role="tablist"]'));

  tablists.forEach(function (tablist) {
    var tabs = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'));

    var activate = function (tab, focus) {
      tabs.forEach(function (item) {
        var selected = item === tab;
        item.setAttribute("aria-selected", selected ? "true" : "false");
        item.tabIndex = selected ? 0 : -1;

        var panel = document.getElementById(item.getAttribute("aria-controls"));
        if (panel) {
          panel.hidden = !selected;
        }
      });

      if (focus) tab.focus();
    };

    tabs.forEach(function (tab, index) {
      tab.addEventListener("click", function () {
        activate(tab, false);
      });

      tab.addEventListener("keydown", function (event) {
        var nextIndex = null;

        if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
        if (event.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
        if (event.key === "Home") nextIndex = 0;
        if (event.key === "End") nextIndex = tabs.length - 1;

        if (nextIndex !== null) {
          event.preventDefault();
          activate(tabs[nextIndex], true);
        }
      });
    });
  });

  /* ---------- Checklist ---------- */
  var checkList = document.getElementById("checkList");
  var progressValue = document.getElementById("progressValue");
  var progressFill = document.getElementById("progressFill");
  var progressBar = document.querySelector('[role="progressbar"]');
  var resetChecklist = document.getElementById("resetChecklist");
  var STORAGE_KEY = "mt-history-2026-checklist";

  var storage = {
    read: function () {
      try {
        return JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "{}") || {};
      } catch (error) {
        return {};
      }
    },
    write: function (data) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      } catch (error) {
        /* Storage may be unavailable — the checklist still works for this session. */
      }
    }
  };

  if (checkList) {
    var boxes = Array.prototype.slice.call(checkList.querySelectorAll("input[type=checkbox]"));
    var state = storage.read();

    boxes.forEach(function (box) {
      var key = box.getAttribute("data-key");
      box.checked = Boolean(state[key]);
    });

    var updateProgress = function () {
      var checked = boxes.filter(function (box) { return box.checked; }).length;
      var percent = boxes.length ? Math.round((checked / boxes.length) * 100) : 0;

      if (progressValue) progressValue.textContent = percent + "%";
      if (progressFill) progressFill.style.width = percent + "%";
      if (progressBar) progressBar.setAttribute("aria-valuenow", String(percent));
    };

    updateProgress();

    checkList.addEventListener("change", function (event) {
      var box = event.target;
      if (!box.matches("input[type=checkbox]")) return;

      state[box.getAttribute("data-key")] = box.checked;
      storage.write(state);
      updateProgress();
    });

    if (resetChecklist) {
      resetChecklist.addEventListener("click", function () {
        boxes.forEach(function (box) {
          box.checked = false;
        });
        state = {};
        storage.write(state);
        updateProgress();
      });
    }
  }

  /* ---------- Mini quiz ---------- */
  var quizForm = document.getElementById("quizForm");

  if (quizForm) {
    var quizCards = Array.prototype.slice.call(quizForm.querySelectorAll(".quiz-card"));
    var quizResult = document.getElementById("quizResult");
    var quizScore = document.getElementById("quizScore");
    var quizText = document.getElementById("quizText");
    var resetQuiz = document.getElementById("resetQuiz");

    var clearQuiz = function () {
      quizCards.forEach(function (card) {
        card.classList.remove("is-correct", "is-wrong");
        Array.prototype.forEach.call(card.querySelectorAll(".option"), function (option) {
          option.classList.remove("is-correct", "is-wrong");
        });
        Array.prototype.forEach.call(card.querySelectorAll("input"), function (input) {
          input.checked = false;
        });
      });
      if (quizResult) quizResult.classList.remove("is-visible");
    };

    quizForm.addEventListener("submit", function (event) {
      event.preventDefault();

      var unanswered = 0;
      var score = 0;

      quizCards.forEach(function (card) {
        var selected = card.querySelector("input:checked");
        var correct = card.querySelector('input[data-correct="true"]');

        card.classList.remove("is-correct", "is-wrong");
        Array.prototype.forEach.call(card.querySelectorAll(".option"), function (option) {
          option.classList.remove("is-correct", "is-wrong");
        });

        if (!selected) {
          unanswered += 1;
          return;
        }

        if (correct) {
          var correctOption = correct.closest(".option");
          if (correctOption) correctOption.classList.add("is-correct");
        }

        if (selected.getAttribute("data-correct") === "true") {
          score += 1;
          card.classList.add("is-correct");
        } else {
          card.classList.add("is-wrong");
          var selectedOption = selected.closest(".option");
          if (selectedOption) selectedOption.classList.add("is-wrong");
        }
      });

      if (!quizResult) return;

      if (unanswered > 0) {
        quizResult.classList.add("is-visible");
        if (quizScore) quizScore.textContent = score + " / " + quizCards.length;
        if (quizText) {
          quizText.textContent =
            "Ответьте на все вопросы — не заполнено: " + unanswered +
            ". Уже верных ответов: " + score + ".";
        }
        return;
      }

      quizResult.classList.add("is-visible");
      if (quizScore) quizScore.textContent = score + " / " + quizCards.length;

      if (quizText) {
        if (score === quizCards.length) {
          quizText.textContent = "Отлично! Базовые даты под контролем — можно переходить к развёрнутым заданиям.";
        } else if (score >= 3) {
          quizText.textContent = "Хороший результат. Повторите периоды, в которых были ошибки, и попробуйте снова.";
        } else {
          quizText.textContent = "Есть над чем поработать: вернитесь к опорным датам и пройдите тест ещё раз.";
        }
      }
    });

    if (resetQuiz) {
      resetQuiz.addEventListener("click", clearQuiz);
    }
  }
})();
