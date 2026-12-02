# First Light — Elemental Energy RPG (3D prototype)

A browser-playable, stylized low-poly 3D prototype inspired by the Elemental Energy Action RPG design documents.

## Run the game

This version uses Three.js ES modules, so run it from a local web server instead of double-clicking `index.html`.

### Windows (Python installed)
1. Extract this project folder.
2. Open the folder in File Explorer.
3. Click the address bar, type `cmd`, and press Enter.
4. In the terminal window, run:

   ```bash
   py -m http.server 8000
   ```

5. Open `http://localhost:8000` in Chrome, Edge or Opera.

If `py` is unavailable, try `python -m http.server 8000`.

The 3D library is loaded from the jsDelivr CDN using the pinned Three.js 0.187.0 release. An internet connection is required on first load and while playing.

## Controls

- `W A S D` — move
- `J` — class action
- `Q` — cast current spell
- `E` — interact with nearby town characters
- `F` — open Spellforge
- `R` — toggle Battle Aura
- `Shift` — dash
- Drag the world with the mouse — orbit camera
- Mouse wheel — zoom
- World Map — travel between the hub and starter zones

## Character creator

The creator includes:
- All five races from the Master Design Document: Human, Elf, Dwarf, Demon and Dragon.
- Documented Human, Elf and Dwarf sub-races, Demon bloodline classes 1–9, and Dragon blood-purity tiers.
- All ten main classes and their documented specializations.
- Specializations are listed for every main class and remain locked until Awakened (Category 2), matching the document.
- Five MVP creation talents, with the documented six ranks and creation-point costs, capped at 100 points.
- Cosmetic appearance controls: gender presentation, height, face shape, hairstyle, scars, skin tone and hair colour. Cosmetic controls do not grant racial/stat bonuses.

The original MVP specification limits the playable slice to Common Human and Warrior, Mage or Spellblade. The expanded roster is exposed here as a character-creator preview; non-MVP race/class balancing and full subclass eligibility still need implementation and testing.

## Prototype scope and limitations

Implemented in this build:
- A real-time Three.js 3D scene with a stylized hub and three themed zones.
- Procedural low-poly character preview, race silhouettes, NPCs and enemy models.
- Basic movement, camera orbit, melee-range class action, elemental projectile, aura toggle and dash.
- Enemy encounters, experience, levels, local saving, town interactions and a basic Tier 1 Spellforge.
- A starter quest flow and a simple boss encounter.

Not yet implemented in full:
- The complete 200-node talent tree, all eight full-design magic talents, every race ascension, complete racial class-score restrictions, full combat-discipline trees and all subclass kits.
- The full 504-rune parser, Tier 1–6 spell generation, precise mana/cast-time/power formulas, all support/destruction/Draconic rules, and the complete codex/shard progression.
- Final 3D character assets, skeletal animation, audio, multiplayer, a complete 2×2 km region, the Hollow Archive and the Hollow Warden's adaptive trial rules.

This is a playable visual and systems prototype, not the full RPG described in the documents. Some early combat values are prototype placeholders. The design references are the Master Design Document and MVP Description supplied with the project.

## Files

- `index.html` — game page and character creator
- `style.css` — layout and interface styling
- `game.js` — Three.js scene, player, character customisation and prototype gameplay