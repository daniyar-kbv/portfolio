import { createBannerCarousel } from './carousel';
import { createProjectVideoPlayback } from './playback';
import { createProjectLightboxDialog } from './lightbox';
import {
  collectProjectMediaElements,
  collectProjectMediaSlides,
} from './helpers';
import type { ProjectMediaState } from './helpers';

export function initializeProjectMediaLightbox() {
  const syncPlayback = createProjectVideoPlayback();
  const lightboxes = Array.from(document.querySelectorAll<HTMLElement>('[data-project-lightbox]'));

  for (const lightbox of lightboxes) {
    const elements = collectProjectMediaElements(lightbox);
    if (!elements) continue;

    const slides = collectProjectMediaSlides(elements.openButtons);
    const state: ProjectMediaState = { activeIndex: 0 };
    const carousel = createBannerCarousel({ elements, slides, state, syncPlayback });
    const dialog = createProjectLightboxDialog({ elements, slides, state, syncPlayback });

    for (const [index, openButton] of elements.openButtons.entries()) {
      openButton.addEventListener('click', (event) => {
        if (carousel.shouldSuppressOpen()) {
          event.preventDefault();
          return;
        }

        carousel.updateActiveBanner(index);
        dialog.openDialog();
      });
    }

    dialog.initialize();
    carousel.initialize();
  }
}
