(() => {
  const header = document.querySelector('.site-header');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const desktop = matchMedia(document.getElementById('robot-preload').media);
  const wide = matchMedia('(min-width: 1200px) and (min-height: 540px)');
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!header || !ctx) return;
  canvas.className = 'page-puller';
  function resizeCanvas() {
    const ratio = Math.max(1,Math.min(6,Math.ceil(canvas.clientWidth * devicePixelRatio / 112)));
    if (canvas.width === ratio*112) return;
    canvas.width = 112*ratio;
    canvas.height = 248*ratio;
    ctx.scale(ratio,ratio);
    ctx.imageSmoothingQuality = 'high';
  }
  const idle = new Image();
  const sheet = new Image();
  const party = new Image();
  const release = new Image();
  let animation = 0;
  let pending = false;
  let mode = 'idle';
  let hideTimer;
  let destination;
  let lastPose = 0;
  const available = image => image.complete && image.naturalWidth > 0;
  // The 65 poses keep the left palm on a vertical line at the right edge.
  const lastFrame = 64;
  const palmY = frame => 132 - 84 * frame / lastFrame;

  function sprite(image, frame) {
    if (!available(image)) return;
    if (image === idle) {
      ctx.drawImage(idle,0,0,112,248);
      return;
    }
    // The feet stay planted during a pull. Reuse the high-resolution legs.
    const cols = image === sheet ? 9 : image === release ? 5 : 6;
    const height = image === party ? 248 : 166;
    if (height < 248) ctx.drawImage(idle,0,996,672,492,0,166,112,82);
    ctx.drawImage(image,frame%cols*336,Math.floor(frame/cols)*height*3,336,height*3,0,0,112,height);
  }
  function paint(frame, image = sheet, ghost = 0) {
    ctx.clearRect(0,0,112,248);
    ctx.fillStyle = '#21385e20';
    ctx.beginPath();
    ctx.ellipse(43,237,35,3,0,0,Math.PI*2);
    ctx.fill();
    if (ghost) {
      ctx.globalAlpha = ghost;
      sprite(party,12);
      ctx.globalAlpha = 1;
    }
    sprite(image,frame);
  }
  function paintPosition() {
    if (!desktop.matches || reduced.matches || mode === 'celebration') return;
    resizeCanvas();
    const viewport = document.documentElement.clientHeight;
    const height = document.documentElement.scrollHeight;
    const range = height - viewport;
    const fraction = range > 0 ? Math.max(0,Math.min(1,scrollY/range)) : 0;
    // Approximate the native thumb center without drawing or intercepting it.
    const thumb = viewport * viewport / height;
    const center = thumb/2 + fraction*(viewport-thumb);
    const frame = Math.round((1-fraction)*lastFrame);
    const scale = canvas.clientWidth/112;
    const top = center - palmY((1-fraction)*lastFrame)*scale;
    const minTop = header.getBoundingClientRect().height;
    const maxTop = viewport - 248*scale;
    canvas.style.setProperty('--robot-y', Math.max(minTop, Math.min(maxTop,top)) + 'px');
    if (mode === 'idle' || !available(sheet) || !available(idle)) {
      paint(0,idle);
      return;
    }
    if (mode === 'return') return;
    lastPose = frame;
    paint(lastPose);
  }
  function load() {
    if (!desktop.matches || reduced.matches) return;
    if (!idle.src) idle.fetchPriority = 'high';
    if (!idle.src) idle.src = 'assets/images/g1-rest-right.webp';
    if (!sheet.src) sheet.src = 'assets/images/g1-reach-relaxed.webp';
  }
  function loadParty() {
    if (!reduced.matches && wide.matches && !party.src) party.src = 'assets/images/g1-cheer-fixed.webp';
  }
  function returnToRest() {
    if (!available(release) || !available(idle) || !available(sheet)) {
      stop();
      return;
    }
    mode = 'return';
    const first = Math.round(lastPose/16)*5;
    const start = performance.now();
    function play(now) {
      const frame = Math.floor((now-start)/36);
      if (frame >= 5) return stop();
      paint(first+Math.max(0,frame),release);
      animation = requestAnimationFrame(play);
    }
    animation = requestAnimationFrame(play);
  }
  function stop() {
    pending = false;
    mode = 'idle';
    clearTimeout(hideTimer);
    cancelAnimationFrame(animation);
    animation = 0;
    canvas.classList.remove('pulling','celebrating');
    paintPosition();
  }
  function celebrate() {
    if (!wide.matches || reduced.matches || document.hidden) return;
    if (mode === 'navigation') {
      window.scrollTo({top:destination,behavior:'instant'});
    }
    stop();
    if (!available(party)) {
      pending = true;
      loadParty();
      return;
    }
    mode = 'celebration';
    canvas.classList.add('celebrating');
    const start = performance.now();
    function play(now) {
      const t = now-start;
      if (t < 500) {
        paint(Math.round(12*ease(t/500)),party,0.32*Math.sin(Math.PI*t/500));
      } else if (t < 1820) {
        const bounce = -Math.sin(4*Math.PI*(t-500)/1320);
        paint(18+Math.round(5*bounce),party);
      } else if (t < 2320) {
        paint(Math.round(12*ease((2320-t)/500)),party);
      } else {
        stop();
        return;
      }
      animation = requestAnimationFrame(play);
    }
    animation = requestAnimationFrame(play);
  }
  party.onload = () => { if (pending) celebrate(); };
  party.onerror = () => { pending = false; party.removeAttribute('src'); };
  idle.onload = paintPosition;
  sheet.onload = () => {
    paintPosition();
    if (desktop.matches && !navigator.connection?.saveData) {
      release.fetchPriority = 'low';
      release.src = 'assets/images/g1-return-relaxed.webp';
      loadParty();
    }
  };
  canvas.addEventListener('pointerenter',loadParty);
  canvas.addEventListener('focus',loadParty);
  canvas.addEventListener('click',celebrate);
  canvas.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (!event.repeat) celebrate();
    }
  });
  function setup() {
    stop();
    if (!desktop.matches || reduced.matches) {
      canvas.remove();
      return;
    }
    if (!canvas.isConnected) header.after(canvas);
    canvas.tabIndex = wide.matches ? 0 : -1;
    canvas.setAttribute('aria-hidden',String(!wide.matches));
    canvas.setAttribute('role','button');
    canvas.setAttribute('aria-label','Celebrate with G1');
    canvas.title = 'Celebrate';
    paintPosition();
    if (wide.matches) {
      load();
    } else if (desktop.matches && !navigator.connection?.saveData) {
      setTimeout(load,1200);
    }
  }
  desktop.addEventListener('change',setup);
  reduced.addEventListener('change',setup);
  wide.addEventListener('change',setup);
  setup();
  header.addEventListener('pointerenter',load);
  header.addEventListener('focusin',load);
  header.addEventListener('pointerdown',load);
  const ease = t => t*t*(3-2*t);
  header.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.defaultPrevented || event.button || event.metaKey ||
        event.ctrlKey || event.shiftKey || event.altKey) return;
    stop();
    const section = document.getElementById(link.hash.slice(1));
    // Leave native anchors intact for the left rail and while the sprite is loading.
    if (!desktop.matches || !section || !available(sheet) || reduced.matches || !event.isTrusted) return;
    event.preventDefault();
    const start = window.scrollY;
    const offset = header.getBoundingClientRect().height + 16;
    const limit = document.documentElement.scrollHeight - innerHeight;
    // Exclude the section's entrance translation from the destination.
    const transform = getComputedStyle(section).transform;
    const shift = transform === 'none' ? 0 : new DOMMatrixReadOnly(transform).m42;
    const top = section.id === 'about' ? 0 : start + section.getBoundingClientRect().top - offset - shift;
    const end = Math.max(0,Math.min(limit,top));
    if (location.hash !== link.hash) history.pushState(null,'',link.hash);
    if (Math.abs(end-start) < 1) return;
    mode = 'navigation';
    destination = end;
    canvas.classList.add('pulling');
    const begin = performance.now();
    const duration = 460 + Math.min(220,Math.abs(end-start)*.12);
    function play(now) {
      const time = Math.max(0,now-begin);
      const progress = ease(Math.min(1,time/duration));
      window.scrollTo({top:start+(end-start)*progress,behavior:'instant'});
      if (progress === 1) {
        paintPosition();
        returnToRest();
      }
      else animation = requestAnimationFrame(play);
    }
    animation = requestAnimationFrame(play);
  });
  // Use one pose per scroll position. Only the release is time-based.
  window.addEventListener('scroll', () => {
    if (!desktop.matches || reduced.matches || document.hidden) return;
    if (mode === 'navigation') { paintPosition(); return; }
    if (mode === 'return' && Math.abs(scrollY-destination) < 1) return;
    if (mode === 'celebration' || pending || mode === 'return') stop();
    destination = undefined;
    mode = 'scroll';
    canvas.classList.add('pulling');
    clearTimeout(hideTimer);
    hideTimer = setTimeout(returnToRest,140);
    load();
    paintPosition();
  },{passive:true});
  new ResizeObserver(paintPosition).observe(document.body);
  window.addEventListener('pageshow',paintPosition);

  // Allow mouse panning on non-interactive areas without disabling text selection.
  let drag = null;
  window.addEventListener('pointerdown', event => {
    if (!desktop.matches || event.target === canvas) return;
    stop();
    if (event.pointerType !== 'mouse' || event.button !== 0 ||
        event.clientX >= document.documentElement.clientWidth ||
        !event.target.matches('body,main,section,.content-column,.profile-hero')) return;
    drag = {id:event.pointerId,y:event.clientY,top:scrollY};
  });
  window.addEventListener('pointermove', event => {
    if (!drag || drag.id !== event.pointerId) return;
    if (!(event.buttons & 1)) { drag = null; return; }
    const delta = drag.y-event.clientY;
    if (!drag.active && Math.abs(delta) <= 3) return;
    drag.active = true;
    window.scrollTo({top:drag.top+delta,behavior:'instant'});
  });
  for (const type of ['pointerup','pointercancel','blur']) {
    window.addEventListener(type, () => { drag = null; });
  }
  for (const type of ['wheel','touchstart']) {
    window.addEventListener(type, () => {
      if (mode === 'navigation' || mode === 'celebration' || pending) stop();
    },{passive:true});
  }
  for (const type of ['popstate','resize','pagehide']) window.addEventListener(type,stop);
  document.addEventListener('visibilitychange',stop);
  window.addEventListener('keydown', e => {
    if (e.target === canvas && e.key === ' ') return;
    if (e.key === 'Escape' ||
        ['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(e.key)) stop();
  });
})();
