/* Builds the hard copy in the page for headless Chrome to print (see build/build.py --pdf).
   Reading matter goes on letter pages; each part of the walk-through goes on 17 x 11 sheets that
   build.py cuts into facing pages: celebrant and deacon on the left, subdeacon and servers on the right. */
(function () {
  "use strict";
  const D = window.CUSTOMARY, SC = window.CUSTOMARY_SCENES, CD = window.CustomaryDiagram;
  const TOC = window.TOC_PAGES || {};
  const FLOW = new URLSearchParams(location.search).get("layout") === "flow";   // build.py --flow-sample
  const LIN = window.CUSTOMARY_LINEAR || [];
  const R = Object.fromEntries(D.roles.map((r) => [r.code, r]));
  const SERVERS = ["T", "Cr", "Tb", "LEM", "U", "CD"];
  D.roleName = (role) => (R[role] ? R[role].name : role);

  // icons and role colours
  const sprite = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  sprite.setAttribute("aria-hidden", "true");
  sprite.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
  sprite.innerHTML = "<defs>" + Object.keys(D.icons).map((c) => `<symbol id="sym-${c}" viewBox="${D.icons[c].viewBox}">${D.icons[c].svg}</symbol>`).join("") + "</defs>";
  document.body.prepend(sprite);
  const css = document.createElement("style");
  css.textContent = D.roles.map((r) => `.ic-${r.code},.actor[data-role="${r.code}"]{color:${r.colour}}.move[data-role="${r.code}"]{stroke:${r.colour}}`).join("\n");
  document.head.appendChild(css);
  const icon = (c) => `<svg class="ic ic-${c}" aria-hidden="true"><use href="#sym-${c}"></use></svg>`;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const mark = (id) => `<span class="tocmark">TOCMARK${id}END</span>`;
  const names = (codes) => {
    const n = codes.map((c) => (c === "Tb" ? "Torchbearers" : R[c].name));
    return n.length < 3 ? n.join(" and ") : n.slice(0, -1).join(", ") + ", and " + n[n.length - 1];
  };
  const pid = (id) => id.replace(/\W/g, "");          // 5.IV-A gives 5IVA: build.py reads a contents mark of word characters only

  /* ------------------------------------------------------------ title page and contents */
  // title page: title block, rule, and Document History (interim build values; no logo)
  // the version, its date, and the draft from the build (one setting marks the draft, ruling 427.4); corrections go to the
  // parish office, through its website
  const M = D.meta, OF = `${esc(M.version)}${M.draft ? " DRAFT" : ""}${M.date ? ", " + esc(M.date) : ""}`;
  const CORR = esc(M.corrections || "Corrections go to the parish office, through trinityosh.org.");
  const PROTO = FLOW
    ? `<b>Hard copy of ${OF} (the flow layout, a sample for review).</b> Every section is printed as it stands in the master. After each of Sections 1 to 5, a flow sheet for each part sets the roles in columns across facing pages, with the drawings. ${CORR}`
    : `<b>Hard copy of ${OF}${M.draft ? " (prototype layout)" : ""}.</b> Sections 1 to 5 are set in facing-page columns with diagrams; the Introduction, the Front Matter, Section 0, and the appendices are printed as they stand in the master. ${CORR}`;
  let html = `<section class="cover">
    <h1>${esc(D.meta.title)}</h1>
    <div class="sub"><b>${esc(D.meta.subtitle)}</b></div>
    <div class="tblock">${D.meta.titleBlock}</div>
    <hr class="rule">
    <div class="history"><p class="lbl"><b>Document History</b></p>${D.meta.history}<p class="hnote">Earlier versions are listed in the master.</p></div>
    <p class="proto">${PROTO}</p>
  </section>`;

  const system = D.reading.filter((r) => r.kind === "system");
  const later = D.reading.filter((r) => r.kind !== "system");
  const toc = [];
  system.forEach((r) => toc.push({ id: "r" + r.id.replace(/\W/g, ""), title: r.title }));
  D.sections.forEach((s) => {
    toc.push({ id: "s" + s.num, title: `${s.num}. ${s.title}` });
    s.parts.forEach((p) => toc.push({ id: "p" + pid(p.id), title: FLOW ? `Flow sheet: ${p.id} ${p.label}` : `${p.id} ${p.label}`, sub: true }));
    if (!FLOW) toc.push({ id: "m" + s.num, title: s.summary ? `Notes and the ${s.summary.title}` : "Notes", sub: true });
  });
  later.forEach((r) => toc.push({ id: "r" + r.id.replace(/\W/g, ""), title: r.title, sub: r.kind === "appendix" }));
  html += `<section class="newpage"><h1>Contents</h1><ul class="toc">${toc.map((t) =>
    `<li class="${t.sub ? "sub" : ""}"><span>${esc(t.title)}</span><span class="fill"></span><span class="pg">${TOC[t.id] || ""}</span></li>`).join("")}</ul>
    ${FLOW ? `<div class="key"><p><b>How to read the flow sheets.</b> Each section of the liturgy is printed first as it stands in the master. A flow sheet for each part of Sections 1 to 5 then follows the section, across facing pages. The left page carries the celebrant and the deacon; the right page carries the subdeacon and the servers (thurifer, crucifer, torchbearers). Step numbers follow the master and run straight across both pages, so one step can be read across all four columns, and an empty cell means that the role waits.</p><p>Each line is a short reminder of the step. The full direction, with its notes, stands in the section's own text under the same step number. A line for everyone spans both columns of a page. In the drawings, dashed arrows show who walks where during the steps named, faint figures show where they began, and the right-hand drawing shows where everyone stands afterward.</p></div>` : ""}
    <div class="key"${FLOW ? ' style="display:none"' : ""}><p><b>How to read the walk-through.</b> Sections 1 to 5 are printed across facing pages. The left page carries the celebrant and the deacon; the right page carries the subdeacon and the servers (thurifer, crucifer, torchbearers). Step numbers follow the master and run straight across both pages, so one step reads as one line across the spread.</p>
    <p>An entry for everyone spans both columns of a page. Each role's cue, what that role waits for before acting, stands just above the role's entry, marked "Cue"; a cue that stands over an entry for everyone, or over another role's entry, spans the page and names its roles. A step that belongs to some Eucharistic Prayers only names them; every prayer is printed. A dagger (†) marks a step with a source note; the notes follow each part. In the diagrams, dashed arrows show who walks where during the steps named, faint figures show where they began, and the right-hand drawing shows where everyone stands afterward. A small pointer beside each figure shows which way the person faces.</p></div>
  </section>`;

  /* ------------------------------------------------------------ reading sections */
  const readingSection = (r, note) => `<section class="newpage reading">${mark("r" + r.id.replace(/\W/g, ""))}${note ? `<div class="formnote">${note}</div>` : ""}${r.html}</section>`;
  system.forEach((r) => { html += readingSection(r); });

  /* ------------------------------------------------------------ the walk-through */
  const LEFT = [{ codes: ["C"], label: "Celebrant", icons: ["C"] }, { codes: ["D"], label: "Deacon", icons: ["D"] }];
  const RIGHT = [{ codes: ["S"], label: "Subdeacon", icons: ["S"] }, { codes: SERVERS, label: "Servers", icons: ["T", "Cr", "Tb"] }];
  const COLS = LEFT.concat(RIGHT);
  const both = (inner) => `<td colspan="2" class="span">${inner}</td><td class="g"></td><td colspan="2" class="span">${inner}</td>`;

  /* ------------------------------------------------------------ the role cues (December 16, 2026)
     The hard copy keeps every Eucharistic Prayer: it prints the untagged lines, and a step tagged for some prayers is
     printed with their names. A role's cue stands with its entry: in the role's column, just above the entry, or, when
     it stands over an entry for everyone or over another role's entry, across the page with the roles named. */
  const general = (items) => items.map((x, i) => ({ x, i })).filter(({ x }) => !x.prayer);
  const roleNames = (codes) => codes.map((c) => (c === "All" ? "Everyone" : R[c].name)).join(", ");
  const prayerList = (ps) => (ps.length < 2 ? "Prayer " + ps[0] : "Prayers " + ps.slice(0, -1).join(", ") + (ps.length > 2 ? "," : "") + " and " + ps[ps.length - 1]);
  const wideCue = (st, c) => { const a = st.entries[c.at]; return c.roles.includes("All") || a.roles.includes("All") || !a.roles.some((r) => c.roles.includes(r)); };
  /* as in app.js: a map from an entry's index (or -1, the head of the step) to the cues that stand above it */
  function placeCues(st, shown, lane, keep) {
    const out = new Map(), put = (k, v) => { if (!out.has(k)) out.set(k, []); out.get(k).push(v); };
    const at = new Set(shown.map((s) => s.i));
    for (const { x: c } of general(st.cues)) {
      if (keep && !keep(c)) continue;
      const all = c.roles.includes("All");
      const mine = all ? ["All"] : lane ? c.roles.filter((r) => lane.includes(r)) : c.roles;
      if (!mine.length) continue;
      const anchor = st.entries[c.at];
      let t = -1;
      if (at.has(c.at)) t = c.at;
      else if (all || anchor.roles.includes("All") || anchor.roles.some((r) => c.roles.includes(r))) {
        const next = shown.find((s) => s.i > c.at && s.x.roles.some((r) => mine.includes(r))) || shown.find((s) => s.i > c.at && s.x.roles.includes("All"));
        if (next) t = next.i;
      }
      const er = t >= 0 ? st.entries[t].roles : [];
      const same = all || (lane && lane.length === 1) ||
        (!er.includes("All") && mine.length === er.filter((r) => !lane || lane.includes(r)).length && mine.every((r) => er.includes(r)));
      put(t, { c, label: same ? "" : roleNames(mine) });
    }
    return out;
  }
  const cueDiv = (q) => `<div class="cue">Cue${q.label ? ` (${esc(q.label)})` : ""}: ${q.c.html}</div>`;
  const cuesAt = (placed, i) => (placed.get(i) || []).map(cueDiv).join("");

  function cellHTML(st, col, side, num) {
    const es = general(st.entries).filter(({ x: e }) => !e.roles.includes("All") && e.roles.some((r) => col.codes.includes(r)));
    const pc = placeCues(st, es, col.codes, (c) => !wideCue(st, c));
    if (!es.length && !pc.size) return `<td class="cell ${side}"></td>`;
    const out = cuesAt(pc, -1) + es.map(({ x: e, i: k }, i) => {
      const lead = i === 0 ? num : "";
      if (col.codes.length > 1) {
        const mine = e.roles.filter((r) => col.codes.includes(r));
        return `<span class="who">${lead}${mine.map(icon).join("")} ${esc(names(mine))}</span>${cuesAt(pc, k)}${e.html}`;
      }
      // the cue stands above the entry; the step's number leads the cue then
      const cue = cuesAt(pc, k);
      return cue ? (lead ? cue.replace('<div class="cue">', '<div class="cue">' + lead) : cue) + e.html : (lead ? e.html.replace(/^<p>/, "<p>" + lead) : e.html);
    }).join("");
    return `<td class="cell ${side}">${out}</td>`;
  }
  /* A step's rows. A moment heading (head) rides in the step's first full-width row, so that a page
     never ends on a heading; when the step has no full-width row, the heading gets a row of its own. */
  /* ------------------------------------------------------------ the flow layout
     Every section is printed as it stands in the master; a flow sheet follows each part of Sections 1 to 5.
     A flow sheet keeps the four role columns, the step numbers, and the drawings, and gives each role one short
     line at each step: the role's card line where the walk-through has one, otherwise the opening of its entry. */
  const plainOf = (h) => { const d = document.createElement("div"); d.innerHTML = h; return d.textContent.replace(/\s+/g, " ").trim(); };
  function shortOf(h) {
    const t = plainOf(h);
    const m = t.match(/^(.+?[.;:])(?=\s|$)/);
    let s = m ? m[1] : t;
    const w = s.split(" ");
    if (w.length > 20) s = w.slice(0, 20).join(" ").replace(/[,;:]$/, "") + "…";
    else if (/[;:]$/.test(s)) s = s.slice(0, -1) + "…";
    return esc(s).replace(/\u2629/g, '<span class="cx">\u2629</span>');
  }
  function flowLines(st, codes) {
    const out = [];
    const cards = (st.cards || []).filter((c) => !c.prayer && !c.roles.includes("All") && c.roles.some((r) => codes.includes(r)));
    cards.forEach((c) => out.push({ roles: c.roles.filter((r) => codes.includes(r)), html: c.html }));
    const carded = new Set(cards.flatMap((c) => c.roles));
    st.entries.filter((e) => !e.prayer && !e.roles.includes("All")).forEach((e) => {
      const mine = e.roles.filter((r) => codes.includes(r) && !carded.has(r));
      if (mine.length) out.push({ roles: mine, html: shortOf(e.html) });
    });
    return out;
  }
  function flowCell(st, col, side, num) {
    const ls = flowLines(st, col.codes);
    if (!ls.length) return `<td class="cell ${side}"></td>`;
    return `<td class="cell ${side}">` + ls.map((l, i) => {
      const lead = i === 0 ? num : "";
      return col.codes.length > 1
        ? `<span class="who">${lead}${l.roles.map(icon).join("")} ${esc(names(l.roles))}</span><p>${l.html}</p>`
        : `<p>${lead}${l.html}</p>`;
    }).join("") + `</td>`;
  }
  function flowRows(st, head) {
    const num = st.label ? `<span class="n">${esc(st.label)}.</span> ` : "";
    let rows = "";
    if (st.cue) { rows += `<tr class="cuerow">${both((head || "") + `<div class="cue">Cue: ${st.cue}</div>`)}</tr>`; head = ""; }
    const allCards = (st.cards || []).filter((c) => !c.prayer && c.roles.includes("All"));
    const allEntries = st.entries.filter((e) => !e.prayer && e.roles.includes("All"));
    const roleEntries = st.entries.some((e) => !e.prayer && !e.roles.includes("All"));
    const roleLines = COLS.some((c) => flowLines(st, c.codes).length);
    let allHTML = "";
    if (allCards.length) allHTML = allCards.map((c) => `<p>${c.html}</p>`).join("");
    else if (allEntries.length && (roleEntries || !roleLines)) allHTML = `<p>${shortOf(allEntries[0].html)}</p>`;
    let numUsed = false;
    if (allHTML) {
      rows += `<tr>${both((head || "") + `<div class="cell">${allHTML.replace(/^<p>/, "<p>" + num)}</div>`)}</tr>`;
      head = ""; numUsed = true;
    }
    if (head) rows = `<tr class="mom">${both(head)}</tr>` + rows;
    if (roleLines) {
      const n = numUsed ? "" : num;
      rows += `<tr>${flowCell(st, COLS[0], "l", n)}${flowCell(st, COLS[1], "r", n)}<td class="g"></td>${flowCell(st, COLS[2], "l", n)}${flowCell(st, COLS[3], "r", n)}</tr>`;
    }
    return rows;
  }
  function stepRows(st, head) {
    if (FLOW) return flowRows(st, head);
    const num = st.label ? `<span class="n">${esc(st.label)}.</span>${st.notes.length ? '<span class="dag">†</span>' : ""} ` : (st.notes.length ? '<span class="dag">†</span> ' : "");
    let rows = "";
    const all = general(st.entries).filter(({ x: e }) => e.roles.includes("All"));
    // the cues that go across the page: over an entry for everyone, over another role's entry, or for everyone
    const wp = placeCues(st, general(st.entries), null, (c) => wideCue(st, c));
    let top = (st.prayer ? `<div class="cue steptag">${esc(prayerList(st.prayer))} only</div>` : "") + cuesAt(wp, -1);
    wp.forEach((qs, k) => { if (k >= 0 && !st.entries[k].roles.includes("All")) top += qs.map(cueDiv).join(""); });
    if (st.cue) { rows += `<tr class="cuerow">${both((head || "") + `<div class="cue">Cue: ${st.cue}</div>`)}</tr>`; head = ""; }
    let numUsed = false;
    // the step's number leads the first line of the step, a cue or an entry
    const lead = (h) => (!num ? h : /^<div class="cue/.test(h) ? h.replace(/^<div class="cue([^"]*)">/, (m) => m + num) : h.replace(/^<p>/, "<p>" + num));
    if (all.length) {
      const inner = lead(top + all.map(({ x: e, i: k }) => cuesAt(wp, k) + e.html).join(""));
      rows += `<tr>${both((head || "") + `<div class="cell">${inner}</div>`)}</tr>`;
      head = "";
      numUsed = true;
    } else if (top) {
      rows += `<tr class="cuerow">${both((head || "") + `<div class="cell">${lead(top)}</div>`)}</tr>`;
      head = "";
      numUsed = true;
    }
    if (head) rows = `<tr class="mom">${both(head)}</tr>` + rows;
    const hasCols = st.entries.some((e) => !e.prayer && !e.roles.includes("All")) || general(st.cues).some((c) => !wideCue(st, c.x));
    if (hasCols) {
      const n = numUsed ? "" : num;
      rows += `<tr>${cellHTML(st, COLS[0], "l", n)}${cellHTML(st, COLS[1], "r", n)}<td class="g"></td>${cellHTML(st, COLS[2], "l", n)}${cellHTML(st, COLS[3], "r", n)}</tr>`;
    }
    return rows;
  }
  function sceneKeys(part, mi) {
    const keys = [];
    for (let j = mi; j < part.moments.length; j++) {
      if (j > mi && part.moments[j].scene) break;
      part.moments[j].steps.forEach((s) => keys.push(s.key));
    }
    return keys;
  }
  function diagramRow(part, mi, incense, head) {
    const keys = sceneKeys(part, mi);
    const comp = CD.compile(SC[part.id], { incense });
    const beats = comp.beats.filter((b) => b.keys.some((k) => keys.includes(k)));
    if (!beats.length) return "";
    const t0 = beats[0].t0, t1 = beats[beats.length - 1].t1;
    let moves = 0;
    for (const id in comp.tracks) for (const s of comp.tracks[id]) if (s.t0 >= t0 - 1e-6 && s.t0 < t1 && s.path.length > 1) moves++;
    const moving = beats.filter((b) => Object.values(comp.tracks).some((tr) => tr.some((s) => s.t0 >= b.t0 - 1e-6 && s.t0 < b.t1 && s.path.length > 1)));
    const numbered = (moving.length ? moving : beats).flatMap((b) => b.keys).filter((k) => /^\d/.test(k));
    const span = numbered.length ? (numbered.length > 1 ? `steps ${numbered[0]} to ${numbered[numbered.length - 1]}` : `step ${numbered[0]}`) : "";
    const roles = [...new Set(Object.values(comp.cast).map((c) => c.role))];
    const legend = `<div class="dleg">${roles.map((c) => `<span>${icon(c)}${esc(c === "Tb" ? "Torchbearers" : R[c].name)}</span>`).join("")}</div>`;
    const slot = (mode) => `<div class="dg-slot" data-part="${part.id}" data-keys="${esc(keys.join("|"))}" data-mode="${mode}" data-incense="${incense ? 1 : 0}"></div>`;
    const left = moves
      ? `${slot("paths")}<div class="dcap">How they move${span ? ", " + span : ""}</div>${legend}`
      : `${slot("end")}<div class="dcap">Where everyone stands${span ? ", " + span : ""}</div>${legend}`;
    const right = moves
      ? `${slot("end")}<div class="dcap">Where everyone stands afterward, with the names of places</div>`
      : `<div class="dcap" style="margin-top:1in">No one moves in these steps.</div>`;
    return `<tr class="dgm"><td colspan="2" class="l">${head || ""}${left}</td><td class="g"></td><td colspan="2" class="r">${head || ""}${right}</td></tr>`;
  }
  function spreadHTML(part, sec, incense, extraMark) {
    const head = `<tr class="part-row">${both(`<span class="pt">${esc(sec.num)}. ${esc(sec.title)}</span><span class="pv">${esc(part.id)} ${esc(part.label)}${FLOW ? " · flow sheet" : ""}</span>`)}</tr>
      <tr>${COLS.map((c, i) => `<th class="${i % 2 ? "r" : "l"}">${c.icons.map(icon).join("")}${esc(c.label)}</th>${i === 1 ? '<th class="g"></th>' : ""}`).join("")}</tr>`;
    let body = "";
    part.moments.forEach((m, mi) => {
      const title = (m.letter ? m.letter + ". " : "") + m.printTitle;
      const head = FLOW ? `<div class="mhead"><div class="mt">${esc(title)}</div></div>` : `<div class="mhead"><div class="mt">${esc(title)}</div>${m.cue ? `<div class="mc">Cue: ${m.cue}</div>` : ""}${m.intro ? `<div class="mi">${m.intro.replace(/<\/?p>/g, "")}</div>` : ""}</div>`;
      const dg = m.scene ? diagramRow(part, mi, incense, head) : "";
      const first = m.steps.length ? stepRows(m.steps[0], dg ? "" : head) : "";
      body += `<tbody class="keep">${dg}${first}</tbody>`;
      m.steps.slice(1).forEach((s) => { body += `<tbody class="keep">${stepRows(s)}</tbody>`; });
    });
    return `<section class="spread${FLOW ? " flow" : ""}">${extraMark || ""}${mark("p" + pid(part.id))}<table class="wt"><colgroup><col class="c"><col class="c"><col class="g"><col class="c"><col class="c"></colgroup>
      <thead>${head}</thead>${body}</table></section>`;
  }
  function notesHTML(part) {
    const items = [];
    part.moments.forEach((m) => m.steps.forEach((s) => { if (s.notes.length) items.push(`<dt>${s.label ? "Step " + esc(s.label) : esc(m.printTitle)}</dt>${s.notes.map((n) => `<dd>${n}</dd>`).join("")}`); }));
    return items.length ? `<h3>Notes to ${esc(part.id)} ${esc(part.label)}</h3><dl>${items.join("")}</dl>` : "";
  }

  D.sections.forEach((sec) => {
    if (FLOW) {
      // the section as it stands in the master, then a flow sheet for each of its parts
      const lin = LIN.find((r) => r.title.startsWith(sec.num + ". "));
      if (lin) html += `<section class="newpage reading">${mark("s" + sec.num)}${lin.html}</section>`;
      sec.parts.forEach((p) => { html += spreadHTML(p, sec, p.variant !== "plain", ""); });
      return;
    }
    // a section with an introduction opens on its own page; otherwise the spreads carry the section title
    if (sec.intro) {
      html += `<section class="newpage">${mark("s" + sec.num)}<h1>${esc(sec.num)}. ${esc(sec.title)}</h1><div class="reading">${sec.intro}</div>
        <p>${sec.parts.map((p) => `<b>${esc(p.id)}</b> ${esc(p.label)}`).join(" · ")}</p></section>`;
    }
    sec.parts.forEach((p, i) => {
      html += spreadHTML(p, sec, p.variant !== "plain", !sec.intro && i === 0 ? mark("s" + sec.num) : "");
    });
    // the notes for every part of the section, then its bowing summary, after the last spread
    const notes = sec.parts.map(notesHTML).join("");
    html += `<section class="newpage notes-sec">${mark("m" + sec.num)}${notes}`;
    // the bowing summary, with the text the master sets above its table and its note under the table
    const sn = (x) => (x ? `<div class="sum-note">${x}</div>` : "");
    if (sec.summary) html += `<div class="summary"><h3>${esc(sec.summary.title)}</h3>${sn(sec.summary.intro)}${sec.summary.html}${sn(sec.summary.note)}</div>`;
    if (sec.parts.some((p) => p.variant === "both")) html += `<p class="endnote">The drawings for the parts kept in both scenarios show the thurifer, who serves on incense days only.</p>`;
    html += `</section>`;
  });
  later.forEach((r) => {
    // a section of the liturgy still in reading form says so (none, from v29); the appendices stay in reading form
    const note = r.kind !== "reading" ? "" : FLOW ? "Printed as it stands in the master. A flow sheet in role columns will follow this section once it is divided by role." : "Printed as it stands in the master. In the full build this section moves into the same facing-page columns as Sections 1 to 5.";
    html += readingSection(r, note);
  });
  html += `<div class="closing"><hr class="rule"><p><em>${esc(D.meta.footer)}</em></p></div>`;

  const doc = document.getElementById("doc");
  doc.innerHTML = html;
  // number columns in tables align right (interim build values; the builder's rule for a numeric column)
  const NUMERIC = /^[\s$€£(+\-–−]*[\d.,]+[\s%)]*$/;
  doc.querySelectorAll(".reading table, .summary table, .history table").forEach((t) => {
    const rows = [...t.rows].slice(1);
    const n = t.rows[0] ? t.rows[0].cells.length : 0;
    for (let j = 0; j < n; j++) {
      const vals = rows.map((r) => (r.cells[j] ? r.cells[j].textContent.trim() : "")).filter(Boolean);
      if (vals.length && vals.every((v) => NUMERIC.test(v))) [...t.rows].forEach((r) => { if (r.cells[j]) r.cells[j].style.textAlign = "right"; });
    }
  });
  doc.querySelectorAll(".dg-slot").forEach((slot, i) => {
    CD.staticDrawing(slot, D, SC, slot.dataset.part, slot.dataset.keys.split("|"), {
      mode: slot.dataset.mode, incense: slot.dataset.incense === "1", labels: slot.dataset.mode === "end", uid: "d" + i, aspect: 6.5 / 3.7, maxH: 470,
    });
  });
  document.body.dataset.ready = "1";
})();
