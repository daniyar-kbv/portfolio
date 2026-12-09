import type { ProjectMediaElements, ProjectMediaSlide, ProjectMediaState } from './helpers';

interface BannerCarouselOptions {
  elements: ProjectMediaElements;
  slides: ProjectMediaSlide[];
  state: ProjectMediaState;
  syncPlayback: () => void;
}

export function createBannerCarousel({ elements, slides, state, syncPlayback }: BannerCarouselOptions) {
  const {
    viewport,
    track,
    previousButton,
    nextButton,
    dots,
  } = elements;
  const hasMultipleSlides = slides.length > 1;
  let pointerStartX = 0;
  let pointerStartY = 0;
  let suppressOpenUntil = 0;

  const updateActiveBanner = (nextIndex: number) => {
    if (slides.length === 0) return;

    state.activeIndex = (nextIndex + slides.length) % slides.length;

    if (track) {
      track.style.transform = `translate3d(${-state.activeIndex * 100}%, 0, 0)`;
    }

    slides.forEach((slide, index) => {
      const isActive = index === state.activeIndex;
      slide.button.tabIndex = isActive ? 0 : -1;
      slide.button.setAttribute('aria-hidden', String(!isActive));
    });

    dots.forEach((dot, index) => {
      dot.setAttribute('aria-current', String(index === state.activeIndex));
    });

    syncPlayback();
  };

  const showPreviousBanner = () => {
    updateActiveBanner(state.activeIndex - 1);
  };

  const showNextBanner = () => {
    updateActiveBanner(state.activeIndex + 1);
  };

  const shouldSuppressOpen = () => Date.now() < suppressOpenUntil;

  const bindEvents = () => {
    previousButton?.addEventListener('click', showPreviousBanner);
    nextButton?.addEventListener('click', showNextBanner);

    for (const dot of dots) {
      dot.addEventListener('click', () => {
        updateActiveBanner(Number(dot.dataset.bannerIndex ?? 0));
      });
    }

    viewport?.addEventListener('pointerdown', (event) => {
      pointerStartX = event.clientX;
      pointerStartY = event.clientY;
    });

    viewport?.addEventListener('pointerup', (event) => {
      if (!hasMultipleSlides) return;

      const deltaX = event.clientX - pointerStartX;
      const deltaY = event.clientY - pointerStartY;

      if (Math.abs(deltaX) < 44 || Math.abs(deltaX) < Math.abs(deltaY)) {
        return;
      }

      suppressOpenUntil = Date.now() + 350;

      if (deltaX < 0) {
        showNextBanner();
      } else {
        showPreviousBanner();
      }
    });
  };

  const initialize = () => {
    bindEvents();
    updateActiveBanner(0);
  };

  return {
    initialize,
    updateActiveBanner,
    shouldSuppressOpen,
  };
}
