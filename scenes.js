/* Choreography for the diagrams, part by part (Sections 1 to 5): where everyone starts, and the moves and marks that
   go with each step of the walk-through. Sections 3 to 5 were written by S3, S4, and S5 and joined in build B1. Coordinates are the plan's own units (864 x 1200, from
   Trinity Nave.ai, artboard 28); east is up the page, the Gospel (north) side is on the left.
   A beat names the step it shows, or the steps when they happen together (step: ["13", "13a"]).
   Moves run at once unless "after" chains them; "t0" delays a move,
   "face" sets the final facing (E, W, N, S), "faceTo" turns someone toward another person. */
(function () {
  "use strict";

  // ---- places
  const P = {
    // the altar and its platform
    eastC: [438, 236], eastN: [418, 236], eastS: [458, 236],
    sedC: [438, 212], sedD: [411, 212], sedS: [466, 212],
    footW: [438, 287], swCorner: [484, 285],
    bookTable: [490, 214],
    // the chancel floor below the steps
    pavC: [438, 322], pavN: [412, 322], pavS: [466, 322],
    // seats, stands, and doors in the sanctuary
    ferCr: [600, 258], ferT: [600, 272],
    torchSeat1: [279, 251], torchSeat2: [279, 265],
    torchStand1: [300, 207], torchStand2: [312, 207],
    crossStand: [563, 205],
    credence: [580, 226],
    sacristyIn: [598, 203], sacristyOut: [618, 203], sacDoor: [582, 214],
    lectern1: [528, 326], lectern2: [528, 341],
    pulpit: [305, 318],
    // the nave
    gospelPew: (n) => [392 - 12 * n, 443],
    epistlePew: (n) => [488 + 12 * n, 443],
    naveStand1: [384, 431], naveStand2: [374, 431],
    // the Gospel station (ruling 491, December 19, 2026), set by the cut-out pew on the Gospel side, the space for wheelchairs
    // (the sixth row on the plan, y 570-585): the torchbearers stop just before it, S goes beyond it, D stops short of it
    stationD: [439, 548], stationTb1: [425, 563], stationTb2: [453, 563], stationS: [439, 593],
  };

  // ---- walking routes
  // up the south side from the chancel floor to the -Fer Seats (passing west of the prayer desks)
  const southUp = [[500, 318], [521, 298], [521, 262], [535, 234], [582, 232]];
  // up the north side from the chancel floor to the torch stands
  const northUp = [[404, 330], [360, 300], [356, 228]];
  // round the south side of the altar onto its east side
  const southToEast = [[500, 318], [521, 298], [521, 262], [517, 240], [497, 236]];

  // ---- camera views [x, y, width, height]
  const V = {
    narthex: [250, 700, 380, 430],
    chancel: [250, 170, 380, 232],
    chancelPews: [245, 170, 390, 300],
    sanctuary: [340, 176, 290, 160],
    sanctuaryLectern: [340, 176, 290, 172],   // the same, let down to show the place beside the lectern whole
    station: [240, 200, 400, 420],      // let down for the station by the cut-out pew (ruling 491)
  };

  /* ============================================================ places, routes, and views for Sections 3 to 5
     Joined in build B1 (December 15, 2026) from the fragments of the writers S5 and S3 (02 Audits and Records/
     2026-12-15_Walkthrough-Sections-3-to-5-Working-Files), Section 5's first because Section 3's routes use its way
     round the north side. Where the two named one place twice, one name and one coordinate are kept (noted at each). */
  // ---- Section 5 (writer S5): places
  Object.assign(P, {
    // the acolytes at their prayer desks: kneeling there through the Lord's Prayer and the breaking, standing there
    // from the fraction anthem (step 8a). The -Fer prayer desks run x 553-569, y 237-280; the seats x 593-609
    // (S3 named the crucifer's place here deskCr, at [574, 258]: one place, kept as ferDeskCr; build B1, December 15, 2026)
    ferDeskCr: [578, 258], ferDeskT: [578, 272],
    // the choir director, in line next to the crucifer, at the east prayer desk (5.III, step 15, item 4)
    ferDeskCD: [578, 244],
    // where C stands to commune T, the crucifer, and the choir director: north of the -Fer prayer desks, facing south
    ferRowT: [545, 272], ferRowCr: [545, 258], ferRowCD: [545, 244],
    // the credence table area, where the crucifer waits after the chancel communion (5.III, step 15) and returns (step 22):
    // northwest of the credence table (x 590-609, y 216-236), clear of S and T at the table itself
    crCred: [548, 226],
    // the torchbearers at their prayer desks in the Torch Seats stall (seats x 268-285, desks x 300-315, y 237-280)
    torchDesk1: [292, 251], torchDesk2: [292, 265],
    // the torchbearers stepped out from their stall in front of their kneelers to receive (5.III, step 15a)
    tbOut1: [322, 252], tbOut2: [322, 264],
    // C before the torchbearers, and D waiting with the Cup in front of the Torch Seats (steps 15 and 15a)
    tbCommC: [340, 249], tbCommD: [346, 272],
    // before the alms table (on the footpace north of the Sedilia Platform, x 385-393, y 188-205), facing east
    almsTable: [389, 214],
    // the two Choir Gates, the openings in the choir rail (y 176-181): Gospel side x 319-377, Epistle side x 500-557
    gateN: [348, 182], gateS: [528, 192],
    // before the aumbry, set in the north wall of the choir east of the choir rail (x 280-285, y 161-174), facing north
    aumbry: [291, 168],
    // the choir director's place in the choir, by the organ console (the master names no place: see the walk-through notes)
    choirDir: [478, 150],
    // the LEM in the congregation (the LEM sits where the LEM chooses; drawn at the end of the second Epistle-side pew)
    lemPew: [604, 467],
    // the LEM at the south end of the Subdeacon's Step, on the Epistle side (the step runs x 352-536, y 302-312)
    lemStep: [530, 316],
    // on the footpace at the south end of the altar (the altar spans x 403-473, y 251-276), where the station cruet waits
    altarSouth: [486, 264],
    // on the pavement in front of the two pavement lights (the lights stand on the Subdeacon's Step at [384, 307] and [492, 307])
    plN: [384, 320], plS: [492, 320],
    // inside the altar rail, where the ministers stand to give communion (the rail at y 368-373: its north length x 280-414, its south length x 463-598)
    railLectern: [590, 356], railCenterS: [468, 356], railCenterN: [408, 356], railPulpit: [288, 356],
    // beside the Single Cup Station, the small table at [371, 996] in front of the sideboard, between West Doors 1 and 2
    cupStation: [388, 994],     // (S5 named it station; renamed in build B1 to keep it apart from V.station, the Gospel station's view)
    // the retiring procession forming up outside the altar rail, on the floor of the nave (5.VII, step 35; 5.VIII, step 37)
    // The crucifer's own place in it is P.railOutC (below, with Section 3's places): the center immediately outside the
    // altar rail, which Section 3, step 1, names as the crucifer's place here (S5 named it outCr; build B1)
    outT: [438, 416], outTb1: [424, 386], outTb2: [452, 386],
    // D and C stopped at the last pew (the last row of pews, y 695-709), in the center aisle
    lastPewD: [439, 716], lastPewC: [439, 700],
    // the narthex, through West Door 2 (the doors at x 398-481, y 1025-1030), and the Columbarium in its southeast corner
    nxS: [440, 1050], nxCr: [440, 1066], nxTb1: [426, 1062], nxTb2: [454, 1062], nxT: [440, 1082], columbarium: [606, 1062],
  });

  // ---- Section 5: routes
  // D's route at the fraction, and the crucifer's at the ablutions: from before the alms table northeast through the
  // Gospel-side Choir Gate to the aumbry (5.II, step 9; 5.IV, step 22)
  const toAumbry = [P.almsTable, [372, 204], [356, 191], P.gateN, [334, 173], P.aumbry];
  // the crucifer's way back from the aumbry to the credence (5.IV, step 22; ruling 420): inside the choir rail, round
  // behind (east of) the organ console, which the plan draws behind the retable at x 416 to 461, y 140 to 170 (unlabeled),
  // passing between it and the nearest choir seat (x 405 to 418, y 114 to 128), and out by the Epistle-side Choir Gate
  // (the opening at x 500 to 557) to the credence, not across the sanctuary behind the altar. The plan draws choir seats
  // on the north side only, so the master's "across behind the choir" is drawn as this way inside the choir rail (v33)
  const aumbryToCred = [P.aumbry, [320, 166], [378, 162], [402, 152], [410, 134], [440, 132], [466, 134], [490, 152], [514, 170],
    [522, 180], P.gateS, [540, 212], P.crCred];
  // round the north side of the altar from its east side to the pavement (5.VII, step 36). The one way round the north
  // side between the east side of the altar and the pavement: Section 3 takes it up (R3.northUp) and 2.C down, step 4
  // (S3's own R3.northDown, wider, at x 355, gave way to it in build B1)
  const northToPav = [[398, 236], [389, 250], [389, 272], [400, 294], [420, 316]];
  // from the east side of the altar down the south side to the Subdeacon's Step (southToEast taken in reverse). Named
  // southDown by S5; renamed in build B1, since Section 3's R3.southDown is another way down the south side
  const southToStep = [[497, 236], [517, 240], [521, 262], [521, 290]];
  // the way past the lectern, from the pavement out to the nave on the Epistle side (as S and D take it in Section 2)
  const pastLectern = [[540, 348], [602, 360], [606, 392], [612, 436]];
  // from the nave's Epistle side down the south aisle (between the Epistle pews and the far Epistle pews, x 620-660) and
  // across the rear of the nave to the Single Cup Station (the master names no route past the lectern: see the notes)
  const southAisleToStation = [[612, 436], [640, 452], [640, 690], [640, 940], [600, 968], [420, 988], P.cupStation];

  // ---- Section 5: views
  Object.assign(V, {
    fraction5: [245, 130, 390, 350],    // the aumbry and the choir rail down to the front pews
    choir5: [250, 120, 380, 292],       // the choir and its gates down to the altar rail
    rear5: [230, 640, 500, 470],        // the rear of the nave, the Single Cup Station, and the narthex
  });

  // ---- Section 3 (writer S3)
  Object.assign(P, {
    // C's place at the portable announcement stand, at the head of the center aisle: behind the stand (drawn at
    // x 388 to 401, y 425 to 428; its label at x 388, y 415), facing west
    annStand: [394, 418],
    // the center immediately outside the altar rail (the rail runs at y 367 to 372, its opening between x 414 and
    // 463): C for a birthday or anniversary prayer, where the crucifer stands before the retiring procession (5, step 35).
    // One place for both: S3 had it at [438, 382] and S5 (as outCr) at [438, 396]; kept at S5's, so that the torchbearers
    // flanking the crucifer there stand outside the rail too (build B1)
    railOutC: [438, 396],
    // S at the altar rail, inside its opening, receiving the gifts
    railInC: [439, 362],
    // the oblation bearers just outside the altar rail, on the nave side: the usher with the alms basins, the usher
    // with the ciborium, the LEM with the cruets
    railU1: [424, 386], railU2: [439, 386], railLEM: [454, 386],
    // the oblation bearers at the side altar, where the bread and the wine wait, facing it (north). The side altar
    // stands against the north wall of the nave at x 261 to 282, y 756 to 825 (its label at x 296, y 815)
    sideU1: [294, 776], sideU2: [294, 792], sideLEM: [294, 808],
    // at the credence, a little west of P.credence (the table is at x 590 to 609, y 217 to 236), clear of T, who
    // stands by the upper sacristy door (P.sacDoor) from step 3 to step 15: the crucifer, or S, at the credence
    credW: [578, 232],
    // D at the credence for the washing of the hands, north of the crucifer
    credD: [562, 232],
    // a step or two east of the altar's east side. C and S stand all the way on the step of the Sedilia Platform (its west
    // edge at y 221), in front of their seats, so that there is room for T; D need not go onto the step, being level with T
    // for the imposition (ruling 528). The entrance (1.A, steps 9 and 12) and the offertory (3.A, steps 15 and 20) use them
    clearC: [438, 214], clearN: [418, 224], clearS: [460, 214],
    // T before C for the imposition, more or less where C stands when C is at the altar; D level with T, at C's right
    imposeT: [440, 238], imposeD: [421, 236],
    // the lavabo at the southeast corner of the altar (the altar spans x 404 to 473, y 251 to 276): C facing south,
    // and the crucifer (or S, third reduction) facing north
    lavC: [474, 242], lavCr: [488, 242],
    // the crucifer kneeling at the prayer desk: P.ferDeskCr, with Section 5's places (S3's deskCr, at [574, 258], is the same
    // place; build B1)
  });
  const R3 = {
    // from the east side of the altar round its south side down to the chancel floor (S's way at 2.A, step 12)
    southDown: [[489, 244], [489, 268], [484, 296], [460, 316]],
    // from the east side of the altar to the credence, passing east of the place at C's left
    eastToCred: [[500, 236], [540, 230]],
  };
  R3.northUp = northToPav.slice().reverse();            // up the north side onto the east side: Section 5's way down, reversed (build B1)
  R3.credToEast = R3.eastToCred.slice().reverse();
  Object.assign(V, {
    sideAltar: [230, 600, 420, 320],                    // the west end of the nave, the side altar and the center aisle
  });

  const join = (...xs) => xs.reduce((a, b) => a.concat(b), []);
  const mv = (who, path, o) => Object.assign({ who, path }, o || {});
  const turn = (who, face, o) => Object.assign({ who, face }, o || {});
  const toward = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);     // the facing of someone at a who looks toward b
  // no pace backward (ruling 122): turn to face the way, walk, and turn again to the facing wanted
  const turnWalkTurn = (who, from, to, face, o) => [
    turn(who, toward(from, to), Object.assign({ dur: 0.4 }, o || {})),
    mv(who, [from, to], { after: true, dur: 0.6 }),
    turn(who, face, { after: true, dur: 0.4 }),
  ];
  const mk = (who, text, o) => Object.assign({ who, text }, o || {});

  /* ------------------------------------------------------------ Section 1: the entrance */
  function entrance(withT) {
    const S = {};       // step keys differ between 1.A and 1.B
    const k = withT
      ? { proc: "1", tArrive: "2", vee: "3", seats: "4", pav: "5", kiss: "6", round: "7", mirror: "8", intone: "17", gloria: "19", sedilia: "22", tOut: "24" }
      : { proc: "1", vee: "2", seats: "3", pav: "4", kiss: "5", round: "6", mirror: "7", intone: "11", gloria: "13", sedilia: "16" };
    const head = withT ? 1040 : 1020;
    const cast = {
      Cr: { role: "Cr", at: [440, head + (withT ? 20 : 0)], face: "E" },
      Tb1: { role: "Tb", at: [428, head + (withT ? 24 : 4)], face: "E" },
      Tb2: { role: "Tb", at: [452, head + (withT ? 24 : 4)], face: "E" },
      S: { role: "S", at: [440, head + (withT ? 40 : 22)], face: "E" },
      D: { role: "D", at: [440, head + (withT ? 54 : 38)], face: "E" },
      C: { role: "C", at: [440, head + (withT ? 68 : 54)], face: "E" },
    };
    if (withT) cast.T = { role: "T", at: [440, head], face: "E" };
    const beats = [];
    // 1 (incense days): incense imposed in the narthex, immediately before the procession departs
    if (withT) beats.push({
      step: k.proc, view: V.narthex,
      moves: [mv("D", [cast.D.at, [454, 1100], [454, 1108]], { dur: 0.8, faceTo: "C" }),
              mv("T", [cast.T.at, [458, 1060], [458, 1090], [440, 1094]], { t0: 0.4, faceTo: "C" }),
              mv("T", [[440, 1094], [458, 1090], [458, 1060], cast.T.at], { t0: 4.4, face: "E" }),
              mv("D", [[454, 1108], [454, 1100], cast.D.at], { t0: 5.4, dur: 0.8, face: "E" })],
      marks: [mk("T", "boat to D; opens the censer", { t0: 1.4 }), mk("D", "presents the incense", { t0: 2.0 }),
              mk("C", "blesses the incense", { t0: 2.6 }), mk("T", "closes the censer; to the head of the procession", { t0: 3.4, dur: 1.4 })],
    });
    // 1: the procession comes up the center aisle
    beats.push({
      step: k.proc, viewFrom: V.narthex, view: V.chancelPews, pan: true,
      moves: [
        withT && mv("T", [cast.T.at, [440, 1028], [439, 380], P.pavC], { dur: 7, face: "E" }),
        mv("Cr", [cast.Cr.at, [440, 1028], [439, 380], [438, 350]], { dur: 7, face: "E" }),
        mv("Tb1", [cast.Tb1.at, [428, 1028], [427, 380], [424, 360]], { dur: 7, face: "E" }),
        mv("Tb2", [cast.Tb2.at, [452, 1028], [451, 380], [452, 360]], { dur: 7, face: "E" }),
        mv("S", [cast.S.at, [440, 1028], [439, 398]], { dur: 7, face: "E" }),
        mv("D", [cast.D.at, [440, 1028], [439, 422]], { dur: 7, face: "E" }),
        mv("C", [cast.C.at, [440, 1028], [439, 446]], { dur: 7, face: "E" }),
      ].filter(Boolean),
    });
    // T: profound bow at the pavement center, then to stand by the upper sacristy door (never seated with the thurible)
    if (withT) beats.push({
      step: k.tArrive, view: V.chancelPews,
      marks: [mk("T", "profound bow at the pavement center"), mk("T", "stands by the upper sacristy door", { t0: 4.2, dur: 1.4 })],
      moves: [mv("T", join([P.pavC, [470, 318]], southUp, [P.sacDoor]), { t0: 1.1, face: "N" })],
    });
    // the flying V flattens into a line of three at the pavement center
    beats.push({
      step: k.vee, view: V.chancelPews,
      moves: [mv("Cr", [[438, 350], [438, 324]], { dur: 1, face: "E" }),
              mv("Tb1", [[424, 360], [420, 324]], { dur: 1, face: "E" }),
              mv("Tb2", [[452, 360], [456, 324]], { dur: 1, face: "E" })],
      marks: [mk(["Cr", "Tb1", "Tb2"], withT ? "T has bowed at the pavement center and moved on: the flying V comes up, then a line of three"
                                            : "flying V, then a line of three", { t0: 0.2, dur: 1.2 })],
    });
    // (ruling 405: with incense the crucifer brings the flying V up once T has bowed at the pavement center and moved on;
    // the V comes up in the beat after T's, step 2)
    // virtual bow; cross to its stand and the crucifer to the -Fer Seats; torches to the chancel stands and the Torch Seats.
    // No pace backward (ruling 122). The crucifer turns first (ruling 161): well round to the right (135 degrees, from
    // east to southwest), steps forward to pass round behind the Epistle-side torchbearer, and turns the other way again
    // toward the Processional Cross Stand: a V (ruling 181). The torches wait until the crucifer has left their line
    // (2.4 s: the crucifer's figure is clear of the row), then turn left and move off north together along the line
    const crV = [456, 342];
    beats.push({
      step: k.seats, view: V.chancelPews,
      marks: [mk(["Cr", "Tb1", "Tb2"], "virtual bow"),
              mk("Cr", "turns well round to the right; steps forward round the torchbearer; turns again toward the cross stand", { t0: 1.5, dur: 1.8 }),
              mk(["Tb1", "Tb2"], "move off as soon as the crucifer has left their line", { t0: 2.4, dur: 1.4 }),
              mk("Cr", "cross in its stand by the Sacristy Door", { t0: 5.0, dur: 1.2 }), mk(["Tb1", "Tb2"], "torches in their stands, northeast corner", { t0: 5.2, dur: 1.2 })],
      moves: [
        turn("Cr", Math.PI / 4, { t0: 1.4, dur: 0.5 }),
        mv("Cr", [[438, 324], crV], { after: true, dur: 0.6 }),
        turn("Cr", toward(crV, southUp[0]), { after: true }),
        mv("Cr", join([crV], southUp.slice(0, 4), [P.crossStand]), { after: true }),
        mv("Cr", [P.crossStand, [582, 232], [582, 258], P.ferCr], { after: true, wait: 0.5, face: "N" }),
        turn("Tb1", toward([420, 324], northUp[0]), { t0: 2.4 }),
        mv("Tb1", join([[420, 324]], northUp, [P.torchStand1]), { after: true }),
        mv("Tb1", [P.torchStand1, [292, 232], [292, 251], P.torchSeat1], { after: true, wait: 0.5, face: "S" }),
        turn("Tb2", toward([456, 324], [438, 326]), { t0: 2.4 }),
        mv("Tb2", join([[456, 324], [438, 326], [414, 334], [370, 300], [366, 228]], [P.torchStand2]), { after: true }),
        mv("Tb2", [P.torchStand2, [296, 240], [292, 265], P.torchSeat2], { after: true, wait: 0.5, face: "S" }),
      ],
    });
    // S, C, D line up on the west pavement and bow
    beats.push({
      step: k.pav, view: V.chancelPews,
      moves: [mv("S", [[439, 398], [439, 374], [414, 334], P.pavN], { face: "E" }),
              mv("D", [[439, 422], [439, 374], [464, 334], P.pavS], { t0: 0.2, face: "E" }),
              mv("C", [[439, 446], [439, 374], P.pavC], { t0: 0.4, face: "E" })],
      marks: [mk(["S", "C", "D"], "profound bow together", { t0: 2.4 })],
    });
    // optional: C goes up to the footpace, kisses the altar in the midst facing east, and comes back down
    beats.push({
      step: k.kiss, view: V.chancel,
      moves: [mv("C", [P.pavC, [438, 304], P.footW], { dur: 1.2, face: "E" }),
              mv("C", [P.footW, [438, 304], P.pavC], { after: true, wait: 1.4, dur: 1.2, face: "E" })],
      marks: [mk("C", "optional: kisses the altar in the midst", { t0: 1.2, dur: 1.4 })],
    });
    // round the south side onto the east side: D leads, so the line arrives D-C-S. The kiss is drawn, so D does not
    // turn to lead until C is fully back at the pavement center and about a second has passed (ruling 162)
    beats.push({
      step: k.round, view: V.chancel,
      moves: [turn("D", toward(P.pavS, southToEast[0]), { t0: 1.0 }),
              mv("D", join([P.pavS], southToEast, [P.eastN]), { after: true, face: "W" }),
              mv("C", join([P.pavC, [470, 320]], southToEast, [P.eastC]), { t0: 1.85, face: "W" }),
              withT ? mv("S", join([P.pavN, [444, 322]], southToEast, [P.eastS]), { t0: 2.35, face: "W" })
                    : mv("S", join([P.pavN, [444, 322]], southToEast.slice(0, 4), [[502, 226], P.bookTable, [476, 228], P.eastS]), { t0: 2.35, dur: 4.2, face: "W" })],
      marks: [mk("D", "when C kisses the altar, does not turn to lead until C is fully back at the pavement center and about a second has passed", { dur: 1.4 })]
        .concat(withT ? [] : [mk("S", "takes up the altar book/binder on the way; sets it before C's place and opens it", { t0: 3.95, dur: 2 })]),
    });
    beats.push({ step: k.mirror, view: V.chancel, marks: [mk(["D", "C", "S"], "D–C–S, facing west")] });
    if (withT) {
      // 9 (rulings 78, 122, and 528): C, D, and S turn, take a step or two east, C and S all the way onto the sedilia step, and
      // turn again to face west; T comes before C; D steps forward for the imposition, then turns, walks east to the place at
      // C's right, and turns west
      beats.push({
        step: "9", view: V.sanctuary,
        moves: [
          ...turnWalkTurn("C", P.eastC, P.clearC, "W"),
          ...turnWalkTurn("D", P.eastN, P.clearN, "W"),
          ...turnWalkTurn("S", P.eastS, P.clearS, "W"),
          mv("T", [P.sacDoor, [540, 228], [500, 238], P.imposeT], { t0: 0.4, faceTo: "C" }),
          mv("D", [P.clearN, P.imposeD], { t0: 2.2, dur: 0.5, faceTo: "T" }),
          ...turnWalkTurn("D", P.imposeD, P.clearN, "W", { t0: 6.4 }),
          mv("T", [P.imposeT, [478, 234], P.bookTable], { t0: 6.4, face: "W" }),
        ],
        marks: [mk(["C", "S"], "turn, take a step or two east, all the way onto the sedilia step, and turn again to face west", { dur: 1.6 }),
                mk("D", "the same, at C's right; need not go onto the step", { dur: 1.6 }),
                mk("T", "comes over from the upper sacristy door, passing in front of S, to stand before C", { t0: 0.6, dur: 1.6 }),
                mk("T", "boat to D; opens the censer", { t0: 2.8 }), mk("D", "presents the incense", { t0: 3.4 }),
                mk("C", "blesses the incense", { t0: 4.0 }), mk("T", "thurible to D", { t0: 4.8 }), mk("D", "thurible to C", { t0: 5.4 }),
                mk("D", "turns, walks east to the place at C's right, and turns again to face west", { t0: 6.4, dur: 1.4 }),
                mk("T", "waits in front of the Gospel/Altar Book Table", { t0: 7.0, dur: 1.0 })],
      });
      // 10: C steps forward to the east center and makes the counterclockwise circuit; D and S stay before the sedilia
      beats.push({
        step: "10", view: V.sanctuary,
        moves: [
          mv("C", [P.clearC, P.eastC, [391, 236], [391, 284], [486, 284], [486, 236], P.eastC], { t0: 0.3, dur: 5.4, face: "W" }),
        ],
        marks: [mk("C", "censes the altar on a full counterclockwise circuit", { t0: 0.6, dur: 5 }),
                mk(["D", "S"], "stay before the sedilia, facing west", { t0: 0.6, dur: 2 })],
      });
      // 11: D steps forward level with C, at C's right; the two turn to face each other; the thurible to D
      beats.push({
        step: "11", view: V.sanctuary,
        moves: [mv("D", [P.clearN, P.eastN], { dur: 0.6, faceTo: "C" }), mv("C", [P.eastC], { t0: 0.7, faceTo: "D" })],
        marks: [mk("C", "thurible to D", { t0: 1.1 }), mk("D", "receives the thurible", { t0: 1.4 })],
      });
      // 12: D, facing C, censes C; C turns, takes a step or two east, all the way onto the sedilia step, and turns again to face
      // west (rulings 122 and 528); T comes to where C stood and takes the thurible; D turns west. As soon as T leaves the place
      // in front of the Gospel/Altar Book Table, S goes there and takes up the altar book/binder (step 13a)
      beats.push({
        step: "12", view: V.sanctuary,
        moves: [...turnWalkTurn("C", P.eastC, P.clearC, "W", { t0: 3.9 }),
                mv("T", [P.bookTable, [478, 234], P.eastC], { t0: 4.7, faceTo: "D" }),
                mv("S", [P.clearS, P.bookTable], { t0: 5.6, dur: 0.6, face: "W" }),
                turn("D", "W", { t0: 6.6 })],
        marks: [mk("D", "profound bow", { t0: 0.2, dur: 1 }), mk("D", "censes C: three casts", { t0: 1.2, dur: 1.4 }),
                mk("C", "inclines the head; no bow", { t0: 1.2, dur: 1.4 }),
                mk("C", "turns, takes a step or two east, all the way onto the sedilia step, and turns again to face west", { t0: 3.9, dur: 1.4 }),
                mk("S", "as soon as T leaves the place in front of the table: goes there and takes up the altar book/binder", { t0: 5.6, dur: 1.4 }),
                mk("D", "thurible to T", { t0: 5.6, dur: 1 })],
      });
      // 13 and 13a happen together, so they share one beat. 13: T leaves for the upper sacristy, bowing toward the altar
      // from the Sacristy Door and not at the center. 13a: C steps forward to the east center while T leaves and bows; as soon as
      // T has passed S at the table on the way out, S brings the altar book/binder to the altar
      beats.push({
        step: ["13", "13a"], view: V.sanctuary,
        moves: [mv("T", [P.eastC, [500, 232], [560, 222], P.sacDoor], { dur: 1.8, faceTo: "D" }),
                mv("T", [P.sacDoor, P.sacristyIn, P.sacristyOut], { t0: 3.4, hide: true }),
                mv("T", [P.sacristyOut, P.sacristyIn, [582, 214], [582, 272], P.ferT], { t0: 5.8, show: true, face: "N" }),
                mv("S", [P.bookTable, [476, 228], P.eastS], { t0: 1.5, face: "W" }),
                mv("C", [P.clearC, P.eastC], { t0: 1.0, dur: 0.7, face: "W" })],
        marks: [mk("T", "no bow at the center"), mk("T", "profound bow toward the altar, from the Sacristy Door", { t0: 2.0, dur: 1.2 }),
                mk("T", "thurible on its stand in the upper sacristy", { t0: 3.6, dur: 2 }),
                mk("C", "while T goes out: forward to the east center", { t0: 1.0, dur: 1.2 }),
                mk("S", "as soon as T has passed: the altar book/binder to the altar before C; opens it", { t0: 1.5, dur: 1.8 }),
                mk(["D", "C", "S"], "D–C–S, facing west", { t0: 4.2 })],
      });
    }
    beats.push({
      step: k.intone, view: V.chancel,
      marks: [mk("C", "orans through “Glory to God in the highest”; joins the hands at its end, making no bow", { dur: 2.4 })],
    });
    beats.push({
      step: k.gloria, view: V.chancel,
      marks: [mk(Object.keys(cast), "simple bow and the sign of the cross", { dur: 1.8 })],
    });
    // to the sedilia (rulings 164 and 122): C and D turn and go as S takes up the altar book/binder, and do not wait for S;
    // S lays the book on the Gospel/Altar Book Table and goes by that slightly longer way to the sedilia, where C and D
    // are now sitting. Each turns, walks, and turns again
    beats.push({
      step: k.sedilia, view: V.chancel,
      moves: [...turnWalkTurn("C", P.eastC, P.sedC, "W", { t0: 0.4 }),
              ...turnWalkTurn("D", P.eastN, P.sedD, "W", { t0: 0.4 }),
              turn("S", toward(P.eastS, [476, 228]), { t0: 0.4, dur: 0.4 }),
              mv("S", [P.eastS, [476, 228], P.bookTable], { after: true, dur: 0.8 }),
              turn("S", toward(P.bookTable, P.sedS), { after: true, wait: 0.6, dur: 0.4 }),
              mv("S", [P.bookTable, P.sedS], { after: true, dur: 0.6 }),
              turn("S", "W", { after: true, dur: 0.4 })],
      marks: [mk("S", "takes up the altar book/binder", { dur: 1 }),
              mk(["C", "D"], "turn and go to the sedilia as S takes up the altar book/binder; they do not wait for S", { t0: 0.4, dur: 1.4 }),
              mk("S", "lays the book on the Gospel/Altar Book Table and goes by the slightly longer way to the sedilia, where C and D are now sitting", { t0: 1.6, dur: 2 }),
              mk(["D", "C", "S"], "sit for the readings", { t0: 3.6 })],
    });
    if (withT) beats.push({
      step: k.tOut, view: V.chancel,
      moves: [mv("T", [P.ferT, [582, 272], [582, 214], P.sacristyIn, P.sacristyOut], { hide: true })],
      marks: [mk("T", "no later than the start of the Epistle: to the upper sacristy to tend the charcoal", { dur: 2.4 })],
    });
    return { cast, view: V.narthex, beats };
  }

  /* ------------------------------------------------------------ Section 2: the Gospel */
  function gospel(withT) {
    const k = withT
      ? { nod: "1", torches: "2", tCred: "3", rise: "5", tbOut: "6", tBow: "7", crLect: "7a", dFoot: "8", impose: "9",
          cense: "10", tBack: "11", sPav: "12", book: "13", cCorner: "14", proc: "16", station: "17", bookToS: "18",
          announce: "20", glory: "21", proclaim: "22", cOut: "24", sBack: "25", tbBack: "27" }
      : { nod: "1", backup: "3", rise: "5", tbOut: "6", sPav: "7", crLect: "8", book: "9", cCorner: "10", proc: "12",
          station: "13", bookToS: "14", announce: "16", glory: "17", proclaim: "18", cOut: "20", sBack: "21", torches: "2", tbBack: "23" };
    const cast = {
      C: { role: "C", at: P.sedC, face: "W" }, D: { role: "D", at: P.sedD, face: "W" }, S: { role: "S", at: P.sedS, face: "W" },
      Cr: { role: "Cr", at: P.ferCr, face: "N" },
      Tb1: { role: "Tb", at: P.torchSeat1, face: "S" }, Tb2: { role: "Tb", at: P.torchSeat2, face: "S" },
    };
    if (withT) cast.T = { role: "T", at: P.sacristyOut, face: "W", hidden: true };
    const beats = [];
    beats.push({ step: "Start", view: V.chancel });
    beats.push({ step: k.nod, view: V.chancel, marks: [mk("D", withT ? "gives no cue: the torchbearers move of themselves; a small nod only if they forget" : "gives no cue: the torchbearers move of themselves")] });
    beats.push({
      step: k.torches, view: V.chancel,
      moves: [mv("Tb1", [P.torchSeat1, [292, 240], P.torchStand1], { face: "E" }),
              mv("Tb2", [P.torchSeat2, [292, 252], [296, 232], P.torchStand2], { face: "E" })],
      marks: [mk(["Tb1", "Tb2"], "at “Thanks be to God,” of themselves: to the stands, and take up the torches in the silence", { t0: 0.4, dur: 2.0 })],
    });
    if (withT) beats.push({
      step: k.tCred, view: V.chancel,
      moves: [mv("T", [P.sacristyOut, P.sacristyIn, [582, 214], P.credence], { show: true, face: "S" })],
      marks: [mk("T", "thurible to the credence", { t0: 0.4 })],
    });
    if (!withT) beats.push({ step: k.backup, view: V.chancel, marks: [mk("D", "only if the torchbearers forget to start moving: a small nod from the sedilia")] });
    // the tract or sequence begins. The torches go straight out through the rail, with no pause on the pavement before it,
    // and make the virtual bow outside it, flanking the entrance and facing the altar, as at the retiring procession
    // (ruling 404). On Principal Feasts the crucifer takes up the cross with the torches and leads them out; the drawings
    // show the ordinary Sunday, with the cross at its stand, as at steps 15 to 17
    const tbOut = [
      mv("Tb1", join([P.torchStand1, [340, 222]], [[356, 232], [356, 300], [396, 346], [430, 358]])),
      mv("Tb1", [[430, 358], [436, 366], [436, 378], [424, 384]], { after: true, face: "E" }),
      mv("Tb2", join([P.torchStand2, [350, 224]], [[368, 234], [368, 300], [410, 346], [446, 358]])),
      mv("Tb2", [[446, 358], [440, 366], [440, 378], [452, 384]], { after: true, face: "E" }),
    ];
    // S to the pavement center; as S sets out, C comes forward to the east center and stands there to bless D, with no bow,
    // being "bowed in" there (rulings 86 and 103; v45).
    // t is when S sets out, counted from the start of the beat that holds these moves
    const sPavMoves = (t) => [mv("S", [P.sedS, [492, 216], [489, 268], [484, 296], [460, 316], P.pavC], { t0: t, face: "E" }),
                              mv("C", [P.sedC, P.eastC], { t0: t + 0.6, dur: 0.8, face: "W" })];
    const sPavMarks = (t) => [mk("C", "to the east center of the altar; no bow; stands there to bless D", { t0: t + 0.6, dur: 1.6 })];
    // 5 and 6 happen together, so they share one beat: the sacred ministers rise, and the torches set out at the same time.
    // With no thurifer, 7 happens with them (ruling 167): S leaves the sedilia when D does, D by the north and S by the south
    beats.push({
      step: withT ? [k.rise, k.tbOut] : [k.rise, k.tbOut, k.sPav], view: V.chancel,
      marks: [mk(["C", "D", "S"], "rise at the first notes of the sequence"), mk(["Tb1", "Tb2"], "straight out through the rail; virtual bow outside it, facing the altar", { t0: 3.0, dur: 1.4 })]
        .concat(withT ? [] : [mk("S", "leaves the sedilia when D does: D by the north, S by the south, and C forward to the altar between them", { t0: 0.8, dur: 1.5 })], withT ? [] : sPavMarks(0.8)),
      moves: tbOut.concat(withT ? [] : [mv("D", [P.sedD, [389, 222], [389, 270], [398, 287], P.footW], { t0: 0.8, face: "E" })], withT ? [] : sPavMoves(0.8)),
    });
    if (withT) {
      // 7: T waits at the credence for D, making no bow there: T's bow with D at the footpace is T's reverence on coming
      // to the altar (ruling 308; master 2.A step 7)
      beats.push({
        step: k.tBow, view: V.chancel,
        marks: [mk("T", "waits at the credence for D; no bow there", { t0: 0.3, dur: 1.4 })],
      });
      // 8: D round the south side to the footpace; T falls in behind as D passes the south end of the altar
      beats.push({
        step: k.dFoot, view: V.sanctuary,
        moves: [mv("D", [P.sedD, [424, 224], [476, 224], [492, 232], [488, 268], [476, 287], P.footW], { face: "E" }),
                mv("T", [P.credence, [530, 232], [492, 248], [488, 268], [478, 290], [454, 290]], { t0: 1.6, face: "E" })],
        marks: [mk(["C", "S"], "remain at the sedilia"), mk(["D", "T"], "profound bow together", { t0: 4.2 })],
      });
      // 9: the imposition at the footpace, without a blessing; the thurible to D.
      // 7a is made during the imposition, so it shares this beat: the crucifer goes quietly to the lectern
      beats.push({
        step: [k.impose, k.crLect], view: V.sanctuaryLectern,
        moves: [mv("Cr", [P.ferCr, [582, 258], [582, 232], [540, 232], [521, 262], [521, 300], P.lectern1], { t0: 0.5, dur: 3, face: "N" })],
        marks: [mk("T", "boat to D; opens the censer", { t0: 0.2 }), mk("D", "puts on the incense: no blessing", { t0: 0.9 }),
                mk("T", "closes the censer; boat back to T", { t0: 1.7 }), mk("T", "thurible to D", { t0: 2.5 }),
                mk("Cr", "quietly to the lectern, during the imposition", { t0: 0.5, dur: 3 })],
      });
      beats.push({ step: k.cense, view: V.sanctuaryLectern, marks: [mk("D", "censes the middle of the altar: three casts", { dur: 2.2 })] });
      beats.push({
        step: k.tBack, view: V.chancel,
        moves: [mv("T", [[454, 290], [487, 282], [489, 240], [520, 226], P.sacristyIn, P.sacristyOut], { t0: 1.9, hide: true }),
                mv("T", [P.sacristyOut, P.sacristyIn, [582, 214], [540, 232], [521, 262], [521, 300], P.lectern2], { t0: 5.0, show: true, face: "N" })],
        marks: [mk("D", "thurible back to T; no bow"), mk("T", "profound bow", { t0: 0.8, dur: 1 }),
                mk("T", "thurible to the upper sacristy; then beside the crucifer", { t0: 2.2, dur: 2.6 })],
      });
    }
    // with a thurifer, S waits until T has cleared the south end of the altar, so step 12 keeps a beat of its own
    if (withT) beats.push({ step: k.sPav, view: V.chancel, moves: sPavMoves(0), marks: sPavMarks(0) });
    if (!withT) beats.push({
      step: k.crLect, view: V.chancel,
      moves: [mv("Cr", [P.ferCr, [582, 258], [582, 232], [540, 232], [521, 262], [521, 300], P.lectern1], { face: "N" })],
      marks: [mk("Cr", "S at the pavement center is the cue")],
    });
    beats.push({
      step: k.book, view: V.chancel,
      moves: [mv("D", [P.footW, [438, 280]], { dur: 0.5 }), mv("D", [[438, 280], P.footW], { after: true, wait: 0.6, dur: 0.5, face: "E" }),
              turn("C", "W"), turn("D", "W", { t0: 4.6 })],
      marks: [mk("D", "takes up the Gospel book", { t0: 0.2, dur: 1.2 }),
              mk("D", "profound bow to C: “Give me your blessing”", { t0: 1.6, dur: 1.4 }),
              mk("C", "from the east center, signs D: “The Lord be in your heart and on your lips…”", { t0: 2.6, dur: 1.8 }),
              mk("D", "rises; turns west, the cue for all", { t0: 4.5, dur: 1.2 })],
    });
    beats.push({ step: k.cCorner, view: V.chancel, moves: [mv("C", [P.eastC, [497, 236], [489, 268], P.swCorner], { face: "W" })] });
    // the procession down the center aisle
    beats.push({
      step: k.proc, view: V.station,
      moves: [
        mv("Tb1", [[424, 384], [425, 392], P.stationTb1], { dur: 3.2 }),
        mv("Tb2", [[452, 384], [453, 392], P.stationTb2], { dur: 3.2 }),
        mv("S", [P.pavC, [439, 372], P.stationS], { t0: 0.3, dur: 3.5 }),
        mv("D", [P.footW, [438, 300], [439, 372], P.stationD], { t0: 0.6, dur: 3.3 }),
        mv("Cr", [P.lectern1, [480, 358], [446, 376], [440, 400], [425, 428], P.gospelPew(1)], { t0: 1.4, dur: 2.8 }),
        withT && mv("T", [P.lectern2, [484, 362], [452, 380], [442, 404], [420, 432], P.gospelPew(0)], { t0: 1.8, dur: 2.8 }),
      ].filter(Boolean),
    });
    beats.push({
      step: k.station, view: V.station,
      moves: [turn("S", "E"), turn("Tb1", "S"), turn("Tb2", "N"), turn("D", "W"),
              mv("Cr", [P.gospelPew(1)], { faceTo: "D" }), withT && mv("T", [P.gospelPew(0)], { faceTo: "D" })].filter(Boolean),
      marks: [mk("S", "stops furthest west; faces D"), mk(["Tb1", "Tb2"], "face each other across the aisle"), mk("D", "stops furthest east, facing west")],
    });
    beats.push({ step: k.bookToS, view: V.station, marks: [mk("D", "book to S; then opens it and finds the place", { dur: 1.8 }), mk("S", "holds the book steady while D finds the place; then holds it open", { t0: 0.6, dur: 1.8 })] });
    beats.push({ step: k.announce, view: V.station, marks: [mk("D", "signs the text, then forehead and breast", { dur: 2 })] });
    beats.push({
      step: k.glory, view: V.station,
      marks: [mk(withT ? ["C", "D", "Cr", "T"] : ["C", "D", "Cr"], "sign of the cross; simple bow"),
              mk(["Tb1", "Tb2"], "virtual bow"), mk("S", "holds the book steady")],
    });
    beats.push({ step: k.proclaim, view: V.station, marks: [mk("D", "proclaims the Gospel, hands joined", { dur: 2 })] });
    // after the Gospel; no one moves until the people's response has ended (ruling 169).
    // C, preaching, goes along the footpace, makes a profound bow at its center, and goes on to the pulpit (ruling 155)
    const footN = [392, 288];       // the north end of the footpace, west of the altar
    beats.push({
      step: k.cOut, view: V.station,
      moves: [turn("C", toward(P.swCorner, P.footW)),
              mv("C", [P.swCorner, P.footW], { after: true, dur: 0.6 }),
              turn("C", "E", { after: true }),
              turn("C", toward(P.footW, footN), { after: true, wait: 1.15 }),
              mv("C", [P.footW, footN, [338, 312], P.pulpit], { after: true, face: "W" })],
      marks: [mk("C", "if preaching: along the footpace and on to the pulpit", { dur: 4.2 }),
              mk("C", "profound bow at the center of the footpace", { t0: 1.3, dur: 1.1 })],
    });
    // S, D, and the torches return together, so 25, 26, and 27 share one beat (21, 22, and 23 without incense). The
    // torchbearers turn and set out as soon as S has passed between them, about when S reaches the place where D stood
    // (ruling 169): 0.7 s. The crucifer and T move over in the pew as the torches set out. D, not preaching (C preaches
    // in these drawings), goes from the station straight into the front Epistle-side pew when the people's response
    // ends, without waiting for S and without going to the pavement (ruling 468): up the center aisle on its south half
    // and in at the pew's aisle end, ahead of S. S goes up the aisle alone with the book, bows at the pavement center,
    // lays the book on its table, and comes back by the way past the lectern to the pew, in from its south end beside D
    beats.push({
      step: withT ? ["25", "26", "27"] : ["21", "22", "23"], view: V.station,
      moves: [
        mv("S", [P.stationS, [432, 540], [432, 380], P.pavC], { dur: 2.6, face: "E" }),
        mv("D", [P.stationD, [446, 530], [446, 450], [476, 443], P.epistlePew(0)], { face: "E" }),
        mv("S", [P.pavC, [470, 320], [500, 318], [521, 298], [521, 262], [517, 240], [502, 226], P.bookTable], { t0: 3.7, dur: 2.6 }),
        mv("S", [P.bookTable, [502, 226], [517, 240], [521, 262], [521, 298], [540, 348], [602, 360], [606, 392], [612, 436], P.epistlePew(1)], { after: true, wait: 0.8, face: "E" }),
        mv("Cr", [P.gospelPew(1), P.gospelPew(3)], { t0: 0.7, face: "E" }),
        withT && mv("T", [P.gospelPew(0), P.gospelPew(2)], { t0: 0.7, face: "E" }),
        turn("Tb1", "E", { t0: 0.7 }),
        mv("Tb1", [P.stationTb1, [425, 450], [404, 434], P.naveStand1], { after: true }),
        mv("Tb1", [P.naveStand1, P.gospelPew(0)], { after: true, wait: 0.5, face: "E" }),
        turn("Tb2", "E", { t0: 0.7 }),
        mv("Tb2", [P.stationTb2, [452, 452], [410, 438], P.naveStand2], { after: true }),
        mv("Tb2", [P.naveStand2, P.gospelPew(1)], { after: true, wait: 0.5, face: "E" }),
      ].filter(Boolean),
      marks: [mk("D", "not preaching: when the response ends, straight from the station into the front Epistle-side pew; does not wait for S, and does not go to the pavement", { dur: 1.8 }),
              mk("S", "up the center aisle alone with the book", { t0: 0.2, dur: 1.4 }),
              mk(["Tb1", "Tb2"], "turn and set out as soon as S has passed between them", { t0: 0.7, dur: 1.4 }),
              mk(withT ? ["Cr", "T"] : ["Cr"], "move over for the torches", { t0: 0.7 }),
              mk("S", "profound bow at the pavement center", { t0: 2.7, dur: 1 }),
              mk(["Tb1", "Tb2"], "torches in the nave stands; sit", { t0: 3.4 }),
              mk("S", "book to the Gospel/Altar Book Table, round the south side", { t0: 5.2, dur: 1.6 })],
    });
    beats.push({ step: "End", view: V.station });
    return { cast, view: V.chancel, beats };
  }

  /* ------------------------------------------------------------ 2.C: sermon through the Peace */
  function sermonToPeace() {
    const cast = {
      C: { role: "C", at: P.pulpit, face: "W" },
      D: { role: "D", at: P.epistlePew(0), face: "E" }, S: { role: "S", at: P.epistlePew(1), face: "E" },
      Cr: { role: "Cr", at: P.gospelPew(3), face: "E" }, T: { role: "T", at: P.gospelPew(2), face: "E", incense: true },
      Tb1: { role: "Tb", at: P.gospelPew(0), face: "E" }, Tb2: { role: "Tb", at: P.gospelPew(1), face: "E" },
    };
    const beats = [];
    beats.push({ step: "sermon", view: V.chancelPews, marks: [mk("C", "preaches (if preaching)", { dur: 1.6 })] });
    beats.push({
      step: "return", view: V.chancelPews,
      moves: [
        mv("C", [P.pulpit, [338, 312], [366, 318], P.pavC], { face: "E" }),
        mv("S", [P.epistlePew(1), [476, 443], [452, 425], [432, 380], [414, 332], P.pavN], { face: "E" }),
        mv("D", [P.epistlePew(0), [476, 440], [460, 420], [446, 380], [464, 332], P.pavS], { face: "E" }),
        mv("D", join([P.pavS], southToEast, [P.eastN]), { t0: 4.0, face: "W" }),
        mv("C", join([P.pavC, [470, 320]], southToEast, [P.eastC]), { t0: 4.5, face: "W" }),
        mv("S", join([P.pavN, [444, 322]], southToEast, [P.eastS]), { t0: 5.0, face: "W" }),
        mv("S", [P.eastS, [480, 222], P.bookTable], { t0: 8.4 }),
        mv("S", [P.bookTable, [470, 232], P.eastS], { after: true, wait: 0.6, face: "W" }),
      ],
      marks: [mk(["C", "D", "S"], "profound bow together", { t0: 2.9, dur: 1 }),
              mk("S", "altar book/binder and stand to the altar; opens to the creed", { t0: 9.0, dur: 2 })],
    });
    beats.push({
      step: "creed-opening", view: V.chancel,
      marks: [mk("C", "raises the hands in orans, the sign to stand; waits with the hands raised until all have risen", { dur: 2 }),
              mk("C", "then says “We believe in one God”, joining the hands at the breast at “God”, making no bow", { t0: 2, dur: 1.8 })],
    });
    beats.push({
      step: "creed-during", view: V.chancel,
      marks: [mk(["C", "D", "S"], "profound bow from “by the power of the Holy Spirit” to “buried”", { dur: 2.4 })],
    });
    beats.push({
      step: "prayers", view: V.chancelPews,
      marks: [mk("D", "opening bidding from behind the altar", { dur: 1.6 }), mk(["Cr", "Tb1", "Tb2", "T"], "stand for the prayers", { dur: 1.6 }),
              mk("C", "concluding collect", { t0: 1.6, dur: 1.4 })],
    });
    beats.push({
      step: "confession", view: V.chancelPews,
      marks: [mk("D", "bids the confession", { dur: 1.2 }),
              mk(["C", "D", "S"], "profound bow through the confession", { t0: 1.0, dur: 1.8 }),
              mk(["Cr", "Tb1", "Tb2", "T"], "kneel for the confession", { t0: 1.0, dur: 1.8 }),
              mk("C", "stands alone for the absolution; sign of the cross", { t0: 2.9, dur: 1.6 }),
              mk(["D", "S"], "stay bowed; sign themselves; rise after the absolution", { t0: 2.9, dur: 1.6 })],
    });
    // The peace, with step 4, which happens in it (v45): C greets D, then S; as soon as C has passed the peace to S, S takes
    // the altar book/binder to its table, so that C can move too, and then sits at the sedilia. C goes round the south side
    // and comes down to the announcement stand, with a profound bow at the pavement center on the way, and D goes to the
    // sedilia. C is at the stand as the acolytes gather and go up past C (ruling 422.1; master 2.C, The Peace and step 4,
    // and 3.A step 1)
    beats.push({
      step: ["peace", "4"], view: V.chancelPews,
      moves: [turn("C", "N", { t0: 2.0, dur: 0.4 }), turn("C", "S", { after: true, wait: 0.5, dur: 0.5 }),
              turn("D", "S", { t0: 2.0, dur: 0.4 }), turn("S", "N", { t0: 2.8, dur: 0.4 }),
              mv("S", [P.eastS, [476, 228], P.bookTable], { t0: 4.0, dur: 0.8 }),
              mv("S", [P.bookTable, P.sedS], { after: true, wait: 0.8, face: "W" }),
              mv("C", join([P.eastC, [470, 238]], R3.southDown, [P.pavC]), { t0: 4.4, face: "E" }),
              mv("D", [P.eastN, [414, 224], P.sedD], { t0: 4.6, face: "W" }),
              turn("C", "W", { after: true, wait: 1.1 }),
              mv("C", [P.pavC, [438, 352], [438, 384], P.annStand], { after: true, face: "W" })],
      marks: [mk("C", "“The peace of the Lord…”: hands as in orans, wider and more open", { dur: 2 }),
              mk("C", "greets D, then S, and then keeps moving", { t0: 2.0, dur: 1.8 }),
              mk("S", "as soon as C has passed the peace to S: the altar book/binder and stand to their table, so that C can move; then sits at the sedilia", { t0: 3.8, dur: 2.6 }),
              mk("C", "round the south side and down to the announcement stand: profound bow at the pavement center on the way", { t0: 4.4, dur: 3.2 }),
              mk("D", "to the sedilia", { t0: 4.6, dur: 1.2 })],
    });
    // After the Peace (rulings 171 and 172). A move marked incense is made only on incense days; a figure made to stand
    // by such a move (a path of one point) waits for T on incense days and, with no thurifer, does not wait at all.
    // 1: the acolytes gather at the nave torch stands in front of the Gospel-side pew; on incense days T comes first and
    // waits by the stands for the others; the torchbearers take up their torches
    const tGather = [412, 406], crGather = [364, 416];                // by the stands, T nearest the center aisle, clear of C
    const crHold = [438, 354], tb1Hold = [422, 360], tb2Hold = [454, 360];   // where the three wait while T bows
    beats.push({
      step: "1", view: V.chancelPews,
      moves: [mv("T", [P.gospelPew(2), [372, 449], [402, 449], [408, 436], tGather], { face: "E", incense: true }),
              mv("Tb1", [P.gospelPew(0)], { dur: 1, incense: true }), mv("Tb1", [P.gospelPew(0), P.naveStand1], { after: true, face: "E" }),
              mv("Tb2", [P.gospelPew(1)], { dur: 1, incense: true }), mv("Tb2", [P.gospelPew(1), P.naveStand2], { after: true, face: "E" }),
              mv("Cr", [P.gospelPew(3)], { dur: 1, incense: true }), mv("Cr", [P.gospelPew(3), [362, 428], crGather], { after: true, wait: 0.3, face: "E" })],
      marks: [mk("T", "waits by the stands for the other acolytes", { t0: 0.2, dur: 2, incense: true }),
              mk(["Cr", "Tb1", "Tb2"], "gather at the nave torch stands", { dur: 2.2 }),
              mk(["Tb1", "Tb2"], "take up the torches", { t0: 1.5 })],
    });
    // 2: they go up together, in the order of the entrance: T first on incense days, then the crucifer between the
    // torchbearers. T bows at the foot of the steps while the three wait behind, as at the entrance
    beats.push({
      step: "2", view: V.chancelPews,
      moves: [
        mv("T", [tGather, [439, 390], [439, 372], [438, 332]], { face: "E", incense: true }),
        mv("Cr", [crGather, [376, 396], [438, 388], crHold], { t0: 0.5, face: "E" }),
        mv("Tb1", [P.naveStand1, [380, 410], [404, 394], [422, 376], tb1Hold], { face: "E" }),
        mv("Tb2", [P.naveStand2, [396, 442], [420, 432], [454, 418], tb2Hold], { face: "E" }),
      ],
      marks: [mk(["T", "Cr", "Tb1", "Tb2"], "go up to the chancel together, in the order of the entrance, past C at the announcement stand", { dur: 1.6 }),
              mk("T", "profound bow at the foot of the steps", { t0: 1.0, dur: 1.1, incense: true })],
    });
    // 2, continued: T goes on to the -Fer Seats; the crucifer and the torchbearers come to the center line at the foot of
    // the steps, on incense days once T has made the profound bow there and moved on, as at the entrance (ruling 467),
    // where the crucifer bows and the torchbearers pause; the crucifer then goes to the -Fer Seats
    beats.push({
      step: "2", view: V.chancelPews,
      moves: [
        mv("T", join([[438, 332], [470, 320]], southUp, [[582, 272], P.ferT]), { face: "N", incense: true }),
        mv("Cr", [crHold], { dur: 0.5, incense: true }), mv("Cr", [crHold, [438, 334]], { after: true, face: "E" }),
        mv("Tb1", [tb1Hold], { dur: 0.5, incense: true }), mv("Tb1", [tb1Hold, [422, 338]], { after: true, face: "E" }),
        mv("Tb2", [tb2Hold], { dur: 0.5, incense: true }), mv("Tb2", [tb2Hold, [454, 338]], { after: true, face: "E" }),
        mv("Cr", join([[438, 334], [470, 322]], southUp, [[582, 258], P.ferCr]), { t0: 2.8, face: "N" }),
      ],
      marks: [mk(["Cr", "Tb1", "Tb2"], "T has bowed at the center line and moved on: they come up to it", { dur: 1.0, incense: true }),
              mk("Cr", "profound bow", { t0: 1.0, dur: 1.2 }), mk(["Tb1", "Tb2"], "virtual bow", { t0: 1.0, dur: 1.2 })],
    });
    beats.push({
      step: "3", view: V.chancel,
      moves: [
        mv("Tb1", join([[422, 338]], northUp, [P.torchStand1])),
        mv("Tb1", [P.torchStand1, [292, 232], [292, 251], P.torchSeat1], { after: true, wait: 0.5, face: "S" }),
        mv("Tb2", join([[454, 338], [440, 334], [414, 334], [370, 300], [366, 228]], [P.torchStand2])),
        mv("Tb2", [P.torchStand2, [296, 240], [292, 265], P.torchSeat2], { after: true, wait: 0.5, face: "S" }),
      ],
      marks: [mk(["Tb1", "Tb2"], "torches in the chancel stands; sit", { t0: 2.8 })],
    });
    // 4 is drawn with the peace, above; C begins the announcements once the acolytes have passed (3.A, step 1)
    beats.push({ step: "End", view: V.chancelPews });
    return { cast, view: V.chancelPews, beats };
  }

  /* ------------------------------------------------------------ Section 3: the offertory */
  function offertory(withT) {
    const cast = {
      // as the Peace left them (2.C): C at the announcement stand, D at the sedilia, and S at the sedilia, having taken the
      // altar book/binder to its table at the peace (2.C, step 4, drawn there with the peace)
      C: { role: "C", at: P.annStand, face: "W" }, D: { role: "D", at: P.sedD, face: "W" }, S: { role: "S", at: P.sedS, face: "W" },
      Cr: { role: "Cr", at: P.ferCr, face: "N" },
      Tb1: { role: "Tb", at: P.torchSeat1, face: "S" }, Tb2: { role: "Tb", at: P.torchSeat2, face: "S" },
      // the oblation bearers come into the drawing at step 6a
      U1: { role: "U", at: P.sideU1, face: "N", hidden: true }, U2: { role: "U", at: P.sideU2, face: "N", hidden: true },
      LEM: { role: "LEM", at: P.sideLEM, face: "N", hidden: true },
    };
    if (withT) cast.T = { role: "T", at: P.ferT, face: "N" };
    const beats = [];
    const credTrip = (o) => [                             // S to the credence and back to C's left, for one thing at a time
      turn("S", toward(P.eastS, R3.eastToCred[0]), o),
      mv("S", join([P.eastS], R3.eastToCred, [P.credW]), { after: true, face: "S" }),
      turn("S", toward(P.credW, R3.credToEast[0]), { after: true, wait: 0.6 }),
      mv("S", join([P.credW], R3.credToEast, [P.eastS]), { after: true }),
      turn("S", "W", { after: true }),
    ];

    // starting position (3.A only; 3.B has no starting position of its own): C at the announcement stand and D and S at
    // the sedilia, as the Peace left them (2.C); the acolytes in the chancel
    if (withT) beats.push({ step: "Start", view: V.chancelPews });

    // 1: C, at the announcement stand since the Peace, makes the announcements; D sits at the sedilia (S took the altar
    // book to its table and sat down at the peace: 2.C, step 4). 3, incense days: as soon
    // as the announcements begin, T goes to the upper sacristy to renew the charcoal, if the fire needs it, and comes back out with the thurible
    // and the boat, to stand by the upper sacristy door
    beats.push({
      step: withT ? ["1", "3"] : "1", view: V.chancelPews,
      moves: [
        withT && mv("T", [P.ferT, [582, 272], [582, 214], P.sacristyIn, P.sacristyOut], { t0: 0.2, hide: true }),
        withT && mv("T", [P.sacristyOut, P.sacristyIn, P.sacDoor], { t0: 4.0, show: true, face: "N" }),
      ].filter(Boolean),
      marks: [mk("C", "once the acolytes have passed: a medium silence, to give them time to reach their places; then the announcements", { dur: 2.0 }),
              mk("D", "sits at the sedilia for the announcements", { dur: 1.6 })]
        .concat(withT ? [mk("T", "as soon as the announcements begin: to the upper sacristy to renew the charcoal, if the fire needs it", { t0: 0.2, dur: 1.6 }),
                         mk("T", "back out with the thurible and the boat; stands by the upper sacristy door", { t0: 4.2, dur: 1.6 })] : []),
    });
    // 1, birthdays and anniversaries, when there are any: after the announcements C stands at the center immediately
    // outside the altar rail for the prayer and the blessing, and goes back to the stand. The master gives no facing
    // here; C is drawn facing west, toward those named, who stand to either side of the center aisle
    beats.push({
      step: "1", view: V.chancelPews,
      moves: [...turnWalkTurn("C", P.annStand, P.railOutC, "W"),
              ...turnWalkTurn("C", P.railOutC, P.annStand, "W", { t0: 4.4 })],
      marks: [mk("C", "birthdays and anniversaries: the prayer in orans, “O God,” alone; then the blessing", { t0: 1.6, dur: 2.6 }),
              mk("C", "back to the stand for the last announcements", { t0: 4.4, dur: 1.4 })],
    });
    // 1 and 2, with the crucifer's part of 3: C says the offertory sentence at the stand, last; at it D and S rise, step
    // down from the sedilia to the east side of the altar, making no bow, and the crucifer goes to the credence to make up the
    // lavabo set. C then goes through the gate, bows to the altar, and goes round the north side to the sedilia
    // (keeping clear of the preparation of the Table), and sits down
    beats.push({
      step: ["1", "2", "3"], view: V.chancelPews,
      moves: [
        mv("D", [P.sedD, [424, 226], P.eastC], { t0: 0.6, face: "W" }),
        mv("S", [P.sedS, [462, 226], P.eastS], { t0: 0.6, face: "W" }),
        mv("Cr", [P.ferCr, [582, 258], [582, 244], P.credW], { t0: 0.6, face: "S" }),
        turn("C", toward(P.annStand, [438, 384]), { t0: 2.0 }),
        mv("C", [P.annStand, [438, 384], [438, 352]], { after: true, face: "E" }),
        turn("C", toward([438, 352], R3.northUp[0]), { after: true, wait: 1.2 }),
        mv("C", join([[438, 352]], R3.northUp.slice(0, 4), [[389, 222], [411, 216], P.sedC]), { after: true, face: "W" }),
      ],
      marks: [mk("C", "says the offertory sentence at the stand, last", { dur: 1.4 }),
              mk(["D", "S"], "rise at the offertory sentence; to the east side of the altar, facing west; no bow", { t0: 0.6, dur: 1.7 }),
              mk("Cr", "to the credence at the offertory sentence: makes up the lavabo set", { t0: 0.8, dur: 1.8 }),
              mk("C", "through the gate: profound bow to the altar", { t0: 3.4, dur: 1.1 }),
              mk("C", "round the north side to the sedilia; sits down", { t0: 4.9, dur: 2.6 })],
    });

    // 4: D goes to the credence and washes, the crucifer pouring and offering the towel; D back to the center of the
    // altar and the crucifer to the -Fer Seats. S then brings the chalice stack from the credence to D, and D sets the table
    beats.push({
      step: "4", view: V.sanctuary,
      moves: [
        turn("D", toward(P.eastC, [446, 224])),
        mv("D", join([P.eastC, [446, 224], [470, 222]], R3.eastToCred, [P.credD]), { after: true, face: "S" }),
        mv("Cr", [P.credW], { t0: 1.6, dur: 0.4, faceTo: "D" }),
        turn("D", toward(P.credD, R3.credToEast[0]), { t0: 3.8 }),
        mv("D", join([P.credD], R3.credToEast, [[470, 222], [446, 224], P.eastC]), { after: true }),
        turn("D", "W", { after: true }),
        mv("Cr", [P.credW, [582, 244], [582, 258], P.ferCr], { t0: 3.8, face: "N" }),
        ...credTrip({ t0: 5.4 }),
      ],
      marks: [mk("D", "to the credence: washes the hands", { dur: 2.2 }),
              mk("Cr", "pours water over D's fingers into the basin; offers the towel", { t0: 2.0, dur: 1.6 }),
              mk("D", "back to the center of the altar", { t0: 3.8, dur: 1.4 }), mk("Cr", "back to the -Fer Seats", { t0: 3.8, dur: 1.2 }),
              mk("S", "chalice stack from the credence to D", { t0: 5.4, dur: 3.2 }),
              mk("D", "spreads the corporal; paten and chalice on it; purificator; the pall at the upper right corner", { t0: 8.8, dur: 2.2 })],
    });
    // 5: when the bread bowl is used, S brings it from the credence and D sets it beside the paten
    beats.push({
      step: "5", view: V.sanctuary, moves: credTrip(),
      marks: [mk("S", "when the bread bowl is used: brings it from the credence", { dur: 3.2 }),
              mk("D", "sets it on the corporal beside the paten", { t0: 3.6 }), mk(["D", "S"], "stay at the altar, ready for the gifts", { t0: 4.8 })],
    });
    // 6 (ruling 481): S no longer fetches the gluten-free wafer vessel from the credence. It waits on the side altar beside
    // the ciborium and comes up with the bread (6a and 8), so the step has no move; its key is kept, with a mark
    beats.push({
      step: "6", view: V.sanctuary,
      marks: [mk("S", "the gluten-free wafer vessel is not fetched from the credence: it comes up from the side altar with the bread", { dur: 1.8 })],
    });
    // 6a: the oblation bearers (two ushers and the LEM) bring the gifts forward from the side altar, where the bread and
    // the wine wait, and stop just outside the altar rail, on the nave side. The master gives the side altar and the
    // rail; the center aisle is the way between them. The torchbearers and the crucifer stand as the gifts come (step 3).
    // The usher with the ciborium (U2, in the middle) carries the gluten-free wafer vessel too (ruling 481)
    beats.push({
      step: "6a", viewFrom: V.sideAltar, view: V.chancelPews, pan: true,
      moves: [
        mv("U1", [P.sideU1, [424, 768], P.railU1], { show: true, dur: 7, face: "E" }),
        mv("U2", [P.sideU2, [439, 784], P.railU2], { show: true, dur: 7, face: "E" }),
        mv("LEM", [P.sideLEM, [454, 800], P.railLEM], { show: true, dur: 7, face: "E" }),
      ],
      marks: [mk(["U1", "U2", "LEM"], "the oblation bearers bring the gifts forward from the side altar", { dur: 2.4 }),
              mk("U2", "the ciborium with the bread, and the gluten-free wafer vessel", { t0: 2.4, dur: 2.0 }),
              mk(["Tb1", "Tb2", "Cr"], "stand when the gifts are brought forward", { t0: 4.6, dur: 1.6 }),
              mk(["U1", "U2", "LEM"], "stop just outside the altar rail; S comes to them", { t0: 7.0, dur: 1.4 })],
    });
    // 7: S goes round the south side of the altar (the master names no side here; it is S's way to the west at 2.A,
    // step 12, and back at step 10) and down the steps on the west side to the altar rail; the alms basins first, then
    // up, and across the altar to D
    beats.push({
      step: "7", view: V.chancel,
      moves: [
        turn("S", toward(P.eastS, R3.southDown[0])),
        mv("S", join([P.eastS], R3.southDown, [[439, 330], P.railInC]), { after: true, face: "W" }),
        turn("S", "E", { after: true, wait: 0.8 }),
        mv("S", [P.railInC, P.pavC, P.footW], { after: true, face: "E" }),
      ],
      marks: [mk("S", "receives the alms basins first", { t0: 2.3, dur: 1.0 }), mk("S", "across the altar to D", { t0: 4.3, dur: 1.2 })],
    });
    // 8: S goes back down for the bread and the wine, in two trips, and passes them across the altar to D: first the ciborium
    // and the gluten-free wafer vessel (ruling 481), then the cruets. When S has taken the last of the gifts, the bearers make
    // a profound bow together to the altar and go back to their seats; the plan takes them off where they stand
    const downUp = (o) => [
      turn("S", "W", o), mv("S", [P.footW, P.pavC, P.railInC], { after: true, face: "W" }),
      turn("S", "E", { after: true, wait: 0.8 }), mv("S", [P.railInC, P.pavC, P.footW], { after: true, face: "E" }),
    ];
    beats.push({
      step: "8", view: V.chancel,
      moves: downUp().concat(downUp({ t0: 4.0 }), [
        mv("U1", [P.railU1], { t0: 7.4, dur: 0.4, hide: true }),
        mv("U2", [P.railU2], { t0: 7.4, dur: 0.4, hide: true }),
        mv("LEM", [P.railLEM], { t0: 7.4, dur: 0.4, hide: true }),
      ]),
      marks: [mk("S", "back down, the first trip: the ciborium and the gluten-free wafer vessel", { t0: 1.2, dur: 1.0 }), mk("S", "across the altar to D", { t0: 3.2, dur: 0.8 }),
              mk("S", "back down, the second trip: the chalice cruet, and the station cruet when the Single Cup Station is in use", { t0: 5.2, dur: 1.0 }),
              mk(["U1", "U2", "LEM"], "when S has taken the last of the gifts: profound bow together to the altar; back to their seats", { t0: 6.1, dur: 1.6 }),
              mk("S", "across the altar to D", { t0: 7.2, dur: 1.0 })],
    });
    // 9: D sets the gifts in their places; while S was receiving the wine, D emptied the ciborium onto the paten
    beats.push({
      step: "9", view: V.chancel,
      marks: [mk("D", "alms basins to the right of the pall; ciborium and cruets to the left of the corporal", { dur: 2.2 }),
              mk("D", "while S receives the wine: empties the ciborium onto the paten", { t0: 2.2, dur: 1.8 })],
    });

    // 10: S comes round the south side to D for the emptied ciborium, takes it to the credence, and brings the water
    // cruet first to C at the sedilia, who blesses it seated, and then to D, waiting while D mixes
    const waterS = [452, 222];                          // before C at the sedilia, beside D's place, holding up the cruet
    beats.push({
      step: "10", view: V.sanctuary,
      moves: [
        turn("S", toward(P.footW, [470, 289])),
        mv("S", [P.footW, [470, 289], [489, 268], [489, 244], P.eastS], { after: true, faceTo: "D" }),
        mv("D", [P.eastC], { t0: 1.4, dur: 0.4, faceTo: "S" }),
        turn("D", "W", { t0: 2.6 }),
        mv("S", join([P.eastS], R3.eastToCred, [P.credW]), { after: true, wait: 0.8, face: "S" }),
        mv("S", join([P.credW], R3.credToEast, [[470, 228], waterS]), { after: true, wait: 0.6, faceTo: "C" }),
        mv("S", [waterS, P.eastS], { after: true, wait: 1.8, faceTo: "D" }),
      ],
      marks: [mk("S", "round the south side; receives the emptied ciborium from D", { t0: 0.4, dur: 1.8 }),
              mk("S", "ciborium to the credence; takes the water cruet", { t0: 3.6, dur: 1.2 }),
              mk("S", "holds the water cruet up before C", { t0: 5.6, dur: 1.6 }),
              mk("C", "seated, blesses the water with the sign of the cross", { t0: 6.0, dur: 1.4 }),
              mk("S", "brings it to D; waits while D mixes", { t0: 7.8, dur: 1.4 })],
    });
    beats.push({
      step: "11", view: V.sanctuary,
      marks: [mk("D", "a little water into the cruets; pours the primary chalice; leaves it uncovered for C", { dur: 2.2 }),
              mk("D", "stoppers the cruets; sets them on the corporal, right of the chalice", { t0: 2.2, dur: 1.6 })],
    });
    // 12: S takes the water cruet back to the credence, then goes to the sedilia (with incense) or straight to the
    // Gospel/Altar Book Table to await C and the end of the lavabo (without incense)
    beats.push({
      step: "12", view: V.sanctuary,
      moves: [
        turn("S", toward(P.eastS, R3.eastToCred[0]), { t0: 0.6 }),
        mv("S", join([P.eastS], R3.eastToCred, [P.credW]), { after: true, face: "S" }),
        withT ? mv("S", [P.credW, [540, 228], [500, 224], [482, 216], P.sedS], { after: true, wait: 0.6, face: "W" })
              : mv("S", [P.credW, [540, 228], [506, 220], P.bookTable], { after: true, wait: 0.6, face: "W" }),
      ],
      marks: [mk("S", "receives the water cruet back from D", { dur: 0.8 }),
              mk("S", withT ? "to the credence; then to the sedilia, to stand there through the censing and the lavabo"
                            : "to the credence; then straight to the Gospel/Altar Book Table, to await C and the end of the lavabo", { t0: 1.0, dur: 2.6 })],
    });

    // 13 (ruling 422.2): as soon as D has finished the chalice and stoppered the cruets, D steps to the right of the
    // center, leaving it free; C, seeing D step aside, rises from the sedilia, steps directly to the east side of the
    // altar facing west, with no bow: C rises once D's move is done (1.4 s). Without incense the crucifer takes up the
    // lavabo set at the credence as soon as C rises (3.B, step 14a)
    beats.push({
      step: withT ? "13" : ["13", "14a"], view: V.sanctuary,
      moves: [
        ...turnWalkTurn("D", P.eastC, P.eastN, "W"),
        mv("C", [P.sedC, P.eastC], { t0: 1.5, dur: 0.6, face: "W" }),
        !withT && mv("Cr", [P.ferCr, [582, 258], [582, 244], P.credW], { t0: 1.5, face: "S" }),
      ].filter(Boolean),
      marks: [mk("D", "the chalice done: steps to the right of the center, leaving it free", { dur: 1.4 }),
              mk("C", "seeing D step aside: rises; steps directly to the east side of the altar", { t0: 1.5, dur: 1.0 }),
              mk("C", "no bow and no kiss on arriving", { t0: 2.3, dur: 1.1 })]
        .concat(withT ? [] : [mk("Cr", "as soon as C rises: takes up the lavabo set at the credence", { t0: 1.5, dur: 1.8 })]),
    });
    // 14: the quiet prayer; the kiss; one sign of the cross over the gifts; C signs themselves.
    // Without incense the covering of the chalice (14a) follows at once, so it shares the beat
    beats.push({
      step: withT ? "14" : ["14", "14a"], view: V.sanctuary,
      marks: [mk("C", "the quiet prayer (“In a humble spirit…”), silently, in English, bowing slightly over the oblations", { dur: 2.0 }),
              mk("C", "upright: kisses the altar on the Epistle side of the gifts (south, at C's left)", { t0: 2.0, dur: 1.0 }),
              mk("C", "one sign of the cross over the gifts, the left hand on the foot of the chalice or flat on the corporal; signs themselves", { t0: 3.0, dur: 1.4 })]
        .concat(withT ? [] : [mk("C", "covers the primary chalice with the pall", { t0: 4.4, dur: 1.2 })]),
    });

    if (withT) {
      // 14a: C covers the chalice; at the same time the crucifer takes up the lavabo set at the credence and waits there
      beats.push({
        step: "14a", view: V.sanctuary,
        moves: [mv("Cr", [P.ferCr, [582, 258], [582, 244], P.credW], { t0: 0.2, face: "S" })],
        marks: [mk("C", "covers the primary chalice with the pall", { dur: 1.4 }),
                mk("Cr", "takes up the lavabo set; waits at the credence", { t0: 0.2, dur: 2.0 })],
      });
      // 15: C, as soon as the chalice is covered, turns, and D with C (ruling 486): they do not wait for T. They take a step
      // or two east, C all the way onto the sedilia step (ruling 528), and turn again to face west; T comes over from the upper
      // sacristy door at the same moment, as the crucifer takes up the lavabo set at the credence (14a; ruling 422.3), and stands before C; D steps forward for the imposition; the incense is blessed and put on, and
      // the thurible goes T to D to C. Then T goes to the Gospel/Altar Book Table, and C and D step forward to the altar
      beats.push({
        step: "15", view: V.sanctuary,
        moves: [
          ...turnWalkTurn("C", P.eastC, P.clearC, "W"),
          ...turnWalkTurn("D", P.eastN, P.clearN, "W"),
          mv("T", [P.sacDoor, [540, 228], [500, 238], P.imposeT], { faceTo: "C" }),
          mv("D", [P.clearN, P.imposeD], { t0: 2.2, dur: 0.5, faceTo: "T" }),
          mv("T", [P.imposeT, [478, 234], P.bookTable], { t0: 6.0, face: "W" }),
          mv("D", [P.imposeD, P.eastN], { t0: 6.2, dur: 0.5, face: "W" }),
          mv("C", [P.clearC, P.eastC], { t0: 6.8, dur: 0.6, face: "W" }),
        ],
        marks: [mk("T", "as the lavabo set is taken up at the credence: over from the upper sacristy door, before C", { dur: 1.6 }),
                mk("C", "as soon as the chalice is covered: turns; a step or two east, all the way onto the sedilia step; turns again to face west", { dur: 1.6 }),
                mk("D", "turns with C, a step or two east; need not go onto the step", { dur: 1.6 }),
                mk("S", "at the sedilia: does not adjust", { dur: 1.6 }),
                mk("T", "boat to D; opens the censer", { t0: 2.8 }), mk("D", "presents the incense; puts it on the coals", { t0: 3.4 }),
                mk("C", "blesses the incense", { t0: 3.6 }), mk("T", "closes the censer; boat back from D; thurible to D", { t0: 4.4 }),
                mk("D", "delivers the thurible to C", { t0: 5.2 }),
                mk("T", "to the Gospel/Altar Book Table, out of the way", { t0: 6.0, dur: 1.4 }),
                mk(["C", "D"], "step forward to the altar, D at C's right, facing west", { t0: 6.8, dur: 1.2 })],
      });
      beats.push({
        step: "16", view: V.sanctuary,
        marks: [mk("C", "censes the gifts: three crosses; three circles, counterclockwise", { dur: 2.2 }),
                mk("C", "one cast to the right, one to the left; three between themselves and the altar (or, at C's discretion, Dearmer's shorter form: one to each side and one in front)", { t0: 2.2, dur: 1.8 })],
      });
      // 17: the moment C finishes, C hands the thurible to D, who stands at C's right
      beats.push({
        step: "17", view: V.sanctuary,
        moves: [mv("C", [P.eastC], { dur: 0.4, faceTo: "D" }), mv("D", [P.eastN], { dur: 0.4, faceTo: "C" })],
        marks: [mk("C", "thurible to D, the moment C finishes", { t0: 0.5 })],
      });
      beats.push({
        step: "17a", view: V.sanctuary,
        marks: [mk("D", "one profound bow", { dur: 1 }), mk("D", "censes C: three casts", { t0: 1.0, dur: 1.4 }),
                mk("C", "inclines the head; no other bow", { t0: 1.0, dur: 1.4 })],
      });
      // 18 to 21 happen together, so they share one beat. 18: D censes the altar on a full counterclockwise circuit,
      // from C's right by the north, west, and south sides, ending at the east center, which C has left free; there T
      // comes from the Gospel/Altar Book Table and takes the thurible. 19 and 20: C goes to the southeast corner, the
      // crucifer meets C there from the south, and the two clear the corner, C back onto the step of the
      // Sedilia Platform, before D's circuit rounds the south face (about 4 s into the beat). 21: the crucifer returns
      // the vessels to the credence and stands at the -Fer Seats (P.ferCr) until T is back at the crucifer's left, then
      // kneels at the prayer desk with the bells (ruling 409; the kneeling is drawn in the beat of 23 and 24)
      beats.push({
        step: ["18", "19", "20", "21"], view: V.sanctuary,
        moves: [
          turn("D", "N", { t0: 0.2 }),
          mv("D", [P.eastN, [391, 236], [391, 284], [486, 284], [486, 236], P.eastC], { after: true, dur: 6.0, faceTo: "T" }),
          ...turnWalkTurn("C", P.eastC, P.lavC, "S", { t0: 0.3 }),
          mv("Cr", [P.credW, [540, 234], [500, 242], P.lavCr], { t0: 0.3, face: "N" }),
          ...turnWalkTurn("C", P.lavC, P.clearC, "W", { t0: 2.7 }),
          mv("Cr", [P.lavCr, [500, 242], [540, 234], P.credW], { t0: 2.7, face: "S" }),
          mv("Cr", [P.credW, [582, 244], [582, 258], P.ferCr], { after: true, wait: 0.6, face: "N" }),
          mv("T", [P.bookTable, [476, 232], [456, 233]], { t0: 6.0, faceTo: "D" }),
          mv("S", [P.sedS, P.bookTable], { t0: 7.0, dur: 0.6, face: "W" }),
        ],
        marks: [mk("D", "censes the altar on a full counterclockwise circuit, stopping and turning to the altar for each swing", { t0: 0.6, dur: 5.6 }),
                mk("D", "if the washing is not done: waits on the west side until the southeast corner is clear", { t0: 2.4, dur: 1.4 }),
                mk("C", "to the southeast corner of the altar", { t0: 0.3, dur: 1.2 }),
                mk(["C", "Cr"], "the lavabo: C faces south, the crucifer north", { t0: 1.6, dur: 1.1 }),
                mk("C", "back onto the step of the Sedilia Platform, in front of C's seat; waits facing west", { t0: 2.9, dur: 1.6 }),
                mk("Cr", "vessels to the credence; stands at the -Fer Seats until T is back at the crucifer's left", { t0: 3.8, dur: 1.8 }),
                mk("T", "takes the thurible from D at the east center", { t0: 6.5, dur: 1.2 }),
                mk("S", "as T leaves the place in front of the table (step 24): goes there and takes up the altar book/binder", { t0: 7.0, dur: 1.4 })],
      });
      // 22: D goes to D's own place at the right of the center and faces west
      beats.push({
        step: "22", view: V.sanctuary,
        moves: turnWalkTurn("D", P.eastC, P.eastN, "W"),
        marks: [mk("D", "to D's own place, at the right of the center; faces west", { dur: 1.4 })],
      });
      // 23 and 24 happen together, so they share one beat. 23: T goes to the Sacristy Door, turns there toward the
      // altar and makes the profound bow, as at the entrance, and not at the center; goes through, leaves the thurible and the
      // boat on their stands, and comes back to the -Fer Seats at the crucifer's left. 24: as soon as T has passed S, at the
      // table, on the way out, S brings the altar book/binder to the altar and stands at C's left
      beats.push({
        step: ["23", "24"], view: V.sanctuary,
        moves: [
          mv("T", [[456, 233], [500, 234], [560, 222], P.sacDoor], { dur: 1.8, faceTo: "D" }),
          mv("T", [P.sacDoor, P.sacristyIn, P.sacristyOut], { t0: 3.4, hide: true }),
          // past the credence table, then down between the prayer desks and the seats, west of the crucifer, who stands at
          // the -Fer Seats (P.ferCr) until T is at the crucifer's left (ruling 409; until v32 T went round behind the kneeling
          // crucifer at x 590); once T is there, the crucifer steps forward and kneels at the prayer desk
          mv("T", [P.sacristyOut, P.sacristyIn, [586, 214], [584, 240], [584, 272], P.ferT], { t0: 5.4, show: true, face: "N" }),
          mv("Cr", [P.ferCr, P.ferDeskCr], { t0: 6.8, dur: 0.6, face: "N" }),
          mv("S", [P.bookTable, [476, 228], P.eastS], { t0: 1.5, face: "W" }),
        ],
        marks: [mk("T", "no bow at the center"), mk("T", "profound bow toward the altar, from the Sacristy Door", { t0: 2.0, dur: 1.2 }),
                mk("S", "as soon as T has passed: the altar book/binder to the altar; at C's left", { t0: 1.5, dur: 2.0 }),
                mk("T", "thurible and boat on their stands in the upper sacristy", { t0: 3.6, dur: 1.6 }),
                mk("T", "to the -Fer Seats, at the crucifer's left", { t0: 5.6, dur: 1.4 }),
                mk("Cr", "T at the crucifer's left: kneels at the prayer desk with the bells", { t0: 6.8, dur: 1.6 })],
      });
      beats.push({
        step: "24a", view: V.sanctuary,
        moves: [mv("C", [P.clearC, P.eastC], { dur: 0.6, face: "W" })],
        marks: [mk("C", "when T is out of the way and S has set the book: forward to the east center", { dur: 1.4 })],
      });
      beats.push({ step: ["25", "26", "27", "28", "29", "30"], view: V.chancel });
    } else {
      // 15: C moves to the southeast corner; the crucifer comes from the credence, from the south, and meets C there
      beats.push({
        step: "15", view: V.sanctuary,
        moves: [...turnWalkTurn("C", P.eastC, P.lavC, "S"),
                mv("Cr", [P.credW, [540, 234], [500, 242], P.lavCr], { t0: 0.2, face: "N" })],
        marks: [mk("C", "to the southeast corner of the altar", { dur: 1.2 }),
                mk(["C", "Cr"], "C faces south, the crucifer north", { t0: 1.4, dur: 1.2 })],
      });
      // 16 to 19 happen together, so they share one beat. 16: the washing; C returns to the east center, facing west.
      // 17: the crucifer returns the vessels to the credence and kneels at the prayer desk with the bells. 18: D stands
      // at D's own place meanwhile. 19: as soon as the washing is complete and the crucifer is returning, S brings the
      // altar book/binder from its table and stands at C's left
      beats.push({
        step: ["16", "17", "18", "19"], view: V.sanctuary,
        moves: [
          ...turnWalkTurn("C", P.lavC, P.eastC, "W", { t0: 1.4 }),
          mv("Cr", [P.lavCr, [500, 242], [540, 234], P.credW], { t0: 1.4, face: "S" }),
          mv("Cr", [P.credW, [582, 244], [576, 250], P.ferDeskCr], { after: true, wait: 0.6, face: "N" }),
          // S sets out as the washing ends and the crucifer goes back, and comes to C's left once C has passed it
          mv("S", [P.bookTable, [476, 228], P.eastS], { t0: 2.0, face: "W" }),
        ],
        marks: [mk("C", "washes and dries the hands", { dur: 1.3 }), mk("Cr", "pours; offers the towel", { dur: 1.3 }),
                mk("D", "at D's own place, at the right of the center, ready for C's return", { dur: 1.4 }),
                mk("C", "back to the east center, facing west", { t0: 1.4, dur: 1.4 }),
                mk("Cr", "vessels to the credence; kneels at the prayer desk with the bells", { t0: 2.4, dur: 1.6 }),
                mk("S", "as soon as the washing is done: the altar book/binder to the altar; at C's left", { t0: 2.0, dur: 2.0 })],
      });
      beats.push({ step: ["20", "21", "22", "23", "24", "25"], view: V.chancel });
    }
    return { cast, view: V.chancelPews, beats };
  }

  /* ------------------------------------------------------------ Section 4: the Great Thanksgiving */
  function greatThanksgiving() {
    // D and S stand turned slightly toward C, no more than 45 degrees (steps 2 and 3): drawn at 30 degrees in from west
    const inward = Math.PI / 6;
    const cast = {
      C: { role: "C", at: P.eastC, face: "W" }, D: { role: "D", at: P.eastN, face: "W" }, S: { role: "S", at: P.eastS, face: "W" },
      // the crucifer kneeling at the prayer desk, as Section 3 leaves the crucifer (build B1: S4 drew the crucifer at P.ferCr)
      Cr: { role: "Cr", at: P.ferDeskCr, face: "N" }, T: { role: "T", at: P.ferT, face: "N", incense: true },
      Tb1: { role: "Tb", at: P.torchSeat1, face: "S" }, Tb2: { role: "Tb", at: P.torchSeat2, face: "S" },
    };
    const beats = [];
    // I, steps 1 to 6: the places for the Sursum Corda. C at the center of the east side, facing west, in the position
    // of rest; D at C's right and S at C's left, each turned slightly toward C; the crucifer kneeling at the prayer desk
    // with the sanctus bells; T standing to the crucifer's left at the -Fer Seats; the torchbearers standing at the Torch Seats
    beats.push({
      step: ["1", "2", "3", "4", "5", "6"], view: V.chancel,
      moves: [turn("D", Math.PI / 2 - inward, { t0: 0.4, dur: 0.5 }), turn("S", Math.PI / 2 + inward, { t0: 0.4, dur: 0.5 })],
      marks: [mk("C", "center of the east side, facing west; position of rest", { dur: 1.8 }),
              mk(["D", "S"], "turned slightly toward C, no more than 45°", { t0: 0.4, dur: 1.8 }),
              mk("Cr", "kneels at the prayer desk with the sanctus bells", { t0: 1.2, dur: 1.8 }),
              mk("T", "stands to the left of the crucifer", { t0: 1.2, dur: 1.8, incense: true }),
              mk(["Tb1", "Tb2"], "stand at the Torch Seats", { t0: 1.2, dur: 1.8 })],
    });
    // II, step 8: the Sursum Corda
    beats.push({
      step: "8", view: V.chancel,
      marks: [mk("C", "“Lift up your hearts”: extends and slightly raises the hands", { dur: 1.6 }),
              mk("C", "“Let us give thanks…”: joins the hands at the breast", { t0: 1.6, dur: 1.6 })],
    });
    // III, steps 11 to 13: the Sanctus. All bow together, the torchbearers and T at their seats; the kneeling crucifer
    // does not bow and rings once at each "Holy"
    beats.push({
      step: ["11", "12", "13"], view: V.chancel,
      marks: [mk(["C", "D", "S", "T", "Tb1", "Tb2"], "profound bow from “Holy, holy, holy Lord” through “Hosanna in the highest”", { dur: 2.6 }),
              mk("Cr", "kneeling: no bow; rings once at each “Holy”; the bells back on the cushion after the third", { dur: 2.6 }),
              mk(["C", "D", "S", "T", "Tb1", "Tb2"], "stand erect for the Benedictus", { t0: 2.6, dur: 1.2 })],
    });
    // 14: the Benedictus. All sign themselves, beginning at "Blessed"; the kneeling servers sign as well
    beats.push({
      step: "14", view: V.chancel,
      marks: [mk(["C", "D", "S", "T", "Cr", "Tb1", "Tb2"], "sign of the cross, beginning at “Blessed”", { dur: 1.8 })],
    });
    // 15 (the scene of III): the torchbearers kneel after the Benedictus for the duration of the Eucharistic Prayer, and on
    // incense days T kneels at the -Fer Seats at the same moment. They kneel at the prayer desks before their seats, where
    // Section 5 finds them (P.torchDesk1 and 2; P.ferDeskT, at the crucifer's left): a step forward from where they stood
    // (build B1; S4 had them kneel where they stood, at the seats)
    beats.push({
      step: "15", view: V.chancel,
      moves: [mv("Tb1", [P.torchSeat1, P.torchDesk1], { dur: 0.6, face: "S" }), mv("Tb2", [P.torchSeat2, P.torchDesk2], { dur: 0.6, face: "S" }),
              mv("T", [P.ferT, P.ferDeskT], { dur: 0.6, face: "N", incense: true })],
      marks: [mk(["Tb1", "Tb2"], "kneel for the Eucharistic Prayer", { dur: 2 }),
              mk("T", "kneels at the -Fer Seats at the same moment", { dur: 2, incense: true })],
    });
    beats.push({ step: "16", view: V.chancel, marks: [mk("C", "returns to sustained orans", { dur: 1.6 })] });
    // VI.A and VI.B: the institution and the two elevations. C bows before each elevation; D and S bow during it, never with
    // C's bow; the crucifer rings while the bread or the cup is in the air and makes no bow. C holds the Host through the
    // bow, and the chalice, lifted a little from "Drink this, all of you," through the bow into the elevation (rulings 414
    // to 416); D and S rise when the bells stop (ruling 422.6)
    for (const [key, what, words, rise] of [
      ["bread", "the Host", "the words of institution; profound bow to the Host, still holding it in both hands over the altar", "rises and elevates the Host"],
      ["cup", "the chalice", "the chalice lifted a little at “Drink this, all of you”; the words; profound bow to the chalice, still holding it so", "rises and raises the chalice from there into the elevation"]]) {
      beats.push({
        step: key, view: V.chancel,
        marks: [mk("C", words, { dur: 1.6 }),
                mk("C", rise, { t0: 1.6, dur: 1.6 }),
                mk(["D", "S"], "profound bow; rise when the bells stop, as " + what + " is set down", { t0: 1.6, dur: 1.6 }),
                mk("Cr", "rings continuously while " + what + " is in the air; no bow", { t0: 1.6, dur: 1.6 })],
      });
    }
    // VI.D: the oblation. Prayers A, C, and EOW 1: the Supplices bow, C's alone; Prayers B and D: the Byzantine elevation
    beats.push({
      step: "supplices", view: V.chancel,
      marks: [mk("C", "Supplices: arms crossed over the breast, profound bow from the hips", { dur: 2 }),
              mk(["D", "S"], "stand, hands joined; no bow", { dur: 2 })],
    });
    beats.push({
      step: "byzantine", view: V.chancel,
      marks: [mk("C", "the pall off right before “offer” (Prayer B) or “offering” (Prayer D)", { dur: 1.2 }),
              mk("C", "at that word starts to take up the paten and chalice, crossing the arms: both raised, until the hands touch the shoulders, by “this bread and this wine” (B) or “this bread and this cup” (D), and not much before", { t0: 1.2, dur: 2.4 }),
              mk(["D", "S"], "stand at C's sides, hands joined", { dur: 3.6 })],
    });
    // VI.F: the people-epiclesis. All sign themselves with C, the kneeling acolytes included
    beats.push({
      step: "people-epiclesis", view: V.chancel,
      marks: [mk(["C", "D", "S", "T", "Cr", "Tb1", "Tb2"], "sign themselves with C", { dur: 1.8 })],
    });
    // VI.H: the elevation at the people's AMEN, in every prayer; the bells until C lowers the chalice and Host; then the bow,
    // which the next beat draws (IX, step 17)
    beats.push({
      step: "elevation", view: V.chancel,
      marks: [mk("C", "the five crosses finished: elevates the chalice and Host together as the people answer AMEN, and holds them up", { dur: 2 }),
              mk("Cr", "rings continuously from the elevation until C lowers the chalice and Host", { dur: 2.6 }),
              mk("C", "after the Great Amen: lowers and sets them down", { t0: 2, dur: 1.4 })],
    });
    // IX, steps 17 and 18: after the people's AMEN, C, D, and S bow, and C replaces the pall; the acolytes remain kneeling
    beats.push({
      step: ["17", "18"], view: V.chancel,
      marks: [mk(["C", "D", "S"], "profound bow after the AMEN", { dur: 1.6 }),
              mk("C", "replaces the pall", { t0: 1.6, dur: 1.2 }),
              mk(["T", "Cr", "Tb1", "Tb2"], "remain kneeling", { dur: 1.6 })],
    });
    return { cast, view: V.chancel, beats };
  }

  /* ------------------------------------------------------------ Section 5 */
  function section5() {
    // where everyone stands from the Great Amen: C at the east center; D and S at C's sides, turned in toward C (no more
    // than 45 degrees: Section 4, steps 2 and 3), by the 30 degrees Section 4 draws (build B1: S5 had 45); the acolytes
    // kneeling at their prayer desks
    const base = () => ({
      C: { role: "C", at: P.eastC, face: "W" },
      D: { role: "D", at: P.eastN, face: Math.PI / 2 - Math.PI / 6 },
      S: { role: "S", at: P.eastS, face: Math.PI / 2 + Math.PI / 6 },
      Cr: { role: "Cr", at: P.ferDeskCr, face: "N" },
      T: { role: "T", at: P.ferDeskT, face: "N", incense: true },
      Tb1: { role: "Tb", at: P.torchDesk1, face: "S" },
      Tb2: { role: "Tb", at: P.torchDesk2, face: "S" },
    });
    const ACOL = ["Cr", "T", "Tb1", "Tb2"];
    const out = {};

    /* ---------------------------------------------------------- 5.I: the Lord's Prayer (no one moves) */
    out["5.I"] = {
      cast: base(), view: V.chancel,
      beats: [
        { step: "1", view: V.chancel, marks: [mk(ACOL, "remain kneeling", { dur: 1.4 })] },
        { step: "2", view: V.chancel, marks: [mk("C", "opens the hands into the orans; bids the Lord's Prayer; in orans into the prayer", { dur: 1.8 })] },
        { step: "3", view: V.chancel,
          marks: [mk("C", "“Our Father,” alone; orans through the whole prayer", { dur: 1.8 }),
                  mk(["D", "S"].concat(ACOL), "all come in at “who art in heaven”", { t0: 1.2, dur: 1.6 })] },
        { step: "3a", view: V.chancel, marks: [mk(["D", "S"], "keep the inward turn toward C, no more than 45°", { dur: 1.8 })] },
      ],
    };

    /* ---------------------------------------------------------- 5.II: the fraction */
    const castII = Object.assign(base(), { LEM: { role: "LEM", at: P.lemPew, face: "E" } });
    out["5.II"] = {
      cast: castII, view: V.chancel,
      beats: [
        { step: "4", view: V.chancel, marks: [mk("C", "pall from the primary chalice to the upper right of the corporal", { dur: 1.8 })] },
        { step: "5", view: V.chancel, marks: [mk("C", "simple bow toward the Host, facing west")] },
        { step: "6", view: V.chancel, marks: [mk("C", "breaks the Host above the level of the chalice, over the paten", { dur: 1.8 })] },
        // 7 (ruling 485): the silence after the breaking, C holding the broken Host over the paten, the head not bowed;
        // at its end C lays the pieces down, which is the choir director's cue when "Christ our Passover" is sung alone
        { step: "7", view: V.chancel,
          marks: [mk("C", "silence: holds the broken Host over the paten; Galley's prayer said silently; does not bow the head", { dur: 2.2 }),
                  mk("C", "ends the silence: lays the pieces back on the paten, or into the bread bowl", { t0: 2.2, dur: 1.6 })] },
        { step: ["8", "8a"], view: V.chancel,
          marks: [mk("C", "the fraction anthem", { dur: 1.4 }), mk(ACOL, "rise at the beginning of the fraction anthem", { t0: 0.4, dur: 1.6 })] },
        // 9: during the fraction anthem, simultaneously. D: alms basins to the alms table on the way, then northeast through
        // the Gospel-side Choir Gate to the aumbry, and back to the altar with the aumbry ciboria.
        // S: the altar book/binder to its table; the secondary chalice from the credence; filled from the chalice cruet at the
        // altar, the cruet re-stoppered, the purificator over the chalice, and the chalice set left of the corporal; only then
        // the emptied cruet to the credence (ruling 418); back to the altar. The LEM comes up in front of the lectern.
        { step: "9", view: V.fraction5,
          moves: [
            mv("D", [P.eastN, [404, 226], P.almsTable], { dur: 0.8, face: "E" }),
            mv("D", toAumbry, { after: true, wait: 0.8, dur: 2.0, face: "N" }),
            mv("D", toAumbry.slice().reverse().slice(0, 5).concat([[398, 228], P.eastN]), { after: true, wait: 0.8, dur: 2.2, face: "W" }),
            mv("S", [P.eastS, [476, 228], P.bookTable], { dur: 0.7 }),
            mv("S", [P.bookTable, [502, 226], [540, 230], P.credence], { after: true, wait: 0.5, dur: 1.0, face: "S" }),
            mv("S", [P.credence, [540, 230], [500, 234], P.eastS], { after: true, wait: 0.6, dur: 1.2, face: "W" }),
            mv("S", [P.eastS, [500, 234], [540, 230], P.credence], { after: true, wait: 1.4, dur: 1.2, face: "S" }),
            mv("S", [P.credence, [540, 230], [500, 234], P.eastS], { after: true, wait: 0.4, dur: 1.2, face: "W" }),
            mv("LEM", [P.lemPew, [612, 452]].concat(pastLectern.slice().reverse().slice(1), [P.lemStep]), { t0: 0.3, dur: 3.2, face: "E" }),
          ],
          marks: [
            mk("C", "surveys the consecrated supply; nothing is consumed yet", { dur: 2 }),
            mk("C", "hands the wine cruets across to S", { t0: 3.9, dur: 1.2 }),
            mk("D", "alms basins to the alms table", { t0: 0.8, dur: 0.8 }),
            mk("D", "retrieves the aumbry ciboria", { t0: 3.6, dur: 1 }),
            mk("D", "reserved Hosts to the distribution supply; empty ciboria behind the Gospel-side altar candle", { t0: 6.6, dur: 1.8 }),
            mk("S", "altar book/binder to its table", { t0: 0.7, dur: 0.6 }),
            mk("S", "secondary chalice from the credence", { t0: 2.2, dur: 0.7 }),
            mk("S", "fills the secondary chalice; re-stoppers the cruet; purificator over the chalice; sets it left of the corporal", { t0: 4.0, dur: 1.4 }),
            mk("S", "only then the emptied cruet to the credence", { t0: 5.4, dur: 1.2 }),
            mk("S", "station cruet to the south side of the altar", { t0: 8.2, dur: 1.4 }),
            mk("LEM", "Single Cup Station in use: up in front of the lectern to the south end of the Subdeacon's Step", { t0: 0.3, dur: 3.2 }),
          ] },
      ],
    };

    /* ---------------------------------------------------------- 5.III: the Invitation and Communion */
    const castIII = Object.assign(base(), {
      D: { role: "D", at: P.eastN, face: "W" }, S: { role: "S", at: P.eastS, face: "W" },
      LEM: { role: "LEM", at: P.lemStep, face: "E" },
      CD: { role: "CD", at: P.choirDir, face: "W" },
    });
    // the communion party's stops on the south side: C before the LEM, S one place behind on the way down
    const cLem = [521, 302], sBehind = [521, 286], rowIn = [545, 284], sGate = [544, 206];
    // D and S wait at the pavement lights facing the altar, turned in toward the center at an angle (ruling 427.7), drawn
    // at 30 degrees, as Section 4's inward turn is drawn: D on the north side toward the south, S on the south toward the north
    const plTurn = Math.PI / 6, plFaceD = -Math.PI / 2 + plTurn, plFaceS = -(Math.PI / 2 + plTurn);
    out["5.III"] = {
      cast: castIII, view: V.chancel,
      beats: [
        { step: ["10", "11"], view: V.chancel,
          marks: [mk("C", "lifts the paten: “The Gifts of God for the People of God…”", { dur: 2 }),
                  mk("D", "lifts the primary chalice during the invitation", { t0: 0.3, dur: 1.7 })] },
        // 12 (ruling 474): one bow, the sign of the cross with the Host only
        { step: "12", view: V.chancel, marks: [mk("C", "one profound bow; the sign of the cross with the Host; consumes it; then drinks from the Chalice: no second bow, no sign with the Chalice", { dur: 2.2 })] },
        { step: "13", view: V.chancel,
          marks: [mk("D", "profound bow before receiving", { dur: 1 }), mk("C", "communes D: the bread, then the primary chalice", { t0: 1, dur: 1.6 })] },
        { step: "14", view: V.chancel,
          marks: [mk("S", "profound bow before receiving", { dur: 1 }), mk("C", "communes S: the bread, then the secondary chalice", { t0: 1, dur: 1.6 })] },
        // 15: D takes the one step down on the north side to the place before the Torch Seats; the choir director, who has
        // come out as the sacred ministers were communing, stands in line next to the crucifer; C, followed by S alone,
        // goes counterclockwise along the south side: first the LEM, at the south end of the Subdeacon's Step
        { step: "15", view: V.choir5,
          moves: [
            mv("CD", [P.choirDir, [510, 170], [528, 182], [544, 204], [566, 230], P.ferDeskCD], { dur: 2.2, face: "N" }),
            mv("D", [P.eastN, [398, 238], [372, 252], [350, 264], P.tbCommD], { dur: 1.4, face: "N" }),
            mv("C", [P.eastC, [448, 226], [476, 228]].concat(southToStep, [cLem]), { t0: 0.6, dur: 2.0, faceTo: "LEM" }),
            turn("S", "W", { t0: 0.2, dur: 0.4 }),       // S turns to the altar; C passes behind; then S follows
            mv("S", [P.eastS, [476, 232]].concat(southToStep.slice(0, 3), [sBehind]), { after: true, wait: 0.9, dur: 1.6, faceTo: "C" }),
            mv("C", [cLem, [534, 296], rowIn], { t0: 3.6, dur: 0.6, face: "S" }),
            mv("S", [sBehind, cLem], { t0: 3.6, dur: 0.4, faceTo: "LEM" }),
          ],
          marks: [mk("CD", "comes out as the sacred ministers are communing; stands in line next to the crucifer", { dur: 2.2 }),
                  mk("D", "one step down on the north side; waits in front of the Torch Seats", { dur: 1.6 }),
                  mk("S", "turns to the altar; C passes behind; then S follows", { t0: 0.2, dur: 1.4 }),
                  mk(["C", "S"], "counterclockwise along the south side", { t0: 1.6, dur: 1.4 }),
                  mk("C", "the Bread to the EM", { t0: 2.7, dur: 0.9 }), mk("S", "the Cup to the EM", { t0: 4.0, dur: 0.9 })] },
        // 15, continued: the LEM, having received first, at once takes the station cruet from the south side of the altar and
        // departs in front of the lectern (step 16); C and S go on to the -Fer Seats: T first, on incense days
        { step: "15", view: V.choir5,
          moves: [
            mv("S", [cLem, [534, 296], rowIn], { dur: 0.6, face: "S" }),
            mv("C", [rowIn, P.ferRowT], { dur: 0.4, face: "S" }),
            mv("C", [P.ferRowT], { after: true, dur: 1.2, incense: true }),
            mv("LEM", [P.lemStep, [508, 292], P.altarSouth], { t0: 0.4, dur: 0.8, face: "N" }),
            mv("LEM", [P.altarSouth, [500, 290], [526, 330]].concat(pastLectern), { after: true, wait: 0.8, dur: 2.0 }),
          ],
          marks: [mk("LEM", "re-stoppers the station cruet; takes it from the south side of the altar; out in front of the lectern (step 16)", { t0: 1.2, dur: 2.2 }),
                  mk("C", "the Bread to T", { t0: 0.5, dur: 1, incense: true })] },
        { step: "15", view: V.choir5,
          moves: [mv("C", [P.ferRowT, P.ferRowCr], { dur: 0.3, face: "S" }), mv("S", [rowIn, P.ferRowT], { dur: 0.4, face: "S" })],
          marks: [mk("C", "the Bread to the crucifer", { t0: 0.4, dur: 1 }), mk("S", "the Cup to T", { t0: 0.5, dur: 1, incense: true })] },
        { step: "15", view: V.choir5,
          moves: [mv("C", [P.ferRowCr, P.ferRowCD], { dur: 0.3, face: "S" }), mv("S", [P.ferRowT, P.ferRowCr], { dur: 0.3, face: "S" })],
          marks: [mk("C", "the Bread to the choir director", { t0: 0.4, dur: 1 }), mk("S", "the Cup to the crucifer", { t0: 0.5, dur: 1 })] },
        // those in choir: a handful line up at the Epistle-side Choir Gate, facing west, and receive there (drawn so);
        // a full choir is communed in its places, C and S going through it. Those who received at the -Fer
        // Seats (the LEM excepted, step 16) stay only until all there have received, the choir director
        // last (S's Cup, 0.4 to 1.4 s); they do not wait for the choir (ruling 488). Then the choir director goes back to
        // the console by the Epistle-side Choir Gate, between S and the Processional Cross Stand (drawn at [569, 192]) and
        // through the gate's south end, clear of C and S at the gate and of those in choir lined up there (the master names
        // no way past them), and the crucifer goes to the credence table area
        { step: "15", view: V.choir5,
          moves: [mv("C", [P.ferRowCD, [545, 228], [534, 206], P.gateS], { dur: 0.8, face: "E" }),
                  mv("S", [P.ferRowCr, P.ferRowCD], { dur: 0.3, face: "S" }),
                  mv("S", [P.ferRowCD, [545, 228], sGate], { after: true, wait: 1.0, dur: 0.5, faceTo: "C" }),
                  mv("CD", [P.ferDeskCD, [566, 226], [556, 200], [552, 182], [548, 166], [526, 150], P.choirDir], { t0: 1.5, dur: 2.0, face: "W" }),
                  mv("Cr", [P.ferDeskCr, [586, 248], [586, 236], P.crCred], { t0: 2.0, dur: 0.8, face: "N" })],
          marks: [mk("S", "the Cup to the choir director", { t0: 0.4, dur: 1 }),
                  mk(["T", "Cr", "CD"], "stay where they received only until all at the -Fer Seats have received; they do not wait for the choir", { t0: 0.4, dur: 1.1 }),
                  mk("C", "those in choir: a handful at the Epistle-side Choir Gate; a full choir, through the choir", { t0: 0.9, dur: 2 }),
                  mk("CD", "all at the -Fer Seats have received: back to the console by the Epistle-side Choir Gate, without waiting for the choir", { t0: 1.5, dur: 2.0 }),
                  mk("Cr", "to the credence table area, ready if more must be consecrated", { t0: 2.0, dur: 1.4 }),
                  mk("S", "the Cup to those in choir", { t0: 2.1, dur: 1 })] },
        // the sweep complete, those in choir communed as well: S back by the way they came, along the south side, to the
        // Epistle-side pavement light, facing the altar turned in toward the center at an angle (ruling 427.7). The
        // crucifer, already in the credence table area (P.crCred), is passed on the west
        { step: "15", view: V.choir5,
          moves: [mv("S", [sGate, [530, 222], [530, 288], [508, 312], P.plS], { dur: 1.8, face: plFaceS })],
          marks: [mk("S", "the sweep complete, those in choir communed as well: back by the way S came to the Epistle-side pavement light; waits turned in at an angle", { dur: 2.0 })] },
        // 15a: C on counterclockwise, round the east side and directly across to the north side, to the Torch Seats, where D
        // waits; the torchbearers step out from their stall in front of their kneelers, receive, and return to it
        { step: "15a", view: V.chancel,
          moves: [
            mv("C", [P.gateS, [508, 216], [470, 226], [438, 226], [400, 228], [380, 244], [356, 250], P.tbCommC], { dur: 2.6, face: "N" }),
            mv("Tb1", [P.torchDesk1, [292, 236], [318, 236], P.tbOut1], { t0: 1.4, dur: 1.0, face: "S" }),
            mv("Tb2", [P.torchDesk2, [298, 240], [322, 242], P.tbOut2], { t0: 1.7, dur: 1.0, face: "S" }),
            mv("Tb1", [P.tbOut1, [318, 236], [292, 236], P.torchDesk1], { after: true, wait: 2.6, dur: 1.0, face: "S" }),
            mv("Tb2", [P.tbOut2, [322, 242], [298, 240], P.torchDesk2], { after: true, wait: 2.6, dur: 1.0, face: "S" }),
          ],
          marks: [mk("C", "on round the east side and across to the Torch Seats", { dur: 2.4 }),
                  mk(["Tb1", "Tb2"], "step out in front of their kneelers", { t0: 1.4, dur: 1.2 }),
                  mk("C", "the Bread to the torchbearers", { t0: 2.7, dur: 1.1 }), mk("D", "the Cup to the torchbearers", { t0: 3.7, dur: 1.1 }),
                  mk(["Tb1", "Tb2"], "back to their stall", { t0: 5.0, dur: 1 })] },
        // 16: the LEM goes on to the Single Cup Station, in front of the sideboard between West Doors 1 and 2 (down the
        // south aisle and across the rear of the nave: the master names no route beyond the way past the lectern)
        { step: "16", viewFrom: V.chancel, view: V.rear5, pan: true,
          moves: [mv("LEM", southAisleToStation, { dur: 5.2, face: "N" }),
                  mv("LEM", [P.cupStation], { after: true, wait: 1.8, dur: 0.4, hide: true })],
          marks: [mk("LEM", "to the Single Cup Station at the rear of the nave", { dur: 3 }),
                  mk("LEM", "at the station, by the EM's own instructions; afterward the cruet to the side altar", { t0: 5.2, dur: 1.8 })] },
        // 17: C comes down the altar steps, on the north side, to the far south (lectern) end of the rail; S from the Epistle-side
        // pavement light to the lectern end behind C; D to the Gospel-side pavement light, facing the altar turned in toward
        // the center at an angle (ruling 427.7). No bow at these crossings
        { step: "17", view: V.chancel,
          moves: [
            mv("C", [P.tbCommC, [356, 276], [360, 300], [376, 336], [440, 346], [540, 350], P.railLectern], { dur: 2.8, face: "W" }),
            mv("D", [P.tbCommD, [356, 282], [362, 302], [378, 314], P.plN], { t0: 0.9, dur: 1.0, face: plFaceD }),
            mv("S", [P.plS, [540, 344], [590, 347]], { t0: 1.6, dur: 1.2, face: "W" }),
          ],
          marks: [mk(["C", "D", "S"], "no bow at these crossings", { t0: 0.4, dur: 1.6 }),
                  mk("D", "waits at the Gospel-side pavement light, turned in at an angle", { t0: 1.9, dur: 1.4 }),
                  mk("C", "to the far south (lectern) end of the rail", { t0: 1.4, dur: 1.4 }),
                  mk("S", "to the lectern end, behind C", { t0: 2.0, dur: 1.0 })] },
        // 18: C gives the bread northward from the lectern end; 19: after three or four, S begins the Cup from the lectern end
        // north to the center; D waits at the Gospel-side pavement light until C has given the bread to three or four on D's
        // half, from the center north (ruling 422.4: C passes the center at about 2.5 s and the fourth on D's half at about
        // 3.4 s), then the Cup from the center north to the pulpit end, behind C
        { step: "18", view: V.chancel,
          moves: [mv("C", [P.railLectern, [530, 356]], { dur: 1.6, face: "W" })],
          marks: [mk("C", "the Bread, from the lectern end northward", { dur: 1.6 })] },
        { step: "19", view: V.chancel,
          moves: [
            mv("C", [[530, 356], P.railPulpit], { dur: 5.0, face: "W" }),
            mv("S", [[590, 347], P.railLectern], { dur: 0.4, face: "W" }),
            mv("S", [P.railLectern, P.railCenterS], { after: true, dur: 3.0, face: "W" }),
            mv("D", [P.plN, P.railCenterN], { t0: 3.4, dur: 0.7, face: "W" }),
            mv("D", [P.railCenterN, [304, 356]], { after: true, wait: 0.2, dur: 2.6, face: "W" }),
          ],
          marks: [mk("S", "the Cup from the lectern end north to the center", { dur: 1.6 }),
                  mk("D", "waits at the Gospel-side pavement light until three or four on D's half have had the bread", { t0: 0.2, dur: 3.0 }),
                  mk("D", "then the Cup from the center north to the pulpit end", { t0: 3.4, dur: 1.6 }),
                  mk(["C", "D", "S"], "typewriter: back to the starting point for each further pass", { t0: 5.2, dur: 1.8 })] },
      ],
    };

    /* ---------------------------------------------------------- 5.IV: the ablutions */
    // from the end of the distribution (drawn as at the end of the first pass); the LEM is at the Single Cup Station
    // and the choir director, back at the console since step 15 (ruling 427.11), is not drawn
    const castIV = {
      C: { role: "C", at: P.railPulpit, face: "W" }, D: { role: "D", at: [304, 356], face: "W" }, S: { role: "S", at: P.railCenterS, face: "W" },
      Cr: { role: "Cr", at: P.crCred, face: "N" }, T: { role: "T", at: P.ferDeskT, face: "N", incense: true },
      Tb1: { role: "Tb", at: P.torchDesk1, face: "S" }, Tb2: { role: "Tb", at: P.torchDesk2, face: "S" },
    };
    const dChalice = [414, 289], sChalice = [460, 289];      // on the footpace, either side of C, to set the chalices down
    const crAltar = [398, 244];                               // the north end of the altar's east side, by the Gospel-side candle
    out["5.IV"] = {
      cast: castIV, view: V.chancel,
      beats: [
        // C to the footpace on the west side, facing east; D and S set their chalices on the altar and go round to the east
        // side, facing west (D by the north side and S by the south, each the side of their own place: the master names no side)
        { step: ["ablutions-places", "20"], view: V.chancel,
          moves: [
            mv("C", [P.railPulpit, [380, 340], [430, 330], [438, 310], P.footW], { dur: 1.8, face: "E" }),
            mv("D", [[304, 356], [370, 340], [406, 312], dChalice], { t0: 0.3, dur: 1.6, face: "E" }),
            mv("D", [dChalice, [398, 287], [389, 270], [389, 250], [398, 238], P.eastN], { after: true, wait: 0.8, dur: 1.4, face: "W" }),
            mv("S", [P.railCenterS, [470, 330], [462, 300], sChalice], { t0: 0.5, dur: 0.9, face: "E" }),
            mv("S", [sChalice, [478, 287], [487, 270], [487, 248], [478, 238], P.eastS], { after: true, wait: 0.8, dur: 1.2, face: "W" }),
          ],
          marks: [mk("C", "to the footpace on the west side; faces east", { dur: 1.8 }),
                  mk("S", "chalice and its purificator to the altar", { t0: 1.4, dur: 0.8 }),
                  mk("D", "chalice and its purificator to the altar", { t0: 1.9, dur: 0.8 }),
                  mk(["D", "S"], "around to the east side, facing west", { t0: 2.8, dur: 1.4 })] },
        // incense days: T to the upper sacristy while the ablutions proceed
        { step: "ablutions-thurifer", view: V.chancel,
          moves: [mv("T", [P.ferDeskT, [584, 250], [584, 232], [582, 214], P.sacristyIn, P.sacristyOut], { dur: 1.4, hide: true, incense: true })],
          marks: [mk("T", "to the upper sacristy: incense put on, without a blessing; no new coals", { dur: 2, incense: true })] },
        { step: "21", view: V.chancel,
          marks: [mk("D", "sets the two aumbry ciboria, from behind the Gospel-side altar candle, in front of C", { dur: 1.4 }),
                  mk("C", "paten and gluten-free vessel on the altar; loads the aumbry ciboria; consumes what will not be reserved", { t0: 1.4, dur: 2.4 })] },
        // 22: the crucifer comes up from the credence, behind D and S, takes the loaded ciboria, and goes by D's route at the
        // fraction to the aumbry, and comes back by the way behind the organ console and out by the Epistle-side Choir Gate
        // (aumbryToCred; ruling 420); S waits until the crucifer has come to the altar, so that their ways do not cross, then
        // takes the paten and vessels to the credence and brings back the water cruet (ruling 427.8). The reductions, in
        // which the Epistle-side torchbearer or D takes the ciboria (rulings 421, 423, and 427.6), are not drawn
        { step: "22", view: V.choir5,
          moves: [
            mv("Cr", [P.crCred, [540, 222], [500, 222], [440, 221], [404, 228], crAltar], { dur: 2.0, face: "W" }),
            mv("Cr", [crAltar, [392, 228]].concat(toAumbry), { after: true, wait: 0.8, dur: 2.0, face: "N" }),
            mv("Cr", aumbryToCred, { after: true, wait: 1.0, dur: 3.4, face: "N" }),
            mv("S", [P.eastS, [500, 234], [540, 230], P.credence], { t0: 2.1, dur: 1.2, face: "S" }),
            mv("S", [P.credence, [540, 230], [500, 234], P.eastS], { after: true, wait: 0.5, dur: 1.2, face: "W" }),
          ],
          marks: [mk("S", "waits until the crucifer has come to the altar", { dur: 2.0 }),
                  mk("Cr", "takes the loaded aumbry ciboria", { t0: 2.0, dur: 0.8 }),
                  mk("S", "paten, bread bowl, and gluten-free vessel to the credence", { t0: 2.7, dur: 1.1 }),
                  mk("S", "back with the water cruet", { t0: 4.5, dur: 1 }),
                  mk("Cr", "the reservation in the aumbry; no reverence there", { t0: 4.8, dur: 1 }),
                  mk("Cr", "back to the credence, behind the organ console and out by the Epistle-side Choir Gate", { t0: 5.8, dur: 2.0 })] },
        { step: "23", view: V.chancel, marks: [mk("C", "the secondary chalice consolidated into the primary", { dur: 1.8 })] },
        { step: "24", view: V.chancel,
          marks: [mk("S", "water into the secondary chalice", { dur: 1 }), mk("C", "swirls, consumes, wipes the inside", { t0: 0.9, dur: 1.4 })] },
        { step: "25", view: V.chancel,
          moves: [mv("S", [P.eastS, [500, 234], [540, 230], P.credence], { dur: 1.2, face: "S" }),
                  mv("S", [P.credence, [540, 230], [500, 234], P.eastS], { after: true, wait: 0.4, dur: 1.2, face: "W" })],
          marks: [mk("S", "cleansed secondary chalice to the credence; straight back; the water cruet stays on the altar", { dur: 2.8 })] },
        // 26 (ruling 466): if too much for C alone, D and S stay on the east side; the one C signs to (a glance and a slight
        // nod) takes up the primary chalice, turns to face the center, as at their own communion (D, on the north, facing
        // south; S, on the south, facing north), drinks, turns back, and sets the chalice down. D first; S, if still too much
        { step: "26", view: V.chancel,
          moves: [turn("D", "S", { t0: 1.4, dur: 0.4 }), turn("D", "W", { after: true, wait: 1.0, dur: 0.4 }),
                  turn("S", "N", { t0: 3.8, dur: 0.4 }), turn("S", "W", { after: true, wait: 1.0, dur: 0.4 })],
          marks: [mk("C", "consumes what remains in the primary chalice", { dur: 1.6 }),
                  mk("D", "if too much for C alone, at a sign from C: stays on the east side; takes up the chalice", { t0: 0.2, dur: 1.2 }),
                  mk("D", "turns to face the center (south); drinks", { t0: 1.4, dur: 1.4 }),
                  mk("D", "turns back; sets the chalice down", { t0: 2.8, dur: 1.0 }),
                  mk("S", "if still too much, at a like sign: the same, turning to face the center (north)", { t0: 3.8, dur: 1.8 })] },
        { step: "27", view: V.chancel,
          moves: [mv("S", [P.eastS, [500, 234], [540, 230], P.credence], { t0: 1.8, dur: 1.2, face: "S" }),
                  mv("S", [P.credence, [540, 230], [500, 234], P.eastS], { after: true, wait: 0.4, dur: 1.2, face: "W" })],
          marks: [mk("S", "water into the primary chalice", { dur: 1 }), mk("C", "swirls, consumes, wipes the inside", { t0: 0.9, dur: 1.4 }),
                  mk("S", "the water cruet to the credence, and back to the east side of the altar", { t0: 1.8, dur: 2.6 })] },
        { step: "28a", view: V.chancel, marks: [mk("C", "the chalice set down: no further gesture", { dur: 1.4 })] },
        { step: "28b", view: V.chancel,
          moves: [mv("C", [P.footW, [400, 290], [389, 272], [389, 248], [389, 222], [411, 216], P.sedC], { dur: 2.0, face: "W" })],
          marks: [mk("C", "around the north side to the sedilia; sits briefly", { dur: 2 })] },
      ],
    };

    /* ---------------------------------------------------------- 5.IV-A: re-covering and removal */
    const castIVA = {
      C: { role: "C", at: P.sedC, face: "W" }, D: { role: "D", at: P.eastN, face: "W" }, S: { role: "S", at: P.eastS, face: "W" },
      Cr: { role: "Cr", at: P.crCred, face: "N" }, T: { role: "T", at: P.sacristyOut, face: "W", hidden: true, incense: true },
      Tb1: { role: "Tb", at: P.torchDesk1, face: "S" }, Tb2: { role: "Tb", at: P.torchDesk2, face: "S" },
    };
    out["5.IV-A"] = {
      cast: castIVA, view: V.chancel,
      beats: [
        // 29: D re-covers at the center, where the corporal lies (the master does not say where D stands: drawn at the center,
        // since D "steps to C's right" when C comes back, step 31)
        { step: "29", view: V.chancel,
          moves: turnWalkTurn("D", P.eastN, P.eastC, "W"),
          marks: [mk("C", "sits at the sedilia", { dur: 1.4 }),
                  mk("D", "purificator, pall, and the folded corporal on the primary chalice", { t0: 1.4, dur: 2 })] },
        // 30: S takes the stack to the credence, brings the altar book/binder from its table, sets it where the corporal was, and stands
        // at C's left. S is at the east side of the altar, where step 27 left S. As S takes the stack, D steps to the
        // right of the center, to be at C's right (Section 5, step 31; ruling 422.2)
        { step: "30", view: V.chancel,
          moves: [
            mv("S", [P.eastS, [500, 234], [540, 230], P.credence], { t0: 0.6, dur: 1.2, face: "S" }),
            mv("S", [P.credence, [540, 230], [502, 226], P.bookTable], { after: true, wait: 0.4, dur: 0.9 }),
            mv("S", [P.bookTable, [476, 228], P.eastS], { after: true, wait: 0.4, dur: 0.6, face: "W" }),
            ...turnWalkTurn("D", P.eastC, P.eastN, "W", { t0: 0.6 }),
          ],
          marks: [mk("S", "the stack to the credence", { dur: 1.8 }),
                  mk("D", "as S takes the stack: steps to the right of the center, to be at C's right", { t0: 0.6, dur: 1.4 }),
                  mk("S", "the altar book/binder from its table to the altar, where the corporal was; stands at C's left", { t0: 2.3, dur: 2 })] },
      ],
    };

    /* ---------------------------------------------------------- 5.V: the post-communion prayer */
    const castV = {
      C: { role: "C", at: P.sedC, face: "W" }, D: { role: "D", at: P.eastN, face: "W" }, S: { role: "S", at: P.eastS, face: "W" },
      Cr: { role: "Cr", at: P.crCred, face: "N" }, T: { role: "T", at: P.sacristyOut, face: "W", hidden: true, incense: true },
      Tb1: { role: "Tb", at: P.torchDesk1, face: "S" }, Tb2: { role: "Tb", at: P.torchDesk2, face: "S" },
    };
    out["5.V"] = {
      cast: castV, view: V.chancel,
      beats: [
        // 31 (ruling 422.2): D stepped to the right of the center as S took the stack (5.IV-A, step 30); C, seeing D and S in
        // place, rises from the sedilia and steps to the east center, facing the people
        { step: "31", view: V.chancel,
          moves: [mv("C", [P.sedC, P.eastC], { t0: 0.4, dur: 0.7, face: "W" })],
          marks: [mk(["D", "S"], "D at the right of the center; S at the left, with the altar book/binder", { dur: 1.4 }),
                  mk("C", "seeing D and S in place: rises from the sedilia; to the east center, facing west; no bow", { t0: 0.4, dur: 1.4 })] },
        // 32: the torchbearers to their places by their lights, at the Torch Stands in the northeast corner
        { step: "32", view: V.chancel,
          moves: [mv("Tb1", [P.torchDesk1, [292, 236], [298, 220], P.torchStand1], { dur: 0.9, face: "E" }),
                  mv("Tb2", [P.torchDesk2, [298, 240], [310, 224], P.torchStand2], { t0: 0.3, dur: 0.9, face: "E" })],
          marks: [mk(["Tb1", "Tb2"], "to their places by their lights, at the Torch Stands", { dur: 1.6 })] },
        // incense days: T takes up the thurible and boat in the upper sacristy and comes to the credence table
        { step: "pc-thurifer", view: V.chancel,
          moves: [mv("T", [P.sacristyOut, P.sacristyIn, [582, 214], P.credence], { dur: 1.2, show: true, face: "N", incense: true })],
          marks: [mk("T", "thurible and boat to the credence table; stands there", { t0: 0.6, dur: 1.6, incense: true })] },
        { step: "33", view: V.chancel,
          marks: [mk("C", "when the music has ended: opens the hands, “Let us pray”; a short silence; “Eternal God,” alone; orans", { dur: 2.2 })] },
      ],
    };

    /* ---------------------------------------------------------- 5.VI: the blessing (no one moves) */
    const castVI = {
      C: { role: "C", at: P.eastC, face: "W" }, D: { role: "D", at: P.eastN, face: "W" }, S: { role: "S", at: P.eastS, face: "W" },
      Cr: { role: "Cr", at: P.crCred, face: "N" }, T: { role: "T", at: P.credence, face: "N", incense: true },
      Tb1: { role: "Tb", at: P.torchStand1, face: "E" }, Tb2: { role: "Tb", at: P.torchStand2, face: "E" },
    };
    out["5.VI"] = {
      cast: castVI, view: V.chancel,
      beats: [
        // 34 (ruling 483): all sign themselves but T, who holds the thurible and the boat
        { step: "34", view: V.chancel,
          marks: [mk("C", "the blessing: one sign of the cross over the people", { dur: 1.8 }),
                  mk(["D", "S", "Cr", "Tb1", "Tb2"], "sign themselves", { t0: 1.0, dur: 1.4 }),
                  mk("T", "holding the thurible and the boat: does not make the sign of the cross", { t0: 1.0, dur: 1.4, incense: true })] },
        { step: "34a", view: V.chancel,
          marks: [mk("D", "in Lent: “Bow down before the Lord”", { dur: 1.4 }), mk(["D", "S"], "in Lent: profound bow, held through the Amen", { t0: 1.2, dur: 1.4 })] },
      ],
    };

    /* ---------------------------------------------------------- 5.VII: the altar reverence */
    // 35: when the organ begins the final hymn, simultaneously: C says the Placeat and reverences the altar; S takes the altar
    // book to its table and comes back to C's left; T (incense days) leaves the credence first, round the south side of the
    // altar to the nave ahead of the crucifer; the crucifer, once T has cleared the south end of the altar, takes the cross
    // from its stand by the Sacristy Door to the rail entrance; the torchbearers take up their torches and come round by the
    // north side (their way out in Section 2) through the rail opening; all outside the rail, facing the altar
    out["5.VII"] = {
      cast: Object.assign({}, castVI), view: V.chancelPews,
      beats: [
        { step: "35", view: V.chancelPews,
          moves: [
            mv("S", [P.eastS, [476, 228], P.bookTable], { dur: 0.7 }),
            mv("S", [P.bookTable, [476, 228], P.eastS], { after: true, wait: 0.6, dur: 0.7, face: "W" }),
            mv("T", [P.credence, [540, 232], [521, 262], [521, 298], [500, 318], [452, 346], [440, 368], [439, 384], P.outT], { dur: 3.2, face: "E", incense: true }),
            mv("Cr", [P.crCred, P.crossStand], { t0: 1.4, dur: 0.5 }),
            mv("Cr", [P.crossStand, [535, 234], [521, 262], [521, 298], [500, 318], [452, 348], [440, 368], P.railOutC], { after: true, wait: 0.5, dur: 3.0, face: "E" }),
            mv("Tb1", [P.torchStand1, [340, 222], [356, 232], [356, 300], [396, 346], [430, 358], [436, 366], [436, 378], P.outTb1], { t0: 0.6, dur: 3.4, face: "E" }),
            mv("Tb2", [P.torchStand2, [350, 224], [368, 234], [368, 300], [410, 346], [446, 358], [440, 366], [440, 378], P.outTb2], { t0: 0.6, dur: 3.4, face: "E" }),
          ],
          marks: [mk("C", "once the altar book/binder is clear: the Placeat, said silently, in the profound bow at the middle of the altar", { t0: 0.7, dur: 1.9 }),
                  mk("C", "Form 1: kisses the altar cloth; Form 2: no kiss. Then upright, and the sign of the cross", { t0: 2.6, dur: 2 }),
                  mk("S", "the instant the organ begins: altar book/binder to its table; back to C's left", { dur: 2 }),
                  mk("T", "first, round the south side of the altar to the nave, ahead of the crucifer", { dur: 2.2, incense: true }),
                  mk(["Tb1", "Tb2"], "take up the torches; outside the rail, facing the altar", { t0: 0.6, dur: 2 }),
                  mk("Cr", "the cross from its stand; to the rail entrance and outside the rail", { t0: 1.4, dur: 2 })] },
        // 36: D leads C, D, and S round the north side of the altar to the pavement center: S - C - D, facing the altar
        { step: "36", view: V.chancelPews,
          moves: [
            mv("D", [P.eastN].concat(northToPav, [[444, 318], P.pavS]), { dur: 2.0, face: "E" }),
            mv("C", [P.eastC, [404, 236]].concat(northToPav.slice(1), [P.pavC]), { t0: 0.5, dur: 2.0, face: "E" }),
            mv("S", [P.eastS, [420, 230], [398, 238]].concat(northToPav.slice(1, 4), [P.pavN]), { t0: 1.0, dur: 2.0, face: "E" }),
          ],
          marks: [mk("D", "leads round the north side of the altar", { dur: 1.6 }),
                  mk(["S", "C", "D"], "S–C–D at the pavement center, facing the altar", { t0: 3.0, dur: 1.6 })] },
      ],
    };

    /* ---------------------------------------------------------- 5.VIII: the retiring procession */
    const castVIII = {
      C: { role: "C", at: P.pavC, face: "E" }, D: { role: "D", at: P.pavS, face: "E" }, S: { role: "S", at: P.pavN, face: "E" },
      Cr: { role: "Cr", at: P.railOutC, face: "E" }, T: { role: "T", at: P.outT, face: "E", incense: true },
      Tb1: { role: "Tb", at: P.outTb1, face: "E" }, Tb2: { role: "Tb", at: P.outTb2, face: "E" },
    };
    // a turn by the right, from facing east to facing west (through south: east is up the page, south to the right)
    const byRight = (who, o) => [turn(who, "S", Object.assign({ dur: 0.35 }, o || {})), turn(who, "W", { after: true, dur: 0.35 })];
    const byLeft = (who, o) => [turn(who, "N", Object.assign({ dur: 0.35 }, o || {})), turn(who, "W", { after: true, dur: 0.35 })];
    out["5.VIII"] = {
      cast: castVIII, view: V.chancelPews,
      beats: [
        { step: "37", view: V.chancelPews, marks: [mk("T", "in the nave ahead of the crucifer, facing east", { dur: 1.6, incense: true })] },
        { step: "38", view: V.chancelPews,
          marks: [mk(["C", "D", "S"], "profound bow together", { dur: 1.4 }), mk("T", "profound bow", { dur: 1.4, incense: true })] },
        { step: "39", view: V.chancelPews, marks: [mk(["Cr", "Tb1", "Tb2"], "virtual bow", { dur: 1.4 })] },
        // 40: C turns around to the right; the torches toward the center; the crucifer to the right. D and S turn with C,
        // toward the center line, and T, on the center line, turns to the right as C turns (ruling 422.8; the rule of
        // Section 0, Intentionality of Movement), waits a moment, and sets out (ruling 475): T does not wait on the cross
        // and torches turning. The moment is the pause between this beat and the next
        { step: "40", view: V.chancelPews,
          moves: [...byRight("C"), ...byRight("Cr"), ...byRight("Tb1"), ...byLeft("Tb2"),
                  ...byRight("S", { t0: 0.1 }), ...byLeft("D", { t0: 0.1 }), ...byRight("T", { incense: true })],
          marks: [mk("C", "turns around to the right", { dur: 1.2 }), mk(["Tb1", "Tb2"], "turn toward the center", { dur: 1.2 }),
                  mk("Cr", "turns to the right", { dur: 1.2 }),
                  mk(["D", "S"], "turn with C, toward the center line", { dur: 1.2 }), mk("T", "turns as C turns; waits a moment", { dur: 1.2, incense: true })] },
        // 41 and 42: out by the entry route, down the center aisle and through West Door 2, in the order T (incense days),
        // crucifer, torches, S, D, C; T goes straight down to the lower sacristy from the narthex stairs (not on the plan)
        { step: ["41", "42"], viewFrom: V.chancelPews, view: V.rear5, pan: true,
          moves: [
            mv("T", [P.outT, [440, 440], [440, 1028], P.nxT], { dur: 7, incense: true }),
            mv("T", [P.nxT], { after: true, dur: 0.4, hide: true, incense: true }),
            mv("Cr", [P.railOutC, [440, 430], [440, 1028], P.nxCr], { t0: 0.2, dur: 7, face: "W" }),
            mv("Tb1", [P.outTb1, [426, 430], [426, 1028], P.nxTb1], { t0: 0.3, dur: 7, face: "W" }),
            mv("Tb2", [P.outTb2, [454, 430], [454, 1028], P.nxTb2], { t0: 0.3, dur: 7, face: "W" }),
            mv("S", [P.pavN, [430, 346], [440, 384], [440, 1028], P.nxS], { t0: 0.6, dur: 7.4, face: "W" }),
            mv("D", [P.pavS, [448, 350], [440, 390], P.lastPewD], { t0: 0.9, dur: 4.2, face: "W" }),
            mv("C", [P.pavC, [439, 360], P.lastPewC], { t0: 1.3, dur: 4.1, face: "W" }),
          ],
          marks: [mk("T", "a moment after turning as C turns: sets out, leading", { dur: 2, incense: true }),
                  mk("Cr", "out at the head, following T at the spacing on incense days", { dur: 2 }),
                  mk(["Tb1", "Tb2", "S", "D", "C"], "out by the entry route", { dur: 2 }),
                  mk("T", "at the narthex stairs: straight down to the lower sacristy", { t0: 6.6, dur: 1.6, incense: true })] },
        { step: "43", view: V.rear5,
          moves: [turn("D", "E", { t0: 1.8, dur: 0.6 }), turn("C", "E", { t0: 1.8, dur: 0.6 })],
          marks: [mk(["D", "C"], "stop at the last pew until the end of the hymn", { dur: 1.8 }),
                  mk(["D", "C"], "for the dismissal: turn and face the people", { t0: 1.8, dur: 1.0 }),
                  mk("D", "after the hymn: the dismissal, from the rear of the nave", { t0: 2.8, dur: 1.8 })] },
        // 44: S goes out with the servers and sees them through: the torchbearers to the Columbarium; the crucifer takes
        // the cross back up to its stand (by a way the plan does not show)
        { step: "44", view: V.rear5,
          moves: [mv("Tb1", [P.nxTb1, [520, 1072], P.columbarium], { dur: 1.8, face: "E" }),
                  mv("Tb2", [P.nxTb2, [530, 1084], [622, 1076]], { t0: 0.2, dur: 1.8, face: "E" }),
                  mv("Cr", [P.nxCr], { t0: 1.6, dur: 0.4, hide: true })],
          marks: [mk("S", "sees the servers through what follows", { dur: 2.2 }),
                  mk(["Tb1", "Tb2"], "to the Columbarium: torches out and put away", { t0: 0.4, dur: 1.8 }),
                  mk("Cr", "the processional cross back up to its stand, and the bells and their cushion back behind the kneeler", { dur: 1.6 })] },
      ],
    };

    return out;
  }

  window.CUSTOMARY_SCENES = {
    "1.A": entrance(true),
    "1.B": entrance(false),
    "2.A": gospel(true),
    "2.B": gospel(false),
    "2.C": sermonToPeace(),
    "3.A": offertory(true),
    "3.B": offertory(false),
    "4.A": greatThanksgiving(),
    ...section5(),
  };
  window.CUSTOMARY_PLACES = P;
})();
