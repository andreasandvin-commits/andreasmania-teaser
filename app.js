(() => {
  'use strict';
  const cfg=window.ANDREASMANIA_CONFIG;
  const target=Date.parse(cfg.eventAt);
  const $=(id)=>document.getElementById(id);
  const v=$('teaser-video'),tv=$('tv'),bar=$('bar'),sound=$('sound'),replay=$('replay'),fallback=$('tv-fallback'),status=$('state');
  const names=['days','hours','minutes','seconds'];
  let prefersSound=false,ended=false;
  const mediaQuery=window.matchMedia('(min-width: 701px)');
  function selectedVideo(){return(mediaQuery.matches&&cfg.desktopVideo)?cfg.desktopVideo:cfg.mobileVideo;}
  function loadVideo(){const desired=selectedVideo();v.poster=(mediaQuery.matches&&cfg.desktopVideo)?cfg.desktopPoster:cfg.mobilePoster;const url=new URL(desired,document.baseURI).href;
    if(v.currentSrc===url || v.getAttribute('src')===desired)return;
    const playAt=v.currentTime||0,playing=!v.paused;
    v.setAttribute('src',desired);v.muted=!prefersSound;v.load();
    v.addEventListener('loadedmetadata',()=>{try{v.currentTime=Math.min(playAt,Math.max(0,v.duration-.04));}catch(_){} if(playing)v.play().catch(()=>{});},{once:true});
    tv.dataset.portraitDesktop=(mediaQuery.matches&&!cfg.desktopVideo)?'true':'false';
  }
  function countdown(){let d=Math.max(0,Math.ceil((target-Date.now())/1000));let vals=[Math.floor(d/86400),Math.floor(d%86400/3600),Math.floor(d%3600/60),d%60];
    names.forEach((name,i)=>$(name).textContent=String(vals[i]).padStart(2,'0'));
    $('count-title').textContent=d===0?'ANDREASMANIA ER I GANG':'TID TIL ANDREASMANIA';
    
  }
  function seekAndPlay(withAudio){
    prefersSound=withAudio;v.muted=!withAudio;v.volume=1;v.currentTime=0;ended=false;replay.hidden=true;fallback.classList.remove('visible');
    status.textContent=withAudio?'Japansk gameshow – med lyd':'Teaseren spilles uten lyd';
    const p=v.play();if(p&&p.catch)p.catch(()=>{fallback.classList.add('visible');status.textContent='Trykk for å starte filmen';});
  }
  sound.addEventListener('click',()=>seekAndPlay(true));
  replay.addEventListener('click',()=>seekAndPlay(prefersSound));
  $('fallback-play').addEventListener('click',()=>seekAndPlay(false));
  v.addEventListener('timeupdate',()=>{const k=Math.min(1,Math.max(0,v.currentTime/(v.duration||10)));bar.style.transform=`scaleX(${k})`;});
  v.addEventListener('ended',()=>{ended=true;replay.hidden=false;bar.style.transform='scaleX(1)';status.textContent='Teaseren er ferdig – du kan spille den igjen';});
  v.addEventListener('error',()=>{fallback.classList.add('visible');status.textContent='Kunne ikke laste video. Kontroller tilkoblingen.';});
  if(mediaQuery.addEventListener)mediaQuery.addEventListener('change',loadVideo);else mediaQuery.addListener(loadVideo);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)countdown();});
  countdown();window.setInterval(countdown,1000);
  loadVideo();
  // Autoplay muted, never surprise the visitor with sound. Mobile audio requires a tap.
  v.muted=true;v.setAttribute('muted','');
  const prefReduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!prefReduced){v.play().catch(()=>{fallback.classList.add('visible');status.textContent='Trykk for å starte filmen';});}
  else{status.textContent='Trykk for å se filmen';fallback.classList.add('visible');}
})();
