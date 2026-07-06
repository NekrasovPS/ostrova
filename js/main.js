/**
 * ==========================================
 * ООП КЛАССЫ (Изолированная логика)
 * ==========================================
 */

// 1. Класс мобильного слайдера "Команда"
class TeamSlider {
  constructor(containerSelector) {
    this.container = document.querySelector(containerSelector);
    if (!this.container) return;

    this.track = this.container.querySelector("[data-team-track]");
    this.slides = this.container.querySelectorAll("[data-team-slide]");
    this.prevBtn = this.container.querySelector("[data-team-prev]");
    this.nextBtn = this.container.querySelector("[data-team-next]");
    this.dotsContainer = this.container.querySelector("[data-team-dots]");

    this.currentIndex = 0;
    this.totalSlides = this.slides.length;
    this.isActive = false;
    this.breakpoint = 576;

    this.startX = 0;
    this.endX = 0;

    this.init();
  }

  init() {
    this.checkBreakpoint();
    this.bindEvents();
  }

  checkBreakpoint() {
    const shouldBeActive = window.innerWidth < this.breakpoint;
    if (shouldBeActive && !this.isActive) {
      this.enableSlider();
    } else if (!shouldBeActive && this.isActive) {
      this.disableSlider();
    }
  }

  enableSlider() {
    this.isActive = true;
    this.renderDots();
    this.updateSlider();
  }

  disableSlider() {
    this.isActive = false;
    this.track.style.transform = "";
    if (this.dotsContainer) this.dotsContainer.innerHTML = "";
  }

  renderDots() {
    if (!this.dotsContainer) return;
    this.dotsContainer.innerHTML = "";

    for (let i = 0; i < this.totalSlides; i++) {
      const dot = document.createElement("button");
      dot.classList.add("team__dot");
      dot.setAttribute("aria-label", `Перейти к сотруднику ${i + 1}`);
      if (i === this.currentIndex) dot.classList.add("team__dot--active");

      dot.addEventListener("click", () => this.goToSlide(i));
      this.dotsContainer.appendChild(dot);
    }
  }

  updateDots() {
    if (!this.dotsContainer) return;
    const dots = this.dotsContainer.querySelectorAll(".team__dot");
    dots.forEach((dot, index) => {
      dot.classList.toggle("team__dot--active", index === this.currentIndex);
    });
  }

  updateSlider() {
    if (!this.isActive) return;
    const slideWidth = this.slides[0].offsetWidth;
    const gap = parseInt(window.getComputedStyle(this.track).gap) || 0;
    const offset = this.currentIndex * (slideWidth + gap);

    this.track.style.transform = `translateX(-${offset}px)`;
    this.updateDots();
  }

  next() {
    if (!this.isActive) return;
    if (this.currentIndex < this.totalSlides - 1) {
      this.currentIndex++;
    } else {
      this.currentIndex = 0;
    }
    this.updateSlider();
  }

  prev() {
    if (!this.isActive) return;
    if (this.currentIndex > 0) {
      this.currentIndex--;
    } else {
      this.currentIndex = this.totalSlides - 1;
    }
    this.updateSlider();
  }

  goToSlide(index) {
    if (!this.isActive) return;
    this.currentIndex = index;
    this.updateSlider();
  }

  handleTouchStart(e) {
    if (!this.isActive) return;
    this.startX = e.touches[0].clientX;
  }

  handleTouchEnd(e) {
    if (!this.isActive) return;
    this.endX = e.changedTouches[0].clientX;
    const threshold = 50;
    if (this.startX - this.endX > threshold) {
      this.next();
    } else if (this.endX - this.startX > threshold) {
      this.prev();
    }
  }

  handleKeydown(e) {
    if (!this.isActive) return;
    if (e.key === "ArrowLeft") this.prev();
    if (e.key === "ArrowRight") this.next();
  }

  bindEvents() {
    if (this.prevBtn) this.prevBtn.addEventListener("click", () => this.prev());
    if (this.nextBtn) this.nextBtn.addEventListener("click", () => this.next());

    this.track.addEventListener("touchstart", (e) => this.handleTouchStart(e), {
      passive: true,
    });
    this.track.addEventListener("touchend", (e) => this.handleTouchEnd(e), {
      passive: true,
    });

    this.container.addEventListener("keydown", (e) => this.handleKeydown(e));
    this.container.setAttribute("tabindex", "0");

    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        this.checkBreakpoint();
        if (this.isActive) this.updateSlider();
      }, 150);
    });
  }
}

// ==========================================
// ООП КЛАСС: УНИВЕРСАЛЬНЫЕ АНИМАЦИИ ПРИ СКРОЛЛЕ
// ==========================================
class ScrollAnimator {
  constructor() {
    this.elements = document.querySelectorAll("[data-anim]");
    this.init();
  }

  init() {
    if (this.elements.length === 0) return;

    if (!("IntersectionObserver" in window)) {
      this.elements.forEach((el) => el.classList.add("is-animated"));
      return;
    }

    const options = {
      root: null,
      rootMargin: "0px",
      threshold: 0.15,
    };

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        const target = entry.target;
        const delay = target.getAttribute("data-anim-delay");
        if (delay) {
          target.style.transitionDelay = delay;
        }

        target.classList.add("is-animated");
        obs.unobserve(target);
      });
    }, options);

    this.elements.forEach((el) => observer.observe(el));
  }
}

// 2. Класс управления формой "Свяжитесь с нами"
class ContactForm {
  constructor(formSelector) {
    this.form =
      typeof formSelector === "string"
        ? document.querySelector(formSelector)
        : formSelector instanceof HTMLElement
          ? formSelector
          : null;
    if (!this.form) return;

    this.phoneInput =
      this.form.querySelector("[data-contact-phone]") ||
      this.form.querySelector("input[type='tel']");
    this.submitBtn =
      this.form.querySelector("[data-contact-submit]") ||
      this.form.querySelector("[type='submit']");
    this.successMsg = this.form.querySelector("[data-contact-success]");
    this.errorClass =
      this.phoneInput?.dataset.errorClass || "contact-us__input--error";

    this.init();
  }

  init() {
    this.applyPhoneMask(this.phoneInput);
    this.form.addEventListener("submit", this.handleSubmit.bind(this));

    if (this.phoneInput) {
      this.phoneInput.addEventListener("input", () => {
        this.phoneInput.classList.remove(this.errorClass);
      });
    }
  }

  applyPhoneMask(input) {
    if (!input) return;
    if (typeof PhoneMask !== "undefined") {
      this.maskInstance = new PhoneMask(input);
    } else {
      console.warn(
        "Класс PhoneMask не найден. Подключите mask.js перед main.js",
      );
    }
  }

  validate() {
    let isValid = true;
    if (this.phoneInput) {
      const cleanPhone = this.phoneInput.value.replace(/\D/g, "");
      if (cleanPhone.length !== 11) {
        this.phoneInput.classList.add(this.errorClass);
        isValid = false;
      }
    }
    return isValid;
  }

  handleSubmit(event) {
    event.preventDefault();

    if (this.validate()) {
      if (this.submitBtn) {
        this.submitBtn.textContent = "ОТПРАВКА...";
        this.submitBtn.style.opacity = "0.7";
        this.submitBtn.disabled = true;
      }

      setTimeout(() => {
        console.log("✅ Данные формы успешно отправлены!");
        this.resetForm();

        if (this.successMsg) {
          this.successMsg.classList.add("contact-us__success-msg--active");
          setTimeout(() => {
            this.successMsg.classList.remove("contact-us__success-msg--active");
          }, 5000);
        }
      }, 1500);
    }
  }

  resetForm() {
    this.form.reset();
    if (this.submitBtn) {
      this.submitBtn.textContent = "ОТПРАВИТЬ ЗАЯВКУ";
      this.submitBtn.style.opacity = "1";
      this.submitBtn.disabled = false;
    }
    if (this.phoneInput) {
      this.phoneInput.classList.remove(this.errorClass);
    }

    if (this.maskInstance && this.phoneInput) {
      this.phoneInput.value = "";
      this.maskInstance.previousValue = "";
      this.maskInstance.previousDigits = "";
    }
  }
}

// 3. Класс для управления открытием/закрытием любых модальных окон
class ModalManager {
  constructor() {
    this.openButtons = document.querySelectorAll("[data-modal-target]");
    this.closeButtons = document.querySelectorAll("[data-modal-close]");
    this.body = document.body;

    this.activeModal = null;
    this.scrollPosition = 0;
    this.lastFocusedElement = null;

    this.init();
  }

  init() {
    this.openButtons.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        this.lastFocusedElement = document.activeElement;
        const targetId = btn.getAttribute("data-modal-target");
        this.open(targetId);
      });
    });

    this.closeButtons.forEach((btn) => {
      btn.addEventListener("click", () => this.close());
    });

    document.addEventListener("click", (e) => {
      if (e.target.classList.contains("modal-overlay")) {
        this.close();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && this.activeModal) {
        this.close();
      }
    });
  }

  open(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;

    this.activeModal = modal;

    this.scrollPosition =
      window.pageYOffset ||
      document.documentElement.scrollTop ||
      document.body.scrollTop ||
      0;
    const scrollBarWidth =
      window.innerWidth - document.documentElement.clientWidth;

    this.body.style.overflow = "hidden";
    if (scrollBarWidth > 0) {
      this.body.style.paddingRight = `${scrollBarWidth}px`;
    }

    requestAnimationFrame(() => {
      modal.classList.add("is-open");
      const focusTarget =
        modal.querySelector("[data-modal-close]") ||
        modal.querySelector(
          "button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])",
        );
      if (focusTarget?.focus) {
        focusTarget.focus();
      }
    });
  }

  close() {
    if (!this.activeModal) return;

    this.activeModal.classList.remove("is-open");

    setTimeout(() => {
      if (this.lastFocusedElement?.focus) {
        try {
          this.lastFocusedElement.focus({ preventScroll: true });
        } catch (err) {
          this.lastFocusedElement.focus();
        }
      }

      this.body.style.removeProperty("overflow");
      this.body.style.removeProperty("padding-right");
      this.activeModal = null;
      document.dispatchEvent(new CustomEvent("modalClosed"));
    }, 400);
  }
}

// 4. Класс для логики конкретной формы внутри попапа
class CallbackModalForm {
  constructor(modalId) {
    this.modal = document.getElementById(modalId);
    if (!this.modal) return;

    this.form = this.modal.querySelector("[data-modal-form]");
    this.phoneInput = this.modal.querySelector("[data-modal-phone]");
    this.submitBtn = this.modal.querySelector(".modal-callback__submit");
    this.successMsg = this.modal.querySelector("[data-modal-success]");

    this.isSubmitting = false;

    this.init();
  }

  init() {
    if (typeof PhoneMask !== "undefined" && this.phoneInput) {
      this.maskInstance = new PhoneMask(this.phoneInput);
    }

    if (this.form) {
      this.form.addEventListener("submit", this.handleSubmit.bind(this));
    }

    if (this.phoneInput) {
      this.phoneInput.addEventListener("input", () => {
        this.phoneInput.classList.remove("modal-callback__input--error");
      });
    }

    document.addEventListener("modalClosed", () => this.resetForm());
  }

  validate() {
    let isValid = true;
    if (this.phoneInput) {
      const cleanPhone = this.phoneInput.value.replace(/\D/g, "");
      if (cleanPhone.length !== 11) {
        this.phoneInput.classList.add("modal-callback__input--error");
        isValid = false;
      }
    }
    return isValid;
  }

  handleSubmit(event) {
    event.preventDefault();
    if (this.isSubmitting) return;

    if (this.validate()) {
      this.isSubmitting = true;
      this.submitBtn.textContent = "ОТПРАВКА...";
      this.submitBtn.style.opacity = "0.7";

      setTimeout(() => {
        console.log("✅ Заявка из модального окна отправлена!");
        this.form.classList.add("is-hidden");
        this.successMsg.classList.add("is-active");

        setTimeout(() => {
          if (window.modalManagerInstance) {
            window.modalManagerInstance.close();
          }
        }, 3000);
      }, 1500);
    }
  }

  resetForm() {
    if (!this.form) return;
    this.isSubmitting = false;
    this.form.reset();
    this.form.classList.remove("is-hidden");
    this.successMsg.classList.remove("is-active");

    this.submitBtn.textContent = "ЗАПИСАТЬСЯ СЕЙЧАС";
    this.submitBtn.style.opacity = "1";

    if (this.phoneInput)
      this.phoneInput.classList.remove("modal-callback__input--error");
    if (this.maskInstance) {
      this.phoneInput.value = "";
      this.maskInstance.previousValue = "";
      this.maskInstance.previousDigits = "";
    }
  }
}

/**
 * ==========================================
 * ГЛАВНЫЙ ПРОЦЕСС (DOMContentLoaded)
 * ==========================================
 */
document.addEventListener("DOMContentLoaded", () => {
  const initBurgerMenu = () => {
    const burgerBtn = document.getElementById("burgerToggle");
    const burgerMenu = document.getElementById("burgerMenu");

    if (!burgerBtn || !burgerMenu) return;

    burgerBtn.addEventListener("click", () => {
      burgerBtn.classList.toggle("header-mb__burger--active");
      burgerMenu.classList.toggle("header-mb__dropdown--open");
    });

    const menuLinks = burgerMenu.querySelectorAll("a");
    menuLinks.forEach((link) => {
      link.addEventListener("click", () => {
        burgerBtn.classList.remove("header-mb__burger--active");
        burgerMenu.classList.remove("header-mb__dropdown--open");
      });
    });
  };

  const initSliders = () => {
    const sliders = document.querySelectorAll("[data-slider]");

    sliders.forEach((slider) => {
      const track = slider.querySelector(".car-service__track");
      const slides = slider.querySelectorAll(".car-service__slide");
      const prevBtn = slider.querySelector('[data-slider-btn="prev"]');
      const nextBtn = slider.querySelector('[data-slider-btn="next"]');

      if (!track || !slides.length || !prevBtn || !nextBtn) return;

      let currentIndex = 0;
      const maxIndex = slides.length - 1;

      const updateSliderPosition = () => {
        track.style.transform = `translateX(-${currentIndex * 100}%)`;
      };

      nextBtn.addEventListener("click", () => {
        currentIndex = currentIndex < maxIndex ? currentIndex + 1 : 0;
        updateSliderPosition();
      });

      prevBtn.addEventListener("click", () => {
        currentIndex = currentIndex > 0 ? currentIndex - 1 : maxIndex;
        updateSliderPosition();
      });

      let startX = 0;
      let endX = 0;

      slider.addEventListener(
        "touchstart",
        (e) => {
          startX = e.touches[0].clientX;
        },
        { passive: true },
      );
      slider.addEventListener(
        "touchend",
        (e) => {
          endX = e.changedTouches[0].clientX;
          const threshold = 50;
          if (startX - endX > threshold) nextBtn.click();
          else if (endX - startX > threshold) prevBtn.click();
        },
        { passive: true },
      );
    });
  };

  const initHybridTabs = () => {
    const tabButtons = document.querySelectorAll("[data-tab]");
    const tabContents = document.querySelectorAll("[data-content]");
    const itemsContainer = document.querySelector(".tabs-wrapper__items");

    if (!tabButtons.length || !tabContents.length || !itemsContainer) return;

    let previousWidth = window.innerWidth;

    const handleDesktopTabs = (activeRoute) => {
      tabButtons.forEach((btn) => {
        btn.classList.toggle(
          "active",
          btn.getAttribute("data-tab") === activeRoute,
        );
      });

      tabContents.forEach((content) => {
        const isCurrent = content.getAttribute("data-content") === activeRoute;
        content.classList.toggle("js-hidden", !isCurrent);
        content.style.maxHeight = isCurrent ? "none" : "0px";

        if (content.parentElement !== itemsContainer) {
          itemsContainer.appendChild(content);
        }
      });
    };

    const handleMobileAccordion = (
      clickedButton,
      { forceOpen = false } = {},
    ) => {
      const targetRoute = clickedButton.getAttribute("data-tab");
      const targetContent = document.querySelector(
        `[data-content="${targetRoute}"]`,
      );
      const isActive = clickedButton.classList.contains("active");

      tabButtons.forEach((btn) => btn.classList.remove("active"));
      tabContents.forEach((content) => {
        content.classList.add("js-hidden");
        content.style.maxHeight = "0px";
      });

      if ((forceOpen || !isActive) && targetContent) {
        clickedButton.classList.add("active");
        clickedButton.after(targetContent);
        targetContent.classList.remove("js-hidden");
        targetContent.style.maxHeight = targetContent.scrollHeight + "px";
      }
    };

    tabButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const isMobile = window.innerWidth <= 576;
        if (isMobile) {
          handleMobileAccordion(button);
        } else {
          handleDesktopTabs(button.getAttribute("data-tab"));
        }
      });
    });

    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const currentWidth = window.innerWidth;
        if (currentWidth === previousWidth) return;
        previousWidth = currentWidth;

        const isMobile = currentWidth <= 576;
        const currentActiveBtn =
          document.querySelector("[data-tab].active") || tabButtons[0];
        const activeRoute = currentActiveBtn.getAttribute("data-tab");

        if (!isMobile) {
          handleDesktopTabs(activeRoute);
        } else {
          tabButtons.forEach((btn) => btn.classList.remove("active"));
          tabContents.forEach((c) => {
            c.classList.add("js-hidden");
            c.style.maxHeight = "0px";
          });

          currentActiveBtn.classList.add("active");
          const targetContent = document.querySelector(
            `[data-content="${activeRoute}"]`,
          );
          if (targetContent) {
            currentActiveBtn.after(targetContent);
            targetContent.classList.remove("js-hidden");
            targetContent.style.maxHeight = targetContent.scrollHeight + "px";
          }
        }
      }, 150);
    });

    const initialActive =
      document.querySelector("[data-tab].active") || tabButtons[0];
    if (window.innerWidth > 576) {
      handleDesktopTabs(initialActive.getAttribute("data-tab"));
    } else {
      handleMobileAccordion(initialActive, { forceOpen: true });
    }
  };

  const initBrandsSlider = () => {
    const slider = document.querySelector("[data-brands-slider]");
    if (!slider) return;

    const track = slider.querySelector(".mark__slider-track");
    const items = slider.querySelectorAll("[data-brands-item]");
    const prevBtn = slider.querySelector('[data-brands-btn="prev"]');
    const nextBtn = slider.querySelector('[data-brands-btn="next"]');

    if (!track || !items.length) return;

    let currentIndex = 0;
    let maxIndex = 0;
    const BREAKPOINT = 576;

    const updateSliderLayout = () => {
      const isMobile = window.innerWidth <= BREAKPOINT;
      const viewportWidth = slider
        .querySelector(".mark__slider-viewport")
        .getBoundingClientRect().width;

      if (isMobile) {
        track.style.display = "flex";
        items.forEach((item) => {
          item.style.width = `${viewportWidth}px`;
          item.style.marginRight = "0px";
        });
        maxIndex = items.length - 1;
      } else {
        track.style.display = "grid";
        const gap = 60;
        const colWidth = (viewportWidth - 2 * gap) / 3;

        track.style.gridTemplateColumns = `repeat(${Math.ceil(items.length / 3)}, ${colWidth}px)`;
        items.forEach((item) => {
          item.style.width = "100%";
        });

        const pagesCount = Math.ceil(items.length / 9);
        maxIndex = pagesCount - 1;
      }
    };

    const updateSliderPosition = () => {
      const isMobile = window.innerWidth <= BREAKPOINT;
      if (isMobile) {
        track.style.transform = `translateX(-${currentIndex * 100}%)`;
      } else {
        const gapOffset = currentIndex * 60;
        track.style.transform = `translateX(calc(-${currentIndex * 100}% - ${gapOffset}px))`;
      }

      if (prevBtn && nextBtn) {
        prevBtn.style.opacity = currentIndex === 0 ? "0.3" : "1";
        prevBtn.style.pointerEvents = currentIndex === 0 ? "none" : "auto";
        nextBtn.style.opacity = currentIndex === maxIndex ? "0.3" : "1";
        nextBtn.style.pointerEvents =
          currentIndex === maxIndex ? "none" : "auto";
      }
    };

    if (nextBtn) {
      const newNextBtn = nextBtn.cloneNode(true);
      nextBtn.parentNode.replaceChild(newNextBtn, nextBtn);
      newNextBtn.addEventListener("click", () => {
        if (currentIndex < maxIndex) {
          currentIndex++;
          updateSliderPosition();
        }
      });
    }

    if (prevBtn) {
      const newPrevBtn = prevBtn.cloneNode(true);
      prevBtn.parentNode.replaceChild(newPrevBtn, prevBtn);
      newPrevBtn.addEventListener("click", () => {
        if (currentIndex > 0) {
          currentIndex--;
          updateSliderPosition();
        }
      });
    }

    let startX = 0;
    let endX = 0;
    slider.addEventListener(
      "touchstart",
      (e) => {
        startX = e.touches[0].clientX;
      },
      { passive: true },
    );
    slider.addEventListener(
      "touchend",
      (e) => {
        endX = e.changedTouches[0].clientX;
        const threshold = 50;
        if (startX - endX > threshold && currentIndex < maxIndex) {
          currentIndex++;
          updateSliderPosition();
        } else if (endX - startX > threshold && currentIndex > 0) {
          currentIndex--;
          updateSliderPosition();
        }
      },
      { passive: true },
    );

    updateSliderLayout();
    updateSliderPosition();

    window.addEventListener("resize", () => {
      updateSliderLayout();
      if (currentIndex > maxIndex) currentIndex = maxIndex;
      updateSliderPosition();
    });
  };

  const initAboutCounters = () => {
    const section = document.querySelector(".about");
    if (!section) return;

    const items = Array.from(section.querySelectorAll(".about__wrapper h3"))
      .map((el) => {
        const rawText = el.textContent.trim();
        const match = rawText.match(/^([^0-9]*)([\d\s]+)(.*)$/);
        if (!match) return null;

        const prefix = match[1] || "";
        const suffix = match[3] || "";
        const target = Number(match[2].replace(/\s/g, ""));
        if (!Number.isFinite(target)) return null;

        return { el, prefix, suffix, target, startValue: 0 };
      })
      .filter(Boolean);

    if (!items.length) return;

    const animateCounters = () => {
      const duration = 1200;
      let startTimestamp = null;

      const update = (timestamp) => {
        if (startTimestamp === null) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);

        items.forEach((item) => {
          const currentValue = Math.round(item.target * progress);
          item.el.textContent = `${item.prefix}${currentValue.toLocaleString("ru-RU")}${item.suffix}`;
        });

        if (progress < 1) {
          requestAnimationFrame(update);
        }
      };

      requestAnimationFrame(update);
    };

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            animateCounters();
            obs.unobserve(entry.target);
          });
        },
        { threshold: 0.25 },
      );

      observer.observe(section);
    } else {
      animateCounters();
    }
  };

  const initDiagnosticsSlider = () => {
    const wrapper = document.querySelector("[data-diag-slider]");
    if (!wrapper) return;

    const slides = wrapper.querySelectorAll("[data-diag-slide]");
    const prevBtn = wrapper.querySelector('[data-diag-btn="prev"]');
    const nextBtn = wrapper.querySelector('[data-diag-btn="next"]');

    if (!slides.length) return;

    let activeIndex = 2;
    const totalSlides = slides.length;

    const updateSliderClasses = () => {
      slides.forEach((slide, index) => {
        slide.classList.remove(
          "js-active",
          "js-prev",
          "js-next",
          "js-far-prev",
          "js-far-next",
        );

        let offset = index - activeIndex;
        if (offset < -2) offset += totalSlides;
        if (offset > 2) offset -= totalSlides;

        if (offset === 0) {
          slide.classList.add("js-active");
        } else if (offset === 1 || offset === -4) {
          slide.classList.add("js-next");
        } else if (offset === -1 || offset === 4) {
          slide.classList.add("js-prev");
        } else if (offset === 2 || offset === -3) {
          slide.classList.add("js-far-next");
        } else if (offset === -2 || offset === 3) {
          slide.classList.add("js-far-prev");
        }
      });
    };

    const moveNext = () => {
      activeIndex = (activeIndex + 1) % totalSlides;
      updateSliderClasses();
    };

    const movePrev = () => {
      activeIndex = (activeIndex - 1 + totalSlides) % totalSlides;
      updateSliderClasses();
    };

    if (nextBtn) {
      const newNext = nextBtn.cloneNode(true);
      nextBtn.parentNode.replaceChild(newNext, nextBtn);
      newNext.addEventListener("click", moveNext);
    }

    if (prevBtn) {
      const newPrev = prevBtn.cloneNode(true);
      prevBtn.parentNode.replaceChild(newPrev, prevBtn);
      newPrev.addEventListener("click", movePrev);
    }

    let startX = 0;
    let endX = 0;
    wrapper.addEventListener(
      "touchstart",
      (e) => {
        startX = e.touches[0].clientX;
      },
      { passive: true },
    );
    wrapper.addEventListener(
      "touchend",
      (e) => {
        endX = e.changedTouches[0].clientX;
        const threshold = 50;
        if (startX - endX > threshold) {
          moveNext();
        } else if (endX - startX > threshold) {
          movePrev();
        }
      },
      { passive: true },
    );

    updateSliderClasses();
  };

  const initWorksSlider = () => {
    const slider = document.querySelector("[data-works-slider]");
    if (!slider) return;

    const track = slider.querySelector("[data-works-track]");
    const slides = slider.querySelectorAll("[data-works-slide]");
    const prevBtn = slider.querySelector('[data-works-btn="prev"]');
    const nextBtn = slider.querySelector('[data-works-btn="next"]');
    const dotsContainer = slider.querySelector("[data-works-dots]");

    if (!track || slides.length === 0) return;

    dotsContainer.innerHTML = "";
    slides.forEach((_, i) => {
      const dot = document.createElement("button");
      dot.classList.add("works__dot");
      if (i === 0) dot.classList.add("works__dot--active");
      dot.setAttribute("data-index", i);
      dot.setAttribute("aria-label", `Слайд ${i + 1}`);
      dotsContainer.appendChild(dot);
    });

    const dots = dotsContainer.querySelectorAll(".works__dot");

    const getItemWidth = () => {
      const slideWidth = slides[0].offsetWidth;
      const gap = parseInt(window.getComputedStyle(track).gap) || 0;
      return slideWidth + gap;
    };

    const updateActiveDot = () => {
      const itemWidth = getItemWidth();
      const index = Math.round(track.scrollLeft / itemWidth);

      dots.forEach((dot) => dot.classList.remove("works__dot--active"));
      if (dots[index]) {
        dots[index].classList.add("works__dot--active");
      }
    };

    track.addEventListener("scroll", () => {
      window.requestAnimationFrame(updateActiveDot);
    });

    dots.forEach((dot, index) => {
      dot.addEventListener("click", () => {
        track.scrollTo({
          left: index * getItemWidth(),
          behavior: "smooth",
        });
      });
    });

    if (prevBtn) {
      const newPrev = prevBtn.cloneNode(true);
      prevBtn.parentNode.replaceChild(newPrev, prevBtn);
      newPrev.addEventListener("click", () => {
        const itemWidth = getItemWidth();
        let currentIndex = Math.round(track.scrollLeft / itemWidth);
        if (currentIndex > 0) {
          track.scrollTo({
            left: (currentIndex - 1) * itemWidth,
            behavior: "smooth",
          });
        }
      });
    }

    if (nextBtn) {
      const newNext = nextBtn.cloneNode(true);
      nextBtn.parentNode.replaceChild(newNext, nextBtn);
      newNext.addEventListener("click", () => {
        const itemWidth = getItemWidth();
        let currentIndex = Math.round(track.scrollLeft / itemWidth);
        if (currentIndex < slides.length - 1) {
          track.scrollTo({
            left: (currentIndex + 1) * itemWidth,
            behavior: "smooth",
          });
        }
      });
    }
  };

  // ==========================================
  // 🔥 ГЛАВНЫЙ ПУЛЬТ УПРАВЛЕНИЯ (ЗАПУСК)
  // ==========================================
  initBurgerMenu();
  initSliders();
  initHybridTabs();
  initBrandsSlider();
  initAboutCounters();
  initDiagnosticsSlider();
  initWorksSlider();

  // Инициализация ООП-классов (Все, что зависит от DOM, запускаем здесь)
  new TeamSlider("[data-team-slider]");
  document
    .querySelectorAll("[data-contact-form]")
    .forEach((form) => new ContactForm(form));

  // 🔥 Инициализация модального окна
  window.modalManagerInstance = new ModalManager();
  new CallbackModalForm("callbackModal");

  // 🔥 Инициализация анимаций при скролле
  new ScrollAnimator();
});

//# sourceMappingURL=main.js.map
