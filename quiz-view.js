/* The quiz (rulings 17, 22, and 428; v39, begun December 16, 2026, by the plan of 02 Audits and Records/2026-12-16_
   Quiz-Modules-Working-Files/Q5-Plan-for-the-Quiz-View_v2.md). Loaded by app.js only when the quiz is opened, with the
   bank (quiz.js, window.QUIZ), which build.py makes from the same build as data.js. Nothing is sent anywhere: the last
   track and length, the last 20 results, and the questions missed are kept on the device only.
   The defaults below follow the recommendations of Q6, which wait for the Rector's ruling: extra credit counted beside
   the score (4), the misspelling allowance (5), and the draw's weights (8). */
(function () {
  "use strict";
  const STORE = "trinity-customary-quiz-v1";
  const LENGTHS = [10, 25, 50, 100], KID_LENGTHS = [5, 10];
  const STEP_SHARE = { role: 0.6, liturgy: 0.5 };      // Q6.8: a role's track six in ten steps; the liturgy half and half
  let X = null;                                        // the app's context: main, D, esc, roles
  let S = null;                                        // the session

  /* ---------------------------------------------------------------- small helpers */
  const rand = (n) => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };
  const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const load = () => { try { return JSON.parse(localStorage.getItem(STORE) || "{}"); } catch (e) { return {}; } };
  const save = (o) => { try { localStorage.setItem(STORE, JSON.stringify(o)); } catch (e) { /* storage refused: the quiz runs and keeps nothing */ } };
  const esc = (s) => X.esc(s == null ? "" : s);
  const NUM = { one: "1", two: "2", three: "3", four: "4", five: "5", six: "6", seven: "7", eight: "8", nine: "9", ten: "10", eleven: "11", twelve: "12" };
  function norm(s) {
    let t = String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
    t = t.replace(/[‘’']/g, "").replace(/[^a-z0-9]+/g, " ").trim().replace(/^the /, "");
    return t.split(" ").map((w) => NUM[w] || w).join(" ");
  }
  function edits(a, b) {                               // Levenshtein distance
    const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
    let prev = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) {
      const cur = [i];
      for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[n];
  }
  // slips allowed go by the length of the accepted form compared, not of the question's long answer, as the build counts them:
  // none for one or two letters, one up to six, two beyond; and never more than the question's own maxEdits (Q8-01, v45)
  const allowance = (q, ans) => {
    const n = ans.replace(/[^a-z]/g, "").length, byLength = n <= 2 ? 0 : n <= 6 ? 1 : 2;
    return q.maxEdits != null ? Math.min(q.maxEdits, byLength) : byLength;
  };

  /* ---------------------------------------------------------------- tracks and the draw */
  // the topic modules (the Rector, December 17, 2026): drawn from the questions the bank tags with the topic
  const TOPICS = [{ id: "comportment", name: "Comportment", topic: true }, { id: "seasons", name: "Colors and seasons", topic: true }];
  const isTopic = (id) => TOPICS.some((t) => t.id === id);
  function tracks() {
    const t = [{ id: "whole", name: "The whole customary" }, { id: "liturgy", name: "The liturgy" }].concat(TOPICS);
    for (const r of X.D.roles) t.push({ id: r.code, name: r.name, role: true });
    t.push({ id: "kids", name: "For children (acolytes)" });
    return t;
  }
  function inPool(q, track) {
    if (track === "kids") return q.tracks.includes("kids");
    if (q.tracks.includes("kids")) return false;
    if (track === "whole") return true;
    if (isTopic(track)) return (q.topics || []).includes(track);
    return q.tracks.includes("all") || q.tracks.includes(track);
  }
  // questions on one fact count as one for the draw, so that one quiz never asks it twice (the quiz audit, December 17,
  // 2026): a step's questions; a term's typed and choice forms; a day's color, and its rite and Prayer, typed and chosen
  const PAIRS = [[/^gloss(?:mc)?-(.+?)(?:~\d+)?$/, "term:"], [/^cal-color(?:text)?-(.+)$/, "color:"], [/^cal-prayer(?:letter)?-(.+)$/, "prayer:"]];
  const stepKey = (q) => {
    if (q.step) return q.step.part + "/" + q.step.key;
    for (const [rx, p] of PAIRS) { const m = q.id.match(rx); if (m) return p + m[1]; }
    return null;
  };
  const sectionOf = (q) => (q.step ? String(q.step.part).split(".")[0] : "?");

  /* Questions that give one another away (the second quiz audit, December 18, 2026; the Rector, the same day: they may
     stand in one quiz, but far enough apart that remembering the last few questions does not give one away). By the blind
     retest, two questions of one moment, or within two steps of each other in one part, gave each other away about one
     time in four; the bank also lists the pairs the test-takers named (meta.apart, [the one that gives, the one given
     away]). In a quiz of 25 or more such a pair is set at least GAP questions apart, the one given away first where that
     can be done; a shorter quiz has no room for the gap, so it leaves one of the pair out while the pool has others. */
  const GAP = 12;
  let APART = null, GIVES = null, WHERE = null, LEADS = null, KEEP_OUT = false;
  function prepApart() {
    if (APART) return;
    APART = new Map(); GIVES = new Map(); WHERE = new Map(); LEADS = []; WHERES.clear();
    const add = (m, a, b) => { if (!m.has(a)) m.set(a, new Set()); m.get(a).add(b); };
    for (const [giver, given] of (X.Q.meta.apart || [])) { add(APART, giver, given); add(APART, given, giver); add(GIVES, giver, given); }
    for (const sec of X.D.sections || []) for (const p of sec.parts || []) {
      let i = 0;
      for (const m of p.moments || []) for (const st of m.steps || []) {
        const w = { part: p.id, i: i++, moment: sec.num + "|" + m.title };
        WHERE.set(p.id + "/" + st.key, w); LEADS.push([p.id + "-" + st.key + "-", w]);
      }
    }
    LEADS.sort((x, y) => y[0].length - x[0].length);   // the longest key first, so that "2a" is not taken for "2"
  }
  /* The steps a question touches (the blind retest of December 19, 2026). Its own step: a question on the Text view's
     acts carries its step's key in braces, which is the same step. And for a "what comes next" question, the step its
     lead-in names (next-2.A-3-T tells step 3 and asks step 7), since the lead-in gives that step's questions away. */
  const WHERES = new Map();
  function wheresOf(q) {
    let out = WHERES.get(q.id);
    if (out) return out;
    out = [];
    if (q.step) { const w = WHERE.get(q.step.part + "/" + String(q.step.key).replace(/^\{|\}$/g, "")); if (w) out.push(w); }
    if (q.id.startsWith("next-")) { const rest = q.id.slice(5), l = LEADS.find((x) => rest.startsWith(x[0])); if (l && !out.includes(l[1])) out.push(l[1]); }
    WHERES.set(q.id, out);
    return out;
  }
  const whereOf = (q) => wheresOf(q)[0] || null;
  function clash(a, b) {
    if (a === b) return false;
    const s = APART.get(a.id);
    if (s && s.has(b.id)) return true;
    for (const x of wheresOf(a)) for (const y of wheresOf(b)) if (x.moment === y.moment || (x.part === y.part && Math.abs(x.i - y.i) <= 2)) return true;
    return false;
  }
  // true when asking a before b would give b away: the bank says so, or a stands at a later step of b's part (its lead-in
  // tells what came before)
  function givesAway(a, b) {
    const s = GIVES.get(a.id);
    if (s && s.has(b.id)) return true;
    const x = whereOf(a), y = whereOf(b);
    return !!(x && y && x.part === y.part && x.i > y.i && clash(a, b));
  }
  /* The order of one quiz: shuffled, then mended by swaps until no clashing pair stands nearer than the gap (or no swap
     helps), with the one given away first as the lesser aim. */
  function spaced(list) {
    const a = shuffle(list), n = a.length, gap = Math.min(GAP, Math.floor(n / 2));
    const pairs = [];                                  // [i, j, wrong way round when i stands first]
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (clash(a[i], a[j])) {
      const ij = givesAway(a[i], a[j]), ji = givesAway(a[j], a[i]);
      pairs.push([i, j, ij && !ji ? 1 : ji && !ij ? -1 : 0]);
    }
    if (!pairs.length) return a;
    const pos = a.map((_, i) => i);                    // pos[k]: where the k-th question of the first shuffle now stands
    const cost = () => pairs.reduce((t, [i, j, w]) => {
      const d = pos[j] - pos[i], near = Math.abs(d) < gap ? 100 * (gap - Math.abs(d)) : 0;
      return t + near + ((w === 1 && d > 0) || (w === -1 && d < 0) ? 1 : 0);
    }, 0);
    let c = cost();
    for (let tries = 0; c > 0 && tries < 40 * n + 400; tries++) {
      const pr = pairs[rand(pairs.length)], k = pr[rand(2)], m = rand(n);
      if (k === m) continue;
      [pos[k], pos[m]] = [pos[m], pos[k]];
      const c2 = cost();
      if (c2 <= c) c = c2; else [pos[k], pos[m]] = [pos[m], pos[k]];
    }
    const out = new Array(n);
    for (let k = 0; k < n; k++) out[pos[k]] = a[k];
    return out;
  }

  /* Take k from the list, spread across its groups (weighted by what each group has left), never two from one step, and
     none that clashes with a question already chosen while the pool has others. */
  function spread(list, k, groupOf, used, chosen) {
    const groups = new Map();
    for (const q of shuffle(list)) { const g = groupOf(q); if (!groups.has(g)) groups.set(g, []); groups.get(g).push(q); }
    const out = [], held = [];
    const take = (g) => {
      const arr = groups.get(g);
      while (arr.length) {
        const q = arr.shift(); const sk = stepKey(q);
        if (sk && used.has(sk)) continue;
        if (KEEP_OUT && chosen.some((c) => clash(c, q))) { held.push(q); continue; }
        if (sk) used.add(sk); out.push(q); chosen.push(q); return true;
      }
      return false;
    };
    if (k >= groups.size) for (const g of shuffle([...groups.keys()])) { if (out.length >= k) break; take(g); }   // reach every group first
    while (out.length < k) {
      const live = [...groups.entries()].filter(([, a]) => a.length);
      if (!live.length) break;
      let r = rand(live.reduce((n, [, a]) => n + a.length, 0));
      for (const [g, a] of live) { if (r < a.length) { take(g); break; } r -= a.length; }
    }
    while (out.length < k && held.length) {              // the pool ran short: fill with the ones that clash least
      let best = -1, low = Infinity;
      for (let i = 0; i < held.length; i++) {
        const sk = stepKey(held[i]);
        if (sk && used.has(sk)) continue;
        const n = chosen.reduce((t, c) => t + (clash(c, held[i]) ? 1 : 0), 0);
        if (n < low) { low = n; best = i; }
      }
      if (best < 0) break;
      const q = held.splice(best, 1)[0]; const sk = stepKey(q);
      if (sk) used.add(sk); out.push(q); chosen.push(q);
    }
    return out;
  }
  function draw(track, n) {
    const pool = X.Q.questions.filter((q) => inPool(q, track));
    const used = new Set(), chosen = [];
    prepApart();
    KEEP_OUT = n < 25;
    if (track === "kids") return spread(pool, n, (q) => q.category, used, chosen);
    if (isTopic(track)) return spaced(spread(pool, n, (q) => q.id.split("-").slice(0, 2).join("-"), used, chosen));   // spread across the kinds of question
    const steps = pool.filter((q) => q.category === "steps"), ground = pool.filter((q) => q.category !== "steps");
    const share = X.R[track] ? STEP_SHARE.role : track === "liturgy" ? STEP_SHARE.liturgy : steps.length / pool.length;
    const ks = Math.min(steps.length, Math.round(n * share));
    let picked = spread(steps, ks, sectionOf, used, chosen);
    picked = picked.concat(spread(ground, n - picked.length, (q) => q.category, used, chosen));
    if (picked.length < n) picked = picked.concat(spread(steps.filter((q) => !picked.includes(q)), n - picked.length, sectionOf, used, chosen));
    if (n >= 25) {                                      // Q6.8: some open text or naming, and at least one tap on the plan
      const want = (types, min) => {
        let have = picked.filter((q) => types.includes(q.type)).length;
        const spare = shuffle(pool.filter((q) => types.includes(q.type) && !picked.includes(q) && !(stepKey(q) && used.has(stepKey(q))) && !(KEEP_OUT && picked.some((c) => clash(c, q)))));
        for (let i = picked.length - 1; i >= 0 && have < min && spare.length; i--) {
          const q = picked[i];
          if (q.category !== "steps" && q.type === "mc") { picked[i] = spare.shift(); have++; }
        }
      };
      want(["text", "name"], Math.ceil(n / 10));
      want(["click"], 1);
    }
    return spaced(picked);
  }

  /* ---------------------------------------------------------------- the voices (Q5 v2) */
  function voiced(q) {
    const own = X.R[S.track] && q.roles.includes(S.track) && q.voice !== "third";
    return {
      prompt: own ? q.prompt : (q.promptThird || q.prompt),
      answer: own ? q.answer : (q.answerThird || q.answer),
      wrong: own ? q.wrong : (q.wrongThird || q.wrong),
    };
  }

  /* ---------------------------------------------------------------- the plan (for "tap" and "name") */
  let BOXES = null;
  function boxes() {
    if (BOXES) return BOXES;
    BOXES = {};
    for (const q of X.Q.questions) if (q.place && q.place.label) BOXES[q.place.label] = q.place;
    return BOXES;
  }
  /* The whole object outlined (its "ring": the box that holds all its parts, or a list of boxes, one to each length of the
     choir rail), a little outside its lines. */
  const ringRect = (r) => Array.isArray(r[0]) ? r.map((x) => ringRect(x)).join("") : `<rect class="quiz-ring" x="${r[0] - 3}" y="${r[1] - 3}" width="${r[2] + 6}" height="${r[3] + 6}" rx="3"></rect>`;
  function planSvg(place, ring) {
    const vb = place.viewBox || [240, 140, 480, 300];
    return `<svg class="plan-svg quiz-plan" viewBox="${vb.join(" ")}" role="img" aria-label="Floor plan of Trinity Church, the place names hidden">
      <rect class="plan-paper" x="-500" y="-500" width="1900" height="2200"></rect>
      <g class="plan-base">${X.D.plan.base}</g>
      ${ring ? ringRect(place.ring) : ""}
      <g class="quiz-marks"></g></svg>`;
  }
  /* A tap counts on the object's outline (its "targets", read off the drawn plan) or on its label's own box, here or
     on another label of the same place (the two choir rails). */
  function hit(place, x, y, slack) {
    const inR = (r, pad) => r && x >= r[0] - pad && x <= r[0] + r[2] + pad && y >= r[1] - pad && y <= r[1] + r[3] + pad;
    const s = Math.max(3, slack || 0);               // a finger's allowance: 4 screen pixels where the plan is drawn small
    const on = (p) => p && ((p.targets || []).some((r) => inR(r, s)) || inR(p.bbox, 2));
    if (on(place)) return true;
    return (place.also || []).some((id) => on(boxes()[id]));
  }

  /* ---------------------------------------------------------------- the start screen */
  function start(seg, query) {
    const st = load();
    const tr = tracks();
    let track = seg[0] && tr.some((t) => t.id === seg[0]) ? seg[0] : (st.track || (X.R[X.prefs.myRole] ? X.prefs.myRole : "whole"));
    let n = Number((query && query.get("n")) || st.n || 25);
    const lens = () => (track === "kids" ? KID_LENGTHS : LENGTHS);
    if (!lens().includes(n)) n = lens()[track === "kids" ? 0 : 1];
    const count = (t) => X.Q.questions.filter((q) => inPool(q, t)).length;
    const render = () => {
      X.main.innerHTML = `<div class="wrap narrow quiz">
        <h1>Quiz yourself</h1>
        <p class="role-sub">Questions drawn at random from the customary of ${esc(X.D.meta.version)}: its steps and their cues, and the grounding everyone needs. Every answer shows where it stands in the customary.</p>
        <fieldset class="quiz-field"><legend>Track</legend>
          <div class="quiz-tracks">${tr.map((t) => `<label class="quiz-opt"><input type="radio" name="track" value="${esc(t.id)}"${t.id === track ? " checked" : ""}> <span>${esc(t.name)}</span> <small>${count(t.id)} questions</small></label>`).join("")}</div>
        </fieldset>
        <fieldset class="quiz-field"><legend>How many</legend>
          <div class="seg quiz-lens">${lens().map((k) => `<button type="button" data-n="${k}" aria-pressed="${k === n}">${k}</button>`).join("")}</div>
        </fieldset>
        <p><button type="button" class="btn primary quiz-start">Start</button></p>
        ${historyHTML(st)}
      </div>`;
      X.main.querySelectorAll('input[name="track"]').forEach((r) => r.addEventListener("change", () => { track = r.value; if (!lens().includes(n)) n = lens()[track === "kids" ? 0 : 1]; render(); X.main.querySelector(`input[value="${CSS.escape(track)}"]`).focus(); }));
      X.main.querySelectorAll(".quiz-lens button").forEach((b) => b.addEventListener("click", () => { n = Number(b.dataset.n); render(); X.main.querySelector(`.quiz-lens button[data-n="${n}"]`).focus(); }));
      X.main.querySelector(".quiz-start").addEventListener("click", () => { const s2 = load(); s2.track = track; s2.n = n; save(s2); begin(track, draw(track, n)); });
      const clr = X.main.querySelector(".quiz-clear");
      if (clr) clr.addEventListener("click", () => { save({ track, n }); render(); });
    };
    render();
  }
  function historyHTML(st) {
    const res = st.results || [];
    if (!res.length) return "";
    const name = (id) => (tracks().find((t) => t.id === id) || { name: id }).name;
    return `<h2 class="quiz-h2">Your last quizzes</h2><ul class="quiz-history">${res.slice(0, 5).map((r) => `<li>${esc(r.date)}: ${esc(name(r.track))}, ${r.score} of ${r.n}${r.extra ? `, and ${r.extra} step number${r.extra === 1 ? "" : "s"}` : ""}</li>`).join("")}</ul>
      <p><button type="button" class="btn quiz-clear">Clear my quiz history</button></p>`;
  }

  /* ---------------------------------------------------------------- a session */
  function begin(track, qs) {
    if (!qs.length) { X.main.innerHTML = `<div class="wrap narrow"><h1>Quiz yourself</h1><p>No questions for that track.</p><p><a href="#/quiz">Back</a></p></div>`; return; }
    S = { track, qs, i: 0, score: 0, extra: 0, missed: [], t0: Date.now(), cueSaid: false, kids: track === "kids" };
    ask();
  }
  function ask() {
    const q = S.qs[S.i], v = voiced(q);
    const cueNote = !S.cueSaid && /^cue-/.test(q.id) ? (S.cueSaid = true, `<p class="quiz-note">A cue is the thing you watch or listen for that tells you to act.</p>`) : "";
    let body = "";
    if (q.type === "mc") {
      const opts = shuffle([v.answer].concat(v.wrong || []));
      body = `<fieldset class="quiz-field"><legend class="sr">Choices</legend>${opts.map((o, k) => `<label class="quiz-opt quiz-choice"><input type="radio" name="ans" value="${k}"> <span>${esc(o)}</span></label>`).join("")}</fieldset>`;
      S.opts = opts;
    } else if (q.type === "text" || q.type === "name") {
      const desc = q.type === "name" ? `${planSvg(q.place, true)}${q.explain && !norm(q.explain).includes(norm(q.answer)) ? `<p class="sr">The place marked: ${esc(q.explain)}.</p>` : ""}` : "";
      body = `${desc}<label class="quiz-text"><span class="sr">Your answer</span><input type="text" name="ans" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Type your answer"></label>`;
    } else if (q.type === "order") {
      let items = shuffle(q.items);
      for (let k = 0; k < 5 && items.every((x, j) => x === q.items[j]); k++) items = shuffle(q.items);   // never in its right order
      S.order = items;
      body = `<ol class="quiz-order">${orderHTML(items)}</ol>`;
    } else if (q.type === "click") {
      S.tap = null; S.list = false;
      body = `<div class="quiz-planwrap">${planSvg(q.place, false)}</div>
        <p><button type="button" class="btn quiz-listmode">Choose from a list instead</button></p><div class="quiz-list" hidden></div>`;
    }
    X.main.innerHTML = `<div class="wrap narrow quiz${S.kids ? " kids" : ""}">
      <p class="quiz-count">Question ${S.i + 1} of ${S.qs.length} <span>· ${S.score} right so far</span></p>
      ${cueNote}<h1 class="quiz-q">${esc(v.prompt)}</h1>
      <div class="quiz-body">${body}</div>
      <p class="quiz-actions"><button type="button" class="btn primary quiz-check">Check</button></p>
      <div class="quiz-result" aria-live="polite"></div>
    </div>`;
    const h = X.main.querySelector("h1"); h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: false });
    if (q.type === "order") wireOrder();
    if (q.type === "click") wireTap(q);
    const inp = X.main.querySelector('input[type="text"]');
    if (inp) inp.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); check(); } });
    X.main.querySelector(".quiz-check").addEventListener("click", check);
  }
  function orderHTML(items) {
    return items.map((it, k) => `<li><span>${esc(it)}</span><span class="quiz-move"><button type="button" class="btn small" data-k="${k}" data-d="-1" aria-label="Move up: ${esc(it)}"${k === 0 ? " disabled" : ""}>Up</button><button type="button" class="btn small" data-k="${k}" data-d="1" aria-label="Move down: ${esc(it)}"${k === items.length - 1 ? " disabled" : ""}>Down</button></span></li>`).join("");
  }
  function wireOrder() {
    const ol = X.main.querySelector(".quiz-order");
    ol.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-k]"); if (!b) return;
      const k = Number(b.dataset.k), d = Number(b.dataset.d), j = k + d;
      [S.order[k], S.order[j]] = [S.order[j], S.order[k]];
      ol.innerHTML = orderHTML(S.order);
      const again = ol.querySelector(`button[data-k="${j}"][data-d="${d}"]`) || ol.querySelector(`button[data-k="${j}"]`);
      if (again) again.focus();
    });
  }
  function wireTap(q) {
    const svg = X.main.querySelector(".quiz-plan");
    svg.addEventListener("click", (e) => {
      const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
      const at = p.matrixTransform(svg.getScreenCTM().inverse());
      S.tap = [at.x, at.y]; S.list = false;
      S.slack = 4 / (svg.getScreenCTM().a || 1);   // 4 screen pixels, in plan units
      svg.querySelector(".quiz-marks").innerHTML = `<circle class="quiz-tap" cx="${at.x}" cy="${at.y}" r="4"></circle>`;
    });
    X.main.querySelector(".quiz-listmode").addEventListener("click", (e) => {
      S.list = true; e.target.hidden = true;
      const box = X.main.querySelector(".quiz-list"); box.hidden = false;
      const opts = shuffle(q.options || []);
      S.opts = opts;
      box.innerHTML = `<fieldset class="quiz-field"><legend class="sr">Places</legend>${opts.map((o, k) => `<label class="quiz-opt quiz-choice"><input type="radio" name="ans" value="${k}"> <span>${esc(o)}</span></label>`).join("")}</fieldset>`;
      box.querySelector("input").focus();
    });
  }

  /* ---------------------------------------------------------------- checking */
  function check() {
    const q = S.qs[S.i], v = voiced(q);
    let ok = false, slip = false, mine = "";
    if (q.type === "mc" || (q.type === "click" && S.list)) {
      const r = X.main.querySelector('input[name="ans"]:checked');
      if (!r) { say("Choose an answer first."); return; }
      mine = S.opts[Number(r.value)];
      ok = q.type === "mc" ? mine === v.answer : norm(mine) === norm(q.answer) || norm(mine).replace(/^a /, "") === norm(q.answer);
    } else if (q.type === "text" || q.type === "name") {
      mine = X.main.querySelector('input[name="ans"]').value;
      if (!mine.trim()) { say("Type an answer first."); return; }
      const m = norm(mine);
      for (const a of [q.answer].concat(q.accept || [])) {
        const t = norm(a);
        if (m === t) { ok = true; slip = false; break; }
        if (edits(m, t) <= allowance(q, t)) { ok = true; slip = true; }
      }
    } else if (q.type === "order") {
      ok = S.order.every((x, j) => x === q.items[j]);
    } else if (q.type === "click") {
      if (!S.tap) { say("Tap the plan first, or choose from a list."); return; }
      ok = hit(q.place, S.tap[0], S.tap[1], S.slack);
    }
    if (ok) S.score++; else S.missed.push(q);
    X.main.querySelector(".quiz-check").remove();
    X.main.querySelectorAll(".quiz-body input, .quiz-body button").forEach((el) => { el.disabled = true; });
    if (q.type === "click") {
      const svg = X.main.querySelector(".quiz-plan"), pl = q.place;
      if (svg) svg.querySelector(".quiz-marks").innerHTML += [pl.ring].concat((pl.also || []).map((id) => boxes()[id] && boxes()[id].ring)).filter(Boolean).map(ringRect).join("");
    }
    if (q.type === "mc" || (q.type === "click" && S.list)) {
      X.main.querySelectorAll(".quiz-choice").forEach((l) => {
        const o = S.opts[Number(l.querySelector("input").value)];
        const right = q.type === "mc" ? o === v.answer : norm(o) === norm(q.answer) || norm(o).replace(/^a /, "") === norm(q.answer);
        if (right) l.insertAdjacentHTML("beforeend", ' <b class="quiz-tag ok">Correct answer</b>');
        else if (o === mine) l.insertAdjacentHTML("beforeend", ' <b class="quiz-tag no">Your answer</b>');
      });
    }
    const answerText = q.type === "order" ? `<ol class="quiz-right">${q.items.map((x, j) => `<li>${esc(x)}${S.order[j] === x ? ' <span class="quiz-tag ok">in place</span>' : ""}</li>`).join("")}</ol>` : `<p class="quiz-answer"><b>${esc(q.type === "mc" ? v.answer : q.answer)}</b>${pron(q)}</p>`;
    const head = ok ? (slip ? "Right, with a slip of spelling." : "Correct.") : "Not quite.";
    const extra = q.step && q.step.number && !S.kids ? `<div class="quiz-extra"><label>Step number (extra credit) <input type="text" class="quiz-stepno" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="for example ${esc(q.step.part)} ${esc(q.step.label)}"></label> <button type="button" class="btn small quiz-stepcheck">Check the step</button><span class="quiz-stepres" aria-live="polite"></span></div>` : "";
    X.main.querySelector(".quiz-result").innerHTML = `<div class="quiz-verdict ${ok ? "ok" : "no"}"><span aria-hidden="true">${ok ? "✓" : "✗"}</span> ${head}${ok && !slip ? "" : ` The answer is:`}</div>
      ${ok && !slip && q.type !== "order" ? "" : answerText}
      ${q.explain ? `<p class="quiz-explain">${esc(q.explain)}</p>` : ""}
      ${extra}
      <p class="quiz-where">${q.step && q.step.number && !S.kids ? `${esc(q.step.number)}. ` : ""}<a href="${esc(q.source && q.source.href || "#/")}" target="_blank" rel="noopener">See it in the customary</a></p>
      <p><button type="button" class="btn primary quiz-next">${S.i + 1 < S.qs.length ? "Next" : "See how you did"}</button></p>`;
    if (extra) X.main.querySelector(".quiz-stepcheck").addEventListener("click", () => stepCheck(q));
    const nx = X.main.querySelector(".quiz-next");
    nx.addEventListener("click", () => { S.i++; S.i < S.qs.length ? ask() : finish(); });
    nx.focus();
  }
  function pron(q) {
    return q.pron && q.pron.length ? ` <span class="quiz-pron">${q.pron.map((p) => `${esc(p.term)}: <i>${esc(p.say)}</i>`).join("; ")}</span>` : "";
  }
  function stepCheck(q) {                                // "4.A 12", "4.A step 12", "4A12", "4.A.12" (Q5; Q6.4)
    const box = X.main.querySelector(".quiz-stepno"), out = X.main.querySelector(".quiz-stepres");
    const flat = (s) => String(s).toLowerCase().replace(/step/g, "").replace(/[^0-9a-z]/g, "");
    const want = flat(q.step.part + q.step.label);
    const ok = flat(box.value) === want;
    if (ok && !q._extra) { S.extra++; q._extra = true; }
    out.textContent = ok ? " Right: " + q.step.number + "." : " The step is " + q.step.number + ".";
    box.disabled = true; X.main.querySelector(".quiz-stepcheck").disabled = true;
  }
  function say(t) { X.main.querySelector(".quiz-result").innerHTML = `<p class="quiz-note">${esc(t)}</p>`; }

  function finish() {
    const secs = Math.round((Date.now() - S.t0) / 1000);
    const st = load();
    st.results = [{ date: new Date().toLocaleDateString(), track: S.track, n: S.qs.length, score: S.score, extra: S.extra }].concat(st.results || []).slice(0, 20);
    st.missed = S.missed.map((q) => q.id);
    save(st);
    const time = secs >= 60 ? `${Math.floor(secs / 60)} min ${secs % 60} s` : `${secs} s`;
    X.main.innerHTML = `<div class="wrap narrow quiz${S.kids ? " kids" : ""}">
      <h1>${S.score} of ${S.qs.length}${S.extra ? `, and ${S.extra} step number${S.extra === 1 ? "" : "s"}` : ""}</h1>
      <p class="role-sub">Time taken: ${time}.</p>
      ${S.missed.length ? `<h2 class="quiz-h2">The ones you missed</h2><ol class="quiz-missed">${S.missed.map((q) => { const v = voiced(q); return `<li><p>${esc(v.prompt)}</p><p><b>${esc(q.type === "order" ? q.items.join(", then ") : q.type === "mc" ? v.answer : q.answer)}</b>${pron(q)}</p><p><a href="${esc(q.source && q.source.href || "#/")}">${q.step && q.step.number ? esc(q.step.number) : "See it in the customary"}</a></p></li>`; }).join("")}</ol>` : "<p>Every one right.</p>"}
      <p class="quiz-actions">${S.missed.length ? '<button type="button" class="btn primary quiz-again">Try the missed ones again</button> ' : ""}<button type="button" class="btn quiz-new">New quiz</button></p>
    </div>`;
    const again = X.main.querySelector(".quiz-again");
    if (again) again.addEventListener("click", () => begin(S.track, shuffle(S.missed)));
    X.main.querySelector(".quiz-new").addEventListener("click", () => { location.hash = "#/quiz"; if (location.hash === "#/quiz") start([], null); });
    const h = X.main.querySelector("h1"); h.setAttribute("tabindex", "-1"); h.focus();
  }

  window.CustomaryQuiz = {
    render(ctx, seg, query) {
      X = ctx;
      X.Q = window.QUIZ;
      X.R = {}; for (const r of X.D.roles) X.R[r.code] = r;
      if (!X.Q || !X.Q.meta || X.Q.meta.version !== X.D.meta.version) {
        X.main.innerHTML = `<div class="wrap narrow"><h1>Quiz yourself</h1><p>The quiz is not ready in this copy of the app. Reload the page to fetch it again.</p></div>`;
        return;
      }
      start(seg, query);
    },
    // for the build's own test of the draw (nothing in the app calls it): the ids one quiz would ask, in order
    drawIds(ctx, track, n) {
      X = ctx; X.Q = window.QUIZ; X.R = {}; for (const r of X.D.roles) X.R[r.code] = r;
      APART = null;
      const qs = draw(track, n), gap = Math.min(GAP, Math.floor(qs.length / 2));
      let pairs = 0, near = 0, wrongOrder = 0;
      for (let i = 0; i < qs.length; i++) for (let j = i + 1; j < qs.length; j++) if (clash(qs[i], qs[j])) {
        pairs++; if (j - i < gap) near++;
        if (givesAway(qs[i], qs[j]) && !givesAway(qs[j], qs[i])) wrongOrder++;
      }
      return { ids: qs.map((q) => q.id), pairs, near, wrongOrder };
    },
  };
})();
