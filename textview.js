/* Customary app: the Text view of the Eucharistic Prayer (December 16, 2026; held item 30).
   From the Sursum Corda through the fraction anthem the reader may see, in place of the bare role cues, the chosen
   prayer's words with each minister's act standing in red above the word where it is done. The data is data.js's
   textView, built from content/prayer-acts.json. These are plain functions that build HTML from the data and the
   reader's choices; they touch no page, so that they can be tried outside a browser. */
(function () {
  "use strict";
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* The roles of an act that the reader sees: those the page shows (lane: a list of codes, or null for every role),
     and the thurifer only on a day with incense, since the thurifer serves only then. */
  const shownRoles = (a, o) => a.roles.filter((r) => (!o.lane || o.lane.includes(r)) && (o.incense || r !== "T"));

  /* The acts done at a word: each a line in red and in italic, led by its roles' mark (C, D, S, T, Cr, Tb), which a
     screen reader hears as the roles' names. Set before the word, they stand above it; set after it ("after the words
     of institution"), they stand below it, before the text goes on. An act whose data names the steps it comes from
     ("k": ["4.A/bread"]) carries them, so that a link to one of those steps can land on it (v35, finding R2-F2). */
  function actsHTML(ids, pd, o, after) {
    const list = ids.map((i) => pd.acts[i]).map((a) => ({ a, rs: shownRoles(a, o) })).filter((x) => x.rs.length);
    if (!list.length) return "";
    return `<span class="acts${after ? " after" : ""}">` + list.map(({ a, rs }) =>
      `<span class="act"${a.k && a.k.length ? ` data-k="${esc(a.k.join(" "))}"` : ""}><span class="ar" aria-hidden="true">${esc(rs.join(", "))}</span><span class="sr">${esc(rs.map((r) => o.names[r] || r).join(", "))}: </span>${a.html}</span>`).join("") + "</span>";
  }

  /* A line's runs of text and its anchored words. The speaker's label (lead), when the line has one, stands just before
     the words, below any acts done at the line's first word. */
  function segsHTML(segs, pd, o, lead) {
    return segs.map((g, k) => {
      const who = k === 0 ? lead || "" : "";
      if (typeof g === "string") return who + g;
      const b = actsHTML(g.b, pd, o, false), a = actsHTML(g.a, pd, o, true);
      if (!b && !a) return who + (g.l || "") + g.w + (g.t || "");
      return b + who + (g.l || "") + `<span class="aw">${g.w}</span>${g.t || ""}` + a;
    }).join("");
  }

  /* The blocks of a prayer's text in one part (4.A, 5.I, 5.II): the celebrant's words, the people's and those all say
     (in bold), the Prayer Book's rubrics, its headings, and the place of the Proper Preface, a marked line. A block of
     several lines keeps the page's lines and their indents. */
  function blocksHTML(pd, part, o) {
    return (pd.parts[part] || []).map((b) => {
      const who = b.who ? `<span class="spk">${esc(b.who)}</span>` : "";
      const h = o.h || 4;                               // one level below the section's heading (v35, finding R5-12)
      if (b.k === "heading") return `<h${h} class="tx tx-h">${b.lines.map((l) => segsHTML(l.s, pd, o)).join(" ")}</h${h}>`;
      const mark = b.k === "preface" ? '<span class="pp">Proper Preface</span>' : "";
      if (!b.v) return `<p class="tx k-${b.k}">${segsHTML(b.lines[0].s, pd, o, who + mark)}</p>`;
      return `<div class="tx k-${b.k} verse">${b.lines.map((l, i) => `<span class="ln i${l.i}">${segsHTML(l.s, pd, o, i === 0 ? who : "")}</span>`).join("")}</div>`;
    }).join("");
  }

  /* How many of a part's acts the reader sees */
  function countActs(pd, part, o) {
    let n = 0;
    for (const b of pd.parts[part] || []) for (const l of b.lines) for (const g of l.s) {
      if (typeof g === "string") continue;
      n += g.b.concat(g.a).filter((i) => shownRoles(pd.acts[i], o).length).length;
    }
    return n;
  }

  window.CustomaryText = { blocksHTML, countActs, shownRoles };
})();
