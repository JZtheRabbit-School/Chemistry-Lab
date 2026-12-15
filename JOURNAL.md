# Chemistry Lab Demo Journal

This journal records the project from initial idea through rehearsal. Use dated entries to capture decisions, observations, and follow-up work. Earlier undated entries were reconstructed from the chat sequence and project file timestamps. A date range indicates uncertainty about the exact day.

## 2026-12-03 — Project kickoff

- Started planning a chemistry lab demo and created this journal.
- Open decisions include the chemistry concept, intended audience, and demo format.
- Next step is to define what the audience should learn or observe.

## 2026-12-03 — First-page layout

- The first page has four sections: Equipment, Safety Procedures, Experiment Area (the lab table), and Experiment Choices.
- Equipment is the first section to develop. Start with an inventory of common high school chemistry lab equipment. The final selection is open.

## 2026-12-03 — Equipment illustration review

- Created a first-pass visual inventory covering glassware, measuring tools, transfer and heating tools, supports, testing and titration tools, and safety equipment.
- Used simplified textbook illustrations that preserve each item's recognizable shape. Generated the illustrations with the built-in image tool and exported individual PNGs to the equipment folder.
- The illustrations are for inventory review. The equipment selection is open for additions.

## 2026-12-03 — Equipment illustration revisions

- Preserve the proportions of real equipment. Use portrait or landscape artwork to suit the object, particularly for graduated cylinders and burettes.
- Use the supplied reference photos for the continuous metal trough of the scoopula, the spring-wire test tube holder, and the wired temperature probe paired with a digital readout.
- Distinguish the disposable plastic transfer dropper from a glass Pasteur pipette. Keep both representations available for review.
- Add a straight-jacket Liebig condenser as the first condenser option for distillation.

## 2026-12-03 — Condenser and pipette identification

- The condenser reference shows a Graham-style coil inside a water jacket. The existing straight-tube drawing represents a Liebig condenser.
- The measuring pipette reference shows single-mark volumetric pipettes in 1 mL, 5 mL, and 10 mL sizes. Use “Volumetric pipette” for this equipment.
- Use “Glass dropper” for the simple bulb-and-glass-tip tool that dispenses liquid drop by drop.

## 2026-12-03 — Ring stand and equipment previews

- Redrew the ring stand with a slender upright rod about four times the visible base width.
- Exported four [review sheets](previews/) showing 45 current illustrations at their original aspect ratios.

## 2026-12-05 — Stand angle and equipment proportions

- Matched the ring stand to the supplied three-quarter reference, with the base extending forward and the upright mounted near the back.
- Redrew the 10 mL volumetric pipette and filler, floor-mounted safety shower, and portable extinguisher in portrait format.
- Updated the 45-image review sheets with the four new versions.

## 2026-12-05 — Four equipment categories

- Added original illustrations of an unlit alcohol lamp with its cap, a flat-bottom Florence flask, solid and bored rubber stoppers, and a test tube brush.
- Grouped 43 illustrations in the [current equipment gallery](gallery.html): Glassware & Transfer, Measuring & Testing, Heating & Handling, and Setup, Separation & Cleanup.
- Excluded safety equipment from the current Equipment gallery.

## 2026-12-05 — Equipment data catalog

- Added 43 structured equipment records in [equipment.json](equipment.json) and a complete [readable catalog](CATALOG.md).
- Records include name, description, category, variations, and optional sizes. Sizes are representative simulation choices.

## 2026-12-05 — Equipment catalog consolidation

- The project journal and new project files live in this folder.
- Reduced the catalog to 40 records by merging droppers, spatulas, and thermometers, and adding Tweezer under Heating & Handling.
- Updated equipment names, descriptions, and variants. The graduated dropper uses example capacities of 1 mL, 3 mL, and 5 mL. The review gallery still shows the earlier illustration inventory.

## 2026-12-05 — Equipment variation artwork

- Generated labeled review sheets for all 55 catalog variations with ImageGen. The drawings distinguish variant designs without repeating capacity options.
- Corrected the four-neck flask and tripod stand in the [variation review sheets](variation-previews/) and saved both corrected drawings at full size.

## 2026-12-05 — Reference-based illustration corrections

- Matched the four-neck and Claisen flask silhouettes to the supplied references and used the same pale blue glass style as the other flasks.
- Revised the plastic dropper proportions and moved the rectangular ring stand upright near one short end. Restored the original liquid-in-glass thermometer in the variation sheet.
- Added the separate three-legged Tripod Stand to Heating & Handling with no variants. The equipment catalog now contains 41 records.

## 2026-12-07 — Equipment demo

- Built the local demo around the lower-camera lab cutaway. Equipment opens the four category views and item details for 41 entries and 55 variants.
- The ten-slot backpack starts visible, expands horizontally, stacks matching selections, and saves in browser storage. Returning to a matching equipment card removes one item.
- Run by opening [index.html](index.html) in a browser.

## 2026-12-07 to 2026-12-08 — Default variation audit

- Added the Standard Erlenmeyer Flask as the default using the original conical flask illustration. The equipment catalog now has 41 entries and 56 variations.
- Reviewed the other variable equipment entries for missing standard forms.

## 2026-12-08 — Heating supplies

- Added Matches and Wooden splint to Heating & Handling, with matching textbook-style artwork and no size or variation options.
- Tubing and connector options are under review for Glassware & Transfer.

## 2026-12-08 — Tubing and connectors

- Added Tubing and Connectors as separate Glassware & Transfer items with ten illustrated variations and no size choices.

## 2026-12-09 — Experiment setup

- Added the virtual-only water experiment, experiment filters, first-open instruction sheet, and a shortcut that follows the active stage.
- Added collectible gas cartridges and safety gear. Goggles, gloves, and earplugs have wear toggles. Goggles fog the edges of the lab scene.
- The Table checks for the gas cartridges, matches, a 50 or 100 mL beaker, a Liebig condenser, two flexible tubes, a straight connector, and the fire extinguisher. Students must also wear all three pieces of personal protective equipment.
- Setup ends at the Experiment-stage handoff. Apparatus assembly, gas dosing, the reaction, and cleanup interactions are future work.

## 2026-12-09 — Safety controls and emergency fixtures

- Refined the goggles vignette, moved wearable controls to the side, and linked worn items to backpack quantities.
- Added setup checkboxes that count remaining items, removed mouse-hover outlines from the lab hotspots, and added an optional apron.
- Added eyewash and safety shower practice scenes with interactive controls, water, and a fade back to the lab.

## 2026-12-09 — Experiment status and lab safety handout

- Experiments shows the active activity and its stage, including after refresh. Students can resume it or confirm that they want to end it. Other activities stay locked while one is active.
- Added an in-app Safety handout adapted from the supplied Science Notes and Carolina Biological Supply Company agreements.

## 2026-12-09 — Virtual water experiment and cleanup

- Added a table workspace with a fictional reaction chamber, sink, and placement controls. The tap unlocks after the virtual cooling loop is complete.
- Added an independent instructions panel and notebook, two trial presets, custom starting amounts, saved predictions and observations, and optional molecular replay.
- Added a first-trial safety warning for each experiment run and a cleanup sequence with a drying rack. Completed runs and their notebooks are available in Experiments.

## 2026-12-09 — Table artwork cutouts and placement dependencies

- Prepared separate table cutouts for the stand, stand with clamp, stand with clamp and Liebig condenser, both tubes, faucet connector, beaker, and both cartridges.
- Place the clamp only after the stand. Place the Liebig condenser only after the clamp.
- The dark-blue tube can start at either available end. Its faucet end requires the faucet connector, and its condenser end requires the condenser. When both ends are available, either placement order works.
- The light-blue tube requires the condenser. The tap remains locked until the cooling loop is completely connected.

## 2026-12-09 — Stand and cartridge artwork revisions

- Prepared a thinner rod across the three stand configurations and used the supplied clamp silhouette.
- Added dry and cooling-water condenser artwork for the faucet-off and faucet-on states.
- Prepared inward-facing artwork for both cartridges on either side of the fictional chamber.

## 2026-12-09 — Faucet and cooling visual states

- Previewed pale-blue glass and tubing when empty, with stronger blue in the cooling jacket only when the faucet is on and both hoses are connected.
- Previewed an upright lever when off and an angled lever when on. With no inlet hose, water falls into the sink from the bare faucet or its installed connector.

## 2026-12-09 — Interactive table artwork and notebook

- Integrated the starting and assembled artwork, intermediate cutout layers, and faucet states. Both filled hoses and the condenser jacket share the same light blue.
- Added Backpack drag-and-drop targets with placement prerequisites and support for either cartridge orientation.
- Added independent instruction and notebook overlays. Predictions and Observations are separate tables with two preset trials and editable custom rows.

## 2026-12-09 — Backpack and table equipment

- Placing equipment moves one unit from the Backpack onto the table. Clearing the table, returning supplies during cleanup, or ending the experiment puts the same items back.
- Existing table layouts migrate from display-only placements to equipment held on the table.

## 2026-12-09 — Table artwork alignment

- Aligned the four cartridge cutouts by their nozzle centers and a shared countertop baseline so either cartridge sits flush with either chamber socket.

## 2026-12-09 — Table shortcuts and procedure

- Moved Notebook beside the original Instructions shortcut and organized the Experiment instructions under assembly, cooling, and trial headings.
- Widened the table view and kept the left cartridge within the artwork frame.

## 2026-12-09 — Separate table windows

- Open Instructions and Notebook as independent windows above the table, each with its own close control and scrolling area.
- Keep shortcut colors consistent and identify Notebook with a book icon.

## 2026-12-10 — Align incremental table assembly

- Registered workbench layers against the assembled reference so the stand, clamp, condenser, beaker, hoses, and connector share its placement coordinates.

## 2026-12-10 — Clean table layers

- Replaced clipped composite regions with isolated equipment artwork and continuous hose paths so hidden items leave no fragments and the final placement keeps the same layout.

## 2026-12-10 — Restore the approved assembled scene

- Restored the approved full-table artwork at the final placement and applied the existing light cooling-water tint to the same hose and jacket geometry.

## 2026-12-10 — Stable stand during table setup

- Kept the stand layer in place as the clamp and condenser are added. The approved tabletop artwork now appears when the stand, clamp, condenser, hoses, connector, and beaker are assembled, independently of cartridge placement.

## 2026-12-10 — Refine partial assembly

- Trimmed stray rod pixels around the clamp, aligned the return hose with the upper condenser fitting, and shared the inlet hose curve between the single-ended and connected states.
- Kept the same condenser artwork when switching on cooling in partial layouts and tinted only its jacket.
- Checked 266 reachable placement layouts with the faucet on and off, and inspected the return hose and clamp in the built-in preview.

## 2026-12-10 — Register partial placements to the approved table art

- Used the assembled artwork as the coordinate reference for the stand, mounted condenser, collection beaker, and faucet connector. Trimmed the clamp-only artwork around the jaws and aligned the two hose routes to the same fittings in each placement order.
- Applied the cooling tint to the mounted jacket and both hoses without swapping to differently shaped condenser artwork.

## 2026-12-10 — Stand rod seam

- Filled the section of rod normally hidden behind the clamp and condenser with a sample from the same stand artwork.

## 2026-12-10 — Seamless stand cutout

- Replaced the spliced stand rod with the original one-piece stand cutout for partial setups.

## 2026-12-10 — Virtual cartridge knobs

- Added close-up cartridge controls and instructions for setting gas amounts from the virtual table. The controls update the next trial and preserve the notebook presets.

- Enlarged the cartridge close-up, aligned the arrows beside the knob, and placed the live dose inside the original display bezel.

- Matched the docked and close-up dose values and fitted seven-segment digits inside both cartridge screens.

## 2026-12-10 — Virtual match interaction

- Added a lit match drag preview and chamber drop target. A valid drop requires the assembled table and circulating cooling water. The matchbox remains in the Backpack, and the first successful trial opens the existing explosion and blackout warning.

- Replaced the drawn drag preview with the approved transparent lit-match illustration.

- Replaced the synthesized explosion cue and on-screen bang text with the supplied MP3. The blackout and safety message still follow the first successful trial.

- Updated the warning to three sequential screens with revised copy, letter-by-letter text, and five-second holds after the first two screens.

- Shortened the blackout to one second and the first two warning holds to three seconds. Updated the final warning line.

- Replaced the blackout fade with an instant black screen and a three-second pause before the first warning segment.

- Added a three-second pause after the final warning segment before showing Continue to results.

## 2026-12-10 — Experiment instructions and notebook

- Grouped cooling under table assembly, pointed students to the Notebook for observations, and removed the advance mention of the warning.
- Replaced per-trial note fields with one Notes section per run while preserving old notes in active and archived notebooks.

## 2026-12-11 — Update student worksheet

- Matched the worksheet to the current lab setup, cartridge knobs, match drag, Notebook, and cleanup. Updated the trial tables to use moles.

## 2026-12-11 — Notebook history

- Added a Save notes button and a main-screen Notebook that groups completed runs by experiment and shows the newest completion dates first. Older records retain their notes and show when a date is unavailable.

- Moved Add custom trial below the trial tables and above the Notes section.

## 2026-12-11 — Unique notebook trial rows

- Combined matching hydrogen and oxygen amounts into one row per run. Students can repeat a trial without adding a duplicate row, and older duplicate rows are consolidated when opened.

## 2026-12-11 — Matches in the setup checklist

- Added Matches to the required equipment checklist in both the original and molecule preview demos.

## 2026-12-11 — Shared molecule illustration scale

- Prepared comparison sprites using the same labeled hydrogen and oxygen artwork at fixed diameters across H2, O2, and H2O.

## 2026-12-11 — Equipment close-ups in the molecule preview

- Added centered chamber, condenser, and beaker close-ups with individual Molecule view toggles. Their reaction contents start empty.

- Tightened the chamber and condenser crops and enlarged their close-up views to match the framing references.

## 2026-12-11 — Empty cartridges at setup

- Started both cartridge displays at 0.00 mol and required positive amounts for a trial. Presets still load their saved gas amounts when selected.

## 2026-12-11 — Chamber gas molecule view

- Animated one labeled H₂ or O₂ sprite per 0.01 mol of its cartridge setting. Molecules stay inside the chamber and bounce off one another only while Molecule view is visible.

## 2026-12-11 — Refine the chamber trial flow

- Increased both gas sprite sizes by the same factor, moved ignition into the chamber close-up, and reset both cartridge displays after a successful trial without selecting another preset.

- Contained all three equipment close-ups inside the Table window and resized the artwork to the space available above the Backpack.

- Enlarged both chamber molecules by the same factor again and adjusted their collision sizes to match.

## 2026-12-11 — Molecule symbol scale

- Added the shared 0.005 mol legend to all equipment close-ups, updated the gas counts, and scaled crowded groups uniformly. Revisit first-trial warning timing after reviewing the ignition animation.

## 2026-12-11 — Chamber ignition animation

- Kept the close-up open through ignition and returned to it after the first warning. Animated reacting symbols splitting, forming water, and exiting the upper pipe. Excess symbols retain their bonds.

- Scattered water formation positions across the chamber and staggered each water symbol’s movement toward the upper pipe.

- Slowed the water exit slightly and used one continuous path per symbol, keeping its speed steady through the pipe entrance.

## 2026-12-12 — Match chamber molecule speeds

- Resumed floating motion for excess gas after water forms. Matched the water symbols’ travel speed to the gas sprites’ initial floating speed.

## 2026-12-12 — Condenser close-up

- Used the approved fog and droplets image after water symbols reach the condenser, and added a replayable molecule view with the trial’s full water count.

- Slowed the condenser molecule flow and randomized the gaps between arriving water symbols.

- Cropped the condenser image’s baked-in border and aligned the flowing molecules to the inner tube through the visible edge.

- Animated individual drops falling from the condenser outlet into the beaker, with a long pause between drops.

- Added a generated clear droplet and a wet beaker close-up that appears after the first drop lands. Centered the droplet beneath the condenser outlet.

- Made the falling drop and the beaker’s shallow water layer easier to see with light-blue artwork.

- Switched the preview’s falling drop to the white artwork for comparison.

### 2026-12-12 — Beaker molecule view

- Added one water symbol per 0.005 mol formed in the current trial. Symbols travel with the first drops and settle in the beaker while white drops continue falling.

- Started the beaker symbol animation on the next visible drop when Molecule view first opens, including when collection is already underway.

- Enlarged the beaker close-up and animated each water symbol drifting from the drop landing point to its resting spot.

- Cropped the beaker close-up around the lower glass so the outlet stays outside the frame and the falling drops and drifting symbols appear larger.

- Made the beaker observation a short landscape view and kept collected water symbols drifting within the liquid.

- Reduced the beaker icon size and gave each collected symbol an independent path through the water at chamber molecule speed.

- Slowed the collected water symbols to one-fifth of their previous speed.

- Added an experiment reset that empties the apparatus and zeros the cartridges while preserving the setup and Notebook. Gas amounts now come from the cartridge knobs.

- Randomized the initial chamber molecule positions and directions, with spacing where the chamber has room.

- Removed Show collection from the trial results. Replay molecules remains available, and the beaker close-up shows collection.

- Added Pause and Resume to the three equipment close-ups and moved the molecule scale to the right of the controls.

- Replaced the close-up playback labels with accessible play and pause icons, and restored leftover gas symbols when reopening the chamber after a trial.

## 2026-12-12 — Molecule views in the official demo

- Integrated the approved molecule preview, including equipment close-ups, playback controls, manual cartridge input, and the experiment reset.

## 2026-12-12 — Finish controls on the official table

- Removed the next-trial readout, spaced the table controls, and moved Finish experiment below the results. Finishing now requires resetting the experiment and clearing the table layout.

- Saved the Notebook automatically when Finish experiment starts Cleanup. Returning to the lab updates the same saved run.

## 2026-12-12 — Cleanup sink artwork

- Added the approved sink and drying rack scene as a close-up accessible from the Table during Cleanup.

- Fixed the Cleanup Table render when rinsed equipment is already on the drying rack.

- Removed the temporary rack overlay and cleanup buttons from the Table while retaining the sink close-up.

- Made the cleanup faucet lever toggle a visible stream in the sink close-up.

- Animated the original cleanup faucet lever between upright and tilted positions when toggling the water.

- Refined the cleanup lever artwork to follow the upright and outward-tilted positions in the faucet reference photos.

- Made the cleanup lever and end cap pivot together and added a small metal joint between the fixed and moving sections.

- Added rinse and drying-rack drop areas. The cleanup instructions track the beaker, condenser, two hoses, and straight connector as each is racked.

- Limited rinsing to a transparent drop target over the basin, gated dragging on the running faucet, and used transparent equipment cutouts in the sink.

- Made the sink hold the rinsed item outside the Backpack until it is dragged onto the rack and enlarged the beaker cutout.

- Recovered cleanup runs where a beaker was recorded on the rack while its cutout was still stuck in the sink.

- Enlarged the condenser cutout in the cleanup sink.

- Added gas cartridge return slots in Instructions, equipment and Safety returns, and a cleanup checklist that gates the final End experiment action.

- Rewrote the table assembly instructions to distinguish the cartridge docks, stand and clamp, faucet connector, hoses, and beaker.

- Added the Equipment-style room zoom to the Experiment, Safety, and Table hotspots.

- Matched the experiment faucet’s free-flowing water animation to the Cleanup faucet.

- Synchronized the first-trial blackout with explosion playback and kept the warning accessible when audio cannot start.

- Restored Add custom trial with editable starting amounts and matching observations. Cartridge and reaction actions now leave Notebook rows alone.

- Displayed saved runs in the same Predictions, Observations, and Notes layout as the active Notebook, with read-only entries and support for older saved runs.

- Constrained station zoom panning to keep the edges of the lab artwork inside the view.

- Tightened condenser replay spacing so four water symbols are visible together before the first exits.

- Varied condenser replay spacing with shuffled short, medium, and long gaps.

- Matched the student worksheet to manual custom Notebook rows, the full cleanup sequence, and the read-only saved Notebook.

### 2026-12-12 — Condenser catalog artwork

- Replaced the Allihn and Graham catalog tiles with individual pale-blue cutouts angled to match the Liebig illustration.

- Made the Notebook and Instructions close directly without rebuilding the Table, and added Escape support for dismissing either panel.

- Added Delete controls for custom Notebook trials in both tables. Deleting a custom trial removes its prediction and observations together.

- Omitted blank custom trials from saved Notebooks while keeping the two suggested trials and any custom row with entries.

- Displayed mol units consistently in saved Notebook amount cells without changing prediction text.

- Trimmed the four outside corners of the room image so they match the lab page background.

## Entry template

Copy this section for each planning session, trial, or rehearsal.

### YYYY-MM-DD — Session title

- **Goal** —
- **Work completed** —
- **Observations and results** —
- **Decisions and rationale** —
- **Safety notes and open questions** —
- **Next steps** —

## 2026-12-15

- Added a separate GitHub Pages path for the class presentation demo, with skip controls, a restart button, and its own browser storage.
