// The hero, walkthrough and fullscreen viewer can show the same video.
// Give playback to one surface and leave native fullscreen controls in charge
// until that surface or the visitor's motion preference changes.
export function createProjectVideoPlayback() {
  const inline = Array.from(document.querySelectorAll<HTMLVideoElement>(
    'video[data-parallax-image], video[data-banner-media]',
  ));
  if (!inline.length) return () => {};

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const visibility = new Map<HTMLVideoElement, number>();
  let selected: HTMLVideoElement | null = null;

  function sync() {
    let next: HTMLVideoElement | null = null;
    if (!document.hidden) {
      const dialog = document.querySelector<HTMLDialogElement>('dialog[data-lightbox-dialog][open]');
      if (dialog) {
        next = dialog.querySelector<HTMLVideoElement>('video[data-lightbox-video]:not([hidden])');
      } else {
        let highestRatio = 0;
        for (const video of inline) {
          const ratio = visibility.get(video) ?? 0;
          if (ratio > highestRatio && !video.closest('[aria-hidden="true"]')) {
            next = video;
            highestRatio = ratio;
          }
        }
      }
    }
    if (next === selected) return;
    selected?.pause();
    selected = next;
    if (selected && !motion.matches) void selected.play().catch(() => {});
  }

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) visibility.set(entry.target as HTMLVideoElement, entry.intersectionRatio);
    sync();
  }, { threshold: [0, 0.01, 0.25, 0.5, 0.75, 1] });
  inline.forEach(video => observer.observe(video));
  document.addEventListener('visibilitychange', sync);
  motion.addEventListener('change', () => {
    selected?.pause();
    selected = null;
    sync();
  });
  return sync;
}
