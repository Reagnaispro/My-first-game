# First Light — Elemental Energy RPG

A stylized, browser-playable 3D action-RPG prototype based on the supplied **Elemental Energy Magic System Master Design Document**, **MVP Description**, **Energy Codex** and **Rune Codex**.

## Run it

The game uses Three.js 0.187.0 as an ES module from jsDelivr. Run it through a local web server (not by double-clicking the HTML file):

```bash
python -m http.server 8000
```

Then open `http://localhost:8000` in Chrome, Edge or Opera. You need an internet connection for the Three.js CDN and a browser with WebGL / hardware acceleration enabled. If the CDN or WebGL is unavailable, the character creator, journals and local data interface still load in fallback mode, but 3D movement and combat are unavailable until rendering works.

## Controls

- `W A S D` / arrow keys — move
- `J` — weapon action (Sword, Bow or Staff)
- `Q` — cast your equipped creation spell
- `E` — speak to nearby NPCs, investigate secrets and read Archive memories
- `F` — open the Spellforge
- `R` — toggle the selected Battle Aura (Vigor, Edge or Burst)
- `Shift` — sprint / dash
- `Space` — jump
- Mouse wheel or on-screen `+ / −` — camera zoom
- Drag the 3D scene — orbit the camera; mouse wheel — zoom

Use the top bar for Character, Slots, Journal, Codex and Armory. Speak to **Ilyra Voss** at the Crossroads to begin the main story. The main route is: accept the first lesson → inscribe a Tier 1 spell → defeat three creatures → defeat the Cinder Matron in Ashen Ruins → enter the Hollow Archive → read its three memory plinths → face the Hollow Warden.

## World and story content

The Atlas contains nine separate, populated destination maps:

- **Settlements:** The Crossroads, Emberwatch, Mirehaven, Skyreach and Deepforge.
- **Frontier regions:** Ashen Ruins, Mirewood and Windcliff.
- **Dungeon:** The Hollow Archive.

These are distinct map instances connected through the World Atlas, not one seamless open-world terrain. Each map is procedurally built with a different palette, landmarks, roads, buildings or natural features, NPCs and enemy encounters.

Named NPCs have individual dialogue, roles, lore and quest hooks. Combat-capable trainers and guards can offer sparring encounters that reuse their distinct telegraphed styles (including riposte, storm-dive, shield-crush, rift-blink and wind-feint). Non-combat NPCs have story, merchant, healing or quest-giving roles rather than being forced into combat.

The journal contains the six-step main-story chain, side requests and three hidden investigations. The cities unlock as their associated frontier tasks are completed. Four timed events rotate in sequence during active play: **Rift Surge** (Ashen Ruins), **Bloomtide** (Mirewood), **Storm Hunt** (Windcliff) and **Deep Echo** (Deepforge). A new event begins every **10 minutes of active in-game play** and its encounter window lasts **3 minutes**. The event banner shows the next interval or the active event and remaining time.

## Character creation and progression

The creator lists the five documented races (Human, Elf, Dwarf, Demon and Dragon), their implemented sub-races / lineages, racial modifiers and proficiencies, all ten main classes and the ten named specialization paths per class. The specialization paths are previewed and remain locked until Awakened (Category 2), matching the design document. Cosmetic customization includes gender presentation, height within the selected race's range, face, scars, 50 hairstyles, race-specific hair colours and a skin-colour wheel constrained by the selected race's palette.

The MVP talent selection uses the five documented talents and a 100-point creation budget. The prototype displays racial talent scaling, benefits, trade-offs and proficiency thresholds. The expanded race and class roster is represented in the creator, but the supplied design document explicitly says the **100 specialization kits still need to be written**. Their names and access checks are present; every specialization is not yet a complete playable class kit.

## Magic and Codex

The project includes the complete supplied reference data files:

- `rune-codex.json` — **504 runes in 22 families**, **500 Creation recipes** (20 Tier 1, 200 Tier 2, 280 Tier 3) and **25 fixed Destruction spells**.
- `rune-codex.html` — the standalone Rune Codex reference.
- `energy-codex.html` — the Energy Codex reference and tier decoder.

The in-game Codex searches the full 504-rune list by name, family, meaning or rule and exposes the energy formulas. The Spellforge uses the 500 Creation recipes, with current level-based access to Tier 1–3 recipes. It displays each recipe's rune sequence, mana, cast time, multiplier and five-part power profile. The five energy forms and their 25 Tier 2 elements are included. Tier 3+ affinity blending follows the reference's 60% primary / 40% influence framing.

The reference formula is `Mana = e^c × N`, where `c = (tier² + 3 × tier − 4) / 2`; the base cast time is `0.3 × 2.5^(tier−1)`, modified by `N` and Control. The spell budget is divided across Potency, Reach, Velocity, Duration and Cunning. The live prototype uses recipe mana and cast-time values, but converts the five-part budget into simplified combat damage and implements selected projectile shapes / behaviours. **It does not yet execute every rune modifier, trigger, conflict edge case or sealed Destruction spell exactly as the full design specifies.** The Codex remains the full reference for those not-yet-playable rules.

## Other combat systems

The current slice includes Sword, Bow and Staff actions; Vigor, Edge and Burst auras; starter Support effects (Fortify, Empower, Haste, Ward, Shield, Focus, Clarity and Veil); Biological healing; and the entry Hex curse. It also includes gear grades, stored spells, enchantment and gear-reservoir concepts. Several gameplay numbers (such as some cooldowns, costs, damage tuning and rewards) are prototype balancing values, not final source-document constants.

The supplied design specifies **10 weapon families, 6 ranks and 180 Weapon Arts**. It also explicitly says the 180 Arts still need to be written. This build therefore implements only Sword, Bow and Staff as a limited playable subset; it does not claim to contain all 180 Arts. Higher-tier ascension, all race quests, all specialization kits, full curse and support crafting, and the complete Tier 4–6 spell engine remain future implementation work.

## Saves

There are **three local character slots**. Each slot autosaves every **25 seconds** and again before page unload. Switching slots saves the current character first. Saves live in that browser's `localStorage` on that device; they are not cloud-synced and can be lost if the browser's site data is cleared.

## Implementation notes

The world, characters, enemies, buildings, landmarks, spell projectiles, telegraph rings and impact particles are generated as stylized low-poly geometry. Idle, movement, enemy telegraph, attack, floating-object and spell-effect animations are procedural. This is a playable prototype and visual foundation, not a finished AAA world with imported skeletal character rigs, voice acting, multiplayer or a seamless continent.

## Latest interface and movement update

The main menu now routes into the selected character slot, character customization, or slot selection. Inventory is stored per character and includes class-specific starter weapons, armour and supplies. Movement now uses acceleration and friction, stamina-aware sprinting, gravity and jumping; the orbit camera has a wider zoom range with on-screen zoom controls. The world remains a stylized low-poly 3D prototype designed to run on integrated graphics, not a photorealistic AAA-scale production.


## Full-screen gameplay and latest fixes

Gameplay now uses a full-screen 3D world with the character status, objectives and action controls layered over the scene as an in-game HUD. The main-menu Customize and Character Slots actions open their respective selection dialogs. The Three.js loader tries a secondary CDN if the primary source fails, and the renderer resizes with the viewport and its host element. World transitions show a loading notice before building the destination. These fixes have been checked in source; browser end-to-end testing is still required to confirm behavior on the player's device.
