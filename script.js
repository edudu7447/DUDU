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

document.querySelectorAll('.project[data-video] .project-image:not([data-compare-trigger])').forEach((button) => {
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

const comparePanel = document.querySelector('.compare-panel');
if (comparePanel) {
  const reference = comparePanel.querySelector('[data-compare-video="reference"]');
  const finalVideo = comparePanel.querySelector('[data-compare-video="final"]');
  const videos = [reference, finalVideo];
  const seek = comparePanel.querySelector('.compare-seek');
  const playButton = comparePanel.querySelector('[data-compare-play]');
  const clock = comparePanel.querySelector('[data-compare-clock]');
  let syncing = false;
  let comparisonDuration = 43.84;

  const formatTime = (seconds) => {
    const safe = Math.max(0, Math.floor(seconds || 0));
    return `${String(Math.floor(safe / 60)).padStart(2, '0')}:${String(safe % 60).padStart(2, '0')}`;
  };

  function updateComparison(source) {
    const t = source.currentTime || 0;
    if (!syncing) {
      syncing = true;
      for (const video of videos) {
        if (video === source || !Number.isFinite(video.duration) || video.duration <= 0) continue;
        const targetTime = Math.min(t, Math.max(0, video.duration - 0.04));
        if (Math.abs(video.currentTime - targetTime) > 0.35) video.currentTime = targetTime;
      }
      syncing = false;
    }
    seek.value = Math.min(t, comparisonDuration);
    clock.textContent = `${formatTime(t)} / ${formatTime(comparisonDuration)}`;
  }

  for (const video of videos) {
    video.addEventListener('play', () => {
      if (syncing) return;
      syncing = true;
      for (const other of videos) if (other !== video && other.paused && !other.ended) other.play().catch(() => {});
      syncing = false;
      playButton.textContent = 'Ⅱ Pausar ambos';
    });
    video.addEventListener('pause', () => {
      if (syncing || video.ended) return;
      syncing = true;
      for (const other of videos) if (other !== video && !other.paused) other.pause();
      syncing = false;
      playButton.textContent = '▶ Reproducir juntos';
    });
    video.addEventListener('timeupdate', () => updateComparison(video));
    video.addEventListener('seeking', () => updateComparison(video));
    video.addEventListener('loadedmetadata', () => {
      comparisonDuration = Math.max(...videos.map((item) => Number.isFinite(item.duration) ? item.duration : 0));
      seek.max = comparisonDuration;
      clock.textContent = `${formatTime(Math.min(reference.currentTime, finalVideo.currentTime))} / ${formatTime(comparisonDuration)}`;
    });
    video.addEventListener('ended', () => { playButton.textContent = '▶ Reproducir juntos'; });
  }

  async function playTogether() {
    if (videos.some((video) => video.ended || video.currentTime >= video.duration - 0.05)) {
      for (const video of videos) video.currentTime = 0;
    }
    await Promise.all(videos.map((video) => video.play().catch(() => {})));
    playButton.textContent = 'Ⅱ Pausar ambos';
  }

  playButton.addEventListener('click', async () => {
    if (videos.some((video) => !video.paused)) {
      for (const video of videos) video.pause();
      return;
    }
    await playTogether();
  });
  comparePanel.querySelector('[data-compare-reset]').addEventListener('click', () => {
    for (const video of videos) { video.pause(); video.currentTime = 0; }
    seek.value = 0;
    clock.textContent = `00:00 / ${formatTime(comparisonDuration)}`;
    playButton.textContent = '▶ Reproducir juntos';
  });
  seek.addEventListener('input', () => {
    const t = Number(seek.value);
    syncing = true;
    for (const video of videos) {
      if (Number.isFinite(video.duration) && video.duration > 0) video.currentTime = Math.min(t, video.duration - 0.04);
    }
    syncing = false;
    clock.textContent = `${formatTime(t)} / ${formatTime(comparisonDuration)}`;
  });
}

function toggleCompare(button) {
  const panel = document.querySelector('.compare-panel');
  const open = panel.classList.toggle('open');
  document.querySelectorAll('[data-compare-toggle]').forEach((item) => {
    item.setAttribute('aria-expanded', String(open));
    item.querySelector('span').textContent = open ? '－' : '＋';
  });
  if (open) panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

document.querySelectorAll('[data-compare-toggle], [data-compare-trigger]').forEach((button) => {
  button.addEventListener('click', () => toggleCompare(button));
});

document.querySelectorAll('[data-process]').forEach((button) => {
  button.addEventListener('click', () => {
    const panel = button.nextElementSibling;
    const open = panel.classList.toggle('open');
    button.querySelector('span').textContent = open ? '－' : '＋';
    button.firstChild.textContent = open ? 'Ocultar referencia Blender ' : 'Ver referencia Blender ';
  });
});

