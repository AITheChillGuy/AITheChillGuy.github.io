/* Keep playback under the visitor's control, and play one film at a time. */
(() => {
  const films = [...document.querySelectorAll('.cw-video')];
  for (const film of films) {
    film.addEventListener('play', () => {
      for (const other of films) if (other !== film) other.pause();
    });
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) for (const film of films) film.pause();
  });
})();
