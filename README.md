# First Light — Elemental Energy RPG

A browser-playable 3D prototype for the Elemental Energy Action RPG.

## Run the game

Open `index.html` through a local web server or visit the GitHub Pages site. The game loads Three.js 0.187.0 from jsDelivr using an ES module import map. An internet connection is required for that CDN dependency.

For local testing with Python installed, open a terminal in this folder and run:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Controls

- WASD / arrow keys: move
- J: class action
- Q: cast the equipped spell
- E: interact
- F: open the Spellforge
- R: toggle Battle Aura
- Shift: dash
- Drag the 3D canvas: orbit camera
- Mouse wheel: zoom

## Character creation

The creator lists all five races and their documented sub-races / lineages, all ten main classes, all ten specialization paths per class, five MVP talents and five elemental forms. Specializations remain locked until Awakened (Category 2). Eligibility indicators use the design document's race proficiency thresholds; Holy Elves cannot choose Warlock paths.

The appearance catalogue contains 50 distinct hairstyles: 20 shared styles and six race-exclusive styles per race. The menu shows all 50; only the current race's six exclusive styles are selectable. Hair colours, face options, scars, height ranges and skin-colour wheel limits vary by race. The skin wheel clamps hue, saturation and lightness to the selected race's palette.

Race benefits, trade-offs, stat multipliers, node ceilings, points per level and branch proficiencies are shown in the creator. Cosmetic choices do not add undocumented combat bonuses.

## Prototype scope and limitations

This is an early playable slice, not the complete game described by the Master Design Document. The expanded races and classes are available in the creator, and their documented starting modifiers and specialization access are displayed. Many later game systems (full race quests/ascensions, complete talent-node trees, all specialization kits, weapon arts, full rune grammar and higher-tier spell systems) still need implementation and balancing. The initial MVP scope in the design document is Common Human with Warrior, Mage or Spellblade.

Three.js rendering requires a compatible browser with WebGL / hardware acceleration and a connection to jsDelivr. If the library cannot load, character creation remains available in a fallback mode, but the 3D scene and combat cannot run until the renderer loads.