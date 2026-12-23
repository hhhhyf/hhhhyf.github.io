(() => {
  'use strict';

  const query = new URLSearchParams(location.search);
  const video = document.createElement('video');
  if (query.get('player') === 'bink' || !video.canPlayType('video/mp4; codecs="avc1.4D401F, mp4a.40.2"')) return;

  const canvas = document.getElementById('canvas');
  const layer = document.createElement('div');
  const caption = document.createElement('div');
  const message = document.createElement('div');
  const retry = document.createElement('button');
  const glow = document.createElement('div');
  const trace = query.has('harness') || query.has('benchmark');
  const states = { waiting: 0, playing: 1, ended: 2, failed: 3 };
  const broken = new Set();
  let source = '';
  let active = false;
  let replay = false;
  let generation = 0;
  let lines = [];
  let frame = 0;
  let timeout = 0;
  let requested = 0;
  let presented = false;
  let wantsPlayback = false;
  let failedAt = 0;

  layer.hidden = true;
  layer.id = 'story-media';
  layer.style.cssText = 'position:fixed;overflow:hidden;pointer-events:none;z-index:3;background:#080504;color:#fff2d5';
  video.playsInline = true;
  video.preload = 'auto';
  video.disablePictureInPicture = true;
  video.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-position:center top';
  caption.style.cssText = 'position:absolute;inset:auto 0 0;height:26%;display:flex;justify-content:center;align-items:center;box-sizing:border-box;padding:6.8% 5% 0;text-align:center;line-height:1.25;text-shadow:0 1px 3px #150901,0 0 3px #150901;background:linear-gradient(transparent,rgba(18,9,5,.58) 64%,rgba(18,9,5,.47))';
  message.style.cssText = 'position:absolute;inset:0;place-items:center;display:grid;background:radial-gradient(ellipse,#291812,#0f0a08 75%);letter-spacing:.14em;color:#e4bd7e';
  retry.type = 'button';
  retry.textContent = '点按播放';
  retry.style.cssText = 'position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);pointer-events:auto;border:1px solid #ba9257;border-radius:4px;background:#301b10;color:#ffe1a3;padding:10px 24px;font:inherit;cursor:pointer';
  glow.style.cssText = 'position:absolute;inset:0;opacity:0;background:radial-gradient(ellipse,rgba(255,202,116,.46),rgba(213,108,42,.1) 75%)';
  layer.append(video, caption, message, retry, glow);
  document.body.append(layer);

  function log(event) {
    if (trace) console.log('STORY_VIDEO', event, replay ? 'memory' : 'opening',
      'time=' + video.currentTime.toFixed(3), 'elapsed=' + Math.round(performance.now() - requested));
  }

  function prepare(path) {
    const suffix = '/Content/' + path.replaceAll('\\', '/');
    const entry = window.Module?.wasmManifest?.find(file => file.path.endsWith(suffix));
    if (!entry || broken.has(entry.url)) return false;
    if (source !== entry.url) {
      source = entry.url;
      const url = new URL(source, document.baseURI);
      url.searchParams.set('size', entry.size);
      video.src = url.href;
      video.load();
      if (trace) console.log('STORY_VIDEO preload', source, entry.size);
    }
    return true;
  }

  function smooth(from, to, value) {
    const factor = Math.max(0, Math.min(1, (value - from) / (to - from)));
    return factor * factor * (3 - 2 * factor);
  }

  function layout(push = 0) {
    const bounds = canvas.getBoundingClientRect();
    const zoom = Math.min(bounds.width / 1920, bounds.height / 1080);
    const ratio = video.videoWidth ? video.videoWidth / video.videoHeight : 1.5;
    const fit = Math.min(bounds.width / ratio, bounds.height);
    const width = replay ? 1056 * zoom : fit * ratio * (1 - push) + 1920 * zoom * push;
    const height = replay ? 594 * zoom : fit * (1 - push) + 1080 * zoom * push;
    layer.style.width = width + 'px';
    layer.style.height = height + 'px';
    layer.style.left = bounds.left + (bounds.width - width) / 2 + (replay ? (98 + 528 - 960) * zoom : 0) + 'px';
    layer.style.top = bounds.top + (bounds.height - height) / 2 + (replay ? (188 + 297 - 540) * zoom : 0) + 'px';
    layer.style.fontSize = Math.max(12, height * .04) + 'px';
    caption.style.paddingTop = height * .07 + 'px';
  }

  function subtitles() {
    const time = video.currentTime;
    const line = lines.find(item => time >= item.start && time < item.end);
    if (!line) {
      if (caption.textContent) {
        caption.textContent = '';
        caption.style.opacity = '0';
      }
      return;
    }
    let first = 0;
    let last = line.quote.length;
    for (const [cut, offset] of line.breaks) {
      if (offset <= first || offset >= last || cut <= line.start || cut >= line.end) continue;
      if (time < cut) {
        last = offset;
        break;
      }
      first = offset;
    }
    const text = line.quote.slice(first, last);
    if (caption.textContent !== text) caption.textContent = text;
    const opacity = String(smooth(0, .09, time - line.start) * smooth(0, .13, line.end - time));
    if (caption.style.opacity !== opacity) caption.style.opacity = opacity;
  }

  function update() {
    subtitles();
    if (active && !video.paused) frame = requestAnimationFrame(update);
  }

  function fail(reason) {
    if (!source || broken.has(source)) return;
    failedAt = video.currentTime;
    broken.add(source);
    console.warn('STORY_VIDEO fallback', source, reason);
    ++generation;
    wantsPlayback = false;
    clearTimeout(timeout);
    video.removeAttribute('src');
    video.load();
  }

  function watch() {
    clearTimeout(timeout);
    if (active && wantsPlayback && retry.hidden && !document.hidden) {
      timeout = setTimeout(() => fail('no playback progress'), 20000);
    }
  }

  function promptPlay() {
    clearTimeout(timeout);
    message.textContent = '';
    retry.hidden = false;
    log('tap-required');
  }

  function start() {
    const session = ++generation;
    wantsPlayback = true;
    retry.hidden = true;
    watch();
    video.play().catch(error => {
      if (session !== generation || !active) return;
      if (error.name === 'NotAllowedError' || error.name === 'AbortError') {
        promptPlay();
      } else {
        fail(error.name);
      }
    });
  }

  function play(path, captions, memory, startAt, loop) {
    if (!prepare(path)) return false;
    cancelAnimationFrame(frame);
    requested = performance.now();
    active = true;
    replay = memory;
    presented = false;
    lines = captions;
    video.loop = loop;
    video.style.objectFit = replay ? 'fill' : 'cover';
    layer.style.opacity = '1';
    glow.style.opacity = '0';
    caption.style.opacity = '0';
    message.style.display = 'grid';
    message.textContent = replay ? '正在回忆…' : '正在放映…';
    layer.hidden = false;
    layout();
    if (Math.abs(video.currentTime - startAt) > .001) video.currentTime = startAt;
    log('play');
    start();
    return true;
  }

  function pause() {
    ++generation;
    wantsPlayback = false;
    video.pause();
    clearTimeout(timeout);
    cancelAnimationFrame(frame);
    if (active) subtitles();
    log('pause');
  }

  function close(fadeSeconds) {
    active = false;
    pause();
    retry.hidden = true;
    const began = performance.now();
    function dissolve(now) {
      const progress = (now - began) / (fadeSeconds * 1000);
      if (progress >= .75) {
        layer.hidden = true;
        return;
      }
      layout(smooth(0, .61, progress));
      const blend = smooth(.36, .75, progress);
      layer.style.opacity = String(1 - blend);
      glow.style.opacity = String(4 * blend * (1 - blend));
      frame = requestAnimationFrame(dissolve);
    }
    if (fadeSeconds > 0 && presented) frame = requestAnimationFrame(dissolve);
    else layer.hidden = true;
  }

  retry.addEventListener('click', start);
  new ResizeObserver(() => { if (active) layout(); }).observe(canvas);
  video.addEventListener('loadedmetadata', () => { if (active) layout(); });
  video.addEventListener('error', () => fail(video.error?.code));
  video.addEventListener('waiting', () => {
    if (active) {
      watch();
      log('waiting');
    }
  });
  function showFrame() {
    if (!active || !wantsPlayback || video.paused || video.seeking || video.readyState < 2) return;
    clearTimeout(timeout);
    if (presented) return;
    presented = true;
    message.style.display = 'none';
    retry.hidden = true;
    cancelAnimationFrame(frame);
    update();
    log('playing');
    if (trace && video.requestVideoFrameCallback) {
      const session = generation;
      video.requestVideoFrameCallback(() => {
        if (session === generation) log('frame');
      });
    }
  }
  video.addEventListener('playing', showFrame);
  video.addEventListener('seeked', showFrame);
  video.addEventListener('ended', () => {
    clearTimeout(timeout);
    if (!active) return;
    log('ended');
    if (trace && video.getVideoPlaybackQuality) {
      const quality = video.getVideoPlaybackQuality();
      console.log('STORY_VIDEO frames', quality.totalVideoFrames, 'dropped', quality.droppedVideoFrames);
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (!active || !wantsPlayback || video.ended) return;
    if (document.hidden) clearTimeout(timeout);
    else if (video.paused) promptPlay();
    else if (video.readyState < 3) watch();
  });

  window.storyMedia = {
    prepare, play, pause, close,
    set covered(value) { if (active && replay && layer.hidden !== value) layer.hidden = value; },
    get seconds() { return broken.has(source) ? failedAt : video.currentTime; },
    get duration() { return Number.isFinite(video.duration) ? video.duration : 0; },
    get state() {
      if (broken.has(source)) return states.failed;
      if (video.ended) return states.ended;
      return presented && !video.paused && !video.seeking ? states.playing : states.waiting;
    }
  };
})();
