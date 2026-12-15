const exhibit = document.querySelector('[data-ward-viewer]');
const model = exhibit.querySelector('model-viewer');
const fallback = exhibit.querySelector('.hayat-model-fallback');
const status = exhibit.querySelector('[data-ward-status]');
const actions = exhibit.querySelector('[data-ward-actions]');
const help = exhibit.querySelector('#hayat-model-help');
const roofButton = exhibit.querySelector('[data-ward-roof]');
const resetButton = exhibit.querySelector('[data-ward-reset]');
const initialOrbit = model.getAttribute('camera-orbit');
const initialFov = model.getAttribute('field-of-view');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

let tentOpen = true;
let openingTime = 0;
let frameId;

function showStatus(message) {
  status.textContent = message;
  status.hidden = !message;
}

function showFallback() {
  cancelAnimationFrame(frameId);
  exhibit.classList.remove('is-ready');
  model.setAttribute('aria-hidden', 'true');
  fallback.removeAttribute('aria-hidden');
  actions.hidden = true;
  help.hidden = true;
  showStatus('The 3D view could not load. Showing the field ward render.');
}

function moveRoof(open) {
  cancelAnimationFrame(frameId);
  const from = model.currentTime;
  const to = open ? openingTime : 0;
  tentOpen = open;
  roofButton.textContent = open ? 'Close tent' : 'Open tent';

  if (reducedMotion.matches || Math.abs(to - from) < .001) {
    model.currentTime = to;
    return;
  }

  const start = performance.now();
  const duration = Math.max(180, 960 * Math.abs(to - from) / openingTime);
  function animate(now) {
    const t = Math.min(1, (now - start) / duration);
    const eased = t * t * (3 - 2 * t);
    model.currentTime = from + (to - from) * eased;
    if (t < 1) frameId = requestAnimationFrame(animate);
  }
  frameId = requestAnimationFrame(animate);
}

model.addEventListener('load', () => {
  model.pause();
  // Stop just short of the loop boundary, where the animation starts closing again.
  openingTime = Math.max(0, model.duration - .001);
  if (openingTime) model.currentTime = openingTime;
  roofButton.hidden = !openingTime;
  exhibit.classList.add('is-ready');
  model.removeAttribute('aria-hidden');
  fallback.setAttribute('aria-hidden', 'true');
  actions.hidden = false;
  help.hidden = false;
  showStatus('');
});

model.addEventListener('error', showFallback);
roofButton.addEventListener('click', () => moveRoof(!tentOpen));
resetButton.addEventListener('click', async () => {
  // Reapply the camera goals even if the attribute still holds the original
  // value after a visitor uses the orbit controls.
  model.cameraOrbit = model.cameraOrbit === initialOrbit ? initialOrbit + ' ' : initialOrbit;
  model.fieldOfView = model.fieldOfView === initialFov ? initialFov + ' ' : initialFov;
  await model.updateComplete;
  if (reducedMotion.matches) model.jumpCameraToGoal();
});

showStatus('Loading the 3D model…');
import('./assets/vendor/model-viewer-3.5.0.min.js').catch(showFallback);
