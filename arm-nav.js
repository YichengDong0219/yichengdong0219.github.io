(() => {
  const links = [...document.querySelectorAll('.section-nav-links a')];
  const rail = document.createElement('nav');
  rail.className = 'arm-nav';
  rail.setAttribute('aria-label', 'Section shortcuts');
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx || links.length < 2) return;
  canvas.width = 516;
  canvas.height = 720;
  canvas.style.width = '258px';
  canvas.style.height = '360px';
  ctx.scale(2, 2);
  ctx.lineCap = ctx.lineJoin = 'round';
  const grip = document.createElement('div');
  grip.className = 'arm-grip';
  grip.title = 'Drag to a section';
  rail.append(canvas, grip);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const step = 166 / (links.length - 1);
  const at = i => 92 + step * i;
  const clamp = y => Math.min(258, Math.max(92, y));
  const nearest = y => Math.round((y - 92) / step);
  let current = 0, y = 92, preview = null, pointer = null, frame = 0;
  const items = links.map((link, i) => {
    const a = document.createElement('a');
    a.href = link.hash;
    a.textContent = link.textContent.replace('Research Experience', 'Research');
    a.style.top = at(i) + 'px';
    a.addEventListener('click', e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      link.click();
    });
    a.addEventListener('pointerenter', () => hint(i));
    a.addEventListener('pointerleave', () => hint(null));
    a.addEventListener('focus', () => hint(i));
    a.addEventListener('blur', () => hint(null));
    rail.append(a);
    return a;
  });


  // Pre-rendered MuJoCo Menagerie Panda poses. See assets/images/panda-LICENSE.txt.
  const stills = new Image();
  const frames = new Image();
  const visible = matchMedia(document.getElementById('robot-preload').media);
  function loadMotion() {
    if (visible.matches && !motion.matches && !frames.src) {
      frames.fetchPriority = 'low';
      frames.src = 'assets/images/panda-motion.webp';
    }
  }
  function loadModel() {
    if (!visible.matches) {
      rail.remove();
      return;
    }
    document.querySelector('.site-header').after(rail);
    sync();
    if (!stills.src) stills.src = 'assets/images/panda-sections.webp';
  }
  stills.onload = () => hint(preview);
  stills.onerror = () => {
    if (visible.matches) frames.src = 'assets/images/panda-motion.webp';
  };
  frames.onload = () => hint(preview);
  rail.addEventListener('pointerenter', loadMotion);
  rail.addEventListener('focusin', loadMotion);
  visible.addEventListener('change', loadModel);
  const blue = '#1772d0', orange = '#ef9029';
  function line(x, y, u, v, color, width) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(u, v);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  function disk(x, y, r, color) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
  function arm(t, ghost) {
    const position = (t - 92) / 166;
    const resting = Number.isInteger(position * 4);
    const detailed = stills.complete && stills.naturalWidth;
    const animate = frames.complete && frames.naturalWidth && (!resting || !detailed);
    if (!animate && !detailed) return;
    const [sheet, steps, cols, w, h] = animate
      ? [frames, 40, 7, 260, 360]
      : [stills, 4, 5, 312, 432];
    const i = Math.round(position * steps);
    ctx.save();
    ctx.globalAlpha = ghost ? 0.24 : 1;
    ctx.drawImage(sheet, (i%cols)*w, Math.floor(i/cols)*h, w,h, -22,36,208,288);
    ctx.restore();
  }
  let diffusion = 0;
  function draw() {
    ctx.clearRect(0,0,258,360);
    if (stills.naturalWidth || frames.naturalWidth) {
      const shade = ctx.createRadialGradient(47,315,0,47,315,47);
      shade.addColorStop(0,'#24365144');
      shade.addColorStop(1,'#24365100');
      ctx.save();
      ctx.translate(0,315);
      ctx.scale(1,0.14);
      ctx.translate(0,-315);
      ctx.fillStyle = shade;
      ctx.fillRect(0,268,94,94);
      ctx.restore();
    }
    ctx.setLineDash([2,5]);
    line(162,92,162,258,'#98bfe6',1.3);
    ctx.setLineDash([]);
    line(162,92,162,y,blue,1.6);
    const target = preview ?? current;
    const end = at(target);
    if (preview !== null && preview !== current && pointer === null) arm(end,true);
    const to = end === y ? at(current === items.length-1 ? current-1 : current+1) : end;
    // A fan of sampled paths contracts toward the selected waypoint.
    ctx.setLineDash([1.5,3]);
    ctx.strokeStyle = '#ef90298c';
    ctx.lineWidth = 1;
    for (let j=-2;j<=2;j++) {
      const spread = j*(4+diffusion*4);
      const tip = 162 + spread*0.84;
      const dy = to-y;
      ctx.beginPath();
      ctx.moveTo(162,y);
      ctx.bezierCurveTo(162+spread,y+dy*.32,162-spread*.3,y+dy*.44,tip,y+dy*.78);
      ctx.stroke();
      disk(tip,y+dy*.78,1.25,'#ef9029aa');
    }
    ctx.setLineDash([]);
    items.forEach((_,i) => {
      disk(162,at(i),4.5,i === target ? blue : '#91a7c5');
      disk(162,at(i),3,'white');
    });
    arm(y,false);
    disk(162,y,7,'#ef902944');
    disk(162,y,4.5,orange);
  }
  function tick() {
    frame = 0;
    if (pointer === null) {
      const diff = at(current)-y;
      y = motion.matches || Math.abs(diff)<0.35 ? at(current) : y+diff*0.16;
      if (y !== at(current)) frame = requestAnimationFrame(tick);
    }
    diffusion = motion.matches || diffusion < 0.01 ? 0 : diffusion * 0.91;
    if (diffusion && !frame) frame = requestAnimationFrame(tick);
    draw();
  }
  function hint(i) {
    if (i !== null && i !== preview) diffusion = 1;
    preview = i;
    if (!frame) frame = requestAnimationFrame(tick);
  }
  function sync() {
    if (!visible.matches) return;
    const index = links.findIndex(a => a.hasAttribute('aria-current'));
    if (index < 0 || items[index].hasAttribute('aria-current')) return;
    if (index !== current) loadMotion();
    current = index;
    diffusion = 1;
    items.forEach((a,i) => {
      if (i === current) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
    if (!frame) frame = requestAnimationFrame(tick);
  }
  new MutationObserver(sync).observe(links[0].parentNode, {
    subtree:true, attributes:true, attributeFilter:['aria-current']
  });
  function move(e) {
    if (pointer !== e.pointerId) return;
    const rect = rail.getBoundingClientRect();
    y = clamp((e.clientY - rect.top) * 360 / rect.height);
    hint(nearest(y));
  }
  grip.addEventListener('pointerdown', e => {
    if (pointer !== null || e.button !== 0) return;
    pointer = e.pointerId;
    grip.setPointerCapture(pointer);
    move(e);
  });
  grip.addEventListener('pointermove', move);
  grip.addEventListener('pointerup', e => {
    if (pointer !== e.pointerId) return;
    move(e);
    links[nearest(y)].click();
  });
  grip.addEventListener('lostpointercapture', e => {
    if (pointer !== e.pointerId) return;
    pointer = null;
    hint(null);
  });
  loadModel();
})();
