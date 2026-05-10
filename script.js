const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

// Hide loader
window.addEventListener('load', () => {
  const loader = $('#loader');
  if (!loader) return;
  loader.style.opacity = '0';
  loader.style.transition = 'opacity .5s ease';
  setTimeout(() => loader.remove(), 550);
});

// Scroll buttons
$$('[data-scroll]').forEach(btn => {
  btn.addEventListener('click', () => {
    const target = document.querySelector(btn.getAttribute('data-scroll'));
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

// Year
$('#year').textContent = new Date().getFullYear();

// Countdown (tanggal anniversary: 240925 -> 24-09-2025)
const anniversaryDate = new Date('2025-09-24T00:00:00');

function pad2(n){return String(n).padStart(2,'0')}
function renderCountdown(diff){
  const totalSeconds = Math.max(0, Math.floor(diff / 1000));
  const days = Math.floor(totalSeconds / (3600*24));
  const hours = Math.floor((totalSeconds % (3600*24)) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = Math.floor(totalSeconds % 60);

  const el = $('#countdown');
  if (!el) return;
  el.innerHTML = `
    <div class="count-item"><span>${pad2(days)}</span><span>D</span></div>
    <div class="count-item"><span>${pad2(hours)}</span><span>H</span></div>
    <div class="count-item"><span>${pad2(minutes)}</span><span>M</span></div>
    <div class="count-item"><span>${pad2(seconds)}</span><span>S</span></div>
  `;
}

function startCountdown(){
  const now = new Date();
  let next = new Date(anniversaryDate);
  if (next.getTime() < now.getTime()) {
    // If already passed, set to next year
    next = new Date(anniversaryDate);
    next.setFullYear(now.getFullYear() + 1);
  }

  function tick(){
    const diff = next.getTime() - new Date().getTime();
    renderCountdown(diff);
    if (diff <= 0) return; 
    requestAnimationFrame(() => {});
  }

  tick();
  setInterval(tick, 1000);
}
startCountdown();

// Swiper (Gallery) + tambah/hapus menggunakan localStorage
const LS_GALLERY_KEY = 'gallery_items_v1';

function safeParseJSON(str, fallback){
  try { return JSON.parse(str); } catch { return fallback; }
}

const defaultGallery = [
  {
    title: 'Momen pertama kita',
    image: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=900&h=600&fit=crop',
  },
  {
    title: 'Liburan romantis',
    image: 'https://images.unsplash.com/photo-1520975958225-0b4c4bbdbd7e?w=900&h=600&fit=crop',
  },
  {
    title: 'Anniversary dinner',
    image: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=900&h=600&fit=crop',
  },
  {
    title: 'Daily moments',
    image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=900&h=600&fit=crop',
  },
];

function getGalleryItems(){
  const raw = localStorage.getItem(LS_GALLERY_KEY);
  if (!raw) return [...defaultGallery];
  const arr = safeParseJSON(raw, []);
  if (!Array.isArray(arr) || arr.length === 0) return [...defaultGallery];
  // sanitize
  return arr
    .filter(x => x && typeof x.title === 'string' && typeof x.image === 'string')
    .map(x => ({ title: x.title, image: x.image }));
}

function setGalleryItems(items){
  localStorage.setItem(LS_GALLERY_KEY, JSON.stringify(items));
}

function renderGallery(){
  const wrapper = $('#galleryWrapper');
  const list = $('#galleryAdminList');
  if (!wrapper || !list) return;

  const items = getGalleryItems();

  // Slides
  wrapper.innerHTML = items.map((it, i) => `
    <div class="swiper-slide">
      <img src="${it.image}" alt="${escapeHtml(it.title)}">
      <div class="slide-caption">${escapeHtml(it.title)}</div>
    </div>
  `).join('');

  // Admin list
  list.innerHTML = items.map((it, i) => `
    <div class="gallery-admin-item">
      <img src="${it.image}" alt="${escapeHtml(it.title)}" />
      <div class="meta">
        <div class="t" title="${escapeHtml(it.title)}">${escapeHtml(it.title)}</div>
        <div style="font-size:12px;color:rgba(255,255,255,.7)">#${i+1}</div>
      </div>
      <button type="button" data-del="${i}">Hapus</button>
    </div>
  `).join('');

  // attach delete handlers
  $$('#galleryAdminList [data-del]').forEach(btn => {
    btn.addEventListener('click', () => {
      const index = Number(btn.getAttribute('data-del'));
      const current = getGalleryItems();
      if (Number.isNaN(index) || index < 0 || index >= current.length) return;
      current.splice(index, 1);
      setGalleryItems(current);
      renderGallery();
      if (window.__gallerySwiper) window.__gallerySwiper.update();
    });
  });
}

function escapeHtml(str){
  return String(str)
    .replaceAll('&','&amp;')
    .replaceAll('<','<')
    .replaceAll('>','>')
    .replaceAll('"','"')
    .replaceAll("'",'&#039;');
}


function initGalleryAdmin(){
  const addBtn = $('#addGal');
  const titleEl = $('#galTitle');
  const imgEl = $('#galImage');
  if (!addBtn || !titleEl || !imgEl) return;

  addBtn.addEventListener('click', () => {
    const title = titleEl.value.trim();
    const image = imgEl.value.trim();
    if (!title || !image) {
      alert('Isi judul foto dan URL gambar terlebih dahulu.');
      return;
    }
    const items = getGalleryItems();
    items.push({ title, image });
    setGalleryItems(items);
    titleEl.value = '';
    imgEl.value = '';
    renderGallery();
    if (window.__gallerySwiper) window.__gallerySwiper.update();
  });
}

// init + swiper
if (window.Swiper) {
  renderGallery();
  initGalleryAdmin();

  window.__gallerySwiper = new Swiper('#gallerySwiper', {
    loop: true,
    autoplay: { delay: 3500, disableOnInteraction: false },
    pagination: { el: '.swiper-pagination', clickable: true },
    navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
  });

  new Swiper('.quote-swiper', {
    loop: true,
    autoplay: { delay: 4200, disableOnInteraction: false },
    speed: 600,
  });
}

// Music player
const audio = $('#bgMusic');

const playBtn = $('#playBtn');
const prevBtn = $('#prevBtn');
const nextBtn = $('#nextBtn');
const volBtn = $('#volBtn');
const progressEl = $('#musicProgress');
const playIcon = playBtn ? playBtn.querySelector('i') : null;

let tracks = [
  {
    title: 'Hidup untukmu',
    artist: '— Artist: Noah',
    src: 'https://www.dropbox.com/scl/fi/0rj05owo8juzettvupm01/NOAH-Hidup-Untukmu-Mati-Tanpamu-Official-Audio-320-Kbps.mp3?rlkey=yhifqmxrltzd73agvb10p8ejf&st=nva7gsav&dl=1',

  },
  {
    title: 'Kasih Putih',
    artist: '— Artist: Gleen Fredly',
    src: 'https://www.dropbox.com/scl/fi/gg7hrgyxawu8rcqsnsi78/Glenn-Fredly-Kasih-Putih-320-Kbps.mp3?rlkey=rr85l8gbvcstc7c3l0yr81wm9&st=6dmd28pu&dl=1',

  },
  {
    title: 'Meski Takkan Selalu Indah',
    artist: '— Artist: Adiw',
    src: 'https://www.dropbox.com/scl/fi/afiizijpqbypov8qyz1ld/Adiw-Meski-Takkan-Selalu-Indah-Official-Music-Video-320-Kbps.mp3?rlkey=u4opibnwh9mo2teme5uxzt9jt&st=0o842wgb&dl=1',

  }
];



let idx = 0;
let isPlaying = false;

function setTrack(i){
  idx = (i + tracks.length) % tracks.length;
  const t = tracks[idx];
  $('#musicTitle').textContent = t.title;
  $('#musicArtist').textContent = t.artist + ' •';

  audio.src = t.src;
  audio.load();
}
setTrack(0);

function setPlayState(playing){
  isPlaying = playing;
  if (!playIcon) return;
  playIcon.classList.toggle('fa-play', !playing);
  playIcon.classList.toggle('fa-pause', playing);
}

async function play(){
  try{
    await audio.play();
    setPlayState(true);
    if (playIcon) playIcon.classList.add('fa-pause');
    // Start visualizer animation is CSS always, but we keep logic for progress.
  }catch(e){
    // Autoplay blocked: user must click
    setPlayState(false);
  }
}

function pause(){
  audio.pause();
  setPlayState(false);
}

playBtn?.addEventListener('click', async () => {
  if (!audio) return;
  if (isPlaying) pause();
  else await play();
});

// lagu choices
$$('.btn-music-choice').forEach(btn => {
  btn.addEventListener('click', () => {
    const i = Number(btn.getAttribute('data-track'));
    if (Number.isNaN(i)) return;
    setTrack(i);
    play();
  });
});


prevBtn?.addEventListener('click', () => {
  setTrack(idx - 1);
  play();
});

nextBtn?.addEventListener('click', () => {
  setTrack(idx + 1);
  play();
});

volBtn?.addEventListener('click', () => {
  if (!audio) return;
  if (audio.muted) {
    audio.muted = false;
    volBtn.querySelector('i')?.classList.remove('fa-volume-xmark');
  } else {
    audio.muted = true;
    volBtn.querySelector('i')?.classList.add('fa-volume-xmark');
  }
});

audio?.addEventListener('timeupdate', () => {
  if (!audio.duration) return;
  const p = (audio.currentTime / audio.duration) * 100;
  progressEl.style.width = p + '%';
});

audio?.addEventListener('ended', () => {
  // Since loop is true, ended may not fire as expected; keep a fallback.
  setTrack(idx + 1);
});

// Canvas floating hearts
const canvas = $('#heartsCanvas');
const ctx = canvas?.getContext('2d');
let w = 0, h = 0;

function resize(){
  if (!canvas) return;
  w = canvas.width = window.innerWidth;
  h = canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

const hearts = [];
const heartChars = ['💖','💗','💞','💘','❤'];

function rand(min,max){return Math.random()*(max-min)+min}

function spawnHeart(){
  const x = rand(0, w);
  const y = h + rand(10, 140);
  const size = rand(14, 28);
  const speed = rand(0.6, 1.3);
  const drift = rand(-0.7, 0.7);
  hearts.push({ x, y, size, speed, drift, rot: rand(0, Math.PI*2), char: heartChars[Math.floor(Math.random()*heartChars.length)] });
}

for (let i=0;i<28;i++) spawnHeart();

let last = performance.now();
function animate(t){
  const dt = Math.min(32, t - last);
  last = t;

  if (!ctx || !canvas) return;
  ctx.clearRect(0,0,w,h);

  for (let i=hearts.length-1;i>=0;i--){
    const hb = hearts[i];
    hb.y -= hb.speed * (dt/16);
    hb.x += hb.drift * (dt/16);
    hb.rot += 0.01*(dt/16);

    if (hb.y < -80) {
      hearts.splice(i,1);
      spawnHeart();
      continue;
    }

    ctx.save();
    ctx.translate(hb.x, hb.y);
    ctx.rotate(hb.rot);
    ctx.font = `${hb.size}px serif`;
    ctx.fillStyle = 'rgba(255, 105, 180, 0.55)';
    ctx.fillText(hb.char, -hb.size/2, hb.size/3);
    ctx.restore();
  }

  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);

