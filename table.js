"use strict";

const tableRunKey = "chemistry-lab-table-run";
const tableArchiveKey = "chemistry-lab-completed-runs";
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
const presets = [[2, 1], [4, 1]];
const warningText = "In a real lab, hydrogen and oxygen can react in a rapid burn called a deflagration. Pressure can rupture a vessel and send broken glass flying. Flames can cause severe burns, and the blast can damage hearing. This warning appears once per experiment run. Starting a new run shows it again.";
let tableRun = readTableData(tableRunKey, newTableRun());
if (tableRun.pieces.h2 && !tableRun.pieces.left) tableRun.pieces.left = "hydrogen-cartridge";
if (tableRun.pieces.o2 && !tableRun.pieces.right) tableRun.pieces.right = "oxygen-cartridge";
let tableArchive = readTableData(tableArchiveKey, {});
let tablePanels = { instructions: false, notebook: false };

function newTableRun() {
  return { pieces: {}, tap: false, warningSeen: false, trials: [], inputs: [2, 1], prediction: "",
    reset: false, rinsed: {}, returned: false, resultView: "", notebookRows: null };
}

function readTableData(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}

function writeTableData(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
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

function tableInstructions(stage) {
  const guide = element("div", "table-guide");
  const sections = stage === "Cleanup" ? [
    ["Shut down", [
      ["Close the tap", "Let the simulated cooling water drain to the sink."],
      ["Reset chamber", "Clear the virtual reaction area."]
    ]],
    ["Clean and return the equipment", [
      ["Rinse and rack", "Rinse the beaker and condenser. Each item moves to the drying rack."],
      ["Return to lab", "Return the remaining supplies, then select Return to lab to mark the experiment complete."]
    ]]
  ] : [
    ["Assemble the virtual table", [
      ["Drag equipment from the Backpack", "Either cartridge fits either dock. Place the beaker at the collection spot."],
      ["Stand → clamp → Liebig condenser", "Drop the clamp onto the stand, then drop the condenser directly onto the clamp jaws."]
    ]],
    ["Set up cooling", [
      ["Attach the two hoses", "Place the inlet hose at either available end, the faucet connector or the condenser. Place the return hose after the condenser is mounted."],
      ["Click the faucet lever", "With both hoses connected, the condenser jacket turns light blue. Close the tap before moving any cooling parts."]
    ]],
    ["Run a trial", [
      ["Notebook → Predictions", "Select a preset or add a custom trial and choose starting amounts. Record your prediction, then close both panels."],
      ["Run molecular model", "View the collection or replay the molecules. Record the water formed and gases left over in Observations."],
      ["Finish experiment", "Try more combinations or select Finish experiment to begin Cleanup."]
    ]]
  ];
  for (const [heading, steps] of sections) {
    const group = element("section");
    const list = element("ol");
    for (const [label, text] of steps) {
      const step = element("li");
      step.append(element("strong", "", label), " — " + text);
      list.append(step);
    }
    group.append(element("h3", "", heading), list);
    guide.append(group);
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
  layer.setAttribute("viewBox", "0 0 1000 577");
  layer.setAttribute("aria-hidden", "true");
  for (const finish of ["edge", "body", "shine"]) {
    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", route);
    path.setAttribute("class", finish);
    layer.append(path);
  }
  return layer;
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
  const assembled = ["left", "right", ...coolingPieces, "beaker"].every(show);
  const backdrop = assembled ? "assembled-open-docks.png" : "starting-off.png";
  bench.append(tableLayer("faucet-states/" + backdrop, "table-backdrop"));
  if (assembled && flowing) bench.append(tableLayer("faucet-states/" + backdrop, "table-backdrop cooling-tint"));
  if (tableRun.tap) bench.append(tableLayer(
    "faucet-states/" + (assembled ? "assembled-open-docks-light-blue.png" : "tap-on-sink.png"),
    "table-backdrop table-lever-on"));

  function sprite(src, bounds, position, cls) {
    const holder = element("div", "table-sprite " + (cls || ""));
    const [width, height, x, y, right, bottom] = bounds;
    const [left, top, w, h] = position;
    holder.style.cssText = "left:" + left + "%;top:" + top + "%;width:" + w + "%;height:" + h + "%";
    const pic = tableLayer(src);
    pic.style.cssText = "width:" + (100 * width / (right-x)) + "%;height:" + (100 * height / (bottom-y)) +
      "%;left:" + (-100 * x / (right-x)) + "%;top:" + (-100 * y / (bottom-y)) + "%";
    holder.append(pic);
    bench.append(holder);
  }

  if (!assembled) {
    if (show("outlet")) bench.append(hoseLayer(
      "M 363,185 C 363,158 397,158 421,181 C 460,219 473,360 543,412 C 606,459 680,423 731,390 C 783,356 809,387 826,436", flowing));
    if (show("stand")) {
      if (show("condenser")) sprite("cutouts-v2/stand-clamp-condenser-" + (flowing ? "wet" : "dry") + ".png",
        [1649,954,426,30,1361,924], [28.8,11.2,36.9,64.1], flowing ? "wet-condenser" : "dry-condenser");
      else if (show("clamp")) sprite("cutouts-v2/stand-clamp.png", [1024,1536,284,66,740,1472], [39,11.2,12.2,64.1]);
      else sprite("cutouts-v2/stand.png", [1024,1536,290,99,735,1480], [39,11.2,12.2,64.1]);
    }
    if (show("beaker")) sprite("cutouts/beaker.png", [1312,1199,332,205,961,983], [61.3,54.7,8.25,17.7], "tinted-beaker");
    if (show("inlet")) {
      const anchored = (pieces.condenser && pieces.connector) ? "both" : pieces.inlet === "inlet-faucet" ? "faucet" : "condenser";
      const routes = {
        both: "M 531,291 C 532,357 564,425 642,435 C 735,448 856,403 872,339",
        faucet: "M 660,411 C 739,460 856,403 872,339",
        condenser: "M 531,291 C 532,357 564,425 642,435 C 683,441 713,433 742,417"
      };
      bench.append(hoseLayer(routes[anchored], flowing));
    }
    if (show("connector")) sprite("cutouts/faucet-connector.png", [1536,1024,632,200,905,826], [86.05,51,2.35,8.1]);
  }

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
    sprite("cutouts-v2/" + name + ".png", cartridgeArt[name], [left, 44.3, width, 27.95]);
  }

  if (flowing && !assembled) bench.append(element("div", "table-water-motion returning-water"));
  if (freeStream) bench.append(element("div", "table-water-motion direct-water" +
    (show("connector") ? " from-connector" : "")));
  if (tableRun.resultView && !tableRun.reset) bench.append(element("div", "collection-drip"));

  if (phase === "Experiment") for (const [target, label] of placementTargets) {
    if ((target === "clamp" && pieces.clamp) ||
        (target === "condenser" && (!pieces.clamp || pieces.condenser))) continue;
    const spot = button("", "table-spot spot-" + target);
    spot.id = "drop-" + target;
    spot.title = label;
    spot.setAttribute("aria-label", label);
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
      if (returning) place(returning);
      else announce("Drag equipment from the Backpack, or select an item and then this spot.");
    };
    bench.append(spot);
  }

  const blocked = Boolean(pieces.inlet && pieces.connector && !coolingReady());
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
  bench.append(tap);

  if (phase === "Cleanup") {
    const rack = element("div", "bench-rack", "Drying rack");
    for (const id of ["beaker", "condenser"].filter(id => tableRun.rinsed[id])) {
      const item = element("span", "drying-item drying-" + id);
      item.title = id + " on drying rack";
      item.append(artwork(id === "beaker" ? {src: tableArt + "cutouts/beaker.png"} : {src: "liebig-condenser.png"}));
      rack.append(item);
    }
    bench.append(rack);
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

function trialRows() {
  if (!tableRun.notebookRows) {
    tableRun.notebookRows = presets.map((amounts, index) => ({
      inputs: [...amounts], prediction: index === 0 ? tableRun.prediction : "", observations: "", preset: true
    }));
    for (const [index, trial] of tableRun.trials.entries()) {
      const row = tableRun.notebookRows.find(candidate => candidate.trialIndex === undefined &&
        candidate.inputs[0] === trial.h2 && candidate.inputs[1] === trial.o2);
      const entry = { inputs: [trial.h2, trial.o2], prediction: trial.prediction, observations: trial.observations, trialIndex: index };
      if (row) Object.assign(row, entry);
      else tableRun.notebookRows.push(entry);
    }
    tableRun.selectedRow = Math.max(0, tableRun.notebookRows.findIndex(row => row.trialIndex === undefined));
  }
  for (const row of tableRun.notebookRows) {
    if (row.trialIndex !== undefined) tableRun.trials[row.trialIndex].entered = row;
  }
  return tableRun.notebookRows;
}

function currentTrialRow() {
  const rows = trialRows();
  return rows[tableRun.selectedRow ?? 0];
}

function doseControl(label, row, index) {
  const select = element("select");
  select.setAttribute("aria-label", label);
  for (let dose = 1; dose <= 10; dose++) {
    const option = element("option", "", mol(dose));
    option.value = dose;
    select.append(option);
  }
  select.value = row.inputs[index];
  select.onchange = () => {
    row.inputs[index] = Number(select.value);
    writeTableData(tableRunKey, tableRun);
  };
  return select;
}

function formatTrial(trial) {
  return "Water formed " + mol(trial.water) + " · H₂ left " + mol(trial.h2Left) + " · O₂ left " + mol(trial.o2Left);
}

function renderNotebook() {
  const notebook = element("div", "table-notebook");
  const rows = trialRows();
  const selected = tableRun.selectedRow ?? 0;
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

  panel.append(makeTable("Predictions", ["Trial", "H₂", "O₂", "Your prediction", "Use for next run"], (row, index) => {
    const editable = phase === "Experiment" && !row.preset && row.trialIndex === undefined;
    const inputs = row.inputs.map((dose, gas) => editable
      ? doseControl((gas ? "Oxygen" : "Hydrogen") + " for trial " + (index + 1), row, gas) : mol(dose));
    const use = workAction(index === selected ? "Selected" : "Select", "select-row-" + index, () => {
      tableRun.selectedRow = index;
      updateTable("select-row-" + index);
    }, phase !== "Experiment" || row.trialIndex !== undefined || index === selected);
    return [...inputs, notebookField("Prediction " + (index + 1), row.prediction, value => {
      row.prediction = value;
      if (row.trialIndex !== undefined) tableRun.trials[row.trialIndex].prediction = value;
    }), use];
  }));
  panel.append(makeTable("Observations", ["Trial", "H₂ reacted", "O₂ reacted", "H₂O formed", "H₂ left", "O₂ left", "Notes"], (row, index) => {
    const numbers = ["H₂ reacted", "O₂ reacted", "H₂O formed", "H₂ left", "O₂ left"];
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
    return [...cells, notebookField("Notes " + (index + 1), row.observations, value => {
      row.observations = value;
      if (row.trialIndex !== undefined) tableRun.trials[row.trialIndex].observations = value;
    })];
  }));
  notebook.append(panel);
  if (phase === "Experiment") notebook.append(workAction("Add custom trial", "add-notebook-row", () => {
    rows.push({inputs: [2, 1], prediction: "", observations: ""});
    tableRun.selectedRow = rows.length - 1;
    updateTable("add-notebook-row");
  }));
  return notebook;
}

function archivedNotebook() {
  const content = element("div", "safety-handout");
  for (const [index, trials] of (tableArchive["making-water"] ?? []).entries()) {
    const log = element("ol");
    for (const trial of trials) {
      const row = element("li");
      row.append(element("strong", "", mol(trial.h2) + " H₂ + " + mol(trial.o2) + " O₂"),
        element("p", "", formatTrial(trial)),
        element("p", "", "Prediction: " + (trial.prediction || "—")),
        element("p", "", "Observations: " + (trial.observations || "—")));
      if (trial.entered?.observed?.some(Boolean)) {
        const labels = ["H₂ reacted", "O₂ reacted", "H₂O formed", "H₂ left", "O₂ left"];
        row.append(element("p", "", "Recorded amounts: " + trial.entered.observed
          .map((value, index) => value && labels[index] + " " + value).filter(Boolean).join(" · ")));
      }
      log.append(row);
    }
    content.append(sectionWithHeading("Completed experiment " + (index + 1), log));
  }
  return content;
}

function showReactionWarning() {
  const warning = get("reaction-warning");
  warning.replaceChildren();
  warning.hidden = false;
  warning.tabIndex = -1;
  warning.setAttribute("role", "dialog");
  warning.setAttribute("aria-modal", "true");
  warning.setAttribute("aria-label", "Virtual reaction safety warning");
  const backpack = document.querySelector(".backpack");
  activity.inert = true;
  get("lab-controls").inert = true;
  backpack.inert = true;
  warning.focus();
  const bang = element("div", "reaction-bang", "BANG!");
  warning.append(bang);
  warning.animate([{backgroundColor: "transparent"}, {backgroundColor: "#0a1019"}],
    {duration: 2000, fill: "forwards"});
  // A short synthesized cue avoids relying on an external audio asset.
  try {
    const audio = new AudioContext();
    const burst = audio.createBuffer(1, audio.sampleRate * .22, audio.sampleRate);
    const samples = burst.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = (Math.random() * 2 - 1) * (1 - i / samples.length) ** 3;
    const source = audio.createBufferSource();
    const volume = audio.createGain();
    volume.gain.value = .18;
    source.buffer = burst;
    source.connect(volume).connect(audio.destination);
    source.onended = () => audio.close();
    source.start();
  } catch {}
  setTimeout(() => {
    bang.remove();
    const message = element("p", "", warningText);
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reducedMotion) {
      const typed = element("span");
      typed.setAttribute("aria-hidden", "true");
      message.className = "screen-reader-text";
      warning.append(message, typed);
      let length = 0;
      const typing = setInterval(() => {
        length = Math.min(length + 2, warningText.length);
        typed.textContent = warningText.slice(0, length);
        if (length === warningText.length) {
          clearInterval(typing);
          addContinue();
        }
      }, 25);
    } else {
      warning.append(message);
      addContinue();
    }
  }, 2000);

  function addContinue() {
    const proceed = action("Continue to results", () => {
      tableRun.warningSeen = true;
      warning.hidden = true;
      activity.inert = false;
      get("lab-controls").inert = false;
      backpack.inert = false;
      updateTable("show-collection");
    }, true);
    warning.append(proceed);
    proceed.focus();
  }
}

function runModel() {
  const row = currentTrialRow();
  if (!row || row.trialIndex !== undefined) return;
  const [h2, o2] = row.inputs;
  row.trialIndex = tableRun.trials.length;
  tableRun.trials.push({ h2, o2, ...modelTrial(h2, o2), prediction: row.prediction, observations: row.observations, entered: row });
  const next = trialRows().findIndex(candidate => candidate.trialIndex === undefined);
  if (next !== -1) tableRun.selectedRow = next;
  tableRun.resultView = "";
  writeTableData(tableRunKey, tableRun);
  // Save the result before the warning so a refresh can reopen it without duplicating the trial.
  if (!tableRun.warningSeen) showReactionWarning();
  else updateTable("show-collection");
}

function renderResult(trial) {
  const view = element("div", "trial-result");
  view.append(element("p", "", formatTrial(trial)));
  const actions = element("div", "table-actions");
  for (const [id, label, mode] of [["show-collection", "Show collection", "collection"], ["show-molecules", "Replay molecules", "molecules"]]) {
    actions.append(workAction(label, id, () => {
      tableRun.resultView = mode;
      updateTable(id);
    }));
  }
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
    view.append(reaction, element("p", "", "One reaction group is shown. The totals above include the whole trial."));
  }
  if (tableRun.resultView) view.append(element("p", "", "Water vapor condenses and collects in the beaker. The leftover gases are shown in the trial totals."));
  return view;
}

function cleanupControls(workspace) {
  const controls = element("div", "table-actions");
  const readyToRinse = !tableRun.tap && tableRun.reset;
  controls.append(
    workAction("Reset chamber", "reset-chamber", () => {
      tableRun.reset = true;
      updateTable("rinse-beaker");
    }, tableRun.tap || tableRun.reset),
    ...["beaker", "condenser"].map(id => workAction(
      tableRun.rinsed[id] ? "✓ " + id + " on drying rack" : "Rinse and rack " + id,
      "rinse-" + id, () => {
        tableRun.rinsed[id] = true;
        const other = id === "beaker" ? "condenser" : "beaker";
        updateTable(tableRun.rinsed[other] ? "return-supplies" : "rinse-" + other);
      }, !readyToRinse || tableRun.rinsed[id])),
    workAction(tableRun.returned ? "✓ Supplies returned" : "Return remaining supplies", "return-supplies", () => {
      tableRun.returned = true;
      returnTableEquipment();
      updateTable("finish-cleanup");
    }, !tableRun.rinsed.beaker || !tableRun.rinsed.condenser || tableRun.returned),
    workAction("Return to lab", "finish-cleanup", () => {
      const id = activeExperiment.id;
      (tableArchive[id] ??= []).push(tableRun.trials);
      writeTableData(tableArchiveKey, tableArchive);
      setActiveExperiment(null);
      closeActivity();
      announce("Experiment completed. The notebook was saved.");
    }, !tableRun.returned, true)
  );
  workspace.append(controls);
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
    close.onclick = () => {
      tablePanels[key] = false;
      renderActivity(false);
      get(key + "-shortcut").focus();
    };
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
  const loopReady = coolingReady();
  const allPlaced = loopReady && ["left", "right", "beaker"].every(id => tableRun.pieces[id]);
  const equipmentReady = requirements.every(entry => remainingQuantity(entry) === 0);
  workspace.inert = tablePanels.instructions || tablePanels.notebook;
  if (phase === "Experiment") {
    const hasPlacement = Object.keys(tableRun.pieces).length > 0;
    workspace.append(element("p", "", "Drag your equipment from the Backpack onto the table. Click the faucet lever to control the water."));
    if (hasPlacement || tableRun.tap) workspace.append(workAction("Clear table layout", "clear-table-layout", () => {
      returnTableEquipment();
      tableRun.pieces = {};
      tableRun.tap = false;
      tableRun.resultView = "";
      updateTable("table-tap");
      announce("Table cleared. Placed equipment returned to the Backpack.");
    }));
  }
  if (phase === "Cleanup") {
    cleanupControls(workspace);
    return layout;
  }
  if (!equipmentReady) workspace.append(sectionWithHeading("Still needed", checklist(requirements.filter(entry => remainingQuantity(entry) > 0))));
  const latest = tableRun.trials.at(-1);
  const waitingForWarning = latest && !tableRun.warningSeen;
  const next = currentTrialRow();
  if (!waitingForWarning && next.trialIndex === undefined) {
    workspace.append(element("p", "", "Next trial · " + mol(next.inputs[0]) + " H₂ + " + mol(next.inputs[1]) + " O₂"));
  }
  const trials = element("div", "table-actions");
  trials.append(workAction(waitingForWarning ? "View safety warning" : "Run molecular model", "run-model",
    waitingForWarning ? showReactionWarning : runModel,
    !waitingForWarning && (!allPlaced || !tableRun.tap || !equipmentReady || currentTrialRow().trialIndex !== undefined), true),
  workAction("Finish experiment", "finish-experiment", () => {
    setActiveExperiment(activeExperiment.id, "Cleanup");
    updateTable("table-tap");
  }, !latest || waitingForWarning));
  workspace.append(trials);
  if (latest && !waitingForWarning) workspace.append(renderResult(latest));
  return layout;
}
