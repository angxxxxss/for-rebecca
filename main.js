(() => {
  const config = window.GARDEN_CONFIG;
  const atmosphere = window.gardenAtmosphere;
  const $ = (id) => document.getElementById(id);
  const root = document.documentElement;
  const body = document.body;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const wait = (ms) => ms > 0 && !motion.matches ? new Promise((resolve) => setTimeout(resolve, ms)) : Promise.resolve();
  const transition = (fraction = 1) => wait(config.timing.transition * fraction);

  document.title = config.title;
  Object.entries(config.colors).forEach(([name, value]) => root.style.setProperty('--' + name, value));
  root.style.setProperty('--growth', config.timing.growth + 'ms');
  root.style.setProperty('--transition', config.timing.transition + 'ms');
  $('dedicated').textContent = config.recipient ? 'Per ' + config.recipient : '';
  $('dedicated').hidden = !config.recipient;
  $('birthday').textContent = config.birthday;
  $('letter-title').textContent = config.letter.title;
  $('signature').textContent = config.letter.signature;
  $('signature').hidden = !config.letter.signature;
  $('track-title').textContent = config.music.title;
  $('artist').textContent = config.music.artist;
  $('artist').hidden = !config.music.artist;
  $('music-dedication').textContent = config.music.dedication;
  $('cover').addEventListener('load', () => { $('cover').hidden = false; });
  $('cover').addEventListener('error', () => { $('cover').hidden = true; });
  if (config.music.cover) $('cover').src = config.music.cover;
  atmosphere.resize();

  let introTimer;
  let gardenTimer;
  let gardenReady = false;
  const intro = $('intro');
  const garden = $('garden');
  garden.inert = true;

  function revealGarden(skipped) {
    if (gardenReady) return;
    clearTimeout(introTimer);
    clearTimeout(gardenTimer);
    body.classList.remove('awaiting');
    if (!skipped && !motion.matches) {
      intro.classList.add('intro-growing');
      body.classList.add('growing');
      gardenTimer = setTimeout(() => revealGarden(true), config.timing.growth * 1.4);
      setTimeout(() => atmosphere.start(), config.timing.growth * .64);
      return;
    }
    gardenReady = true;
    intro.classList.add('is-leaving');
    intro.inert = true;
    transition(.65).then(() => { intro.hidden = true; });
    body.classList.remove('growing');
    body.classList.add('garden-ready');
    atmosphere.start();
    garden.inert = false;
  }

  $('skip-intro').addEventListener('click', () => {
    body.classList.add('skip-growth');
    revealGarden(true);
    $('open-player').focus({preventScroll: true});
  });
  if (motion.matches) revealGarden(true);
  else introTimer = setTimeout(() => revealGarden(false), config.timing.intro);

  const dialog = $('experience');
  const letter = $('letter');
  const player = $('player');
  const paper = letter.querySelector('.paper');
  const paperScroll = letter.querySelector('.paper-scroll');
  const finish = $('finish-typing');
  const letterMusic = $('letter-to-player');
  const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('it', {granularity: 'grapheme'}) : null;
  const paragraphs = config.letter.paragraphs.map((text) => ({
    text, letters: segmenter ? Array.from(segmenter.segment(text), ({segment}) => segment) : Array.from(text),
  }));
  let current = null;
  let returnFocus = null;
  let changing = false;
  let closePending = false;
  let typingFrame = 0;
  let letterRead = false;

  function showFullLetter() {
    cancelAnimationFrame(typingFrame);
    letterRead = true;
    $('letter-copy').replaceChildren(...paragraphs.map(({text}) => {
      const node = document.createElement('p');
      node.textContent = text;
      return node;
    }));
    $('signature').hidden = !config.letter.signature;
    letterMusic.hidden = false;
    if (document.activeElement === finish) letterMusic.focus({preventScroll: true});
    finish.hidden = true;
  }

  function typeLetter() {
    if (motion.matches || letterRead || config.timing.typing <= 0) {
      showFullLetter();
      return;
    }
    const nodes = paragraphs.map(() => document.createElement('p'));
    $('letter-copy').replaceChildren(...nodes);
    finish.hidden = false;
    letterMusic.hidden = true;
    $('signature').hidden = true;
    const start = performance.now();
    function frame(now) {
      let remaining = Math.floor((now - start) / config.timing.typing);
      for (const [i, {letters}] of paragraphs.entries()) {
        const length = Math.max(0, Math.min(letters.length, remaining));
        const node = nodes[i];
        node.hidden = length === 0;
        if (node.dataset.length !== String(length)) {
          node.textContent = letters.slice(0, length).join('');
          node.dataset.length = String(length);
        }
        remaining -= letters.length;
      }
      if (remaining >= 0) showFullLetter();
      else typingFrame = requestAnimationFrame(frame);
    }
    typingFrame = requestAnimationFrame(frame);
  }

  function setOrigin(target, origin) {
    const source = origin.getBoundingClientRect();
    const destination = target.getBoundingClientRect();
    target.style.setProperty('--from-x', (source.left + source.width / 2 - destination.left - destination.width / 2) + 'px');
    target.style.setProperty('--from-y', (source.top + source.height / 2 - destination.top - destination.height / 2) + 'px');
    return source.width;
  }

  async function openExperience(next, trigger) {
    if (changing || current === next) return;
    changing = true;
    const panel = next === 'letter' ? letter : player;
    const swapping = dialog.open;
    if (swapping) await hidePanel();
    else {
      returnFocus = trigger;
      dialog.showModal();
      body.classList.add('modal-open');
    }
    current = next;
    dialog.setAttribute('aria-labelledby', next === 'letter' ? 'letter-title' : 'track-title');
    panel.hidden = false;
    if (next === 'letter') {
      const envelope = letter.querySelector('.stage-envelope');
      const sourceWidth = setOrigin(letter, $('open-letter').querySelector('.envelope'));
      letter.style.setProperty('--from-scale', sourceWidth / envelope.offsetWidth);
      paperScroll.scrollTop = 0;
    }
    // Read layout before changing classes so the transition starts at the source.
    panel.getBoundingClientRect();
    dialog.classList.add('is-open');

    if (next === 'letter') {
      letter.classList.add('arrived');
      await transition(.9);
      letter.classList.add('unsealed');
      await transition(.43);
      letter.classList.add('unfolded');
      await transition(.49);
      letter.classList.add('raised');
      await transition(.48);
      letter.classList.add('spread');
      paper.inert = false;
      $('close-letter').focus({preventScroll: true});
      typeLetter();
    } else {
      player.classList.add('ready');
      const record = player.querySelector('.player-art');
      if (!motion.matches && !swapping) {
        const width = setOrigin(record, $('open-player').querySelector('.vinyl'));
        const style = record.style;
        record.animate([
          {transform: 'translate(' + style.getPropertyValue('--from-x') + ',' + style.getPropertyValue('--from-y') + ') scale(' + width / record.offsetWidth + ')'},
          {transform: 'none'},
        ], {duration: config.timing.transition, easing: 'cubic-bezier(.22,.74,.24,1)'});
      }
      $('close-player').focus({preventScroll: true});
      await transition(.65);
    }
    changing = false;
    if (closePending) {
      closePending = false;
      closeExperience();
    }
  }

  async function hidePanel(closing = false) {
    if (current === 'letter') {
      cancelAnimationFrame(typingFrame);
      paper.inert = true;
      letter.classList.remove('spread');
      await transition(.65);
      letter.classList.remove('raised');
      await transition(.78);
      letter.classList.remove('unfolded');
      await transition(.5);
      letter.classList.remove('unsealed');
      await transition(.35);
      letter.classList.remove('arrived');
      if (closing) {
        dialog.classList.remove('is-open');
        body.classList.remove('modal-open');
      }
      await transition();
      letter.hidden = true;
    } else {
      player.classList.remove('ready');
      await transition(.72);
      player.hidden = true;
    }
    current = null;
  }

  async function closeExperience() {
    if (changing) {
      closePending = true;
      return;
    }
    if (!dialog.open) return;
    changing = true;
    if (current === 'player') {
      dialog.classList.remove('is-open');
      body.classList.remove('modal-open');
    }
    await hidePanel(true);
    dialog.classList.remove('is-open');
    body.classList.remove('modal-open');
    dialog.close();
    returnFocus?.focus({preventScroll: true});
    changing = false;
    closePending = false;
  }

  $('open-letter').addEventListener('click', (event) => openExperience('letter', event.currentTarget));
  $('open-player').addEventListener('click', (event) => openExperience('player', event.currentTarget));
  $('close-letter').addEventListener('click', closeExperience);
  $('close-player').addEventListener('click', closeExperience);
  finish.addEventListener('click', showFullLetter);
  letterMusic.addEventListener('click', (event) => openExperience('player', event.currentTarget));
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeExperience();
  });

  const audio = $('audio');
  const play = $('play');
  const seek = $('seek');
  const volume = $('volume');
  const mute = $('mute');
  const loop = $('loop');
  const restart = $('restart');
  const status = $('audio-status');
  const bars = Array.from({length: 21}, () => $('player').querySelector('.meter').appendChild(document.createElement('span')));
  let graph;
  let graphAttempted = false;
  let visualFrame = 0;
  let active = false;
  let loadPending = false;

  function setStatus(message) {
    status.textContent = message;
    status.hidden = !message;
  }

  function setLevel() {
    const level = Number(volume.value);
    if (graph) graph.gain.gain.value = level;
    else audio.volume = level;
    audio.muted = mute.getAttribute('aria-pressed') === 'true';
  }

  function prepareAudioGraph() {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!graphAttempted && Context) {
      graphAttempted = true;
      try {
        const context = new Context();
        const analyser = context.createAnalyser();
        analyser.fftSize = 256;
        const gain = context.createGain();
        gain.connect(context.destination);
        analyser.connect(gain);
        const source = context.createMediaElementSource(audio);
        source.connect(analyser);
        graph = {context, analyser, gain, bins: new Uint8Array(analyser.frequencyBinCount)};
        audio.volume = 1;
        setLevel();
      } catch {
        // HTML5 audio remains available on browsers without Web Audio support.
      }
    }
    graph?.context.resume().catch(() => {});
  }

  function formatTime(value) {
    if (!Number.isFinite(value)) return '–:–';
    const seconds = Math.max(0, Math.floor(value));
    return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  }

  function syncTimeline() {
    const available = Number.isFinite(audio.duration) && audio.duration > 0;
    seek.disabled = !available;
    restart.disabled = !available;
    seek.max = available ? audio.duration : 1;
    seek.value = available ? audio.currentTime : 0;
    $('elapsed').textContent = formatTime(audio.currentTime);
    $('duration').textContent = formatTime(audio.duration);
    seek.setAttribute('aria-valuetext', formatTime(audio.currentTime) + ' di ' + formatTime(audio.duration));
  }

  function animateMusic(now) {
    visualFrame = 0;
    if (!active || motion.matches || document.hidden) return;
    let average = 0;
    if (graph && !audio.muted) graph.analyser.getByteFrequencyData(graph.bins);
    for (const [i, bar] of bars.entries()) {
      // Only show measured levels. Leave the bars quiet if analysis is unavailable.
      const level = graph && !audio.muted ? graph.bins[i + 2] / 255 * graph.gain.gain.value : 0;
      average += level;
      if (current === 'player') bar.style.height = 3 + 23 * level + 'px';
    }
    if (Math.floor(now / 70) !== Math.floor((now - 17) / 70)) {
      root.style.setProperty('--music-light', String(.38 + average / bars.length * .62));
    }
    visualFrame = requestAnimationFrame(animateMusic);
  }

  function syncPlaying(value) {
    active = value;
    body.classList.toggle('is-playing', value);
    const canPause = !audio.paused && !audio.ended;
    play.textContent = canPause ? '❚❚' : '▶';
    play.setAttribute('aria-label', canPause ? 'Metti in pausa' : 'Riproduci');
    atmosphere.setPlaying(value);
    cancelAnimationFrame(visualFrame);
    visualFrame = 0;
    root.style.setProperty('--music-light', value ? '.38' : '0');
    if (value) visualFrame = requestAnimationFrame(animateMusic);
    else for (const bar of bars) bar.style.height = '';
  }

  volume.value = config.music.volume;
  audio.loop = Boolean(config.music.loop);
  loop.setAttribute('aria-pressed', String(audio.loop));
  setLevel();

  play.addEventListener('click', async () => {
    if (!audio.paused) {
      audio.pause();
      return;
    }
    if (loadPending) return;
    if (!config.music.file) {
      setStatus('La canzone non è ancora stata aggiunta.');
      return;
    }
    setStatus('');
    if (!audio.hasAttribute('src') || audio.error) audio.src = config.music.file;
    prepareAudioGraph();
    loadPending = true;
    play.setAttribute('aria-busy', 'true');
    try {
      await audio.play();
    } catch (error) {
      if (error.name !== 'AbortError') setStatus('Non riesco a riprodurre la canzone. Riprova o verifica il file audio.');
    } finally {
      loadPending = false;
      play.removeAttribute('aria-busy');
    }
  });
  restart.addEventListener('click', () => { audio.currentTime = 0; syncTimeline(); });
  seek.addEventListener('input', () => { audio.currentTime = Number(seek.value); syncTimeline(); });
  volume.addEventListener('input', setLevel);
  mute.addEventListener('click', () => {
    mute.setAttribute('aria-pressed', String(!audio.muted));
    setLevel();
    mute.textContent = audio.muted ? '♩' : '♬';
    mute.setAttribute('aria-label', audio.muted ? 'Riattiva audio' : 'Disattiva audio');
  });
  loop.addEventListener('click', () => {
    audio.loop = !audio.loop;
    loop.setAttribute('aria-pressed', String(audio.loop));
  });
  ['loadedmetadata', 'durationchange', 'timeupdate', 'emptied'].forEach((event) => audio.addEventListener(event, syncTimeline));
  audio.addEventListener('play', () => syncPlaying(false));
  audio.addEventListener('playing', () => { setStatus(''); syncPlaying(true); });
  ['pause', 'ended', 'waiting'].forEach((event) => audio.addEventListener(event, () => syncPlaying(false)));
  audio.addEventListener('error', () => {
    syncPlaying(false);
    setStatus('La traccia non è disponibile. Verifica il file audio indicato in config.js.');
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && active && !visualFrame) visualFrame = requestAnimationFrame(animateMusic);
  });
  motion.addEventListener('change', () => {
    if (motion.matches && !gardenReady) revealGarden(true);
    if (motion.matches && current === 'letter' && letter.classList.contains('spread')) showFullLetter();
    if (active) syncPlaying(true);
  });
})();
