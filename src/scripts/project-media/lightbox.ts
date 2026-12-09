import type { ProjectMediaElements, ProjectMediaSlide, ProjectMediaState } from './helpers';

interface ProjectLightboxDialogOptions {
  elements: ProjectMediaElements;
  slides: ProjectMediaSlide[];
  state: ProjectMediaState;
  syncPlayback: () => void;
}

const minScale = 1;
const maxScale = 4;
const zoomStep = 0.25;
const panStep = 48;
// Arrow keys move the view toward the requested edge of the image.
const panDirections: Record<string, [number, number]> = {
  ArrowLeft: [1, 0],
  ArrowRight: [-1, 0],
  ArrowUp: [0, 1],
  ArrowDown: [0, -1],
};

export function createProjectLightboxDialog({
  elements,
  slides,
  state,
  syncPlayback,
}: ProjectLightboxDialogOptions) {
  const {
    dialog,
    closeButton,
    zoomInButton,
    zoomOutButton,
    resetButton,
    imageControls,
    stage,
    image,
    video,
  } = elements;
  let scale = minScale;
  let offsetX = 0;
  let offsetY = 0;
  let isDragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let startOffsetX = 0;
  let startOffsetY = 0;
  let opening = 0;

  const updateTransform = () => {
    if (image.hidden) {
      stage.classList.remove('is-zoomed');
      return;
    }

    const maxX = image.offsetWidth * (scale - 1) / 2;
    const maxY = image.offsetHeight * (scale - 1) / 2;
    offsetX = Math.max(-maxX, Math.min(maxX, offsetX));
    offsetY = Math.max(-maxY, Math.min(maxY, offsetY));

    image.style.transform = `translate3d(${offsetX}px, ${offsetY}px, 0) scale(${scale})`;
    stage.classList.toggle('is-zoomed', scale > minScale);
  };

  const resetZoom = () => {
    scale = minScale;
    offsetX = 0;
    offsetY = 0;
    updateTransform();
  };

  const syncLightboxMedia = () => {
    const activeSlide = slides[state.activeIndex];
    const isVideo = activeSlide?.type === 'video';

    image.hidden = isVideo;
    video.hidden = !isVideo;
    stage.classList.toggle('is-video', isVideo);
    imageControls.forEach((control) => {
      control.hidden = isVideo;
    });

    if (isVideo) {
      image.removeAttribute('src');
      video.src = activeSlide.src;
      video.setAttribute('aria-label', activeSlide.alt);
      return;
    }

    video.pause();
    video.removeAttribute('src');

    if (activeSlide?.src) {
      image.src = activeSlide.src;
    }

    if (activeSlide?.alt) {
      image.alt = activeSlide.alt;
    }
  };

  const zoomBy = (delta: number) => {
    scale = Math.min(maxScale, Math.max(minScale, Number((scale + delta).toFixed(2))));
    updateTransform();
  };

  const closeDialog = () => {
    if (typeof dialog.close === 'function') {
      dialog.close();
    } else {
      dialog.removeAttribute('open');
      document.documentElement.classList.remove('lightbox-open');
      syncPlayback();
    }
  };

  const openDialog = () => {
    const currentOpening = ++opening;
    dialog.classList.remove('media-ready');
    document.documentElement.classList.add('lightbox-open');

    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }

    syncLightboxMedia();
    syncPlayback();
    resetZoom();
    closeButton.focus();

    if (image.hidden) {
      dialog.classList.add('media-ready');
    } else {
      // Start the visible fade after the full-resolution banner can be painted.
      const reveal = () => {
        if (dialog.open && opening === currentOpening) dialog.classList.add('media-ready');
      };
      image.decode().then(reveal, reveal);
    }
  };

  const bindEvents = () => {
    closeButton.addEventListener('click', closeDialog);
    zoomInButton.addEventListener('click', () => zoomBy(zoomStep));
    zoomOutButton.addEventListener('click', () => zoomBy(-zoomStep));
    resetButton.addEventListener('click', resetZoom);

    dialog.addEventListener('keydown', (event) => {
      if (image.hidden || scale <= minScale || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const direction = panDirections[event.key];
      if (!direction) return;

      event.preventDefault();
      offsetX += direction[0] * panStep;
      offsetY += direction[1] * panStep;
      updateTransform();
    });

    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) {
        closeDialog();
      }
    });

    dialog.addEventListener('close', () => {
      document.documentElement.classList.remove('lightbox-open');
      video.pause();
      slides[state.activeIndex]?.button.focus();
      syncPlayback();
    });

    dialog.addEventListener('cancel', () => {
      document.documentElement.classList.remove('lightbox-open');
      video.pause();
    });

    stage.addEventListener(
      'wheel',
      (event) => {
        if (image.hidden) return;

        event.preventDefault();
        zoomBy(event.deltaY < 0 ? zoomStep : -zoomStep);
      },
      { passive: false },
    );

    stage.addEventListener('dblclick', () => {
      if (image.hidden) return;

      if (scale > minScale) {
        resetZoom();
      } else {
        scale = 2;
        updateTransform();
      }
    });

    stage.addEventListener('pointerdown', (event) => {
      if (image.hidden) return;
      if (scale <= minScale) return;

      isDragging = true;
      dragStartX = event.clientX;
      dragStartY = event.clientY;
      startOffsetX = offsetX;
      startOffsetY = offsetY;
      stage.classList.add('is-dragging');
      stage.setPointerCapture(event.pointerId);
    });

    stage.addEventListener('pointermove', (event) => {
      if (!isDragging) return;

      offsetX = startOffsetX + event.clientX - dragStartX;
      offsetY = startOffsetY + event.clientY - dragStartY;
      updateTransform();
    });

    const stopDragging = (event: PointerEvent) => {
      if (!isDragging) return;

      isDragging = false;
      stage.classList.remove('is-dragging');

      if (stage.hasPointerCapture(event.pointerId)) {
        stage.releasePointerCapture(event.pointerId);
      }
    };

    stage.addEventListener('pointerup', stopDragging);
    stage.addEventListener('pointercancel', stopDragging);
  };

  const initialize = () => {
    bindEvents();
  };

  return {
    initialize,
    openDialog,
  };
}
