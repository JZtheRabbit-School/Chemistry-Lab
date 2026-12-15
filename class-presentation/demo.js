"use strict";

const catalog = globalThis.equipmentCatalog;
const byId = new Map(catalog.map(item => [item.id, item]));
const setupItems = [
  ["hydrogen-cartridge", "Hydrogen (H₂)", "hydrogen-cartridge.png"],
  ["oxygen-cartridge", "Oxygen (O₂)", "oxygen-cartridge.png"],
  ["splash-goggles", "Splash goggles", "splash-goggles.png"],
  ["protective-gloves", "Protective gloves", "protective-gloves.png"],
  ["earplugs", "Earplugs", "earplugs.png"],
  ["lab-apron", "Lab apron", "lab-apron.png"],
  ["fire-extinguisher", "Fire extinguisher", "fire-extinguisher-v2.png"],
].map(([id, name, src]) => ({ id, name, art: { src }, variants: [] }));
for (const entry of setupItems) byId.set(entry.id, entry);
const categories = [...new Set(catalog.map(item => item.category))];
const categoryArt = new Map([
  ["Glassware & Transfer", ["beaker", "funnel"]],
  ["Measuring & Testing", ["graduated-cylinder", "thermometer"]],
  ["Heating & Handling", ["hot-plate", "crucible-tongs"]],
  ["Setup, Separation & Cleanup", ["ring-stand", "test-tube-brush"]],
]);
// Older illustrations were exported from labeled review sheets.
// Fractions mark the bottom of the artwork above the caption.
const captionCrop = new Map(Object.entries({
  "beaker.png": .84, "erlenmeyer-flask.png": .84, "test-tube.png": .84,
  "test-tube-rack.png": .84, "glass-stirring-rod.png": .77, "watch-glass.png": .77,
  "digital-balance.png": .77, "weighing-boat.png": .69, "lab-thermometer.png": .72,
  "dropper.png": .86, "funnel.png": .86, "wash-bottle.png": .86,
  "lab-spatula.png": .82, "hot-plate.png": .81, "bunsen-burner.png": .84,
  "crucible-with-lid.png": .84, "evaporating-dish.png": .81, "beaker-tongs.png": .81,
  "crucible-tongs.png": .81, "iron-ring.png": .86, "utility-clamp.png": .86,
  "wire-gauze.png": .86, "clay-triangle.png": .85, "filter-paper.png": .85,
  "mortar-and-pestle.png": .85, "indicator-solution.png": .85,
  "burette-clamp.png": .85, "volumetric-flask.png": .87,
  "splash-goggles.png": .85, "protective-gloves.png": .85, "lab-apron.png": .86,
}));
const storageKey = "class-presentation-chemistry-lab-backpack-v1";
const get = id => document.getElementById(id);
const slots = get("slots");
const wearableIds = new Set(["splash-goggles", "protective-gloves", "earplugs", "lab-apron"]);
const worn = new Set();
let tableEquipment = null;
let inventory = readInventory();
let category = null;
let item = null;
let size = null;
let variation = null;
let returning = null;
let dragging = null;

function keyOf(stack) {
  return JSON.stringify([stack.id, stack.size, stack.variation]);
}

function readInventory() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
    const stacks = Array.isArray(saved) ? saved : saved?.inventory;
    tableEquipment = saved?.tableEquipment ?? null;
    if (Array.isArray(saved?.worn)) {
      saved.worn.filter(id => wearableIds.has(id)).forEach(id => worn.add(id));
    }
    if (!Array.isArray(stacks)) return [];
    return stacks.filter(stack => {
      const entry = byId.get(stack?.id);
      return entry && Number.isSafeInteger(stack.count) && stack.count > 0 &&
        (entry.sizes ? entry.sizes.includes(stack.size) : stack.size === null) &&
        (entry.variants.length ? entry.variants.some(v => v.name === stack.variation) : stack.variation === null);
    });
  } catch {
    return [];
  }
}

function announce(message) {
  get("status").textContent = message;
}

function commit(message) {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ inventory, worn: [...worn], tableEquipment }));
    announce(message);
  } catch {
    announce(message + " Browser storage is unavailable.");
  }
  renderInventory();
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function button(label, className) {
  const node = element("button", className, label);
  node.type = "button";
  return node;
}

function glassDropperScale(canvas, asset, capacity) {
  const source = element("img");
  source.onload = () => {
    const [columns, rows, tile] = asset.tile;
    canvas.width = 362;
    canvas.height = 325;
    const ctx = canvas.getContext("2d");
    const tileWidth = source.naturalWidth / columns;
    const tileHeight = source.naturalHeight / rows;
    ctx.drawImage(source, tileWidth * (tile % columns), tileHeight * Math.floor(tile / columns),
      tileWidth, tileHeight * 325 / 362, 0, 0, 362, 325);

    // Use a clean strip of the same glass to replace the printed 1 mL scale.
    ctx.drawImage(canvas, 163, 111, 38, 8, 163, 123, 38, 145);
    ctx.fillStyle = "#164c70";
    ctx.strokeStyle = "#164c70";
    ctx.font = "bold 11px system-ui, sans-serif";
    ctx.textBaseline = "middle";
    ctx.fillText("mL", 177, 132);
    for (let step = 0; step <= 20; step++) {
      const y = 150 + step * 5.8;
      const major = step % 5 === 0;
      ctx.beginPath();
      ctx.moveTo(165, y);
      ctx.lineTo(major ? 176 : 170, y);
      ctx.stroke();
      if (major) ctx.fillText((capacity * (20 - step) / 20).toFixed(2).replace(/\.?0+$/, ""), 177, y);
    }
  };
  source.src = asset.src;
}

function artwork(asset, label, capacity) {
  const frame = element("span", "art");
  if (capacity) {
    const canvas = element("canvas");
    glassDropperScale(canvas, asset, capacity);
    frame.append(canvas);
  } else if (asset.tile) {
    const [columns, rows, index] = asset.tile;
    const col = index % columns;
    const row = Math.floor(index / columns);
    const tile = element("span", "tile");
    const visible = asset.src.endsWith("/instruments.png") ? .88 : .84;
    tile.style.setProperty("--ratio", asset.ratio / visible);
    tile.style.backgroundImage = 'url("' + asset.src + '")';
    tile.style.backgroundSize = (columns * 100) + "% " + (rows * 100 / visible) + "%";
    tile.style.backgroundPosition = (columns > 1 ? col * 100 / (columns - 1) : 0) +
      "% " + (row * 100 / (rows - visible)) + "%";
    frame.append(tile);
  } else {
    const image = element("img");
    image.src = asset.src;
    image.alt = "";
    image.draggable = false;
    const visible = captionCrop.get(asset.src);
    if (visible) {
      const canvas = element("canvas");
      const draw = () => {
        canvas.width = image.naturalWidth;
        canvas.height = Math.floor(image.naturalHeight * visible);
        canvas.getContext("2d").drawImage(image, 0, 0);
      };
      if (image.complete && image.naturalWidth) draw();
      else image.addEventListener("load", draw, { once: true });
      frame.append(canvas);
    } else {
      frame.append(image);
    }
  }
  if (label) {
    frame.setAttribute("role", "img");
    frame.setAttribute("aria-label", label);
  } else {
    frame.setAttribute("aria-hidden", "true");
  }
  return frame;
}

function activeVariant(entry, name) {
  return entry.variants.find(option => option.name === name);
}

function selectionArtwork(entry, variation, size, label) {
  const art = activeVariant(entry, variation)?.art ?? entry.art;
  const capacity = entry.id === "dropper" && variation === "Glass Dropper" ? parseFloat(size) : null;
  return artwork(art, label, capacity);
}

function previewScale(sizes, selected) {
  if (!sizes?.length || !selected) return 1;
  const dimensions = sizes.map(label => {
    const values = label.match(/\d+(?:\.\d+)?/g)?.map(Number);
    if (!values) return null;
    if (/mL$/i.test(label) || /positions$/i.test(label)) return Math.cbrt(values[0]);
    return Math.max(...values);
  });
  const index = sizes.indexOf(selected);
  if (index < 0 || sizes.length === 1) return 1;
  if (dimensions.every(value => value > 0)) {
    const largest = Math.max(...dimensions);
    const smallest = Math.min(...dimensions);
    // Keep small equipment recognizable while preserving relative sizing.
    const minimum = Math.min(.6, smallest / largest);
    if (minimum >= .6) return dimensions[index] / largest;
    return .6 + .4 * (dimensions[index] - smallest) / (largest - smallest);
  }
  return .6 + .4 * index / (sizes.length - 1);
}

function renderInventory() {
  const position = slots.scrollLeft;
  slots.replaceChildren();
  const slotCount = Math.max(10, inventory.length);
  for (let index = 0; index < slotCount; index++) {
    const stack = inventory[index];
    if (!stack) {
      const empty = element("div", "slot");
      empty.setAttribute("aria-hidden", "true");
      slots.append(empty);
      continue;
    }
    const entry = byId.get(stack.id);
    const key = keyOf(stack);
    const title = [entry.name, stack.size, stack.variation].filter(Boolean).join(" · ");
    const slot = button("", "slot");
    slot.title = title;
    slot.setAttribute("aria-label", title + ", quantity " + stack.count);
    slot.setAttribute("aria-pressed", String(returning === key));
    slot.draggable = true;
    slot.append(selectionArtwork(entry, stack.variation, stack.size));
    if (stack.count > 1) slot.append(element("span", "count", String(stack.count)));
    slot.addEventListener("dragstart", event => {
      dragging = key;
      event.dataTransfer.setData("text/plain", key);
      event.dataTransfer.effectAllowed = "move";
      if (stack.id === "matches" && !get("activity").hidden &&
          get("activity").classList.contains("table-workspace") && phase === "Experiment") {
        setLitMatchDragImage(event.dataTransfer);
      }
      if (typeof highlightTableSpots === "function") highlightTableSpots(key);
    });
    slot.addEventListener("dragend", () => {
      dragging = null;
      if (typeof highlightTableSpots === "function") highlightTableSpots(returning);
      document.querySelectorAll(".return-target").forEach(card => card.classList.remove("return-target"));
    });
    slot.addEventListener("click", () => {
      returning = returning === key ? null : key;
      if (typeof highlightTableSpots === "function") highlightTableSpots(returning);
      slot.setAttribute("aria-pressed", String(returning === key));
      for (const other of slots.querySelectorAll("button")) {
        if (other !== slot) other.setAttribute("aria-pressed", "false");
      }
      announce(returning ? (get("activity").classList.contains("table-workspace") && !get("activity").hidden
        ? "Select a matching placement spot on the table."
        : "Select its matching equipment card to return one item.") : "");
    });
    slots.append(slot);
  }
  slots.scrollLeft = position;
  updateScrollButtons();
}

function updateScrollButtons() {
  get("previous-slots").disabled = slots.scrollLeft < 2;
  get("next-slots").disabled = slots.scrollLeft + slots.clientWidth >= slots.scrollWidth - 2;
}

function returnOne(key, equipmentId, destination = "equipment") {
  const index = inventory.findIndex(stack => keyOf(stack) === key && stack.id === equipmentId);
  if (index === -1) {
    announce("Return this item to its matching equipment card.");
    return;
  }
  if (phase === "Cleanup") {
    const target = gasIds.includes(equipmentId) ? "instructions"
      : cleanupSafetyIds().includes(equipmentId) ? "safety"
      : cleanupWetItems.some(item => item.id === equipmentId) ? "rack" : "equipment";
    if (destination !== target) {
      announce(target === "rack" ? "Put this item on the drying rack." : "Return this item in " + target + ".");
      return false;
    }
    if (worn.has(equipmentId)) {
      announce("Remove this safety item before returning it.");
      return false;
    }
    (tableRun.cleanupReturns ??= {})[equipmentId] = true;
    writeTableData(tableRunKey, tableRun);
  }
  if (--inventory[index].count === 0) inventory.splice(index, 1);
  returning = null;
  commit("Returned one " + byId.get(equipmentId).name + ".");
  if (phase === "Cleanup" && destination === "safety") refreshWearControls();
  return true;
}

function addSelection() {
  addToInventory(item, size, variation);
}

function addToInventory(entry, size = null, variation = null) {
  const selection = { id: entry.id, size, variation, count: 1 };
  const stack = inventory.find(existing => keyOf(existing) === keyOf(selection));
  if (stack) {
    if (stack.count === Number.MAX_SAFE_INTEGER) return;
    stack.count++;
  } else {
    inventory.push(selection);
  }
  returning = null;
  commit("Added " + [size, variation, entry.name].filter(Boolean).join(" ") + " to the backpack.");
  if (!stack && inventory.length > 10) slots.scrollLeft = slots.scrollWidth;
}

function categoryCards() {
  const grid = element("div", "grid categories");
  categories.forEach(name => {
    const card = button("", "card");
    const illustrations = element("span", "category-art");
    for (const id of categoryArt.get(name)) {
      illustrations.append(artwork(byId.get(id).art));
    }
    card.append(illustrations, element("span", "category-name", name));
    card.onclick = () => {
      category = name;
      renderScreen(true);
    };
    grid.append(card);
  });
  return grid;
}

function equipmentCards() {
  const grid = element("div", "grid");
  for (const entry of catalog.filter(option => option.category === category)) {
    const card = button("", "card");
    card.append(artwork(entry.art), element("span", "", entry.name));
    card.onclick = () => {
      if (returning) {
        returnOne(returning, entry.id);
        return;
      }
      item = entry;
      size = entry.sizes?.[Math.floor(entry.sizes.length / 2)] ?? null;
      variation = entry.variants[0]?.name ?? null;
      renderScreen(true);
    };
    card.ondragover = event => {
      if (!inventory.some(stack => keyOf(stack) === dragging && stack.id === entry.id)) return;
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
      if (dragging) returnOne(dragging, entry.id);
      dragging = null;
    };
    grid.append(card);
  }
  return grid;
}

function choices(label, values, selected, change) {
  const field = element("fieldset");
  field.append(element("legend", "", label));
  const group = element("div", "options");
  for (const value of values) {
    const option = button(value);
    option.setAttribute("aria-pressed", String(value === selected));
    option.onclick = () => {
      change(value);
      renderScreen(false);
      for (const control of get("content").querySelectorAll("button")) {
        if (control.textContent === value) {
          control.focus();
          break;
        }
      }
    };
    group.append(option);
  }
  field.append(group);
  return field;
}

function equipmentDetail() {
  const selected = activeVariant(item, variation);
  const detail = element("div", "detail");
  const info = element("div", "info");
  const text = element("div");
  if (selected) text.append(element("h2", "", selected.name));
  text.append(element("p", "", selected?.description ?? item.description));
  info.append(text);
  if (item.sizes?.length) info.append(choices("Size", item.sizes, size, value => { size = value; }));
  if (item.variants.length) {
    info.append(choices("Variation", item.variants.map(option => option.name), variation, value => { variation = value; }));
  }
  const add = button("Add to Inventory");
  add.id = "add";
  add.onclick = addSelection;
  info.append(add);
  const preview = selectionArtwork(item, variation, size, [item.name, variation, size].filter(Boolean).join(", "));
  preview.style.setProperty("--preview-scale", previewScale(item.sizes, size));
  detail.append(preview, info);
  return detail;
}

function renderScreen(navigate) {
  get("back").hidden = !category;
  get("screen-title").textContent = item?.name ?? category ?? "Equipment";
  const content = get("content");
  const position = navigate ? 0 : content.scrollTop;
  content.replaceChildren(item ? equipmentDetail() : category ? equipmentCards() : categoryCards());
  content.scrollTop = position;
  if (navigate) get("screen-title").focus();
}

function closeEquipment() {
  get("equipment").hidden = true;
  get("lab").classList.remove("browsing");
  document.querySelector(".scene").inert = false;
  get("open-equipment").hidden = false;
  get("open-equipment").focus();
}

get("open-equipment").onclick = () => {
  if (!get("activity").hidden) return;
  category = null;
  item = null;
  get("open-equipment").hidden = true;
  get("equipment").hidden = false;
  document.querySelector(".scene").inert = true;
  get("lab").classList.add("browsing");
  renderScreen(true);
};
get("back").onclick = () => {
  if (item) item = null;
  else category = null;
  renderScreen(true);
};
get("close").onclick = closeEquipment;
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !get("equipment").hidden && get("activity").hidden) closeEquipment();
});
get("previous-slots").onclick = () => slots.scrollBy({ left: -slots.clientWidth, behavior: "smooth" });
get("next-slots").onclick = () => slots.scrollBy({ left: slots.clientWidth, behavior: "smooth" });
slots.addEventListener("scroll", updateScrollButtons);
window.addEventListener("resize", updateScrollButtons);
renderInventory();
