const dialog = document.querySelector('#video');
const player = document.querySelector('#player');
const original = document.querySelector('#original');
const sound = document.querySelector('#sound');
let controller;

function enableSound() {
  if (!controller) return;
  controller.unmute();
  if (!controller.getVolume()) controller.setVolume(0.7);
  controller.play();
}
sound.addEventListener('click', enableSound);

for (const button of document.querySelectorAll('[data-clip]')) {
  button.addEventListener('click', () => {
    const id = '456239' + button.dataset.clip;
    original.href = 'https://vk.ru/clip-218786974_' + id;
    const frame = document.createElement('iframe');
    frame.title = 'Клип ВКонтакте — ' + button.textContent.trim();
    frame.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
    frame.allowFullscreen = true;
    frame.src = 'https://vk.com/video_ext.php?oid=-218786974&id=' + id + '&js_api=1&muted=0&autoplay=0';
    function connect() {
      if (controller || !dialog.open || !frame.isConnected || !window.VK?.VideoPlayer) return;
      controller = window.VK.VideoPlayer(frame);
      controller.on('inited', enableSound);
      controller.on('autoplaySoundProhibited', () => { sound.hidden = false; });
      controller.on('started', state => { sound.hidden = !state.muted && state.volume > 0; });
      controller.on('volumechange', state => { sound.hidden = !state.muted && state.volume > 0; });
    }
    frame.addEventListener('load', connect, { once: true });
    document.querySelector('script[src*="videoplayer.js"]').addEventListener('load', connect, { once: true });
    player.replaceChildren(frame);
    dialog.showModal();
  });
}
document.querySelector('#close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
dialog.addEventListener('close', () => {
  controller?.destroy();
  controller = undefined;
  sound.hidden = true;
  player.replaceChildren();
});
