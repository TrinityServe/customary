/* Customary app: home, the introduction and principles (the route #/system), the whole liturgy, my role, role cards, and search.
   Plain JavaScript, no build step at runtime. Data comes from data.js (built by build/build.py). */
(function () {
  "use strict";
  const main = document.getElementById("main");
  /* If the data, the scenes, or the engine did not arrive, say so in plain words and stop: nothing below can run without them. */
  if (!window.CUSTOMARY || !window.CUSTOMARY_SCENES || !window.CustomaryDiagram) {
    main.innerHTML = `<div class="wrap narrow"><div class="none-yet"><p>Part of the customary did not load. Check the connection, then reload the page.</p>
      <p><button type="button" class="btn primary">Reload</button> <a href="${(window.CUSTOMARY && window.CUSTOMARY.meta && window.CUSTOMARY.meta.hardCopy && window.CUSTOMARY.meta.hardCopy.url) || "customary-hard-copy.pdf"}">Hard copy (PDF)</a></p></div></div>`;
    main.querySelector("button").addEventListener("click", () => location.reload());
    return;
  }
  const D = window.CUSTOMARY;
  const SCENES = window.CUSTOMARY_SCENES;
  const { Diagram } = window.CustomaryDiagram;
  const ROLES = D.roles;
  const R = Object.assign(Object.create(null), Object.fromEntries(ROLES.map((r) => [r.code, r])));   // no inherited names: an address may hold any word
  const SERVERS = ["T", "Cr", "Tb", "LEM", "U", "CD"];
  const MAIN_ROLES = ["C", "D", "S", "T", "Cr", "Tb"];
  const PICK_ROLES = MAIN_ROLES.concat(R.LEM ? ["LEM"] : []);   // offered wherever a reader chooses a role (ruling 143)
  D.roleName = (role, id) => (role === "Tb" ? "Torchbearer" + (id === "Tb2" ? " (2)" : "") : (R[role] ? R[role].name : role));
  const PRAYERS = ["A", "B", "C", "D", "EOW 1"];       // the Prayer control, beside Incense (December 16, 2026; held item 28)
  /* The hard copy: beside the app in the site, or, in the public build, the PDF attached to the version's GitHub Release,
     whose size the build gives (ruling 427.2). Corrections go to the parish office, through its website (ruling 427.4). */
  const HC = (D.meta.hardCopy && D.meta.hardCopy.url) || "customary-hard-copy.pdf";
  const HC_OUT = !!(D.meta.hardCopy && D.meta.hardCopy.external);
  const CORRECTIONS = D.meta.corrections || "Corrections go to the parish office, through trinityosh.org.";

  /* ------------------------------------------------------------ preferences (this browser only) */
  const PREF_KEY = "trinity-customary-prefs-v1";
  const prefs = readPrefs();
  /* Saved settings are checked field by field, and a field that fails takes its default: a damaged value, or one saved
     by an earlier release under the same key, cannot stop a view from drawing. */
  function readPrefs() {
    let s = null;
    try { s = JSON.parse(localStorage.getItem(PREF_KEY) || "{}"); } catch (e) { /* not JSON */ }
    if (!s || typeof s !== "object" || Array.isArray(s)) s = {};
    const flag = (k, d) => (typeof s[k] === "boolean" ? s[k] : d);
    const one = (k, list, d) => (list.includes(s[k]) ? s[k] : d);
    return {
      incense: flag("incense", false), notes: flag("notes", false), labels: flag("labels", true), hideDiagram: flag("hideDiagram", false),
      roles: Array.isArray(s.roles) ? MAIN_ROLES.filter((c) => s.roles.includes(c)) : [],
      layout: one("layout", ["auto", "columns", "list"], "auto"), theme: one("theme", ["", "dark", "light"], ""),
      myRole: one("myRole", PICK_ROLES, ""),
      prayer: one("prayer", PRAYERS, ""),                // "" is All: every prayer, as the hard copy has them
      textView: one("textView", ["cues", "text"], "cues"),   // the Cues / Text switch, Sursum Corda to the fraction (held item 30)
      speed: one("speed", [0.5, 1, 1.5, 2, 3, 4], 1),     // the diagram's playback speed (the Rector, December 16, 2026); 1x is the earlier 0.5x
      // Play runs through the whole liturgy unless the reader chooses section by section (the Rector, December 16, 2026: the
      // liturgy "stopping at the end of the entrance"); a new name, so that the earlier default saved in a browser is not read
      play: one("play", ["whole", "section"], "whole"),
    };
  }
  function savePrefs() { try { localStorage.setItem(PREF_KEY, JSON.stringify(prefs)); } catch (e) { /* private window */ } }

  /* ------------------------------------------------------------ icons and role colours */
  const sprite = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  sprite.setAttribute("aria-hidden", "true");
  sprite.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
  sprite.innerHTML = "<defs>" + Object.keys(D.icons).map((c) => `<symbol id="sym-${c}" viewBox="${D.icons[c].viewBox}">${D.icons[c].svg}</symbol>`).join("") + "</defs>";
  document.body.prepend(sprite);
  const roleRules = (prefix, mixWhite) => ROLES.map((r) => {
    const c = mixWhite ? `color-mix(in srgb, ${r.colour} 62%, white)` : r.colour;
    return `${prefix}.actor.sel[data-role="${r.code}"]{color:${c}}${prefix}.mark-ring[data-role="${r.code}"]{stroke:${c}}` +
      `${prefix}.move[data-role="${r.code}"]{stroke:${c}}${prefix}.ic-${r.code}{color:${c}}${prefix}[data-rolevar="${r.code}"]{--role:${c}}`;
  }).join("\n");
  const st = document.createElement("style");
  st.textContent = roleRules("", false) +                // the lightened colours of the dark theme are kept to the screen: a printed card takes the full ones
    "\n@media screen and (prefers-color-scheme: dark){\n" + roleRules('html:not([data-theme="light"]) ', true) +
    // the role buttons on the home page's cards stay on Warm White in both themes, so their icons keep the full colours
    roleRules('html:not([data-theme="light"]) .entry .role-btn ', false) + "\n}\n" +
    "@media screen{\n" + roleRules('html[data-theme="dark"] ', true) + roleRules('html[data-theme="dark"] .entry .role-btn ', false) + "\n}";
  document.head.appendChild(st);
  const icon = (code, cls) => `<svg class="ic ic-${code} ${cls || ""}" aria-hidden="true"><use href="#sym-${code}"></use></svg>`;

  /* ------------------------------------------------------------ data helpers */
  const PARTS = Object.create(null);
  D.sections.forEach((s) => s.parts.forEach((p) => { PARTS[p.id] = p; }));
  /* Once, as the data arrives: a table in a step's entry scrolls sideways inside a frame of its own, so that a wide one
     (4.A, what is sung and what is said) does not widen the page on a phone (v35, finding R5-03); and each step knows its
     moment's title, which names an unnumbered step's button (R5-12). */
  const MOMENT_OF = new Map();
  D.sections.forEach((s) => s.parts.forEach((p) => p.moments.forEach((m) => m.steps.forEach((st) => {
    MOMENT_OF.set(st, m.title);
    st.entries.forEach((e) => { if (e.html.indexOf("<table") >= 0 && e.html.indexOf('class="tablewrap"') < 0) e.html = e.html.replace(/<table/g, '<div class="tablewrap"><table').replace(/<\/table>/g, "</table></div>"); });
  }))));
  const partsFor = (incense) => {
    const out = [];
    D.sections.forEach((s) => s.parts.forEach((p) => { if (p.variant === "both" || (p.variant === "incense") === incense) out.push(p); }));
    return out;
  };
  const stepOrder = (partId) => (PARTS[partId] ? PARTS[partId].moments.flatMap((m) => m.steps.map((s) => s.key)) : []);
  const plain = (h) => { const d = document.createElement("div"); d.innerHTML = h.replace(/<\/(p|li|td|th|h\d)>/g, " $&"); return d.textContent.replace(/\s+/g, " ").trim(); };
  const roleList = (codes) => codes.map((c) => (c === "All" ? "Everyone" : R[c].name)).join(", ");
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const variantLabel = (p) => (p.variant === "incense" ? "with incense" : p.variant === "plain" ? "without incense" : "both scenarios");
  /* Without incense the thurifer drops out wherever a role is marked (the Rector, December 16, 2026): from the role
     chips, the diagram's key, the columns, and the role tags of the steps and cues; the thurifer's own lines and cues
     go, as the diagram already leaves the thurifer out. The words of the customary are not changed ("T, if present"). */
  const live = (rs) => (prefs.incense ? rs : rs.filter((r) => r !== "T"));
  const thurOnly = (x) => !prefs.incense && Array.isArray(x.roles) && x.roles.length > 0 && x.roles.every((r) => r === "T");
  const activeRoles = () => live(prefs.roles);

  /* ------------------------------------------------------------ the Prayer control and the role cues (December 16, 2026)
     A line tagged for some Eucharistic Prayers ("prayer": ["A"]) is a variant of the untagged line it follows ("alt"):
     with a prayer chosen, the variant for it stands in place of that line, and with All the untagged line shows.
     A step tagged for some prayers shows only with one of them, or with All. */
  // the fifth prayer is named "EOW 1" alone, never "Prayer EOW 1" (v35, finding R5-11)
  const prayerName = (x) => (x === "EOW 1" ? "EOW 1" : "Prayer " + x);
  const prayerList = (ps) => (ps.length < 2 ? prayerName(ps[0]) : "Prayers " + ps.slice(0, -1).join(", ") + (ps.length > 2 ? "," : "") + " and " + ps[ps.length - 1]);
  const stepShown = (st) => !st.prayer || !prefs.prayer || st.prayer.includes(prefs.prayer);
  /* the lines of a list that the chosen prayer shows, each with its index in the list */
  function forPrayer(items) {
    const p = prefs.prayer;
    return items.map((x, i) => ({ x, i })).filter(({ x, i }) => {
      if (thurOnly(x)) return false;                     // without incense, the thurifer's own lines and cues
      if (x.prayer) return !!p && x.prayer.includes(p);
      return !p || !items.some((v) => v.alt === i && v.prayer && v.prayer.includes(p));
    });
  }
  const stepTag = (st) => (st.prayer ? `<div class="steptag">${esc(prayerList(st.prayer))} only</div>` + orderNote(st) : orderNote(st));
  /* The shared manual acts (VI) are written out once, in the order of Prayers A, B, D, and EOW 1. In Prayer C the
     gifts-epiclesis comes before the institution (Section 4, VII, the note on Prayer C), so with Prayer C chosen the
     two places say so (v35, finding R2-F14); the order of the steps is the master's. */
  const ORDER_C = { bread: "In Prayer C the gifts-epiclesis (VI.E, below) comes before the institution.",
    "epiclesis-gesture": "In Prayer C the gifts-epiclesis comes before the institution (VI.A, above)." };
  function orderNote(st) { return prefs.prayer === "C" && ORDER_C[st.key] ? `<div class="steptag ordernote">${esc(ORDER_C[st.key])}</div>` : ""; }
  /* Where each cue stands among the entries a page shows. A cue stands above its anchor (the entry under it in the
     walk-through) where the page shows the anchor, or the prayer's variant of it. Where it does not (a role filter,
     a column, My Role), it stands above the next entry shown for one of its roles, when the anchor is for one of its
     roles too; a cue whose anchor is another role's entry (the seasonal blessing, step 34a) stands at the head of
     the step. shown: [{x: entry, i: index}], in order; lane: the roles of the page or column, or null for all.
     Returns a map from an entry's index (or -1, the head of the step) to [{c: cue, label}]. */
  function placeCues(st, shown, lane, keep) {
    const out = new Map(), put = (k, v) => { if (!out.has(k)) out.set(k, []); out.get(k).push(v); };
    const at = new Map(shown.map((s) => [s.i, s]));
    for (const { x: c } of forPrayer(st.cues)) {
      if (keep && !keep(c)) continue;
      const all = c.roles.includes("All"), cr = live(c.roles);
      const mine = all ? ["All"] : lane ? cr.filter((r) => lane.includes(r)) : cr;
      if (!mine.length) continue;
      let a = c.at;
      if (!at.has(a)) { const v = shown.find((s) => s.x.alt === a); if (v) a = v.i; }
      const anchor = st.entries[c.at];
      let t = -1;
      if (at.has(a)) t = a;
      else if (all || anchor.roles.includes("All") || anchor.roles.some((r) => cr.includes(r))) {
        const next = shown.find((s) => s.i > c.at && s.x.roles.some((r) => mine.includes(r))) || shown.find((s) => s.i > c.at && s.x.roles.includes("All"));
        if (next) t = next.i;
      }
      const er = t >= 0 ? live(st.entries[t].roles) : [];
      // no label on a page of one role, or where the cue's roles are the entry's
      const same = all || (lane && lane.length === 1) ||
        (!er.includes("All") && mine.length === er.filter((r) => !lane || lane.includes(r)).length && mine.every((r) => er.includes(r)));
      put(t, { c, label: same ? "" : roleList(mine) });
    }
    return out;
  }
  /* ------------------------------------------------------------ the Cues / Text view (December 16, 2026; held item 30)
     From the Sursum Corda through the fraction anthem (Section 4 from step 8; Section 5, I, and II through step 8a) a
     switch shows the role cues (Cues, the default) or the chosen prayer's words with each minister's act in red above
     the word where it is done (Text). In Text the steps of that span give place to the words; the places (Section 4,
     steps 1 to 7), the rules of Section 4, and Section 5, step 9 (the altar made ready, which has movement), keep their
     step form. Text needs one prayer: with All, it asks for one and shows the cues meanwhile. No one moves in the span,
     so while the words are read the diagram holds the places, small beside the text, or folded on a narrow screen. */
  const TV = D.textView && window.CustomaryText ? D.textView : null;
  const CT = window.CustomaryText;
  const TV_NAMES = Object.fromEntries(MAIN_ROLES.map((c) => [c, c === "Tb" ? "Torchbearers" : R[c].name]));
  const spanOf = (part) => (TV && TV.span[part.id]) || null;
  const textOn = () => !!TV && prefs.textView === "text";
  const textReady = () => textOn() && !!prefs.prayer && !!TV.prayers[prefs.prayer];
  const TV_TITLE = { "5.I": "The Lord's Prayer", "5.II": "The Breaking of the Bread" };
  /* the switch, at the head of the span in each of its parts; with Text and All prayers, the choice of a prayer */
  function viewSwitch(partId) {
    // the public build has the words of Prayers A to D only; with EOW 1 chosen there, the cues are shown (ruling 427.1)
    const offered = PRAYERS.filter((x) => TV.prayers[x]);
    const left = prefs.prayer && !TV.prayers[prefs.prayer] && TV.omitted ? TV.omitted[prefs.prayer] || "" : "";
    const choose = textOn() && !textReady() ? `<div class="tv-choose"><span>${left ? esc(left) + " " : ""}The Text view shows one prayer's words${offered.length < PRAYERS.length ? ` (in this copy, ${esc(prayerList(offered))})` : ""}. Choose the prayer; until then the cues are shown. The choice also sets the Prayer control in the bar above, for the whole page.</span>
        <div class="seg" data-ctl="pickprayer" role="group" aria-label="Eucharistic Prayer for the Text view and the Prayer control">${offered.map((x) => `<button type="button" data-v="${x}" aria-label="${esc(prayerName(x))}" aria-pressed="false">${x}</button>`).join("")}</div></div>` : "";
    return `<div class="viewswitch" data-switch="${esc(partId)}"><div class="vs-row"><span class="tool-label">Sursum Corda to the fraction</span>
      <div class="seg" data-ctl="textview" role="group" aria-label="From the Sursum Corda to the fraction: the cues, or the prayer's words with the acts">
        <button type="button" data-v="cues" aria-pressed="${prefs.textView !== "text"}">Cues</button><button type="button" data-v="text" aria-pressed="${prefs.textView === "text"}">Text</button></div></div>${choose}</div>`;
  }
  /* the chosen prayer's words in one part, with the acts of the roles shown (lane: a list of codes, or null for all) */
  /* hl: the level of the section's heading (4 under a part's heading in the liturgy, 3 under a section's on My Role) */
  function textSection(part, lane, hl) {
    const h = hl || 4;
    const pd = TV.prayers[prefs.prayer], o = { lane, incense: prefs.incense, names: TV_NAMES, h: Math.min(h + 1, 6) };
    const n = CT.countActs(pd, part.id, o);
    const roles = (lane || MAIN_ROLES).filter((r) => prefs.incense || r !== "T");
    const key = roles.map((r) => `<span><span class="ar" aria-hidden="true">${esc(r)}</span>${esc(TV_NAMES[r])}</span>`).join("");
    const title = (TV_TITLE[part.id] || pd.name) + ": The Words and the Acts";
    // the thurifer's acts show only with incense: said only where the page would show the thurifer (v35, finding R2-N1)
    const thur = !prefs.incense && (!lane || lane.includes("T")) ? "; the thurifer's show with incense" : "";
    // the cues of the step where the words begin (4.A, step 8: C's cue to begin the Sursum Corda) stand above the words,
    // for the roles shown, as the steps before the span keep their step form above (v35, finding R2-F3)
    const st0 = part.moments.flatMap((m) => m.steps).find((s) => s.key === (TV.span[part.id] || [])[0]);
    const cues = st0 ? forPrayer(st0.cues).map(({ x: c }) => ({ c, rs: c.roles.includes("All") ? ["All"] : live(c.roles).filter((r) => !lane || lane.includes(r)) }))
      .filter((q) => q.rs.length).map((q) => cueHTML({ c: q.c, label: lane && lane.length === 1 ? "" : roleList(q.rs) }, "rolecue tv-cue")).join("") : "";
    return `<section class="moment textmoment" id="text-${part.id.replace(".", "")}"><h${h}>${esc(title)}</h${h}>${viewSwitch(part.id)}
      <article class="step textblock" data-part="${esc(part.id)}" data-key="${esc(TV.places[part.id])}" aria-label="${esc(title)}">
        <p class="tv-head">${esc(pd.source[part.id])}. ${n} ${n === 1 ? "act" : "acts"} in red, each above the word where it is done${thur}. The people's parts are in bold.</p>
        ${pd.copyright && pd.copyright[part.id] ? `<p class="tv-copy">${esc(pd.copyright[part.id])}</p>` : ""}
        <p class="tv-key" aria-hidden="true">${key}</p>
        ${cues}${CT.blocksHTML(pd, part.id, o)}
      </article></section>`;
  }
  /* A redraw from the switch keeps the switch where it was on the screen, and the focus on it */
  let rerender = null, atLine = null;
  function keepPlace(b, fn) {
    const box = b.closest("[data-switch]"), id = box ? box.dataset.switch : "";
    const top = (box || b).getBoundingClientRect().top;
    fn();
    const nb = main.querySelector(`[data-switch="${CSS.escape(id)}"]`);
    if (!nb) return;
    window.scrollBy(0, nb.getBoundingClientRect().top - top);
    const f = nb.querySelector('[data-ctl="textview"] [aria-pressed="true"]');
    if (f) f.focus({ preventScroll: true });
    if (atLine) atLine();                               // the diagram follows the step now on the reading line
  }
  main.addEventListener("click", (e) => {
    const b = e.target.closest('[data-ctl="textview"] button, [data-ctl="pickprayer"] button');
    if (!b || !rerender) return;
    if (b.closest("[data-ctl]").dataset.ctl === "textview") prefs.textView = b.dataset.v === "text" ? "text" : "cues";
    else if (PRAYERS.includes(b.dataset.v)) prefs.prayer = b.dataset.v;
    savePrefs();
    keepPlace(b, rerender);
  });

  const cueHTML = (q, cls) => `<div class="${cls || "rolecue"}"><b>Cue${q.label ? ` (${esc(q.label)})` : ""}:</b> ${q.c.html}</div>`;
  const cuesAt = (placed, i, cls) => (placed.get(i) || []).map((q) => cueHTML(q, cls)).join("");
  const sectionOf = (p) => D.sections.find((s) => s.num === p.section);
  /* The version as the master's title block gives it: draft or not, its date, and when it takes effect.
     The build supplies meta.draft and meta.effective; until it does, they are read from meta.titleBlock. */
  const titleField = (label) => { const m = String(D.meta.titleBlock || "").match(new RegExp("<strong>" + label + ":</strong>\\s*([^<]*)")); return m ? plain(m[1]) : ""; };
  const DRAFT = typeof D.meta.draft === "boolean" ? D.meta.draft : /\bDRAFT\b/.test(titleField("Version"));
  const VERSION = DRAFT && !/DRAFT/.test(D.meta.version) ? D.meta.version + " DRAFT" : D.meta.version;
  const DATED = D.meta.date || titleField("Date");
  const EFFECTIVE = String(D.meta.effective || titleField("Effective date")).trim().replace(/^On\b/, "on").replace(/\.$/, "");
  const draftMark = (t) => (VERSION === D.meta.version ? t : t.split(D.meta.version + " DRAFT").join(D.meta.version).split(D.meta.version).join(VERSION));

  /* ------------------------------------------------------------ shell */
  document.documentElement.dataset.theme = prefs.theme || "";
  const header = document.querySelector(".topbar");
  // the quiz in the top menu (v39), shown when the build carries it (meta.quiz)
  { const qn = header.querySelector('.nav a[data-nav="quiz"]'); if (qn) qn.hidden = !D.meta.quiz; }
  // the theme button's spoken name holds the word it shows, and is renewed with it
  const nameTheme = () => {
    const t = prefs.theme === "" ? "Auto" : prefs.theme === "dark" ? "Dark" : "Light", b = header.querySelector(".theme-btn");
    b.textContent = t; b.setAttribute("aria-label", "Colour theme: " + t);
  };
  header.querySelector(".theme-btn").addEventListener("click", () => {
    prefs.theme = prefs.theme === "" ? "dark" : prefs.theme === "dark" ? "light" : "";
    document.documentElement.dataset.theme = prefs.theme;
    nameTheme();
    savePrefs();
  });
  nameTheme();
  document.body.classList.toggle("shownotes", !!prefs.notes);
  wireSourceButtons(main);                              // once: main outlives every view, and one listener serves them all
  // a role chosen in a picker becomes "My role"; a look at another role through "Other roles" does not change it
  main.addEventListener("click", (e) => { const a = e.target.closest("a[data-myrole]"); if (a) { prefs.myRole = a.dataset.myrole; savePrefs(); } });

  // the skip link moves focus to the content and leaves the address alone
  document.querySelector(".skip").addEventListener("click", (e) => { e.preventDefault(); main.focus(); });

  /* The bars pinned at the top: the header and a view's toolbar, whose height changes with the width and with the
     controls it holds (it wraps to two or three lines). What is pinned below them (the diagram, the column headings, the
     contents) takes its place from their measured height, not from a fixed figure (v35, finding R5-02): --bar-top is the
     header's height where it is pinned, and --pin the bottom of the pinned bars. */
  const docEl = document.documentElement;
  const pinned = (el) => !!el && /sticky|fixed/.test(getComputedStyle(el).position);
  function pinBars() {
    const tb = main.querySelector(".toolbar");
    const top = pinned(header) ? header.getBoundingClientRect().height : 0;
    const pin = top + (pinned(tb) ? tb.getBoundingClientRect().height : 0);
    docEl.style.setProperty("--bar-top", Math.round(top) + "px");
    docEl.style.setProperty("--pin", Math.round(pin) + "px");
  }
  const barWatch = window.ResizeObserver ? new ResizeObserver(() => pinBars()) : null;
  if (barWatch) barWatch.observe(header);
  window.addEventListener("resize", pinBars);
  function wireToolbarHeight() {
    const tb = main.querySelector(".toolbar");
    if (barWatch && tb) { barWatch.disconnect(); barWatch.observe(header); barWatch.observe(tb); }
    pinBars();
  }

  let cleanup = [], undraw = [];                        // to undo on leaving a view; to undo at each redraw of a view
  const clearDrawn = () => { undraw.forEach((f) => f()); undraw = []; };
  let routed = false;
  function route() {
    // a fragment that is not one of the app's addresses (#main, say) redraws nothing once a view is on the page
    const own = !location.hash || location.hash.indexOf("#/") === 0;
    if (!own && routed) return;
    routed = true;
    clearDrawn(); cleanup.forEach((f) => f()); cleanup = [];
    const raw = own ? location.hash.replace(/^#\/?/, "") : "";
    const [path, query] = raw.split("?");
    let seg = [], damaged = false;
    try { seg = path.split("/").filter(Boolean).map(decodeURIComponent); } catch (e) { damaged = true; }   // a link cut off inside an escape
    const q = new URLSearchParams(query || "");
    // the header's link is found by comparing values, never by building a selector from the address
    header.querySelectorAll(".nav a").forEach((a) => { if (a.dataset.nav === seg[0]) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    window.scrollTo(0, 0);
    const first = !moved;
    moved = true;
    if (!seg.length && !damaged) viewHome();
    else if (seg[0] === "system") viewSystem(seg[1]);
    else if (seg[0] === "liturgy") viewLiturgy(seg.slice(1));
    else if (seg[0] === "role") seg[1] === "choose" ? viewRolePick() : viewRole(seg[1] || prefs.myRole, seg.slice(2));
    else if (seg[0] === "cards") viewCards(seg[1] || "C");
    else if (seg[0] === "search") viewSearch(q.get("q") || "");
    else if (seg[0] === "credits") viewCredits();
    else if (seg[0] === "quiz" && D.meta.quiz) viewQuiz(seg.slice(1), q);
    else viewHome("That link is incomplete. Start from here.");   // an unknown or damaged address
    wireToolbarHeight();
    // on going to another view the keyboard's place goes to the view's heading, unless the view has put it on a control
    // of its own (the search box, a card's chip); not on the first load (v35, finding R5-12)
    const h = main.querySelector("h1");
    if (!first && h && (!document.activeElement || !main.contains(document.activeElement) || document.activeElement === main)) {
      h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true });
    }
  }
  let moved = false;
  window.addEventListener("hashchange", route);

  /* The quiz (rulings 17, 22, and 428; v39): its bank (quiz.js) and its view (quiz-view.js) are fetched only when it is
     opened, with the app's own version tag, and the service worker keeps both for the offline copy. */
  const TAG = ((document.querySelector('script[src*="app.js"]') || {}).src || "").split("?v=")[1] || "";
  let quizLoading = null;
  function loadScript(src) {
    return new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  }
  function viewQuiz(seg, query) {
    document.title = "Quiz | Trinity Customary";
    main.innerHTML = `<div class="wrap narrow"><h1>Quiz yourself</h1><p>Loading the questions...</p></div>`;
    quizLoading = quizLoading || Promise.all([loadScript(`quiz.js?v=${TAG}`), loadScript(`quiz-view.js?v=${TAG}`)]);
    const at = location.hash;
    quizLoading.then(() => { if (location.hash === at) window.CustomaryQuiz.render({ main, D, esc, prefs }, seg, query); })
      .catch(() => { quizLoading = null; main.innerHTML = `<div class="wrap narrow"><h1>Quiz yourself</h1><p>The quiz could not be loaded. It needs a connection the first time.</p></div>`; });
  }

  const offMark = '<span class="offmark">Offline copy</span>';   // shown by the stylesheet only when the device has no connection
  const banner = () => `<div class="banner"><b>${esc(VERSION)}.</b> ${offMark} ${EFFECTIVE ? `Effective ${esc(EFFECTIVE)}. ` : ""}${DRAFT ? "This app is a prototype. " : ""}${esc(draftMark(D.meta.note))} ${esc(CORRECTIONS)}</div>`;
  const built = document.getElementById("built");       // the footer's line, on every view
  if (built) built.innerHTML = `Built from the ${esc(VERSION)} master${DATED ? ` (${esc(DATED)})` : ""}. ${offMark}`;
  const corr = document.querySelector(".sitefoot .corr");
  if (corr) corr.textContent = CORRECTIONS;

  /* ------------------------------------------------------------ home */
  const rolePicker = () => PICK_ROLES.map((c) => `<a class="role-btn" href="#/role/${c}" data-myrole="${c}">${icon(c)}<span>${esc(R[c].name)}</span></a>`).join("");
  function viewHome(note) {
    document.title = "Trinity Customary";
    main.innerHTML = `<div class="wrap">
      ${note ? `<div class="notice" role="status">${esc(note)}</div>` : ""}
      <section class="hero">
        <p class="eyebrow">${esc(D.meta.parish)}</p>
        <h1>${esc(D.meta.title)}</h1>
        <p class="sub">${esc(D.meta.subtitle)}</p>
      </section>
      ${banner()}
      <div class="entry-grid">
        <a class="entry photo-system" href="#/system"><h2>Learn how Trinity worships</h2>
          <p>Start with the Rector's introduction, then the principles behind every role: when to bow, stand, and kneel; how to carry things and hand them on; the thurible and the bells; vesting; the church year; and getting ready before the service.</p>
          <span class="go">Read the introduction and principles</span></a>
        <a class="entry photo-liturgy" href="#/liturgy"><h2>Walk through the liturgy</h2>
          <p>See what every role does at each step, side by side, on a plan of the church that moves as you read. You can choose a service with or without incense and show only the roles you want.</p>
          <span class="go">Open the walk-through</span></a>
        <div class="entry photo-role"><h2>Learn your part</h2>
          <p>Choose your role to see only your own steps, each with the cue that tells you when to act and what everyone else is doing at that moment.</p>
          <div class="role-picker">${rolePicker()}</div>
        </div>
        ${D.meta.quiz ? `<a class="entry photo-quiz" href="#/quiz"><h2>Quiz yourself</h2>
          <p>Answer 10 to 100 questions drawn at random from the whole customary, the liturgy, your own role, or one topic: comportment, or colors and seasons. After each one you see the right answer and where the customary gives it.</p>
          <span class="go">Start a quiz</span></a>` : ""}
      </div>
      <div class="howto">
        <div><b>Where to begin</b>If you are new to serving, read the principles first to learn why we serve as we do. Open the walk-through to see everyone at once, or choose your role to learn your own part.</div>
        <div><b>Tap a step</b>The plan shows who moves where at that step. Press Play to run through the whole liturgy, or use the arrows to go one step at a time.</div>
        <div><b>Print or download the customary</b>Print your role card, download the hard copy (a PDF) to your device, or use the printed copy in the sacristy binder.</div>
      </div>
      <div class="more-links">
        <a href="#/cards">Print role cards</a>
        <a href="#/search">Search the customary</a>
        <span><a href="${esc(HC)}">Hard copy (PDF)</a> <small><span class="hc-size"></span>${HC_OUT ? "You need a connection to open it; once downloaded, it stays on your device." : `You need a connection the first time; after that it opens offline. <a href="${esc(HC)}" download>Download it</a>`}</small></span>
        <a href="#/credits">Credits and license</a>
      </div>
      ${installed() ? "" : `<p class="hint">On a phone or tablet, add the customary to your Home Screen (from the browser's Share or menu button) so you can use it without a connection.</p>`}
    </div>`;
    hardCopySize(main.querySelector(".hc-size"));
  }
  /* the app opened from the Home Screen: the hint to put it there is not needed */
  const installed = () => (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
  /* The hard copy's size beside its link, so that a reader on a phone knows before the first tap (v35, finding R5-07).
     A HEAD request asks the server for the size alone; the offline copy does not answer it, so with no connection, or no
     size, nothing is said. */
  let hcBytes = 0;
  function hardCopySize(el) {
    if (!el) return;
    const say = (n) => { if (n > 0 && el.isConnected) el.textContent = `PDF, ${n >= 1e6 ? Math.round(n / 1e6) + " MB" : Math.max(1, Math.round(n / 1e3)) + " KB"}; best on Wi-Fi. `; };
    if (!hcBytes && D.meta.hardCopy && D.meta.hardCopy.bytes) hcBytes = D.meta.hardCopy.bytes;   // the public build gives it
    if (hcBytes) return say(hcBytes);
    if (HC_OUT) return;                                 // another site's file: a page may not ask it for its size
    if (navigator.onLine === false || !/^https?:$/.test(location.protocol)) return;
    fetch("customary-hard-copy.pdf", { method: "HEAD", cache: "no-store" }).then((r) => {
      const n = r.ok ? Number(r.headers.get("Content-Length")) : 0;
      if (n > 0) { hcBytes = n; say(n); }
    }).catch(() => {});
  }

  /* ------------------------------------------------------------ credits and licence (ruling 427.3) */
  function viewCredits() {
    document.title = "Credits | Trinity Customary";
    main.innerHTML = `<div class="wrap narrow"><article class="reading credits"><h1>Credits and License</h1>${banner()}${D.meta.credits || ""}</article></div>`;
  }

  /* ------------------------------------------------------------ reading sections */
  function readingHTML(sec) {
    return sec.html.replace(/<span class="srcnote">/g, '<button class="srcbtn" type="button" aria-label="Show source note" aria-expanded="false">source</button><span class="srcnote">')
      .replace(/<table>/g, '<div class="tablewrap"><table>').replace(/<\/table>/g, "</table></div>");
  }
  function wireSourceButtons(root) {
    root.addEventListener("click", (e) => {
      const b = e.target.closest(".srcbtn"); if (!b) return;
      const n = b.nextElementSibling; if (!n) return;
      const open = n.classList.toggle("open");            // the name and the state change with the word shown
      b.textContent = open ? "hide" : "source";
      b.setAttribute("aria-label", open ? "Hide source note" : "Show source note");
      b.setAttribute("aria-expanded", String(open));
    });
  }
  function tocHTML(secs, base) {
    return secs.map((s) => s.heads.map((h, i) => `<a class="l${h.level}${i === 0 ? " tsec" : ""}" href="${base}/${encodeURIComponent(h.id)}">${esc(h.text.replace(/^Section \d+:\s*/, ""))}</a>`).join("")).join("");
  }
  function notesToggle() {
    return `<label class="chk"><input type="checkbox" data-ctl="notes" ${prefs.notes ? "checked" : ""}> Show source notes</label>`;
  }
  function wireNotes(root) {
    const c = root.querySelector('[data-ctl="notes"]');
    if (!c) return;
    c.addEventListener("change", () => {
      prefs.notes = c.checked; savePrefs();
      document.body.classList.toggle("shownotes", prefs.notes);
      document.querySelectorAll("details.notes").forEach((d) => { d.open = prefs.notes; });
    });
  }

  function viewSystem(anchor) {
    document.title = "Introduction and Principles | Trinity Customary";
    const secs = D.reading.filter((r) => r.kind === "system");
    // the contents fold away on a phone, where they stood a whole screen tall above the text (v35, finding R5-22)
    const wide = () => document.documentElement.clientWidth > 900;
    main.innerHTML = `<div class="toolbar"><div class="wrap toolbar-inner"><h1 class="view-h">Introduction and principles</h1><span class="tool-label">Introduction, Front Matter, and Section 0 of ${esc(VERSION)}</span>${notesToggle()}</div></div>
      <div class="wrap">${banner()}<div class="reading-layout">
        <details class="tocbox"${wide() ? " open" : ""}><summary>Contents</summary><nav class="toc" aria-label="Contents">${tocHTML(secs, "#/system")}</nav></details>
        <article class="reading">${secs.map(readingHTML).join("")}</article>
      </div></div>`;
    wireNotes(main);
    wireToolbarHeight();
    const box = main.querySelector(".tocbox");
    // on a phone a choice in the contents folds them again, so the text it leads to is in sight
    box.addEventListener("click", (e) => { if (e.target.closest(".toc a") && !wide()) box.open = false; });
    const onWide = () => { if (wide() && box.isConnected) box.open = true; };
    window.addEventListener("resize", onWide);
    cleanup.push(() => window.removeEventListener("resize", onWide));
    if (anchor) { const t = document.getElementById(anchor); if (t) setTimeout(() => landOn(t), 30); }
  }
  /* Bring a heading to the top of the text, below whatever is pinned over it there: the bars, and the diagram
     where it sits above the text. A plain scroll to the top of the window would leave the heading underneath. */
  function landOn(node) {
    if (!node.isConnected) return;                      // the reader has already gone to another view
    node.scrollIntoView({ block: "start" });
    const r = node.getBoundingClientRect();
    let under = 0;
    [header, main.querySelector(".toolbar"), main.querySelector(".diagram-pane")].forEach((el) => {
      if (!el || !/sticky|fixed/.test(getComputedStyle(el).position)) return;
      // a diagram folded to its bar while the words are read (the plan hidden) covers only its bar
      const dg = el.classList.contains("diagram-pane") ? el.querySelector(".dg") : null;
      if (dg && getComputedStyle(dg).visibility === "hidden") el = el.querySelector(".pane-head") || el;
      const b = el.getBoundingClientRect();
      if (b.height && b.left < r.right && b.right > r.left) under = Math.max(under, b.bottom);
    });
    if (r.top < under + 8) window.scrollBy(0, r.top - under - 8);
  }

  /* ------------------------------------------------------------ the walk-through */
  function columnsFor(sel) {
    if (sel.length) return sel.map((c) => ({ key: c, codes: [c], label: R[c].plural, icons: [c] }));
    return [
      { key: "C", codes: ["C"], label: "Celebrant", icons: ["C"] },
      { key: "D", codes: ["D"], label: "Deacon", icons: ["D"] },
      { key: "S", codes: ["S"], label: "Subdeacon", icons: ["S"] },
      { key: "SV", codes: live(SERVERS), label: "Servers", icons: live(["T", "Cr", "Tb"]) },
    ];
  }
  /* the entries a step shows for the roles chosen (sel) and the prayer chosen, each with its index in the step */
  const shownEntries = (st, sel) => forPrayer(st.entries).filter(({ x: e }) => !sel.length || e.roles.includes("All") || e.roles.some((r) => sel.includes(r)));
  function whoTag(roles) {
    roles = live(roles);
    return `<span class="who">${roles.map((r) => (r === "All" ? "" : icon(r))).join("")}${esc(roles.length > 2 && roles.every((r) => SERVERS.includes(r)) ? roleList(roles) : roleList(roles))}</span>`;
  }
  function notesHTML(st) {
    if (!st.notes.length) return "";
    return `<details class="notes" ${prefs.notes ? "open" : ""}><summary>Source note${st.notes.length > 1 ? "s" : ""}</summary>${st.notes.map((n) => `<p class="note">${n}</p>`).join("")}</details>`;
  }
  /* A step is plain content. Its one control is a real button on the step's number, which shows the step on the diagram. */
  // an unnumbered step's button is named by its moment's title, not by the step's key in the data (v35, finding R5-12)
  const stepButton = (st, cls, dot) => `<button type="button" class="stepbtn${cls ? " " + cls : ""}" aria-label="${st.label ? `Show step ${esc(st.label)}` : `Show ${esc(MOMENT_OF.get(st) || "this step")}`} on the diagram">${st.label ? esc(st.label) + (dot || "") : "▸"}</button>`;
  /* A stand-in's cue (v35, finding R1-02). In a reduced configuration one role does another's part: the first reduction's
     Epistle-side torchbearer and the third reduction's S do the crucifer's. Their cue stands over the crucifer's entry.
     Where the page shows the stand-in's role but no entry of it at the step, the entries that its cues stand over are
     shown too, with their roles named, so that the stand-in sees the cue and what to do. lane: the roles of the page. */
  function lentEntries(st, shown, lane) {
    if (!lane || !lane.length) return shown;
    const out = shown.slice();
    for (const { x: c } of forPrayer(st.cues)) {
      if (c.roles.includes("All")) continue;
      const rs = c.roles.filter((r) => lane.includes(r));
      if (!rs.length || out.some(({ x: e }) => e.roles.some((r) => rs.includes(r)))) continue;
      // the entry the cue stands over, and the rest of that role's part at the step (the crucifer's whole lavabo)
      const all = forPrayer(st.entries), v = all.find((s) => s.i === c.at || s.x.alt === c.at);
      if (!v) continue;
      const of = v.x.roles.filter((r) => r !== "All");
      for (const s of all) if ((s.i === v.i || (s.i > v.i && s.x.roles.some((r) => of.includes(r)))) && !out.some((o) => o.i === s.i)) out.push(Object.assign({ lent: true }, s));
    }
    return out.sort((a, b) => a.i - b.i);
  }
  /* Each role's cue stands just above that role's entry, marked "Cue:" (December 16, 2026). With a role filter on,
     only the cues of the roles shown appear. In columns, a cue for everyone, or one that stands over an entry for
     everyone or over another role's entry, takes the full width; the others stand in their roles' columns. */
  function stepHTML(part, st, layout, cols, sel) {
    if (!stepShown(st)) return "";
    const es = lentEntries(st, shownEntries(st, sel), sel);
    if (!es.length) return "";
    const lane = sel.length ? sel : null;
    const num = `<div class="num">${stepButton(st)}</div>`;
    const cue = st.cue ? `<div class="stepcue"><b>Cue:</b> ${st.cue}</div>` : "";
    const attrs = `data-part="${part.id}" data-key="${esc(st.key)}"`;
    if (layout === "columns") {
      const wide = (c) => { const a = st.entries[c.at]; return c.roles.includes("All") || a.roles.includes("All") || !a.roles.some((r) => c.roles.includes(r)); };
      const wp = placeCues(st, es, lane, wide);
      const lent = new Set(es.filter((s) => s.lent).map((s) => s.i));
      let top = cuesAt(wp, -1, "rolecue span");
      wp.forEach((qs, k) => { if (k >= 0 && !lent.has(k) && !st.entries[k].roles.includes("All")) top += qs.map((q) => cueHTML(q, "rolecue span")).join(""); });
      // an entry shown for a stand-in's cue (lentEntries) takes the full width, its role named, its cue above it
      const all = es.filter((s) => s.x.roles.includes("All") || s.lent).map((s) => `${cuesAt(wp, s.i, "rolecue span")}<div class="cell span">${s.lent ? whoTag(s.x.roles) : ""}${s.x.html}</div>`).join("");
      const cells = cols.map((col) => {
        const mine = es.filter((s) => !s.x.roles.includes("All") && s.x.roles.some((r) => col.codes.includes(r)));
        const pc = placeCues(st, mine, col.codes, (c) => !wide(c));
        const many = col.codes.length > 1;
        // a column of one role names it to a screen reader, out of sight, as the visible tag does in a column of several
        return `<div class="cell">${!many && (mine.length || pc.size) ? `<span class="sr">${esc(col.label)}: </span>` : ""}${cuesAt(pc, -1)}${mine.map((s) =>
          (many ? whoTag(s.x.roles.filter((r) => col.codes.includes(r))) : "") + cuesAt(pc, s.i) + s.x.html).join("")}</div>`;
      }).join("");
      const tagged = (st.prayer ? `<div class="steptag span">${esc(prayerList(st.prayer))} only</div>` : "") + orderNote(st).replace('class="steptag ordernote"', 'class="steptag ordernote span"');
      return `<article class="step cols" style="grid-template-columns:2.2rem repeat(${cols.length},minmax(0,1fr))" ${attrs}>${num}${tagged}${cue}${top}${all}${cells}${notesHTML(st)}</article>`;
    }
    const pl = placeCues(st, es, lane);
    const head = cuesAt(pl, -1);
    const rows = (head ? `<div class="entry-row"><span class="who"></span><div class="txt">${head}</div></div>` : "") +
      es.map((s) => `<div class="entry-row">${whoTag(s.x.roles)}<div class="txt">${cuesAt(pl, s.i)}${s.x.html}</div></div>`).join("");
    return `<article class="step list" ${attrs}>${num}<div>${stepTag(st)}${cue}<div class="entries">${rows}</div></div>${notesHTML(st)}</article>`;
  }
  function colsHead(cols) {
    return `<div class="cols-head" style="grid-template-columns:2.2rem repeat(${cols.length},minmax(0,1fr))"><div></div>${cols.map((c) =>
      `<div class="h">${c.icons.map((i) => icon(i)).join("")}${esc(c.label)}</div>`).join("")}</div>`;
  }
  function partHTML(part, layout, cols, sel, showSecTitle, shown) {
    const sec = sectionOf(part);
    let h = "";
    if (showSecTitle) {
      h += `<h2 class="sec-title" id="sec-${sec.num}">${esc(sec.num)}. ${esc(sec.title)}</h2>`;
      if (sec.intro) h += `<details class="intro"><summary>About this section</summary>${sec.intro}</details>`;
    }
    h += `<section class="part" id="part-${part.id.replace(".", "")}" data-part="${part.id}"><h3 class="part-title">${esc(part.id)} · ${esc(part.label)}</h3>`;
    if (layout === "columns") h += colsHead(cols);
    // the span of the Cues / Text view in this part: the switch before its first step, or, in Text, the prayer's words
    // in place of its steps (held item 30)
    const span = spanOf(part), ready = !!span && textReady();
    let pending = !!span;
    for (const m of part.moments) {
      let before = "", after = "", here = false;
      for (const s of m.steps) {
        const inSpan = !!span && span.includes(s.key);
        if (inSpan && pending) { here = true; pending = false; }
        if (inSpan && ready) continue;
        const x = stepHTML(part, s, layout, cols, sel);
        if (here) after += x; else before += x;
      }
      const steps = before + after;
      const moment = (inner, id) => `<section class="moment"${id ? ` id="mom-${m.id}"` : ""}><h4>${esc(m.title)}</h4>${m.cue ? `<p class="cue"><b>Cue:</b> ${m.cue}</p>` : ""}${m.intro ? `<div class="mom-intro">${m.intro}</div>` : ""}${inner}</section>`;
      const empty = (x) => !x && (sel.length || !m.steps.some(stepShown) || (ready && m.steps.every((s) => span.includes(s.key))));
      if (here && ready) {
        if (!empty(before)) h += moment(before, true);
        h += textSection(part, sel.length ? sel : null);
        if (after) h += `<section class="moment">${after}</section>`;
        continue;
      }
      if (here) { h += moment(before + viewSwitch(part.id) + after, true); continue; }
      if (empty(steps)) continue;                                         // a moment of another prayer goes whole
      h += moment(steps, true);
    }
    h += `</section>`;
    const last = (shown || sec.parts).filter((p) => p.section === sec.num).pop();   // the section's last part among those shown
    if (sec.summary && (part === last)) {
      // the text the master sets above the table, and its note under the table (from December 15, 2026)
      const sn = (x) => (x ? `<div class="sum-note">${x}</div>` : "");
      h += `<section class="summary"><h3>${esc(sec.summary.title)}</h3>${sn(sec.summary.intro)}<div class="tablewrap">${sec.summary.html}</div>${sn(sec.summary.note)}</section>`;
    }
    return h;
  }

  function toolbarHTML(opts) {
    const sel = activeRoles();
    return `<div class="toolbar"><div class="wrap toolbar-inner">
      <span class="tool-label">Incense</span>
      <div class="seg" data-ctl="incense" role="group" aria-label="Incense">
        <button type="button" data-v="0" aria-pressed="${!prefs.incense}">Without</button><button type="button" data-v="1" aria-pressed="${prefs.incense}">With</button></div>
      <span class="tool-pair"><span class="tool-label">Prayer</span><div class="seg" data-ctl="prayer" role="group" aria-label="Eucharistic Prayer">
        ${PRAYERS.map((x) => `<button type="button" data-v="${x}" aria-label="${esc(prayerName(x))}" aria-pressed="${prefs.prayer === x}">${x}</button>`).join("")}<button type="button" data-v="" aria-label="All prayers" aria-pressed="${!prefs.prayer}">All</button></div></span>
      ${opts.roles ? `<span class="tool-show"><span class="tool-label">Show</span><div class="chips" data-ctl="roles" role="group" aria-label="Roles to show">
        <button type="button" class="chip all" data-v="" aria-pressed="${!sel.length}">All roles</button>
        ${live(MAIN_ROLES).map((c) => `<button type="button" class="chip" data-rolevar="${c}" data-v="${c}" aria-pressed="${sel.includes(c)}">${icon(c)}${esc(R[c].name)}</button>`).join("")}
      </div></span>` : ""}
      ${opts.layout ? `<span class="tool-pair hide-sm"><span class="tool-label">Layout</span><div class="seg" data-ctl="layout" role="group" aria-label="Layout">
        <button type="button" data-v="auto" aria-pressed="${prefs.layout === "auto"}">Auto</button><button type="button" data-v="columns" aria-pressed="${prefs.layout === "columns"}">Columns</button><button type="button" data-v="list" aria-pressed="${prefs.layout === "list"}">List</button></div></span>` : ""}
      ${notesToggle()}
    </div></div>`;
  }
  /* the page's own width, not window.innerWidth, which a wide table could inflate on a phone (v35, finding R5-03) */
  function effectiveLayout() {
    const w = document.documentElement.clientWidth || window.innerWidth;
    if (w < 760) return "list";
    if (prefs.layout === "columns" || prefs.layout === "list") return prefs.layout;
    return w >= 900 ? "columns" : "list";
  }
  /* A change in the toolbar keeps the reader's place (v35, finding R5-06): the step on the reading line before the redraw
     is put back on it after, or, if the new settings hide it, the nearest step shown: the next in its part, then the one
     before; after a change of Incense, the same moment in the other scenario's part. The diagram then follows. */
  const LINE = () => window.innerHeight * 0.42;
  const nodeAt = (p, k) => main.querySelector(`.step[data-part="${CSS.escape(p)}"][data-key="${CSS.escape(k)}"], .rstep[data-part="${CSS.escape(p)}"][data-key="${CSS.escape(k)}"]`);
  function readingPlace() {
    const y = LINE(), all = [...main.querySelectorAll(".step, .rstep")];
    const n = all.find((s) => { const r = s.getBoundingClientRect(); return r.top <= y && r.bottom >= y; }) || all.find((s) => s.getBoundingClientRect().top > y);
    if (!n || !n.dataset.part) return null;
    const p = PARTS[n.dataset.part], m = p ? p.moments.find((mm) => mm.steps.some((s) => s.key === n.dataset.key)) : null;
    return { part: n.dataset.part, key: n.dataset.key, words: n.classList.contains("textblock"), top: n.getBoundingClientRect().top, mom: m ? m.title : "" };
  }
  function findPlace(a) {
    const words = (p) => main.querySelector(`.textblock[data-part="${CSS.escape(p)}"]`);
    let n = a.words ? words(a.part) : nodeAt(a.part, a.key);
    if (!n && TV && (TV.span[a.part] || []).includes(a.key)) n = words(a.part);
    if (!n && PARTS[a.part]) {
      const order = stepOrder(a.part), i = order.indexOf(a.key);
      for (let d = 1; !n && i >= 0 && d < order.length; d++) n = (i + d < order.length && nodeAt(a.part, order[i + d])) || (i - d >= 0 && nodeAt(a.part, order[i - d])) || null;
    }
    if (!n && PARTS[a.part]) {
      const twin = sectionOf(PARTS[a.part]).parts.find((x) => x.id !== a.part && main.querySelector(`[data-part="${CSS.escape(x.id)}"]`));
      if (twin) {
        const m = twin.moments.find((mm) => mm.title === a.mom);
        if (m) for (const s of m.steps) { n = nodeAt(twin.id, s.key); if (n) break; }
        if (!n) n = main.querySelector(`.step[data-part="${CSS.escape(twin.id)}"], .rstep[data-part="${CSS.escape(twin.id)}"]`);
      }
    }
    return n;
  }
  function keepReading(redrawFn) {
    const a = window.scrollY > 4 ? readingPlace() : null;
    redrawFn();
    if (!a) { if (atLine) atLine(); return; }
    const n = findPlace(a);
    if (n) {
      // where it stood, but still across the reading line, so that the diagram follows this step and not its neighbour
      const r = n.getBoundingClientRect(), y = LINE();
      const top = Math.min(Math.max(a.top, y - r.height + 2), y - 2);
      window.scrollBy(0, r.top - top);
    }
    if (atLine) atLine();
  }
  /* A redraw replaces the controls with new ones like them: keyboard focus goes to the successor of the one pressed. */
  const refocus = (sel) => { const n = main.querySelector(sel); if (n) n.focus({ preventScroll: true }); };
  function wireToolbar(rerender) {
    const tb = main.querySelector(".toolbar");
    wireToolbarHeight();
    const redraw = (b) => { const sel = `[data-ctl="${b.closest("[data-ctl]").dataset.ctl}"] [data-v="${b.dataset.v}"]`; keepReading(() => rerender({ keep: true })); refocus(sel); };
    tb.querySelector('[data-ctl="incense"]').addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      prefs.incense = b.dataset.v === "1"; savePrefs(); redraw(b);
    });
    tb.querySelector('[data-ctl="prayer"]').addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      prefs.prayer = PRAYERS.includes(b.dataset.v) ? b.dataset.v : ""; savePrefs(); redraw(b);
    });
    const roles = tb.querySelector('[data-ctl="roles"]');
    if (roles) roles.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      const v = b.dataset.v;
      if (!v) prefs.roles = [];
      else prefs.roles = prefs.roles.includes(v) ? prefs.roles.filter((x) => x !== v) : prefs.roles.concat(v);
      prefs.roles.sort((a, b) => MAIN_ROLES.indexOf(a) - MAIN_ROLES.indexOf(b));
      savePrefs(); redraw(b);
    });
    const lay = tb.querySelector('[data-ctl="layout"]');
    if (lay) lay.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      prefs.layout = b.dataset.v; savePrefs(); redraw(b);
    });
    wireNotes(tb);
  }

  function makeDiagram(host, roles) {
    const dg = new Diagram(host, D, SCENES, {
      roles, labels: prefs.labels, stepOrder, speed: prefs.speed, through: prefs.play !== "section",
      onLabels: (on) => { prefs.labels = on; savePrefs(); },
      onSpeed: (v) => { prefs.speed = v; savePrefs(); },
      onThrough: (v) => { prefs.play = v ? "whole" : "section"; savePrefs(); },
    });
    return dg;
  }
  const FACING_KEY = '<span class="facing-key">▲ facing</span>';   // the key to the pointer on each figure; kept at every width
  function legendHTML(roles) {
    const show = live(roles && roles.length ? roles : ["C", "D", "S", "T", "Cr", "Tb"]);
    return show.map((c) => `<span>${icon(c)}${esc(R[c].name)}</span>`).join("") + FACING_KEY;
  }

  /* Keeps the diagram on the step being read: scrolling plays the step that reaches the reading line,
     a tap plays that step at once, and Play follows the text along. */
  let dgOpen = false;                                   // a phone's diagram, once opened, stays open for the visit
  function syncDiagram(textRoot, dg, wherEl) {
    let timer = null, suppress = false, active = null;
    /* The Text view's words (held item 30): no one moves from the Sursum Corda to the fraction, so while they are read
       the diagram holds the places, still. On a narrow screen, where the diagram stands over the text, it folds away
       ("roomy") and leaves its bar, with a button to look at the places; on a wide one it stays beside the text, small. */
    const lit = textRoot.closest(".lit");
    const peek = lit ? lit.querySelector('[data-act="peek"]') : null;
    const setPeek = (on) => {
      if (!peek) return;
      lit.classList.toggle("peek", on);
      peek.setAttribute("aria-pressed", String(on));
      peek.textContent = on ? "Fold the places" : "Show the places";
    };
    if (peek) peek.addEventListener("click", () => setPeek(!lit.classList.contains("peek")));
    const setRoomy = (on) => { if (!lit) return; if (!on) setPeek(false); lit.classList.toggle("roomy", on); };
    /* Phones (ruling 427.23): the diagram starts folded to its bar, which keeps the step's name and a button to open it.
       It plays only when a step is tapped (a tap on a step also opens it); while the reader scrolls it goes to the step on
       the reading line without playing. The step being read keeps its place on the screen when the diagram opens or folds. */
    const phone = () => !!window.matchMedia && window.matchMedia("(max-width: 640px)").matches;
    const foldBtn = lit ? lit.querySelector('[data-act="fold"]') : null;
    const setFolded = (on, anchor) => {
      if (!lit) return;
      const a = anchor || active, top = a && a.isConnected ? a.getBoundingClientRect().top : null;
      lit.classList.toggle("folded", on);
      if (foldBtn) { foldBtn.setAttribute("aria-expanded", String(!on)); foldBtn.textContent = on ? "Open diagram" : "Fold diagram"; }
      if (top != null) window.scrollBy(0, a.getBoundingClientRect().top - top);
    };
    if (foldBtn) foldBtn.addEventListener("click", () => { dgOpen = lit.classList.contains("folded"); setFolded(!dgOpen); });
    setFolded(phone() && !dgOpen);
    const mark = (node, on) => { node.classList.toggle("active", on); const b = node.querySelector(".stepbtn"); if (b) on ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current"); };
    const setActive = (node) => {
      if (active) mark(active, false);
      active = node; if (node) mark(node, true);
    };
    const describe = (partId, key) => {
      const p = PARTS[partId]; if (!p) return "";
      const m = p.moments.find((mm) => mm.steps.some((s) => s.key === key));
      return m ? `${p.id} · ${m.title}` : "";
    };
    let shownAt = null;                                 // the step the diagram last stood at or played to ("part/key")
    const show = (node, play, start) => {
      const part = node.dataset.part, key = node.dataset.key;
      const words = node.classList.contains("textblock");
      shownAt = part ? part + "/" + key : null;
      setRoomy(words);
      if (!part) { dg.load(null); if (wherEl) wherEl.textContent = "No diagram for this section yet"; return; }
      if (dg.partId !== part || dg.incense !== prefs.incense) { dg.load(part, prefs.incense); dg.incense = prefs.incense; }
      setActive(node);
      if (wherEl) wherEl.textContent = words ? `${part} · The places: no one moves from the Sursum Corda to the fraction` : describe(part, key);
      if (start && !words) dg.gotoStart(key); else dg.gotoStep(key, play && !words);
    };
    dg.onStep = (key, keys) => {
      if (key == null) return;
      // one drawing may stand for several steps (keys): follow the first of them that this page shows
      const find = (k) => textRoot.querySelector(`[data-part="${dg.partId}"][data-key="${CSS.escape(k)}"]`);
      let node = find(key);
      if (!node && keys) for (const k of keys) { node = find(k); if (node) { key = k; break; } }
      const at = describe(dg.partId, key);              // the heading follows Play and the arrows, whether or not the step's text is shown
      if (wherEl && at) wherEl.textContent = at;
      shownAt = dg.partId + "/" + key;
      if (!node) return;
      setActive(node);
      suppress = true; clearTimeout(timer);
      const r = node.getBoundingClientRect();
      const calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (r.top < 120 || r.bottom > window.innerHeight - 40) node.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
      timer = setTimeout(() => { suppress = false; }, 900);
    };
    /* The edges of the page (the Rector, December 16, 2026: "it seems to start with 2 rather than the entrance. If you
       scroll back to the entrance, it stops at step 2"). While the page's first step is still below the reading line, as
       at the top of the page, no step has reached the line: the first step is the one shown, and the diagram stands at
       its start, so that Play begins with it. Likewise the last step, at the foot of a page too short to bring it up. */
    const shownSteps = () => [...textRoot.querySelectorAll(".step, .rstep")].filter((n) => !n.closest("details:not([open])") && n.getClientRects().length > 0);
    const edgeNode = () => {
      const ns = shownSteps(); if (!ns.length) return null;
      const y = LINE();
      // at the top of the page, the first step, whatever the height of the window (a tall one brings it to the line)
      if (ns[0].getBoundingClientRect().top > y || window.scrollY < 4) return ns[0];
      if (window.scrollY + window.innerHeight < document.documentElement.scrollHeight - 4) return null;
      // at the foot of the page: the last step, if it cannot come up to the line, or if it stands above the line with
      // nothing on the line below it (the Liturgy's reading sections, which follow its last step, keep their own place)
      const last = ns[ns.length - 1], r = last.getBoundingClientRect();
      if (r.top > y) return last;
      const onLine = [...textRoot.querySelectorAll(".step, .rstep, .reading-sec")].some((n) => {
        if (n.closest("details:not([open])")) return false;
        const q = n.getBoundingClientRect(); return q.height > 0 && q.top <= y && q.bottom >= y;
      });
      return !onLine && r.bottom < y ? last : null;
    };
    // the edge's step is set at its start when the reader has come back to the edge from another step (or, with force, on
    // opening the page); a step the reader has just tapped or played there is left as it is
    const edge = (force) => {
      if (suppress || dg.playing) return false;
      const e = edgeNode();
      if (!e) return false;
      if (force || active !== e || shownAt !== e.dataset.part + "/" + e.dataset.key) show(e, false, true);
      return true;
    };
    let edgeTimer = null;
    /* The reader's own scroll takes the page back from playback (the Rector, December 16, 2026: "If you scroll back to the
       entrance, it stops at step 2"). While a step played, the observer and the edges were held, and nothing set the
       diagram again when it ended, so it stayed on the step that had played while the reader was elsewhere. Now a scroll
       the reader makes (not the page's own, which comes with suppress set) stops the playing, and once the scroll rests the
       diagram goes to the edge's step or the step on the reading line. */
    const resync = () => {
      if (suppress) { edgeTimer = setTimeout(resync, 300); return; }
      if (dg.playing) return;                           // the page's own scroll, as Play follows the text: Play keeps the diagram
      if (edge()) return;
      const y = LINE();
      const n = shownSteps().find((s) => { const r = s.getBoundingClientRect(); return r.top <= y && r.bottom >= y; });
      if (n && (n !== active || shownAt !== n.dataset.part + "/" + n.dataset.key)) show(n, !phone());
    };
    /* Only the reader's own scroll stops Play: a wheel, a touch, a key that scrolls, or the scroll bar, just before the
       scroll. The page's own scrolls (Play following the text, the browser keeping the place when a step above changes
       height) leave Play running (December 16, 2026: Play had stopped after a step when the browser moved the page). */
    let userAt = -1e9;
    const SCROLL_KEYS = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " ", "Spacebar"]);
    const onInput = (e) => {
      if (e.type === "keydown" && (!SCROLL_KEYS.has(e.key) || (e.target.closest && e.target.closest("input, select, textarea, button, a, [contenteditable]")))) return;
      if (e.type === "pointerdown" && e.target !== document.documentElement) return;   // the scroll bar
      userAt = performance.now();
    };
    const INPUTS = ["wheel", "touchmove", "keydown", "pointerdown"];
    INPUTS.forEach((t) => window.addEventListener(t, onInput, { passive: true }));
    const onScroll = () => {
      // input made after the playing began: a wheel that brought a step to the line, and so set it playing, does not stop it
      if (dg.playing && userAt > (dg.startedAt || 0) && performance.now() - userAt < 800) dg.pause();
      clearTimeout(edgeTimer); edgeTimer = setTimeout(resync, 360);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    const io = new IntersectionObserver((ents) => {
      if (suppress || dg.playing) return;
      for (const en of ents) {
        if (!en.isIntersecting) continue;
        const node = en.target;
        clearTimeout(timer);
        // on a phone, scrolling never plays (ruling 427.23); at an edge of the page the edge's step stands at its start
        timer = setTimeout(() => { if (!edge()) show(node, !phone()); }, 320);
      }
    }, { rootMargin: "-40% 0px -55% 0px" });
    textRoot.querySelectorAll(".step, .rstep, .reading-sec").forEach((n) => io.observe(n));
    // a tap anywhere on a step shows it; the step's own button does the same for the keyboard (Enter and Space reach it as a click)
    textRoot.addEventListener("click", (e) => {
      if (!e.target.closest(".stepbtn") && e.target.closest("a, summary, button, details.notes, details.others")) return;
      const node = e.target.closest(".step, .rstep"); if (!node) return;
      clearTimeout(timer); suppress = true; setTimeout(() => { suppress = false; }, 600);
      if (phone() && lit && lit.classList.contains("folded")) {
        // a tap on a step opens the folded diagram, and the step comes to stand just below it
        dgOpen = true; setFolded(false, node); hold();
        const pane = lit.querySelector(".diagram-pane");
        if (pane) window.scrollBy(0, node.getBoundingClientRect().top - pane.getBoundingClientRect().bottom - 8);
      }
      show(node, true);
    });
    /* The whole liturgy (the Rector, December 16, 2026: "an option for stop section by section or for play through the
       whole liturgy"). With it chosen under the diagram, Play goes on at the end of a part to the next part that this page
       shows, from its start, and the arrows cross from the last step of a part to the next part, or from the first back
       to the part before. Section by section, Play stops at the end of each part, as before. */
    const partNode = (dir) => {
      const ns = shownSteps().filter((n) => n.dataset.part), cur = dg.partId;
      const at = ns.map((n, i) => (n.dataset.part === cur ? i : -1)).filter((i) => i >= 0);
      if (!at.length) return null;
      if (dir > 0) return ns.slice(at[at.length - 1] + 1).find((n) => n.dataset.part !== cur) || null;
      const before = ns.slice(0, at[0]);
      return before.length ? before[before.length - 1] : null;
    };
    // the page brings the part's step onto the reading line (so that, once the scroll rests, the step there is this one),
    // and holds its own observers while it scrolls
    const bring = (node) => {
      suppress = true; clearTimeout(timer);
      const calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const r = node.getBoundingClientRect();
      window.scrollBy({ top: r.top - (LINE() - Math.min(40, r.height / 2)), behavior: calm ? "auto" : "smooth" });
      timer = setTimeout(() => { suppress = false; }, 1400);
    };
    dg.onEnd = () => {
      const n = partNode(1); if (!n) return false;
      show(n, false, true); bring(n); dg.play();
      return true;
    };
    dg.onEdge = (dir) => {
      const n = partNode(dir); if (!n) return false;
      bring(n); show(n, true);
      return true;
    };
    undraw.push(() => { io.disconnect(); dg.pause(); clearTimeout(timer); clearTimeout(edgeTimer); window.removeEventListener("scroll", onScroll); INPUTS.forEach((t) => window.removeEventListener(t, onInput)); });
    // hold: the scroll that brings a named step into view must not hand the diagram to the step beside it
    const hold = () => { suppress = true; clearTimeout(timer); timer = setTimeout(() => { suppress = false; }, 900); };
    // after a redraw that keeps the reader's place: the step on the reading line, or the next one below it
    const showAtLine = () => {
      const y = window.innerHeight * 0.42, all = [...textRoot.querySelectorAll(".step, .rstep")];
      const n = all.find((s) => { const r = s.getBoundingClientRect(); return r.top <= y && r.bottom >= y; }) || all.find((s) => s.getBoundingClientRect().top > y) || all[all.length - 1];
      if (n) { hold(); const e = edgeNode(); if (e) show(e, false, true); else show(n, false); }   // the edges as above
    };
    return { show, hold, showAtLine, edge };
  }
  const peekButton = '<button type="button" class="link-btn peek" data-act="peek" aria-pressed="false">Show the places</button>';
  const foldButton = '<button type="button" class="link-btn fold" data-act="fold" aria-expanded="true">Fold diagram</button>';

  function viewLiturgy(target) {
    document.title = "The Whole Liturgy | Trinity Customary";
    // a link to a step in one scenario opens that scenario
    if (target && PARTS[target[0]] && PARTS[target[0]].variant !== "both") { prefs.incense = PARTS[target[0]].variant === "incense"; savePrefs(); }
    let drawn = "";                                     // the layout last drawn
    const render = (o) => {
      const keep = !!(o && o.keep);                     // a redraw from the Cues / Text switch stays where the reader is
      clearDrawn();
      // the address follows the Incense control: a part of the other scenario gives way to its twin, so that a reload agrees with the button
      if (target && PARTS[target[0]] && PARTS[target[0]].variant !== "both" && (PARTS[target[0]].variant === "incense") !== prefs.incense) {
        const sec = sectionOf(PARTS[target[0]]), twin = sec.parts.find((x) => x.variant === (prefs.incense ? "incense" : "plain"));
        target = [twin ? twin.id : "sec-" + sec.num];
        history.replaceState(null, "", "#/liturgy/" + target[0]);
      }
      const sel = activeRoles();
      const layout = drawn = effectiveLayout();
      const cols = columnsFor(sel);
      const parts = partsFor(prefs.incense);
      const reading = D.reading.filter((r) => r.kind !== "system");
      const secNav = [...new Set(parts.map((p) => p.section))].map((n) => { const s = D.sections.find((x) => x.num === n); return `<a href="#/liturgy/sec-${n}">${esc(n)}. ${esc(s.title)}</a>`; }).join("") +
        reading.map((r) => `<a href="#/liturgy/${r.id}">${esc(r.title.replace(/^Section \d+:\s*/, "").replace(/^Appendix /, "App. "))}</a>`).join("");
      let seen = new Set(), body = "";
      for (const p of parts) { body += partHTML(p, layout, cols, sel, !seen.has(p.section), parts); seen.add(p.section); }
      // a section of the liturgy still in reading form says so; the appendices stay in reading form (none of the liturgy is, from v29)
      body += reading.map((r) => `<section class="reading-sec reading" id="${r.id}">${r.kind === "reading" ? `<div class="form-note">In reading form for now: this part of ${esc(VERSION)} is not yet divided into steps and roles.</div>` : ""}${readingHTML(r)}</section>`).join("");
      main.innerHTML = toolbarHTML({ roles: true, layout: true }) +
        `<div class="wrap"><div class="lit${prefs.hideDiagram ? " nodiagram" : ""}">
          <aside class="diagram-pane" aria-label="Diagram"><div class="pane-head"><span class="where"></span>${peekButton}${foldButton}${prefs.hideDiagram
            ? '<button type="button" class="link-btn show-dg" data-act="showdg">Show diagram</button>' : '<button type="button" class="link-btn" data-act="hide">Hide diagram</button>'}</div>
            <div class="dg"></div><div class="legend">${legendHTML(sel)}</div></aside>
          <div class="text-pane"><h1 class="sr">The whole liturgy</h1>${banner()}<nav class="sec-nav" aria-label="Sections">${secNav}</nav>${body}</div>
        </div></div>`;
      wireToolbar(render);
      rerender = () => render({ keep: true });
      const dg = makeDiagram(main.querySelector(".dg"), sel);
      const sync = syncDiagram(main.querySelector(".text-pane"), dg, main.querySelector(".where"));
      atLine = sync.showAtLine;
      // a hidden diagram keeps its bar where the pane's head was, at every width, with "Show diagram" in it (the Rector,
      // December 16, 2026: "When you hide the diagram, I'm not sure how to show it again")
      const hd = main.querySelector('[data-act="hide"]'); if (hd) hd.addEventListener("click", () => { prefs.hideDiagram = true; savePrefs(); keepReading(() => render({ keep: true })); refocus('[data-act="showdg"]'); });
      const sd = main.querySelector('[data-act="showdg"]'); if (sd) sd.addEventListener("click", () => { prefs.hideDiagram = false; savePrefs(); keepReading(() => render({ keep: true })); refocus('[data-act="hide"]'); });
      // where to start: the diagram opens on the step, the part, or the section that the address names
      let first = main.querySelector(".step");
      if (target && target.length) {
        let node = null;
        if (target[0].startsWith("sec-")) {
          node = document.getElementById(target[0]);
          if (!node) main.querySelector(".text-pane").insertAdjacentHTML("afterbegin", `<div class="notice" role="status"><span>That link names a section that is not in this version of the customary (${esc(VERSION)}). Here is the whole liturgy from its start.</span></div>`);
          first = main.querySelector(`.step[data-part^="${CSS.escape(target[0].slice(4))}."]`) || first;
        } else if (PARTS[target[0]]) {
          node = target[1] === "@text" ? main.querySelector(`.textblock[data-part="${CSS.escape(target[0])}"]`)      // the prayer's words, after a resize
            : target[1] ? main.querySelector(`.step[data-part="${target[0]}"][data-key="${CSS.escape(target[1])}"]`) : document.getElementById("part-" + target[0].replace(".", ""));
          if (node) first = node.classList.contains("step") ? node : node.querySelector(".step") || first;
          // the address names a step that the Show setting has left out: say so, and offer all roles
          const hid = !node && target[1] && sel.length ? PARTS[target[0]].moments.flatMap((m) => m.steps).find((x) => x.key === target[1]) : null;
          const other = !node && target[1] ? PARTS[target[0]].moments.flatMap((m) => m.steps).find((x) => x.key === target[1] && !stepShown(x)) : null;
          // the address names a step that the Text view has set in the prayer's words: go to the words, and offer the cues
          const intext = !node && !other && target[1] && textReady() && (TV.span[target[0]] || []).includes(target[1]);
          // the address names a step that this version does not have (a link from an older version, or a mistyped one)
          const unknown = !node && target[1] && target[1] !== "@text" && !PARTS[target[0]].moments.some((m) => m.steps.some((x) => x.key === target[1]));
          if (intext) {
            const block = main.querySelector(`.textblock[data-part="${CSS.escape(target[0])}"]`);
            if (block) {
              first = block;
              // land on the first act drawn from that step (the build gives each act its steps), or else on the words'
              // head; the notice stands just above, where the reader lands, not at the top of the page (v35, R2-F2, R5-11)
              const act = block.querySelector(`.act[data-k~="${CSS.escape(target[0] + "/" + target[1])}"]`);
              const at = act ? act.closest(".tx") || act : block.querySelector(".tv-head") || block;
              at.insertAdjacentHTML("beforebegin", `<div class="notice" role="status"><span>That step is set in ${esc(TV.prayers[prefs.prayer].name)}'s words, in the Text view${act ? "; its acts are in red below" : ""}.</span><button type="button" class="btn" data-act="showcues">Show the cues</button></div>`);
              node = at.previousElementSibling;
            }
            const sc = main.querySelector('[data-act="showcues"]');
            if (sc) sc.addEventListener("click", () => { prefs.textView = "cues"; savePrefs(); render(); refocus(`[data-switch="${CSS.escape(target[0])}"] [data-v="cues"]`); });
          } else if (unknown) {
            // the notice stands at the head of the part, where the reader lands
            const head = document.getElementById("part-" + target[0].replace(".", ""));
            if (head) {
              first = head.querySelector(".step") || first;
              head.insertAdjacentHTML("beforebegin", `<div class="notice" role="status"><span>That link names a step that is not in this version of the customary (${esc(VERSION)}): ${esc(target[0])}, ${esc(target[1])}. Here is the start of ${esc(target[0])}.</span></div>`);
              node = head.previousElementSibling;
            }
          } else if (other) {
            main.querySelector(".text-pane").insertAdjacentHTML("afterbegin", `<div class="notice" role="status"><span>That step is for ${esc(prayerList(other.prayer))}; the Prayer setting shows ${esc(prayerName(prefs.prayer))}.</span><button type="button" class="btn" data-act="allprayers">Show all prayers</button></div>`);
            main.querySelector('[data-act="allprayers"]').addEventListener("click", () => { prefs.prayer = ""; savePrefs(); render(); refocus('[data-ctl="prayer"] [data-v=""]'); });
          } else if (hid) {
            const who = live([...new Set(hid.entries.flatMap((e) => e.roles))]);
            main.querySelector(".text-pane").insertAdjacentHTML("afterbegin", `<div class="notice" role="status"><span>${hid.label ? `Step ${esc(hid.label)}` : "That step"} of ${esc(target[0])} (${esc(roleList(who))}) is hidden by your Show setting.</span><button type="button" class="btn" data-act="showall">Show all roles</button></div>`);
            main.querySelector('[data-act="showall"]').addEventListener("click", () => { prefs.roles = []; savePrefs(); render(); refocus('[data-ctl="roles"] [data-v=""]'); });
          }
        } else {
          node = document.getElementById(target[1] || target[0]) || document.getElementById(target[0]);
          if (node) first = node.closest(".reading-sec") || first;      // a reading section: no diagram, said at once
          // an address that names no part or section of this version says so, at the top of the page (v35, finding R5-11)
          else main.querySelector(".text-pane").insertAdjacentHTML("afterbegin", `<div class="notice" role="status"><span>That link names a part that is not in this version of the customary (${esc(VERSION)}): ${esc(target.join("/"))}. Here is the whole liturgy from its start.</span></div>`);
        }
        // the scroll must not hand the diagram to whatever then lies on the reading line: hold the observer through it
        if (node && !keep) sync.hold();
        if (node && !keep) setTimeout(() => { if (!node.isConnected) return; sync.hold(); if (node.classList.contains("step") && !node.classList.contains("textblock")) node.scrollIntoView({ block: "center" }); else landOn(node); }, 40);
      }
      if (first && !keep) { sync.show(first, false); sync.edge(true); }
    };
    render();
    cleanup.push(() => { rerender = null; atLine = null; });
    // follow the screen's width, whatever the saved preference: redraw when the layout that fits is not the one drawn,
    // and open the redrawn page at the step the reader was on
    const onResize = () => { clearTimeout(onResize.t); onResize.t = setTimeout(() => {
      if (effectiveLayout() === drawn) return;
      const at = main.querySelector(".step.active"), r = at && at.getBoundingClientRect(), keep = target;
      if (r && r.bottom > 0 && r.top < window.innerHeight) target = [at.dataset.part, at.classList.contains("textblock") ? "@text" : at.dataset.key];
      render(); target = keep;
    }, 250); };
    window.addEventListener("resize", onResize);
    cleanup.push(() => { window.removeEventListener("resize", onResize); clearTimeout(onResize.t); });
  }

  /* ------------------------------------------------------------ my role */
  /* A cue shows only where the customary gives one (ruling 141): the role's own cues, from the approved cue rows
     (placeCues), and the moment's cue, at the moment's first step, where the walk-through keeps one. None is made up
     from the step before. (A step's own cue line, the form before December 16, 2026, is still read.) */
  function cueFor(part, mi, si) {
    const mom = part.moments[mi], stp = mom.steps[si];
    if (stp.cue) return stp.cue;
    return si === 0 && mom.cue ? mom.cue : "";
  }
  const otherRoles = (code) => live(PICK_ROLES).filter((c) => c !== code).map((c) => `<a href="#/role/${c}">${esc(R[c].name)}</a>`).join(" · ");
  /* where the LEM's part is found (ruling 143): Sections 3 and 5, in step form from v29. Shown only where no step or card names the LEM */
  function lemNote() {
    const link = (n, words) => (D.sections.some((s) => s.num === n) ? `<a href="#/liturgy/sec-${n}">${words}</a>` : words);
    return `The lay eucharistic minister's part is in ${link("3", "Section 3 (the offertory)")} and ${link("5", "Section 5 (Communion)")}. What the LEM does at the Single Cup Station is in the LEM's own printed instructions.`;
  }
  /* a role that no step names (none, from v29, when all five sections are in step form) */
  const notNamed = (role) => `No step of Sections 1 to 5 names the ${esc(role.name.toLowerCase())}.`;
  /* "My role" before any role has been chosen, and the way to change the choice */
  function viewRolePick() {
    document.title = "My Role | Trinity Customary";
    main.innerHTML = `<div class="wrap narrow">
      <div class="role-head"><h1>My role</h1></div>
      <p class="role-sub">${R[prefs.myRole] ? `Your role is set to ${esc(R[prefs.myRole].name)}. Choose another to change it.` : "Choose your role. My role, in the bar above, will open it from now on."}</p>
      <div class="role-picker">${rolePicker()}</div>
      ${banner()}
    </div>`;
  }
  function viewRole(code, target) {
    if (!R[code]) return viewRolePick();
    // the thurifer serves only on days with incense, so the thurifer's page opens with incense (the Rector, December 17, 2026:
    // "if you click thurifer, it should automatically go to the walk through with incense"); Without, pressed there, still holds
    if (code === "T" && !prefs.incense) { prefs.incense = true; savePrefs(); }
    const role = R[code];
    document.title = `${role.name} | Trinity Customary`;
    const named = (ps) => ps.some((p) => p.moments.some((m) => m.steps.some((s) => s.entries.some((e) => e.roles.includes(code)))));
    // a role that no step names in either scenario gets a short page that points to its part: no steps, no diagram, no card
    if (!named(partsFor(true)) && !named(partsFor(false))) {
      main.innerHTML = `<div class="wrap narrow">
        <div class="role-head">${icon(code)}<h1>${esc(role.name)}</h1></div>
        <p class="role-sub">Other roles: ${otherRoles(code)}. <a href="#/role/choose">Choose my role</a>${D.meta.quiz ? ` <a href="#/quiz/${esc(code)}">Quiz me on this role</a>` : ""}</p>
        ${banner()}
        <div class="none-yet">${code === "LEM" ? lemNote() : notNamed(role)}</div>
      </div>`;
      return;
    }
    const render = (o) => {
      clearDrawn();
      const parts = partsFor(prefs.incense);
      // a role has a part here only where an entry names it; the thurifer serves only on days with incense
      const serves = !(code === "T" && !prefs.incense) && named(parts);
      let body = "", count = 0;
      for (const p of serves ? parts : []) {
        let ph = "";
        // the lay eucharistic minister (ruling 427.22): outside Sections 3 and 5, a step where only everyone's entries
        // stand is folded with the others like it under "What everyone does"
        const foldAll = code === "LEM" && !["3", "5"].includes(String(p.section));
        let fold = "", nf = 0;
        const flush = () => {
          if (fold) ph += `<details class="everyone"><summary>What everyone does: ${nf} ${nf === 1 ? "step" : "steps"}</summary>${fold}</details>`;
          fold = ""; nf = 0;
        };
        // the Cues / Text view (held item 30): the switch before the role's first step of the span, or, in Text, the
        // prayer's words with this role's acts in place of the span's steps
        const span = MAIN_ROLES.includes(code) ? spanOf(p) : null, ready = !!span && textReady();
        let pending = !!span;
        p.moments.forEach((m, mi) => {
          let mh = "", fh = "", words = "";
          m.steps.forEach((s, si) => {
            const inSpan = !!span && span.includes(s.key);
            if (inSpan && ready) { if (pending) { words = textSection(p, [code], 3); pending = false; } return; }
            if (!stepShown(s)) return;
            const shown = forPrayer(s.entries);
            // the role's entries, and, for a stand-in's cue at a step with no entry of the role, the entry it cues (R1-02)
            const mine = lentEntries(s, shown.filter(({ x: e }) => e.roles.includes(code) || e.roles.includes("All")), [code]);
            if (!mine.length) return;
            count++;
            if (inSpan && pending) { mh += viewSwitch(p.id); pending = false; }
            const others = shown.filter((x) => !mine.some((y) => y.i === x.i)).map(({ x: e }) => e);
            const cue = cueFor(p, mi, si);
            // the role's own cues: those of its first entry, and any that stand at the head of the step, above the text;
            // those of a later entry just above it
            const pc = placeCues(s, mine, [code]);
            const rc = (i) => (pc.get(i) || []).map((q) => `<div class="rcue"><span class="lbl">Cue</span>${q.c.html}</div>`).join("");
            const everyone = foldAll && !mine.some(({ x: e }) => e.roles.includes(code));
            if (everyone) nf++;
            const art = `<article class="rstep" data-rolevar="${code}" data-part="${p.id}" data-key="${esc(s.key)}">
              ${cue ? `<div class="rcue"><span class="lbl">Cue</span>${cue}</div>` : ""}${stepTag(s)}${rc(-1)}${rc(mine[0].i)}
              <div class="rtext">${stepButton(s, "rnum", ".")}${mine.map(({ x: e, i, lent }, k) => (k ? rc(i) : "") + (lent ? `<div class="lent">${whoTag(e.roles)}${e.html}</div>` : e.html)).join("")}</div>
              ${others.length ? `<details class="others"><summary>What the others do</summary>${others.map((e) => `<div class="orow"><b>${esc(roleList(live(e.roles)))}:</b> ${plain(e.html)}</div>`).join("")}</details>` : ""}
              ${notesHTML(s)}
            </article>`;
            if (everyone) fh += art; else mh += art;
          });
          if (mh) { flush(); ph += `<section class="moment"><h3>${esc(m.title)}</h3>${mh}</section>`; }
          if (fh) fold += `<section class="moment"><h3>${esc(m.title)}</h3>${fh}</section>`;
          if (words) { flush(); ph += words; count++; }
        });
        flush();
        if (ph) body += `<h2 class="sec-title">${esc(sectionOf(p).title)} <span class="part-title" style="font-size:16px">${esc(variantLabel(p))}</span></h2>${ph}`;
      }
      const none = !count ? `<div class="none-yet">${code === "T" && !prefs.incense
        ? "The thurifer serves only on days with incense. Choose <b>With</b> incense above to see the thurifer's part."
        : notNamed(role)}</div>` : "";
      main.innerHTML = toolbarHTML({ roles: false, layout: false }) +
        `<div class="wrap"><div class="lit">
          <aside class="diagram-pane" aria-label="Diagram"><div class="pane-head"><span class="where"></span>${peekButton}${foldButton}<a class="link-btn" href="#/cards/${code}">Role card</a></div><div class="dg"></div>
            <div class="legend"><span>${icon(code)}${esc(role.name)} in colour; everyone else in gray</span>${FACING_KEY}</div></aside>
          <div class="text-pane">
            <div class="role-head">${icon(code)}<h1>${esc(role.name)}</h1></div>
            <p class="role-sub">Your part, with the cues the customary gives. Tap a step to see it on the diagram.${code === "LEM" ? " What everyone does is shown in Sections 3 and 5, and folded elsewhere." : ""} Other roles: ${otherRoles(code)}. <a href="#/role/choose">Choose my role</a>${D.meta.quiz ? ` <a href="#/quiz/${esc(code)}">Quiz me on this role</a>` : ""}</p>
            ${banner()}${none}${body}
          </div></div></div>`;
      wireToolbar(render);
      rerender = () => render({ keep: true });
      const dg = makeDiagram(main.querySelector(".dg"), [code]);
      const sync = syncDiagram(main.querySelector(".text-pane"), dg, main.querySelector(".where"));
      atLine = sync.showAtLine;
      const first = [...main.querySelectorAll(".rstep, .textblock")].find((n) => !n.closest("details:not([open])"));
      if (o && o.keep) return;                          // a redraw from the Cues / Text switch: keepPlace shows the step on the reading line
      if (first) { sync.show(first, false); sync.edge(true); } else dg.load(null);
    };
    render();
    cleanup.push(() => { rerender = null; atLine = null; });
  }

  /* ------------------------------------------------------------ role cards */
  function cardHTML(code, incense) {
    const role = R[code];
    if (code === "T" && !incense) return "";            // the thurifer serves only on days with incense
    const parts = partsFor(incense);
    let body = "", n = 0, own = false;
    for (const p of parts) for (const m of p.moments) {
      const lines = [];
      for (const s of m.steps) {
        // the card keeps every prayer, as the hard copy does: the untagged lines only. The role's cues at the step
        // stand before its first card line there, in small type (December 16, 2026)
        const cues = s.cues.filter((c) => !c.prayer && (c.roles.includes(code) || c.roles.includes("All")));
        let first = true;
        for (const c of s.cards) if (!c.prayer && (c.roles.includes(code) || c.roles.includes("All"))) {
          lines.push({ n: s.label, h: c.html, cues: first ? cues : [] }); first = false; n++; if (c.roles.includes(code)) own = true;
        }
      }
      if (lines.length) body += `<div class="card-mom"><h4>${esc(m.title)}</h4><ol>${lines.map((l) => `<li><span class="n">${esc(l.n)}</span><span>${l.cues.map((c) => `<small class="ccue"><b>Cue:</b> ${c.html}</small>`).join("")}${l.h}</span></li>`).join("")}</ol></div>`;
    }
    if (!n || !own) return "";                          // lines addressed to everyone do not make a card
    return `<section class="card-sheet" data-rolevar="${code}">
      <header>${icon(code)}<div><h2>${esc(role.name)}</h2><div class="csub">${esc(D.meta.title)} · ${esc(D.meta.subtitle)} · ${incense ? "With incense" : "Without incense (ordinary Sundays)"}</div></div></header>
      <div class="card-body">${body}</div>
      <div class="card-foot">From ${esc(VERSION)}${DATED ? ` of ${esc(DATED)}` : ""}${EFFECTIVE ? ` (effective ${esc(EFFECTIVE)})` : ""}. Sections 1 to 5 (the Entrance through the Dismissal). ${DRAFT ? "Prototype role card; numbers" : "Numbers"} are the steps of the full walk-through. ${esc(D.meta.footer)}</div>
    </section>`;
  }
  let chipPicked = false;                               // a card's chip was pressed: focus goes to that chip on the page it opens
  function viewCards(code) {
    if (!R[code]) code = "C";
    if (code === "T" && !prefs.incense) { prefs.incense = true; savePrefs(); }   // the thurifer's card, likewise, with incense
    document.title = "Role Cards | Trinity Customary";
    const render = () => {
      const roles = PICK_ROLES.filter((c) => c !== "T" || prefs.incense);    // the LEM has a card from v29 (Sections 3 and 5)
      const card = cardHTML(code, prefs.incense);
      main.innerHTML = `<div class="wrap"><h1 class="sr">Role cards</h1>
        <div class="cards-bar">
          <div class="chips" role="group" aria-label="Role">${roles.map((c) => `<a class="chip" data-rolevar="${c}" href="#/cards/${c}"${c === code ? ' aria-current="page"' : ""}>${icon(c)}${esc(R[c].name)}</a>`).join("")}</div>
          <div class="seg" data-ctl="incense" role="group" aria-label="Incense"><button type="button" data-v="0" aria-pressed="${!prefs.incense}">Without incense</button><button type="button" data-v="1" aria-pressed="${prefs.incense}">With incense</button></div>
          <button type="button" class="btn primary" data-act="print"${card ? "" : " disabled"}>Print this card</button>
          <button type="button" class="btn" data-act="printall">Print all cards</button>
        </div>
        ${banner()}
        <div class="card-host">${card || `<div class="none-yet">${code === "LEM" ? `There is no card for the lay eucharistic minister. ${lemNote()}`
          : `No card for the ${esc(R[code].name.toLowerCase())} ${code === "T" ? "without incense: the thurifer serves only on incense days." : "in Sections 1 to 5."}`}</div>`}</div>
      </div>`;
      main.querySelector('[data-ctl="incense"]').addEventListener("click", (e) => {
        const b = e.target.closest("button"); if (!b) return; prefs.incense = b.dataset.v === "1"; savePrefs(); render(); refocus(`[data-ctl="incense"] [data-v="${b.dataset.v}"]`);
      });
      main.querySelector(".cards-bar .chips").addEventListener("click", (e) => { const a = e.target.closest("a"); if (a && a.getAttribute("href") !== location.hash) chipPicked = true; });
      main.querySelector('[data-act="print"]').addEventListener("click", () => window.print());
      main.querySelector('[data-act="printall"]').addEventListener("click", () => {
        main.querySelector(".card-host").innerHTML = roles.map((c) => cardHTML(c, prefs.incense)).join("");
        // The single card comes back when the browser says the printing is over. On a phone print() returns at once,
        // and a redraw on the next line could come before the print sheet had taken its picture of the page.
        const back = () => { window.removeEventListener("afterprint", back); render(); refocus('[data-act="printall"]'); };
        window.addEventListener("afterprint", back);
        cleanup.push(() => window.removeEventListener("afterprint", back));
        setTimeout(() => window.print(), 50);
      });
    };
    render();
    if (chipPicked) { chipPicked = false; refocus(`.cards-bar .chip[href="#/cards/${code}"]`); }
  }

  /* ------------------------------------------------------------ search */
  let INDEX = null;
  function buildIndex() {
    const idx = [];
    for (const sec of D.sections) for (const p of sec.parts) for (const m of p.moments) for (const s of m.steps) {
      for (const e of s.entries) if (!e.prayer) idx.push({ text: plain(e.html), where: `${p.id} ${p.label} · ${m.title}${s.label ? " · step " + s.label : ""} · ${roleList(e.roles)}`, href: `#/liturgy/${p.id}/${encodeURIComponent(s.key)}`, incense: p.variant });
      for (const c of s.cues) if (!c.prayer) idx.push({ text: plain(c.html), where: `${p.id} ${p.label} · ${m.title}${s.label ? " · step " + s.label : ""} · cue for ${roleList(c.roles)}`, href: `#/liturgy/${p.id}/${encodeURIComponent(s.key)}`, incense: p.variant });
      for (const n of s.notes) idx.push({ text: plain(n), where: `${p.id} · ${m.title} · source note`, href: `#/liturgy/${p.id}/${encodeURIComponent(s.key)}`, incense: p.variant });
    }
    const parser = new DOMParser();
    for (const r of D.reading) {
      const doc = parser.parseFromString(`<div>${r.html}</div>`, "text/html");
      let head = { id: r.heads[0] ? r.heads[0].id : r.id, text: r.title };
      doc.body.firstChild.querySelectorAll("h2,h3,h4,p,li,td,blockquote").forEach((n) => {
        if (/^H[234]$/.test(n.tagName)) { head = { id: n.id, text: n.textContent }; return; }
        if (n.tagName === "P" && n.closest("li,td,blockquote")) return;
        const text = plain(n.innerHTML);
        if (text.length < 3) return;
        const base = r.kind === "system" ? "#/system" : `#/liturgy/${r.id}`;
        idx.push({ text, where: `${r.title} · ${head.text}`, href: `${base}/${encodeURIComponent(head.id)}` });
      });
    }
    // folded once for matching, and kept the same length as the text, so that a match's place in one is its place in the other
    const same = (t) => { let f = fold(t); if (f.length !== t.length) f = t.toLowerCase(); return f.length === t.length ? f : t; };
    idx.forEach((x) => { x.f = same(x.text); x.fw = fold(x.where); });
    return idx;
  }
  const fold = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  /* A search word matches at the start of a word, so "thur" finds "thurible." A word of one or two letters
     must be the whole word, so "no" does not find "north" or "note." */
  const wordRe = (w, flags) => new RegExp((/^[a-z0-9]/.test(w) ? "(^|[^a-z0-9])" : "()") + "(" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")" +
    (/^[a-z0-9]{1,2}$/.test(w) ? "(?![a-z0-9])" : ""), flags || "");
  function viewSearch(q) {
    document.title = "Search | Trinity Customary";
    main.innerHTML = `<div class="wrap narrow"><h1 class="sr">Search the customary</h1>${banner()}<label class="sr" for="q">Search the customary</label>
      <input id="q" class="search-box" type="search" placeholder="Search: thurible, Gospel book, pavement center…" value="${esc(q)}" autocomplete="off">
      <p class="tool-label" id="count" role="status"></p><ul class="results" id="results"></ul></div>`;
    const input = main.querySelector("#q"), out = main.querySelector("#results"), count = main.querySelector("#count");
    const run = () => {
      const v = input.value.trim();
      history.replaceState(null, "", "#/search" + (v ? "?q=" + encodeURIComponent(v) : ""));
      if (v.length < 2) { out.innerHTML = ""; count.textContent = "Type at least two letters."; return; }
      if (!INDEX) INDEX = buildIndex();
      const terms = fold(v).split(/\s+/).filter(Boolean);
      const res = terms.map((w) => wordRe(w)), phrase = terms.length > 1 ? wordRe(terms.join(" ")) : null;
      // the whole phrase first, then rows whose heading holds the words, then the rest; within each, the order of the document
      const rank = (x) => (phrase && phrase.test(x.f) ? 0 : 2) + (res.every((re) => re.test(x.fw)) ? 0 : 1);
      const hits = INDEX.filter((x) => res.every((re) => re.test(x.f))).map((x, i) => ({ x, i, r: rank(x) }))
        .sort((a, b) => a.r - b.r || a.i - b.i).slice(0, 80).map((h) => h.x);
      count.textContent = hits.length ? `${hits.length}${hits.length === 80 ? "+" : ""} result${hits.length === 1 ? "" : "s"}` : "No results.";
      out.innerHTML = hits.map((x) => {
        const t = x.text, m = (phrase && phrase.exec(x.f)) || res[0].exec(x.f), i = m ? m.index + m[1].length : 0;
        const start = Math.max(0, i - 70), end = Math.min(t.length, start + 240);
        // find the words in the plain text first, then escape the pieces between the marks: no word is matched inside a tag or an escape
        const spans = [];
        for (const w of terms) { const re = wordRe(w, "g"); let mm; while ((mm = re.exec(x.f))) { const a = mm.index + mm[1].length; if (a >= start && a < end) spans.push([a, Math.min(end, a + mm[2].length)]); } }
        spans.sort((a, b) => a[0] - b[0]);
        let h = start ? "…" : "", at = start;
        for (const [a, b] of spans) { if (b <= at) continue; const from = Math.max(a, at); h += esc(t.slice(at, from)) + "<mark>" + esc(t.slice(from, b)) + "</mark>"; at = b; }
        h += esc(t.slice(at, end)) + (t.length > end ? "…" : "");
        return `<li><a href="${x.href}"><div class="where">${esc(x.where)}${x.incense === "incense" ? " · with incense" : x.incense === "plain" ? " · without incense" : ""}</div><div class="snip">${h}</div></a></li>`;
      }).join("");
    };
    input.addEventListener("input", () => { clearTimeout(run.t); run.t = setTimeout(run, 160); });
    out.addEventListener("click", (e) => {
      const a = e.target.closest("a"); if (!a) return;
      const m = a.getAttribute("href").match(/^#\/liturgy\/(\d\.[A-Z]+(?:-[A-Z]+)?)\//);
      if (m) { const p = PARTS[m[1]]; if (p && p.variant !== "both") { prefs.incense = p.variant === "incense"; savePrefs(); } }
    });
    run(); input.focus();
  }

  /* ------------------------------------------------------------ a newer version, and the offline mark (ruling 144) */
  const newerBar = document.getElementById("newer");
  function offerReload() {
    if (!newerBar || newerBar.firstChild) return;
    newerBar.innerHTML = `<span>A newer version of the customary is ready.</span><button type="button" class="btn">Reload</button>`;
    newerBar.querySelector("button").addEventListener("click", () => location.reload());
    document.body.classList.add("has-newer");
  }
  /* A new worker means a newer version, unless this page already holds the files the server now names:
     a page opened just after a release is current, though its new worker takes control a moment later. */
  let asking = false;
  function newerFound() {
    if (asking) return;
    asking = true;
    const mine = [...document.querySelectorAll("script[src], link[href]")].map((n) => n.getAttribute("src") || n.getAttribute("href"));
    fetch("index.html", { cache: "no-store" }).then((r) => (r.ok ? r.text() : "")).then((t) => {
      const theirs = t.match(/[\w.-]+\?v=[\w.-]+/g) || [];
      if (theirs.length && theirs.every((f) => mine.includes(f))) asking = false; else offerReload();
    }).catch(offerReload);
  }
  const markOffline = () => document.documentElement.classList.toggle("offline", navigator.onLine === false);
  window.addEventListener("online", markOffline);
  window.addEventListener("offline", markOffline);
  markOffline();

  /* Phones (ruling 427.23): a small button, in reach once the reader is a screen down, that goes back to the top of the
     page, where the settings and the section links are. The stylesheet shows it on phones only. */
  const topBtn = document.createElement("button");
  topBtn.type = "button"; topBtn.className = "to-top"; topBtn.textContent = "Top";
  topBtn.setAttribute("aria-label", "Back to the top: the settings and the sections");
  topBtn.addEventListener("click", () => {
    window.scrollTo(0, 0);
    const h = main.querySelector("h1");
    if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
  });
  document.body.appendChild(topBtn);
  const placeTop = () => topBtn.classList.toggle("on", window.scrollY > window.innerHeight);
  window.addEventListener("scroll", placeTop, { passive: true });

  route();
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    const sw = navigator.serviceWorker;
    let had = !!sw.controller;                          // on a first visit the worker's arrival is not a newer version
    sw.addEventListener("controllerchange", () => { if (had) newerFound(); had = true; });
    window.addEventListener("load", () => sw.register("sw.js").then((reg) => {
      reg.addEventListener("updatefound", () => {
        const w = reg.installing; if (!w) return;
        w.addEventListener("statechange", () => { if (w.state === "installed" && sw.controller) newerFound(); });
      });
      // look for a new worker whenever the app returns to the front
      document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") reg.update().catch(() => {}); });
    }).catch(() => {}));
  }
})();
