/* Diagram engine: draws the plan, places each person by role icon, and animates the moves in
   scenes.js step by step. Used by the app (interactive) and by print.html (static drawings). */
(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const SPEED = 90;          // plan units per second
  const MARK_DUR = 1.6;      // seconds a bow or hand-off stays marked
  const TURN_DUR = 0.35;
  const FACE = { S: 0, W: Math.PI / 2, N: Math.PI, E: -Math.PI / 2 };   // east is up the page

  const el = (tag, attrs, parent) => {
    const n = document.createElementNS(NS, tag);
    if (attrs) for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };
  const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const pathLen = (pts) => { let L = 0; for (let i = 1; i < pts.length; i++) L += dist(pts[i - 1], pts[i]); return L; };
  function along(pts, f) {
    if (pts.length === 1) return [pts[0][0], pts[0][1], null];
    let d = Math.max(0, Math.min(1, f)) * pathLen(pts);
    for (let i = 1; i < pts.length; i++) {
      const s = dist(pts[i - 1], pts[i]);
      if (d <= s || i === pts.length - 1) {
        const t = s ? Math.min(1, d / s) : 1;
        return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t,
                Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0])];
      }
      d -= s;
    }
  }
  const ease = (t) => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const lerp = (a, b, t) => a + (b - a) * t;
  const lerpView = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
  const angleOf = (f) => (typeof f === "number" ? f : FACE[f]);
  // the Play button's two faces; its spoken name is the word shown, so the glyph is hidden from a screen reader
  const PLAY = `<span aria-hidden="true">&#9654;&#xFE0E; </span>Play`, PAUSE = `<span aria-hidden="true">&#10074;&#10074; </span>Pause`;
  // the speeds of playback (the Rector, December 16, 2026): the timing of every beat and move is scaled, nothing drawn changes.
  // Later that day: "1x should be what half is now, half should be half of that, and we should go up to 4x": 1x plays at
  // half the rate of the scenes' own timing (RATE), and the choices run from 0.5x to 4x (4x is the earlier 2x)
  const SPEEDS = [0.5, 1, 1.5, 2, 3, 4];
  const RATE = 0.5;

  /* ------------------------------------------------------------ compile a part's choreography */
  function compile(scene, opts) {
    const incense = !!opts.incense;
    const keep = (x) => !(x.incense && !incense);
    const cast = {};
    for (const id in scene.cast) {
      const c = scene.cast[id];
      if (!keep(c)) continue;
      cast[id] = { id, role: c.role, at: c.at.slice(), face: angleOf(c.face || "E"), hidden: !!c.hidden };
    }
    const tracks = {}; for (const id in cast) tracks[id] = [];
    const marks = [];
    const beats = [];
    const stepTime = {};
    let t = 0, view = scene.view || [0, 0, 864, 1200];
    const pos = {}; for (const id in cast) pos[id] = { at: cast[id].at.slice(), face: cast[id].face, hidden: cast[id].hidden };
    for (const b of scene.beats) {
      const start = t;
      const ends = {};                      // per actor: when its last move in this beat ends
      let beatEnd = start + 0.6;
      for (const m of (b.moves || [])) {
        if (!keep(m) || !cast[m.who]) continue;
        const prevEnd = ends[m.who] != null ? ends[m.who] : start;
        const t0 = m.after ? prevEnd + (m.wait || 0) : start + (m.t0 || 0);
        let seg;
        if (m.path) {
          const path = m.path.map((p) => p.slice());
          const dur = m.dur || Math.max(0.4, pathLen(path) / SPEED);
          seg = { t0, t1: t0 + dur, path, face: m.face != null ? angleOf(m.face) : null, faceTo: m.faceTo || null,
                  hide: !!m.hide, show: !!m.show };
          pos[m.who].at = path[path.length - 1].slice();
          pos[m.who].hidden = !!m.hide;
        } else {
          seg = { t0, t1: t0 + (m.dur || TURN_DUR), path: [pos[m.who].at.slice()], face: m.face != null ? angleOf(m.face) : null,
                  hide: false, show: false, turn: true };
        }
        tracks[m.who].push(seg);
        ends[m.who] = seg.t1;
        beatEnd = Math.max(beatEnd, seg.t1);
      }
      for (const k of (b.marks || [])) {
        if (!keep(k)) continue;
        const who = Array.isArray(k.who) ? k.who : [k.who];
        const t0 = start + (k.t0 || 0);
        const dur = k.dur || MARK_DUR;
        for (const w of who) if (cast[w]) marks.push({ who: w, t0, t1: t0 + dur, text: k.text, kind: k.kind || "ring" });
        beatEnd = Math.max(beatEnd, t0 + dur);
      }
      const keys = Array.isArray(b.step) ? b.step : [b.step];
      const v = b.view || view;
      beats.push({ keys, t0: start, t1: beatEnd + 0.25, view: v, viewFrom: b.viewFrom || null, pan: !!b.pan });
      for (const k of keys) if (stepTime[k] == null) stepTime[k] = start;
      view = v;
      t = beatEnd + 0.25;
    }
    return { cast, tracks, marks, beats, stepTime, total: t, startView: scene.view || beats[0]?.view || [0, 0, 864, 1200] };
  }

  /* state of one actor at time t */
  function actorAt(comp, id, t, cache) {
    if (cache[id]) return cache[id];
    const c = comp.cast[id];
    const st = { at: c.at, face: c.face, hidden: c.hidden, moving: false };
    cache[id] = st;                       // set early, so two people facing each other do not loop
    let faceTo = null;
    for (const s of comp.tracks[id]) {
      if (t < s.t0) break;
      if (s.show) st.hidden = false;
      if (s.turn) {
        const target = s.face != null ? s.face : st.face;
        if (t < s.t1) {
          if (faceTo && comp.cast[faceTo]) {    // someone facing another person begins the turn from that facing
            const o = actorAt(comp, faceTo, t, cache);
            st.face = Math.atan2(o.at[1] - st.at[1], o.at[0] - st.at[0]);
          }
          st.face = st.face + angleDiff(st.face, target) * ease((t - s.t0) / (s.t1 - s.t0));
        } else st.face = target;
        faceTo = null;
        continue;
      }
      if (t < s.t1) {
        const p = along(s.path, ease((t - s.t0) / (s.t1 - s.t0)));
        st.at = [p[0], p[1]];
        if (p[2] != null) st.face = p[2];
        st.moving = true;
        faceTo = null;
      } else {
        st.at = s.path[s.path.length - 1];
        st.moving = false;
        st.hidden = s.hide;
        if (s.face != null) { st.face = s.face; faceTo = null; }
        else if (s.faceTo) faceTo = s.faceTo;
        else { const p = along(s.path, 1); if (p[2] != null) st.face = p[2]; faceTo = null; }
      }
    }
    if (faceTo && comp.cast[faceTo]) {
      const o = actorAt(comp, faceTo, t, cache);
      st.face = Math.atan2(o.at[1] - st.at[1], o.at[0] - st.at[0]);
    }
    return st;
  }
  function angleDiff(a, b) { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; }

  function viewAt(comp, t) {
    let prev = comp.startView;
    for (const b of comp.beats) {
      if (t < b.t0) break;
      const from = b.viewFrom || prev;
      const span = b.pan ? (b.t1 - b.t0) : Math.min(0.8, b.t1 - b.t0);
      if (t < b.t0 + span) return lerpView(from, b.view, ease((t - b.t0) / span));
      prev = b.view;
    }
    return prev;
  }

  /* ------------------------------------------------------------ the drawing */
  function buildSvg(host, data, opts) {
    const svg = el("svg", { class: "plan-svg", viewBox: "250 170 380 230", role: "img",
                            "aria-label": opts.label || "Floor plan of Trinity Church" });
    const defs = el("defs", null, svg);
    for (const code in data.icons) {
      const ic = data.icons[code];
      const sym = el("symbol", { id: "ic-" + code + (opts.uid || ""), viewBox: ic.viewBox }, defs);
      sym.innerHTML = ic.svg;
    }
    const mk = el("marker", { id: "arrow" + (opts.uid || ""), viewBox: "0 0 10 10", refX: "7", refY: "5",
                              markerWidth: "4.5", markerHeight: "4.5", orient: "auto-start-reverse" }, defs);
    el("path", { d: "M0,0 L10,5 L0,10 z", fill: "context-stroke" }, mk);
    el("rect", { class: "plan-paper", x: -500, y: -500, width: 1900, height: 2200 }, svg);
    const base = el("g", { class: "plan-base" }, svg); base.innerHTML = data.plan.base;
    const labels = el("g", { class: "plan-labels" }, svg); labels.innerHTML = data.plan.labels;
    const paths = el("g", { class: "plan-paths" }, svg);
    const actors = el("g", { class: "plan-actors" }, svg);
    host.appendChild(svg);
    return { svg, labels, paths, actors };
  }

  /* Two layers within the figures' group (the Rector, December 16, 2026): every ring and arrow first, then every icon,
     so that where figures stand close the rings always lie under the icons, whatever the order they are drawn in. */
  function figureLayers(g) {
    let rings = g.querySelector(":scope > g.actor-rings");
    if (!rings) { rings = el("g", { class: "actor-rings" }, g); el("g", { class: "actor-icons" }, g); }
    return [rings, g.querySelector(":scope > g.actor-icons")];
  }
  function drawActor(g, data, id, role, st, size, selected, uid, ghost) {
    const [rings, icons] = figureLayers(g);
    const attrs = () => ({ class: "actor" + (selected ? " sel" : "") + (ghost ? " ghost" : ""), "data-role": role,
                           transform: `translate(${st.at[0].toFixed(2)} ${st.at[1].toFixed(2)})` });
    const a = el("g", attrs(), rings), b = el("g", attrs(), icons);
    el("circle", { class: "halo", r: (size * 0.78).toFixed(2) }, a);
    const ang = st.face;
    if (ang != null && !ghost) {
      const r = size * 0.78, w = size * 0.26;
      const tip = [Math.cos(ang) * (r + w * 0.9), Math.sin(ang) * (r + w * 0.9)];
      const b1 = [Math.cos(ang + 0.42) * r, Math.sin(ang + 0.42) * r];
      const b2 = [Math.cos(ang - 0.42) * r, Math.sin(ang - 0.42) * r];
      el("path", { class: "facing", d: `M${tip[0].toFixed(2)},${tip[1].toFixed(2)} L${b1[0].toFixed(2)},${b1[1].toFixed(2)} L${b2[0].toFixed(2)},${b2[1].toFixed(2)} Z` }, a);
    }
    // the icon turns with the arrow (the Rector, December 16, 2026: the arrows are sometimes hidden when two people stand
    // side by side): its top points the way the person faces, upright when facing east, up the page; through a turn it
    // turns as the arrow does
    const use = { href: "#ic-" + role + (uid || ""), x: (-size / 2).toFixed(2), y: (-size / 2).toFixed(2),
                  width: size.toFixed(2), height: size.toFixed(2) };
    if (ang != null) use.transform = `rotate(${((ang + Math.PI / 2) * 180 / Math.PI).toFixed(1)})`;
    el("use", use, b);
    return b;
  }

  /* ------------------------------------------------------------ interactive diagram */
  class Diagram {
    constructor(host, data, scenes, opts = {}) {
      this.data = data; this.scenes = scenes; this.opts = opts;
      this.uid = opts.uid || "";
      this.host = host;
      host.classList.add("diagram");
      const fig = document.createElement("div"); fig.className = "diagram-figure"; host.appendChild(fig);
      this.parts = buildSvg(fig, data, { uid: this.uid });
      // the caption is a live region only while the reader runs the diagram with its own controls (Play and the arrows);
      // as the reader scrolls, the step's text is already in front of them, so the caption keeps quiet (v35, finding R5-12)
      this.caption = document.createElement("div"); this.caption.className = "diagram-caption"; this.caption.setAttribute("aria-live", "off");
      host.appendChild(this.caption);
      this.controls = document.createElement("div"); this.controls.className = "diagram-controls";
      this.controls.innerHTML =
        `<button type="button" data-act="prev" aria-label="Previous step">&#9664;&#xFE0E;</button>` +
        `<button type="button" data-act="play">${PLAY}</button>` +
        `<button type="button" data-act="next" aria-label="Next step">&#9654;&#xFE0E;&#9654;&#xFE0E;</button>` +
        `<label class="spd"><span class="spd-lbl">Speed</span> <select data-act="speed">${SPEEDS.map((v) => `<option value="${v}">${v}\u00d7</option>`).join("")}</select></label>` +
        // how far Play runs (the Rector, December 16, 2026): to the end of the section, or on through every section shown
        `<label class="spd thru"><span class="spd-lbl">Play</span> <select data-act="through" aria-label="Play: section by section, or the whole liturgy"><option value="0">section by section</option><option value="1">whole liturgy</option></select></label>` +
        `<label class="chk"><input type="checkbox" data-act="labels"> Place names</label>`;
      host.appendChild(this.controls);
      this.controls.addEventListener("click", (e) => {
        const b = e.target.closest("button"); if (!b) return;
        const act = b.dataset.act;
        this.caption.setAttribute("aria-live", "polite");
        // Play begins the step shown at its start when that step was shown done and has not been played since (the
        // Rector, December 16, 2026: it began at step 2, the first step being shown done); at the end it begins again
        // Play begins the step shown, from its start, however it came to be shown: by the page, by a tap, by the reader's
        // scroll, or by an arrow (the Rector, December 16, 2026: "the liturgy not starting at the beginning"). Paused in
        // the middle of a movement, it goes on from there. At the end of a part, with the whole liturgy chosen, it goes
        // on to the next part; otherwise, and at the end of the last, it begins the part again.
        if (act === "play") {
          if (this.playing) this.pause();
          else if (!this.comp) return;
          else if (this.fromStart != null) this.play(this.fromStart);
          else if (this.t < this.comp.total - 0.05) this.play();
          else if (!(this.through && this.onEnd && this.onEnd())) this.play(0);
        }
        if (act === "prev") this.stepBy(-1);
        if (act === "next") this.stepBy(1);
      });
      const lab = this.controls.querySelector("[data-act=labels]");
      lab.checked = opts.labels !== false;
      lab.addEventListener("change", () => { this.setLabels(lab.checked); if (opts.onLabels) opts.onLabels(lab.checked); });
      this.setLabels(lab.checked);
      this.speed = SPEEDS.includes(opts.speed) ? opts.speed : 1;
      const spd = this.controls.querySelector("[data-act=speed]");
      spd.value = String(this.speed);
      spd.addEventListener("change", () => { this.speed = Number(spd.value) || 1; if (opts.onSpeed) opts.onSpeed(this.speed); });
      this.through = !!opts.through;
      const thr = this.controls.querySelector("[data-act=through]");
      thr.value = this.through ? "1" : "0";
      thr.addEventListener("change", () => { this.through = thr.value === "1"; if (opts.onThrough) opts.onThrough(this.through); });
      this.onEnd = null;                                  // the page's: Play has reached the end of the part (whole liturgy)
      this.onEdge = null;                                 // the page's: an arrow pressed at the first or last step of the part
      this.fromStart = null;                              // the start of a step shown done and not yet played
      this.selected = new Set(opts.roles || []);
      this.playing = false; this.t = 0; this.raf = null; this.stopAt = null;
      this.onStep = opts.onStep || null;
      this.reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    }
    setLabels(on) { this.parts.labels.style.display = on ? "" : "none"; }
    setRoles(codes) { this.selected = new Set(codes || []); this.render(this.t); }
    load(partId, incense) {
      const sc = this.scenes[partId];
      this.partId = partId;
      this.comp = sc ? compile(sc, { incense }) : null;
      this.pause();
      this.t = 0; this.asked = null; this.rest = null; this.fromStart = null;
      this.host.classList.toggle("empty", !this.comp);
      if (this.comp) this.render(0);
    }
    beatIndexAt(t) { const bs = this.comp.beats; let i = -1; for (let k = 0; k < bs.length; k++) if (t >= bs[k].t0 - 1e-6) i = k; return i; }
    stepBy(dir) {
      if (!this.comp) return;
      const bs = this.comp.beats;
      const resting = this.rest != null;                  // on a step with no movement, between two beats
      const i = resting && this.t === 0 ? -1 : this.beatIndexAt(this.t);
      let j;
      // with the whole liturgy chosen, the arrows go on into the next section, or back into the one before
      const moving = this.playing && i >= 0 && this.t - bs[i].t0 > 0.4;
      if (this.through && this.onEdge && ((dir > 0 && i >= bs.length - 1 && (this.playing || this.t > bs[i].t0 + 0.05)) || (dir < 0 && !moving && (i < 0 || (i === 0 && !resting)))) && this.onEdge(dir)) return;
      if (dir > 0) j = Math.min(bs.length - 1, i + 1);
      // Previous goes back a step. Only a press made while a step is still moving starts that step again.
      else j = (resting || (this.playing && i >= 0 && this.t - bs[i].t0 > 0.4)) ? Math.max(0, i) : Math.max(0, i - 1);
      this.rest = null; this.fromStart = null;
      if (this.reduced) {                                 // reduced motion: no walk; show the step done and tell the page
        this.pause(); this.t = bs[j].t1 - 0.01; this.render(this.t); this.fromStart = bs[j].t0;
        if (this.onStep) this.onStep(this.lastKey, bs[j].keys);
      } else this.playRange(bs[j].t0, bs[j].t1, true);
    }
    /* show a step: play its beat, or (with play false) jump to the state just after it */
    gotoStep(key, play = true) {
      if (this.caption) this.caption.setAttribute("aria-live", "off");   // the page asked for the step: no announcement
      if (!this.comp) return;
      this.asked = key;                                   // where a beat is shared by two steps, this one is reported
      if (this.comp.stepTime[key] == null) {
        // no movement at this step: show the state reached by the steps before it, an instant before the next beat
        const order = this.opts.stepOrder ? this.opts.stepOrder(this.partId) : [];
        let tt = 0;
        for (const k of order) { if (k === key) break; const b = this.comp.beats.find((x) => x.keys.includes(k)); if (b) tt = b.t1; }
        this.pause(); this.rest = key; this.t = Math.max(0, tt - 0.001); this.render(this.t);
        return;
      }
      this.rest = null;
      const bs = this.comp.beats.filter((x) => x.keys.includes(key));
      const t0 = bs[0].t0, t1 = bs[bs.length - 1].t1;
      if (play && !this.reduced) this.playRange(t0, t1, true);
      else { this.pause(); this.t = t1 - 0.01; this.render(this.t); this.fromStart = t0; }
    }
    /* stand at a step's start, before its movement, ready to play it (the first step, at the top of the page) */
    gotoStart(key) {
      if (this.caption) this.caption.setAttribute("aria-live", "off");
      if (!this.comp) return;
      if (this.comp.stepTime[key] == null) return this.gotoStep(key, false);
      this.asked = key; this.rest = null; this.fromStart = null;
      const b = this.comp.beats.find((x) => x.keys.includes(key));
      this.pause(); this.t = b.t0; this.render(this.t);
    }
    playRange(t0, t1, fromStart) {
      this.pause();
      this.rangeFrom = t0;                                // a step played alone: at its end Play begins it again
      if (fromStart) this.t = t0;
      this.stopAt = t1;
      this.play();
    }
    play(from) {
      if (!this.comp) return;
      if (from != null) this.t = from;
      this.rest = null; this.fromStart = null;
      this.playing = true;
      this.startedAt = performance.now();                 // the page asks whether the reader's input came after this
      this.controls.querySelector("[data-act=play]").innerHTML = PAUSE;
      let last = performance.now();
      const tick = (now) => {
        const dt = Math.max(0, Math.min(0.1, (now - last) / 1000)); last = now;   // a frame's clock may start before the press
        this.t += dt * this.speed * RATE;
        const end = this.stopAt != null ? this.stopAt : this.comp.total;
        if (this.t >= end) {
          const whole = this.stopAt == null;                // Play itself, not one step's movement
          this.t = end - 0.001; this.render(this.t); this.pause();
          if (!whole) this.fromStart = this.rangeFrom;      // one step's movement, shown done: Play begins it again
          if (whole && this.through && this.onEnd) this.onEnd();
          return;
        }
        this.render(this.t);
        this.raf = requestAnimationFrame(tick);
      };
      this.raf = requestAnimationFrame(tick);
    }
    pause() {
      this.playing = false; this.stopAt = null;
      if (this.raf) cancelAnimationFrame(this.raf); this.raf = null;
      const b = this.controls.querySelector("[data-act=play]"); if (b) b.innerHTML = PLAY;
    }
    /* the caption: the step, or every step of a shared beat ("Steps 25 and 26"), then the notes */
    setCaption(keys, notes) {
      const ks = keys.filter((k) => k && !/^[a-z]/.test(k));
      const nums = ks.filter((k) => /^\d/.test(k)).sort((a, b) => parseInt(a, 10) - parseInt(b, 10) || (a < b ? -1 : 1));
      const list = nums.length < 3 ? nums.join(" and ") : nums.slice(0, -1).join(", ") + ", and " + nums[nums.length - 1];
      const label = !ks.length ? "" : nums.length < ks.length ? ks.join(", ") : nums.length > 1 ? `Steps ${list}` : `Step ${list}`;
      const html = (label ? `<span class="cap-step">${label}</span>` : "") + (notes.length ? notes.join(" · ") : "");
      // the caption is a live region: write it only when its words change, not on every frame
      if (html !== this.captionHTML) { this.captionHTML = html; this.caption.innerHTML = html; }
    }
    render(t) {
      if (!this.comp) return;
      const comp = this.comp, g = this.parts.actors;
      const v = viewAt(comp, t);
      this.parts.svg.setAttribute("viewBox", v.map((x) => x.toFixed(1)).join(" "));
      const size = Math.max(11, Math.min(22, v[2] / 23));
      g.textContent = "";
      const cache = {};
      const all = this.selected.size === 0;
      const order = Object.keys(comp.cast).sort((a, b) => (this.selected.has(comp.cast[a].role) ? 1 : 0) - (this.selected.has(comp.cast[b].role) ? 1 : 0));
      for (const id of order) {
        const st = actorAt(comp, id, t, cache);
        if (st.hidden) continue;
        drawActor(g, this.data, id, comp.cast[id].role, st, size, all || this.selected.has(comp.cast[id].role), this.uid);
      }
      const live = comp.marks.filter((m) => t >= m.t0 && t < m.t1);
      const notes = [], groups = new Map();
      for (const m of live) {
        const st = actorAt(comp, m.who, t, cache);
        if (st.hidden) continue;
        const f = (t - m.t0) / (m.t1 - m.t0);
        const role = comp.cast[m.who].role;
        el("circle", { class: "mark-ring", "data-role": role, cx: st.at[0].toFixed(2), cy: st.at[1].toFixed(2),
                       r: (size * (0.9 + 0.5 * f)).toFixed(2), opacity: (1 - f * 0.85).toFixed(2) }, g);
        const k = role + "|" + m.text;
        if (!groups.has(k)) groups.set(k, { role, text: m.text, ids: new Set() });
        groups.get(k).ids.add(m.who);
      }
      const said = new Map();                 // words shared by several roles are given once, with every role named
      for (const gr of groups.values()) {
        const r = (this.data.roles || []).find((x) => x.code === gr.role);
        const name = gr.ids.size > 1 && r ? r.plural : (this.data.roleName ? this.data.roleName(gr.role, [...gr.ids][0]) : gr.role);
        if (!said.has(gr.text)) said.set(gr.text, []);
        said.get(gr.text).push(name);
      }
      for (const [text, names] of said) notes.push(`<b>${names.join(", ")}:</b> ${text}`);
      const bi = this.beatIndexAt(t);
      const keys = bi >= 0 ? comp.beats[bi].keys : [];
      // a beat shared by two steps: the page is told the one it asked for, or else the first
      const key = keys.includes(this.asked) ? this.asked : (keys.length ? keys[0] : null);
      if (this.rest != null) this.setCaption([this.rest], []);
      else this.setCaption(keys, notes);
      if (key !== this.lastKey) { this.lastKey = key; if (this.onStep && this.playing) this.onStep(key, keys); }
    }
  }

  /* ------------------------------------------------------------ static drawings for print */
  function staticDrawing(host, data, scenes, partId, keys, opts) {
    const sc = scenes[partId]; if (!sc) return null;
    const comp = compile(sc, { incense: opts.incense });
    const beats = comp.beats.filter((b) => b.keys.some((k) => keys.includes(k)));
    if (!beats.length) return null;
    const uid = opts.uid || ("s" + Math.random().toString(36).slice(2, 8));
    const parts = buildSvg(host, data, { uid, label: opts.label });
    parts.labels.style.display = opts.labels ? "" : "none";
    // the view: every place anyone stands or walks in these beats, padded and fitted to the page box
    const tStart = beats[0].t0, tEnd = beats[beats.length - 1].t1 - 0.01;
    const pts = [];
    const c0 = {}, c1 = {};
    for (const id in comp.cast) {
      const a = actorAt(comp, id, tStart, c0), b = actorAt(comp, id, tEnd, c1);
      if (!b.hidden) pts.push(b.at);
      if (opts.mode === "paths") {
        if (!a.hidden) pts.push(a.at);
        for (const s of comp.tracks[id]) if (s.t0 >= tStart - 1e-6 && s.t0 < tEnd && s.path.length > 1) pts.push(...s.path);
      }
    }
    const x0 = Math.min(...pts.map((p) => p[0])) - 34, x1 = Math.max(...pts.map((p) => p[0])) + 34;
    const y0 = Math.min(...pts.map((p) => p[1])) - 34, y1 = Math.max(...pts.map((p) => p[1])) + 34;
    const minW = opts.minW || 320, aspect = opts.aspect || (6.5 / 4.2);
    // tall drawings (a procession up the nave) keep the east end and let the walk run off the foot of the frame
    const span = opts.maxH ? Math.min(y1 - y0, opts.maxH) : (y1 - y0);
    let w = Math.max(minW, x1 - x0), h = Math.max(w / aspect, span);
    w = Math.max(w, h * aspect);
    const cx = (x0 + x1) / 2;
    const top = (y1 - y0) > h ? y0 : (y0 + y1) / 2 - h / 2;
    const vb = [cx - w / 2, top, w, h];
    parts.svg.setAttribute("viewBox", vb.map((x) => x.toFixed(1)).join(" "));
    const size = Math.max(9, Math.min(18, w / 30));
    if (opts.mode === "paths") {
      for (const id in comp.cast) {
        const role = comp.cast[id].role;
        for (const s of comp.tracks[id]) {
          if (s.t0 < tStart - 1e-6 || s.t0 >= tEnd || s.path.length < 2) continue;
          const d = "M" + s.path.map((p) => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" L");
          el("path", { class: "move", "data-role": role, d, "marker-end": `url(#arrow${uid})` }, parts.paths);
        }
      }
      for (const id in comp.cast) {
        const a = actorAt(comp, id, tStart, c0), b = actorAt(comp, id, tEnd, c1);
        if (!a.hidden && dist(a.at, b.at) > 4) drawActor(parts.actors, data, id, comp.cast[id].role, a, size, true, uid, true);
      }
    }
    for (const id in comp.cast) {
      const b = actorAt(comp, id, tEnd, c1);
      if (!b.hidden) drawActor(parts.actors, data, id, comp.cast[id].role, b, size, true, uid, false);
    }
    return { svg: parts.svg, view: vb };
  }

  window.CustomaryDiagram = { Diagram, staticDrawing, compile };
})();
