const portraits = [...document.querySelectorAll('.face')];
const deck = document.querySelector('.deck');
let front = 0;
function deal(step) {
  front = (front + step + portraits.length) % portraits.length;
  portraits.forEach((card,i) => {
    const pos = (i - front + portraits.length) % portraits.length;
    card.dataset.pos = pos;
    card.setAttribute('aria-hidden',pos !== 0);
  });
  deck.querySelector('span').textContent = String(front+1).padStart(2,'0');
}
deal(0);
deck.querySelectorAll('button').forEach((btn,i) => btn.onclick = () => deal(i ? 1 : -1));
const fan = deck.querySelector('.fan');
let startX;
fan.onpointerdown = e => { startX = e.clientX; fan.setPointerCapture(e.pointerId); };
fan.onpointerup = e => deal(e.clientX-startX>35 ? -1 : 1);
const menu = document.querySelector('.menu');
function toggle(open) {
  menu.setAttribute('aria-expanded',open);
  menu.textContent = open ? '×' : '☰';
  document.querySelector('header').classList.toggle('open',open);
}
document.addEventListener('click',e => toggle(e.target===menu && menu.getAttribute('aria-expanded')==='false'));
document.addEventListener('keydown',e => { if (e.key==='Escape') toggle(false); });
const choices = [...document.querySelectorAll('article')];
function selectEvent(index) {
  choices.forEach((item,i) => item.querySelector('button').setAttribute('aria-expanded',i===index));
  document.querySelector('.event-image img').src = choices[index].querySelector('img').src;
}
choices.forEach((item,i) => item.querySelector('button').onclick = () => selectEvent(i));
document.querySelectorAll('nav a[href="#events"]').forEach((link,i) => link.onclick=()=>selectEvent(i));
selectEvent(0);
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
const film = document.querySelector('.film');
const slides = Array.from(film.querySelectorAll('.slide'));
const photo = document.querySelector('#photo');
const fullImage = photo.querySelector('img');
const counter = photo.querySelector('.gallery-nav span');
let currentPhoto = 0;

function showPhoto(index) {
  currentPhoto = (index + slides.length) % slides.length;
  const image = slides[currentPhoto].querySelector('img');
  fullImage.src = image.src;
  fullImage.alt = image.alt;
  counter.textContent = (currentPhoto + 1) + ' / ' + slides.length;
}
slides.forEach((slide, index) => slide.addEventListener('click', () => {
  showPhoto(index);
  photo.showModal();
}));
function moveFilm(direction) {
  const x = film.scrollLeft;
  const end = film.scrollWidth - film.clientWidth;
  const stops = slides.map(slide => slide.offsetLeft);
  const target = direction > 0
    ? (x >= end - 2 ? 0 : stops.find(left => left > x + 2) ?? end)
    : (x <= 2 ? end : stops.reverse().find(left => left < x - 2) ?? 0);
  film.scrollTo({left: target, behavior: 'instant'});
}
for (const [selector, delta] of [['.prev', -1], ['.next', 1]]) {
  document.querySelector('.gallery ' + selector).onclick = () => moveFilm(delta);
  photo.querySelector(selector).onclick = () => showPhoto(currentPhoto + delta);
}
photo.querySelector('.photo-close').onclick = () => photo.close();
photo.onkeydown = e => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault();
    showPhoto(currentPhoto + (e.key === 'ArrowRight' ? 1 : -1));
  }
};
let touchX;
fullImage.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, {passive:true});
fullImage.addEventListener('touchend', e => {
  const distance = e.changedTouches[0].clientX - touchX;
  if (Math.abs(distance) > 45) showPhoto(currentPhoto + (distance < 0 ? 1 : -1));
});
