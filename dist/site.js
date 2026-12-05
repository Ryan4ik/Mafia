const dialog = document.querySelector('#video');
const player = document.querySelector('#player');
const original = document.querySelector('#original');
for (const button of document.querySelectorAll('[data-clip]')) {
  button.addEventListener('click', () => {
    const id = '456239' + button.dataset.clip;
    original.href = 'https://vk.ru/clip-218786974_' + id;
    const frame = document.createElement('iframe');
    frame.title = 'Клип ВКонтакте — ' + button.textContent.trim();
    frame.allow = 'autoplay; fullscreen; picture-in-picture';
    frame.allowFullscreen = true;
    frame.src = 'https://vk.com/video_ext.php?oid=-218786974&id=' + id + '&autoplay=1';
    player.replaceChildren(frame);
    dialog.showModal();
  });
}
document.querySelector('#close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
dialog.addEventListener('close', () => player.replaceChildren());
