/* Forme vettoriali della Lycoris e atmosfera del giardino. */
(() => {
  const svg = document.querySelector('#lilies');
  const garden = document.querySelector('#garden');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = document.querySelector('#sky');
  const ctx = canvas.getContext('2d');

  const stamens = [
    ['M0 0C-22-9 -71-26 -115-78Q-136-103 -154-88', -154, -88],
    ['M0 0C-22-25 -65-52 -91-113Q-101-139 -115-130', -115, -130],
    ['M0 0C-25-37 -45-79 -51-131Q-54-151 -68-152', -68, -152],
    ['M0 0C-13-49 -10-87 -20-121Q-25-139 -33-141', -33, -141],
    ['M0 0C9-49 14-99 31-123Q38-135 52-133', 52, -133],
    ['M0 0C25-31 45-79 66-103Q82-123 93-115', 93, -115],
    ['M0 0C27-19 62-59 92-72Q113-85 127-77', 127, -77],
    ['M0 0C39-11 84-26 130-47Q146-55 153-48', 153, -48],
    ['M0 0C29 8 68 8 109-10Q133-21 145-18', 145, -18],
  ];
  const petals = [
    ['M0 3C-28 1-44-13-65-22C-82-32-107-28-126-46C-133-53-133-64-123-69C-129-58-123-51-111-47C-90-40-79-44-60-36C-39-29-24-9 0-5Z', 'M-2-2Q-53-24-78-37T-125-61'],
    ['M0 0C-22-9-33-23-46-38C-56-49-75-56-79-70C-84-83-67-88-60-84C-74-83-75-76-68-69C-58-60-44-58-36-46C-24-31-12-8 2-5Z', 'M0-2Q-34-47-58-61T-70-81'],
    ['M0 0C-15-16-16-32-16-45C-14-61-32-66-34-83C-35-93-26-100-14-95C-26-94-28-86-20-77C-9-65 0-60-4-44C-8-27-5-12 5-2Z', 'M1-2Q-14-27-10-47T-22-77Q-31-90-21-95'],
    ['M1 3C17-12 16-29 21-43C25-60 39-66 37-77C36-84 30-88 25-88C42-94 49-81 45-71C42-58 34-56 34-43C33-22 14-7 6 3Z', 'M5 0Q25-20 27-44T40-77Q36-87 30-89'],
    ['M2 3C37-11 36-32 62-44C81-53 93-52 96-63Q99-72 90-77C104-76 111-65 103-53C94-40 78-38 66-32C45-21 37-3 5 7Z', 'M5 3Q36-12 63-37C83-49 101-48 101-68'],
    ['M2 1C39 0 59 3 81 8C103 14 116 5 116-6C126 2 122 13 113 18C96 27 81 21 67 18C45 13 26 15 0 8Z', 'M4 5Q47 5 84 15T119 2'],
    ['M2 3C22 23 43 23 50 38C56 49 67 52 77 48C72 60 53 60 43 47C31 33 12 27-2 8Z', 'M2 7Q28 24 48 44T70 53'],
    ['M0 2C-19 10-29 31-49 36C-61 40-68 37-73 28C-73 44-56 50-42 44C-22 37-12 16 4 7Z', 'M0 6Q-25 34-42 39T-68 36'],
  ];

  const flowerHead = `
    <ellipse cx="0" cy="-13" rx="108" ry="76" fill="url(#bloom-light)" opacity=".42"/>
    ${petals.map(([edge, vein], i) => `<g style="--part:${i}"><path d="${edge}" fill="url(#petal)" stroke="var(--cyan)" stroke-opacity=".55" stroke-width=".75"/><path d="${vein}" fill="none" stroke="#adf0ff" stroke-opacity=".62" stroke-width=".85"/></g>`).join('')}
    <ellipse rx="23" ry="17" fill="url(#core)" class="core"/>
    ${stamens.map(([line, x, y]) => `<path d="${line}" fill="none" stroke="url(#filament)" stroke-width="1.25"/><ellipse cx="${x}" cy="${y}" rx="3.1" ry="1.55" transform="rotate(-16 ${x} ${y})" fill="#eed1ff"/>`).join('')}
    <path d="M-11 5Q-4-8 0 3Q4-8 11 1Q7 11 2 12Q-5 11-11 5Z" fill="url(#core)" stroke="#d6a5ff" stroke-width=".65"/>
  `;
  const leaves = `
    <path d="M0-4C-19-67-40-100-85-117C-61-108-33-61 0-4Z"/>
    <path d="M-1-2C9-65 33-101 82-117C55-96 35-61-1-2Z"/>
    <path d="M-1-2C-32-40-52-54-91-56C-63-47-38-25-1-2Z"/>
    <path d="M1 0C27-36 62-63 101-52C61-50 38-16 1 0Z"/>
    <path class="leaf-vein" d="M0-4Q-48-96-78-113M0-4Q34-84 75-113M0-3Q-50-47-84-55M0-2Q65-53 94-53"/>
  `;
  const specimens = [
    { x: 255, y: 537, dx: -74, height: 284, scale: .82, angle: -14, delay: .18 },
    { x: 494, y: 548, dx: 66, height: 231, scale: .82, angle: 13, delay: .30 },
    { x: 389, y: 540, dx: -12, height: 375, scale: 1.02, angle: 3, delay: 0 },
  ];

  svg.innerHTML = `
    <defs>
      <linearGradient id="petal" x1="0" y1="0" x2=".64" y2="1" gradientUnits="objectBoundingBox">
        <stop stop-color="#092b7d"/><stop offset=".26" stop-color="var(--cyan)"/><stop offset=".47" stop-color="var(--blue)"/><stop offset=".73" stop-color="#1636a0"/><stop offset="1" stop-color="var(--purple)"/>
      </linearGradient>
      <linearGradient id="filament" x1="0" y1="0" x2=".72" y2="1" gradientUnits="objectBoundingBox">
        <stop stop-color="#efcdff"/><stop offset=".44" stop-color="var(--lilac)"/><stop offset="1" stop-color="var(--purple)"/>
      </linearGradient>
      <radialGradient id="core"><stop stop-color="#fff0ff"/><stop offset=".4" stop-color="var(--lilac)"/><stop offset="1" stop-color="var(--purple)" stop-opacity=".2"/></radialGradient>
      <radialGradient id="bloom-light"><stop stop-color="var(--purple)" stop-opacity=".62"/><stop offset=".5" stop-color="var(--blue)" stop-opacity=".28"/><stop offset="1" stop-color="var(--blue)" stop-opacity="0"/></radialGradient>
      <linearGradient id="stem"><stop stop-color="#081b20"/><stop offset=".5" stop-color="#3d896c"/><stop offset="1" stop-color="#0d3128"/></linearGradient>
      <linearGradient id="foliage" x2="0" y2="1"><stop stop-color="#2a6a55"/><stop offset=".48" stop-color="#143f35"/><stop offset="1" stop-color="#071718"/></linearGradient>
    </defs>
    ${specimens.map(({x, y, dx, height, scale, angle, delay}) => {
      const curve = `M0 0C${-dx * .2} ${-height * .38} ${dx * .46} ${-height * .81} ${dx} ${-height}`;
      return `<g transform="translate(${x} ${y})"><g class="specimen" style="--phase:${delay}">
        <g class="stem"><path d="${curve}" pathLength="1" stroke="url(#stem)" stroke-width="8" fill="none"/><path d="${curve}" pathLength="1" stroke="#6bba85" stroke-opacity=".23" stroke-width="2" fill="none"/></g>
        <g class="foliage" fill="url(#foliage)">${leaves}</g>
        <g transform="translate(${dx} ${-height}) rotate(${angle}) scale(${scale})"><g class="bloom">${flowerHead}</g></g>
      </g></g>`;
    }).join('')}
  `;

  let width, height, stars, motes, flowerOrigins;
  let playing = false;
  let visibleGarden = false;
  let queued = 0;
  let colors;
  const random = (n) => Math.random() * n;

  function resize() {
    if (!ctx) return;
    const density = Math.min(devicePixelRatio || 1, 1.6);
    width = garden.clientWidth;
    height = garden.clientHeight;
    canvas.width = width * density;
    canvas.height = height * density;
    ctx.setTransform(density, 0, 0, density, 0, 0);
    const style = getComputedStyle(document.documentElement);
    colors = ['--cyan', '--lilac', '--purple'].map((name) => style.getPropertyValue(name).trim());
    stars = Array.from({length: width < 600 ? 78 : 150}, () => ({
      x: random(width), y: random(height * .85), size: .28 + random(1.15), phase: random(8),
    }));
    motes = Array.from({length: width < 600 ? 28 : 57}, (_, i) => ({
      x: random(width), y: random(height), speed: 5 + random(12), phase: random(Math.PI * 2),
      kind: i % 13, hue: i % colors.length, size: .6 + random(1.7),
    }));
    const bounds = svg.getBoundingClientRect();
    const scale = Math.min(bounds.width / 760, bounds.height / 590);
    const gardenBounds = garden.getBoundingClientRect();
    flowerOrigins = specimens.map(({x, y, dx, height: stemHeight}) => ({
      x: bounds.left - gardenBounds.left + (bounds.width - 760 * scale) / 2 + (x + dx) * scale,
      y: bounds.top - gardenBounds.top + (bounds.height - 590 * scale) / 2 + (y - stemHeight) * scale,
      radius: 115 * scale,
    }));
    schedule();
  }

  function schedule() {
    if (ctx && !queued && !document.hidden) queued = requestAnimationFrame(draw);
  }

  function draw(now) {
    queued = 0;
    const t = motion.matches ? 0 : now / 1000;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#d4ddff';
    for (const star of stars) {
      ctx.globalAlpha = .35 + .29 * Math.sin(star.phase + t * .58);
      ctx.fillRect(star.x, star.y, star.size, star.size);
    }
    if (visibleGarden) {
      for (const [i, mote] of motes.entries()) {
        const angle = mote.phase + t * .62;
        const origin = flowerOrigins[i % flowerOrigins.length];
        const local = i % 3 === 0;
        const x = local ? origin.x + Math.cos(angle) * origin.radius : (mote.x + 19 * Math.sin(angle) + width) % width;
        const y = local ? origin.y + Math.sin(angle * 1.3) * origin.radius * .7 : height - ((mote.y + t * mote.speed) % height) * .75;
        ctx.globalAlpha = (.18 + .52 * (1 + Math.sin(angle)) / 2) * (y / height * .47 + .53);
        ctx.fillStyle = playing || local ? colors[mote.hue] : '#ace8b7';
        if (!motion.matches && mote.kind === 0) {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(angle);
          ctx.beginPath();
          ctx.ellipse(0, 0, 4, 1.2, 0, 0, Math.PI * 2);
          ctx.fillStyle = colors[mote.hue];
          ctx.fill();
          ctx.restore();
        } else if (playing && !motion.matches && mote.kind < 3) {
          ctx.font = '12px Georgia';
          ctx.fillText(mote.kind === 1 ? '♪' : '♡', x, y);
        } else {
          ctx.globalAlpha *= .23;
          ctx.beginPath();
          ctx.arc(x, y, mote.size * 3, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha *= 3;
          ctx.beginPath();
          ctx.arc(x, y, mote.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    ctx.globalAlpha = 1;
    if (!motion.matches) schedule();
  }

  window.gardenAtmosphere = {
    start() { visibleGarden = true; schedule(); },
    setPlaying(value) { playing = value; schedule(); },
    resize,
  };
  window.addEventListener('resize', resize);
  motion.addEventListener('change', schedule);
  document.addEventListener('visibilitychange', schedule);
})();
