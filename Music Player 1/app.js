const audio = document.getElementById('audio');
const libraryList = document.getElementById('libraryList');
const queueList = document.getElementById('queueList');
const playBtn = document.getElementById('play');
const prevBtn = document.getElementById('prev');
const nextBtn = document.getElementById('next');
const seek = document.getElementById('seek');
const timeCurrent = document.getElementById('timeCurrent');
const timeTotal = document.getElementById('timeTotal');
const volume = document.getElementById('volume');
const filePicker = document.getElementById('filePicker');
const addFilesBtn = document.getElementById('addFiles');
const search = document.getElementById('search');

const mpPlay = document.getElementById('mpPlay');
const mpPrev = document.getElementById('mpPrev');
const mpNext = document.getElementById('mpNext');
const mpTitle = document.getElementById('mpTitle');
const mpArtist = document.getElementById('mpArtist');

let playlist = [];
let current = -1;

// Sample public domain tracks (replace or add local files)
playlist.push({title:'Sample 1', artist:'Artist A', src:'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'});
playlist.push({title:'Sample 2', artist:'Artist B', src:'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3'});

function renderLibrary(filter=''){
  libraryList.innerHTML='';
  playlist.forEach((t,i)=>{
    if(filter && !(t.title+" "+t.artist).toLowerCase().includes(filter.toLowerCase())) return;
    const el = document.createElement('div');
    el.className='item';
    el.innerHTML = `<div style="width:48px;height:48px;background:#222;border-radius:6px"></div><div style="flex:1"><div style="font-weight:600">${t.title}</div><div style="color:var(--muted)">${t.artist}</div></div><div><button data-i="${i}">▶</button></div>`;
    el.querySelector('button').addEventListener('click',()=>loadTrack(i));
    libraryList.appendChild(el);
  });
}

function renderQueue(){
  queueList.innerHTML='';
  playlist.forEach((t,i)=>{
    const el = document.createElement('div');
    el.className='item';
    el.style.justifyContent='space-between';
    el.innerHTML = `<div style="display:flex;gap:12px;align-items:center"><div style="width:36px;height:36px;background:#222;border-radius:6px"></div><div><div style="font-weight:600">${t.title}</div><div style="color:var(--muted)">${t.artist}</div></div></div><div><button data-i="${i}">Play</button></div>`;
    el.querySelector('button').addEventListener('click',()=>loadTrack(i));
    queueList.appendChild(el);
  });
}

function loadTrack(i){
  if(i<0 || i>=playlist.length) return;
  current = i;
  audio.src = playlist[i].src;
  document.getElementById('trackTitle').textContent = playlist[i].title;
  document.getElementById('trackArtist').textContent = playlist[i].artist;
  mpTitle.textContent = playlist[i].title;
  mpArtist.textContent = playlist[i].artist;
  play();
}

function play(){
  audio.play();
}

function pause(){
  audio.pause();
}

function togglePlay(){
  if(audio.paused) play(); else pause();
}

playBtn.addEventListener('click',()=>{togglePlay();});
mpPlay.addEventListener('click',()=>{togglePlay();});
prevBtn.addEventListener('click',()=>{ if(current>0) loadTrack(current-1); });
nextBtn.addEventListener('click',()=>{ if(current<playlist.length-1) loadTrack(current+1); });
mpPrev.addEventListener('click',()=>{ if(current>0) loadTrack(current-1); });
mpNext.addEventListener('click',()=>{ if(current<playlist.length-1) loadTrack(current+1); });

audio.addEventListener('play',()=>{playBtn.textContent='⏸'; mpPlay.textContent='⏸'});
audio.addEventListener('pause',()=>{playBtn.textContent='▶️'; mpPlay.textContent='▶️'});

audio.addEventListener('timeupdate',()=>{
  if(!audio.duration) return;
  const pct = (audio.currentTime / audio.duration) * 100;
  seek.value = pct;
  timeCurrent.textContent = formatTime(audio.currentTime);
  timeTotal.textContent = formatTime(audio.duration);
});

seek.addEventListener('input',()=>{
  if(!audio.duration) return;
  audio.currentTime = (seek.value/100) * audio.duration;
});

volume.addEventListener('input',()=>{audio.volume = volume.value});

function formatTime(s){
  if(!s || isNaN(s)) return '0:00';
  const m = Math.floor(s/60); const sec = Math.floor(s%60).toString().padStart(2,'0');
  return `${m}:${sec}`;
}

addFilesBtn.addEventListener('click',()=>filePicker.click());
filePicker.addEventListener('change',(e)=>{
  const files = Array.from(e.target.files);
  files.forEach(f=>{
    const url = URL.createObjectURL(f);
    playlist.push({title:f.name, artist:'Local', src:url});
  });
  renderLibrary(search.value);
  renderQueue();
});

search.addEventListener('input',()=>renderLibrary(search.value));

// initial render
renderLibrary();
renderQueue();

// expose a basic keyboard control
document.addEventListener('keydown',(e)=>{
  if(e.code==='Space'){e.preventDefault();togglePlay()}
  if(e.code==='ArrowRight'){if(current<playlist.length-1) loadTrack(current+1)}
  if(e.code==='ArrowLeft'){if(current>0) loadTrack(current-1)}
});
