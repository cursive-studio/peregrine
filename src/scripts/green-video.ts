// Plays the Peregreen meadow loop only while on screen.
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!prefersReducedMotion) {
  document.querySelectorAll<HTMLVideoElement>("[data-green-video]").forEach((video) => {
    new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { rootMargin: "200px 0px" },
    ).observe(video);
  });
}
