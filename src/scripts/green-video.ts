// Plays the Peregreen meadow loop only while on screen, with a pause toggle.
// Each [data-green-video] pairs with the [data-green-toggle] in the same section.
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

document.querySelectorAll<HTMLVideoElement>("[data-green-video]").forEach((video) => {
  const toggle = video.closest("section")?.querySelector<HTMLButtonElement>("[data-green-toggle]");
  if (!toggle) return;

  const pauseIcon = toggle.querySelector("[data-icon='pause']");
  const playIcon = toggle.querySelector("[data-icon='play']");
  let pausedByUser = prefersReducedMotion;

  const sync = () => {
    const showPlay = pausedByUser || video.paused;
    toggle.setAttribute("aria-label", showPlay ? "Play video" : "Pause video");
    pauseIcon?.classList.toggle("hidden", showPlay);
    playIcon?.classList.toggle("hidden", !showPlay);
  };

  video.addEventListener("play", sync);
  video.addEventListener("pause", sync);
  toggle.addEventListener("click", () => {
    pausedByUser = !pausedByUser;
    if (pausedByUser) video.pause();
    else video.play().catch(sync);
    sync();
  });

  new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting && !pausedByUser) video.play().catch(sync);
      else if (!entry.isIntersecting) video.pause();
    },
    { rootMargin: "200px 0px" },
  ).observe(video);

  sync();
});
