"use strict";

const tableRunKey = "class-presentation-chemistry-lab-table-run";
const tableArchiveKey = "class-presentation-chemistry-lab-completed-runs";
const tableArt = "previews/table-art/";
const placementTargets = [
  ["left", "Left cartridge dock"], ["right", "Right cartridge dock"],
  ["stand", "Ring stand spot"], ["clamp", "Clamp mount"],
  ["condenser", "Condenser mount"], ["connector", "Faucet connector"],
  ["inlet-faucet", "Inlet hose at faucet"], ["inlet-condenser", "Inlet hose at condenser"],
  ["outlet", "Return hose at condenser"], ["beaker", "Collection beaker spot"]
];
const coolingPieces = ["stand", "clamp", "condenser", "connector", "inlet", "outlet"];
const pieceRequirements = {
  stand: "ring-stand", clamp: "utility-clamp", condenser: "condenser",
  connector: "connectors", inlet: "tubing", outlet: "tubing", beaker: "beaker"
};
const inletFromCondenser = "C 882,545 935,704 1118,704";
const inletToFaucet = "C 1232,704 1411,638 1441,561";
const presets = [[2, 1], [4, 1]];
const warningSegments = [
  "The chamber shown here is hypothetical and exists only in this simulation. In a real lab, a hydrogen–oxygen mixture can burn extremely rapidly in a reaction called a deflagration. The sudden rise in pressure can rupture the vessel and send broken glass flying.",
  "Flying glass might cause cuts and eye injuries, flames and hot gases might cause severe burns, and the blast might damage hearing.",
  "This warning will only appear once per experiment run."
];
let tableRun = readTableData(tableRunKey, newTableRun());
if (tableRun.pieces.h2 && !tableRun.pieces.left) tableRun.pieces.left = "hydrogen-cartridge";
if (tableRun.pieces.o2 && !tableRun.pieces.right) tableRun.pieces.right = "oxygen-cartridge";
let tableArchive = readTableData(tableArchiveKey, {});
let tablePanels = { instructions: false, notebook: false };

function newTableRun() {
  return { pieces: {}, tap: false, warningSeen: false, trials: [], pendingInputs: [0, 0], prediction: "",
    reset: false, rinsed: {}, returned: false, resultView: "", notebookRows: null, manualNotebook: true };
}

function readTableData(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}

function writeTableData(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; }
  catch { return false; }
}

function resetTableRun() {
  returnTableEquipment();
  tableRun = newTableRun();
  tablePanels = { instructions: false, notebook: false };
  writeTableData(tableRunKey, tableRun);
}

function quantityOnTable(requirement) {
  return Object.values(tableEquipment ?? {}).filter(({stack}) =>
    stack.id === requirement.id &&
    (!requirement.variation || stack.variation === requirement.variation) &&
    (!requirement.sizes || requirement.sizes.includes(stack.size))
  ).length;
}

function moveToTable(piece, value, stack) {
  tableEquipment ??= {};
  tableEquipment[piece] = {value, stack: {...stack, count: 1}};
  tableRun.pieces[piece] = value;
  tableRun.layoutCleared = false;
  if (--stack.count === 0) inventory.splice(inventory.indexOf(stack), 1);
}

function returnTableEquipment(message = "Equipment returned to the Backpack.") {
  if (!Object.keys(tableEquipment ?? {}).length) return;
  for (const {stack} of Object.values(tableEquipment)) {
    const existing = inventory.find(item => keyOf(item) === keyOf(stack));
    if (existing) existing.count++;
    else inventory.push(stack);
  }
  tableEquipment = {};
  commit(message);
}

function restoreTableEquipment() {
  if (!activeExperiment || phase === "Setup") return;
  if (tableEquipment === null) {
    // Earlier versions drew the equipment on the table but left it in the Backpack.
    const previous = tableRun.pieces;
    tableRun.pieces = {};
    tableEquipment = {};
    if (!tableRun.returned) for (const [piece, value] of Object.entries(previous)) {
      const id = piece === "left" || piece === "right" ? value : pieceRequirements[piece];
      const requirement = requirements.find(entry => entry.id === id);
      if (!requirement) continue;
      const stack = inventory.find(item => item.id === id &&
        (!requirement.variation || item.variation === requirement.variation) &&
        (!requirement.sizes || requirement.sizes.includes(item.size)));
      if (stack) moveToTable(piece, value, stack);
    }
    commit("");
  } else {
    tableRun.pieces = Object.fromEntries(Object.entries(tableEquipment).map(([piece, {value}]) => [piece, value]));
  }
}

function isExperimentCompleted(id) {
  return Boolean(tableArchive[id]?.length);
}

function updateTable(focusId) {
  writeTableData(tableRunKey, tableRun);
  renderActivity(false);
  if (focusId) get(focusId)?.focus();
}

const cleanupWetItems = [
  {id: "beaker", label: "Beaker", rinse: true},
  {id: "condenser", label: "Liebig condenser", rinse: true},
  {id: "tubing", label: "Flexible tubing", quantity: 2},
  {id: "connectors", label: "Straight connector"}
];

const cleanupEquipmentIds = ["matches", "ring-stand", "utility-clamp"];

function cleanupSafetyIds() {
  const apron = "lab-apron";
  return worn.has(apron) || quantityInBackpack({id: apron}) || tableRun.cleanupReturns?.[apron]
    ? safetyDisplayIds : safetyIds;
}

function cleanupComplete() {
  return !tableRun.tap && !tableRun.sinkItem &&
    cleanupWetItems.every(({id, quantity = 1}) => tableRun.racked?.[id] >= quantity) &&
    [...gasIds, ...cleanupEquipmentIds, ...cleanupSafetyIds()].every(id =>
      tableRun.cleanupReturns?.[id] && !worn.has(id));
}

function cleanupReturnCards(ids, destination) {
  const grid = element("div", "supply-grid");
  for (const id of ids) {
    const entry = byId.get(id);
    const done = Boolean(tableRun.cleanupReturns?.[id]);
    const card = button("", "supply-card cleanup-return-card");
    card.disabled = done;
    card.append(artwork(entry.art), element("strong", "", entry.name),
      element("span", "", done ? "Returned" : worn.has(id) ? "Remove before returning" : "Drop here to return"));
    card.setAttribute("aria-label", entry.name + (done ? " returned" : " return slot"));
    const matches = key => inventory.some(stack => stack.id === id && keyOf(stack) === key);
    const place = key => {
      if (!matches(key)) return announce("Select " + entry.name + " from the Backpack.");
      if (returnOne(key, id, destination)) renderActivity(false);
    };
    card.onclick = () => place(returning);
    card.ondragover = event => {
      if (!matches(dragging)) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = "move";
      card.classList.add("return-target");
    };
    card.ondragleave = event => {
      if (!card.contains(event.relatedTarget)) card.classList.remove("return-target");
    };
    card.ondrop = event => {
      event.preventDefault();
      card.classList.remove("return-target");
      place(dragging);
      dragging = null;
    };
    grid.append(card);
  }
  return grid;
}

function cleanupRackChecklist() {
  const list = element("ul", "checklist");
  for (const {id, label, quantity = 1} of cleanupWetItems) {
    const racked = tableRun.racked?.[id] ?? 0;
    const row = element("li", racked === quantity ? "done" : "");
    const mark = element("input", "checklist-box");
    mark.type = "checkbox";
    mark.disabled = true;
    mark.checked = racked === quantity;
    const text = label + " · " + racked + " of " + quantity + " on drying rack";
    mark.setAttribute("aria-label", text);
    row.append(mark, element("span", "", text));
    list.append(row);
  }
  for (const id of [...gasIds, ...cleanupEquipmentIds, ...cleanupSafetyIds()]) {
    const complete = Boolean(tableRun.cleanupReturns?.[id]) && !worn.has(id);
    const label = byId.get(id).name + " · " + (complete ? "Returned" : "Still to return");
    const row = element("li", complete ? "done" : "");
    const mark = element("input", "checklist-box");
    mark.type = "checkbox";
    mark.disabled = true;
    mark.checked = complete;
    mark.setAttribute("aria-label", label);
    row.append(mark, element("span", "", label));
    list.append(row);
  }
  return sectionWithHeading("Cleanup checklist", list);
}

function tableInstructions(stage) {
  const guide = element("div", "table-guide");
  const sections = stage === "Cleanup" ? [
    ["Rinse and dry", [
      ["Open the sink close-up", "Click the sink on the Table, then turn on the faucet."],
      ["Rinse the beaker and condenser", "Drag each item from the Backpack into the running water. Move the rinsed item directly from the sink to the drying rack."],
      ["Put wet equipment on the drying rack", "Drag the rinsed beaker and condenser, both hoses, and the straight connector onto the rack. The hoses and connector can go straight onto the rack."],
      ["Turn off the faucet", "Leave wet equipment on the rack to air-dry. Once dry, put it away as directed by your teacher."]
    ]],
    ["Return dry equipment and supplies", [
      ["Return the cartridges", "Drag hydrogen and oxygen from the Backpack into their matching slots in the Instructions."],
      ["Return dry apparatus to Equipment", "Close the Table, open Equipment, and return matches, the stand, and the clamp to their matching cards."],
      ["Return safety equipment to Safety", "Remove goggles, gloves, and earplugs using the lab controls. Return them and the fire extinguisher in Safety. If you took an apron, return it too."],
      ["End the experiment", "Once the checklist is complete, use End experiment in the Experiment section."]
    ]]
  ] : [
    ["Assemble the virtual table", [
      ["Dock the gas cartridges.", "Place hydrogen and oxygen in the two docks on either side of the virtual chamber. Either cartridge fits either dock."],
      ["Mount the Liebig condenser.", "Place the stand on the table, attach the clamp to the stand, then drop the condenser onto the clamp jaws."],
      ["Fit the faucet connector.", "Drop the straight connector onto the faucet spout."],
      ["Attach both hoses.", "The inlet hose connects the faucet connector to the condenser. You can attach it from either end once that end is in place. The return hose runs from the condenser to the sink. Attach it after mounting the condenser."],
      ["Place the beaker.", "Set it beneath the condenser outlet at the collection spot."],
      ["Start the cooling water.", "Once both hoses are connected, click the faucet lever. The hoses and condenser jacket turn light blue when water circulates. Close the faucet before moving any cooling parts."]
    ], true],
    ["Run a trial", [
      ["Inspect the equipment", "Once the table is assembled, click the chamber, condenser, or beaker for a close-up. Use Molecule view to turn the overlay on or off."],
      ["Set gas inputs", "After assembling the table, click either cartridge. The left arrow decreases its amount by 0.01 mol and the right arrow increases it by 0.01 mol. Both cartridges start at 0.00 mol. Set each gas above zero to run a trial, up to 0.10 mol."],
      ["Notebook → Predictions", "The first two rows give suggested gas amounts. Set both amounts with the cartridge knobs. Use Add custom trial to record another mixture you want to study. Enter its starting amounts and your prediction, then close the panels."],
      ["Start the virtual reaction", "With cooling water circulating, open the virtual chamber close-up and drag Matches from the Backpack onto the glass inside that window."],
      ["Review the results", "Inspect the virtual chamber, the condenser, and the beaker to see what changed. Record the water formed and gases left over in the Notebook’s Observations table."],
      ["Reset experiment", "Empty the apparatus and set both gas amounts to zero. Your setup and Notebook entries stay in place. Turn the faucet back on before the next trial."],
      ["Finish experiment", "After your final trial, select Reset experiment and Clear table layout. Then select Finish experiment to begin Cleanup."]
    ]]
  ];
  for (const [heading, steps, assembly] of sections) {
    const group = element("section");
    const list = element("ol");
    for (const [label, text] of steps) {
      const step = element("li");
      step.append(element("strong", "", label), (assembly ? " " : " — ") + text);
      list.append(step);
    }
    group.append(element("h3", "", heading));
    if (assembly) {
      const intro = element("p", "", "Drag each item from the ");
      intro.append(element("strong", "", "Backpack"), " to its matching spot on the table.");
      group.append(intro);
    }
    group.append(list);
    guide.append(group);
  }
  if (stage === "Cleanup" && phase === "Cleanup") {
    guide.append(sectionWithHeading("Return the gas cartridges", cleanupReturnCards(gasIds, "instructions")),
      cleanupRackChecklist());
  }
  return sectionWithHeading(stage + " instructions", guide);
}

function mol(hundredths) {
  return (hundredths / 100).toFixed(Number.isInteger(hundredths) ? 2 : 3) + " mol";
}

function modelTrial(h2, o2) {
  const extent = Math.min(h2 / 2, o2);
  return { water: 2 * extent, h2Left: h2 - 2 * extent, o2Left: o2 - extent };
}

function workAction(label, id, handler, disabled = false, primary = false) {
  const control = action(label, handler, primary);
  control.id = id;
  control.disabled = disabled;
  return control;
}

function coolingReady() {
  return coolingPieces.every(id => tableRun.pieces[id]);
}

function tablePlacement(target, stack) {
  const pieces = tableRun.pieces;
  if (!stack || phase !== "Experiment" || tablePanels.instructions || tablePanels.notebook) return null;
  if (target === "left" || target === "right") {
    if (!gasIds.includes(stack.id) || pieces[target] || [pieces.left, pieces.right].includes(stack.id)) return null;
    return { piece: target, value: stack.id };
  }
  const piece = target.startsWith("inlet-") ? "inlet" : target;
  if (pieces[piece] || stack.id !== pieceRequirements[piece]) return null;
  const requirement = requirements.find(entry => entry.id === stack.id && !entry.wear);
  if (requirement?.variation && requirement.variation !== stack.variation) return null;
  if (requirement?.sizes && !requirement.sizes.includes(stack.size)) return null;
  if (piece === "clamp" && !pieces.stand) return null;
  if ((piece === "condenser" || piece === "outlet" || target === "inlet-condenser") &&
      !(piece === "condenser" ? pieces.clamp : pieces.condenser)) return null;
  if (target === "inlet-faucet" && !pieces.connector) return null;
  if (tableRun.tap && ["connector", "inlet", "outlet"].includes(piece)) return null;
  return { piece, value: target };
}

function highlightTableSpots(key) {
  const stack = inventory.find(item => keyOf(item) === key);
  for (const [target] of placementTargets) {
    get("drop-" + target)?.classList.toggle("available-spot", Boolean(tablePlacement(target, stack)));
  }
}

function tableLayer(src, cls = "") {
  const pic = element("img", cls);
  pic.src = tableArt + src;
  pic.alt = "";
  pic.draggable = false;
  return pic;
}

function hoseLayer(route, flowing) {
  const ns = "http://www.w3.org/2000/svg";
  const layer = document.createElementNS(ns, "svg");
  layer.setAttribute("class", flowing ? "bench-hose flowing" : "bench-hose");
  layer.setAttribute("viewBox", "0 0 1649 954");
  layer.setAttribute("aria-hidden", "true");
  for (const finish of ["edge", "body", "shine"]) {
    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", route);
    path.setAttribute("class", finish);
    layer.append(path);
  }
  return layer;
}

const litMatchArt = new Image();
litMatchArt.src = tableArt + "lit-match.png";

function setLitMatchDragImage(transfer) {
  if (!litMatchArt.naturalWidth) return;
  const preview = element("canvas", "match-drag-image");
  preview.width = 80;
  preview.height = Math.round(preview.width * litMatchArt.naturalHeight / litMatchArt.naturalWidth);
  const ink = preview.getContext("2d");
  if (!ink) return;
  ink.drawImage(litMatchArt, 0, 0, preview.width, preview.height);
  document.body.append(preview);
  // Put the pointer over the match head so it lines up with the chamber drop target.
  transfer.setDragImage(preview, Math.round(preview.width * .14), Math.round(preview.height * .46));
  requestAnimationFrame(() => preview.remove());
}

function ignitionBlocker() {
  if (phase !== "Experiment" || tablePanels.instructions || tablePanels.notebook || tablePanels.cartridge)
    return "Close the open panels before starting the virtual trial.";
  if (tableRun.trials.length && !tableRun.warningSeen) return "View the safety warning to continue.";
  if (!coolingReady() || !tableRun.tap) return "Turn on cooling water and complete the cooling loop first.";
  if (!["left", "right", "beaker"].every(id => tableRun.pieces[id]) ||
      !requirements.every(entry => remainingQuantity(entry) === 0))
    return "Finish setting up the virtual table and collect the required supplies.";
  if (cartridgeInputs().some(dose => dose <= 0)) return "Set both cartridge amounts above 0.00 mol with the knobs.";
  return "";
}

function isMatchStack(key) {
  return inventory.some(stack => stack.id === "matches" && keyOf(stack) === key);
}

function turnCartridge(index, step) {
  const inputs = [...cartridgeInputs()];
  const dose = inputs[index] + step;
  if (dose < 0 || dose > 10) return;
  inputs[index] = dose;
  tableRun.pendingInputs = inputs;
  delete tableRun.selectedRow;
  updateTable(step < 0 ? "dose-decrease" : "dose-increase");
}

function cartridgeReadout(crop, display, dose, label) {
  const readout = element("span", "cartridge-readout");
  if (label) {
    readout.setAttribute("role", "img");
    readout.setAttribute("aria-label", label + " " + mol(dose));
  } else {
    readout.setAttribute("aria-hidden", "true");
  }
  const [x, y, right, bottom] = crop;
  const [left, top, edge, base] = display;
  readout.style.left = 100 * (left - x) / (right - x) + "%";
  readout.style.top = 100 * (top - y) / (bottom - y) + "%";
  readout.style.width = 100 * (edge - left) / (right - x) + "%";
  readout.style.height = 100 * (base - top) / (bottom - y) + "%";

  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 66 24");
  svg.setAttribute("aria-hidden", "true");
  const segments = [
    "M3 1H11L13 3L11 5H3L1 3Z",
    "M11 5L13 3L15 5V10L13 12L11 10Z",
    "M11 14L13 12L15 14V19L13 21L11 19Z",
    "M3 19H11L13 21L11 23H3L1 21Z",
    "M0 14L2 12L4 14V19L2 21L0 19Z",
    "M0 5L2 3L4 5V10L2 12L0 10Z",
    "M4 10H11L13 12L11 14H4L2 12Z"
  ];
  const litSegments = ["012345", "12", "01643", "01236", "1256", "05623", "056234", "012", "0123456", "012356"];
  const digits = (dose / 100).toFixed(2).replace(".", "");
  for (const [index, digit] of [...digits].entries()) {
    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", [...litSegments[Number(digit)]].map(segment => segments[segment]).join(" "));
    path.setAttribute("transform", "translate(" + [1, 21, 38][index] + " 0)");
    svg.append(path);
  }
  const point = document.createElementNS(ns, "circle");
  point.setAttribute("cx", "18");
  point.setAttribute("cy", "21");
  point.setAttribute("r", "1.6");
  const unit = document.createElementNS(ns, "text");
  unit.setAttribute("x", "54");
  unit.setAttribute("y", "21.5");
  unit.setAttribute("font-size", "8");
  unit.textContent = "mol";
  svg.append(point, unit);
  readout.append(svg);
  return readout;
}

// Coordinates are in the chamber close-up's 305 × 363 artwork crop.
const chamberMoleculeSpeed = 15; // Artwork units per second.
const chamberBounds = {left: 22, right: 276, top: 90, bottom: 306};

function advanceChamberMolecules(particles, seconds) {
  const {left, right, top, bottom} = chamberBounds;
  for (const particle of particles) {
    particle.x += particle.vx * seconds;
    particle.y += particle.vy * seconds;
  }
  for (const [index, a] of particles.entries()) {
    for (let other = index + 1; other < particles.length; other++) {
      const b = particles[other];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const distance = Math.hypot(dx, dy);
      const contact = a.radius + b.radius;
      if (distance >= contact) continue;
      const nx = distance ? dx / distance : 1;
      const ny = distance ? dy / distance : 0;
      const gap = (contact - distance) / 2;
      a.x -= nx * gap;
      a.y -= ny * gap;
      b.x += nx * gap;
      b.y += ny * gap;
      const closing = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
      if (closing <= 0) continue;
      a.vx -= closing * nx;
      a.vy -= closing * ny;
      b.vx += closing * nx;
      b.vy += closing * ny;
    }
  }
  for (const particle of particles) {
    const {radius} = particle;
    if (particle.x < left + radius) particle.vx = Math.abs(particle.vx);
    if (particle.x > right - radius) particle.vx = -Math.abs(particle.vx);
    if (particle.y < top + radius) particle.vy = Math.abs(particle.vy);
    if (particle.y > bottom - radius) particle.vy = -Math.abs(particle.vy);
    particle.x = Math.max(left + radius, Math.min(right - radius, particle.x));
    particle.y = Math.max(top + radius, Math.min(bottom - radius, particle.y));
  }
}

function waterExitRoute(x, y) {
  const points = [[x, y], [248, 56], [252, 27], [259, 13], [275, 5], [325, 1]];
  let length = 0;
  const distances = points.map(([px, py], index) => {
    if (index) length += Math.hypot(px - points[index - 1][0], py - points[index - 1][1]);
    return length;
  });
  return {points, offsets: distances.map(distance => distance / length),
    duration: 1000 * length / chamberMoleculeSpeed};
}

const condenserTravelTime = 8000;
const collectionDripCycle = 4600;
const collectionDropLanding = .28 * collectionDripCycle;

function collectionStart(trial) {
  return trial.condenserArrivals?.length
    ? Math.min(...trial.condenserArrivals) + condenserTravelTime : 0;
}

function setCollectionDripTiming(drip, trial, now = Date.now()) {
  const wait = collectionStart(trial) - now;
  drip.style.setProperty("--collection-delay", (wait >= 0 ? wait : wait % collectionDripCycle) + "ms");
  drip.style.setProperty("--collection-cycle", collectionDripCycle + "ms");
}

function currentApparatusTrial() {
  return tableRun.apparatusCleared ? undefined : tableRun.trials.at(-1);
}

function observationClock(crop) {
  let pausedAt;
  let pausedFor = 0;
  let animations = [];
  const now = () => (pausedAt ?? Date.now()) - pausedFor;
  return {
    now,
    get paused() { return pausedAt !== undefined; },
    toggle() {
      if (pausedAt === undefined) {
        pausedAt = Date.now();
        animations = crop.getAnimations({subtree: true}).filter(animation => animation.playState === "running");
        for (const animation of animations) animation.pause();
      } else {
        pausedFor += Date.now() - pausedAt;
        pausedAt = undefined;
        for (const animation of animations) animation.play();
        animations = [];
      }
    },
    wait(ms) {
      const deadline = now() + ms;
      return new Promise(resolve => {
        function check() {
          if (!crop.isConnected || now() >= deadline) resolve();
          else setTimeout(check, 30);
        }
        setTimeout(check, Math.min(30, ms));
      });
    }
  };
}

function prepareWetBeaker(crop, overlay, clock) {
  const trial = currentApparatusTrial();
  if (!tableRun.warningSeen || !trial?.water || tableRun.reset) return null;
  const wet = element("div", "observation-wet-beaker");
  wet.hidden = true;
  const scene = element("img");
  scene.src = tableArt + "beaker-with-water-blue.png";
  scene.alt = "Collection beaker with a thin layer of water at the bottom";
  const drip = element("div", "collection-drip");
  drip.setAttribute("aria-hidden", "true");
  wet.append(scene, drip);
  crop.insertBefore(wet, overlay);
  const wait = collectionStart(trial) + collectionDropLanding - clock.now();
  const reveal = () => {
    setCollectionDripTiming(drip, trial, clock.now());
    wet.hidden = false;
  };
  if (wait <= 0) reveal();
  else clock.wait(wait).then(() => { if (crop.isConnected) reveal(); });
  return null;
}

const beakerMoleculeSpeed = 3; // Artwork units per second.

function beakerMoleculeView(crop, overlay, width, height, clock) {
  const trial = currentApparatusTrial();
  if (!tableRun.warningSeen || !trial?.water || tableRun.reset) return null;

  const count = Math.round(trial.water * symbolsPerDoseStep);
  const settled = element("div", "beaker-settled");
  const waterSymbol = () => {
    const sprite = element("img");
    sprite.src = "previews/molecules/water.svg";
    sprite.alt = "";
    return sprite;
  };
  const particles = Array.from({length: count}, () => {
    const sprite = waterSymbol();
    sprite.hidden = true;
    settled.append(sprite);
    return {sprite, x: 48.2, y: 79};
  });
  const carrier = waterSymbol();
  carrier.className = "beaker-carrier";
  overlay.append(settled, carrier);
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let frame;
  let previousLanded = -1;
  let firstSymbolDrop;

  let lastFrame;

  function draw(timestamp = performance.now()) {
    const step = clock.paused ? 0 : Math.max(0, Math.min(0.05, (timestamp - (lastFrame ?? timestamp)) / 1000)) * beakerMoleculeSpeed;
    lastFrame = timestamp;
    const elapsed = clock.now() - firstSymbolDrop;
    const landed = Math.max(0, Math.min(count,
      1 + Math.floor((elapsed - collectionDropLanding) / collectionDripCycle)));
    if (landed !== previousLanded) {
      particles.forEach(({sprite}, index) => { sprite.hidden = index >= landed; });
      settled.setAttribute("aria-label", landed + " of " + count + " water symbols collected");
      previousLanded = landed;
    }
    for (let index = 0; index < landed; index++) {
      const particle = particles[index];
      if (!particle.target || particle.x === particle.target.x && particle.y === particle.target.y) {
        const angle = Math.random() * Math.PI * 2;
        const radius = Math.sqrt(Math.random());
        particle.target = {x: 50 + 15 * radius * Math.cos(angle), y: 79 + 2.4 * radius * Math.sin(angle)};
      }
      const dx = particle.target.x - particle.x;
      const dy = particle.target.y - particle.y;
      const distance = Math.hypot(dx * width / 100, dy * height / 100);
      const fraction = distance <= step ? 1 : step / distance;
      if (!reducedMotion.matches) {
        particle.x = fraction === 1 ? particle.target.x : particle.x + dx * fraction;
        particle.y = fraction === 1 ? particle.target.y : particle.y + dy * fraction;
      }
      particle.sprite.style.left = (reducedMotion.matches ? particle.target.x : particle.x) + "%";
      particle.sprite.style.top = (reducedMotion.matches ? particle.target.y : particle.y) + "%";
    }

    carrier.hidden = true;
    const phase = elapsed % collectionDripCycle;
    if (elapsed >= 0 && landed < count && phase < collectionDropLanding && !reducedMotion.matches) {
      const drip = crop.querySelector(".observation-wet-beaker:not([hidden]) .collection-drip")
        ?? crop.querySelector(".collection-drip");
      if (drip) {
        const dropStyle = getComputedStyle(drip, "::before");
        const bounds = drip.getBoundingClientRect();
        const area = crop.getBoundingClientRect();
        carrier.style.left = (bounds.left + bounds.width / 2 - area.left) + "px";
        carrier.style.top = (bounds.top - area.top + parseFloat(dropStyle.top)
          + parseFloat(dropStyle.height) / 2) + "px";
        carrier.style.opacity = dropStyle.opacity;
        carrier.hidden = false;
      }
    }
    if (landed < count || !reducedMotion.matches) frame = requestAnimationFrame(draw);
  }

  return {
    setVisible(visible) {
      cancelAnimationFrame(frame);
      if (!visible) return;
      lastFrame = undefined;
      if (firstSymbolDrop === undefined) {
        const start = collectionStart(trial);
        const completedCycles = Math.max(0, Math.ceil((clock.now() - start) / collectionDripCycle));
        firstSymbolDrop = start + completedCycles * collectionDripCycle;
      }
      draw();
    }
  };
}

function condenserMoleculeView(crop, overlay, clock) {
  const trial = currentApparatusTrial();
  if (!trial?.water) {
    overlay.append(element("p", "", "No water has reached the condenser."));
    return {setVisible() {}};
  }
  const arrivals = trial.condenserArrivals ?? Array.from({length: Math.round(trial.water * 2)}, (_, index) => index * 150);
  const firstArrival = Math.min(...arrivals);
  const condensation = element("img", "observation-condensation");
  condensation.src = tableArt + "condenser-condensation.png";
  condensation.alt = "Fog and water droplets inside the condenser’s inner tube";
  condensation.hidden = true;
  crop.insertBefore(condensation, overlay);
  const duration = condenserTravelTime;
  const sprites = arrivals.map(() => {
    const sprite = element("img", "chamber-molecule condenser-water-symbol");
    sprite.src = "previews/molecules/water.svg";
    sprite.alt = "";
    sprite.draggable = false;
    sprite.hidden = true;
    overlay.append(sprite);
    return sprite;
  });
  const status = element("p", "", "Waiting for water vapor.");
  overlay.append(status);
  let frame = null;
  let entryTimes = [];
  function draw() {
    if (!crop.isConnected) return;
    const now = clock.now();
    condensation.hidden = now < firstArrival;
    status.hidden = !condensation.hidden;
    let flowing = false;
    if (entryTimes.length) sprites.forEach((sprite, index) => {
      const progress = (now - entryTimes[index]) / duration;
      if (progress < 1) flowing = true;
      sprite.hidden = progress < 0 || progress >= 1;
      if (!sprite.hidden) {
        sprite.style.left = 100 * progress + "%";
        sprite.style.top = 29 + 49 * progress + "%";
      }
    });
    frame = condensation.hidden || flowing ? requestAnimationFrame(draw) : null;
  }
  return {
    setVisible(visible) {
      if (frame !== null) cancelAnimationFrame(frame);
      entryTimes = [];
      if (visible) {
        const start = Math.max(clock.now(), firstArrival);
        entryTimes.push(start);
        for (let index = 1; index < sprites.length;) {
          // Mix visibly different gaps while leaving room for all four symbols.
          const gaps = [.10, .17, .32].map(gap => gap + Math.random() * .035);
          while (gaps.length && index < sprites.length) {
            const [gap] = gaps.splice(Math.floor(Math.random() * gaps.length), 1);
            entryTimes.push(entryTimes[index - 1] + duration * gap);
            index++;
          }
        }
      }
      draw();
    },
    start: draw,
    stop() { if (frame !== null) cancelAnimationFrame(frame); }
  };
}

const symbolsPerDoseStep = 2; // Each 0.01 mol knob step represents two 0.005 mol symbols.

function chamberMoleculeView(overlay, amounts, width, height, clock) {
  const [hydrogen, oxygen] = amounts.map(amount => amount * symbolsPerDoseStep);
  const count = hydrogen + oxygen;
  if (!count) {
    overlay.append(element("p", "", "No reaction molecules yet."));
    return {setVisible() {}};
  }
  const {left, right, top, bottom} = chamberBounds;
  const columns = count > 20 ? 7 : 5;
  const rows = Math.ceil(count / columns);
  const spacing = Math.min((right - left) / columns, (bottom - top) / rows);
  const scale = Math.min(1, spacing / 52);
  const particles = [];
  for (let index = 0; index < count; index++) {
    const gas = index < hydrogen ? "hydrogen" : "oxygen";
    const sprite = element("img", "chamber-molecule");
    sprite.src = "previews/molecules/" + gas + ".svg";
    sprite.alt = "";
    sprite.draggable = false;
    sprite.style.width = 100 * 70 * scale / width + "%";
    overlay.append(sprite);
    const radius = (gas === "hydrogen" ? 22 : 25) * scale;
    const angle = Math.random() * 2 * Math.PI;
    let position;
    let bestClearance = -Infinity;
    for (let attempt = 0; attempt < 32; attempt++) {
      const x = left + radius + Math.random() * (right - left - 2 * radius);
      const y = top + radius + Math.random() * (bottom - top - 2 * radius);
      const clearance = particles.reduce((nearest, other) =>
        Math.min(nearest, Math.hypot(x - other.x, y - other.y) - radius - other.radius), Infinity);
      if (clearance > bestClearance) {
        position = {x, y};
        bestClearance = clearance;
      }
      if (clearance >= 0) break;
    }
    particles.push({
      sprite,
      radius,
      ...position,
      vx: chamberMoleculeSpeed * Math.cos(angle),
      vy: chamberMoleculeSpeed * Math.sin(angle)
    });
  }
  const summary = element("span", "screen-reader-text", hydrogen + " hydrogen symbols and " + oxygen + " oxygen symbols.");
  overlay.append(summary);
  let floating = particles;
  let rearranging = false;
  const draw = () => {
    for (const {sprite, x, y} of floating) {
      sprite.style.left = 100 * x / width + "%";
      sprite.style.top = 100 * y / height + "%";
    }
  };
  draw();
  let frame = null;
  let previous;
  function tick(now) {
    if (!overlay.isConnected || overlay.hidden) {
      frame = null;
      return;
    }
    if (!clock.paused && previous !== undefined) advanceChamberMolecules(floating, Math.min((now - previous) / 1000, .05));
    previous = now;
    draw();
    frame = requestAnimationFrame(tick);
  }
  function setVisible(visible) {
    if (!visible) {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
      previous = undefined;
    } else if (!rearranging && floating.length && frame === null && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      frame = requestAnimationFrame(tick);
    }
  }

  async function react(trial) {
    rearranging = true;
    setVisible(false);
    const motion = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    const groups = Math.round(trial.water);
    const reactedHydrogen = particles.slice(0, groups * 2);
    const reactedOxygen = particles.slice(hydrogen, hydrogen + groups);
    const point = (x, y) => ({left: 100 * x / width + "%", top: 100 * y / height + "%"});
    const move = (sprite, destination, duration, delay = 0) => {
      const animation = sprite.animate([destination], {duration, delay, easing: "ease-in-out", fill: "forwards"});
      return animation.finished.then(() => {
        Object.assign(sprite.style, destination);
        animation.cancel();
      }, () => {});
    };
    const wait = clock.wait;
    const status = element("span", "screen-reader-text");
    status.setAttribute("role", "status");
    overlay.append(status);
    status.textContent = "The reacting molecules stop.";
    if (motion) await wait(450);
    if (!overlay.isConnected) return;

    const split = (particle, symbol) => {
      particle.sprite.remove();
      const diameter = (symbol === "H" ? 36 : 56) * 70 * scale / 200;
      return [-1, 1].map(side => {
        const atom = element("span", "chamber-molecule reaction-atom atom-" + symbol);
        atom.style.width = 100 * diameter / width + "%";
        Object.assign(atom.style, point(particle.x + side * 15.05 * scale, particle.y));
        overlay.append(atom);
        return atom;
      });
    };
    status.textContent = "Bonds break in the reacting molecules. Excess molecules keep their bonds.";
    const hydrogenAtoms = reactedHydrogen.map(particle => split(particle, "H"));
    const oxygenAtoms = reactedOxygen.map(particle => split(particle, "O"));
    if (motion) await wait(550);
    if (!overlay.isConnected) return;

    const productCount = groups * 2;
    const productColumns = Math.max(3, Math.ceil(Math.sqrt(productCount)));
    const productRows = Math.max(3, Math.ceil(productCount / productColumns));
    const slots = Array.from({length: productColumns * productRows}, (_, index) => index);
    for (let index = slots.length - 1; index > 0; index--) {
      const other = Math.floor(Math.random() * (index + 1));
      [slots[index], slots[other]] = [slots[other], slots[index]];
    }
    const water = reactedOxygen.flatMap((_, group) => [0, 1].map(index => {
      const product = group * 2 + index;
      const slot = slots[product];
      const x = left + (right - left) * (slot % productColumns + .42 + Math.random() * .16) / productColumns;
      const y = top + (bottom - top) * (Math.floor(slot / productColumns) + .35 + Math.random() * .3) / productRows;
      const atoms = [oxygenAtoms[group][index], ...hydrogenAtoms[product]];
      const unit = 70 * scale / 200;
      const destinations = [point(x, y - 17 * unit),
        point(x - 45.86 * unit, y + 18.51 * unit), point(x + 45.86 * unit, y + 18.51 * unit)];
      return {atoms, destinations, x, y};
    }));
    if (motion) await Promise.all(water.flatMap(({atoms, destinations}) =>
      atoms.map((atom, index) => move(atom, destinations[index], 750))));
    if (!overlay.isConnected) return;

    status.textContent = water.length + " water symbols form.";
    const products = water.map(({atoms, x, y}) => {
      for (const atom of atoms) atom.remove();
      const sprite = element("img", "chamber-molecule");
      sprite.src = "previews/molecules/water.svg";
      sprite.alt = "";
      sprite.draggable = false;
      sprite.style.width = 100 * 70 * scale / width + "%";
      Object.assign(sprite.style, point(x, y));
      overlay.append(sprite);
      return {sprite, x, y};
    });
    const consumed = new Set([...reactedHydrogen, ...reactedOxygen]);
    floating = particles.filter(particle => !consumed.has(particle));
    rearranging = false;
    setVisible(!overlay.hidden);
    if (motion) await wait(550);
    if (!overlay.isConnected) return;
    status.textContent = "Water leaves through the upper pipe. Excess gas remains in the chamber.";
    if (motion) {
      const now = Date.now();
      trial.condenserArrivals = products.map(({x, y}, index) => now + waterExitRoute(x, y).duration + index * 110);
      const drip = document.querySelector(".experiment-workspace .workbench > .collection-drip");
      if (drip) setCollectionDripTiming(drip, trial);
      writeTableData(tableRunKey, tableRun);
    }
    if (motion) await Promise.all(products.map(({sprite, x, y}, index) => {
      const route = waterExitRoute(x, y);
      const keyframes = route.points.map(([px, py], step) => ({
        ...point(px, py), offset: route.offsets[step]
      }));
      const exit = sprite.animate(keyframes, {
        duration: route.duration, delay: index * 110, easing: "linear", fill: "forwards"
      });
      return exit.finished.then(() => sprite.remove(), () => {});
    }));
    else products.forEach(({sprite}) => sprite.remove());
  }

  return {setVisible, react};
}

function openCleanupSink(opener) {
  if (get("equipment-observation")?.open) return;
  const dialog = element("dialog", "equipment-observation cleanup-sink-dialog");
  dialog.id = "equipment-observation";
  const heading = element("h3", "", "Sink and drying rack");
  heading.id = "cleanup-sink-title";
  dialog.setAttribute("aria-labelledby", heading.id);
  const close = button("×", "observation-close");
  close.setAttribute("aria-label", "Close sink and drying rack");
  close.onclick = () => dialog.close();
  dialog.onkeydown = event => {
    if (event.key !== "Escape") return;
    event.preventDefault();
    event.stopPropagation();
    dialog.close();
  };
  dialog.onclose = () => {
    dialog.remove();
    if (dialog.restoreOpener !== false && opener.isConnected && !activity.hidden) opener.focus();
  };
  const header = element("div", "cartridge-header");
  header.append(heading, close);
  const scene = element("img", "cleanup-sink-art");
  scene.src = tableArt + "cleanup-sink.png";
  scene.alt = "Stainless steel sink and faucet beside an empty peg drying rack";
  const sink = element("div", "cleanup-sink-scene");
  const stream = element("span", "cleanup-sink-stream");
  stream.hidden = true;
  stream.setAttribute("aria-hidden", "true");
  const lever = button("", "table-spot cleanup-sink-lever");
  lever.setAttribute("aria-label", "Cleaning faucet");
  lever.setAttribute("aria-pressed", "false");
  lever.title = "Turn on faucet";
  lever.onclick = () => {
    const running = stream.hidden;
    stream.hidden = !running;
    sink.classList.toggle("faucet-running", running);
    lever.setAttribute("aria-pressed", String(running));
    lever.title = running ? "Turn off faucet" : "Turn on faucet";
  };
  const joint = element("span", "cleanup-sink-lever-joint");
  joint.setAttribute("aria-hidden", "true");
  const rinsedItem = element("div", "cleanup-rinsed-item");
  rinsedItem.setAttribute("role", "button");
  rinsedItem.tabIndex = 0;
  rinsedItem.draggable = true;
  rinsedItem.ondragstart = event => {
    if (!tableRun.sinkItem) {
      event.preventDefault();
      return;
    }
    dragging = keyOf(tableRun.sinkItem);
    event.dataTransfer.setData("text/plain", dragging);
    event.dataTransfer.effectAllowed = "move";
  };
  rinsedItem.ondragend = () => {
    dragging = null;
    sink.querySelectorAll(".return-target").forEach(spot => spot.classList.remove("return-target"));
  };
  rinsedItem.onclick = () => {
    if (!tableRun.sinkItem) return;
    returning = keyOf(tableRun.sinkItem);
    renderInventory();
    notify("Select the drying rack to put away the rinsed item.");
  };
  rinsedItem.onkeydown = event => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    rinsedItem.click();
  };
  const status = element("p", "screen-reader-text");
  status.setAttribute("role", "status");

  function notify(message) {
    status.textContent = message;
    announce(message);
  }

  function renderSinkItem() {
    const item = tableRun.sinkItem;
    rinsedItem.hidden = !item;
    if (!item) return;
    const beaker = item.id === "beaker";
    const cutout = element("img");
    cutout.src = tableArt + (beaker ? "cutouts/beaker.png" : "cutouts/cleanup-condenser.png");
    cutout.alt = "";
    cutout.draggable = false;
    rinsedItem.classList.toggle("cleanup-rinsed-beaker", beaker);
    rinsedItem.replaceChildren(cutout);
    rinsedItem.setAttribute("aria-label", "Move rinsed " + byId.get(item.id).name + " to the drying rack");
  }

  function dropSpot(kind, label) {
    const spot = button(label, "table-spot cleanup-drop-spot cleanup-drop-" + kind);
    const findStack = key => {
      const staged = tableRun.sinkItem;
      return kind === "rack" && staged && keyOf(staged) === key
        ? staged : inventory.find(stack => keyOf(stack) === key);
    };
    const eligible = stack => {
      const item = cleanupWetItems.find(item => item.id === stack?.id);
      if (!item) return null;
      const requirement = requirements.find(entry => entry.id === item.id);
      if (requirement.variation && requirement.variation !== stack.variation) return null;
      if (requirement.sizes && !requirement.sizes.includes(stack.size)) return null;
      return kind === "rinse" ? (item.rinse ? item : null) : item;
    };
    function place(key) {
      const stack = findStack(key);
      const item = eligible(stack);
      if (!item) return notify(kind === "rinse"
        ? "Select the beaker or Liebig condenser from the Backpack."
        : "Select a wet item from the Backpack.");
      const count = tableRun.racked?.[item.id] ?? 0;
      const limit = item.quantity ?? 1;
      if (kind === "rinse") {
        if (stream.hidden) return notify("Turn on the faucet before rinsing.");
        if (count >= limit) return notify(item.label + " already accounted for on the drying rack.");
        if (tableRun.sinkItem) return notify("Move the rinsed item to the rack before rinsing another.");
        tableRun.sinkItem = {...stack, count: 1};
        if (--stack.count === 0) inventory.splice(inventory.indexOf(stack), 1);
        renderSinkItem();
        notify(item.label + " rinsed. Move it from the sink to the drying rack.");
      } else {
        const fromSink = stack === tableRun.sinkItem;
        if (count >= limit && !fromSink) return notify(item.label + " already accounted for on the drying rack.");
        if (item.rinse && !fromSink) return notify("Rinse the " + item.label.toLowerCase() + " first.");
        (tableRun.racked ??= {})[item.id] = Math.min(count + 1, limit);
        if (fromSink) {
          delete tableRun.sinkItem;
          renderSinkItem();
        } else if (--stack.count === 0) inventory.splice(inventory.indexOf(stack), 1);
        notify(item.label + " on drying rack.");
      }
      returning = null;
      writeTableData(tableRunKey, tableRun);
      commit(status.textContent);
    }
    spot.ondragover = event => {
      if (!eligible(findStack(dragging)) || (kind === "rinse" && stream.hidden)) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = "move";
      spot.classList.add("return-target");
    };
    spot.ondragleave = () => spot.classList.remove("return-target");
    spot.ondrop = event => {
      event.preventDefault();
      spot.classList.remove("return-target");
      place(dragging);
    };
    spot.onclick = () => place(returning);
    return spot;
  }
  sink.append(scene, stream, joint, rinsedItem, lever,
    dropSpot("rinse", "Rinse under the faucet"), dropSpot("rack", "Put on the drying rack"));
  renderSinkItem();
  dialog.append(status);
  dialog.append(header, sink);
  activity.append(dialog);
  dialog.show();
  close.focus();
}

function tableScene() {
  const frame = element("div", "table-picture-frame");
  const bench = element("div", "workbench");
  frame.append(bench);
  bench.setAttribute("aria-label", "Virtual workbench");
  const pieces = tableRun.pieces;
  const flowing = tableRun.tap && coolingReady();
  const freeStream = tableRun.tap && !(pieces.inlet && pieces.connector);
  const show = id => Boolean(pieces[id] && !tableRun.rinsed[id] && !tableRun.returned);
  const assembled = [...coolingPieces, "beaker"].every(show);
  const approvedArt = "faucet-states/assembled-open-docks.png";
  const backdrop = assembled ? approvedArt : "faucet-states/starting-off.png";
  bench.append(tableLayer(backdrop, "table-backdrop"));
  if (assembled && flowing) bench.append(tableLayer(backdrop, "table-backdrop cooling-tint"));
  if (tableRun.tap) {
    bench.append(tableLayer("faucet-states/tap-on-sink.png", "table-backdrop table-lever-on"));
  }

  function sprite(src, bounds, position, cls, parent = bench) {
    const holder = element("div", "table-sprite " + (cls || ""));
    const [width, height, x, y, right, bottom] = bounds;
    const [left, top, w, h] = position;
    holder.style.cssText = "left:" + left + "%;top:" + top + "%;width:" + w + "%;height:" + h + "%";
    const pic = tableLayer(src);
    pic.style.cssText = "width:" + (100 * width / (right-x)) + "%;height:" + (100 * height / (bottom-y)) +
      "%;left:" + (-100 * x / (right-x)) + "%;top:" + (-100 * y / (bottom-y)) + "%";
    holder.append(pic);
    parent.append(holder);
    return holder;
  }

  if (!assembled) drawPartialEquipment();

  // Every outline is registered to the approved assembled image, in its native pixels.
  function approvedLayer(outline, cls = "") {
    const ns = "http://www.w3.org/2000/svg";
    const layer = document.createElementNS(ns, "svg");
    layer.setAttribute("class", "table-backdrop " + cls);
    layer.setAttribute("viewBox", "0 0 1649 954");
    layer.setAttribute("aria-hidden", "true");
    const clip = document.createElementNS(ns, "clipPath");
    clip.id = "workbench-art-" + bench.children.length;
    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", outline);
    clip.append(path);
    const image = document.createElementNS(ns, "image");
    image.setAttribute("href", tableArt + approvedArt);
    image.setAttribute("width", "1649");
    image.setAttribute("height", "954");
    image.setAttribute("clip-path", "url(#" + clip.id + ")");
    layer.append(clip, image);
    bench.append(layer);
  }

  function drawPartialEquipment() {
    if (show("outlet")) bench.append(hoseLayer(
      "M 614,316 C 637,247 714,275 750,355 C 796,438 810,583 918,642 C 966,671 1053,688 1136,666 C 1200,650 1230,601 1283,635 C 1319,653 1341,686 1355,712",
      flowing));
    if (show("stand")) {
      sprite("cutouts-v2/stand.png", [1024, 1536, 290, 99, 735, 1480], [38.95, 11.2, 12.1, 64.1]);
    }
    if (show("condenser")) {
      approvedLayer("M 452 325 L 498 330 L 546 340 Q 552 330 571 333 L 597 338 L 603 313 L 626 316 L 624 343 L 711 359 Q 710 343 725 345 L 783 361 L 787 375 L 920 398 Q 931 400 935 420 L 1044 442 Q 1086 450 1085 513 H 1059 V 490 Q 1059 466 1038 462 L 933 442 Q 926 458 886 451 L 884 478 L 859 475 L 861 447 L 773 430 Q 771 449 752 446 L 695 430 L 695 414 L 551 389 Q 540 388 538 374 L 493 366 L 460 367 L 453 358 Z");
      if (flowing) approvedLayer(
        "M 547 352 Q 551 333 566 335 L 598 342 L 605 314 L 624 318 L 620 345 L 711 363 L 708 382 L 552 358 Z M 548 367 L 711 396 L 699 411 L 550 385 Z M 778 378 L 915 400 Q 927 403 932 423 L 775 396 Z M 766 410 L 931 433 Q 925 458 886 448 L 883 474 L 862 474 L 863 446 L 773 428 Z",
        "registered-cooling-tint");
    } else if (show("clamp")) {
      sprite("cutouts-v2/stand-clamp.png", [1024,1536,390,554,617,792], [42.15,36.15,5.42,10.53], "clamp-only");
    }
    if (show("beaker")) approvedLayer(
      "M 1010 536 Q 1011 524 1058 522 Q 1141 518 1149 533 Q 1151 540 1141 547 L 1140 671 Q 1139 689 1084 690 Q 1022 688 1020 674 L 1019 549 Q 1012 544 1010 536 Z");
    if (show("inlet")) {
      const routes = {
        both: "M 874,474 " + inletFromCondenser + " " + inletToFaucet,
        faucet: "M 1118,704 " + inletToFaucet,
        condenser: "M 874,474 " + inletFromCondenser
      };
      const anchored = show("condenser") && show("connector") ? "both"
        : pieces.inlet === "inlet-faucet" ? "faucet" : "condenser";
      bench.append(hoseLayer(routes[anchored], flowing));
    }
    if (show("connector")) approvedLayer("M 1422 485 H 1459 L 1457 556 Q 1454 565 1441 566 Q 1427 566 1423 560 Z");
  }

  // Crop and LCD bounds are measured in the original cartridge image.
  const cartridgeArtwork = {
    "hydrogen-left": [[-11, 380, 589, 912], [199, 760, 378, 833]],
    "hydrogen-right": [[167, 251, 857, 863], [402, 711, 622, 797]],
    "oxygen-left": [[144, 201, 964, 928], [440, 712, 690, 803]],
    "oxygen-right": [[148, 201, 968, 928], [441, 712, 690, 803]]
  };

  const canSetDose = phase === "Experiment" && assembled && show("left") && show("right");
  for (const side of ["left", "right"]) {
    if (!show(side)) continue;
    const gas = pieces[side] === "hydrogen-cartridge" ? "hydrogen" : "oxygen";
    const cartridgeArt = {
      "hydrogen-left": [1024,1536,138,386,571,1257],
      "hydrogen-right": [1024,1536,190,259,695,1294],
      "oxygen-left": [1024,1536,340,212,920,1375],
      "oxygen-right": [1024,1536,175,212,779,1374]
    };
    const name = gas + "-" + side;
    // The cutouts share a footprint, countertop baseline, and inward dock edge.
    const width = 7.75;
    const left = side === "left" ? 0.55 : 28.45;
    const src = "cutouts-v2/" + name + ".png";
    const bounds = cartridgeArt[name];
    const [crop, display] = cartridgeArtwork[name];
    const dose = cartridgeInputs()[gas === "hydrogen" ? 0 : 1];
    const docked = sprite(src, bounds, [left, 44.3, width, 27.95]);
    docked.append(cartridgeReadout(bounds.slice(2), display, dose));
    if (canSetDose && tablePanels.cartridge === side) showCartridgeControls(side, gas, src, crop, display, dose);
  }

  function showCartridgeControls(side, gas, src, crop, display, dose) {
    const index = gas === "hydrogen" ? 0 : 1;
    const label = index === 0 ? "Hydrogen (H₂)" : "Oxygen (O₂)";
    const panel = element("section", "cartridge-controls");
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-labelledby", "cartridge-title");
    const title = element("h3", "", label);
    title.id = "cartridge-title";
    const close = workAction("×", "close-cartridge", () => {
      tablePanels.cartridge = null;
      updateTable("drop-" + side);
    });
    close.setAttribute("aria-label", "Close cartridge controls");
    panel.onkeydown = event => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      close.click();
    };
    const header = element("div", "cartridge-header");
    header.append(title, close);
    const knobs = element("div", "cartridge-knobs");
    const preview = element("div", "cartridge-top");
    const closeup = sprite(src, [1024, 1536, ...crop], [0, 0, 100, 100], "", preview);
    closeup.append(cartridgeReadout(crop, display, dose, label + " input"));
    const turn = (step, direction, arrow, limited) => {
      const control = workAction(arrow, "dose-" + direction, () => turnCartridge(index, step));
      control.setAttribute("aria-label", direction + " " + gas + " input");
      control.setAttribute("aria-disabled", String(limited));
      return control;
    };
    knobs.append(turn(-1, "decrease", "←", dose === 0), preview, turn(1, "increase", "→", dose === 10));
    panel.append(header, knobs);
    frame.append(panel);
  }

  if (flowing && !assembled) bench.append(element("div", "table-water-motion returning-water"));
  if (freeStream) bench.append(element("div", "direct-water" +
    (show("connector") ? " from-connector" : "")));
  const latestTrial = currentApparatusTrial();
  if (assembled && tableRun.warningSeen && latestTrial?.water && !tableRun.reset) {
    const drip = element("div", "collection-drip");
    drip.setAttribute("aria-hidden", "true");
    setCollectionDripTiming(drip, latestTrial);
    bench.append(drip);
  }

  // Capture the visual layers before adding any interactive controls.
  const observationScene = canSetDose ? bench.cloneNode(true) : null;
  const observations = {
    chamber: ["Virtual chamber", [144, 345, 305, 363]],
    condenser: ["Liebig condenser", [518, 306, 453, 170]],
    beaker: ["Collection beaker", [947, 478, 264, 260]]
  };

  function inspectEquipment(id) {
    const [label, [x, y, width, height]] = observations[id];
    const dialog = element("dialog", "equipment-observation observation-" + id);
    dialog.id = "equipment-observation";
    const opener = document.activeElement;
    const title = element("h3", "", label);
    title.id = "equipment-observation-title";
    dialog.setAttribute("aria-labelledby", title.id);
    const close = button("×", "observation-close");
    close.setAttribute("aria-label", "Close " + label.toLowerCase() + " close-up");
    close.onclick = () => dialog.close();
    dialog.onkeydown = event => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      event.preventDefault();
      dialog.close();
    };
    dialog.onclose = () => {
      animateMolecules?.setVisible(false);
      condenserView?.stop?.();
      beakerView?.setVisible(false);
      dialog.remove();
      if (dialog.restoreOpener !== false && !activity.hidden && !activity.inert) {
        const target = opener?.isConnected ? opener : get("inspect-chamber");
        target?.focus();
      }
    };
    const header = element("div", "cartridge-header");
    header.append(title, close);

    const crop = element("div", "observation-crop");
    const clock = observationClock(crop);
    crop.style.aspectRatio = width + " / " + height;
    crop.style.setProperty("--crop-ratio", width / height);
    const visual = observationScene.cloneNode(true);
    visual.setAttribute("aria-hidden", "true");
    Object.assign(visual.style, {
      width: 100 * 1649 / width + "%",
      height: 100 * 954 / height + "%",
      left: -100 * x / width + "%",
      top: -100 * y / height + "%"
    });
    const overlay = element("div", "observation-molecules");
    overlay.hidden = true;
    let animateMolecules = null;
    if (id === "chamber") {
      const inputs = cartridgeInputs();
      const latest = currentApparatusTrial();
      const amounts = latest && tableRun.warningSeen && inputs.every(dose => dose === 0)
        ? [latest.h2Left, latest.o2Left] : inputs;
      animateMolecules = chamberMoleculeView(overlay, amounts, width, height, clock);
    }
    crop.append(visual, overlay);
    const condenserView = id === "condenser" ? condenserMoleculeView(crop, overlay, clock) : null;
    if (id === "beaker") prepareWetBeaker(crop, overlay, clock);
    const beakerView = id === "beaker" ? beakerMoleculeView(crop, overlay, width, height, clock) : null;
    if (id === "beaker" && !beakerView) overlay.append(element("p", "", "No water collected yet."));
    let reacting = false;
    if (id === "chamber") {
      const ignition = button("", "table-spot chamber-ignition");
      ignition.id = "ignite-chamber";
      ignition.setAttribute("aria-label", "Ignite virtual chamber with Matches");
      ignition.ondragover = event => {
        if (!isMatchStack(dragging)) return;
        event.preventDefault();
        const ready = dialog.open && !reacting && !ignitionBlocker();
        event.dataTransfer.dropEffect = ready ? "move" : "none";
        ignition.classList.toggle("return-target", ready);
      };
      ignition.ondragleave = () => ignition.classList.remove("return-target");
      function ignite(key) {
        if (!dialog.open || !dialog.isConnected || reacting || !isMatchStack(key)) return;
        const blocked = ignitionBlocker();
        if (blocked) {
          announce(blocked);
          return;
        }
        returning = null;
        dragging = null;
        reacting = true;
        if (clock.paused) pause.click();
        animateMolecules.setVisible(false);
        runModel(dialog, trial => {
          if (!dialog.open || !dialog.isConnected) {
            updateTable();
            return;
          }
          renderActivity(false, true);
          overlay.hidden = false;
          toggle.setAttribute("aria-pressed", "true");
          toggle.focus();
          animateMolecules.react(trial);
        });
      }
      ignition.ondrop = event => {
        event.preventDefault();
        ignition.classList.remove("return-target");
        ignite(dragging);
      };
      ignition.onclick = () => {
        if (isMatchStack(returning)) ignite(returning);
        else announce("Drag Matches from the Backpack onto the glass.");
      };
      crop.append(ignition);
    }

    const toggle = action("Molecule view", () => {
      overlay.hidden = !overlay.hidden;
      animateMolecules?.setVisible(!overlay.hidden);
      condenserView?.setVisible(!overlay.hidden);
      beakerView?.setVisible(!overlay.hidden);
      toggle.setAttribute("aria-pressed", String(!overlay.hidden));
    });
    toggle.setAttribute("aria-pressed", "false");
    const controls = element("div", "observation-controls");
    const pause = action("", () => {
      clock.toggle();
      updatePlaybackButton();
    });
    pause.classList.add("observation-playback");
    const playbackIcon = element("span", "observation-playback-icon");
    playbackIcon.setAttribute("aria-hidden", "true");
    pause.append(playbackIcon);
    function updatePlaybackButton() {
      const label = clock.paused ? "Play animation" : "Pause animation";
      pause.setAttribute("aria-label", label);
      pause.title = label;
      pause.classList.toggle("is-paused", clock.paused);
    }
    updatePlaybackButton();
    controls.append(toggle, pause, element("span", "", "1 symbol = 0.005 mol"));
    const viewport = id === "beaker" ? element("div", "beaker-detail-viewport") : crop;
    if (viewport !== crop) viewport.append(crop);
    dialog.append(header, viewport, controls);
    activity.append(dialog);
    dialog.show();
    condenserView?.start?.();
    close.focus();
  }

  if (phase === "Experiment") for (const [target, label] of placementTargets) {
    if ((canSetDose && target === "beaker") || (target === "clamp" && pieces.clamp) ||
        (target === "condenser" && (!pieces.clamp || pieces.condenser))) continue;
    const cartridge = canSetDose && (target === "left" || target === "right");
    const gas = pieces[target] === "hydrogen-cartridge" ? "hydrogen" : "oxygen";
    const spotLabel = cartridge ? "Set " + gas + " input" : label;
    const spot = button("", "table-spot spot-" + target + (cartridge ? " cartridge-spot" : ""));
    spot.id = "drop-" + target;
    spot.title = spotLabel;
    spot.setAttribute("aria-label", spotLabel);
    if (cartridge) spot.setAttribute("aria-haspopup", "dialog");
    function place(key) {
      const stack = inventory.find(item => keyOf(item) === key);
      const match = tablePlacement(target, stack);
      if (!match) {
        announce("That item cannot go there yet. Check the matching position and its prerequisites.");
        return;
      }
      moveToTable(match.piece, match.value, stack);
      returning = null;
      commit("Placed " + label + ".");
      updateTable("drop-" + target);
    }
    spot.ondragover = event => {
      if (!tablePlacement(target, inventory.find(stack => keyOf(stack) === dragging))) return;
      event.preventDefault();
      spot.classList.add("return-target");
    };
    spot.ondragleave = () => spot.classList.remove("return-target");
    spot.ondrop = event => {
      event.preventDefault();
      place(dragging);
    };
    spot.onclick = () => {
      if (cartridge) {
        tablePanels.cartridge = target;
        updateTable("close-cartridge");
      } else if (returning) place(returning);
      else announce("Drag equipment from the Backpack, or select an item and then this spot.");
    };
    bench.append(spot);
  }

  const blocked = Boolean(pieces.inlet && pieces.connector && !coolingReady());
  if (canSetDose) {
    const chamber = button("", "table-spot spot-chamber");
    chamber.id = "inspect-chamber";
    chamber.title = "Inspect virtual chamber";
    chamber.setAttribute("aria-label", chamber.title);
    chamber.setAttribute("aria-haspopup", "dialog");
    chamber.onclick = () => {
      if (!get("equipment-observation")?.open) inspectEquipment("chamber");
    };
    bench.append(chamber);
    for (const id of ["condenser", "beaker"]) {
      const spot = button("", "table-spot spot-inspect-" + id);
      spot.title = "Inspect " + observations[id][0].toLowerCase();
      spot.setAttribute("aria-label", spot.title);
      spot.setAttribute("aria-haspopup", "dialog");
      spot.onclick = () => {
        if (!get("equipment-observation")?.open) inspectEquipment(id);
      };
      bench.append(spot);
    }
  }

  const tap = workAction(tableRun.tap ? "Close tap" : "Open tap", "table-tap", () => {
    if (!tableRun.tap && blocked) {
      announce("Finish connecting the cooling loop before opening the tap.");
      return;
    }
    tableRun.tap = !tableRun.tap;
    updateTable(phase === "Cleanup" ? "reset-chamber" : "table-tap");
  }, !tableRun.tap && phase === "Cleanup");
  tap.className = "table-spot spot-tap";
  tap.setAttribute("aria-label", tap.textContent);
  tap.title = tap.textContent;
  tap.textContent = "";
  if (phase !== "Cleanup" || tableRun.tap) bench.append(tap);

  if (phase === "Cleanup") {
    if (!tableRun.tap) {
      const sink = button("", "table-spot spot-cleanup-sink");
      sink.id = "open-cleanup-sink";
      sink.title = "Open sink and drying rack";
      sink.setAttribute("aria-label", sink.title);
      sink.setAttribute("aria-haspopup", "dialog");
      sink.onclick = () => openCleanupSink(sink);
      bench.append(sink);
    }
  }
  return frame;
}

function notebookField(label, value, onInput) {
  const field = element("label", "notebook-field", label);
  const input = element("textarea");
  input.rows = 2;
  input.maxLength = 2000;
  input.value = value;
  input.oninput = () => {
    onInput(input.value);
    writeTableData(tableRunKey, tableRun);
  };
  field.append(input);
  return field;
}

function trialKey(inputs) {
  return inputs.join(":");
}

function trialRows() {
  if (!tableRun.notebookRows) {
    tableRun.notebookRows = presets.map((amounts, index) => ({
      inputs: [...amounts], prediction: index === 0 ? tableRun.prediction : "", preset: true
    }));
    if (!tableRun.manualNotebook) for (const [index, trial] of tableRun.trials.entries()) {
      const row = tableRun.notebookRows.find(candidate => candidate.trialIndex === undefined &&
        candidate.inputs[0] === trial.h2 && candidate.inputs[1] === trial.o2);
      const entry = { inputs: [trial.h2, trial.o2], prediction: trial.prediction, observations: trial.observations, trialIndex: index };
      if (row) Object.assign(row, entry);
      else tableRun.notebookRows.push(entry);
    }
  }
  if (!tableRun.manualNotebook) {
    tableRun.pendingInputs = [...cartridgeInputs()];
    delete tableRun.selectedRow;
    tableRun.notebookRows = tableRun.notebookRows.filter(row =>
      row.preset || row.trialIndex !== undefined || row.prediction || row.observations || row.observed?.some(Boolean));
    for (const row of tableRun.notebookRows) {
      if (!row.preset) row.startingAmounts = row.inputs.map(dose => (dose / 100).toFixed(2));
    }
    tableRun.manualNotebook = true;
  }
  return tableRun.notebookRows;
}

function combinedTrialNotes(rows) {
  return rows.map((row, index) => row.observations?.trim() &&
    "Trial " + (index + 1) + ": " + row.observations).filter(Boolean).join("\n\n");
}

function cartridgeInputs() {
  return tableRun.notebookRows?.[tableRun.selectedRow]?.inputs ?? tableRun.pendingInputs ?? [0, 0];
}

function formatTrial(trial) {
  return "Water formed " + mol(trial.water) + " · H₂ left " + mol(trial.h2Left) + " · O₂ left " + mol(trial.o2Left);
}

function hasNotebookEntries(row) {
  return [row.prediction, row.observations, ...(row.startingAmounts ?? []), ...(row.observed ?? [])]
    .some(value => String(value ?? "").trim() !== "");
}

function savedNotebookRows(rows) {
  return rows.filter(row => row.preset || hasNotebookEntries(row));
}

function formatSavedAmount(value) {
  const amount = String(value ?? "").trim();
  if (!amount) return "—";
  return /\bmol$/i.test(amount) ? amount : amount + " mol";
}

function renderNotebook(savedRun = null) {
  const notebook = element("div", "table-notebook");
  const rows = savedRun ? savedNotebookRows(savedRun.notebookRows) : trialRows();
  const panel = element("div", "notebook-scroll");

  function makeTable(title, columns, cellsFor) {
    const table = element("table", "trial-table");
    table.append(element("caption", "", title));
    const head = element("thead");
    const headings = element("tr");
    for (const name of columns) {
      const cell = element("th", "", name);
      cell.scope = "col";
      headings.append(cell);
    }
    head.append(headings);
    const body = element("tbody");
    for (const [index, row] of rows.entries()) {
      const tr = element("tr");
      const number = element("th", "", String(index + 1));
      number.scope = "row";
      if (!savedRun && index >= presets.length && !row.preset) {
        const remove = button("Delete", "notebook-delete-trial");
        remove.setAttribute("aria-label", "Delete custom trial " + (index + 1) + " from " + title);
        remove.onclick = () => {
          if (hasNotebookEntries(row) && !confirm("Delete custom trial " + (index + 1) + " and its entries from both tables?")) return;
          rows.splice(index, 1);
          updateTable("add-notebook-row");
          announce("Custom trial deleted from Predictions and Observations.");
        };
        number.append(remove);
      }
      tr.append(number);
      for (const value of cellsFor(row, index)) {
        const cell = element("td");
        cell.append(value);
        tr.append(cell);
      }
      body.append(tr);
    }
    table.append(head, body);
    const scroll = element("div", "notebook-table-scroll");
    scroll.append(table);
    return scroll;
  }

  panel.append(makeTable("Predictions", ["Trial", "H₂", "O₂", "Your prediction"], (row, index) => [
    ...(row.preset ? row.inputs.map(mol) : ["H₂", "O₂"].map((gas, gasIndex) => {
      const value = row.startingAmounts?.[gasIndex] ?? "";
      if (savedRun) return formatSavedAmount(value);
      const input = element("input");
      input.type = "text";
      input.inputMode = "decimal";
      input.maxLength = 24;
      input.placeholder = "mol";
      input.value = value;
      input.setAttribute("aria-label", gas + " starting amount in trial " + (index + 1));
      input.oninput = () => {
        row.startingAmounts[gasIndex] = input.value;
        writeTableData(tableRunKey, tableRun);
      };
      return input;
    })),
    savedRun ? element("span", "notebook-saved-text", row.prediction || "—")
      : notebookField("Prediction " + (index + 1), row.prediction, value => {
      row.prediction = value;
      if (row.trialIndex !== undefined) tableRun.trials[row.trialIndex].prediction = value;
    })
  ]));
  panel.append(makeTable("Observations", ["Trial", "H₂ reacted", "O₂ reacted", "H₂O formed", "H₂ left", "O₂ left"], (row, index) => {
    const numbers = ["H₂ reacted", "O₂ reacted", "H₂O formed", "H₂ left", "O₂ left"];
    if (savedRun) return numbers.map((_, index) => formatSavedAmount(row.observed?.[index]));
    row.observed ??= numbers.map(() => "");
    const cells = numbers.map((name, i) => {
      const input = element("input");
      input.type = "text";
      input.inputMode = "decimal";
      input.maxLength = 24;
      input.placeholder = "mol";
      input.value = row.observed[i];
      input.setAttribute("aria-label", name + " in trial " + (index + 1));
      input.oninput = () => { row.observed[i] = input.value; writeTableData(tableRunKey, tableRun); };
      return input;
    });
    return cells;
  }));
  if (savedRun) {
    const notes = element("section", "notebook-notes");
    notes.append(element("h3", "", "Notes"),
      element("p", "notebook-saved-text", (savedRun.notes ?? combinedTrialNotes(rows)) || "—"));
    notebook.append(panel, notes);
    return notebook;
  }
  const notes = notebookField("Notes", tableRun.notes ?? combinedTrialNotes(rows), value => {
    tableRun.notes = value;
  });
  notes.classList.add("notebook-notes");
  notes.lastElementChild.rows = 4;
  notes.lastElementChild.removeAttribute("maxlength");
  const noteStatus = element("span");
  noteStatus.setAttribute("role", "status");
  const saveNotes = workAction("Save notes", "save-notebook-notes", () => {
    tableRun.notes = notes.lastElementChild.value;
    noteStatus.textContent = writeTableData(tableRunKey, tableRun)
      ? "Notes saved." : "Notes could not be saved in this browser.";
  });
  notes.addEventListener("input", () => { noteStatus.textContent = ""; });
  const noteActions = element("div", "table-actions");
  noteActions.append(saveNotes, noteStatus);
  const addTrial = workAction("Add custom trial", "add-notebook-row", () => {
    rows.push({startingAmounts: ["", ""], prediction: ""});
    updateTable("add-notebook-row");
  });
  notebook.append(panel, addTrial, notes, noteActions);
  return notebook;
}

function archivedNotebook() {
  const content = element("div", "safety-handout");
  const dateFormat = new Intl.DateTimeFormat(undefined, {dateStyle: "long", timeStyle: "short"});
  for (const experiment of experiments) {
    const runs = tableArchive[experiment.id] ?? [];
    if (!runs.length) continue;
    const group = element("details", "notebook-history-group");
    group.append(element("summary", "", experiment.name + " (" + runs.length + ")"));
    const ordered = runs.map((run, index) => ({run, index, timestamp: Date.parse(run.completedAt) || 0}))
      .sort((a, b) => b.timestamp - a.timestamp || b.index - a.index);
    for (const {run, index, timestamp} of ordered) {
      const completed = element("details", "notebook-history-run");
      const date = timestamp ? dateFormat.format(timestamp) : "Date unavailable";
      completed.append(element("summary", "", "Run " + (index + 1) + " — " + date), archivedNotebookRun(run));
      group.append(completed);
    }
    content.append(group);
  }
  if (!content.children.length) content.append(element("p", "", "Completed experiments and their notes will appear here."));
  return content;
}

function archivedNotebookRun(run) {
  if (run.notebookRows) return renderNotebook(run);

  const trials = Array.isArray(run) ? run : run.trials;
  const rows = new Map(presets.map(inputs => [trialKey(inputs), {inputs, preset: true}]));
  for (const trial of trials) {
    const inputs = [trial.h2, trial.o2];
    const key = trialKey(inputs);
    const existing = rows.get(key);
    rows.set(key, {
      ...existing,
      startingAmounts: inputs.map(dose => (dose / 100).toFixed(2)),
      prediction: trial.prediction ?? trial.entered?.prediction ?? existing?.prediction,
      observed: trial.entered?.observed ?? existing?.observed
    });
  }
  return renderNotebook({
    notebookRows: [...rows.values()],
    notes: run.notes ?? combinedTrialNotes(trials)
  });
}

const reactionSound = new Audio(tableArt + "freesound_community-explosion-42132.mp3");
reactionSound.preload = "auto";
reactionSound.volume = 0.45;

function showReactionWarning(onContinue) {
  const warning = get("reaction-warning");
  warning.replaceChildren();
  warning.tabIndex = -1;
  warning.setAttribute("role", "dialog");
  warning.setAttribute("aria-modal", "true");
  warning.setAttribute("aria-label", "Virtual reaction safety warning");
  const backpack = document.querySelector(".backpack");
  activity.inert = true;
  get("lab-controls").inert = true;
  backpack.inert = true;

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const announcement = element("div", "screen-reader-text");
  announcement.setAttribute("role", "status");
  const message = element("p");
  message.setAttribute("aria-hidden", "true");
  warning.append(announcement, message);
  let started = false;
  const beginWarning = () => {
    if (started) return;
    started = true;
    clearTimeout(audioDeadline);
    warning.hidden = false;
    warning.focus();
    setTimeout(() => showSegment(0), 3000);
  };
  // If playback stalls or is blocked, show the warning and prevent a late sound.
  const audioDeadline = setTimeout(() => {
    reactionSound.pause();
    beginWarning();
  }, 1500);
  reactionSound.currentTime = 0;
  reactionSound.play().then(beginWarning, beginWarning);

  function showSegment(index) {
    const text = warningSegments[index];
    message.textContent = "";
    announcement.textContent = text;
    if (reducedMotion) {
      message.textContent = text;
      finishSegment(index);
      return;
    }

    let length = 0;
    const typing = setInterval(() => {
      message.textContent = text.slice(0, ++length);
      if (length === text.length) {
        clearInterval(typing);
        finishSegment(index);
      }
    }, 25);
  }

  function finishSegment(index) {
    setTimeout(() => {
      if (index === warningSegments.length - 1) addContinue();
      else showSegment(index + 1);
    }, 3000);
  }

  function addContinue() {
    const proceed = action("Continue to results", () => {
      tableRun.warningSeen = true;
      warning.hidden = true;
      activity.inert = false;
      get("lab-controls").inert = false;
      backpack.inert = false;
      if (typeof onContinue === "function") {
        writeTableData(tableRunKey, tableRun);
        onContinue();
      } else updateTable();
    }, true);
    warning.append(proceed);
    proceed.focus();
  }
}

function runModel(chamberDialog, onReaction) {
  if (!chamberDialog?.open || !chamberDialog.isConnected || ignitionBlocker()) return;
  const [h2, o2] = cartridgeInputs();
  const trial = { h2, o2, ...modelTrial(h2, o2) };
  tableRun.trials.push(trial);
  tableRun.apparatusCleared = false;
  delete tableRun.selectedRow;
  tableRun.pendingInputs = [0, 0];
  tableRun.resultView = "";
  writeTableData(tableRunKey, tableRun);
  // Save the result before the warning so a refresh can reopen it without duplicating the trial.
  function startReaction() {
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const firstArrival = Date.now() + (reducedMotion ? 0 : 2300 + waterExitRoute(105, 200).duration);
    trial.condenserArrivals = Array.from({length: Math.round(trial.water * 2)}, (_, index) => firstArrival + index * 110);
    writeTableData(tableRunKey, tableRun);
    onReaction(trial);
  }
  if (!tableRun.warningSeen) showReactionWarning(startReaction);
  else startReaction();
}

function renderResult(trial) {
  const view = element("div", "trial-result");
  view.append(element("p", "", formatTrial(trial)));
  const actions = element("div", "table-actions");
  actions.append(workAction("Replay molecules", "show-molecules", () => {
    tableRun.resultView = "molecules";
    updateTable("show-molecules");
  }));
  view.append(actions);
  if (tableRun.resultView === "molecules") {
    const reaction = element("div", "molecule-replay");
    reaction.setAttribute("aria-label", "Two hydrogen molecules and one oxygen molecule rearrange to form two water molecules");
    for (const [label, molecules] of [["Before", ["HH", "HH", "OO"]], ["After", ["HOH", "HOH"]]]) {
      const group = element("div", "molecule-group");
      group.append(element("strong", "", label));
      for (const molecule of molecules) {
        const cluster = element("span", "molecule");
        for (const atom of molecule) cluster.append(element("span", atom === "O" ? "atom oxygen" : "atom", atom));
        group.append(cluster);
      }
      reaction.append(group);
    }
    view.append(reaction, element("p", "", "One reaction group is shown."));
  }
  return view;
}

function saveFinishedNotebook() {
  const id = activeExperiment.id;
  const completedAt = tableRun.notebookSavedAt ??= new Date().toISOString();
  const runs = tableArchive[id] ?? [];
  const rows = trialRows();
  const snapshot = structuredClone({
    completedAt,
    trials: tableRun.trials,
    notebookRows: savedNotebookRows(rows),
    notes: tableRun.notes ?? combinedTrialNotes(rows)
  });
  const existing = runs.findIndex(run => run.completedAt === completedAt);
  const updatedRuns = [...runs];
  if (existing === -1) updatedRuns.push(snapshot);
  else updatedRuns[existing] = snapshot;
  const updatedArchive = {...tableArchive, [id]: updatedRuns};
  if (!writeTableData(tableArchiveKey, updatedArchive)) {
    announce("The Notebook could not be saved in this browser.");
    return false;
  }
  tableArchive = updatedArchive;
  writeTableData(tableRunKey, tableRun);
  return true;
}

function closeTablePanel(key) {
  tablePanels[key] = false;
  get("table-window-" + key)?.remove();
  const remaining = tablePanels.instructions || tablePanels.notebook;
  get("table-windows").hidden = !remaining;
  const workspace = activityContent.querySelector(".experiment-workspace");
  if (workspace) workspace.inert = remaining;
  const shortcut = get(key + "-shortcut");
  shortcut.setAttribute("aria-expanded", "false");
  shortcut.focus({preventScroll: true});
}

function renderTableWindows(tableOpen) {
  const windows = get("table-windows");
  const scrollPositions = Object.fromEntries([...windows.children].map(window =>
    [window.id, window.querySelector(".table-window-content").scrollTop]));
  windows.replaceChildren();
  windows.hidden = !tableOpen || (!tablePanels.instructions && !tablePanels.notebook);
  if (windows.hidden) return;

  for (const [key, title] of [["instructions", phase + " instructions"], ["notebook", "Lab notebook"]]) {
    if (!tablePanels[key]) continue;
    const panel = element("section", "table-window");
    panel.id = "table-window-" + key;
    const heading = element("h2", "", title);
    heading.id = panel.id + "-title";
    panel.setAttribute("aria-labelledby", heading.id);
    const close = button("×", "table-window-close");
    close.setAttribute("aria-label", "Close " + key);
    close.onclick = () => closeTablePanel(key);
    const header = element("header");
    header.append(heading, close);
    const content = element("div", "table-window-content");
    const sheet = key === "instructions" ? tableInstructions(phase) : renderNotebook();
    if (key === "instructions") sheet.firstElementChild.remove();
    content.append(sheet);
    panel.append(header, content);
    windows.append(panel);
    content.scrollTop = scrollPositions[panel.id] ?? 0;
  }
}

function renderExperimentTable() {
  const layout = element("div", "experiment-layout");
  const workspace = element("div", "experiment-workspace");
  layout.append(workspace);
  workspace.append(element("h2", "", phase === "Cleanup" ? "Cleanup" : "Virtual experiment table"), tableScene());
  const equipmentReady = requirements.every(entry => remainingQuantity(entry) === 0);
  workspace.inert = tablePanels.instructions || tablePanels.notebook;
  if (phase === "Experiment") {
    const hasPlacement = Object.keys(tableRun.pieces).length > 0;
    workspace.append(element("p", "", "Drag your equipment from the Backpack onto the table. Click the faucet lever to control the water."));
    const layoutActions = element("div", "table-actions");
    if (hasPlacement || tableRun.tap || tableRun.trials.length) layoutActions.append(workAction("Reset experiment", "reset-experiment", () => {
      tableRun.tap = false;
      delete tableRun.selectedRow;
      tableRun.pendingInputs = [0, 0];
      tableRun.apparatusCleared = true;
      tableRun.resultView = "";
      tablePanels.cartridge = null;
      updateTable("reset-experiment");
      announce("Gas amounts reset to 0.00 mol. Apparatus emptied and faucet turned off.");
    }));
    if (hasPlacement || tableRun.tap || tableRun.trials.length) layoutActions.append(workAction("Clear table layout", "clear-table-layout", () => {
      returnTableEquipment();
      tableRun.pieces = {};
      tableRun.layoutCleared = true;
      tableRun.tap = false;
      delete tableRun.selectedRow;
      tableRun.pendingInputs = [0, 0];
      tablePanels.cartridge = null;
      tableRun.resultView = "";
      updateTable("table-tap");
      announce("Table cleared. Placed equipment returned to the Backpack.");
    }));
    if (layoutActions.childElementCount) workspace.append(layoutActions);
  }
  if (phase === "Cleanup") return layout;
  if (!equipmentReady) workspace.append(sectionWithHeading("Still needed", checklist(requirements.filter(entry => remainingQuantity(entry) > 0))));
  const latest = tableRun.trials.at(-1);
  const waitingForWarning = latest && !tableRun.warningSeen;
  const finishControls = element("div", "table-actions");
  if (waitingForWarning) finishControls.append(workAction("View safety warning", "run-model", showReactionWarning, false, true));
  if (latest && !waitingForWarning) workspace.append(renderResult(latest));
  const finishReady = latest && !waitingForWarning && tableRun.apparatusCleared &&
    tableRun.layoutCleared && !tableRun.tap && !Object.keys(tableRun.pieces).length;
  if (latest && !waitingForWarning && !finishReady) {
    workspace.append(element("p", "", "Reset the experiment and clear the table layout to finish."));
  }
  finishControls.append(workAction("Finish experiment", "finish-experiment", () => {
    if (!saveFinishedNotebook()) return;
    setActiveExperiment(activeExperiment.id, "Cleanup");
    updateTable("table-tap");
    announce("Notebook saved. Cleanup is ready.");
  }, !finishReady));
  workspace.append(finishControls);
  return layout;
}
