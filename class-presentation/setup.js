"use strict";

const experimentName = "Making Water from Hydrogen and Oxygen";
const experiments = [{ id: "making-water", name: experimentName, setting: "virtual" }];
const experimentStorageKey = "class-presentation-chemistry-lab-active-experiment";
const gasIds = ["hydrogen-cartridge", "oxygen-cartridge"];
const safetyIds = ["splash-goggles", "protective-gloves", "earplugs", "fire-extinguisher"];
const safetyDisplayIds = ["splash-goggles", "protective-gloves", "earplugs", "lab-apron", "fire-extinguisher"];
const wearable = [
  ["splash-goggles", "Goggles"],
  ["protective-gloves", "Gloves"],
  ["earplugs", "Earplugs"],
  ["lab-apron", "Apron"],
];
const fixtures = {
  eyewash: ["Eyewash station", "eyewash-practice.png", "Flushes contaminants from the eyes with water.", "Press the yellow foot pedal to start the water. Remove your goggles so the water can reach your eyes.", "Press yellow foot pedal"],
  shower: ["Safety shower", "safety-shower-v2.png", "Rinses chemical contamination from the body with an overhead flow of water.", "Stand under the shower and pull the yellow triangle to start the water.", "Pull yellow triangle"],
};
const practice = get("safety-practice");
let fixtureId;
let practiceFinishing = false;
const wearIconPaths = {
  "lab-apron": "M9 7c0-4 6-4 6 0m-6 0h6l1 6 3 3v5H5v-5l3-3 1-6Zm-4 9-3 1m17-1 3 1",
  "splash-goggles": "M2.5 9.7c0-1.3 1-2.4 2.4-2.4h14.2c1.4 0 2.4 1.1 2.4 2.4v3.8a3 3 0 0 1-3 3h-2.4c-1 0-1.8-.4-2.4-1.1l-.8-1a1.2 1.2 0 0 0-1.8 0l-.8 1c-.6.7-1.4 1.1-2.4 1.1H5.5a3 3 0 0 1-3-3V9.7ZM0.8 10.5h1.7m19 0h1.7",
  "protective-gloves": "M5.7 20.5v-3.1l-3.1-4a1.2 1.2 0 0 1 1.8-1.6l2 1.8V6.3a1 1 0 0 1 2 0v4.1-6a1 1 0 0 1 2 0v6-7a1 1 0 0 1 2 0v7-5.5a1 1 0 0 1 2 0v6.6-3.8a1 1 0 0 1 2 0v6.5c0 1.6-.5 2.5-1.2 3.6v2.7H5.7Zm11.7-1.8h3.3V16c.6-1 .9-2.1.9-3.3V8.9",
  "earplugs": "M3.4 17.2 4.7 7a2.8 2.8 0 0 1 5.6 0l1.3 10.2c.2 1.1-.7 2-1.8 2H5.2c-1.1 0-2-.9-1.8-2Zm9 0L13.7 7a2.8 2.8 0 0 1 5.6 0l1.3 10.2c.2 1.1-.7 2-1.8 2h-4.6c-1.1 0-2-.9-1.8-2Z",
};

function wearIcon(id) {
  const namespace = "http://www.w3.org/2000/svg";
  const icon = document.createElementNS(namespace, "svg");
  icon.setAttribute("viewBox", "0 0 24 24");
  icon.setAttribute("aria-hidden", "true");
  const mark = document.createElementNS(namespace, "path");
  mark.setAttribute("d", wearIconPaths[id]);
  icon.append(mark);
  return icon;
}
const activity = get("activity");
const activityContent = get("activity-content");
const scene = document.querySelector(".scene");
let activeExperiment = readActiveExperiment();
let phase = activeExperiment?.phase ?? null;
let filter = "all";
let activityView = null;
let activityOpener;

function readActiveExperiment() {
  try {
    const saved = JSON.parse(localStorage.getItem(experimentStorageKey));
    if (experiments.some(entry => entry.id === saved?.id) &&
        ["Setup", "Experiment", "Cleanup"].includes(saved.phase)) return saved;
  } catch {}
  return null;
}

function setActiveExperiment(id, nextPhase) {
  activeExperiment = id ? { id, phase: nextPhase } : null;
  phase = activeExperiment?.phase ?? null;
  get("instructions-shortcut").hidden = !activeExperiment;
  try {
    if (activeExperiment) localStorage.setItem(experimentStorageKey, JSON.stringify(activeExperiment));
    else localStorage.removeItem(experimentStorageKey);
  } catch {}
}

function openExperiment(entry) {
  if (activeExperiment && activeExperiment.id !== entry.id) return;
  const firstOpen = !activeExperiment;
  if (firstOpen) {
    resetTableRun();
    setActiveExperiment(entry.id, "Setup");
  }
  showActivity(firstOpen ? "full" : "instructions");
}

const requirements = [
  ...gasIds.map(id => ({ id, label: byId.get(id).name })),
  { id: "matches", label: byId.get("matches").name },
  { id: "beaker", sizes: ["50 mL", "100 mL"], label: "Small beaker (50 or 100 mL)" },
  { id: "condenser", variation: "Liebig", label: "Liebig condenser" },
  { id: "ring-stand", label: "Ring stand" },
  { id: "utility-clamp", label: "Utility clamp" },
  { id: "tubing", variation: "Flexible tubing", quantity: 2, label: "Flexible tubing" },
  { id: "connectors", variation: "Straight connector", label: "Straight connector" },
  ...safetyIds.map(id => ({ id, label: byId.get(id).name })),
  ...wearable.filter(([id]) => id !== "lab-apron").map(([id, label]) => ({ id, wear: true, label: "Wear " + label.toLowerCase() })),
];

function quantityInBackpack(requirement) {
  return inventory.reduce((total, stack) => {
    const matches = stack.id === requirement.id &&
      (!requirement.variation || stack.variation === requirement.variation) &&
      (!requirement.sizes || requirement.sizes.includes(stack.size));
    return total + (matches ? stack.count : 0);
  }, 0);
}

function remainingQuantity(requirement) {
  if (requirement.wear) return worn.has(requirement.id) ? 0 : 1;
  const collected = quantityInBackpack(requirement) + quantityOnTable(requirement) + Number(worn.has(requirement.id));
  return Math.max(0, (requirement.quantity ?? 1) - collected);
}

function sectionWithHeading(heading, contents) {
  const section = element("section");
  section.append(element("h2", "", heading), contents);
  return section;
}

function checklist(entries) {
  const list = element("ul", "checklist");
  for (const entry of entries) {
    const remaining = remainingQuantity(entry);
    const complete = remaining === 0;
    const row = element("li", complete ? "done" : "");
    const label = entry.quantity > 1 ? entry.label + " × " + (complete ? entry.quantity : remaining) : entry.label;
    const mark = element("input", "checklist-box");
    mark.type = "checkbox";
    mark.checked = complete;
    mark.disabled = true;
    mark.setAttribute("aria-label", complete ? label + ", complete" : label + ", still needed");
    row.append(mark, element("span", "", label));
    list.append(row);
  }
  return list;
}

function action(label, onClick, primary = false) {
  const control = button(label, primary ? "activity-action primary" : "activity-action");
  control.onclick = onClick;
  return control;
}

function refreshWearControls() {
  const controls = get("wear-controls");
  controls.replaceChildren();
  for (const [id, label] of wearable) {
    const on = worn.has(id);
    if (!on && !quantityInBackpack({ id })) continue;
    const title = (on ? "Remove " : "Wear ") + label.toLowerCase();
    const toggle = action("", () => {
      if (worn.delete(id)) {
        addToInventory(byId.get(id));
      } else {
        const index = inventory.findIndex(stack => stack.id === id);
        if (index < 0) return;
        worn.add(id);
        if (--inventory[index].count === 0) inventory.splice(index, 1);
        returning = null;
        commit("Put on " + label.toLowerCase() + ".");
      }
      refreshWearControls();
      controls.querySelector("[data-wear='" + id + "']")?.focus();
    });
    toggle.replaceChildren(wearIcon(id));
    toggle.title = title;
    toggle.setAttribute("aria-label", title);
    toggle.dataset.wear = id;
    toggle.setAttribute("aria-pressed", String(on));
    controls.append(toggle);
  }
  get("lab").classList.toggle("goggles-worn", worn.has("splash-goggles"));
}

function supplyCards(ids) {
  const grid = element("div", "supply-grid");
  for (const id of ids) {
    const entry = byId.get(id);
    const card = element("div", "supply-card");
    const on = worn.has(id);
    const collected = on || quantityInBackpack({ id }) > 0;
    const add = action(on ? "Worn" : collected ? "In backpack" : "Add to Backpack", () => {
      addToInventory(entry);
      refreshWearControls();
      renderActivity(false);
    }, !collected);
    add.disabled = collected;
    add.setAttribute("aria-label", on ? entry.name + " worn" : collected ? entry.name + " in backpack" : "Add " + entry.name + " to Backpack");
    card.append(artwork(entry.art), element("strong", "", entry.name), add);
    grid.append(card);
  }
  return grid;
}

function experimentPicker() {
  const fragment = document.createDocumentFragment();
  if (activeExperiment) {
    const active = experiments.find(entry => entry.id === activeExperiment.id);
    const status = element("div", "active-experiment");
    const controls = element("div", "active-experiment-controls");
    controls.append(
      action("Resume instructions", () => openExperiment(active), true),
      action("End experiment", () => showActivity("end-experiment"))
    );
    status.append(element("h2", "", "In progress"),
      element("p", "", active.name + " · " + phase),
      element("p", "", "End this experiment before starting another."), controls);
    fragment.append(status);
  }
  const label = element("label", "activity-filter", "Show");
  const select = element("select");
  for (const [value, text] of [["all", "All experiments"], ["virtual", "Virtual only"], ["real", "Real-lab activity"]]) {
    const option = element("option", "", text);
    option.value = value;
    select.append(option);
  }
  select.value = filter;
  select.onchange = () => {
    filter = select.value;
    renderActivity(false);
    activityContent.querySelector("select").focus();
  };
  label.append(select);
  fragment.append(label);
  const matches = experiments.filter(entry => filter === "all" || entry.setting === filter);
  for (const entry of matches) {
    const card = button("", "activity-entry");
    const virtual = entry.setting === "virtual";
    card.append(element("span", "", entry.name),
      element("span", virtual ? "activity-tag" : "activity-tag real-lab", virtual ? "Virtual only" : "Real-lab activity"));
    if (isExperimentCompleted(entry.id)) {
      card.append(element("span", "activity-tag real-lab", "Completed"));
      if (!activeExperiment) card.append(element("span", "", "Start again"));
    }
    card.disabled = Boolean(activeExperiment && activeExperiment.id !== entry.id);
    card.onclick = () => openExperiment(entry);
    fragment.append(card);
    if (isExperimentCompleted(entry.id)) {
      fragment.append(action("Review completed notebook", () => showActivity("completed-notebook")));
    }
  }
  if (!matches.length) fragment.append(element("p", "", "No experiments match this filter."));
  return fragment;
}

function endExperimentScreen() {
  const content = document.createDocumentFragment();
  const controls = element("div", "active-experiment-controls");
  controls.append(action("Keep experiment", () => showActivity("experiments")),
    action("End experiment", () => {
      if (phase === "Cleanup" && (!cleanupComplete() || !saveFinishedNotebook())) return;
      resetTableRun();
      setActiveExperiment(null);
      showActivity("experiments");
    }, true));
  const cleaning = phase === "Cleanup";
  controls.lastElementChild.disabled = cleaning && !cleanupComplete();
  const message = cleaning
    ? cleanupComplete() ? "Cleanup is complete. Your Notebook is saved."
      : "Complete the cleanup checklist in Instructions before ending the experiment."
    : "This ends the current experiment and clears its stage. Items stay in your backpack.";
  content.append(element("p", "", message), controls);
  return content;
}

function instructionSheet(full) {
  const fragment = document.createDocumentFragment();
  if (full) {
    fragment.append(
      sectionWithHeading("Objective", element("p", "", "Explore how starting amounts of hydrogen and oxygen affect how much water forms and which reactants are left over.")),
      sectionWithHeading("Safety", element("p", "", "Virtual lab only. Put on splash goggles, gloves, and earplugs. Collect the fire extinguisher and keep it in your backpack.")),
      sectionWithHeading("Required equipment and materials", checklist(requirements.filter(entry => !entry.wear)))
    );
  }
  if (phase === "Setup" || full) {
    const setup = element("div");
    setup.append(element("p", "", "Collect the gases below, visit Equipment and Safety, and put on your safety gear. Open the Table when the checklist is complete."));
    if (!full) setup.append(checklist(requirements));
    fragment.append(sectionWithHeading("Setup", setup), sectionWithHeading("Collect the gas cartridges", supplyCards(gasIds)));
  }
  if (full || phase === "Experiment") {
    fragment.append(tableInstructions("Experiment"));
  }
  if (full || phase === "Cleanup") {
    fragment.append(tableInstructions("Cleanup"));
  }
  fragment.append(action("Put away instructions", closeActivity, true));
  return fragment;
}

function tableStatus() {
  const fragment = document.createDocumentFragment();
  if (!phase) {
    fragment.append(element("p", "", "Select an experiment before setting up the table."),
      action("Choose experiment", () => showActivity("experiments"), true));
    return fragment;
  }
  if (phase === "Setup") {
    const missing = requirements.filter(entry => remainingQuantity(entry) > 0);
    if (missing.length) {
      fragment.append(sectionWithHeading("Setup is incomplete", checklist(missing)),
        action("Open setup instructions", () => showActivity("instructions"), true));
      return fragment;
    }
    setActiveExperiment(activeExperiment.id, "Experiment");
  }
  return renderExperimentTable();
}

function safetyScreen() {
  const content = document.createDocumentFragment();
  content.append(action("Read the lab safety handout", () => showActivity("safety-handout"), true));
  if (phase === "Cleanup") {
    content.append(sectionWithHeading("Return safety equipment", cleanupReturnCards(cleanupSafetyIds(), "safety")));
  } else {
    content.append(sectionWithHeading("Collect safety equipment", supplyCards(safetyDisplayIds)));
  }
  const grid = element("div", "supply-grid");
  for (const [id, [name, src]] of Object.entries(fixtures)) {
    const card = button("", "card");
    card.append(artwork({src}), element("span", "", name));
    card.onclick = () => { fixtureId = id; showActivity("fixture"); };
    grid.append(card);
  }
  content.append(sectionWithHeading("Emergency fixtures", grid));
  return content;
}

const safetyHandout = [
  ["General rules", [
    ["Before you start", "Read the activity and safety instructions. Follow your instructor’s written and spoken directions, and ask if any step is unclear."],
    ["Stay with the assigned work", "Never work unsupervised or try an unapproved experiment. No horseplay, pranks, or distractions."],
    ["Keep the room clear", "Keep aisles, exits, and work surfaces clear. Store bags and coats out of the way, and stay off the benches."],
    ["Keep food and personal items away", "No food, drinks, gum, or cosmetics. Keep your hands away from your face and leave contact lenses alone during lab work."]
  ]],
  ["Protect yourself", [
    ["Wear approved eye protection", "Keep it on during lab work. Wear the apron, gloves, and other protection your instructor specifies."],
    ["Dress for lab work", "Wear closed-toe shoes and clothing that covers your legs. Tie back long hair and secure loose sleeves or clothing."],
    ["Know where to get help", "Locate the nearest exit, eyewash, safety shower, and fire extinguisher. Learn your classroom’s emergency procedures and where the water and gas shutoffs are."],
    ["Report problems immediately", "Tell your instructor about every spill, injury, breakage, or accident, even a minor one."]
  ]],
  ["Handle chemicals and equipment safely", [
    ["Check the label and concentration", "Treat chemicals and specimens as hazardous. Clearly label containers and use a clean spatula or scoop for each substance."],
    ["Never taste or sniff directly", "Avoid touching chemicals. If your instructor directs you to check an odor, gently waft it toward your nose."],
    ["Use heat carefully", "Follow your instructor’s directions for burners and hot plates. Point heated test tubes away from everyone, set hot glassware on a heat-resistant surface, and turn heat sources off when idle."],
    ["Use the right tool", "Use a stirring rod for stirring. Keep thermometers and other items that can roll in a tray or holder."],
    ["Keep electricity away from water", "Use grounded outlets as directed, report damaged wiring, and grip the plug when unplugging equipment."],
    ["For an assigned acid dilution", "Under your instructor’s direction, add acid to water. Never pour water into acid."]
  ]],
  ["Clean up before you leave", [
    ["Dispose of waste as directed", "Never put solids down the drain or pour leftover chemicals back into stock bottles. Follow your instructor’s directions for used matches and other waste."],
    ["Keep hands off broken glass", "Tell the instructor. Use a brush, dustpan, and designated glass container if directed."],
    ["Leave the lab ready for the next class", "Return supplies as directed, keep lab materials in the room, tidy the bench, and wash your hands with soap and water."]
  ]]
];

function safetyHandoutScreen() {
  const handout = element("article", "safety-handout");
  handout.append(element("p", "handout-lead", "Read these rules before doing lab work. Ask your instructor whenever you are unsure how to proceed."));
  for (const [heading, rules] of safetyHandout) {
    const list = element("ul");
    for (const [emphasis, guidance] of rules) {
      const row = element("li");
      row.append(element("strong", "", emphasis), element("p", "", guidance));
      list.append(row);
    }
    handout.append(sectionWithHeading(heading, list));
  }
  handout.append(element("footer", "", "Adapted from Laboratory Safety Agreement (Science Notes) and Student Chemistry Laboratory Safety Agreement (Carolina Biological Supply Company)."));
  return handout;
}

function fixtureDetail() {
  const [name, src, description, instruction] = fixtures[fixtureId];
  const detail = element("div", "detail");
  const info = element("div", "info");
  const use = action("Use " + name.toLowerCase(), startPractice);
  use.classList.add("yellow-action");
  info.append(element("p", "", description),
    sectionWithHeading("How to use it", element("p", "", instruction)),
    element("p", "practice-note", "The practice scene compresses the rinse into a few seconds. In a real emergency, start rinsing immediately, alert your instructor, and follow your lab’s emergency procedure."),
    use, action("Back to Safety", () => showActivity("safety")));
  detail.append(artwork({src}, name), info);
  return detail;
}

function startPractice() {
  const [name, src, , , controlName] = fixtures[fixtureId];
  activity.hidden = true;
  practice.hidden = false;
  practice.className = fixtureId;
  const frame = element("div", "practice-frame");
  const image = element("img");
  image.src = src;
  image.alt = name;
  const water = element("div", "practice-water");
  water.setAttribute("aria-hidden", "true");
  for (let index = 0; index < 12; index++) {
    const stream = element("span");
    stream.style.setProperty("--stream", index);
    water.append(stream);
  }
  const control = button("", "fixture-control");
  control.title = controlName;
  control.setAttribute("aria-label", controlName);
  control.onclick = () => {
    if (control.disabled) return;
    control.disabled = true;
    frame.classList.add("water-running");
    if (fixtureId === "eyewash" && worn.has("splash-goggles")) {
      const remove = action("Remove goggles to rinse", () => {
        worn.delete("splash-goggles");
        addToInventory(byId.get("splash-goggles"));
        refreshWearControls();
        remove.remove();
        finishPractice();
      }, true);
      remove.classList.add("practice-prompt");
      practice.append(remove);
      remove.focus();
    } else {
      finishPractice();
    }
  };
  if (fixtureId === "shower") {
    let pullStart;
    control.onpointerdown = event => {
      pullStart = event.clientY;
      control.setPointerCapture(event.pointerId);
    };
    control.onpointerup = event => {
      if (pullStart !== undefined && event.clientY - pullStart >= 8) control.click();
      pullStart = undefined;
    };
    control.onpointercancel = () => { pullStart = undefined; };
  }
  const exit = button("×", "practice-exit");
  exit.setAttribute("aria-label", "Exit safety practice");
  exit.onclick = () => {
    if (practiceFinishing) return;
    practice.hidden = true;
    showActivity("fixture");
  };
  frame.append(image, water, control);
  practice.replaceChildren(frame, exit);
  control.focus();
}

function finishPractice() {
  practiceFinishing = true;
  const curtain = get("safety-fade");
  const duration = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 2000;
  window.setTimeout(async () => {
    curtain.hidden = false;
    const fade = (from, to) => curtain.animate([{opacity: from}, {opacity: to}], {duration, fill: "forwards"});
    const darken = fade(0, 1);
    await darken.finished;
    practice.hidden = true;
    closeActivity();
    const brighten = fade(1, 0);
    await brighten.finished;
    curtain.hidden = true;
    darken.cancel();
    brighten.cancel();
    practiceFinishing = false;
    announce("Simulated rinse complete.");
  }, 650);
}

function dismissEquipmentObservation() {
  const dialog = get("equipment-observation");
  if (!dialog?.open) return;
  dialog.restoreOpener = false;
  dialog.close();
}

function renderActivity(navigate, keepObservation = false) {
  if (!keepObservation) dismissEquipmentObservation();
  const titles = {
    experiments: "Experiments", full: activeExperiment && experiments.find(entry => entry.id === activeExperiment.id).name,
    instructions: phase + " instructions", safety: "Safety", table: "Table",
    fixture: fixtures[fixtureId]?.[0], "safety-handout": "Lab safety handout", "end-experiment": "End experiment?",
    "completed-notebook": "Completed experiment notebook", "notebook-history": "Lab notebook"
  };
  get("activity-title").textContent = titles[activityView];
  get("activity-back").hidden = !get("equipment").hidden ||
    !["full", "instructions", "safety-handout", "end-experiment", "completed-notebook"].includes(activityView);
  const scroll = navigate ? 0 : activityContent.scrollTop;
  let content;
  if (activityView === "experiments") content = experimentPicker();
  else if (["completed-notebook", "notebook-history"].includes(activityView)) content = archivedNotebook();
  else if (activityView === "end-experiment") content = endExperimentScreen();
  else if (activityView === "safety") content = safetyScreen();
  else if (activityView === "safety-handout") content = safetyHandoutScreen();
  else if (activityView === "fixture") content = fixtureDetail();
  else if (activityView === "table") content = tableStatus();
  else content = instructionSheet(activityView === "full");
  activityContent.replaceChildren(content);
  activity.classList.toggle("table-workspace", activityView === "table" && phase !== "Setup" && Boolean(phase));
  const tableOpen = activity.classList.contains("table-workspace");
  renderTableWindows(tableOpen);
  get("lab-controls").inert = !tableOpen;
  get("wear-controls").inert = tableOpen;
  get("notebook-shortcut").hidden = !tableOpen;
  for (const key of ["instructions", "notebook"]) {
    const shortcut = get(key + "-shortcut");
    if (tableOpen) shortcut.setAttribute("aria-expanded", String(tablePanels[key]));
    else shortcut.removeAttribute("aria-expanded");
  }
  activityContent.scrollTop = scroll;
  if (navigate) get("activity-title").focus();
}

function showActivity(view, opener) {
  if (!get("equipment").hidden && view !== "instructions") return;
  if (opener) {
    activityOpener = opener;
    if (opener.classList.contains("station")) scene.dataset.station = view;
    else delete scene.dataset.station;
  }
  activityView = view;
  activity.hidden = false;
  scene.inert = true;
  get("equipment").inert = true;
  get("lab-controls").inert = true;
  renderActivity(true);
}

function closeActivity() {
  dismissEquipmentObservation();
  activity.hidden = true;
  delete scene.dataset.station;
  renderTableWindows(false);
  scene.inert = !get("equipment").hidden;
  get("equipment").inert = false;
  get("lab-controls").inert = false;
  get("wear-controls").inert = false;
  const notebook = get("notebook-shortcut");
  notebook.hidden = false;
  notebook.removeAttribute("aria-expanded");
  get("instructions-shortcut").removeAttribute("aria-expanded");
  activityOpener?.focus();
}

for (const [id, view] of [["open-experiments", "experiments"], ["open-safety", "safety"], ["open-table", "table"]]) {
  get(id).onclick = event => showActivity(view, event.currentTarget);
}
for (const key of ["instructions", "notebook"]) {
  get(key + "-shortcut").onclick = event => {
    if (!activity.hidden && activity.classList.contains("table-workspace")) {
      if (tablePanels[key]) {
        closeTablePanel(key);
        return;
      }
      tablePanels[key] = true;
      renderActivity(false);
      event.currentTarget.focus();
    } else if (key === "instructions") showActivity("instructions", event.currentTarget);
    else if (activity.hidden) showActivity("notebook-history", event.currentTarget);
  };
}
get("activity-back").onclick = () => showActivity(activityView === "safety-handout" ? "safety" : "experiments");
get("activity-close").onclick = closeActivity;
document.addEventListener("keydown", event => {
  if (event.key !== "Escape" || event.isComposing || activity.hidden || !get("reaction-warning").hidden) return;
  const panel = event.target.closest?.(".table-window");
  if (panel) {
    event.preventDefault();
    closeTablePanel(panel.id === "table-window-notebook" ? "notebook" : "instructions");
  } else if (activity.classList.contains("table-workspace") && (tablePanels.notebook || tablePanels.instructions)) {
    event.preventDefault();
    closeTablePanel(tablePanels.notebook ? "notebook" : "instructions");
  } else closeActivity();
});
restoreTableEquipment();
refreshWearControls();
get("instructions-shortcut").hidden = !activeExperiment;
