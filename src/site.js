class Site {
  constructor(root, opts) {
    this.app = root;
    this.opts = opts || {};
  }
  start() {
    this.boot();
    return this;
  }
  stop() {
    (this.off || []).forEach((f) => f());
    this.on = false;
  }
  kit() {
    const app = this.app,
      W = app.ownerDocument.defaultView || window,
      D = app.ownerDocument,
      off = (this.off = []);
    const $ = (s, r) => (r || app).querySelector(s),
      $$ = (s, r) => Array.from((r || app).querySelectorAll(s));
    const on = (t, e, f, o) => {
      t.addEventListener(e, f, o);
      off.push(() => t.removeEventListener(e, f, o));
    };
    const calm = W.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const buzz = (p) => {
      try {
        if (W.navigator.vibrate) W.navigator.vibrate(p);
      } catch (e) {}
    };
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v)),
      mix = (a, b, t) => a + (b - a) * t;
    const run = (v, yes) => {
      if (!v) return;
      if (yes) {
        if (v.paused) {
          const p = v.play();
          if (p) p.catch(() => {});
        }
      } else if (!v.paused) v.pause();
    };
    /* a spring you can grab in the middle of its move */
    const spring = (x, draw, k, c) => {
      k = k || 210;
      c = c || 29;
      let v = 0,
        to = x,
        id = 0,
        last = 0,
        end = null;
      const step = (t) => {
        const dt = Math.min(0.034, Math.max(0.001, (t - last) / 1000));
        last = t;
        const n = Math.ceil(dt / 0.004),
          h = dt / n;
        for (let i = 0; i < n; i++) {
          v += (-k * (x - to) - c * v) * h;
          x += v * h;
        }
        if (Math.abs(x - to) < 0.0007 && Math.abs(v) < 0.006) {
          x = to;
          v = 0;
          id = 0;
          draw(x);
          const f = end;
          end = null;
          if (f) f();
          return;
        }
        draw(x);
        id = W.requestAnimationFrame(step);
      };
      off.push(() => W.cancelAnimationFrame(id));
      return {
        get x() {
          return x;
        },
        get to() {
          return to;
        },
        get moving() {
          return id !== 0;
        },
        go(t, vel, done) {
          to = t;
          end = done || null;
          if (vel != null) v = vel;
          if (calm) {
            x = to;
            v = 0;
            draw(x);
            const f = end;
            end = null;
            if (f) f();
            return;
          }
          if (!id) {
            last = W.performance.now();
            id = W.requestAnimationFrame(step);
          }
        },
        put(t) {
          W.cancelAnimationFrame(id);
          id = 0;
          v = 0;
          end = null;
          x = to = t;
          draw(x);
        },
      };
    };
    const MAIL = $MAIL;
    const copy = async (text) => {
      try {
        await W.navigator.clipboard.writeText(text);
        return true;
      } catch (e) {}
      try {
        const t = D.createElement('textarea');
        t.value = text;
        t.setAttribute('readonly', '');
        t.style.cssText = 'position:fixed;left:0;top:0;opacity:0;font-size:16px';
        app.appendChild(t);
        t.select();
        const ok = D.execCommand('copy');
        t.remove();
        return ok;
      } catch (e) {
        return false;
      }
    };
    /* phone or laptop: the stage gets .wide and each clip gets the file cut for that shape */
    const stage = $('.stage'),
      isWide = () => {
        const r = app.getBoundingClientRect();
        return r.width >= 860 && r.height >= 480 && r.width > r.height * 1.12;
      };
    /* keys work anywhere on the page; free is false when a button or link already has the key */
    const keys = (f) =>
      on(W, 'keydown', (e) => {
        if (e.altKey || e.ctrlKey || e.metaKey) return;
        const t = e.target;
        f(e, !(t && t.closest && t.closest('button,a')));
      });
    /* a pixel square must be a whole number of real screen dots, or the pattern shimmers */
    const snap = (k, up) => {
      const d = W.devicePixelRatio || 1;
      return Math.max(1, up ? Math.ceil(k * d - 0.001) : Math.round(k * d)) / d;
    };
    const shape = () => {
      const y = isWide();
      stage.classList.toggle('wide', y);
      return y;
    };
    const clip = (v, wide) => {
      const k = wide ? 'l' : 'p',
        s = v.getAttribute('data-' + k);
      if (!s || v.getAttribute('src') === s) return;
      v.setAttribute('poster', v.getAttribute('data-' + k + 'p'));
      v.setAttribute('src', s);
    };
    /* one push of the wheel or trackpad is one step. A trackpad keeps sending weaker and weaker events after you let go, so only a fresh push counts */
    const notch = (el, fn, ok, rest) => {
      let last = 0,
        dir = 0,
        used = false,
        floor = Infinity,
        peak = 0,
        acc = 0,
        rec = [],
        log = [],
        at = -9999;
      on(
        el,
        'wheel',
        (e) => {
          if (e.ctrlKey || !ok(e)) return;
          e.preventDefault();
          const k = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
          if (!k) return;
          const now = W.performance.now(),
            mag = Math.abs(k) * (e.deltaMode ? 33 : 1),
            d = k > 0 ? 1 : -1,
            same = now - last <= 220 && d === dir,
            busy = now - at < rest;
          last = now;
          dir = d;
          if (!same) {
            acc = 0;
            rec = [];
            log = [];
            used = now - at < rest * 0.6;
            floor = Infinity;
            peak = mag;
          }
          rec = rec.concat(mag).slice(-6);
          log = log.filter((x) => x[0] > now - 600).concat([[now, mag]]);
          if (used) {
            if (floor === Infinity && mag >= peak) peak = mag;
            else floor = Math.min(floor, mag);
            const r = rec.slice(-2),
              again =
                floor < Infinity &&
                r.length === 2 &&
                Math.min(r[0], r[1]) >= floor * 2 &&
                mag >= floor * 2.5 &&
                mag >= floor + 12;
            const avg = (a, z) => {
              const v = log.filter((x) => x[0] > now - z && x[0] <= now - a).map((x) => x[1]);
              return v.length ? v.reduce((p, q) => p + q, 0) / v.length : 0;
            };
            const a = avg(0, 250),
              b = avg(250, 500),
              steady = now - at > rest + 380 && b > 0 && a >= 8 && a >= b;
            if (busy || (!again && !steady)) return;
            acc = 24;
          }
          acc += mag;
          if (acc < 24) return;
          acc = 0;
          used = true;
          peak = mag;
          floor = Infinity;
          rec = [];
          at = now;
          fn(d);
        },
        { passive: false },
      );
    };
    /* any picture, in black and white pixels: shrink it, sharpen it, then an 8 by 8 pattern decides which pixels light up */
    const BAY = [
      0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22,
      3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21,
    ].map((v) => (v + 0.5) / 64);
    let pad = null;
    const bits = (src, gw, gh, lev, px, py) => {
      const sw = src.videoWidth || src.naturalWidth || src.width,
        sh = src.videoHeight || src.naturalHeight || src.height;
      if (!sw || !sh) return null;
      if (!pad) {
        pad = D.createElement('canvas');
        pad.g = pad.getContext('2d', { willReadFrequently: true });
      }
      if (pad.width !== gw || pad.height !== gh) {
        pad.width = gw;
        pad.height = gh;
      }
      const g = pad.g,
        k = Math.max(gw / sw, gh / sh),
        dw = sw * k,
        dh = sh * k;
      g.imageSmoothingEnabled = true;
      g.imageSmoothingQuality = 'high';
      g.drawImage(src, (gw - dw) * (px == null ? 0.5 : px), (gh - dh) * (py == null ? 0.5 : py), dw, dh);
      let d;
      try {
        d = g.getImageData(0, 0, gw, gh).data;
      } catch (e) {
        return null;
      }
      const n = gw * gh,
        y = new Float32Array(n),
        o = new Uint8Array(n),
        hist = new Uint32Array(256);
      for (let i = 0; i < n; i++) {
        const v = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2];
        y[i] = v;
        hist[v | 0]++;
      }
      const cut = (p) => {
        let s = 0;
        for (let i = 0; i < 256; i++) {
          s += hist[i];
          if (s >= n * p) return i;
        }
        return 255;
      };
      const lo = cut(0.01),
        hi = Math.max(lo + 24, cut(0.985)),
        a = lev ? lev[0] : 0.05,
        z = lev ? lev[1] : 0.88,
        gm = lev ? lev[2] : 1;
      for (let r = 0; r < gh; r++)
        for (let c = 0; c < gw; c++) {
          const i = r * gw + c,
            v = y[i],
            m = (y[r ? i - gw : i] + y[r < gh - 1 ? i + gw : i] + y[c ? i - 1 : i] + y[c < gw - 1 ? i + 1 : i]) / 4;
          let t = (v + (v - m) * 0.9 - lo) / (hi - lo);
          t = t <= 0 ? 0 : t >= 1 ? 1 : gm === 1 ? t : Math.pow(t, gm);
          o[i] = (t - a) / (z - a) > BAY[(r & 7) * 8 + (c & 7)] ? 1 : 0;
        }
      return o;
    };
    const load = (url) =>
      new Promise((ok) => {
        const m = new W.Image();
        m.onload = () => ok(m);
        m.onerror = () => ok(null);
        m.src = url;
      });
    const every = (ms, f) => {
      const i = W.setInterval(f, ms);
      off.push(() => W.clearInterval(i));
      return i;
    };
    const later = (ms, f) => {
      const i = W.setTimeout(f, ms);
      off.push(() => W.clearTimeout(i));
      return i;
    };
    return {
      app,
      W,
      D,
      $,
      $$,
      on,
      calm,
      buzz,
      clamp,
      mix,
      run,
      spring,
      copy,
      every,
      later,
      stage,
      shape,
      clip,
      notch,
      bits,
      load,
      BAY,
      keys,
      snap,
    };
  }
  boot() {
    if (!this.app || this.on) return;
    this.on = true;
    const {
      app,
      W,
      D,
      $,
      $$,
      on,
      calm,
      buzz,
      clamp,
      mix,
      run,
      spring,
      copy,
      every,
      later,
      stage,
      shape,
      clip,
      notch,
      bits,
      load,
      BAY,
      keys,
      snap,
    } = this.kit();
    const L = $SLOTS,
      GROUPS = $GROUPS,
      MAIL = $MAIL,
      MASK = $MASKS,
      CUR = $CURSOR,
      LEV = $LEVELS,
      KIND = $KINDS,
      NEED = $NEED;
    let COLS = 6,
      wide = false;
    const cover = $('.cover'),
      head = $('.say'),
      cut = $('.cut'),
      world = $('.world'),
      press = $('.press'),
      who = $('.who'),
      menu = $('.menu'),
      view = $('.view'),
      still = $('.view .b'),
      vids = L.map((_, i) => $('.view video[data-i="' + i + '"]')),
      hero = $('.hero'),
      film = $('.view .film'),
      box = $('.box'),
      nm = $('.box .nm'),
      kd = $('.box .kd'),
      typed = $('.box .typed'),
      full = $('.box .full'),
      tiles = $$('.tile'),
      facts = $('.facts dl'),
      opts = $('.opts'),
      hd = $('.hd'),
      dpad = $('.dpad'),
      snd = $('.snd'),
      live = $('.sr'),
      cv = $('.cv'),
      art = $('.world .art'),
      caps = $$('.keys kbd'),
      ms = $('.keys .ms'),
      openT = $('.keys .w + em'),
      fks = $$('.fk'),
      grid = $('.grid'),
      slot = $('.slots i'),
      ft = $('.keys .ft'),
      disc = $('.boot'),
      stop = $('.stop'),
      sub = $('.sub'),
      said = $('.sub .typed'),
      line0 = $('.sub .full'),
      pips = $('.pips'),
      bA = $('.ab .A'),
      mv = $('.keys .mv'),
      ruler = $('.ruler');
    let at = 0,
      mode = 'boot',
      o = 0,
      list = [],
      timers = [],
      tk = 0,
      ac = null,
      bus = null,
      sound = true;
    const front = () => mode === 'title' || mode === 'boot';
    const clear = () => {
        timers.forEach((t) => W.clearTimeout(t));
        timers = [];
      },
      soon = (ms, f) => {
        timers.push(later(ms, f));
      };

    /* sound is on from the start. Browsers only let a page make noise after the first tap or key, so the first thing you hear is Press start */
    const tick = (p) => {
      if (awake()) buzz(p);
    };
    const awake = () => {
      const u = W.navigator.userActivation;
      return !u || u.hasBeenActive;
    };
    const amp = () => {
      if (!sound || !awake()) return null;
      try {
        if (!ac) {
          ac = new (W.AudioContext || W.webkitAudioContext)();
          const f = ac.createBiquadFilter();
          f.type = 'lowpass';
          f.frequency.value = 4800;
          bus = ac.createGain();
          bus.connect(f);
          f.connect(ac.destination);
        }
        if (ac.state !== 'running') ac.resume();
        return ac;
      } catch (e) {
        return null;
      }
    };
    const blip = (f0, f1, d, late, vol, type) => {
      const a = amp();
      if (!a) return;
      const t = a.currentTime + (late || 0),
        v = a.createOscillator(),
        g = a.createGain(),
        k = vol || 0.055;
      v.type = type || 'square';
      v.frequency.setValueAtTime(f0, t);
      v.frequency.exponentialRampToValueAtTime(f1, t + d * 0.5);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(k, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      v.connect(g);
      g.connect(bus);
      v.start(t);
      v.stop(t + d + 0.02);
    };
    /* air rushing past, for the trip through the full stop */
    let air = null;
    const whoosh = (f0, f1, d, vol) => {
      const a = amp();
      if (!a) return;
      if (!air) {
        air = a.createBuffer(1, a.sampleRate, a.sampleRate);
        const x = air.getChannelData(0);
        for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1;
      }
      const t = a.currentTime,
        n = a.createBufferSource(),
        f = a.createBiquadFilter(),
        g = a.createGain();
      n.buffer = air;
      f.type = 'bandpass';
      f.Q.value = 1.1;
      f.frequency.setValueAtTime(f0, t);
      f.frequency.exponentialRampToValueAtTime(f1, t + d * 0.8);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + d * 0.55);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      n.connect(f);
      f.connect(g);
      g.connect(bus);
      n.start(t);
      n.stop(t + d + 0.02);
    };
    const NOTE = [523.25, 659.25, 783.99, 987.77],
      note = (i) => NOTE[i % 4] * (1 + Math.floor(i / 4));
    const S = {
      move: () => blip(520, 520, 0.05, 0, 0.04),
      ok: () => blip(660, 990, 0.13),
      back: () => blip(440, 300, 0.11),
      no: () => blip(150, 110, 0.17),
      talk: (i) => blip([880, 990, 830][i % 3], 880, 0.02, 0, 0.02),
      start: () => {
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => blip(f, f, i === 3 ? 0.3 : 0.1, i * 0.075, 0.075));
        whoosh(260, 2600, 0.85, 0.16);
      },
      thud: () => blip(150, 60, 0.22, 0, 0.22, 'sine'),
      out: () => {
        [783.99, 659.25, 523.25].forEach((f, i) => blip(f, f, 0.09, i * 0.075, 0.04));
      },
      plop: () => {
        blip(420, 880, 0.09, 0, 0.1, 'sine');
      },
      /* every filter key has its own note, so two keys down is two notes, and all four is a chord */
      keys: (a) => a.forEach((i, k) => blip(note(i), note(i), 0.18, k * 0.06, 0.055)),
      up: (i) => blip(note(i), note(i) / 2, 0.09, 0, 0.04),
      wider: () => whoosh(280, 1500, 0.42, 0.07),
      smaller: () => whoosh(1400, 260, 0.34, 0.06),
    };
    const snd0 = $('.snd0'),
      mute = () => {
        sound = !sound;
        [snd, snd0, ms].forEach((x) => {
          x.textContent = sound ? 'Sound on' : 'Sound off';
        });
        [snd, snd0].forEach((x) => x.setAttribute('aria-pressed', String(sound)));
        tick(8);
        if (sound) S.ok();
      };
    on(snd, 'click', mute);
    on(snd0, 'click', (e) => {
      e.stopPropagation();
      mute();
    });

    /* words arrive one letter at a time; tap the box to finish the line */
    const neat = (t) => t.replace(/ (\S{1,10})$/, '\u00a0$1').replace(/(^|[ “])I /g, '$1I\u00a0');
    const say = (name, kind, text) => {
      text = neat(text);
      nm.textContent = name;
      kd.textContent = kind || '';
      full.textContent = text;
      live.textContent = name + '. ' + text;
      W.clearInterval(tk);
      if (calm) {
        typed.textContent = text;
        return;
      }
      let i = 0;
      typed.textContent = '';
      tk = every(17, () => {
        i += 1;
        typed.textContent = text.slice(0, i);
        if (i % 4 === 0) S.talk(i / 4);
        if (i >= text.length) W.clearInterval(tk);
      });
    };
    on(box, 'click', () => {
      W.clearInterval(tk);
      typed.textContent = full.textContent;
    });

    /* black and white first, then the real thing arrives in colour */
    const dissolve = (el, done) => {
      const set = (m) => {
        el.style.webkitMaskImage = m;
        el.style.maskImage = m;
        el.style.webkitMaskSize = el.style.maskSize = (8 * cell).toFixed(3) + 'px ' + (8 * cell).toFixed(3) + 'px';
      };
      if (calm) {
        set('none');
        el.style.visibility = 'visible';
        if (done) done();
        return;
      }
      MASK.forEach((m, i) =>
        soon(i * 46, () => {
          set(i === MASK.length - 1 ? 'none' : 'url(' + m + ')');
          el.style.visibility = 'visible';
        }),
      );
      if (done) soon(MASK.length * 46, done);
    };
    const hush = () => {
      vids.filter(Boolean).forEach((v) => {
        v.style.visibility = 'hidden';
        run(v, false);
      });
      unflip();
      film.pause();
      film.style.visibility = 'hidden';
    };
    /* the black and white picture is made on the spot, so every square lands on whole screen dots */
    let cell = 2,
      artZ = 2,
      pic = 0,
      turn = 0,
      beat = 0;
    const ink = (c, w, h, z) => {
      c.width = w;
      c.height = h;
      c.style.width = w + 'px';
      c.style.height = h + 'px';
      c.style.transform = 'scale(' + z + ')';
    };
    /* two pictures move by flipping between two frames, like an old game: the room behind his photo, and the seats in the last slot */
    let flip = () => {};
    const flips = (ms, step) => {
      let n = 0;
      flip = () => step((n = 1 - n));
      flip();
      W.clearInterval(beat);
      if (!calm) beat = every(ms, () => flip());
    };
    const unflip = () => {
      W.clearInterval(beat);
      hero.style.visibility = 'hidden';
    };
    /* his photo is a cut-out. It's put in the room here, so his collar ends where the text box begins on any phone */
    const him = (r, he, back) => {
      const d = Math.max(1, W.devicePixelRatio || 1),
        w = Math.round(r.width * d),
        h = Math.round(r.height * d),
        end = wide ? h : h - Math.round(24 * d),
        z = Math.ceil(Math.max(w / 206, h / 116)),
        k = end / he.naturalHeight,
        c = hero.getContext('2d');
      ink(hero, w, h, 1 / d);
      flips(480, (n) => {
        c.imageSmoothingEnabled = false;
        c.drawImage(back, 0, n * 116, 206, 116, w - 206 * z, Math.round((h - 116 * z) * (wide ? 0.7 : 0)), 206 * z, 116 * z);
        c.imageSmoothingEnabled = true;
        c.imageSmoothingQuality = 'high';
        c.drawImage(he, 0, end - he.naturalHeight * k, he.naturalWidth * k, he.naturalHeight * k);
      });
      dots(hero, [0.06, 0.9, 0.95]);
    };
    /* player one has the first seat. The second one is empty, until a visitor's email is ready */
    let taken = false;
    const seats = (r, strip, twin) => {
      const z = (cell = snap(Math.max(r.width / 206, r.height / 116), true)),
        w = Math.min(206, Math.ceil(r.width / z)),
        h = Math.min(116, Math.ceil(r.height / z)),
        x = (206 - w) >> 1,
        y = wide ? Math.round((116 - h) * 0.7) : Math.min(2, 116 - h);
      ink(cv, w, h, z);
      cv.getContext('2d').drawImage(twin, x, y, w, h, 0, 0, w, h);
      ink(hero, w, h, z);
      flips(420, (n) => hero.getContext('2d').drawImage(strip, x, (n + (taken ? 2 : 0)) * 116 + y, w, h, 0, 0, w, h));
    };
    const pose = async (g) => {
      const me = (turn += 1),
        [a, b] = await Promise.all(g.art.map(load));
      if (me !== turn || !a || !b) return;
      (g.id === 'me' ? him : seats)(view.getBoundingClientRect(), a, b);
      cv.style.visibility = 'visible';
      soon(calm ? 0 : 340, () => dissolve(hero));
    };
    /* any picture as black and white dots, big enough to fill the view */
    const dots = (m, lev) => {
      const r = view.getBoundingClientRect(),
        px = (cell = snap(wide ? Math.max(3, Math.round(r.width / 250)) : 2)),
        gw = Math.ceil(r.width / px),
        gh = Math.ceil(r.height / px),
        b = bits(m, gw, gh, lev);
      if (!b) return false;
      ink(cv, gw, gh, px);
      const c = cv.getContext('2d'),
        im = c.createImageData(gw, gh),
        q = new Uint32Array(im.data.buffer);
      for (let k = 0; k < b.length; k++) q[k] = b[k] ? 0xffffffff : 0xff000000;
      c.putImageData(im, 0, 0);
      return true;
    };
    const paint = async (i) => {
      const g = L[i],
        r = view.getBoundingClientRect(),
        v = vids[i];
      view.style.setProperty('--z', String(snap(r.width / 206, true)));
      view.classList.toggle('big', !!(v || g.art));
      cv.style.visibility = 'hidden';
      if (g.art) pose(g);
      if (!v) return;
      const m = await load(v.getAttribute(wide ? 'data-lp' : 'data-pp'));
      if (i === pic && m && dots(m, LEV[g.id])) cv.style.visibility = 'visible';
    };
    const show = (i) => {
      clear();
      hush();
      pic = i;
      turn += 1;
      if (L[i].w) still.src = L[i].w;
      paint(i);
      const v = vids[i];
      if (!v) return;
      clip(v, wide);
      v.preload = 'auto';
      soon(calm ? 0 : 340, () => {
        try {
          v.currentTime = 0;
        } catch (e) {}
        dissolve(v, () => run(v, true));
      });
      const n = vids[i + 1];
      if (n)
        soon(900, () => {
          clip(n, wide);
          n.preload = 'metadata';
        });
    };

    const pick = (i, quiet) => {
      if (i === at && !quiet) return;
      at = i;
      tiles.forEach((t, k) => {
        t.classList.toggle('on', k === i);
        t.setAttribute('aria-current', String(k === i));
      });
      if (tiles.includes(D.activeElement)) tiles[i].focus({ preventScroll: true });
      const g = L[i];
      if (wide) setFacts(g.facts);
      say(g.t, g.k, g.one);
      show(i);
      if (!quiet) {
        S.move();
        tick(7);
      }
    };
    /* the filter keys. Press one and only that kind stays, press another to add it, press again to let go. None down means everything */
    const down = new Set(),
      all = L.map((_, i) => i),
      total = KIND.filter((c) => c >= 0).length;
    let vis = all,
      inKeys = false,
      fi = 0,
      wipe = [];
    const head2 = () => (down.size ? vis.length + ' of ' + total + ' projects' : 'Choose a project');
    const cols = () => {
      const few = !wide && vis.length < 4;
      grid.classList.toggle('few', few);
      COLS = wide ? 12 : few ? 3 : 6;
    };
    const settle = () => {
      wipe.forEach((t) => W.clearTimeout(t));
      wipe = [];
      tiles.forEach((t, i) => {
        t.classList.toggle('gone', !vis.includes(i));
        t.classList.remove('out', 'in');
        t.style.left = t.style.top = t.style.width = t.style.height = '';
      });
    };
    const sift = () => {
      const g0 = grid.getBoundingClientRect(),
        was = {};
      vis.forEach((i) => {
        was[i] = tiles[i].getBoundingClientRect();
      });
      const old = vis;
      vis = all.filter((i) => !down.size || down.has(KIND[i]));
      settle();
      cols();
      hd.textContent = live.textContent = head2();
      if (calm) {
        if (vis.length && !vis.includes(at)) pick(vis[0], true);
        return;
      }
      old
        .filter((i) => !vis.includes(i))
        .forEach((i) => {
          const t = tiles[i],
            r = was[i];
          t.classList.remove('gone');
          t.classList.add('out');
          t.style.left = r.left - g0.left + 'px';
          t.style.top = r.top - g0.top + 'px';
          t.style.width = r.width + 'px';
          t.style.height = r.height + 'px';
        });
      vis.forEach((i, k) => {
        const t = tiles[i];
        if (!was[i]) {
          t.classList.add('in');
          return;
        }
        const n = t.getBoundingClientRect(),
          a = was[i];
        if (Math.abs(a.left - n.left) + Math.abs(a.top - n.top) + Math.abs(a.width - n.width) < 1) return;
        t.animate(
          [
            {
              transformOrigin: '0 0',
              transform: 'translate(' + (a.left - n.left) + 'px,' + (a.top - n.top) + 'px) scale(' + a.width / n.width + ')',
            },
            { transformOrigin: '0 0', transform: 'none' },
          ],
          { duration: 300, delay: k * 14, easing: 'cubic-bezier(.2,.85,.25,1)', fill: 'backwards' },
        );
      });
      const step = (k, m) => grid.style.setProperty(k, m);
      step('--in', 'linear-gradient(transparent,transparent)');
      step('--out', 'none');
      MASK.slice(0, -1)
        .reverse()
        .forEach((m, i) => wipe.push(later(i * 24, () => step('--out', 'url(' + m + ')'))));
      MASK.forEach((m, i) =>
        wipe.push(later(110 + i * 30, () => step('--in', i === MASK.length - 1 ? 'none' : 'url(' + m + ')'))),
      );
      wipe.push(
        later(MASK.length * 24, () =>
          tiles.forEach((t, i) => {
            if (t.classList.contains('out')) {
              t.classList.remove('out');
              t.classList.toggle('gone', !vis.includes(i));
            }
          }),
        ),
      );
      wipe.push(later(120 + MASK.length * 30, settle));
      if (vis.length && !vis.includes(at)) pick(vis[0], true);
    };
    const toggle = (i) => {
      const y = !down.has(i);
      if (y) down.add(i);
      else down.delete(i);
      fks[i].setAttribute('aria-pressed', String(y));
      if (y) S.keys([...down].sort());
      else S.up(i);
      tick(y ? 14 : 8);
      sift();
    };
    const letGo = () => {
      down.clear();
      fks.forEach((b) => b.setAttribute('aria-pressed', 'false'));
      S.back();
      tick(8);
      sift();
    };
    /* the cursor sits on a tile, or on a filter key */
    const aim = (i) => {
      const f = D.activeElement,
        held = tiles.includes(f) || fks.includes(f);
      inKeys = i >= 0;
      if (inKeys) fi = i;
      fks.forEach((b, k) => b.classList.toggle('cur', k === i));
      grid.classList.toggle('away', inKeys);
      openT.textContent = inKeys ? 'Press' : 'Open';
      ft.textContent = inKeys ? 'Projects' : 'Filter';
      const to = inKeys ? fks[i] : tiles[at];
      if (held && f !== to) to.focus({ preventScroll: true });
    };
    fks.forEach((b, i) => {
      on(b, 'pointerdown', () => b.classList.add('dn'));
      ['pointerup', 'pointercancel', 'pointerleave'].forEach((t) => on(b, t, () => b.classList.remove('dn')));
      on(b, 'focus', () => {
        if (mode === 'menu' && b.matches(':focus-visible') && !(inKeys && fi === i)) aim(i);
      });
      on(b, 'click', () => {
        if (mode === 'info') back();
        if (mode !== 'menu' || going) return;
        if (inKeys) aim(i);
        toggle(i);
      });
    });
    const lit = (n) => {
      o = n;
      Array.from(opts.children).forEach((c, k) => c.classList.toggle('on', k === n));
    };
    const setOpts = (a) => {
      list = a;
      opts.textContent = '';
      a.forEach((x, k) => {
        const e = D.createElement(x.href ? 'a' : 'button');
        if (x.href) {
          e.href = x.href;
          if (!x.href.startsWith('mailto:')) e.target = '_blank';
          e.rel = 'noopener';
        }
        e.className = 'opt';
        e.innerHTML = CUR + '<span></span>';
        e.lastChild.textContent = x.t;
        e.addEventListener('click', (ev) => {
          lit(k);
          if (!x.href) {
            ev.preventDefault();
            x.f();
          } else {
            S.ok();
            tick(12);
          }
        });
        e.addEventListener('pointermove', (ev) => {
          if (o !== k && (ev.movementX || ev.movementY)) lit(k);
        });
        opts.appendChild(e);
      });
      lit(0);
    };
    const make = (tag, ...inside) => {
      const e = D.createElement(tag);
      e.append(...inside);
      return e;
    };
    const three = (a) => a.map(([k, v]) => make('div', make('dt', k), make('dd', v)));
    const rows = (a) => a.flatMap(([k, v]) => [make('dt', k), make('dd', v)]);
    const setFacts = (a) => {
      facts.replaceChildren(...three(a || []));
      facts.style.display = a ? '' : 'none';
    };
    /* straight to another slot, and into it if asked */
    const to = (i, open) => {
      back();
      pick(i, true);
      if (open) enter();
    };
    const back = () => {
      path = [];
      mode = 'menu';
      openT.textContent = 'Open';
      menu.classList.remove('info', 'stk');
      hd.textContent = head2();
      const g = L[at];
      if (wide) setFacts(g.facts);
      say(g.t, g.k, g.one);
      if (pic !== at || taken) {
        taken = false;
        show(at);
      }
      S.back();
      tick(8);
      if (tiles.includes(D.activeElement) || (list.length && opts.contains(D.activeElement)))
        tiles[at].focus({ preventScroll: true });
    };
    const enter = () => {
      const g = L[at];
      if (g.id === 'lock') {
        S.no();
        tick([18, 40, 18]);
        box.classList.remove('shake');
        void box.offsetWidth;
        box.classList.add('shake');
        return;
      }
      mode = 'info';
      openT.textContent = 'Choose';
      menu.classList.add('info');
      S.ok();
      tick(14);
      if (g.id === 'new') {
        path = ['top'];
        talk();
        return;
      }
      hd.textContent = g.t;
      setFacts(g.facts);
      say(g.t, '', g.more);
      setOpts(choices(g));
      if (g.film) load(files(g)[1]);
    };
    const choices = (g) => {
      const a = [];
      if (g.id === 'me') a.push({ t: 'See my projects', f: () => to(1) }, { t: 'See what I use', f: stack }, { t: 'Let’s collab', f: () => to(L.length - 1, true) });
      if (g.film) a.push({ t: g.len, f: play });
      if (g.go) a.push({ t: g.go[0], href: g.go[1] });
      if (g.stack && g.id !== 'me') a.push({ t: 'See the tech stack', f: stack });
      a.push({ t: 'Back', f: back });
      return a;
    };
    /* what it's built with, and what each part does. Only for the people who ask */
    const stack = () => {
      const g = L[at],
        had = opts.contains(D.activeElement);
      menu.classList.add('stk');
      hd.textContent = g.id === 'me' ? 'What I use' : 'Tech stack';
      live.textContent = hd.textContent + '. ' + g.stack.map((x) => x.join(', ')).join('. ') + '.';
      facts.replaceChildren(...rows(g.stack));
      Array.from(facts.children).forEach((x, i) => {
        x.style.animationDelay = (i >> 1) * 80 + 'ms';
      });
      if (!calm) g.stack.slice(1).forEach((x, i) => soon((i + 1) * 80, S.move));
      S.ok();
      tick(12);
      setOpts([{ t: 'Back', f: unstack }]);
      if (had) opts.children[0].focus({ preventScroll: true });
    };
    const unstack = () => {
      const g = L[at],
        a = choices(g),
        had = opts.contains(D.activeElement),
        i = a.findIndex((x) => x.f === stack);
      menu.classList.remove('stk');
      hd.textContent = g.t;
      setFacts(g.facts);
      setOpts(a);
      lit(i);
      S.back();
      tick(8);
      if (had) opts.children[i].focus({ preventScroll: true });
    };
    /* talking in the last slot. path is the way in, one step a screen, so B goes back out one step at a time */
    let path = [];
    const letter = (need) => {
      const text = 'Hi Patrick, I saw your portfolio and I’d like ' + need + '.',
        rest = need.includes('job') ? 'The role: \nHow to reach me: ' : 'What it’s for: \nWhat it should do: \nWhen I need it: ';
      return {
        t: 'Your email is ready',
        say: '“' + text + '” Fill in the rest, then send it.',
        go: [
          { t: 'Open it in my email', href: 'mailto:' + MAIL + '?subject=Your%20portfolio&body=' + encodeURIComponent(text + '\n\n' + rest) },
          {
            t: 'Copy it instead',
            f: async () => {
              const e = opts.children[1].lastChild,
                ok = await copy('To: ' + MAIL + '\n\n' + text + '\n\n' + rest);
              e.textContent = ok ? 'Copied, with my address' : MAIL;
              if (ok) {
                S.ok();
                tick([10, 40, 14]);
              }
              later(ok ? 1900 : 6000, () => {
                e.textContent = 'Copy it instead';
              });
            },
          },
        ],
      };
    };
    const screen = (g, p) => {
      const n = p[p.length - 1];
      if (n === 'mail') return letter(g.talk[p[p.length - 2]].need);
      const k = g.talk[n];
      return Object.assign({}, k, {
        go: k.go.map(([t, a]) =>
          a === 'mail' || g.talk[a]
            ? { t, f: () => further(a) }
            : a.startsWith('see:')
              ? { t, f: () => only(GROUPS.indexOf(a.slice(4))) }
              : { t, href: a },
        ),
      });
    };
    const talk = () => {
      const g = L[at],
        x = screen(g, path),
        had = opts.contains(D.activeElement),
        now = x.pic ? L.findIndex((y) => y.id === x.pic) : at;
      hd.textContent = g.t;
      setFacts(x.facts || null);
      say(x.t, '', x.say);
      setOpts(x.go.concat({ t: 'Back', f: less }));
      if (had) opts.children[0].focus({ preventScroll: true });
      taken = path.includes('mail');
      if (now !== pic) show(now);
      else flip();
    };
    const further = (k) => {
      path.push(k);
      talk();
      S.ok();
      tick(12);
    };
    const less = () => {
      if (path.length < 2) {
        back();
        return;
      }
      path.pop();
      talk();
      S.back();
      tick(8);
    };
    /* back to the shelf with only one kind of project on it */
    const only = (i) => {
      back();
      down.clear();
      fks.forEach((b) => b.setAttribute('aria-pressed', 'false'));
      toggle(i);
    };
    /* the demo. The screen grows over the words and the choices, and the text box rides down on its edge to tell the story.
       A pauses, B goes back, left and right jump from scene to scene. On a laptop the screen fills the window, and the box
       hangs on the middle of its lower edge */
    let demo = null,
      loop = 0,
      sk = 0;
    const box4 = (el) => {
      const s = stage.getBoundingClientRect(),
        r = el.getBoundingClientRect();
      return { left: r.left - s.left + 'px', top: r.top - s.top + 'px', width: r.width + 'px', height: r.height + 'px' };
    };
    const files = (g) => g.film[wide ? 'l' : 'p'],
      risen = { opacity: 1, transform: 'none' },
      sunk = { opacity: 0, transform: 'translateY(22px)' };
    const glide = (el, a, b, ms, then) => {
      el.getAnimations().forEach((x) => x.cancel());
      if (calm) {
        if (then) then();
        return;
      }
      const m = el.animate([a, b], { duration: ms, easing: 'cubic-bezier(.22,1,.3,1)', fill: then ? 'forwards' : 'none' });
      if (then) m.onfinish = then;
    };
    /* how big it can get: down to the d-pad on a phone, down to the row of keys on a laptop. The box hangs 31px below it */
    const room = () => {
      const s = stage.getBoundingClientRect();
      let l = 0,
        t = 44,
        ww = s.width,
        low = Math.min(dpad.getBoundingClientRect().top - s.top - 14, t + (ww * 4) / 3 + 31),
        h = low - 31 - t;
      if (wide) {
        const space = $('.keys').getBoundingClientRect().top - s.top - 20 - 31 - 24;
        h = Math.min(space, ((s.width - 72) * 9) / 16);
        ww = (h * 16) / 9;
        l = (s.width - ww) / 2;
        t = 24 + (space - h) / 2;
        low = t + h + 31;
      }
      [
        ['--bl', l],
        ['--bt', t],
        ['--bw', ww],
        ['--bh', h],
        ['--low', low],
      ].forEach(([k, v]) => menu.style.setProperty(k, v.toFixed(2) + 'px'));
    };
    const does = (t) => {
      openT.textContent = bA.lastChild.textContent = t;
      bA.setAttribute('aria-label', 'A, ' + t.toLowerCase());
    };
    const tell = (n) => {
      const k = demo.tale[n],
        t = neat((wide && k[2]) || k[1]);
      demo.n = n;
      line0.textContent = live.textContent = t;
      W.clearInterval(sk);
      if (calm) {
        said.textContent = t;
        return;
      }
      let i = 0;
      said.textContent = '';
      sk = every(20, () => {
        i += 1;
        said.textContent = t.slice(0, i);
        if (i % 4 === 0) S.talk(i / 4);
        if (i >= t.length) W.clearInterval(sk);
      });
    };
    const follow = () => {
      if (!demo) return;
      loop = W.requestAnimationFrame(follow);
      const k = demo.tale,
        t = film.currentTime;
      let n = 0;
      while (n < k.length - 1 && t >= k[n + 1][0] - 0.02) n += 1;
      if (n !== demo.n) tell(n);
      const end = n < k.length - 1 ? k[n + 1][0] : film.duration || k[n][0] + 5;
      Array.from(pips.children).forEach((p, i) =>
        p.style.setProperty('--p', (i < n ? 1 : i > n ? 0 : clamp((t - k[n][0]) / (end - k[n][0]), 0, 1)).toFixed(3)),
      );
    };
    const roll = () => {
      demo.held = demo.over = false;
      run(film, true);
      does('Pause');
      hd.textContent = L[at].t;
    };
    const play = () => {
      const g = L[at],
        v0 = box4(view),
        b0 = box4(box);
      if (demo) return;
      clear();
      demo = { tale: g.tale, wide, n: -1, held: false, over: false, shut: false, had: opts.contains(D.activeElement) };
      if (demo.had) app.focus({ preventScroll: true });
      room();
      [film.src, film.poster] = files(g);
      menu.classList.add('demo');
      mv.textContent = 'Skip';
      pips.innerHTML = g.tale.map(() => '<i></i>').join('');
      tell(0);
      if (wide) glide(sub, sunk, risen, 440);
      else glide(sub, b0, box4(sub), 440);
      glide(view, v0, box4(view), 440);
      dissolve(film, () =>
        vids.filter(Boolean).forEach((v) => {
          v.style.visibility = 'hidden';
          run(v, false);
        }),
      );
      roll();
      follow();
      S.ok();
      S.wider();
      tick([12, 30, 10]);
    };
    const pause = () => {
      if (demo.over) {
        film.currentTime = 0;
        roll();
        S.ok();
      } else if (film.paused) {
        roll();
        S.ok();
      } else {
        demo.held = true;
        film.pause();
        does('Play');
        hd.textContent = 'Paused';
        S.back();
      }
      tick(10);
    };
    const jump = (d) => {
      const k = demo.tale,
        z = film.duration || 0,
        n = d < 0 && film.currentTime - k[demo.n][0] > 1.2 ? demo.n : demo.n + d;
      film.currentTime = n >= k.length ? Math.max(0, z - 0.05) : k[Math.max(0, n)][0] + 0.01;
      if (demo.over) roll();
      S.move();
      tick(7);
    };
    const leave = () => {
      if (demo.shut) return;
      const had = demo.had,
        v1 = box4(view),
        b1 = box4(sub);
      demo.shut = true;
      film.pause();
      W.cancelAnimationFrame(loop);
      W.clearInterval(sk);
      hd.textContent = L[at].t;
      does('Choose');
      mv.textContent = 'Move';
      S.back();
      S.smaller();
      tick(8);
      const still2 = () => [view, sub].forEach((x) => x.getAnimations().forEach((m) => m.cancel()));
      still2();
      menu.classList.remove('demo');
      const v0 = box4(view),
        b0 = box4(box);
      menu.classList.add('demo', 'shut');
      if (wide) glide(sub, risen, sunk, 160, () => {});
      else glide(sub, b1, b0, 300, () => {});
      glide(view, v1, v0, 300, () => {
        still2();
        menu.classList.remove('demo', 'shut');
        demo = null;
        film.style.visibility = 'hidden';
        film.removeAttribute('src');
        film.load();
        show(at);
        if (had && opts.children[0]) opts.children[0].focus({ preventScroll: true });
      });
    };
    on(film, 'ended', () => {
      if (!demo || demo.shut) return;
      demo.over = true;
      does('Replay');
    });
    on(film, 'waiting', () => {
      if (demo && !demo.held) hd.textContent = 'Loading';
    });
    on(film, 'playing', () => {
      if (demo && !demo.shut) hd.textContent = L[at].t;
    });
    on(view, 'click', () => {
      if (demo && !demo.shut) pause();
    });

    /* the opening: 0 is the words, 1 is the pixel world behind the full stop */
    let V = 0,
      w = 400,
      H = 700,
      dot = { x: 0, y: 0 },
      going = false;
    const mask = (el, m) => {
      const z = (8 * artZ).toFixed(3) + 'px';
      el.style.webkitMaskImage = el.style.maskImage = m;
      el.style.webkitMaskSize = el.style.maskSize = z + ' ' + z;
    };
    const fly = (x) => {
      V = x;
      const c = clamp(x, 0, 1);
      menu.style.visibility = front() ? 'hidden' : '';
      cover.style.visibility = c < 1 && front() ? 'visible' : 'hidden';
      run(cut, c < 1 && front());
      world.style.visibility = c > 0 && mode === 'title' ? 'visible' : 'hidden';
      head.style.transform =
        x < 0
          ? 'translateY(' + (-x * 160).toFixed(1) + 'px)'
          : c > 0
            ? 'scale(' + (1 + 5 * c * c * c + 0.35 * c).toFixed(4) + ')'
            : 'none';
      press.style.opacity = String(clamp(1 - c * 5, 0, 1));
      who.style.opacity = press.style.opacity;
      const far = Math.hypot(Math.max(dot.x, w - dot.x), Math.max(dot.y, H - dot.y)) + 4;
      world.style.clipPath =
        c >= 1
          ? 'none'
          : 'circle(' + (far * Math.pow(c, 1.7)).toFixed(1) + 'px at ' + dot.x.toFixed(1) + 'px ' + dot.y.toFixed(1) + 'px)';
      world.firstElementChild.style.transform = 'scale(' + (1.5 - 0.5 * c).toFixed(4) + ')';
    };
    const cam = spring(0, fly, 105, 20.5);
    const start = (vel) => {
      if (mode !== 'title' || going) return;
      going = true;
      landed();
      S.start();
      tick([10, 50, 18]);
      cam.go(1, vel || null, () => {
        const land = () => {
          mode = 'menu';
          fly(1);
          S.thud();
          pick(at, true);
          if (calm) {
            going = false;
            return;
          }
          world.style.visibility = 'visible';
          const m = MASK.slice(0, -1).reverse();
          m.forEach((x, i) =>
            later(i * 54, () => {
              mask(world, 'url(' + x + ')');
              tick(4);
            }),
          );
          later(m.length * 54, () => {
            world.style.visibility = 'hidden';
            mask(world, 'none');
            going = false;
          });
        };
        if (calm) land();
        else later(520, land);
      });
    };
    /* B on the menu goes back out through the full stop */
    const quit = () => {
      if (going) return;
      going = true;
      aim(-1);
      S.out();
      tick([14, 40, 10]);
      clear();
      W.clearInterval(tk);
      const out = () => {
        mode = 'title';
        hush();
        fly(1);
        cam.go(0, null, () => {
          going = false;
        });
      };
      if (calm) {
        out();
        return;
      }
      MASK.forEach((x, i) =>
        later(i * 40, () => {
          mask(world, i === MASK.length - 1 ? 'none' : 'url(' + x + ')');
          world.style.visibility = 'visible';
        }),
      );
      later(MASK.length * 40 + 120, out);
    };
    const tapKey = (k) => {
      const b = caps.find((x) => x.getAttribute('data-k') === k);
      if (!b) return;
      b.classList.add('dn');
      later(110, () => b.classList.remove('dn'));
    };
    const act = (k) => {
      tapKey(k);
      if (front()) {
        start();
        return;
      }
      if (demo) {
        if (demo.shut) return;
        if (k === 'a') pause();
        else if (k === 'b') leave();
        else if (k === 'left' || k === 'right') jump(k === 'right' ? 1 : -1);
        return;
      }
      if (k === 'a') {
        if (mode === 'menu') {
          if (inKeys) toggle(fi);
          else enter();
        } else {
          const x = list[o];
          if (x.href) opts.children[o].click();
          else x.f();
        }
        return;
      }
      if (going) return;
      if (k === 'b') {
        if (menu.classList.contains('stk')) unstack();
        else if (path.length) less();
        else if (mode === 'info') back();
        else if (down.size) letGo();
        else quit();
        return;
      }
      if (mode === 'info') {
        const d = k === 'down' ? 1 : k === 'up' ? -1 : 0;
        if (d && list.length > 1) {
          lit((o + d + list.length) % list.length);
          S.move();
          tick(7);
        }
        return;
      }
      const side = k === 'right' ? 1 : k === 'left' ? -1 : 0;
      if (inKeys) {
        aim(side ? (fi + side + fks.length) % fks.length : -1);
        S.move();
        tick(7);
        return;
      }
      const n = vis.length,
        p = Math.max(0, vis.indexOf(at)),
        r = Math.floor(p / COLS);
      if (side) {
        pick(vis[(p + side + n) % n]);
        return;
      }
      if (k === 'up' ? r > 0 : r < Math.ceil(n / COLS) - 1) {
        pick(vis[Math.min(n - 1, p + (k === 'up' ? -COLS : COLS))]);
        return;
      }
      aim(wide ? fi : Math.floor((((p % COLS) + 0.5) / COLS) * fks.length));
      S.move();
      tick(7);
    };
    this.act = act;
    this.S = S;
    this.start = start;
    this.quit = quit;
    /* tap it, or pull it open with your finger */
    let d = null,
      block = 0;
    on(cover, 'pointerdown', (e) => {
      if (e.button || mode !== 'title' || going || e.target === snd0) return;
      d = { id: e.pointerId, y: e.clientY, x0: V, ly: e.clientY, lt: e.timeStamp, v: 0, on: false };
    });
    on(W, 'pointermove', (e) => {
      if (!d || e.pointerId !== d.id) return;
      const dy = d.y - e.clientY;
      if (!d.on) {
        if (Math.abs(dy) < 7) return;
        d.on = true;
        landed();
        d.y = e.clientY;
        d.x0 = V;
        try {
          cover.setPointerCapture(e.pointerId);
        } catch (x) {}
        return;
      }
      const dt = Math.max(1, e.timeStamp - d.lt);
      d.v = mix(d.v, (d.ly - e.clientY) / dt, 0.55);
      d.ly = e.clientY;
      d.lt = e.timeStamp;
      let x = d.x0 + dy / (H * 0.8);
      if (x < 0) x *= 0.22;
      cam.put(Math.min(x, 0.94));
    });
    const up = (e) => {
      if (!d || e.pointerId !== d.id) return;
      const k = d;
      d = null;
      if (!k.on) return;
      block = e.timeStamp;
      const v = e.timeStamp - k.lt > 90 ? 0 : k.v;
      if (v > 0.25 || (V > 0.2 && v > -0.25)) start(clamp((v * 1000) / (H * 0.8), 0, 7));
      else cam.go(0);
    };
    on(W, 'pointerup', up);
    on(W, 'pointercancel', up);
    on(cover, 'click', (e) => {
      if (block && e.timeStamp - block < 60) return;
      start();
    });
    notch(
      cover,
      (n) => {
        if (n > 0) start();
      },
      () => mode === 'title',
      700,
    );
    tiles.forEach((t, i) =>
      on(t, 'focus', () => {
        if (mode !== 'menu' || !t.matches(':focus-visible')) return;
        if (inKeys) aim(-1);
        if (i !== at) pick(i);
      }),
    );
    tiles.forEach((t, i) =>
      on(t, 'click', () => {
        if (going) return;
        if (mode === 'info') {
          back();
          if (i !== at) pick(i);
          return;
        }
        if (mode !== 'menu') return;
        if (inKeys) aim(-1);
        if (i === at) enter();
        else pick(i);
      }),
    );

    /* the d-pad tilts where you press, and repeats while you hold */
    let rep = 0,
      dir = '';
    const where = (e) => {
      const r = dpad.getBoundingClientRect(),
        x = e.clientX - r.left - r.width / 2,
        y = e.clientY - r.top - r.height / 2;
      if (Math.hypot(x, y) < 10) return dir;
      return Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : y > 0 ? 'down' : 'up';
    };
    const hit = (k) => {
      dir = k;
      dpad.setAttribute('data-p', k);
      act(k);
    };
    on(dpad, 'pointerdown', (e) => {
      e.preventDefault();
      try {
        dpad.setPointerCapture(e.pointerId);
      } catch (x) {}
      const k = where(e);
      if (!k) return;
      hit(k);
      W.clearTimeout(rep);
      const go = () => {
        act(dir);
        rep = later(170, go);
      };
      rep = later(420, go);
    });
    on(dpad, 'pointermove', (e) => {
      if (!dir) return;
      const k = where(e);
      if (k && k !== dir) hit(k);
    });
    const off = () => {
      dir = '';
      W.clearTimeout(rep);
      dpad.removeAttribute('data-p');
    };
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => on(dpad, t, off));
    [
      ['.A', 'a'],
      ['.B', 'b'],
    ].forEach(([s, k]) => {
      const b = $(s);
      on(b, 'pointerdown', () => b.classList.add('dn'));
      ['pointerup', 'pointercancel', 'pointerleave'].forEach((t) => on(b, t, () => b.classList.remove('dn')));
      on(b, 'click', () => act(k));
    });
    on(stage, 'contextmenu', (e) => e.preventDefault());
    keys((e) => {
      const k = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', Escape: 'b', Backspace: 'b' }[e.key];
      if (k) {
        e.preventDefault();
        act(k);
      } else if (
        (e.key === 'Enter' || e.key === ' ') &&
        (!e.target.closest || !e.target.closest('button,a') || e.target.closest('.tile'))
      ) {
        e.preventDefault();
        act('a');
      } else if (e.key === 'm' || e.key === 'M') {
        tapKey('m');
        mute();
      }
    });
    caps.forEach((b) =>
      on(b, 'click', () => {
        const k = b.getAttribute('data-k');
        if (k === 'm') {
          tapKey('m');
          mute();
        } else act(k);
      }),
    );
    /* Some phones and apps draw every word bigger than the page asks, so no height here is a guess. A hidden copy of the menu holds each
       project in turn, to see where its list ends. No room above the buttons? The picture gives up height first, then the three facts
       step aside, and last the words shrink, though never below the size they were drawn for */
    let fitted = '';
    const fit = () => {
      const big = Math.max(1, ruler.offsetHeight / 100),
        key = [wide, stage.offsetWidth, stage.offsetHeight, ruler.offsetWidth, big].join(),
        type = (k) => app.style.setProperty('--type', k.toFixed(4));
      if (key === fitted) return;
      fitted = key;
      app.style.setProperty('--fixed', (1 / big).toFixed(4));
      type(1 / big);
      if (wide) return;
      const t = make('div'),
        copy = (e, all) => t.appendChild(e.cloneNode(all)),
        bar = copy($('.top'), true),
        pic = copy(view, false),
        b = copy(box, true),
        f = copy($('.facts'), true),
        keys = copy($('.flt'), true),
        shelf = copy(grid, false),
        pad = $('.dpad', copy($('.pad'), true)),
        [h, n, k, p, dl, ol] = ['h2', '.nm', '.kd', '.full', 'dl', '.opts'].map((s) => $(s, t)),
        air = (e) => pad.getBoundingClientRect().top - e.getBoundingClientRect().bottom - 8,
        fill = (x, y, z) => {
          n.textContent = x;
          k.textContent = y;
          p.textContent = neat(z);
        };
      const test = (lean) => {
        let left = 0,
          tall = 98,
          spill = false;
        const is = (c) => (t.className = 'menu ' + c + (lean ? ' lean' : '')),
          list = (a, m) => {
            dl.replaceChildren(...a);
            dl.style.display = a.length ? '' : 'none';
            ol.innerHTML = '<i class="opt"></i>'.repeat(m);
            left = Math.min(left, air(ol));
          };
        /* choosing: the box gets one height, so nothing jumps from project to project */
        is('');
        b.style.height = 'auto';
        L.forEach((x) => {
          fill(x.t, x.k, x.one);
          tall = Math.max(tall, b.offsetHeight);
          spill = spill || [bar, h, ...$$('span', keys)].some((e) => e.scrollWidth > e.clientWidth + 1);
        });
        b.style.height = tall + 'px';
        left = air(shelf);
        b.style.height = '';
        /* open, and its tech stack */
        L.filter((x) => x.facts).forEach((x) => {
          fill(x.t, '', x.more);
          is('info');
          list(three(x.facts), choices(x).length);
          if (!x.stack) return;
          is('info stk');
          list(rows(x.stack), 1);
        });
        is('info');
        L.filter((x) => x.talk).forEach((x) =>
          Object.keys(x.talk)
            .flatMap((y) => (x.talk[y].need ? [[y], [y, 'mail']] : [[y]]))
            .forEach((y) => {
              const s = screen(x, y);
              fill(s.t, '', s.say);
              list(three(s.facts || []), s.go.length + 1);
            }),
        );
        is('');
        const spare = Math.max(0, pic.offsetHeight - 96);
        return { lean, tall, less: clamp(-left, 0, spare), ok: !spill && -left <= spare };
      };
      t.style.visibility = 'hidden';
      dl.style.display = '';
      stage.appendChild(t);
      let r, z = 1;
      for (;;) {
        type(z);
        r = test(false);
        if (!r.ok) r = test(true);
        if (r.ok || z * big < 1.001) break;
        z = Math.max(1 / big, z - 0.04);
      }
      t.remove();
      menu.classList.toggle('lean', r.lean);
      menu.style.setProperty('--less', r.less.toFixed(2) + 'px');
      menu.style.setProperty('--box', r.tall + 'px');
    };
    const lay = () => {
      wide = shape();
      stage.classList.toggle('touch', W.navigator.maxTouchPoints > 0);
      fit();
      stage.style.setProperty('--who', who.offsetHeight + 'px');
      cols();
      const s = stage.getBoundingClientRect(),
        aw = wide ? 384 : 240,
        ah = wide ? 240 : 420,
        z = (artZ = snap(Math.max(s.width / aw, s.height / ah, wide ? 0 : 1.9), true));
      art.style.cssText =
        'width:' +
        (aw * z).toFixed(3) +
        'px;height:' +
        (ah * z).toFixed(3) +
        'px;left:' +
        ((s.width - aw * z) * (wide ? 0.35 : 0.5)).toFixed(2) +
        'px;top:' +
        (wide ? Math.max(s.height - ah * z, -27 * z) : (s.height - ah * z) * 0.5).toFixed(2) +
        'px';
      clip(cut, wide);
      w = s.width;
      H = s.height;
      head.style.transform = 'none';
      const q = $('.stop').getBoundingClientRect();
      dot = { x: q.left - s.left + q.width / 2, y: q.top - s.top + q.height / 2 };
      head.style.transformOrigin = dot.x - head.offsetLeft + 'px ' + (dot.y - head.offsetTop) + 'px';
      world.firstElementChild.style.transformOrigin = dot.x + 'px ' + dot.y + 'px';
      fly(V);
      const t = slot.getBoundingClientRect().width || 58,
        dp = W.devicePixelRatio || 1,
        whole = (x) => ((44 * Math.max(1, Math.floor((x * dp) / 44))) / dp).toFixed(3) + 'px';
      stage.style.setProperty('--tz', whole(t));
      stage.style.setProperty('--tz2', whole(t * 2 + 8));
      if (mode === 'boot') seat();
      if (demo) {
        /* turned or resized while playing: a phone cut can't become a laptop one, so go back to the choices */
        if (demo.wide !== wide) {
          demo.had = false;
          leave();
        } else room();
      } else if (!front()) show(pic);
    };

    /* loading. The pixel world comes up inside a circle as the files arrive, then the circle drops into place as the full stop */
    const N = 136,
      dc = $('.boot canvas'),
      dg = dc.getContext('2d'),
      dot0 = $('.boot i');
    let size = 272,
      seen = null,
      lev = -1,
      ready = false,
      over = false;
    const put = (x, y, k, q) => {
      disc.style.transform =
        'translate(' +
        (x - size / 2).toFixed(2) +
        'px,' +
        (y - size / 2 + (size * k * (q || 0)) / 2).toFixed(2) +
        'px) scale(' +
        (k * (1 + (q || 0))).toFixed(4) +
        ',' +
        (k * (1 - (q || 0))).toFixed(4) +
        ')';
    };
    const seat = () => {
      size = snap(Math.min(w * 0.66, H * 0.6) / N) * N;
      disc.style.width = disc.style.height = size + 'px';
      put(w / 2, H * 0.47, 1);
    };
    const grow = (p) => {
      const l = Math.floor(p * 64 + 0.001);
      if (l === lev) return;
      lev = l;
      const im = dg.createImageData(N, N),
        d32 = new Uint32Array(im.data.buffer),
        R = N / 2;
      for (let y = 0; y < N; y++)
        for (let x = 0; x < N; x++) {
          const r = Math.hypot(x + 0.5 - R, y + 0.5 - R),
            i = y * N + x;
          if (r < R)
            d32[i] = r > R - 1.4 || (BAY[(y & 7) * 8 + (x & 7)] * 64 < l && (!seen || seen[i])) ? 0xffffffff : 0xff000000;
        }
      dg.putImageData(im, 0, 0);
    };
    const look = async () => {
      const m = await load($DISC);
      if (!m) return;
      try {
        const c = D.createElement('canvas');
        c.width = c.height = N;
        const g = c.getContext('2d');
        g.drawImage(m, 0, 0);
        const d8 = g.getImageData(0, 0, N, N).data;
        seen = new Uint8Array(N * N);
        for (let i = 0; i < seen.length; i++) seen[i] = d8[i * 4] > 127 ? 1 : 0;
        lev = -1;
      } catch (e) {}
    };
    const landed = () => {
      if (over) return;
      over = true;
      app.classList.remove('booting');
      stop.style.visibility = '';
      disc.style.display = 'none';
    };
    const drop = () => {
      mode = 'title';
      ready = this.ready = true;
      lay();
      app.classList.add('up');
      live.textContent = 'Ready. Press start.';
      if (calm) {
        landed();
        return;
      }
      const x0 = w / 2,
        y0 = H * 0.47,
        k1 = stop.getBoundingClientRect().width / size,
        t1 = 0.46,
        d1 = 0.25,
        d2 = 0.13,
        end = t1 + d1 + d2,
        v0 = -H * 0.32,
        t0 = W.performance.now();
      let hit = false;
      const step = (now) => {
        if (over || !this.on) return;
        const t = Math.min(end, (now - t0) / 1000),
          G = (2 * (dot.y - y0 - v0 * t1)) / (t1 * t1),
          hop = (u, z) => 4 * (u / z) * (1 - u / z) * Math.min((G * z * z) / 8, H * 0.05),
          u = clamp(t / t1, 0, 1),
          sm = u * u * (3 - 2 * u),
          q = t > t1 && t < t1 + 0.1 ? 0.32 * Math.sin(((t - t1) / 0.1) * Math.PI) : 0;
        put(
          mix(x0, dot.x, 1 - Math.pow(1 - t / end, 2.1)),
          t < t1 ? y0 + v0 * t + (G * t * t) / 2 : dot.y - (t < t1 + d1 ? hop(t - t1, d1) : t < end ? hop(t - t1 - d1, d2) : 0),
          mix(1, k1, sm),
          q,
        );
        dot0.style.opacity = String(clamp(u * 1.7 - 0.7, 0, 1));
        if (!hit && t >= t1) {
          hit = true;
          S.plop();
          tick(12);
          app.classList.remove('booting');
          stop.style.visibility = 'hidden';
          const b = $$('.say .l b');
          b.forEach((x, i) =>
            x.animate([{ transform: 'translateY(130%)' }, { transform: 'translateY(0)' }], {
              duration: 760,
              delay: (b.length - 1 - i) * 75,
              easing: 'cubic-bezier(.2,.8,.2,1)',
              fill: 'backwards',
            }),
          );
          later(780, () => {
            if (over) return;
            stop.style.visibility = '';
            disc.style.opacity = '0';
            later(180, landed);
          });
        }
        if (t < end) W.requestAnimationFrame(step);
      };
      W.requestAnimationFrame(step);
    };
    const wait = () => {
      const q = [],
        k = wide ? NEED.l : NEED.p,
        add = (kb, f) => {
          const x = { kb, v: 0 };
          q.push(x);
          f((v) => {
            x.v = Math.max(x.v, v);
          });
        };
      let font = false,
        t0 = 0,
        last = 0,
        p = 0;
      const clipIn = (v, kb) =>
        add(kb, (set) => {
          const see = () => {
            const b = v.buffered,
              z = v.duration || 0;
            set(v.readyState > 3 || v.error ? 1 : z && b.length ? Math.min(0.96, b.end(b.length - 1) / z) : 0);
          };
          ['progress', 'loadeddata', 'canplaythrough', 'error'].forEach((e) => on(v, e, see));
          on(v, 'suspend', () => {
            if (v.readyState > 2) set(1);
          });
          v.preload = 'auto';
          see();
        });
      add(NEED.font, (set) => {
        const y = () => {
          font = true;
          if (this.on) lay();
          set(1);
        };
        if (D.fonts && D.fonts.load) D.fonts.load('900 40px "Schibsted Grotesk"').then(y, y);
        else y();
      });
      add(k.world, (set) => {
        const y = () => {
          look();
          set(1);
        };
        if (art.complete) {
          if (art.naturalWidth) y();
          else set(1);
        } else {
          on(art, 'load', y);
          on(art, 'error', () => set(1));
        }
      });
      clipIn(cut, k.films[0]);
      clip(vids[1], wide);
      clipIn(vids[1], k.films[1]);
      k.pics.forEach(([u, kb]) =>
        add(kb, (set) => {
          load(u).then(() => set(1));
        }),
      );
      const sum = q.reduce((a, x) => a + x.kb, 0);
      const step = (t) => {
        if (mode !== 'boot' || !this.on) return;
        if (!t0) t0 = last = t;
        const gone = t - t0;
        let real = q.reduce((a, x) => a + x.kb * x.v, 0) / sum;
        if (gone > 14000 || (gone > 7000 && font && seen)) real = 1; /* never keep a slow connection waiting for ever */
        p = Math.min(real, p + Math.min(50, t - last) / 1300);
        last = t;
        grow(p);
        press.style.setProperty('--p', p.toFixed(3));
        if (p > 0.9995) {
          later(140, drop);
          return;
        }
        W.requestAnimationFrame(step);
      };
      W.requestAnimationFrame(step);
      later(200, () => {
        const more = k.rest.slice(),
          next = () => {
            const u = more.shift();
            if (u && this.on) load(u).then(next);
          };
        const h = every(400, () => {
          if (ready) {
            W.clearInterval(h);
            next();
          }
        });
      });
    };
    lay();
    on(W, 'resize', lay);
    if (D.fonts)
      D.fonts.ready.then(() => {
        if (this.on) lay();
      });
    if (this.opts.start) {
      mode = 'menu';
      ready = this.ready = true;
      landed();
      fly(1);
      world.style.visibility = 'hidden';
      pick(Math.max(0, L.findIndex((g) => g.id === this.opts.start)), true);
    } else {
      live.textContent = 'Loading';
      wait();
    }
  }
}
