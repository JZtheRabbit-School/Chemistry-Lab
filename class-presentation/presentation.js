"use strict";

const presentationControls = element("div");
presentationControls.id = "presentation-controls";
presentationControls.setAttribute("role", "group");
presentationControls.setAttribute("aria-label", "Class presentation controls");

const presentationSkip = action("", () => {
  if (phase === "Setup") skipEquipmentCollection();
  else if (phase === "Experiment") skipTableAssembly();
  else if (phase === "Cleanup") skipRemainingCleanup();
}, true);

const presentationRestart = action("Restart presentation", () => {
  if (!window.confirm("Restart the presentation and clear the current experiment?")) return;
  for (const key of [storageKey, experimentStorageKey, tableRunKey]) localStorage.removeItem(key);
  location.reload();
});

presentationControls.append(presentationSkip, presentationRestart);
get("lab").append(presentationControls);

function updatePresentationControls() {
  const tableOpen = !activity.hidden && activityView === "table";
  const setupOpen = !activity.hidden && ["full", "instructions"].includes(activityView);
  const showTableSkip = phase === "Experiment" && tableOpen && !tableRun.trials.length &&
    !tablePanels.instructions && !tablePanels.notebook &&
    Object.keys(tableRun.pieces).length < Object.keys(pieceRequirements).length + gasIds.length;
  const label = phase === "Setup" && setupOpen ? "Skip equipment collection"
    : showTableSkip ? "Skip table assembly"
    : phase === "Cleanup" && tableOpen && !cleanupComplete() ? "Skip remaining cleanup" : "";
  presentationSkip.hidden = !label;
  presentationSkip.textContent = label;
}

function skipEquipmentCollection() {
  for (const requirement of requirements.filter(entry => !entry.wear)) {
    const entry = byId.get(requirement.id);
    const missing = remainingQuantity(requirement);
    for (let count = 0; count < missing; count++) {
      addToInventory(entry, requirement.sizes?.[0] ?? entry.sizes?.[0] ?? null,
        requirement.variation ?? entry.variants[0]?.name ?? null);
    }
  }
  refreshWearControls();
  closeActivity();
  updatePresentationControls();
  announce("Required equipment collected. Put on goggles, gloves, and earplugs, then open the Table.");
}

function skipTableAssembly() {
  tableRun.tap = false;
  const pieces = tableRun.pieces;
  for (const target of ["left", "right", "stand", "clamp", "condenser", "connector", "inlet-faucet", "outlet", "beaker"]) {
    for (const stack of inventory) {
      const placement = tablePlacement(target, stack);
      if (!placement) continue;
      moveToTable(placement.piece, placement.value, stack);
      break;
    }
  }
  const message = Object.keys(pieces).length === Object.keys(pieceRequirements).length + gasIds.length
    ? "Table assembled. Turn on the faucet and set the cartridge amounts for the first trial."
    : "Available equipment placed. Collect any remaining equipment to finish the setup.";
  returning = null;
  commit(message);
  updateTable();
}

function skipRemainingCleanup() {
  const dryReturns = [...gasIds, ...cleanupEquipmentIds, ...cleanupSafetyIds()];
  tableRun.cleanupReturns ??= {};
  tableRun.racked ??= {};
  for (const id of dryReturns) tableRun.cleanupReturns[id] = true;
  for (const {id, quantity = 1} of cleanupWetItems) tableRun.racked[id] = quantity;
  tableRun.tap = false;
  delete tableRun.sinkItem;
  worn.clear();
  inventory = [];
  returning = null;
  dragging = null;
  commit("Cleanup complete. Select End experiment to finish.");
  refreshWearControls();
  writeTableData(tableRunKey, tableRun);
  showActivity("end-experiment");
}

const renderPresentationActivity = renderActivity;
renderActivity = (...args) => {
  renderPresentationActivity(...args);
  updatePresentationControls();
};
const closePresentationActivity = closeActivity;
closeActivity = () => {
  closePresentationActivity();
  updatePresentationControls();
};
updatePresentationControls();
