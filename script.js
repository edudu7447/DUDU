const dialog = document.querySelector('.video-dialog');
const player = dialog.querySelector('video');
const header = document.querySelector('.topbar');
const brand = document.querySelector('.brand');
let scrollQueued = false;

function updateScrollMotion() {
  const progress = Math.min(window.scrollY / 420, 1);
  brand.style.setProperty('--logo-shift', `${progress * 13}px`);
  brand.style.setProperty('--logo-scale', `${1 - progress * 0.13}`);
  header.classList.toggle('scrolled', window.scrollY > 24);
  scrollQueued = false;
}

window.addEventListener('scroll', () => {
  if (scrollQueued) return;
  scrollQueued = true;
  window.requestAnimationFrame(updateScrollMotion);
}, { passive: true });
updateScrollMotion();

document.querySelectorAll('.project[data-video] .project-image').forEach((button) => {
  button.addEventListener('click', () => {
    const project = button.closest('.project');
    player.src = project.dataset.video;
    player.poster = project.dataset.poster;
    dialog.showModal();
    player.play().catch(() => {});
  });
});

function closePlayer() {
  player.pause();
  player.removeAttribute('src');
  player.load();
  dialog.close();
}

dialog.querySelector('.dialog-close').addEventListener('click', closePlayer);
dialog.addEventListener('click', (event) => {
  if (event.target === dialog) closePlayer();
});
dialog.addEventListener('close', () => {
  player.pause();
  player.removeAttribute('src');
  player.load();
});

document.querySelectorAll('[data-process]').forEach((button) => {
  button.addEventListener('click', () => {
    const panel = button.nextElementSibling;
    const open = panel.classList.toggle('open');
    button.querySelector('span').textContent = open ? '－' : '＋';
    button.firstChild.textContent = open ? 'Ocultar referencia Blender ' : 'Ver referencia Blender ';
  });
});

