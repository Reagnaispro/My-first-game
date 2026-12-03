let THREE = null;
const THREE_SOURCES = [
  () => import('three'),
  () => import('https://unpkg.com/three@0.187.0/build/three.module.js'),
  () => import('https://esm.sh/three@0.187.0')
];
for (let sourceIndex = 0; sourceIndex < THREE_SOURCES.length && !THREE; sourceIndex++) {
  try {
    THREE = await THREE_SOURCES[sourceIndex]();
    console.info('Three.js loaded from source', sourceIndex + 1);
  } catch (loadError) {
    console.warn('Three.js source', sourceIndex + 1, 'failed.', loadError);
  }
}

(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const FORMS = ['Thermal','Kinetic','Electromagnetic','Gravitational','Chemical'];
  const ELEMENTS = {
    Thermal:['Flame','Frost','Magma','Steam','Ember'],
    Kinetic:['Gale','Tide','Impact','Sonic','Quake'],
    Electromagnetic:['Lightning','Radiance','Magnetism','Plasma','Spectrum'],
    Gravitational:['Stone','Metal','Gravity','Levitation','Singularity'],
    Chemical:['Acid','Toxin','Verdant','Volatile','Rust']
  };
  const FORM_COLORS = {Thermal:0xe98145,Kinetic:0x72c8ad,Electromagnetic:0x83baf3,Gravitational:0xb09ce7,Chemical:0xa7c96e};
  const TALENT_RANKS = [
    {name:'Untrained',cost:0,share:0},
    {name:'Novice',cost:5,share:15},
    {name:'Adept',cost:10,share:30},
    {name:'Expert',cost:20,share:50},
    {name:'Prodigy',cost:35,share:70},
    {name:'Genius',cost:55,share:85},
    {name:'Savant',cost:80,share:100}
  ];
  const TALENTS = [
    {id:'Mana Pool',desc:'Raises your magical reserves.'},
    {id:'Cast Speed',desc:'Reduces the time needed to cast.'},
    {id:'Proficiency',desc:'Improves rune slots and precision windows.'},
    {id:'Learning Speed',desc:'Speeds up learning and spell growth.'},
    {id:'Elemental Affinity',desc:'Strengthens your chosen elemental form.'}
  ];
  const RACES = {
    Human:{subraces:[
      {name:'Common Human',nodes:200,points:20,str:1,hp:1,def:1,mana:0,desc:'Balanced baseline. No major strengths or weak spots.'},
      {name:'High Human',nodes:208,points:20,str:1,hp:.9,def:1,mana:.5,desc:'+0.5 mana pool, +1 rune slot and a Tablet Spellforge; −10% health.'},
      {name:'Royal Blood',nodes:220,points:18,str:1,hp:1,def:1,mana:0,desc:'Support +15%; 18 points per level. Hunted by rivals.'},
      {name:'Wildborn',nodes:196,points:20,str:1,hp:1,def:1,mana:-.5,desc:'+15% curse resistance and Biological healing +20%; −0.5 mana pool.'}
    ]},
    Elf:{subraces:[
      {name:'Wood Elf',nodes:240,points:16,str:.7,hp:.85,def:.8,mana:1,desc:'Agile baseline; stronger precision and faster casting.'},
      {name:'High Elf',nodes:264,points:16,str:.7,hp:.75,def:.8,mana:1.5,desc:'+0.5 mana pool, −5% rune cost; 25% less health.'},
      {name:'Royal Elf',nodes:252,points:14,str:.7,hp:.85,def:.8,mana:1,desc:'Support +15%, +1 buff slot and 14 points per level.'},
      {name:'Dark Elf',nodes:244,points:16,str:.7,hp:.85,def:.8,mana:1,desc:'+10% curse budget and Necromancy; +25% Radiance damage.'},
      {name:'Holy Elf',nodes:236,points:16,str:.7,hp:.85,def:.8,mana:1,desc:'Healing −15% cost, +30% curse resistance; cannot learn Necromancy or craft curses.'}
    ]},
    Dwarf:{subraces:[
      {name:'Hill Dwarf',nodes:160,points:22,str:1.15,hp:1.2,def:1.3,mana:-1,desc:'Durable baseline with strong crafting proficiency.'},
      {name:'Deep Dwarf',nodes:168,points:22,str:1.15,hp:1.2,def:1.3,mana:-1.5,desc:'40% magic resistance; weak to open-sky Radiance.'},
      {name:'Runesmith',nodes:152,points:22,str:1.15,hp:1.2,def:1.3,mana:-.5,desc:'Spellforge ×1.6, additional rune slot and dwarf-only runes.'}
    ]},
    Demon:{subraces:Array.from({length:9},(_,i)=>{const k=i+1,s=k<=4?(5-k)/4:0;return {name:`Bloodline Class ${k}`,nodes:Math.round(200+100*(9-k)/8),points:12+(k-1),str:k<=4?1+.8*s:1.1,hp:1+.5*s,def:1+.2*s,mana:3*s,desc:k<=4?`Demon King bloodline. +${Math.round(70*s)}% curse resistance; marked and hunted.`:'Regular demon bloodline with no special s scaling.'}})},
    Dragon:{subraces:[
      {name:'Pure Dragon',purity:1,nodes:400,points:10,str:3,hp:4,def:2.5,mana:8,desc:'Pure blood · 400 nodes · Tier 6 breath · slowest growth.'},
      {name:'Elder Dragon',purity:.85,nodes:370,points:12,str:2.7,hp:3.55,def:2.28,mana:6.8,desc:'Elder bloodline · powerful breath and high durability.'},
      {name:'Noble Dragon',purity:.7,nodes:340,points:13,str:2.4,hp:3.1,def:2.05,mana:5.6,desc:'Noble bloodline with substantial draconic strength.'},
      {name:'High Drake',purity:.55,nodes:310,points:15,str:2.1,hp:2.65,def:1.83,mana:4.4,desc:'High drake lineage · strong body and breath.'},
      {name:'Drake',purity:.4,nodes:280,points:16,str:1.8,hp:2.2,def:1.6,mana:3.2,desc:'Drake lineage · balanced draconic traits.'},
      {name:'Dragonkin',purity:.25,nodes:250,points:17,str:1.5,hp:1.75,def:1.38,mana:2,desc:'Dragonkin · innate breath and draconic resilience.'},
      {name:'Half-dragon',purity:.1,nodes:220,points:19,str:1.2,hp:1.3,def:1.15,mana:.8,desc:'Mixed lineage · lighter draconic influence.'}
    ]}
  };
  const CLASSES = {
    Warrior:{sub:['Berserker','Duelist','Gladiator','Marauder','Champion','Reaver','Warlord','Executioner','Blademaster','Juggernaut'],systems:'Weaponship · Battle Aura',passive:'+25% discipline mastery XP · +20% stamina',mvp:true},
    Mage:{sub:['Pyromancer','Stormcaller','Tidecaller','Geomancer','Venomancer','Arcanist','Runecaster','Siege Mage','Battle Mage','Archmage'],systems:'Creation magic',passive:'+25% spell learning · +10% mana regeneration',mvp:true},
    Ranger:{sub:['Archer','Hunter','Sharpshooter','Beastmaster','Scout','Trapper','Pathfinder','Skirmisher','Sniper','Windwalker'],systems:'Bow or crossbow · Battle Aura',passive:'+15% movement speed · ranged crit window'},
    Rogue:{sub:['Assassin','Thief','Shadowblade','Infiltrator','Poisoner','Trickster','Saboteur','Nightstalker','Phantom','Bounty Hunter'],systems:'Dagger · Curses',passive:'Unseen strikes ×e^0.4'},
    Cleric:{sub:['Priest','Healer','Medic','Purifier','Oracle','Saint','Chaplain','Shaman','Druid','Exorcist'],systems:'Support magic · Creation magic',passive:'+15% healing and buff potency'},
    Guardian:{sub:['Knight','Paladin','Sentinel','Bulwark','Defender','Templar','Shieldbearer','Warden','Protector','Aegis'],systems:'Battle Aura · Shield',passive:'−20% aura upkeep · taunt'},
    Warlock:{sub:['Necromancer','Cursebinder','Hexer','Soulreaper','Voidcaller','Blood Mage','Death Knight','Demonologist','Doom Prophet','Grave Warden'],systems:'Destruction · Creation',passive:'+10% curse budget · +10% Necromancy mastery'},
    Spellblade:{sub:['Spellsword','Runeblade','Arcane Archer','Magus','Flameblade','Frostblade','Stormblade','Terrablade','Venomblade','Eclipse Blade'],systems:'Weaponship · Creation magic',passive:'Cast spells through the weapon',mvp:true},
    Artificer:{sub:['Runecrafter','Enchanter','Weaponsmith','Armorsmith','Alchemist','Gemcutter','Golemsmith','Tinkerer','Inscriber','Forgemaster'],systems:'Runecrafting · Enchanting',passive:'Forge speed ×1.25 · +1 socket'},
    Aurist:{sub:['Monk','Brawler','Aura Knight','Ironbody','Ascetic','Stormfist','Wallbreaker','Sensei','Wildfighter','Spirit Warrior'],systems:'Battle Aura · Fist',passive:'−25% aura upkeep · +0.1 aura cap'}
  };
  const SKIN = '#b97852';
  const HAIR_DEFAULT = '#211914';
  const FORM_ELEMENT = Object.fromEntries(Object.entries(ELEMENTS).flatMap(([form,els])=>els.map(el=>[el,form])));

  // Race-aware cosmetics: 20 shared designs plus 6 lineage-specific styles per race = 50 total.
  const COMMON_HAIRSTYLES = [
    ['Short curls','curls'],['Tapered curls','crop'],['Textured crop','crop'],['Soft waves','waves'],['Side sweep','sweep'],
    ['Undercut','undercut'],['High fade','crop'],['Low fade','crop'],['Short braids','braids'],['Cornrow rows','braids'],
    ['Box braids','braids'],['Shoulder locs','locs'],['Long locs','locs'],['Top knot','topknot'],['Half-up knot','halfup'],
    ['Braided bun','bunbraid'],['Curly fringe','fringe'],['Long straight','long'],['Layered waves','waveslong'],['Shaved','bald']
  ];
  const RACE_HAIRSTYLES = {
    Human:[['Temple fade','fade'],['Twist out','curls'],['Curly taper','crop'],['Short coils','curls'],['Rope twists','locs'],['Crown braid','crown']],
    Elf:[['Moonfall layers','waveslong'],['Leaf crown','crown'],['Elven side braid','braids'],['Silver cascade','long'],['Willow waves','waveslong'],['Starwoven bun','bunbraid']],
    Dwarf:[['Forge braids','braids'],['Iron crop','crop'],['Twin plaits','braids'],['Stone crown','crown'],['Ember curls','curls'],['Braided topknot','topknot']],
    Demon:[['Infernal crest','mohawk'],['Ember spikes','spikes'],['Ashen curtain','long'],['Abyssal braids','braids'],['Horn-framed locks','waveslong'],['Shadow flame','flame']],
    Dragon:[['Scale ridge','ridge'],['Drake crest','mohawk'],['Hornline mane','waveslong'],['Obsidian spines','spikes'],['Ember mane','flame'],['Ancient crown','crown']]
  };
  const HAIRSTYLE_CATALOG = [
    ...COMMON_HAIRSTYLES.map(([name,shape])=>({name,shape,group:'Common'})),
    ...Object.entries(RACE_HAIRSTYLES).flatMap(([race,items])=>items.map(([name,shape])=>({name,shape,group:race,race})))
  ];
  const RACE_APPEARANCE = {
    Human:{height:[.90,1.13],faces:['Oval','Angular','Round','Long','Heart'],scars:['None','Brow scar','Cheek scar','Twin scars','Nose bridge mark','Forehead line'],
      skin:['#f3dcc5','#e9c5a3','#d9a77e','#bf855d','#a56c4d','#87583f','#684431','#4b3025','#36231c','#c99b77','#e4c4a7','#a97555'],hair:[['Black','#111111'],['Dark brown','#211914'],['Chestnut','#74503a'],['Auburn','#8b453d'],['Copper','#a85c38'],['Golden brown','#ad8755'],['Blond','#cbb47d'],['Silver','#9a9a9a'],['White','#dedbd1'],['Blue-black','#202b3a']],hues:[[0,48],[345,360]],sat:[.12,.68],light:[.20,.86],paletteLabel:'Human · broad natural complexion range',
      notes:['+15% learning speed','All ten main classes and their subclass paths are open to humans','No inherent strength, health or defence penalty'],weak:['No built-in mana-pool bonus','No innate racial resistance']},
    Elf:{height:[.92,1.15],faces:['Sylvan','High cheekbones','Narrow','Oval','Aquiline'],scars:['None','Brow scar','Cheek scar','Twin scars','Leaf-shaped mark','Temple rune'],
      skin:['#f0dfc7','#dfc59d','#c2ad82','#a6a477','#87966e','#71845d','#b9b9a7','#d7d0bd','#9c8069','#795e4b'],hair:[['Blackwood','#211c1b'],['Chestnut','#68452f'],['Leaf green','#536f45'],['Moss green','#82965a'],['Silver','#c4c9c4'],['Pale gold','#d8bd79'],['Ash blond','#b6a98a'],['Violet dusk','#745c86'],['Blue-black','#263b4c'],['White','#e0e0d5']],hues:[[12,62],[75,132],[185,205]],sat:[.12,.62],light:[.18,.84],paletteLabel:'Elf · warm, olive and woodland tones',
      notes:['+2 rune slots','+15% precision windows','Cast time ×0.85 (15% faster)','Electromagnetic and Chemical affinities count one step closer','+15% Thermal damage'],weak:[]},
    Dwarf:{height:[.76,.96],faces:['Broad','Square','Round','Heavy brow','Rugged'],scars:['None','Brow scar','Cheek scar','Twin scars','Forge burn','Stone notch'],
      skin:['#e8c69f','#d3a173','#bc855e','#9a6748','#78513c','#5a4034','#6f6f65','#8d8a7c','#a0a49b','#c3b19a'],hair:[['Coal black','#171615'],['Dark brown','#35251d'],['Chestnut','#69452f'],['Copper','#a45d38'],['Russet','#8c4834'],['Iron grey','#8b8d89'],['Silver','#b5b5ae'],['Golden brown','#987044'],['Ash','#77736f']],hues:[[0,48],[175,215]],sat:[.10,.68],light:[.17,.82],paletteLabel:'Dwarf · earthy, ruddy and stone-grey tones',
      notes:['+2 rune slots','Spellforge ×1.3 baseline','Gravitational and Chemical affinities count one step closer'],weak:['Cast time ×1.1 (+10%)','Buffs received ×0.8 (−20%)']},
    Demon:{height:[.90,1.18],faces:['Angular','Crown brow','Narrow','Ashen','Broad'],scars:['None','Brow scar','Cheek scar','Twin scars','Infernal brand','Ember crack','Horn-root scar'],
      skin:['#b65a4d','#9b4038','#7a2935','#542737','#3d2633','#6d526c','#8d5a54','#c37a59','#2d252d','#a66c66'],hair:[['Obsidian','#100e12'],['Dark maroon','#3a1420'],['Crimson','#831f35'],['Ember red','#be4427'],['Ash violet','#74516f'],['Flame orange','#e0783c'],['Smoke grey','#69636a'],['Bone white','#d5c9b7']],hues:[[0,20],[265,315],[340,360]],sat:[.22,.82],light:[.13,.74],paletteLabel:'Demon · ember, crimson, ash and dusk tones',
      notes:['Demon traits scale with bloodline purity'],weak:['Holy magic harms demons','Purification and Divine effects received ×0.5']},
    Dragon:{height:[.91,1.20],faces:['Draconic','Wedge','Broad muzzle','Horned','Ancient'],scars:['None','Brow scar','Cheek scar','Twin scars','Scale fracture','Claw mark','Breath scorch'],
      skin:['#a77c4b','#85613c','#5a493b','#3d4244','#346b5a','#477c7e','#4c6585','#7c4840','#9e9a89','#65734d','#b59b70'],hair:[['Obsidian','#0c1618'],['Bronze','#8a6339'],['Gold','#c19a42'],['Jade','#3e805d'],['Cobalt','#316f95'],['Silver','#999caa'],['Crimson','#bb3a28'],['Slate','#596774'],['Ivory','#dbd5c5']],hues:[[8,55],[105,165],[180,255],[270,292]],sat:[.14,.76],light:[.16,.78],paletteLabel:'Dragon · metallic, mineral, jade and scale tones',
      notes:['Innate breath tier ⌈6p⌉','Draconic Arts from purity 0.25'],weak:['Spell-cost exponent +1.5p','Support received ×(1 − 0.5p)','Slowest growth; larger target profile']}
  };
  const SUBRACE_NOTES = {
    'High Human':['+1 rune slot','Starts with a Tablet Spellforge'],
    'Royal Blood':['Support +15%'],
    'Wildborn':['+15% curse resistance','Biological healing +20%'],
    'High Elf':['+0.5 mana-pool exponent','Rune cost −5%'],
    'Royal Elf':['Support +15%','+1 buff slot'],
    'Dark Elf':['Curse budget +10%','Necromancy +10%','Radiance damage +25%'],
    'Holy Elf':['Healing cost −15%','Curse resistance +30%','Divine unlocked at Category 2'],
    'Hill Dwarf':['Magic resistance +30%'],
    'Deep Dwarf':['Magic resistance +40% total'],
    'Runesmith':['Magic resistance +30%','Spellforge speed ×1.6','+1 additional rune slot','Dwarf-only runes']
  };
  const SUBRACE_DOWNSIDES = {
    'Royal Blood':['Rival houses may hunt this lineage'],
    'Dark Elf':['Purification and Divine effects received ×0.7'],
    'Holy Elf':['Cannot learn Necromancy or craft curses'],
    'Deep Dwarf':['Weak to open-sky Radiance']
  };
  const RACE_TALENT_SCALING = {
    Human:{'Mana Pool':1,'Cast Speed':1,'Learning Speed':1,'Proficiency':1,'Magical Genius':1,'Mana Regen':1,'Concentration':1,'Elemental Affinity':1},
    Elf:{'Mana Pool':1,'Cast Speed':1.25,'Learning Speed':1,'Proficiency':1.3,'Magical Genius':1,'Mana Regen':1.1,'Concentration':.8,'Elemental Affinity':1},
    Dwarf:{'Mana Pool':.7,'Cast Speed':.85,'Learning Speed':1,'Proficiency':1.15,'Magical Genius':1.2,'Mana Regen':1,'Concentration':1.3,'Elemental Affinity':1},
    Demon:{'Mana Pool':1.2,'Cast Speed':1,'Learning Speed':.9,'Proficiency':.9,'Magical Genius':1,'Mana Regen':1.3,'Concentration':1.1,'Elemental Affinity':1.1},
    Dragon:{'Mana Pool':1.5,'Cast Speed':.7,'Learning Speed':.7,'Proficiency':.6,'Magical Genius':.8,'Mana Regen':.6,'Concentration':1.4,'Elemental Affinity':1}
  };
  const FORM_META = {
    Thermal:{symbol:'✦',category:'Potency',summary:'Heat and cold · flexible form',elements:'Flame · Frost · Magma · Steam · Ember',color:'#e58b54'},
    Kinetic:{symbol:'〰',category:'Velocity',summary:'Motion, fluids and vibration',elements:'Gale · Tide · Impact · Sonic · Quake',color:'#72cbb5'},
    Electromagnetic:{symbol:'ϟ',category:'Reach',summary:'Lightning, light and fields',elements:'Lightning · Radiance · Magnetism · Plasma · Spectrum',color:'#88baf2'},
    Gravitational:{symbol:'◈',category:'Duration',summary:'Mass, weight and potential',elements:'Stone · Metal · Gravity · Levitation · Singularity',color:'#b19ce7'},
    Chemical:{symbol:'❋',category:'Cunning',summary:'Reactions, life and toxins',elements:'Acid · Toxin · Verdant · Volatile · Rust',color:'#a8c96e'}
  };
  const FORM_RING = ['Thermal','Kinetic','Electromagnetic','Gravitational','Chemical'];
  const AFFINITY_RANK_DATA = {
    Novice:{Main:[2.3,27.75],Neighbour:[2.15,28.5],Two:[2.0,29.25],Opposed:[2.0,30]},
    Adept:{Main:[2.6,25.5],Neighbour:[2.3,27],Two:[1.95,28.5],Opposed:[1.8,30]},
    Expert:{Main:[3.0,22.5],Neighbour:[2.5,25],Two:[1.85,27.5],Opposed:[1.4,30]},
    Prodigy:{Main:[3.4,19.5],Neighbour:[2.7,23],Two:[1.73,26.5],Opposed:[.9,30]},
    Genius:{Main:[3.7,17.25],Neighbour:[2.85,21.5],Two:[1.61,26.1],Opposed:[.44,30]},
    Savant:{Main:[4.0,15],Neighbour:[3.0,20],Two:[1.5,25],Opposed:[0,30]}
  };
  const SUBRACE_PROFICIENCIES = {
    'Common Human':[1,1,1,1,1,1,1,.2], 'High Human':[1,.9,1.1,1,1.1,1,1.1,.2], 'Royal Blood':[1.1,1,.9,.9,1,.9,1.2,.2], 'Wildborn':[1.1,1.1,.8,.8,.9,1,1.1,.2],
    'Wood Elf':[.9,.6,1.2,1,1.4,.8,1.2,.25], 'High Elf':[.7,.5,1.4,1.2,1.6,.7,1.2,.25], 'Royal Elf':[.9,.6,1.2,1.1,1.5,.8,1.4,.25], 'Dark Elf':[1,.7,1.1,.9,1.4,1.2,.8,.25], 'Holy Elf':[.8,.6,1.2,1,1.3,.5,1.6,.25],
    'Hill Dwarf':[1.1,1,1.5,1.7,1.1,.9,.8,.2], 'Deep Dwarf':[1,1,1.4,1.6,1,1,.8,.2], 'Runesmith':[.9,.9,2,2,1.4,.7,.8,.2]
  };
  const CLASS_SYSTEMS = {
    Warrior:['Pw','Pa'],Mage:['Creation','Creation'],Ranger:['Pw','Pa'],Rogue:['Pw','Destruction'],Cleric:['Support','Creation'],Guardian:['Pa','Pw'],Warlock:['Destruction','Creation'],Spellblade:['Pw','Creation'],Artificer:['Pr','Pe'],Aurist:['Pa','Pw']
  };
  const TALENT_TIER_ORDER = ['Untrained','Novice','Adept','Expert','Prodigy','Genius','Savant'];
  const ENEMY_TYPES = [
    {name:'Ember Hound',zone:'ashen',form:'Thermal',element:'Flame',hp:42,dmg:8,speed:2.2,xp:22,color:0xe47a4b,kind:'hound'},
    {name:'Frost Wisp',zone:'ashen',form:'Thermal',element:'Frost',hp:28,dmg:6,speed:1.8,xp:20,color:0x8bc9e7,kind:'wisp'},
    {name:'Stone Golem',zone:'wind',form:'Gravitational',element:'Stone',hp:90,dmg:13,speed:1.0,xp:38,color:0xa69a88,kind:'golem'},
    {name:'Gale Hawk',zone:'wind',form:'Kinetic',element:'Gale',hp:35,dmg:7,speed:2.9,xp:24,color:0xb6d5d1,kind:'hawk'},
    {name:'Toxic Slime',zone:'mire',form:'Chemical',element:'Toxin',hp:48,dmg:9,speed:1.2,xp:27,color:0xa5c85b,kind:'slime'},
    {name:'Rust Knight',zone:'mire',form:'Chemical',element:'Rust',hp:75,dmg:11,speed:1.4,xp:35,color:0xb47b54,kind:'knight'},
    {name:'Bandit Archer',zone:'wind',form:'Kinetic',element:'Impact',hp:38,dmg:8,speed:1.0,xp:25,color:0xc9a16f,kind:'archer',ranged:true},
    {name:'Cinder Matron',zone:'ashen',form:'Thermal',element:'Magma',hp:240,dmg:17,speed:.9,xp:140,color:0xd65a42,kind:'boss',boss:true,moveset:'eruption'},
    {name:'Ashen Duelist',zone:'emberwatch',form:'Thermal',element:'Ember',hp:155,dmg:14,speed:2.2,xp:75,color:0xc46c49,kind:'duelist',moveset:'riposte'},
    {name:'Marsh Oracle',zone:'mire',form:'Chemical',element:'Toxin',hp:165,dmg:13,speed:1.4,xp:80,color:0x93b66d,kind:'oracle',moveset:'venom-sigil'},
    {name:'Tempest Alpha',zone:'skyreach',form:'Kinetic',element:'Gale',hp:185,dmg:15,speed:3.0,xp:95,color:0x9dc5d2,kind:'hawk',moveset:'storm-dive'},
    {name:'Deepforge Sentinel',zone:'deepforge',form:'Gravitational',element:'Metal',hp:220,dmg:18,speed:1.1,xp:110,color:0x8b9295,kind:'sentinel',moveset:'shield-crush'},
    {name:'Rift Stalker',zone:'ashen',form:'Electromagnetic',element:'Spectrum',hp:125,dmg:12,speed:2.5,xp:75,color:0x9e82d0,kind:'wisp',moveset:'rift-blink'},
    {name:'Hollow Warden',zone:'archive',form:'Gravitational',element:'Singularity',hp:520,dmg:22,speed:1.5,xp:300,color:0x7885a0,kind:'warden',boss:true,moveset:'adaptive-warden'}
  ];
  // Expanded regions are additions to the single-region MVP in the design brief.
  // Each destination is a distinct, populated map instance linked by roads and city gates.
  const WORLD_PLACES = {
    hub:{name:'The Crossroads',kind:'city',form:'Thermal',ground:0x38503c,fog:0x17271e,sky:0x17271e,size:240,subtitle:'A meeting point between the five currents',unlocked:true},
    emberwatch:{name:'Emberwatch',kind:'city',form:'Thermal',ground:0x68513c,fog:0x34251f,sky:0x34251f,size:240,subtitle:'A fortified city built around a sleeping furnace'},
    mirehaven:{name:'Mirehaven',kind:'city',form:'Chemical',ground:0x345044,fog:0x172b25,sky:0x172b25,size:240,subtitle:'Stilted homes and lanterns above the living marsh'},
    skyreach:{name:'Skyreach',kind:'city',form:'Kinetic',ground:0x596b70,fog:0x29373c,sky:0x29373c,size:240,subtitle:'A cliffside city held together by bridges and wind'},
    deepforge:{name:'Deepforge',kind:'city',form:'Gravitational',ground:0x484844,fog:0x202329,sky:0x202329,size:240,subtitle:'A dwarven city carved into the mountain roots'},
    ashen:{name:'Ashen Ruins',kind:'wild',form:'Thermal',ground:0x604637,fog:0x382b26,sky:0x382b26,size:260,subtitle:'Old stone remembers the heat'},
    mire:{name:'Mirewood',kind:'wild',form:'Chemical',ground:0x344b3b,fog:0x1c3025,sky:0x1c3025,size:260,subtitle:'The air tastes of strange alchemy'},
    wind:{name:'Windcliff',kind:'wild',form:'Kinetic',ground:0x53626a,fog:0x27353b,sky:0x27353b,size:260,subtitle:'The cliffs hum with restless motion'},
    archive:{name:'The Hollow Archive',kind:'dungeon',form:'Gravitational',ground:0x292d32,fog:0x11171d,sky:0x11171d,size:190,subtitle:'A buried library where the Codex keeps its first secret'}
  };
  const NPC_ROSTERS = {
    hub:[
      ['Ilyra Voss','keeper',0xc7a56c,'The Spellforge Keeper','“Every spell is a promise. Make sure you understand what you are asking the world to do.”','She studies the Codex with a patient, almost musical precision.',['main-spark','side-inscription']],
      ['Brok Emberhand','smith',0x8fa5a0,'Master Smith','“If it bends, I can mend it. If it breaks, bring me the pieces before the rust eats them.”','His hammer rhythm is so regular that merchants set their clocks by it.',['side-iron']],
      ['Sister Amara','healer',0x8ed3b1,'Field Healer','“Sit. Breathe. The body is not a machine you can keep running without tending it.”','She treats caravan guards and forest creatures with the same quiet care.',[]],
      ['Kellan Reed','scout',0x9ba875,'Frontier Scout','“Three roads leave this town. None of them are safe, and all of them are worth seeing.”','He maps monster trails and marks safe camps for new travellers.',['side-hawk','side-bandits']],
      ['Noticeboard','board',0xd7c28d,'Frontier Noticeboard','“Fresh ink, fresh trouble. Pick a task and see it through.”','The board carries requests from four cities and a few notes written in unfamiliar hands.',[]]
    ],
    emberwatch:[
      ['Commander Veyra','duelist',0xb56b4c,'Ashen Vanguard','“If the Matron has stirred, our walls are only a suggestion. Prove you can hold a line.”','A veteran captain whose footwork is precise, patient and punishing.',['side-bandits'],'riposte'],
      ['Edrin Vale','archivist',0x9f91bd,'Ash Archivist','“The old marks are not decorations. They are instructions left by people who feared forgetting.”','He collects fragments of spell syntax and records the names of lost mages.',['side-inscription']],
      ['Nara Cinderveil','questgiver',0xc88c61,'Furnace Warden','“The city flame is dimming. Something below the furnace is drinking its heat.”',"She watches the city's furnace and knows every sound it makes.",['side-ember']]
    ],
    mirehaven:[
      ['Sella Mossweft','alchemist',0x96b76b,'Marsh Apothecary','“Toxin and remedy are neighbours. The difference is dose, timing, and intent.”','Her greenhouse is built on floating roots and smells of rain-soaked herbs.',['side-mire']],
      ['Orrin Reedwake','ferryman',0x719c9c,'Ferry Keeper','“The water remembers every footstep. Some of them should not have crossed.”','He ferries people through the marsh and refuses to sail after the third bell.',['secret-glass']],
      ['Tali Rootwarden','questgiver',0x80a96c,'Rootwarden','“The grove is sick, not evil. Do not mistake a warning for an invitation to burn it.”','She protects a living grove whose roots have begun to glow at night.',['side-remedy']]
    ],
    skyreach:[
      ['Iven Cloudcaller','trainer',0x9ab9c5,'Windcaller','“A good strike arrives before the enemy understands the wind has changed.”','He teaches footwork on the upper bridges and never stands still for long.',['side-hawk'],'storm-dive'],
      ['Piri Quickstep','courier',0xb2a08a,'Courier','“I carry messages, not excuses. If you need one delivered, make it worth the climb.”','She knows every rope bridge and hidden ledge between the high settlements.',['secret-bell'],'wind-feint'],
      ['Asha Vane','questgiver',0x8eb6c8,'Cliff Watch','“The hawks are circling too low. Something is pushing them from the peaks.”','A disciplined ranger who studies the flight patterns of the Gale Hawks.',['side-hawk']]
    ],
    deepforge:[
      ['Rurik Stonevein','smith',0x9b8975,'Runeforge Master','“A rune without a socket is a thought without a place to live.”','He is a meticulous runesmith and the keeper of the old dwarf-only marks.',['side-inscription'],'shield-crush'],
      ['Vorn Slatekeeper','archivist',0x9b9caa,'Deep Codex Reader','“There are 504 marks in the known alphabet. The difficult part is learning when not to use one.”','He can identify ancient rune families by the sound they make against stone.',['secret-seventh'],'rift-blink'],
      ['Kaela Brasslight','enchanter',0xbfa46c,'Enchanting Artisan','“Power is borrowed from the materials. Respect the material, or it will take the power back.”','She enchants armour and stores finished spells in gear sockets.',['side-iron']]
    ],
    ashen:[['Tomas Ashfall','questgiver',0xa47a5c,'Ruins Delver','“The stones shift when the heat rises. Watch the floor, not the skyline.”','He tracks the safe route through the broken colonnade.',['side-ember']]],
    mire:[['Nim Fen','questgiver',0x8bb36c,'Marsh Forager','“The green lights are spores. Do not follow them unless you know which plants are listening.”','She gathers rare ingredients from the pools.',['side-mire','side-remedy']]],
    wind:[['Elo Windmere','trainer',0xa0c4cf,'Cliff Duelist','“Feet first. A blade is only as steady as the ground beneath it.”','He challenges travellers to a non-lethal demonstration of movement.',['side-hawk','side-bandits'],'storm-dive']],
    archive:[]
  };
  const QUEST_DEFS = {
    'main-spark':{title:'A Spark of Understanding',kind:'Main',description:'Meet Ilyra Voss and inscribe your first creation spell.',objective:'Speak to Ilyra, then forge a valid Tier 1 spell.',reward:{gold:25,xp:45}},
    'side-iron':{title:'The Smith’s Debt',kind:'Side',description:'Bring Brok and Rurik four intact iron fragments from stone creatures and rusted sentries.',objective:'Defeat 4 Stone Golems or Rust Knights.',event:'kill',targets:['stone-golem','rust-knight'],count:4,reward:{gold:65,xp:90}},
    'side-mire':{title:'A Marsh Without Mercy',kind:'Side',description:'Thin the toxic slime nests before Mirehaven’s wells turn bitter.',objective:'Defeat 4 Toxic Slimes.',event:'kill',targets:['toxic-slime'],count:4,reward:{gold:55,xp:85}},
    'side-hawk':{title:'Feathers on the Wind',kind:'Side',description:'Recover the cliff courier’s lost route markers from the Gale Hawks.',objective:'Defeat 3 Gale Hawks.',event:'kill',targets:['gale-hawk'],count:3,reward:{gold:50,xp:80}},
    'side-bandits':{title:'The Broken Road',kind:'Side',description:'The road patrol has been ambushed. Clear the bandit archers and return the route seal.',objective:'Defeat 3 Bandit Archers.',event:'kill',targets:['bandit-archer'],count:3,reward:{gold:60,xp:95}},
    'side-inscription':{title:'A Mark Worth Keeping',kind:'Side',description:'Inscribe a Tier 2 spell with a Mark rune and show the finished line to the archivists.',objective:'Inscribe a Tier 2 spell containing a Mark rune.',event:'forgeMark',count:1,reward:{gold:80,xp:120}},
    'side-remedy':{title:'A Cure for the Root',kind:'Side',description:'Collect the marsh remedy by clearing the infected pools. Sella needs the area quiet for one night.',objective:'Defeat 2 Toxic Slimes and 1 Rust Knight in Mirewood.',event:'killSet',targets:{'toxic-slime':2,'rust-knight':1},count:3,reward:{gold:90,xp:130}},
    'side-ember':{title:'The Furnace That Forgot',kind:'Side',description:'Find the three heat vents around Ashen Ruins and defeat the Ember Hound guarding the last one.',objective:'Visit Ashen Ruins and defeat 2 Ember Hounds.',event:'kill',targets:['ember-hound'],count:2,reward:{gold:85,xp:125}},
    'secret-glass':{title:'Glass Beneath the Moss',kind:'Secret',description:'A glassy root shard has grown beneath the old marsh bell. The forest seems to be hiding it.',objective:'Investigate the Whisperglass Shrine in Mirehaven.',event:'secret',count:1,reward:{gold:110,xp:160}},
    'secret-bell':{title:'The Bell Without an Echo',kind:'Secret',description:'A broken bell rings in the wind, yet its sound never reaches the valley.',objective:'Investigate the silent bell above Skyreach.',event:'secret',count:1,reward:{gold:120,xp:170}},
    'secret-seventh':{title:'The Seventh Seal',kind:'Secret',description:'A seventh groove appears between the runes in the deepest forge chamber.',objective:'Find the hidden seal in Deepforge.',event:'secret',count:1,reward:{gold:180,xp:250}},
    'main-archive':{title:'The Hollow Archive',kind:'Main',description:'Enter the archive, read its three memory plinths, then face the Hollow Warden.',objective:'Defeat the Hollow Warden and recover Codex Shard I.',event:'boss',targets:['hollow-warden'],count:1,reward:{gold:180,xp:350}}
  };
  const TIMED_EVENTS = [
    {id:'rift-surge',name:'Rift Surge',place:'ashen',description:'A torn seam is leaking elemental creatures into the ruins.',enemy:'rift-stalker',duration:180,reward:{gold:100,xp:140}},
    {id:'marsh-bloom',name:'Bloomtide',place:'mire',description:'An overgrown pool is spawning volatile slimes. Contain the bloom.',enemy:'toxic-slime',duration:180,reward:{gold:85,xp:125}},
    {id:'storm-hunt',name:'Storm Hunt',place:'wind',description:'A Tempest Alpha has descended near the high path.',enemy:'tempest-alpha',duration:180,reward:{gold:110,xp:150}},
    {id:'deep-echo',name:'Deep Echo',place:'deepforge',description:'Something old is moving beneath the runeforge.',enemy:'deepforge-sentinel',duration:180,reward:{gold:130,xp:180}}
  ];
  const EVENT_INTERVAL_SECONDS = 600; // a world event about every ten minutes of active play
  const EVENT_DURATION_SECONDS = 180;

  let renderer, scene, camera, clock, worldRoot, playerGroup, playerAura, playerHead, characterMat, characterAppearance;
  let player = {x:0,y:0,z:0,yaw:0,vx:0,vz:0,vy:0,onGround:true,hp:100,maxHp:100,mana:100,maxMana:100,stamina:100,maxStamina:100,attackCd:0,castCd:0,dashCd:0,invuln:0,aura:false};
  let keys = {}, enemies = [], projectiles = [], effects = [], npcs = [], zoneId = 'hub', state, cameraYaw = 0, cameraPitch = .22, cameraDistance = 11, pointer = null, dragging = false;
  let toastTimer = 0, saveTimer = null, creatorOpen = true, renderMount = null, creatorInitialized = false, creatorMode = 'new';
  let skinSelection = { hue: 25, saturation: 0.42, lightness: 0.48 };
  let rendererReady = false;
  const container = $('world-canvas');

  const SLOT_COUNT = 3;
  const SLOT_KEY = 'firstLightCharacterSlotsV1';
  const ACTIVE_SLOT_KEY = 'firstLightActiveSlotV1';
  let activeSlot = 0;
  let autosaveAccumulator = 0;
  let runeCodex = null;
  let eventSpawnedFor = '';

  const CLASS_STARTER_KITS = {
    Warrior:[['Ironbound Sword','weapon','A balanced training blade.'],['Riveted Vanguard Coat','armour','Reliable protection for the front line.'],['Field Rations','consumable','Restores a little stamina outside combat.']],
    Mage:[['Apprentice Focus Staff','weapon','A channeling staff tuned for spell control.'],['Wayfarer Mantle','armour','A light robe with a small mana reserve.'],['Lesser Mana Draught','consumable','Restores a little mana outside combat.']],
    Ranger:[['Ashwood Longbow','weapon','A practical bow for accurate ranged attacks.'],['Trailguard Leathers','armour','Light armour for long journeys.'],['Field Rations','consumable','Restores a little stamina outside combat.']],
    Rogue:[['Crossroads Twin Daggers','weapon','A matched pair for quick close-range strikes.'],['Duskwoven Leathers','armour','Flexible armour for swift movement.'],['Smokeleaf Tonic','consumable','A small restorative tonic.']],
    Cleric:[['Pilgrim Mace','weapon','A simple mace carried by travelling healers.'],['Dawnward Vestments','armour','Protective vestments with a supportive focus.'],['Lesser Mana Draught','consumable','Restores a little mana outside combat.']],
    Guardian:[['Oathkeeper Shield','weapon','A sturdy shield for defensive fighting.'],['Stonewatch Hauberk','armour','Heavy armour built to hold a line.'],['Field Rations','consumable','Restores a little stamina outside combat.']],
    Warlock:[['Umbral Grimoire','weapon','A bound focus for controlled hexes.'],['Gloamweave Robes','armour','A dark robe reinforced against hostile energies.'],['Lesser Mana Draught','consumable','Restores a little mana outside combat.']],
    Spellblade:[['Runed Arming Sword','weapon','A blade balanced for steel and spellwork.'],['Spellguard Jacket','armour','Armour stitched with basic warding marks.'],['Lesser Mana Draught','consumable','Restores a little mana outside combat.']],
    Artificer:[['Copperbound Handtool','weapon','A compact runic implement for close work.'],['Tinker’s Fieldcoat','armour','A reinforced coat with tool loops.'],['Repair Kit','consumable','A basic kit for field maintenance.']],
    Aurist:[['Resonance Baton','weapon','A tuned baton for shaping aura pulses.'],['Harmonic Mantle','armour','A light mantle that steadies energy flow.'],['Lesser Mana Draught','consumable','Restores a little mana outside combat.']]
  };
  function ensureInventory(){
    state.inventory=Array.isArray(state.inventory)?state.inventory:[];
    state.equipment=state.equipment||{};
    if(!state.inventory.length){
      const kit=CLASS_STARTER_KITS[state.class]||CLASS_STARTER_KITS.Mage;
      state.inventory=kit.map(([name,type,description],i)=>({id:`starter-${slugKey(name)}`,name,type,description,quantity:1,rarity:i===0?'Common':'Worn',equipped:i<2}));
      state.equipment={weapon:kit[0][0],armour:kit[1][0]};
      state.gear=state.gear||freshState().gear;state.gear.weapon=({Warrior:'Sword',Mage:'Staff',Ranger:'Bow',Rogue:'Sword',Cleric:'Mace',Guardian:'Sword',Warlock:'Staff',Spellblade:'Sword',Artificer:'Staff',Aurist:'Staff'})[state.class]||'Sword';
    }
  }
  function freshState(){
    return {version:3,created:false,inventory:[],equipment:{},name:'Wayfarer',race:'Human',subrace:'Common Human',gender:'Masculine',height:1,face:'Oval',hair:'Short curls',scar:'None',skin:SKIN,hairColor:HAIR_DEFAULT,class:'Mage',subclass:null,affinity:'Thermal',talents:{'Mana Pool':'Untrained','Cast Speed':'Untrained','Proficiency':'Untrained','Learning Speed':'Untrained','Elemental Affinity':'Untrained'},talentPoints:0,rank:'Untrained',level:1,xp:0,xpNext:100,points:0,gold:25,kills:0,quest:0,mainQuestStep:0,mainQuestKills:0,mainVisited:[],archivePlinths:[],archiveLoreRead:false,sideQuests:{},completedQuests:[],secretMissions:{},spellForged:false,shard:false,actionLabel:'Arcane Pulse',actionPower:16,spell:{name:'Flame Bolt',element:'Flame',form:'Thermal',shape:'Bolt',behavior:'Direct',tier:1,damage:24,mana:14},zone:'hub',talentNodes:0,unlockedPlaces:['hub','ashen','mire','wind'],visitedPlaces:['hub'],playSeconds:0,eventClock:0,eventSequence:0,eventNextAt:Date.now()+EVENT_INTERVAL_SECONDS*1000,activeEvent:null,eventHistory:[],codexEntries:[],autosaveEnabled:true,gear:{weapon:'Sword',rank:'Trainee',weaponRank:1,weaponXp:0,grade:1,weaponEnchant:0,armourEnchant:0,sockets:1,storedSpell:null,reservoir:0,reservoirMax:0},auraStyle:'Vigor',auraRank:1,activeBuffs:[],category:1};
  }
  function readSlots(){
    try{const raw=JSON.parse(localStorage.getItem(SLOT_KEY)||'[]');return Array.from({length:SLOT_COUNT},(_,i)=>raw[i]||null)}catch(e){return Array(SLOT_COUNT).fill(null)}
  }
  function writeSlots(slots){try{localStorage.setItem(SLOT_KEY,JSON.stringify(slots))}catch(e){$('save-state').textContent='SLOT ERROR'}}
  function snapshotPlayer(){return {x:player.x,z:player.z,yaw:player.yaw,hp:player.hp,maxHp:player.maxHp,mana:player.mana,maxMana:player.maxMana,stamina:player.stamina,maxStamina:player.maxStamina,aura:player.aura}}
  function restorePlayer(s){const p=s?.playerSnapshot;if(!p)return;player.x=Number(p.x)||0;player.z=Number(p.z)||0;player.yaw=Number(p.yaw)||0;player.maxHp=Math.max(1,Number(p.maxHp)||100);player.hp=Math.max(1,Math.min(player.maxHp,Number(p.hp)||player.maxHp));player.maxMana=Math.max(1,Number(p.maxMana)||100);player.mana=Math.max(0,Math.min(player.maxMana,Number(p.mana)||player.maxMana));player.maxStamina=Math.max(1,Number(p.maxStamina)||100);player.stamina=Math.max(0,Math.min(player.maxStamina,Number(p.stamina)||player.maxStamina));player.aura=!!p.aura}
  function safeLoad(){
    let slots=readSlots();activeSlot=Math.max(0,Math.min(SLOT_COUNT-1,Number(localStorage.getItem(ACTIVE_SLOT_KEY)||0)));const slot=slots[activeSlot];
    try{
      const old=slot?.data||(slots.every(v=>!v)?JSON.parse(localStorage.getItem('firstLightSave')):null);
      if(!old)return freshState();const s=freshState();Object.assign(s,old);s.talents={...freshState().talents,...(s.talents||{})};s.rank=s.rank||'Untrained';s.talentPoints=Number.isFinite(s.talentPoints)?s.talentPoints:0;s.actionPower=Number.isFinite(s.actionPower)?s.actionPower:16;s.actionLabel=s.actionLabel||(s.class==='Mage'?'Arcane Pulse':'Discipline Burst');if(!s.race||!RACES[s.race])s.race='Human';if(!s.subrace)s.subrace='Common Human';if(!s.skin)s.skin=SKIN;if(!s.hairColor)s.hairColor=HAIR_DEFAULT;
      if(!WORLD_PLACES[s.zone])s.zone='hub';s.unlockedPlaces=Array.isArray(s.unlockedPlaces)?s.unlockedPlaces:['hub','ashen','mire','wind'];s.visitedPlaces=Array.isArray(s.visitedPlaces)?s.visitedPlaces:['hub'];s.sideQuests=s.sideQuests||{};s.completedQuests=s.completedQuests||[];s.secretMissions=s.secretMissions||{};s.mainQuestStep=Number.isFinite(s.mainQuestStep)?s.mainQuestStep:(Number(s.quest)||0);s.archivePlinths=Array.isArray(s.archivePlinths)?s.archivePlinths:[];s.archiveLoreRead=!!s.archiveLoreRead;s.playSeconds=Number(s.playSeconds)||0;s.eventHistory=s.eventHistory||[];s.eventSequence=Number(s.eventSequence)||0;s.eventClock=Number(s.eventClock)||0;s.eventNextAt=Number(s.eventNextAt)||Date.now()+EVENT_INTERVAL_SECONDS*1000;s.gear={...freshState().gear,...(s.gear||{})};s.inventory=Array.isArray(s.inventory)?s.inventory:[];s.equipment=s.equipment||{};return s;
    }catch(e){return freshState()}
  }
  function save(force=false){
    if(!state)return;try{state.playerSnapshot=snapshotPlayer();state.autosaveAt=Date.now();const slots=readSlots();slots[activeSlot]={id:activeSlot,name:state.name||`Character ${activeSlot+1}`,created:!!state.created,updatedAt:Date.now(),data:state};writeSlots(slots);localStorage.setItem(ACTIVE_SLOT_KEY,String(activeSlot));localStorage.setItem('firstLightSave',JSON.stringify(state));$('save-state').textContent=force?'AUTOSAVED':'SAVED';clearTimeout(saveTimer);saveTimer=setTimeout(()=>$('save-state').textContent='AUTO-SAVE ON',1000)}catch(e){$('save-state').textContent='SAVE ERROR'}
  }
  function startAutosave(){window.setInterval(()=>{if(!state?.created||state.autosaveEnabled===false)return;save(true)},25000);window.addEventListener('beforeunload',()=>{if(state?.created)save(true)})}
  function toast(message){const el=$('toast');el.textContent=message;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2100);log(message)}
  function log(message){const el=document.createElement('div');el.textContent=message;$('log').appendChild(el);setTimeout(()=>el.remove(),4000)}
  function openModal(html){$('modal-content').innerHTML=html;$('modal').classList.add('open')}
  function closeModal(){$('modal').classList.remove('open')}

  function initThree(){
    try{
      if(!THREE)throw new Error('Three.js did not load from the configured CDN.');
      renderer=new THREE.WebGLRenderer({antialias:false,alpha:false,powerPreference:'default',failIfMajorPerformanceCaveat:false});
      renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.35));
      renderer.shadowMap.enabled=true;
      renderer.shadowMap.type=THREE.PCFSoftShadowMap;
      renderer.outputColorSpace=THREE.SRGBColorSpace;
      renderer.toneMapping=THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure=1.12;
      scene=new THREE.Scene();scene.background=new THREE.Color(0x9bb8c3);scene.fog=new THREE.FogExp2(0x9bb8c3,.0048);
      camera=new THREE.PerspectiveCamera(52,1,.1,320);
      camera.position.set(0,8,13);
      clock=new THREE.Clock();
      scene.add(new THREE.HemisphereLight(0xdceeff,0x48513d,1.55));
      const sun=new THREE.DirectionalLight(0xffe8c5,2.35);
      sun.position.set(-32,48,24);sun.castShadow=true;
      sun.shadow.mapSize.set(1024,1024);
      sun.shadow.camera.left=-95;sun.shadow.camera.right=95;
      sun.shadow.camera.top=95;sun.shadow.camera.bottom=-95;
      sun.shadow.camera.near=1;sun.shadow.camera.far=150;
      sun.shadow.bias=-0.00025;sun.shadow.normalBias=0.025;
      scene.add(sun);
      const fill=new THREE.DirectionalLight(0x9ccfff,.8);fill.position.set(24,18,-28);scene.add(fill);
      const rim=new THREE.DirectionalLight(0xffc987,.65);rim.position.set(0,22,42);scene.add(rim);
      const ambient=new THREE.AmbientLight(0xffffff,.24);scene.add(ambient);
      worldRoot=new THREE.Group();scene.add(worldRoot);
      renderMount=container;container.innerHTML='';container.appendChild(renderer.domElement);
      renderer.domElement.style.width='100%';renderer.domElement.style.height='100%';
      window.addEventListener('resize',resize);
      window.addEventListener('orientationchange',()=>setTimeout(resize,120));
      document.addEventListener('visibilitychange',()=>{if(!document.hidden)resize();});
      if(typeof ResizeObserver!=='undefined'){const worldResizeObserver=new ResizeObserver(()=>resize());worldResizeObserver.observe(container);window.addEventListener('beforeunload',()=>worldResizeObserver.disconnect(),{once:true});}
      renderer.domElement.addEventListener('pointerdown',onPointerDown);
      window.addEventListener('pointermove',onPointerMove);
      window.addEventListener('pointerup',onPointerUp);
      renderer.domElement.addEventListener('wheel',onWheel,{passive:false});
      renderer.domElement.addEventListener('contextmenu',e=>e.preventDefault());
      rendererReady=true;resize();return true;
    }catch(error){
      console.error('3D renderer unavailable:',error);
      rendererReady=false;
      try{renderer?.dispose?.();}catch(disposeError){console.warn('Renderer cleanup failed.',disposeError);}
      renderer=null;scene=null;camera=null;worldRoot=null;renderMount=null;
      const detail=String(error?.message||error||'Unknown graphics error').slice(0,180);
      const safeDetail=detail.replace(/[&<>"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));
      container.innerHTML='<div class="webgl-error"><b>3D graphics could not start.</b><span>'+safeDetail+'</span><span>Try reloading with browser hardware acceleration enabled. The character options and saved progress are safe.</span></div>';
      return false;
    }
  }
  function resize(){if(!renderer||!camera)return;const target=renderMount||container;const rect=target.getBoundingClientRect();const w=Math.max(1,Math.round(rect.width||window.innerWidth)),h=Math.max(1,Math.round(rect.height||window.innerHeight));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
  function mountRendererInCreator(show){
    if(!renderer)return;
    const target=show?document.querySelector('.preview-window'):container;
    if(!target)return;
    renderMount=target;
    // The renderer canvas must be attached to the visible game viewport, never left
    // inside the creator overlay after the player enters the world.
    if(renderer.domElement.parentElement!==target)target.appendChild(renderer.domElement);
    Object.assign(renderer.domElement.style,{
      position:'absolute',inset:'0',width:'100%',height:'100%',display:'block',
      zIndex:'1',pointerEvents:'auto'
    });
    if(!show){
      container.style.position='absolute';
      container.style.inset='0';
      container.style.width='100%';
      container.style.height='100%';
      container.style.zIndex='0';
      container.style.visibility='visible';
      container.style.opacity='1';
    }
    requestAnimationFrame(()=>{resize();updateCamera(0);if(renderer&&scene&&camera)renderer.render(scene,camera);});
  }
  function material(color,roughness=.82,metalness=0){return new THREE.MeshStandardMaterial({color,roughness,metalness,flatShading:false})}
  function mesh(geo,mat,pos,scale,rot){const m=new THREE.Mesh(geo,mat);if(pos)m.position.set(...pos);if(scale)m.scale.set(...scale);if(rot)m.rotation.set(...rot);m.castShadow=true;m.receiveShadow=true;return m}
  function disposeTree(root){if(!root)return;root.traverse?.(node=>{if(node.geometry)node.geometry.dispose();if(node.material){const mats=Array.isArray(node.material)?node.material:[node.material];mats.forEach(m=>m?.dispose?.());}})}
  function box(parent,pos,size,color,rot){const m=mesh(new THREE.BoxGeometry(...size),material(color),pos,null,rot);parent.add(m);return m}
  function sphere(parent,pos,scale,color,detail=1){const m=mesh(new THREE.IcosahedronGeometry(1,detail),material(color),pos,scale);parent.add(m);return m}
  function cylinder(parent,pos,r1,r2,h,color,segments=7,rot){const m=mesh(new THREE.CylinderGeometry(r1,r2,h,segments),material(color),pos,null,rot);parent.add(m);return m}
  function cone(parent,pos,r,h,color,segments=7,rot){const m=mesh(new THREE.ConeGeometry(r,h,segments),material(color),pos,null,rot);parent.add(m);return m}
  function addTree(parent,x,z,scale=1,leaf=0x476b45){const g=new THREE.Group();g.position.set(x,0,z);parent.add(g);cylinder(g,[0,.8*scale,0],.16*scale,.24*scale,1.6*scale,0x5c4630,6);cone(g,[0,2.15*scale,0],1.05*scale,2.4*scale,leaf,7);cone(g,[0,2.9*scale,0],.77*scale,1.9*scale,leaf,7);return g}
  function addRock(parent,x,z,size=1,color=0x66705f){const r=sphere(parent,[x,size*.45,z],[size,size*.65,size*.8],color,0);r.rotation.set(Math.random()*.3,Math.random()*Math.PI,Math.random()*.25);return r}
  function addCrystal(parent,x,z,height,color=0x8bc5d8){const g=new THREE.Group();g.position.set(x,0,z);parent.add(g);const c=mesh(new THREE.OctahedronGeometry(.55,0),material(color,.35,.25),[0,height/2,0],[.7,height,.7]);g.add(c);g.userData.float=true;g.userData.baseY=0;g.userData.phase=Math.random()*6.28;return g}
  function house(parent,x,z,w,d,h,wall,roof,label){
    const g=new THREE.Group();g.position.set(x,0,z);parent.add(g);
    const wood=0x49382b,stone=0x625e53,trim=0xb69a68,glass=0x8dc8d2,doorColor=0x35271f;
    // Raised stone footing and plaster/timber walls.
    box(g,[0,.22,0],[w+.55,.44,d+.55],stone);
    box(g,[0,h/2+.35,0],[w,h,d],wall);
    box(g,[0,.52,d/2+.035],[w+.08,.16,.14],wood);
    box(g,[0,h+.25,d/2+.035],[w+.08,.18,.14],wood);
    for(const sx of [-1,1])for(const sz of [-1,1])box(g,[sx*(w/2-.16),h/2+.35,sz*(d/2-.035)],[.22,h,.22],wood);
    // A proper gable roof: two pitched planes and matching front/back gables.
    const rise=Math.max(1.15,Math.min(2.3,w*.19)),roofLen=Math.sqrt((w*.5)*(w*.5)+rise*rise)*1.12,angle=Math.atan2(rise,w*.5);
    box(g,[-w*.245,h+.35+rise*.48,0],[roofLen,.24,d+1.0],roof,[0,0,angle]);
    box(g,[w*.245,h+.35+rise*.48,0],[roofLen,.24,d+1.0],roof,[0,0,-angle]);
    const gableShape=new THREE.Shape();gableShape.moveTo(-w*.5,0);gableShape.lineTo(w*.5,0);gableShape.lineTo(0,rise);gableShape.closePath();
    const gableGeo=new THREE.ShapeGeometry(gableShape);
    const frontGable=mesh(gableGeo,material(wall),[0,h+.35,d/2+.025]);g.add(frontGable);
    const backGable=mesh(gableGeo,material(wall),[0,h+.35,-d/2-.025],[1,1,1],[0,Math.PI,0]);g.add(backGable);
    cylinder(g,[0,h+.35+rise,0],.12,.12,d+1.1,wood,7,[Math.PI/2,0,0]);
    // Roof edge fascia and two restrained rows of raised tile seams.
    for(const sz of [-1,1]){
      box(g,[0,h+.27,sz*(d/2+.51)],[w+.15,.16,.16],wood);
      for(const row of [0,1])box(g,[0,h+.55+row*.42,sz*(d*.22)],[w*.74,.055,.09],trim,[0,0,sz===1?0:0]);
    }
    // Framed entrance with inset door, lintel and brass handle.
    box(g,[0,1.12,d/2+.09],[w*.24,1.82,.12],doorColor);
    for(const sx of [-1,1])box(g,[sx*w*.145,1.12,d/2+.17],[.13,1.98,.18],trim);
    box(g,[0,2.12,d/2+.17],[w*.34,.14,.18],trim);
    sphere(g,[w*.065,1.12,d/2+.19],[.055,.055,.035],0xd9b66d,1);
    // Two inset, luminous windows with timber crossbars.
    for(const sx of [-1,1]){
      const wx=sx*w*.29,wz=d/2+.085,wy=Math.min(h*.61+ .35,h-.45);
      box(g,[wx,wy,wz],[.78,.88,.12],wood);
      box(g,[wx,wy,wz+.075],[.58,.68,.035],glass);
      box(g,[wx,wy,wz+.105],[.055,.74,.035],trim);
      box(g,[wx,wy,wz+.105],[.62,.055,.035],trim);
      box(g,[wx,wy-.42,wz+.11],[.86,.08,.12],wood);
    }
    // A small chimney and a readable shop plaque.
    box(g,[w*.29,h+rise*.72,-d*.18],[.48,1.65,.5],stone);
    box(g,[w*.29,h+rise*.72+.84,-d*.18],[.62,.16,.64],wood);
    if(label){
      box(g,[0,h*.78+.35,d/2+.16],[w*.62,.38,.09],0x9b8058);
      box(g,[0,h*.78+.35,d/2+.215],[w*.54,.045,.025],trim);
    }
    g.userData.buildingStyle='timber-gabled';
    return g;
  }
  function createZone(id){
    const cfg=WORLD_PLACES[id]||WORLD_PLACES.hub;
    zoneId=id;state.zone=id;state.visitedPlaces=state.visitedPlaces||[];if(!state.visitedPlaces.includes(id))state.visitedPlaces.push(id);
    if(!rendererReady||!worldRoot||!scene){$('zone-name').textContent=cfg.name.toUpperCase();return;}
    while(worldRoot.children.length){const child=worldRoot.children[0];worldRoot.remove(child);disposeTree(child);}
    enemies.forEach(e=>{if(e.group){scene.remove(e.group);disposeTree(e.group)}});enemies=[];
    projectiles.forEach(p=>{scene.remove(p.mesh);scene.remove(p.glow);disposeTree(p.mesh);disposeTree(p.glow)});projectiles=[];
    effects.forEach(e=>{if(e.mesh){scene.remove(e.mesh);disposeTree(e.mesh)}});effects=[];npcs=[];
    scene.background.setHex(cfg.sky);scene.fog.color.setHex(cfg.fog);scene.fog.density=id==='archive'?.021:.0085;
    const size=cfg.size||240, half=size/2;
    const floor=mesh(new THREE.PlaneGeometry(size,size,1,1),material(cfg.ground),[0,-.16,0],null,[-Math.PI/2,0,0]);worldRoot.add(floor);
    // Every zone is a deliberately populated 240–260 unit region, with paths, landmarks and distinct silhouettes.
    const pathMat=0x8c8068;
    box(worldRoot,[0,-.055,0],[9,.12,size*.88],pathMat);box(worldRoot,[0,-.05,0],[size*.82,.12,8],pathMat);
    for(let side of [-1,1]){box(worldRoot,[side*size*.22,-.07,0],[5,.1,size*.58],pathMat);box(worldRoot,[0,-.07,side*size*.22],[size*.58,.1,5],pathMat)}
    cylinder(worldRoot,[0,.025,0],6.5,6.5,.22,id==='archive'?0x343f4d:0x74694e,16);
    // Region-specific landmark clusters.
    if(cfg.kind==='city'){
      cylinder(worldRoot,[0,.18,0],2.2,2.2,.45,id==='deepforge'?0x6b6a69:0x4d6f5a,12);
      sphere(worldRoot,[0,1.0,0],[.8,.85,.8],FORM_COLORS[cfg.form],1);
      for(let i=0;i<4;i++){let a=i*Math.PI/2;let x=Math.cos(a)*24,z=Math.sin(a)*24;house(worldRoot,x,z,10,9,6,cfg.ground||0x8b8068,0x65513e,['HALL','MARKET','GUILD','INN'][i]);
        cylinder(worldRoot,[x+7,2,z],.18,.22,4,0x665943,7);sphere(worldRoot,[x+7,4.1,z],[.42,.55,.42],FORM_COLORS[cfg.form],1);}
      for(let i=0;i<8;i++){let a=i/8*Math.PI*2,x=Math.cos(a)*46,z=Math.sin(a)*46;house(worldRoot,x,z,8,7,4.2,0x877b65,0x5d4d3c,'');}
      // Towers / walls create a memorable skyline and visible city edge.
      for(let i=0;i<16;i++){let a=i/16*Math.PI*2,x=Math.cos(a)*83,z=Math.sin(a)*83;cylinder(worldRoot,[x,3,z],2.2,2.8,6,0x77756c,7);cone(worldRoot,[x,7,z],3,3,FORM_COLORS[cfg.form],6);}
      for(let i=0;i<36;i++){let a=i/36*Math.PI*2,x=Math.cos(a)*106,z=Math.sin(a)*106;box(worldRoot,[x,2.4,z],[9,4.8,2.5],0x595a51,[0,-a,0]);}
      for(let i=0;i<40;i++){let x=(Math.random()-.5)*190,z=(Math.random()-.5)*190;if(Math.abs(x)<58&&Math.abs(z)<58)continue;addTree(worldRoot,x,z,.65+Math.random()*.7,id==='mirehaven'?0x466b4d:0x53694a)}
      for(let i=0;i<18;i++){let x=(Math.random()-.5)*120,z=(Math.random()-.5)*120;addRock(worldRoot,x,z,.4+Math.random()*.8,0x666b61)}
      for(let i=0;i<12;i++){let x=(Math.random()-.5)*100,z=(Math.random()-.5)*100;box(worldRoot,[x,.55,z],[2.5,1.1,1.8],0x6b4e36,[0,Math.random()*Math.PI,0]);}
      if(id==='emberwatch'){house(worldRoot,0,-42,24,22,13,0x916448,0x493128,'FURNACE HALL');cylinder(worldRoot,[0,2,0],8,11,4,0x80533d,12);cone(worldRoot,[0,8,0],8,12,0xd27843,10);}
      if(id==='mirehaven'){for(let i=0;i<8;i++){let x=-56+i*16,z=28+(i%2)*13;box(worldRoot,[x,1.8,z],[9,3.6,8],0x7a7251);box(worldRoot,[x,3.9,z],[10,.45,9],0x564d39);cylinder(worldRoot,[x,1,z],.16,.16,3,0x6f5c41,5)}for(let i=0;i<5;i++){const pond=mesh(new THREE.CircleGeometry(9,16),material(0x284d49,.3),[-45+i*22,-.025,-62],null,[-Math.PI/2,0,0]);worldRoot.add(pond)}}
      if(id==='skyreach'){for(let i=0;i<5;i++){let x=-34+i*17;box(worldRoot,[x,4,-20],[3,.6,60],0x7c6e58);for(let z=-45;z<=6;z+=12)cylinder(worldRoot,[x,1.5,z],.18,.2,3,0x766a58,5);}for(let i=0;i<7;i++){const x=-60+i*20;const c=mesh(new THREE.ConeGeometry(6,22,5),material(0x657982),[x,4,65]);worldRoot.add(c)}}
      if(id==='deepforge'){house(worldRoot,0,-42,24,22,13,0x77716a,0x414347,'THE RUNEFORGE');for(let i=0;i<8;i++){let x=-60+i*17;cylinder(worldRoot,[x,8,55],2.5,3.1,16,0x747b80,8);box(worldRoot,[x,16,55],[6,1,6],0x777d7b)}}
    }else if(id==='ashen'||id==='emberwatch'){
      for(let i=0;i<42;i++){let x=(Math.random()-.5)*215,z=(Math.random()-.5)*215;addRock(worldRoot,x,z,.55+Math.random()*2.4,0x6e5545)}
      for(let i=0;i<18;i++){let x=-78+i*9,z=-48+(i%2)*96;cylinder(worldRoot,[x,3,z],.65,.9,6,0x8a6c54,6);cylinder(worldRoot,[x,6.15,z],1.15,1.15,.45,0x9a7959,6);}
      for(let i=0;i<26;i++)addTree(worldRoot,(Math.random()-.5)*205,(Math.random()-.5)*205,.45+Math.random()*.7,0x5c543c);
      for(let i=0;i<10;i++)addCrystal(worldRoot,(Math.random()-.5)*185,(Math.random()-.5)*185,1.5+Math.random()*3,0xd88d57);
      if(id==='emberwatch'){house(worldRoot,-22,-20,18,16,9,0x8b6a50,0x4b3830,'FURNACE HALL');cylinder(worldRoot,[0,2,0],8,11,4,0x80533d,12);cone(worldRoot,[0,8,0],8,12,0xd27843,10);}
    }else if(id==='mire'||id==='mirehaven'){
      for(let i=0;i<9;i++){let x=(i-4)*25,z=((i%3)-1)*24;const pond=mesh(new THREE.CircleGeometry(9+(i%3)*2,18),material(0x284d49,.3),[x,-.025,z],null,[-Math.PI/2,0,0]);worldRoot.add(pond)}
      for(let i=0;i<58;i++){let x=(Math.random()-.5)*215,z=(Math.random()-.5)*215;if(Math.abs(x)<12&&Math.abs(z)<12)continue;addTree(worldRoot,x,z,.7+Math.random()*.7,0x385c43)}
      for(let i=0;i<34;i++){let x=(Math.random()-.5)*210,z=(Math.random()-.5)*210;addRock(worldRoot,x,z,.35+Math.random()*.9,0x526b4e);if(i%2===0)addCrystal(worldRoot,x+1,z+1,1+Math.random()*1.6,0x92c16e)}
      if(id==='mirehaven'){for(let i=0;i<8;i++){let x=-56+i*16,z=20+(i%2)*14;box(worldRoot,[x,1.8,z],[9,3.6,8],0x7a7251);box(worldRoot,[x,3.9,z],[10,.45,9],0x564d39);cylinder(worldRoot,[x,1,z],.16,.16,3,0x6f5c41,5)}}
    }else if(id==='wind'||id==='skyreach'){
      for(let i=0;i<46;i++){let x=(Math.random()-.5)*220,z=(Math.random()-.5)*220;addRock(worldRoot,x,z,.8+Math.random()*3,0x687b80)}
      for(let i=0;i<13;i++){let x=-95+i*16,z=-92+(i%2)*180;const cliff=mesh(new THREE.ConeGeometry(5+Math.random()*4,13+Math.random()*18,5),material(0x596c75),[x,5,z]);cliff.rotation.z=(Math.random()-.5)*.25;worldRoot.add(cliff)}
      for(let i=0;i<22;i++)addCrystal(worldRoot,(Math.random()-.5)*205,(Math.random()-.5)*205,2+Math.random()*5,0x93c4d2);
      if(id==='skyreach'){for(let i=0;i<5;i++){let x=-34+i*17;box(worldRoot,[x,4,-20],[3,.6,60],0x7c6e58);for(let z=-45;z<=6;z+=12)cylinder(worldRoot,[x,1.5,z],.18,.2,3,0x766a58,5);}}
    }else if(id==='deepforge'){
      for(let i=0;i<28;i++){let x=(Math.random()-.5)*205,z=(Math.random()-.5)*205;addRock(worldRoot,x,z,1+Math.random()*3,0x64666b)}
      for(let i=0;i<12;i++){let x=-90+i*16,z=(i%2)*42-21;cylinder(worldRoot,[x,7,z],2,3,14,0x747b80,8);box(worldRoot,[x,14,z],[7,1.2,7],0x777d7b);}
      for(let i=0;i<22;i++)addCrystal(worldRoot,(Math.random()-.5)*190,(Math.random()-.5)*190,1.4+Math.random()*4,0xa3a6ae);
      house(worldRoot,0,-26,22,20,12,0x77716a,0x414347,'THE RUNEFORGE');
    }else if(id==='archive'){
      for(let i=0;i<24;i++){let x=-78+i*6.8,z=-56+(i%2)*112;cylinder(worldRoot,[x,5,z],.85,1.25,10,0x6e7784,7);sphere(worldRoot,[x,10.4,z],[1.4,.3,1.4],0xa0a8b8,1)}
      for(let i=0;i<13;i++){let x=(Math.random()-.5)*145,z=(Math.random()-.5)*145;const ob=box(worldRoot,[x,2+Math.random()*3,z],[2.5,5+Math.random()*4,2.5],0x4d5969,[Math.random()*.2,Math.random()*Math.PI,Math.random()*.2]);ob.userData.float=true;}
      for(let i=0;i<3;i++){let x=(i-1)*20;makeNpc(`Memory Plinth ${i+1}`,x,-28,'plinth',0x9daed2,{title:`Archive Memory ${i+1}`,quote:['A voice says: “The first current was not fire, but motion.”','A voice says: “A spell is a contract between form, intent and restraint.”','A voice says: “The Warden protects the last page, not the first.”'][i],lore:'Read the inscription to reconstruct the Archive’s memory.'});}
    }
    // Town or zone NPCs are individual characters with their own dialogue, role and interaction hooks.
    const roster=NPC_ROSTERS[id]||[];
    const spots=[[-10,-8],[13,-8],[-14,17],[13,17],[0,24],[24,5],[-26,4],[0,-26]];
    roster.forEach((r,i)=>makeNpc(r[0],spots[i%spots.length][0],spots[i%spots.length][1],r[1],r[2],{title:r[3],quote:r[4],lore:r[5],quests:r[6]||[],moveset:r[7]||(r[1]==='duelist'?'riposte':r[1]==='trainer'?'storm-dive':null)}));
    if(id==='mirehaven')makeNpc('Whisperglass Shrine',24,-32,'secret',0x8ed4c8,{title:'Hidden Relic',quote:'A thin ringing vibrates through the glass. The sound seems to come from beneath the roots.',lore:'A secret mission is hidden here.',quests:['secret-glass']});
    if(id==='skyreach')makeNpc('Silent Bell',-31,35,'secret',0xb8c8d0,{title:'Unheard Bell',quote:'The bell moves, but the valley receives no sound.',lore:'A secret mission is hidden here.',quests:['secret-bell']});
    if(id==='deepforge')makeNpc('Seventh Groove',34,-31,'secret',0xc4b38b,{title:'Seventh Seal',quote:'There is a groove where no groove should be. Its edge is still warm.',lore:'A secret mission is hidden here.',quests:['secret-seventh']});
    if(id==='archive')makeNpc('Archivist Echo',0,-42,'archivist',0x939caa,{title:'Bound Memory',quote:'You are not the first to seek the fragment. You may be the first to leave with your name intact.',lore:'Read the memory plinths; the Warden watches the final threshold.',quests:['main-archive']});
    for(let i=0;i<9;i++){const a=i/9*Math.PI*2,x=Math.cos(a)*(half-18),z=Math.sin(a)*(half-18);cylinder(worldRoot,[x,1.8,z],.13,.18,3.6,0x6b5a43,6);sphere(worldRoot,[x,3.75,z],[.3,.45,.3],FORM_COLORS[cfg.form],1)}
    $('zone-name').textContent=cfg.name.toUpperCase();$('zone-subtitle').textContent=cfg.subtitle;$('world-loc').textContent=cfg.name.toUpperCase();$('zone-short').textContent=id.toUpperCase();
    if(playerGroup)playerGroup.position.set(player.x,0,player.z);
    eventSpawnedFor='';spawnEnemies();if(state.activeEvent&&state.activeEvent.place===id)spawnTimedEventEnemy();
    updateCamera(0);updateUI(false);
  }
  function makeNpc(name,x,z,kind,color,meta={}){
    const g=new THREE.Group();g.position.set(x,0,z);worldRoot.add(g);
    if(kind==='secret'||kind==='plinth'){
      cylinder(g,[0,.42,0],.72,.86,.82,0x59615c,8);cylinder(g,[0,.88,0],.42,.55,.18,0x9d9272,8);const relic=sphere(g,[0,1.55,0],[.38,.54,.38],color,1);relic.material=material(color,.25,.35);relic.userData.float=true;relic.userData.baseY=1.55;for(let i=0;i<3;i++){const a=i*Math.PI*2/3;const shard=mesh(new THREE.OctahedronGeometry(.18,0),material(0xc9e6d8,.25,.25),[Math.cos(a)*.78,1.4,Math.sin(a)*.78]);g.add(shard);shard.userData.float=true;shard.userData.baseY=1.4;}
      const marker=sphere(g,[0,2.35,0],[.13,.13,.13],kind==='plinth'?0x9daed2:0x8bd8d0,1);npcs.push({name,x,z,kind,group:g,title:meta.title||(kind==='plinth'?'Memory Plinth':'Hidden Relic'),quote:meta.quote||'A secret hums beneath the stone.',lore:meta.lore||'',quests:meta.quests||[],moveset:null,leftArm:null,rightArm:null,marker,phase:Math.random()*Math.PI*2});return;
    }
    const robe=cylinder(g,[0,.83,0],.34,.46,1.35,color,7);robe.rotation.z=0;
    const head=sphere(g,[0,1.78,0],[.3,.36,.29],0xd0aa8b,1);sphere(g,[0,2.07,-.035],[.34,.18,.32],0x3e332b,1);
    const leftArm=box(g,[-.42,1.08,0],[.16,.82,.18],color),rightArm=box(g,[.42,1.08,0],[.16,.82,.18],color);
    const role=meta.title||kind;let prop=null;
    if(kind==='keeper'||kind==='archivist'||kind==='alchemist'){prop=sphere(g,[.62,1.62,.05],[.16,.2,.16],kind==='alchemist'?0x92c978:0xb9a3f0,1);prop.userData.float=true;prop.userData.baseY=1.62;}
    if(kind==='smith'){prop=box(g,[.68,1.36,.05],[.14,.86,.14],0x80766b);box(g,[.68,1.86,.05],[.32,.22,.22],0x938c83);}
    if(kind==='duelist'||kind==='trainer'){prop=mesh(new THREE.ConeGeometry(.075,1.12,5),material(kind==='duelist'?0xc4a67b:0x8db7c7,.4,.35),[.66,1.25,.05],[1,1,1],[0,0,-.22]);g.add(prop);}
    if(kind==='healer'){const halo=mesh(new THREE.TorusGeometry(.42,.04,5,18),new THREE.MeshBasicMaterial({color:0x9de2be}),[0,2.42,0]);g.add(halo);}
    if(kind==='scout'||kind==='courier'){box(g,[0,1.22,-.27],[.5,.58,.2],0x655c42);}
    const marker=sphere(g,[0,2.65,0],[.12,.12,.12],FORM_COLORS[WORLD_PLACES[zoneId]?.form||'Thermal'],1);marker.userData.baseY=2.65;
    npcs.push({name,x,z,kind,group:g,title:role,quote:meta.quote||'The road is long. Keep your eyes open.',lore:meta.lore||'',quests:meta.quests||[],moveset:meta.moveset||null,leftArm,rightArm,marker,phase:Math.random()*Math.PI*2});
  }
  function makePlayer(){
    if(!rendererReady||!scene)return;
    if(playerGroup){scene.remove(playerGroup);disposeTree(playerGroup)}
    playerGroup=buildCharacter(getAppearanceFromState());if(!playerGroup)return;scene.add(playerGroup);
    playerGroup.position.set(player.x,0,player.z);addPlayerAura();
  }
  function getAppearanceFromState(){return {race:state.race,subrace:state.subrace,gender:state.gender,height:state.height,face:state.face,hair:state.hair,scar:state.scar,skin:state.skin,hairColor:state.hairColor,class:state.class,affinity:state.affinity}}
  function buildCharacter(a){
    if(!THREE)return null;
    const root=new THREE.Group();
    const sk=material(new THREE.Color(a.skin||SKIN)),hair=material(new THREE.Color(a.hairColor||HAIR_DEFAULT));
    const clothColor={Warrior:0x536d5d,Mage:0x455c7b,Ranger:0x586d4b,Rogue:0x443d50,Cleric:0x8b7650,Guardian:0x59656b,Warlock:0x563d59,Spellblade:0x536080,Artificer:0x806646,Aurist:0x4b726e}[a.class||state?.class]||0x425d73;
    const accent=FORM_COLORS[a.affinity||state?.affinity]||FORM_COLORS.Thermal;
    const cloth=material(clothColor),trim=material(0xc5a66e,.65,.15),dark=material(0x282722);
    const race=a.race||'Human',style=(HAIRSTYLE_CATALOG.find(x=>x.name===a.hair)||{shape:'curls'}).shape;
    const height=Number(a.height)||1,frame=a.gender==='Feminine'?.88:a.gender==='Androgynous'?.94:1;
    const raceScale={Human:1,Elf:1.01,Dwarf:.86,Demon:1.02,Dragon:1.04}[race]||1;
    const faceScales={
      Human:{Oval:[.46,.55,.43],Angular:[.47,.56,.40],Round:[.5,.49,.46],Long:[.43,.61,.42],Heart:[.46,.54,.44]},
      Elf:{Sylvan:[.43,.57,.40],'High cheekbones':[.45,.55,.39],Narrow:[.41,.56,.38],Oval:[.44,.55,.41],Aquiline:[.45,.56,.43]},
      Dwarf:{Broad:[.52,.51,.48],Square:[.52,.54,.48],Round:[.52,.5,.48],'Heavy brow':[.5,.53,.48],Rugged:[.51,.55,.46]},
      Demon:{Angular:[.47,.57,.4],'Crown brow':[.47,.57,.42],Narrow:[.42,.57,.39],Ashen:[.45,.55,.43],Broad:[.51,.54,.45]},
      Dragon:{Draconic:[.46,.53,.51],Wedge:[.44,.5,.55], 'Broad muzzle':[.52,.52,.55],Horned:[.47,.56,.5],Ancient:[.49,.58,.53]}
    };
    // Body frame and outfit.
    const torso=mesh(new THREE.CapsuleGeometry(.55,.78,4,7),cloth,[0,1.55,0],[frame,1,race==='Dwarf'?1.12:1]);root.add(torso);
    const animatedLegs=[],animatedArms=[];
    const cape=mesh(new THREE.ConeGeometry(.73,1.48,6),material(race==='Demon'?0x35242d:race==='Dragon'?0x29393c:0x34483e),[0,1.4,-.32],[1,1,.5],[Math.PI,0,0]);root.add(cape);
    box(root,[0,1.19,.02],[.92,.12,.66],0x715c3c);
    const legLength=race==='Dwarf'?.69:.78;
    for(const x of [-.23,.23]){const leg=cylinder(root,[x,.55,0],.19,.24,legLength,0x343d3a,7);animatedLegs.push(leg);sphere(root,[x,.16,.12],[.25,.15,.38],0x41382d,1)}
    for(const x of [-.68,.68]){const arm=cylinder(root,[x,1.7,0],.17,.21,.82,0x3d4c4b,7,[0,0,x<0?-.17:.17]);animatedArms.push(arm);sphere(root,[x,1.23,.02],[.19,.2,.18],sk.color,1)}
    // Layered adventurer clothing: fitted chest panel, shoulder guards, bracers,
    // belt hardware, boot cuffs and class-coloured cloth accents.
    const armor=material(race==='Demon'?0x49313a:race==='Dragon'?0x465b58:0x69746e,.48,.38);
    const leather=material(0x382c25,.9,.04);
    const chest=mesh(new THREE.SphereGeometry(1,12,9),armor,[0,1.72,.43],[.43,.43,.15]);root.add(chest);
    box(root,[0,1.38,.43],[.68,.11,.12],trim.color);
    box(root,[0,1.13,.39],[.76,.14,.12],leather.color);
    box(root,[0,1.13,.47],[.14,.15,.055],accent);
    for(const x of [-.73,.73]){
      const pauldron=mesh(new THREE.SphereGeometry(1,10,7),armor,[x,2.03,0],[.29,.2,.31]);root.add(pauldron);
      const cuff=cylinder(root,[x*1.02,1.43,.02],.19,.19,.25,trim.color,8);
      cuff.rotation.z=x<0?-.17:.17;
      box(root,[x*1.03,.42,.08],[.36,.18,.43],leather.color);
      box(root,[x*1.03,.55,.09],[.35,.08,.42],armor.color);
    }
    // A short mantle gives the silhouette depth without hiding the selected class colours.
    const mantle=mesh(new THREE.ConeGeometry(.58,.66,6),cloth,[0,1.92,-.31],[1,.8,.62],[Math.PI,0,0]);root.add(mantle);
    for(const x of [-.28,.28]){
      sphere(root,[x,1.88,.52],[.055,.055,.035],trim.color,1);
      box(root,[x,.94,.22],[.12,.08,.08],trim.color);
    }
    // Head and face silhouette.
    const faceSize=faceScales[race]?.[a.face]||[.46,.55,.43];
    const head=mesh(new THREE.IcosahedronGeometry(1,2),sk,[0,2.42,0],faceSize);root.add(head);
    sphere(root,[-.18,2.49,.36],[.045,.055,.035],0x241e19,1);sphere(root,[.18,2.49,.36],[.045,.055,.035],0x241e19,1);
    if(race==='Dragon'){
      // A blunt muzzle and jaw plates make dragon lineages visually distinct.
      sphere(root,[0,2.28,.48],[.23,.16,.27],sk.color,1);
      for(const x of [-.1,.1])sphere(root,[x,2.25,.69],[.035,.025,.035],0x161717,1);
      for(const x of [-.47,.47])sphere(root,[x,2.39,0],[.13,.13,.12],sk.color,1);
    }else{
      sphere(root,[0,2.35,.43],[.08,.12,.085],sk.color,1);
      if(race==='Dwarf')sphere(root,[0,2.18,.42],[.17,.15,.13],sk.color,1);
      if(race==='Elf'){
        for(const side of [-1,1]){const ear=mesh(new THREE.ConeGeometry(.15,.62,4),sk,[side*.56,2.44,-.015],[.8,1.3,.55],[0,0,side<0?Math.PI/2:-Math.PI/2]);root.add(ear)}
      }else{
        for(const side of [-1,1])sphere(root,[side*.47,2.4,0],[.11,.17,.09],sk.color,1);
      }
    }
    // Hair styles have recognisably different silhouettes rather than reusing one cap.
    const hairGroup=new THREE.Group();root.add(hairGroup);
    const cap=()=>sphere(hairGroup,[0,2.79,-.055],[.53,.29,.52],hair.color,1);
    const lock=(x,y,z,r=.07,len=.72,tilt=0)=>{const m=cylinder(hairGroup,[x,y,z],r*.72,r,len,hair.color,6,[0,0,tilt]);sphere(hairGroup,[x,y-len*.48,z],[r*.9,r*1.15,r*.9],hair.color,0);return m};
    if(style!=='bald'){
      cap();
      if(style==='curls'||style==='crop'||style==='fade'||style==='fringe'){
        const count=style==='curls'?19:style==='fringe'?12:9;
        for(let i=0;i<count;i++){const angle=i/count*Math.PI*2,x=Math.cos(angle)*(.28+Math.random()*.13),z=-.04+Math.sin(angle)*(.27+Math.random()*.08);sphere(hairGroup,[x,2.94+Math.random()*.09,z],[.105,.11,.105],hair.color,0)}
        if(style==='fringe')for(let i=-2;i<=2;i++)sphere(hairGroup,[i*.09,2.79,.43],[.12,.13,.11],hair.color,0);
      }
      if(style==='waves'||style==='sweep'||style==='undercut'||style==='waveslong'){
        for(let i=0;i<4;i++){const x=-.3+i*.2;sphere(hairGroup,[x,2.94+Math.sin(i)*.045,.27],[.2,.1,.22],hair.color,1)}
        if(style==='sweep')for(let i=0;i<4;i++)lock(-.34+i*.06,2.65,.35,.045,.32,i*.08);
      }
      if(style==='braids'||style==='locs'||style==='bunbraid'||style==='crown'){
        const n=style==='crown'?9:style==='bunbraid'?7:8;
        for(let i=0;i<n;i++){const x=-.42+i*(.84/(n-1));lock(x,2.46,-.04,.045,style==='locs'?.9:style==='crown'?.45:.68,(i-(n-1)/2)*.04)}
      }
      if(style==='long'||style==='waveslong'||style==='halfup'){
        for(const side of [-1,1]){lock(side*.42,2.18,-.24,.09,1.12,side*.08);lock(side*.28,2.42,-.31,.07,.72,side*.05)}
      }
      if(style==='topknot'||style==='halfup'||style==='bunbraid')sphere(hairGroup,[0,3.15,-.13],[.21,.25,.22],hair.color,1);
      if(style==='mohawk'||style==='spikes'||style==='flame'||style==='ridge'){
        const n=style==='mohawk'||style==='ridge'?7:10;
        for(let i=0;i<n;i++){const x=style==='ridge'?0:(i-(n-1)/2)*.12;const z=style==='ridge'?-.38:-.1;cone(hairGroup,[x,3.02+(i%2)*.08,z],.105,.52+(i%3)*.12,hair.color,5,[0,0,(i-(n-1)/2)*.08])}
      }
      if(style==='crown')for(let i=0;i<7;i++){const a=i/7*Math.PI*2;cone(hairGroup,[Math.cos(a)*.38,3.02,Math.sin(a)*.32],.07,.25,hair.color,5,[0,0,Math.cos(a)*.24])}
    }
    // Horns, tails, scales and signature markings.
    if(race==='Demon'||race==='Dragon'){
      const horn=material(race==='Demon'?0x5a3738:0x8e8a7c,.75,.12);
      for(const x of [-.34,.34]){const h=mesh(new THREE.ConeGeometry(race==='Dragon'?.13:.15,.65,5),horn,[x,3.03,-.03],[1,1,1],[0,0,x<0?.28:-.28]);root.add(h)}
      if(race==='Demon'){
        const tail=mesh(new THREE.CylinderGeometry(.035,.09,1.45,6),material(0x713d3b),[0,.66,-.72],[1,1,1],[Math.PI/2.7,.2,0]);root.add(tail);
        cone(root,[0,.05,-1.42],.12,.34,0x8e594a,5,[Math.PI/2,0,0]);
      }
      if(race==='Dragon'){
        for(let i=0;i<5;i++)cone(root,[0,2.25-i*.27,-.48],.13,.34,0x667c69,5,[Math.PI/2,0,0]);
        const tail=mesh(new THREE.CylinderGeometry(.03,.22,1.35,7),material(0x536c61),[0,.58,-.78],[1,1,1],[Math.PI/2.4,0,0]);root.add(tail);
        cone(root,[0,.12,-1.35],.12,.38,0x748b71,5,[Math.PI/2,0,0]);
      }
    }
    if(race==='Dwarf'){
      const beard=material(a.hairColor||HAIR_DEFAULT);cone(root,[0,2.06,.39],.22,.48,beard.color,6,[Math.PI,0,0]);
      for(const side of [-1,1]){const braid=mesh(new THREE.CylinderGeometry(.025,.045,.34,5),beard,[side*.13,2.11,.42],[1,1,1],[0,0,side*.15]);root.add(braid)}
    }
    root.userData.animatedLegs=animatedLegs;root.userData.animatedArms=animatedArms;root.userData.walkPhase=Math.random()*Math.PI*2;
    if(a.scar&&a.scar!=='None'){
      const scarMat=material(race==='Demon'?0xd08772:race==='Dragon'?0x5f4637:0x70453a);
      const positions=a.scar==='Twin scars'?[-.16,.12]:a.scar==='Infernal brand'?[0]:[.19];
      positions.forEach((x,i)=>{const y=a.scar==='Forge burn'?2.34:2.5;const z=race==='Dragon'?.69:.43;const mark=mesh(new THREE.BoxGeometry(.035,.25,.025),scarMat,[x,y,z],[1,1,1],[0,0,(i%2?-.5:.4)]);root.add(mark)});
    }
    // Class trim and a visible affinity sigil.
    sphere(root,[0,1.8,.56],[.13,.13,.035],accent,1);
    box(root,[0,1.02,.32],[.3,.05,.035],trim.color);
    root.scale.set(raceScale*frame, height*raceScale, raceScale);
    root.userData.race=race;root.userData.affinity=a.affinity||state?.affinity||'Thermal';
    return root;
  }
  function updateCharacterPreview(){
    if(!state)return;
    const app=getCreatorAppearance();
    Object.assign(state,{race:app.race,subrace:app.subrace,gender:app.gender,height:app.height,face:app.face,hair:app.hair,scar:app.scar,skin:app.skin,hairColor:app.hairColor,class:app.class,affinity:app.affinity});
    if(rendererReady&&scene&&playerGroup){const pos=playerGroup.position.clone();scene.remove(playerGroup);disposeTree(playerGroup);playerGroup=buildCharacter(app);playerGroup.position.copy(pos);scene.add(playerGroup);addPlayerAura()}
    $('preview-race').textContent=(app.subrace||app.race).toUpperCase();
    $('preview-class').textContent=`${app.class.toUpperCase()} · ${$('rank-preview').textContent.toUpperCase()} PATH`;
    const shell=document.querySelector('.creator-shell');if(shell){shell.dataset.race=app.race;shell.dataset.affinity=app.affinity}
    updateRaceNote();updateAffinityPanel();updateClassNote();
  }
  function addPlayerAura(){if(!playerGroup||!THREE)return;const auraColor=({Vigor:0x84d8b0,Edge:0xe2ba6f,Burst:0xc19cf1})[state.auraStyle]||FORM_COLORS[state.affinity]||0xb9a3f0;playerAura=mesh(new THREE.TorusGeometry(1.15,.055,7,30),new THREE.MeshBasicMaterial({color:auraColor,transparent:true,opacity:.7}),[0,.1,0],null,[-Math.PI/2,0,0]);playerGroup.add(playerAura);playerAura.visible=!!player.aura}
  function getCreatorAppearance(){
    const race=$('race-select').value;
    return {race,subrace:$('subrace-select').value,gender:$('gender-select').value,height:Number($('height-select').value),face:$('face-select').value,hair:$('hair-select').value,scar:$('scar-select').value,skin:normaliseSkin(state.skin||SKIN,race),hairColor:$('hair-colour').value,class:$('class-select').value,affinity:$('affinity-select').value};
  }
  function populateRaceOptions(){
    $('race-select').innerHTML=Object.keys(RACES).map(r=>`<option value="${r}">${r}</option>`).join('');
    $('race-select').value=RACES[state.race]?state.race:'Human';populateSubraceOptions(true);
  }
  function populateSubraceOptions(initial=false){
    const race=$('race-select').value,opts=RACES[race].subraces,previous=state.subrace;
    $('subrace-select').innerHTML=opts.map(x=>`<option value="${x.name}">${x.name}</option>`).join('');
    $('subrace-select').value=opts.some(x=>x.name===previous)?previous:opts[0].name;
    if(!initial)state.subrace=$('subrace-select').value;
    populateAppearanceControls(race);
    updateRaceNote();updateCreatorStats();updateClassNote();
  }
  function populateAppearanceControls(race){
    const meta=RACE_APPEARANCE[race],height=$('height-select');
    height.min=meta.height[0];height.max=meta.height[1];height.step=.01;
    const clamped=Math.min(meta.height[1],Math.max(meta.height[0],Number(state.height)||1));height.value=String(clamped);
    $('height-value').textContent=heightLabel(clamped);
    $('face-select').innerHTML=meta.faces.map(x=>`<option value="${x}">${x}</option>`).join('');
    $('face-select').value=meta.faces.includes(state.face)?state.face:meta.faces[0];
    $('scar-select').innerHTML=meta.scars.map(x=>`<option value="${x}">${x}</option>`).join('');
    $('scar-select').value=meta.scars.includes(state.scar)?state.scar:'None';
    const common=COMMON_HAIRSTYLES.map(x=>({name:x[0],shape:x[1]}));
    const exclusive=RACE_HAIRSTYLES[race].map(x=>({name:x[0],shape:x[1]}));
    const lineageGroups=Object.entries(RACE_HAIRSTYLES).map(([lineage,items])=>`<optgroup label="${lineage} styles · 6" ${lineage===race?'':'disabled'}>${items.map(([name])=>`<option value="${name}">${name}</option>`).join('')}</optgroup>`).join('');
    $('hair-select').innerHTML=`<optgroup label="Shared styles · 20">${common.map(x=>`<option value="${x.name}">${x.name}</option>`).join('')}</optgroup>${lineageGroups}`;
    const all=common.concat(exclusive);$('hair-select').value=all.some(x=>x.name===state.hair)?state.hair:'Short curls';
    $('hair-colour').innerHTML=meta.hair.map(([name,hex])=>`<option value="${hex}">${name}</option>`).join('');
    $('hair-colour').value=meta.hair.some(x=>x[1]===state.hairColor)?state.hairColor:meta.hair[0][1];
    state.hairColor=$('hair-colour').value;state.height=clamped;state.face=$('face-select').value;state.scar=$('scar-select').value;state.hair=$('hair-select').value;
    $('skin-palette-label').textContent=meta.paletteLabel;
    $('appearance-note').textContent=`${race} appearance: ${meta.faces.length} face forms, ${meta.scars.length} marks, ${HAIRSTYLE_CATALOG.length} total hairstyles · ${all.length} selectable for this lineage (20 shared + 6 lineage-exclusive), and ${meta.hair.length} hair colours.`;
    $('skin-rule').textContent=`Allowed hue bands: ${meta.hues.map(([a,b])=>`${a}°–${b}°`).join(' / ')} · saturation and lightness also clamped to this race.`;
    $('skin-swatches').innerHTML=meta.skin.map(hex=>`<button type="button" class="swatch" data-skin="${hex}" style="--swatch:${hex}" aria-label="Skin colour ${hex}" title="${hex}"></button>`).join('');
    setSkinColour(normaliseSkin(state.skin||meta.skin[Math.floor(meta.skin.length/2)],race),false);
  }
  function getClassSystemValue(system,profile){const idx={Weapon:0,Weapons:0,Pw:0,Aura:1,'Battle Aura':1,Pa:1,Runecrafting:2,Pr:2,Enchanting:3,Pe:3,Creation:4,Destruction:5,Support:6,Draconic:7};return profile[idx[system]??4]??0}
  function subclassAccess(race,subrace,className,slot){
    if(race==='Human')return {ok:true,score:1,required:slot<=3?.6:slot<=6?.8:slot<=9?.9:1,reason:'Humans can access every subclass.'};
    if(race==='Elf'&&subrace==='Holy Elf'&&className==='Warlock')return {ok:false,score:0,required:slot<=3?.6:slot<=6?.8:slot<=9?.9:1,reason:'Holy Elves cannot learn Warlock subclasses.'};
    const p=getSubraceData(race,subrace).proficiencies;
    const systems=CLASS_SYSTEMS[className]||['Creation','Support'];let a=systems[0],b=systems[1];
    if(race==='Dragon'&&['Guardian','Warlock','Aurist'].includes(className)){if(className==='Guardian')a='Draconic';else if(className==='Warlock')a='Draconic';else a='Draconic'}
    const score=(getClassSystemValue(a,p)+getClassSystemValue(b,p))/2,required=slot<=3?.6:slot<=6?.8:slot<=9?.9:1;
    return {ok:score+1e-8>=required,score,required,reason:score+1e-8>=required?'Meets lineage proficiency threshold.':`Needs ${required.toFixed(1)} class score; current score ${score.toFixed(2)}.`};
  }
  function updateRaceNote(){
    const race=$('race-select')?.value||state.race,sub=$('subrace-select')?.value||state.subrace,spec=getSubraceData(race,sub);
    $('race-note').textContent=`${race} · ${spec.desc}`;
    $('preview-health').textContent=`×${spec.hp.toFixed(2)} health`;
    $('preview-magic').textContent=`${spec.mana>=0?'+':''}${spec.mana.toFixed(2)} mana exponent`;
    $('preview-nodes').textContent=`${spec.nodes} nodes`;
    const statBenefits=[],statPenalties=[];
    if(spec.str>1)statBenefits.push(`Strength +${Math.round((spec.str-1)*100)}%`);else if(spec.str<1)statPenalties.push(`Strength −${Math.round((1-spec.str)*100)}%`);
    if(spec.hp>1)statBenefits.push(`Health +${Math.round((spec.hp-1)*100)}%`);else if(spec.hp<1)statPenalties.push(`Health −${Math.round((1-spec.hp)*100)}%`);
    if(spec.def>1)statBenefits.push(`Defence +${Math.round((spec.def-1)*100)}%`);else if(spec.def<1)statPenalties.push(`Defence −${Math.round((1-spec.def)*100)}%`);
    if(spec.mana>0)statBenefits.push(`Mana-pool exponent +${spec.mana.toFixed(2)}`);else if(spec.mana<0)statPenalties.push(`Mana-pool exponent −${Math.abs(spec.mana).toFixed(2)}`);
    const positives=[...RACE_APPEARANCE[race].notes,...(SUBRACE_NOTES[sub]||[]),...statBenefits];
    const negatives=[...RACE_APPEARANCE[race].weak,...(SUBRACE_DOWNSIDES[sub]||[]),...statPenalties];
    if(race==='Demon'&&spec.bloodline<=4){positives.push(`Bloodline factor s = ${spec.bloodPurity.toFixed(2)}`);positives.push(`Curse resistance +${Math.round(70*spec.bloodPurity)}%`);positives.push(`Natural healing +${spec.bloodPurity.toFixed(2)}% max health / second`);negatives.push('Demon King marks Classes 1–4; hunters may pursue this bloodline')}
    if(race==='Dragon')positives.push(`Breath Tier ${spec.breathTier} · purity ${(spec.purity*100).toFixed(0)}%`);
    const p=spec.proficiencies;
    const cleanGood=positives.map(t=>t.replace(/^[＋+]\s*/,''));
    const cleanBad=negatives.map(t=>t.replace(/^[−-]\s*/,''));
    $('race-node-label').textContent=`${spec.nodes} NODE CEILING · ${spec.points} POINTS / LEVEL`;
    $('race-modifiers').innerHTML=`<div class="race-statline"><b>STR ×${spec.str.toFixed(2)}</b><b>HP ×${spec.hp.toFixed(2)}</b><b>DEF ×${spec.def.toFixed(2)}</b><b>Mana exponent ${spec.mana>=0?'+':''}${spec.mana.toFixed(2)}</b></div><div class="trait-columns"><div><b class="trait-heading good">BENEFITS</b>${cleanGood.length?cleanGood.map(t=>`<span class="trait good">＋ ${t}</span>`).join(''):'<span class="trait neutral">No special racial benefits</span>'}</div><div><b class="trait-heading bad">TRADE-OFFS</b>${cleanBad.length?cleanBad.map(t=>`<span class="trait bad">− ${t}</span>`).join(''):'<span class="trait neutral">No major racial penalties</span>'}</div></div>`;
    $('race-proficiencies').innerHTML=[['Weaponship Pw',p[0]],['Battle Aura Pa',p[1]],['Runecrafting Pr',p[2]],['Enchanting Pe',p[3]],['Creation',p[4]],['Destruction',p[5]],['Support',p[6]],['Draconic',p[7]]].map(([n,v])=>`<div><small>${n}</small><b>×${Number(v).toFixed(2)}</b></div>`).join('');
    const tuning=RACE_TALENT_SCALING[race];
    $('racial-talent-scaling').innerHTML=`<div class="talent-scale-head"><b>RACIAL TALENT SCALING</b><small>Multipliers change talent effectiveness, not creation-point cost.</small></div><div class="talent-scale-grid">${Object.entries(tuning).map(([name,value])=>`<div class="talent-scale-item ${value>1?'boost':value<1?'reduced':'neutral'}"><small>${name}</small><b>×${value.toFixed(2)}</b></div>`).join('')}</div>`;
  }
  function populateClassOptions(){
    $('class-select').innerHTML=Object.entries(CLASSES).map(([name,c])=>`<option value="${name}">${name}${c.mvp?' · MVP':''}</option>`).join('');
    $('class-select').value=CLASSES[state.class]?state.class:'Mage';updateClassNote();
  }
  function updateClassNote(){
    const name=$('class-select').value,c=CLASSES[name];if(!c)return;
    $('class-note').innerHTML=`<b>${name}</b> · ${c.systems}. ${c.passive}. <span class="${c.mvp?'mvp-tag':'extended-tag'}">${c.mvp?'Original MVP class':'Extended-design class'}</span>`;
    $('subclass-select').innerHTML='<option value="">Locked — unlock at Awakened (Category 2)</option>'; $('subclass-select').disabled=true;
    const race=$('race-select').value,sub=$('subrace-select').value;
    $('specialization-preview').innerHTML=c.sub.map((n,i)=>{const access=subclassAccess(race,sub,name,i+1);return `<span class="specialization-chip ${access.ok?'eligible':'restricted'}"><small>${String(i+1).padStart(2,'0')}</small><span>${n}<em>${access.ok?`S ${access.score.toFixed(2)} · Awakened`:`S ${access.score.toFixed(2)} / ${access.required.toFixed(1)}`}</em></span><b>${access.ok?'◌':'×'}</b></span>`}).join('');
    if(race==='Elf'&&sub==='Holy Elf'&&name==='Warlock')$('class-note').innerHTML+=' <strong class="warning-text">This lineage cannot choose Warlock specializations.</strong>';
  }
  function buildTalentControls(){
    $('talent-list').innerHTML=TALENTS.map(t=>`<div class="talent-row"><label for="talent-${slug(t.id)}">${t.id}<small>${t.desc}</small></label><select id="talent-${slug(t.id)}" data-talent="${t.id}">${TALENT_RANKS.map(r=>`<option value="${r.name}">${r.name}</option>`).join('')}</select><b data-cost-for="${slug(t.id)}">0</b></div>`).join('');
    TALENTS.forEach(t=>{$(`talent-${slug(t.id)}`).value=state.talents[t.id]||'Untrained'});
    lastValidTalents=Object.fromEntries(TALENTS.map(t=>[t.id,$(`talent-${slug(t.id)}`).value]));
    document.querySelectorAll('[data-talent]').forEach(sel=>sel.addEventListener('change',()=>{if(updateTalentBudget(true)===false)return;}));updateTalentBudget(false);
  }
  let lastValidTalents={};
  function slug(s){return s.toLowerCase().replace(/[^a-z0-9]+/g,'-')}
  function getRawSubrace(race=state.race,subrace=state.subrace){return RACES[race]?.subraces.find(x=>x.name===subrace)||RACES[race]?.subraces[0]||RACES.Human.subraces[0]}
  function getSubraceData(race=state.race,subrace=state.subrace){
    const raw={...getRawSubrace(race,subrace)};
    if(race==='Demon'){
      const k=Math.max(1,Math.min(9,Number((raw.name.match(/\d+/)||[])[0]||5))),s=k<=4?(5-k)/4:0;
      Object.assign(raw,{bloodline:k,bloodPurity:s,str:k<=4?1+.8*s:1.1,hp:1+.5*s,def:1+.2*s,mana:3*s,nodes:Math.round(200+100*(9-k)/8),points:12+(k-1)});
      raw.proficiencies=k<=4?[1.1+.3*s,1.1+.4*s,.8,.9,1,1+.4*s,.7-.2*s,.2]:[1.1,1.1,.8,.9,1,1,.7,.2];
    }else if(race==='Dragon'){
      const p=Number(raw.purity||0);Object.assign(raw,{str:1+2*p,hp:1+3*p,def:1+1.5*p,mana:8*p,nodes:Math.round(200+200*p),points:Math.round(20-10*p),breathTier:Math.ceil(6*p)});
      raw.proficiencies=[.5,.6,.3+.2*p,.3,1-.5*p,1-.4*p,1-.6*p,.5+p];
    }else raw.proficiencies=SUBRACE_PROFICIENCIES[raw.name]||[1,1,1,1,1,1,1,.2];
    return raw;
  }
  function hslToHex(h,s,l){h=((h%360)+360)%360/360;const hue2rgb=(p,q,t)=>{if(t<0)t+=1;if(t>1)t-=1;if(t<1/6)return p+(q-p)*6*t;if(t<1/2)return q;if(t<2/3)return p+(q-p)*(2/3-t)*6;return p};let r,g,b;if(s===0){r=g=b=l}else{const q=l<.5?l*(1+s):l+s-l*s,pv=2*l-q;r=hue2rgb(pv,q,h+1/3);g=hue2rgb(pv,q,h);b=hue2rgb(pv,q,h-1/3)}return '#'+[r,g,b].map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join('')}
  function hexToHsl(hex){const c=(hex||'#b97852').replace('#','');const r=parseInt(c.slice(0,2),16)/255,g=parseInt(c.slice(2,4),16)/255,b=parseInt(c.slice(4,6),16)/255;const max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min;let h=0,l=(max+min)/2,s=0;if(d){s=d/(1-Math.abs(2*l-1));switch(max){case r:h=((g-b)/d)%6;break;case g:h=(b-r)/d+2;break;default:h=(r-g)/d+4}h*=60;if(h<0)h+=360}return {h,s,l}}
  function hueAllowed(h,ranges){return ranges.some(([a,b])=>h>=a&&h<=b)}
  function nearestAllowedHue(h,ranges){if(hueAllowed(h,ranges))return h;let best=ranges[0][0],dist=999;for(let d=0;d<360;d++){const delta=Math.min(Math.abs(h-d),360-Math.abs(h-d));if(delta<dist&&hueAllowed(d,ranges)){best=d;dist=delta}}return best}
  function normaliseSkin(hex,race=$('race-select')?.value||state?.race||'Human'){const meta=RACE_APPEARANCE[race]||RACE_APPEARANCE.Human,c=hexToHsl(hex),safeHues=meta.hues.map(([a,b])=>[Math.min(359.5,a+.5),Math.max(.5,b-.5)]);c.h=nearestAllowedHue(c.h,safeHues);c.s=Math.min(meta.sat[1]-.01,Math.max(meta.sat[0]+.01,c.s));c.l=Math.min(meta.light[1]-.005,Math.max(meta.light[0]+.005,c.l));return hslToHex(c.h,c.s,c.l)}
  function updateSkinSelectionFromHex(hex){const c=hexToHsl(hex);skinSelection={hue:c.h,saturation:c.s,lightness:c.l}}
  function drawSkinWheel(){
    const canvas=$('skin-wheel');if(!canvas)return;const ctx=canvas.getContext('2d');if(!ctx)return;
    const meta=RACE_APPEARANCE[$('race-select').value]||RACE_APPEARANCE.Human,w=canvas.width,h=canvas.height,cx=w/2,cy=h/2,r=w*.46,img=ctx.createImageData(w,h);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const dx=(x-cx)/r,dy=(cy-y)/r,d=Math.hypot(dx,dy),i=(y*w+x)*4;if(d>1){img.data[i+3]=0;continue}let hue=(Math.atan2(dy,dx)*180/Math.PI+360)%360;const ok=hueAllowed(hue,meta.hues);hue=nearestAllowedHue(hue,meta.hues);const sat=Math.min(meta.sat[1],Math.max(meta.sat[0],d*meta.sat[1]));const col=hslToHex(hue,sat,skinSelection.lightness);img.data[i]=parseInt(col.slice(1,3),16);img.data[i+1]=parseInt(col.slice(3,5),16);img.data[i+2]=parseInt(col.slice(5,7),16);img.data[i+3]=ok?255:35}
    ctx.putImageData(img,0,0);ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.strokeStyle='#e9e4d5';ctx.lineWidth=2;ctx.stroke();
    const angle=skinSelection.hue*Math.PI/180,rad=Math.min(1,skinSelection.saturation/meta.sat[1])*r,px=cx+Math.cos(angle)*rad,py=cy-Math.sin(angle)*rad;ctx.beginPath();ctx.arc(px,py,6,0,Math.PI*2);ctx.fillStyle='#fff';ctx.fill();ctx.strokeStyle='#111';ctx.lineWidth=2;ctx.stroke();
  }
  function setSkinColour(hex,update=true){const fixed=normaliseSkin(hex);state.skin=fixed;updateSkinSelectionFromHex(fixed);$('skin-hex').textContent=fixed.toUpperCase();$('skin-preview-large').style.background=fixed;const lightness=$('skin-lightness');if(lightness){const meta=RACE_APPEARANCE[$('race-select').value];lightness.min=Math.round(meta.light[0]*100);lightness.max=Math.round(meta.light[1]*100);lightness.value=Math.round(skinSelection.lightness*100)}$('skin-swatches').querySelectorAll('[data-skin]').forEach(b=>b.classList.toggle('active',b.dataset.skin===fixed));drawSkinWheel();if(update)updateCharacterPreview()}
  function pickSkinFromWheel(e){const canvas=$('skin-wheel'),rect=canvas.getBoundingClientRect(),x=(e.clientX-rect.left)*canvas.width/rect.width-canvas.width/2,y=canvas.height/2-(e.clientY-rect.top)*canvas.height/rect.height,r=canvas.width*.46,d=Math.min(1,Math.hypot(x,y)/r),meta=RACE_APPEARANCE[$('race-select').value],h=nearestAllowedHue((Math.atan2(y,x)*180/Math.PI+360)%360,meta.hues),sat=Math.max(meta.sat[0],d*meta.sat[1]);setSkinColour(hslToHex(h,sat,skinSelection.lightness))}
  function raceTraitMarkup(){updateRaceNote()}
  function updateTalentBudget(rejectOver=false){
    let spent=0,maxIndex=0,maxRank='Untrained';
    document.querySelectorAll('[data-talent]').forEach(sel=>{const rank=TALENT_RANKS.find(r=>r.name===sel.value)||TALENT_RANKS[0];spent+=rank.cost;document.querySelector(`[data-cost-for="${slug(sel.dataset.talent)}"]`).textContent=rank.cost;state.talents[sel.dataset.talent]=sel.value;const idx=TALENT_RANKS.indexOf(rank);if(idx>maxIndex){maxIndex=idx;maxRank=rank.name}});
    if(rejectOver&&spent>100){document.querySelectorAll('[data-talent]').forEach(sel=>{sel.value=lastValidTalents[sel.dataset.talent]||'Untrained'});updateTalentBudget(false);toast('That rank would exceed the 100 creation-point budget.');return false}
    if(spent<=100)lastValidTalents=Object.fromEntries(TALENTS.map(t=>[t.id,$(`talent-${slug(t.id)}`).value]));
    state.talentPoints=spent;state.rank=maxRank;$('talent-points').textContent=`${spent} / 100`;$('talent-points').style.color=spent>100?'#f18c83':'';$('rank-preview').textContent=maxRank;$('talent-points').parentElement.style.borderColor=spent>100?'#a75f55':'';
    $('creator-form').querySelector('.create-submit').disabled=spent>100;updateAffinityPanel();$('preview-class').textContent=`${$('class-select').value} · ${maxRank.toUpperCase()} PATH`;return spent;
  }
  function updateAffinityPanel(){
    if(!$('affinity-select'))return;const form=$('affinity-select').value||'Thermal',meta=FORM_META[form],rank=state.rank||'Untrained',idx=FORM_RING.indexOf(form),left=FORM_RING[(idx+4)%5],right=FORM_RING[(idx+1)%5],opposed=form==='Kinetic'?'Gravitational':form==='Gravitational'?'Kinetic':form==='Electromagnetic'?'Chemical':form==='Chemical'?'Electromagnetic':'None';
    $('affinity-symbol').textContent=meta.symbol;$('affinity-title').textContent=`${form.toUpperCase()} · ${meta.category.toUpperCase()}`;$('affinity-summary').textContent=meta.summary;$('affinity-orb').style.background=meta.color;$('affinity-orb').style.boxShadow=`0 0 22px ${meta.color}`;
    $('affinity-elements').innerHTML=ELEMENTS[form].map((e,i)=>`<span class="element-chip ${i===0?'primary':''}">${e}</span>`).join('');
    const data=AFFINITY_RANK_DATA[rank];let caps= data?`<b>${rank}</b> · Main e<sup>${data.Main[0]}</sup> power / e<sup>${data.Main[1]}</sup> cost · Neighbour e<sup>${data.Neighbour[0]}</sup> / e<sup>${data.Neighbour[1]}</sup> · Two-step e<sup>${data.Two[0]}</sup> / e<sup>${data.Two[1]}</sup> · Opposed e<sup>${data.Opposed[0]}</sup> / e<sup>${data.Opposed[1]}</sup>`:'No Elemental Affinity rank yet. Buy at least Novice to unlock its rank-based caps.';
    const race=$('race-select').value,shift=race==='Elf'?'Electromagnetic and Chemical affinities are treated one step closer.':race==='Dwarf'?'Gravitational and Chemical affinities are treated one step closer.':race==='Human'?'All five forms are available without a racial affinity penalty.':race==='Demon'?'Elemental Affinity talent effectiveness is ×1.10.':'Elemental Affinity follows the normal form relation; Dragon talent scaling is ×1.00.';
    $('affinity-rules').innerHTML=`${caps}<br><span>Form ring: ${left} ← ${form} → ${right} · Opposed: ${opposed}</span><br><span>${shift} Thermal has no opposed form.</span>`;
    const shell=document.querySelector('.creator-shell');if(shell)shell.dataset.affinity=form;
  }
  function updateCreatorStats(){updateRaceNote();updateClassNote()}
  function initializeCreator(){
    if(creatorInitialized){populateRaceOptions();populateClassOptions();buildTalentControls();return}
    creatorInitialized=true;
    $('race-select').addEventListener('change',()=>{state.race=$('race-select').value;populateSubraceOptions();updateCharacterPreview()});
    $('subrace-select').addEventListener('change',()=>{state.subrace=$('subrace-select').value;updateCreatorStats();updateCharacterPreview()});
    $('class-select').addEventListener('change',()=>{state.class=$('class-select').value;updateClassNote();updateCharacterPreview()});
    $('affinity-select').addEventListener('change',()=>{state.affinity=$('affinity-select').value;updateAffinityPanel();updateCharacterPreview()});
    ['gender-select','height-select','face-select','hair-select','scar-select','hair-colour'].forEach(id=>$(id).addEventListener('change',()=>{if(id==='height-select')$('height-value').textContent=heightLabel(Number($(id).value));updateCharacterPreview()}));
    $('skin-swatches').addEventListener('click',e=>{const sw=e.target.closest('[data-skin]');if(sw)setSkinColour(sw.dataset.skin)});
    const wheel=$('skin-wheel');wheel.addEventListener('pointerdown',e=>{wheel.setPointerCapture?.(e.pointerId);pickSkinFromWheel(e)});wheel.addEventListener('pointermove',e=>{if(e.buttons)pickSkinFromWheel(e)});
    $('skin-lightness').addEventListener('input',e=>{const meta=RACE_APPEARANCE[$('race-select').value];skinSelection.lightness=Math.min(meta.light[1],Math.max(meta.light[0],Number(e.target.value)/100));e.target.value=Math.round(skinSelection.lightness*100);setSkinColour(hslToHex(skinSelection.hue,skinSelection.saturation,skinSelection.lightness))});
    $('creator-form').addEventListener('submit',e=>{e.preventDefault();commitCharacter()});
    populateRaceOptions();populateClassOptions();buildTalentControls();
    $('gender-select').value=['Masculine','Feminine','Androgynous'].includes(state.gender)?state.gender:'Masculine';
    $('affinity-select').value=FORM_META[state.affinity]?state.affinity:'Thermal';
    updateCharacterPreview();
  }
  function heightLabel(v){return v<.93?'Short':v>1.06?'Tall':'Average'}
  function commitCharacter(){
    const spent=updateTalentBudget(true);if(spent===false||spent>100){toast('Creation talent budget cannot exceed 100 points.');return}
    const editing=!!state.created&&creatorMode==='edit';
    const oldAffinity=state.affinity,oldHpRatio=player.maxHp?player.hp/player.maxHp:1,oldManaRatio=player.maxMana?player.mana/player.maxMana:1,oldStaminaRatio=player.maxStamina?player.stamina/player.maxStamina:1;
    const previousPosition={x:player.x,z:player.z};
    const app=getCreatorAppearance();Object.assign(state,app);state.name=$('create-name').value.trim().slice(0,20)||'Wayfarer';state.rank=state.rank||'Untrained';
    const spec=getSubraceData(state.race,state.subrace),classBonus=state.class==='Warrior'?1.12:state.class==='Mage'?1:state.class==='Spellblade'?1.05:1;
    player.maxHp=Math.max(1,Math.round(100*spec.hp));player.maxMana=Math.max(1,Math.round(100*Math.max(.7,1+spec.mana*.055)));player.maxStamina=Math.round(100*(state.class==='Warrior'?1.2:1));
    if(editing){player.hp=Math.max(1,Math.min(player.maxHp,Math.round(oldHpRatio*player.maxHp)));player.mana=Math.max(0,Math.min(player.maxMana,Math.round(oldManaRatio*player.maxMana)));player.stamina=Math.max(0,Math.min(player.maxStamina,Math.round(oldStaminaRatio*player.maxStamina)));player.x=previousPosition.x;player.z=previousPosition.z;}
    else{player.hp=player.maxHp;player.mana=player.maxMana;player.stamina=player.maxStamina;player.attackCd=0;player.castCd=0;player.dashCd=0;player.invuln=0;player.aura=false;player.x=0;player.z=3;player.yaw=0;state.level=1;state.xp=0;state.xpNext=100;state.points=0;state.kills=0;state.gold=25;state.quest=0;state.spellForged=false;state.shard=false;state.talentNodes=0;}
    if(!editing){state.inventory=[];state.equipment={};ensureInventory();}else ensureInventory();state.created=true;state.actionLabel=({Warrior:'Weapon Technique',Mage:'Arcane Pulse',Ranger:'Ranger Technique',Rogue:'Shadow Technique',Cleric:'Mending Pulse',Guardian:'Guardian Stance',Warlock:'Hex Pulse',Spellblade:'Runeblade Pulse',Artificer:'Rune Pulse',Aurist:'Aura Strike'})[state.class]||'Discipline Burst';state.actionPower=Math.round(16*classBonus);
    if(!editing||oldAffinity!==state.affinity||!state.spell){const element=ELEMENTS[state.affinity][0];state.spell={name:`${element} Bolt`,element,form:state.affinity,shape:'Bolt',behavior:'Direct',tier:1,damage:24,mana:14};state.spellForged=false;}
    if(rendererReady&&scene){if(playerGroup){scene.remove(playerGroup);disposeTree(playerGroup)}makePlayer();if(!editing)createZone('hub');mountRendererInCreator(false);updateCamera(0);}
    else if(!rendererReady){$('world-canvas').innerHTML='<div class="webgl-error"><b>3D scene unavailable on this device right now.</b><span>Your character has been saved; enable browser hardware acceleration and reload to try the 3D world again.</span></div>';}
    creatorMode='edit';creatorOpen=false;$('creator-overlay').classList.add('hidden');updateUI();save();toast(editing?`Appearance updated for ${state.name}. Your level and progress are intact.`:`Welcome, ${state.name}. Your journey begins.`);
  }


  function makeEnemyModel(type){
    if(!THREE)return null;const g=new THREE.Group(),body=material(type.color),dark=material(0x302c27),light=material(0xd7c9a7);
    if(type.kind==='hound'){
      sphere(g,[0,.8,0],[.62,.53,.8],type.color,1);sphere(g,[0,1.17,.52],[.43,.4,.42],type.color,1);
      for(const x of [-.25,.25])cone(g,[x,1.55,.52],.12,.38,0xd4b38b,4);
      for(const x of [-.37,.37])cylinder(g,[x,.28,.13],.13,.17,.62,type.color,5);
    }else if(type.kind==='wisp'){
      sphere(g,[0,1.15,0],[.52,.62,.52],type.color,2);for(let i=0;i<5;i++){const a=i/5*Math.PI*2;sphere(g,[Math.cos(a)*.6,1.1,Math.sin(a)*.6],[.12,.17,.12],0xc8e5ed,1)}
    }else if(type.kind==='golem'){
      box(g,[0,1.12,0],[1.05,1.25,.8],type.color);box(g,[0,1.95,0],[.82,.7,.7],type.color);for(const x of [-.72,.72])box(g,[x,1.25,0],[.38,.9,.42],0x817d70);for(const x of [-.28,.28])sphere(g,[x,2.0,.36],[.09,.08,.06],0xe2bd84,1);
    }else if(type.kind==='hawk'){
      sphere(g,[0,1.35,0],[.35,.48,.45],type.color,1);cone(g,[0,1.84,.14],.18,.45,0xceb98c,4);for(const x of [-.6,.6]){const wing=mesh(new THREE.ConeGeometry(.34,1.35,4),body,[x,1.38,-.04],[1,1,1],[0,0,x<0?-1.25:1.25]);g.add(wing)}
    }else if(type.kind==='slime'){
      sphere(g,[0,.67,0],[.72,.72,.72],type.color,1);for(const x of [-.23,.23])sphere(g,[x,1,.45],[.07,.09,.06],0x263a26,1);
    }else if(type.kind==='knight'){
      box(g,[0,1.1,0],[.82,1.3,.65],type.color);sphere(g,[0,1.98,0],[.42,.4,.4],0x897c6c,1);for(const x of [-.52,.52])cylinder(g,[x,1.25,0],.14,.18,.9,0x8e8c80,6);
    }else if(type.kind==='archer'){
      cylinder(g,[0,1,0],.27,.37,1.2,0x77634b,6);sphere(g,[0,1.78,0],[.31,.35,.31],0x9a7254,1);box(g,[.43,1.3,0],[.08,1.45,.08],0x89704f);
    }else{
      sphere(g,[0,1.3,0],[.88,1.15,.78],type.color,1);sphere(g,[0,2.3,0],[.65,.55,.6],0x9c5440,1);for(const x of [-.5,.5])cone(g,[x,2.8,0],.23,.85,0x4d3932,5);for(let i=0;i<5;i++)addGlowToGroup(g,(Math.random()-.5)*1.25,1.1+Math.random()*1.6,(Math.random()-.5)*1.2,0xffb36a,.09);
    }
    if(type.kind!=='wisp'&&type.kind!=='slime'){
      for(const x of [-.18,.18])sphere(g,[x,2.0,.36],[.065,.06,.05],0xf1c77b,1);
    }
    const barBg=mesh(new THREE.PlaneGeometry(1.2,.1),new THREE.MeshBasicMaterial({color:0x241d1b,side:THREE.DoubleSide}),[0,3.05,0]);g.add(barBg);
    const bar=mesh(new THREE.PlaneGeometry(1.14,.065),new THREE.MeshBasicMaterial({color:0xd76e65,side:THREE.DoubleSide}),[0,3.05,.012]);g.add(bar);
    g.userData.healthBar=bar;g.userData.barBg=barBg;return g;
  }
  function addGlowToGroup(g,x,y,z,color,r){const s=mesh(new THREE.IcosahedronGeometry(r,1),new THREE.MeshBasicMaterial({color}),[x,y,z]);g.add(s)}
  function spawnEnemies(){
    if(!rendererReady||!scene)return;enemies.forEach(e=>e.group&&scene.remove(e.group));enemies=[];
    const cfg=WORLD_PLACES[zoneId];
    if(cfg.kind==='city'){
      if(zoneId==='emberwatch')createEnemy(ENEMY_TYPES.find(t=>t.name==='Ashen Duelist'),27,18);
      return;
    }
    const list=ENEMY_TYPES.filter(t=>t.zone===zoneId&&!t.boss);
    const count=zoneId==='archive'?0:zoneId==='wind'?8:7;
    for(let i=0;i<count&&list.length;i++){const type=list[i%list.length],a=(i/count)*Math.PI*2,r=24+(i%3)*10;createEnemy(type,Math.cos(a)*r,Math.sin(a)*r)}
    if(zoneId==='ashen'&&state.mainQuestStep>=3&&!state.shard&&!enemies.some(e=>e.boss))createEnemy(ENEMY_TYPES.find(t=>t.name==='Cinder Matron'),52,-34);
    if(zoneId==='archive'&&state.shard&&state.archiveLoreRead&&!state.archiveCleared&&!enemies.some(e=>e.boss))createEnemy(ENEMY_TYPES.find(t=>t.name==='Hollow Warden'),12,-58);
  }
  function createEnemy(type,x,z,extra={}){if(!rendererReady||!scene||!type)return;const group=makeEnemyModel(type);if(!group)return;group.position.set(x,0,z);scene.add(group);enemies.push({...type,...extra,id:type.id||slugKey(type.name),x,z,hp:type.hp,maxHp:type.hp,attackCd:1.2+Math.random()*1.8,windup:0,hit:0,phase:Math.random()*Math.PI*2,group});}
  function slugKey(s){return String(s||'unknown').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')}
  function spawnProjectile(){
    if(!rendererReady||!scene)return;
    const spell=state.spell||{},form=spell.form||state.affinity,color=FORM_COLORS[form]||FORM_COLORS.Thermal;
    const shape=spell.shape||'Bolt',behavior=spell.behavior||'Direct';
    const dir=new THREE.Vector3(Math.sin(player.yaw),0,Math.cos(player.yaw));
    const power=spell.powerProfile||[.3,.15,.15,.15,.15],reach=Math.max(0,Number(power[1])||0);
    const range=THREE.MathUtils.clamp(4+reach*18+(spell.tier||1),4,20);
    const empowered=(state.activeBuffs||[]).some(b=>b.name==='Empower'&&b.remaining>0);
    const damage=Math.round((Number(spell.damage)||24)*(empowered?1.2:1));
    const radial=['Burst','Ring','Nova','Storm','Cataclysm','Pillar','Rain','Orbit','Wall','Mine'];
    const sweeping=['Wave','Cone','Spray','Barrage'];
    if(radial.includes(shape)||sweeping.includes(shape)){
      const center=new THREE.Vector3(player.x,0,player.z).addScaledVector(dir,shape==='Orbit'?0:shape==='Pillar'||shape==='Rain'?range*.62:Math.min(7,range*.42));
      const radius=shape==='Wall'?range*.65:shape==='Cataclysm'?Math.min(11,range*.8):shape==='Storm'||shape==='Rain'?Math.min(7,range*.48):shape==='Mine'||shape==='Pillar'?Math.min(5,range*.42):shape==='Orbit'?Math.min(7,range*.5):Math.min(6.5,range*.55);
      createWarningRing(center.x,center.z,color,radius);
      createBurst(center.x,center.z,color,shape==='Cataclysm'?26:shape==='Storm'||shape==='Rain'?18:13);
      const targets=enemies.slice().filter(e=>{
        const dx=e.x-center.x,dz=e.z-center.z,d=Math.hypot(dx,dz);
        if(radial.includes(shape)){
          if(shape==='Wall'){const along=dx*dir.x+dz*dir.z,cross=Math.abs(dx*dir.z-dz*dir.x);return along>-1&&along<range*.9&&cross<2.6;}
          return d<=radius;
        }
        const fromX=e.x-player.x,fromZ=e.z-player.z,dist=Math.hypot(fromX,fromZ);
        const dot=(fromX*dir.x+fromZ*dir.z)/(dist||1);
        return dist<=range&&dot>(shape==='Cone'?.55:.12);
      });
      targets.forEach(e=>damageEnemy(e,Math.round(damage*(shape==='Cataclysm'?1.35:shape==='Cone'||shape==='Spray'?.82:.95)),'magic'));
      return;
    }
    const start=new THREE.Vector3(player.x,1.55,player.z).addScaledVector(dir,1.2);
    const geometry=shape==='Orb'?new THREE.SphereGeometry(.34,9,7):shape==='Lance'||shape==='Beam'?new THREE.ConeGeometry(.12,1.55,6):shape==='Spiral'?new THREE.TorusGeometry(.24,.08,6,12):shape==='Mine'?new THREE.DodecahedronGeometry(.34,0):shape==='Chain'?new THREE.OctahedronGeometry(.3,0):new THREE.IcosahedronGeometry(shape==='Barrage'?.15:.22,1);
    const speed=shape==='Orb'?9:shape==='Lance'||shape==='Beam'?21:shape==='Barrage'?18:14;
    const addShot=(shotDir,life=2)=>{
      const m=mesh(geometry.clone(),new THREE.MeshBasicMaterial({color}),start.toArray(),null);scene.add(m);
      const g=mesh(new THREE.IcosahedronGeometry(.3,1),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.18}),start.toArray(),null);scene.add(g);
      projectiles.push({mesh:m,glow:g,velocity:shotDir.clone().multiplyScalar(speed),speed,life,damage:Math.round(damage*(shape==='Barrage'?.55:1)),form,behavior,shape,pierce:['Pierce','Piercing','Tether'].includes(behavior)||['Lance','Beam'].includes(shape),hitEnemies:[],chainHits:0,didSplit:false});
    };
    if(['Volley','Scatter','Split'].includes(behavior)){
      for(const spread of [-.18,0,.18]){const shotDir=dir.clone().applyAxisAngle(new THREE.Vector3(0,1,0),spread);addShot(shotDir,shape==='Barrage'?1.7:2.2)}
    }else addShot(dir,shape==='Beam'?1.1:2.2);
    geometry.dispose();
  }
  function createSlash(){
    const arc=mesh(new THREE.TorusGeometry(1.8,.065,6,24,Math.PI*1.2),new THREE.MeshBasicMaterial({color:0xe4c38b,transparent:true,opacity:.85}),[player.x,.8,player.z],[1,1,1],[-Math.PI/2,0,player.yaw]);scene.add(arc);effects.push({mesh:arc,life:.22});
  }
  function weaponProficiency(){
    const base=getSubraceData(state.race,state.subrace).proficiencies?.[0]??1;
    const family=state.gear?.weapon||'Sword';let affinity=0;
    if(state.race==='Elf'&&family==='Bow')affinity=.4;
    if(state.race==='Dwarf'&&family==='Bow')affinity=-.3;
    if(state.race==='Demon'&&family==='Sword')affinity=.2;
    if(state.race==='Dragon')affinity=family==='Fist'?.8:-.3;
    return Math.max(.2,base+affinity);
  }
  function weaponMasteryExponent(){return .25*Math.max(1,Math.min(state.category+2,state.gear?.weaponRank||1))*weaponProficiency()}
  function auraExponent(){const pa=getSubraceData(state.race,state.subrace).proficiencies?.[1]??1;return .2*Math.max(1,Math.min(state.category+2,state.auraRank||1))*pa}
  function weaponPowerMultiplier(){const edge=player.aura&&state.auraStyle==='Edge'?auraExponent():0;const enchant=.12*Math.max(1,state.gear?.grade||1)*(getSubraceData(state.race,state.subrace).proficiencies?.[3]??1);return Math.exp(weaponMasteryExponent()+edge+enchant)}
  function gainWeaponXP(amount){const g=state.gear;g.weaponXp=(g.weaponXp||0)+amount;const cap=Math.min(3,(state.category||1)+2),need=[0,90,250];while((g.weaponRank||1)<cap&&g.weaponXp>=need[(g.weaponRank||1)]){g.weaponRank++;g.rank=['','Trainee','Fighter','Veteran'][g.weaponRank]||'Veteran';toast(`${g.weapon} mastery · ${g.rank} rank reached.`)}save();}
  function spawnWeaponArrow(damage,source='weapon'){const dir=new THREE.Vector3(Math.sin(player.yaw),0,Math.cos(player.yaw));const start=new THREE.Vector3(player.x,1.55,player.z).addScaledVector(dir,1.0);const color=FORM_COLORS[state.affinity]||0xd8c18c;const arrow=mesh(new THREE.ConeGeometry(.11,.55,5),new THREE.MeshStandardMaterial({color,metalness:.25,roughness:.45}),start.toArray(),null,[Math.PI/2,0,player.yaw]);scene.add(arrow);const glow=mesh(new THREE.SphereGeometry(.16,7,6),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.22}),start.toArray(),null);scene.add(glow);projectiles.push({mesh:arrow,glow,velocity:dir.multiplyScalar(22),speed:22,life:2.8,damage,form:state.affinity,source,pierce:false});}
  function action(){
    if(!state.created)return;if(!rendererReady){toast('3D combat is unavailable until the renderer loads.');return;}
    const weapon=state.gear?.weapon||'Sword',cost=weapon==='Bow'?8:weapon==='Staff'?10:9,burstReady=player.aura&&state.auraStyle==='Burst',burstCost=player.maxMana*.05;
    if(player.attackCd>0||player.stamina<cost)return;if(burstReady&&player.mana<burstCost)return toast('Burst needs 5% of your maximum mana.');player.attackCd=weapon==='Bow'?.72:.58;player.stamina=Math.max(0,player.stamina-cost);
    let burst=1;if(burstReady){player.mana-=burstCost;burst=Math.exp(1.5*auraExponent());player.aura=false;if(playerAura)playerAura.visible=false;}
    const power=state.actionPower*weaponPowerMultiplier()*burst,damageSource=burstReady?'aura':'weapon';let hit=false;
    if(weapon==='Bow'){spawnWeaponArrow(Math.round(power*1.12),damageSource);toast('A charged arrow cuts through the air.');}
    else if(weapon==='Staff'){createWarningRing(player.x,player.z,FORM_COLORS[state.affinity]||0x9b8de0,4.2);createBurst(player.x,player.z,FORM_COLORS[state.affinity]||0x9b8de0,12);enemies.slice().forEach(e=>{if(Math.hypot(e.x-player.x,e.z-player.z)<4.2){damageEnemy(e,Math.round(power*.88),damageSource);hit=true}});}
    else{createSlash();enemies.slice().forEach(e=>{if(Math.hypot(e.x-player.x,e.z-player.z)<3.1){damageEnemy(e,Math.round(power+(state.class==='Warrior'?6:0)),damageSource);hit=true}});}
    gainWeaponXP(1);if(hit)toast(`${weapon} art connects.`);updateUI();save();
  }
  function openArmoryDialog(){
    if(!state.created)return;const g=state.gear,pe=getSubraceData(state.race,state.subrace).proficiencies?.[3]??1,pr=getSubraceData(state.race,state.subrace).proficiencies?.[2]??1;
    const weapons=['Sword','Bow','Staff'],auras=['Vigor','Edge','Burst'],buffs=['Fortify','Empower','Haste','Ward','Shield','Focus','Clarity','Veil'];
    const active=(state.activeBuffs||[]).map(b=>`${b.name} · ${Math.ceil(b.remaining)}s`).join(' / ')||'None';
    const bindAllowed=(state.spell?.tier||1)<=Math.max(0,(g.grade||1)-1),reservoirMax=Math.exp(3*(g.grade||1));
    openModal(`<div class="eyebrow">WEAPONSHIP · AURA · RUNEFORGE</div><h2>Combat disciplines</h2><p>Weapon Arts use stamina. Magic and Battle Aura share mana. The current MVP families are Sword, Bow and Staff; ranks are capped by Category + 2.</p><div class="recipe-preview"><b>Weapon family</b><div class="discipline-choice">${weapons.map(w=>`<button class="btn ${g.weapon===w?'primary':''}" data-weapon="${w}">${w}</button>`).join('')}</div><small>Equipped: ${g.weapon} · ${g.rank||'Trainee'} · rank ${g.weaponRank||1}/3 · mastery ${Math.floor(g.weaponXp||0)} / ${[0,90,250][g.weaponRank||1]||250} · W = ${weaponMasteryExponent().toFixed(2)} · proficiency ${weaponProficiency().toFixed(2)}</small></div><div class="recipe-preview"><b>Battle Aura</b><div class="discipline-choice">${auras.map(a=>`<button class="btn ${state.auraStyle===a?'primary':''}" data-aura="${a}">${a}</button>`).join('')}</div><small>Vigor reinforces body and defence · Edge reinforces weapon · Burst empowers one weapon Art. Aura exponent a = ${auraExponent().toFixed(2)}; upkeep = 0.4% × a² of max mana per second.</small></div><div class="recipe-preview"><b>Runeforge & Enchanting</b><small>Gear grade ${g.grade||1}/3 · enchant exponent E = 0.12 × grade × Pe = ${(0.12*(g.grade||1)*pe).toFixed(3)} · sockets ${Math.max(1,(g.grade||1)+Math.floor(pr))} · reservoir ${Math.floor(g.reservoir||0)} / ${Math.floor(g.reservoirMax||reservoirMax)}</small><small>${g.storedSpell?`Bound spell: ${g.storedSpell.name}`:'No spell stored in gear.'}</small><div class="discipline-choice"><button class="btn" id="gear-upgrade" ${(g.grade||1)>=3||state.gold<80*(g.grade||1)?'disabled':''}>UPGRADE GEAR · ${80*(g.grade||1)} GOLD</button><button class="btn" id="gear-bind" ${!bindAllowed||g.storedSpell?'disabled':''}>BIND CURRENT SPELL</button></div><small>Gear reservoirs refill slowly from the wearer's mana. Stored spells must be at most one tier below gear grade.</small></div><div class="recipe-preview"><b>Support magic · starter effects</b><small>Choose a discovered effect. Identical effects do not stack; maximum active effects: 3.</small><div class="discipline-choice">${buffs.map(b=>`<button class="btn" data-buff="${b}">${b}</button>`).join('')}</div><small>Active: ${active}</small><div class="discipline-choice"><button class="btn" id="biological-heal">BIOLOGICAL HEAL · 24 MANA</button><button class="btn" id="hex-curse">HEX NEAREST ENEMY · 20 MANA</button></div></div><div class="actions"><button class="btn primary" id="armory-close">CLOSE</button></div>`);
    $('armory-close').onclick=closeModal;document.querySelectorAll('[data-weapon]').forEach(b=>b.onclick=()=>{state.gear.weapon=b.dataset.weapon;closeModal();openArmoryDialog();save()});document.querySelectorAll('[data-aura]').forEach(b=>b.onclick=()=>{state.auraStyle=b.dataset.aura;closeModal();openArmoryDialog();save()});document.querySelectorAll('[data-buff]').forEach(b=>b.onclick=()=>applySupportBuff(b.dataset.buff));
    $('gear-upgrade').onclick=()=>{const cost=80*(g.grade||1);if(g.grade>=3||state.gold<cost)return;state.gold-=cost;g.grade++;g.sockets=Math.max(1,g.grade+Math.floor(pr));g.reservoirMax=Math.exp(3*g.grade);g.reservoir=g.reservoirMax;g.weaponEnchant=.12*g.grade*pe;g.armourEnchant=.12*g.grade*pe;toast(`Gear tempered to grade ${g.grade}.`);closeModal();openArmoryDialog();save()};
    $('gear-bind').onclick=()=>{if(!bindAllowed||g.storedSpell)return;g.storedSpell={...state.spell};g.reservoirMax=Math.exp(3*(g.grade||1));g.reservoir=g.reservoirMax;toast(`${state.spell.name} bound to your gear reservoir.`);closeModal();openArmoryDialog();save()};
    $('biological-heal').onclick=()=>{if(player.mana<24)return toast('Not enough mana for Biological healing.');player.mana-=24;player.hp=Math.min(player.maxHp,player.hp+Math.round(player.maxHp*.3));toast('Biological healing restores 30% of your health.');updateUI();save();closeModal()};
    $('hex-curse').onclick=()=>{const target=enemies.slice().sort((a,b)=>Math.hypot(a.x-player.x,a.z-player.z)-Math.hypot(b.x-player.x,b.z-player.z))[0];if(!target||Math.hypot(target.x-player.x,target.z-player.z)>18)return toast('No enemy is close enough to bind with Hex.');if(player.mana<20)return toast('Not enough mana for Hex.');player.mana-=20;target.hexUntil=performance.now()+8000;createBurst(target.x,target.z,0x9e82d8,14);toast(`${target.name} is weakened by Hex for 8 seconds.`);save();closeModal()};
  }
  function applySupportBuff(name){
    const definitions={Fortify:{cost:20,duration:45,damage:.82,description:'Reduces incoming damage.'},Empower:{cost:22,duration:45,spell:1.2,description:'Increases spell impact.'},Haste:{cost:18,duration:40,speed:1.2,description:'Improves movement speed.'},Ward:{cost:22,duration:45,damage:.9,description:'A second defensive ward.'},Shield:{cost:24,duration:35,shield:.25,description:'Adds a temporary shield.'},Focus:{cost:20,duration:40,cast:.82,description:'Shortens spell recovery.'},Clarity:{cost:18,duration:50,regen:1.5,description:'Improves mana regeneration.'},Veil:{cost:24,duration:30,dodge:.5,description:'Shortens the danger window after a hit.'}};
    const def=definitions[name];if(!def)return;if(player.mana<def.cost)return toast(`Not enough mana for ${name}.`);state.activeBuffs=state.activeBuffs||[];const existing=state.activeBuffs.findIndex(b=>b.name===name);if(existing<0&&state.activeBuffs.length>=3)return toast('Three Support effects are already active.');if(existing>=0)state.activeBuffs.splice(existing,1);player.mana-=def.cost;state.activeBuffs.push({name,...def,remaining:def.duration});if(def.shield)player.shield=Math.max(player.shield||0,player.maxHp*def.shield);toast(`${name} applied · ${def.description}`);closeModal();save();
  }
  function castSpell(){if(!state.created)return;if(!rendererReady){toast('3D spellcasting is unavailable until the renderer loads.');return;}if(player.castCd>0)return toast('Gathering energy…');const g=state.gear,bound=g?.storedSpell?.name===state.spell.name,useGear=bound&&(g.reservoir||0)>=state.spell.mana;if(!useGear&&player.mana<state.spell.mana)return toast('Not enough mana.');const focused=(state.activeBuffs||[]).some(b=>b.name==='Focus'&&b.remaining>0);player.castCd=Math.max(.15,(Number(state.spell.cast)||.56)*(focused?.82:1));if(useGear)g.reservoir-=state.spell.mana;else player.mana-=state.spell.mana;spawnProjectile();updateUI();save()}
  function toggleAura(){if(!state.created)return;if(!rendererReady||!playerAura){toast('Battle Aura will be available when the 3D renderer loads.');return;}player.aura=!player.aura;playerAura.visible=player.aura;const c=({Vigor:0x84d8b0,Edge:0xe2ba6f,Burst:0xc19cf1})[state.auraStyle]||0xb9a3f0;playerAura.material.color.setHex(c);toast(player.aura?`Battle Aura · ${state.auraStyle} active.`:'Battle Aura dismissed.');save()}
  function dash(){if(!rendererReady||!state.created||player.dashCd>0||player.stamina<20)return;player.dashCd=.8;player.stamina-=20;player.invuln=.27;const dir=new THREE.Vector3(Math.sin(player.yaw),0,Math.cos(player.yaw));player.x+=dir.x*2.6;player.z+=dir.z*2.6;}
  function damageEnemy(e,amount,source='magic'){if(e.name==='Hollow Warden'){e.sourceDamage=e.sourceDamage||{magic:0,weapon:0,aura:0};if(e.resistSource===source)amount*=.25;e.sourceDamage[source]=(e.sourceDamage[source]||0)+amount;if(!e.resistSource&&e.sourceDamage[source]>=e.maxHp*.5){e.resistSource=source;toast(`The Hollow Warden adapts · 75% resistance to ${source}. Switch your power source.`);createWarningRing(e.x,e.z,0x9daed2,6);}}e.hp-=amount;e.hit=.15;e.group.scale.setScalar(1.035);if(e.group.userData.healthBar)e.group.userData.healthBar.scale.x=Math.max(.01,e.hp/e.maxHp);if(e.hp<=0)defeatEnemy(e)}
  function defeatEnemy(e){scene.remove(e.group);disposeTree(e.group);enemies=enemies.filter(x=>x!==e);state.kills++;state.gold+=e.eventId?0:(e.boss?80:6+Math.floor(Math.random()*7));gainXP(e.xp);createBurst(e.x,e.z,e.color,24);toast(`${e.name} defeated · +${e.xp} XP`);if(!e.isSpar){gainWeaponXP(12);recordQuestKill(e);}
    if(e.isSpar){state.gold+=20;gainWeaponXP(8);toast('Sparring trial complete · +20 gold');}
    if(e.eventId&&state.activeEvent?.id===e.eventId){const ev=TIMED_EVENTS.find(v=>v.id===e.eventId);if(ev){state.gold+=ev.reward.gold;gainXP(ev.reward.xp);state.eventHistory.push(ev.id);state.activeEvent=null;eventSpawnedFor='';toast(`Timed event complete · ${ev.name} · reward claimed`);}}
    if(e.name==='Cinder Matron'){state.shard=true;state.quest=3;state.mainQuestStep=Math.max(state.mainQuestStep,4);unlockPlace('emberwatch');unlockPlace('archive');openModal(`<div class="eyebrow">CODEX SHARD RECOVERED</div><h2>The first fragment remembers you.</h2><p>The Cinder Matron's defeat reveals the first shard. Emberwatch opens its gates, and the old Archive has begun to stir.</p><div class="actions"><button class="btn primary" id="claim-shard">CLAIM THE SHARD</button></div>`);$('claim-shard').onclick=closeModal;}
    if(e.name==='Hollow Warden'){state.archiveCleared=true;state.mainQuestStep=5;if(!state.completedQuests.includes('main-archive')){state.completedQuests.push('main-archive');completeQuestReward('main-archive');}openModal(`<div class="eyebrow">ARCHIVE SEALED</div><h2>The Hollow Warden remembers.</h2><p>You have recovered the first Codex fragment. The Archive no longer calls your name.</p><div class="actions"><button class="btn primary" id="claim-archive">CLAIM REWARD</button></div>`);$('claim-archive').onclick=closeModal;}
    updateUnlocks();updateUI();save();}
  function recordQuestKill(e){
    if(state.mainQuestStep===2){state.mainQuestKills=(state.mainQuestKills||0)+1;if(state.mainQuestKills>=3){state.mainQuestStep=3;toast('Main quest updated · The road to the Ashen Ruins is open.');if(zoneId==='ashen'&&!enemies.some(v=>v.name==='Cinder Matron'))createEnemy(ENEMY_TYPES.find(v=>v.name==='Cinder Matron'),52,-34);}}
    for(const [id,entry] of Object.entries(state.sideQuests||{})){if(!entry?.accepted||entry.completed)continue;const q=QUEST_DEFS[id];if(!q||!['kill','killSet'].includes(q.event))continue;let match=false;if(Array.isArray(q.targets))match=q.targets.some(n=>slugKey(n)===e.id||slugKey(ENEMY_TYPES.find(t=>t.name.toLowerCase().replace(/ /g,'-')===n)?.name)===e.id);else if(q.targets&&typeof q.targets==='object'){const target=q.targets[e.id]||0;entry.counts=entry.counts||{};if(target>0){entry.counts[e.id]=(entry.counts[e.id]||0)+1;match=true;entry.progress=Object.values(entry.counts).reduce((a,b)=>a+b,0);}}if(match&&Array.isArray(q.targets))entry.progress=(entry.progress||0)+1;const needed=q.count||1;if(entry.progress>=needed){completeQuest(id);}}
    }
  function completeQuest(id){const entry=state.sideQuests[id]||(state.sideQuests[id]={accepted:true,progress:0});if(entry.completed||state.completedQuests.includes(id))return;entry.completed=true;state.completedQuests.push(id);completeQuestReward(id);updateUnlocks();toast(`Quest complete · ${QUEST_DEFS[id]?.title||id}`);save();}
  function completeQuestReward(id){const r=QUEST_DEFS[id]?.reward;if(!r)return;state.gold=(state.gold||0)+r.gold;gainXP(r.xp);}
  function unlockPlace(id){if(!WORLD_PLACES[id])return;state.unlockedPlaces=state.unlockedPlaces||['hub'];if(!state.unlockedPlaces.includes(id)){state.unlockedPlaces.push(id);toast(`Destination unlocked · ${WORLD_PLACES[id].name}`)}}
  function updateUnlocks(){const done=state.completedQuests||[];if(done.includes('side-ember')||state.shard)unlockPlace('emberwatch');if(done.includes('side-mire'))unlockPlace('mirehaven');if(done.includes('side-hawk'))unlockPlace('skyreach');if(done.includes('side-iron'))unlockPlace('deepforge');if(state.shard)unlockPlace('archive');}
  function createWarningRing(x,z,color,radius=3){if(!rendererReady||!scene)return;const ring=mesh(new THREE.TorusGeometry(radius,.055,5,40),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.82}),[x,.12,z],[1,1,1],[-Math.PI/2,0,0]);scene.add(ring);effects.push({mesh:ring,life:.75});}
  function createBurst(x,z,color,n){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,r=.2+Math.random()*1.1;const p=mesh(new THREE.IcosahedronGeometry(.06+Math.random()*.05,0),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.9}),[x,1+Math.random()*1.8,z]);scene.add(p);effects.push({mesh:p,life:.35+Math.random()*.4,velocity:new THREE.Vector3(Math.cos(a)*r,Math.random()*2,Math.sin(a)*r)})}}
  function damagePlayer(n){if(player.invuln>0)return;let incoming=n;if(player.aura&&state.auraStyle==='Vigor')incoming/=Math.exp(auraExponent());for(const b of state.activeBuffs||[]){if(b.remaining>0&&b.damage)incoming*=b.damage;}if((state.activeBuffs||[]).some(b=>b.name==='Veil'&&b.remaining>0))player.invuln=Math.max(player.invuln,.55);if(player.shield>0){const absorbed=Math.min(player.shield,incoming);player.shield-=absorbed;incoming-=absorbed;}player.hp=Math.max(0,player.hp-incoming);player.invuln=.4;if(player.hp===0){player.hp=player.maxHp;player.mana=player.maxMana*.6;player.stamina=player.maxStamina;player.x=0;player.z=3;createZone('hub');toast('The healer returns you to the Crossroads.');}updateUI()}
  function gainXP(n){state.xp+=n;while(state.xp>=state.xpNext&&state.level<25){state.xp-=state.xpNext;state.level++;state.points+=getSubraceData(state.race,state.subrace).points||20;state.xpNext=Math.round(100+state.level*36);player.maxHp+=5;player.maxMana+=4;player.maxStamina+=3;player.hp=player.maxHp;toast(`Level ${state.level} reached · +${state.points} banked talent points`)}if(state.level>=25&&state.xp>=state.xpNext){state.xp=state.xpNext;toast('Mortal level wall reached. Ascension is the next path.')}}

  function update(dt){
    if(!rendererReady||!state.created||!playerGroup)return;
    player.attackCd=Math.max(0,player.attackCd-dt);player.castCd=Math.max(0,player.castCd-dt);player.dashCd=Math.max(0,player.dashCd-dt);player.invuln=Math.max(0,player.invuln-dt);
    player.stamina=Math.min(player.maxStamina,player.stamina+(player.aura?7:17)*dt);
    const clarity=(state.activeBuffs||[]).some(b=>b.name==='Clarity'&&b.remaining>0)?1.5:1;player.mana=Math.min(player.maxMana,player.mana+((state.class==='Mage'?1.2:.7)*clarity)*dt);
    state.activeBuffs=(state.activeBuffs||[]).filter(b=>{b.remaining-=dt;return b.remaining>0});
    if(state.gear?.storedSpell&&state.gear.reservoir<state.gear.reservoirMax&&player.mana>0){const refill=Math.min(state.gear.reservoirMax*.02/60*dt,player.mana);state.gear.reservoir+=refill;player.mana-=refill;}
    if(player.aura){const a=auraExponent();player.mana-=player.maxMana*.004*a*a*dt;if(player.mana<=0){player.mana=0;player.aura=false;if(playerAura)playerAura.visible=false;toast('Aura faded: mana depleted.')}}
    let forward=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0),strafe=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0);
    const inputLength=Math.hypot(forward,strafe)||1;forward/=inputLength;strafe/=inputLength;
    const haste=(state.activeBuffs||[]).some(b=>b.name==='Haste'&&b.remaining>0)?1.2:1;
    const topSpeed=(keys.shift&&player.stamina>8?9.2:5.8)*haste;
    const targetVX=(strafe*Math.cos(cameraYaw)-forward*Math.sin(cameraYaw))*topSpeed;
    const targetVZ=(strafe*Math.sin(cameraYaw)+forward*Math.cos(cameraYaw))*topSpeed;
    const accel=(forward||strafe)?24:18;
    player.vx+=(targetVX-player.vx)*Math.min(1,accel*dt/Math.max(topSpeed,1));
    player.vz+=(targetVZ-player.vz)*Math.min(1,accel*dt/Math.max(topSpeed,1));
    if(!forward&&!strafe){player.vx*=Math.exp(-7*dt);player.vz*=Math.exp(-7*dt);}
    player.x+=player.vx*dt;player.z+=player.vz*dt;
    if(forward||strafe)player.yaw=Math.atan2(player.vx,player.vz);
    if(keys[' ']&&player.onGround){player.vy=7.1;player.onGround=false;createBurst(player.x,player.z,FORM_COLORS[state.affinity]||0xc9b477,4);}
    const wasAirborne=!player.onGround;player.vy-=19.5*dt;player.y=(player.y||0)+player.vy*dt;if(player.y<=0){player.y=0;if(wasAirborne&&player.vy< -3)createBurst(player.x,player.z,0x9b9a78,5);player.vy=0;player.onGround=true;}
    if(keys.shift&&player.stamina>0&&(forward||strafe))player.stamina=Math.max(0,player.stamina-24*dt);
    const worldLimit=(WORLD_PLACES[zoneId]?.size||240)/2-8;player.x=THREE.MathUtils.clamp(player.x,-worldLimit,worldLimit);player.z=THREE.MathUtils.clamp(player.z,-worldLimit,worldLimit);
    playerGroup.position.set(player.x,player.y+(player.onGround?Math.sin(performance.now()*.004)*.035:0),player.z);
    const walking=!!(forward||strafe),walkPhase=performance.now()*.012,swing=walking?.48:Math.sin(performance.now()*.002)*.025;
    if(walking&&player.onGround){player.stepTimer=(player.stepTimer||0)+dt;if(player.stepTimer>.34){player.stepTimer=0;createBurst(player.x,player.z,0x9b9a78,2);}}playerGroup.rotation.y=player.yaw;
    (playerGroup.userData.animatedLegs||[]).forEach((limb,i)=>{limb.rotation.x=Math.sin(walkPhase+(i?Math.PI:0))*swing;});
    (playerGroup.userData.animatedArms||[]).forEach((limb,i)=>{limb.rotation.x=-Math.sin(walkPhase+(i?Math.PI:0))*swing*.72;});
    if(playerAura){playerAura.visible=player.aura;playerAura.rotation.z=performance.now()*.0004;}
    // Distinct enemy telegraphs and movesets: players can read a tell and dodge instead of trading damage.
    for(const e of enemies){
      e.attackCd-=dt;e.hit=Math.max(0,e.hit-dt);e.phase+=dt*2;const dx=player.x-e.x,dz=player.z-e.z,d=Math.hypot(dx,dz)||.001;
      e.group.position.y=(e.kind==='wisp'||e.kind==='hawk'||e.kind==='oracle')?.3+Math.sin(e.phase*1.7)*.35:Math.sin(e.phase)*.045;
      if(e.windup>0){e.windup-=dt;if(e.windup<=0){
        if(e.moveset==='storm-dive'){e.x+=dx/d*5;e.z+=dz/d*5;createBurst(e.x,e.z,0x8fd9ed,14);if(Math.hypot(player.x-e.x,player.z-e.z)<4)damagePlayer(e.dmg*1.35);}
        else if(e.moveset==='shield-crush'){createWarningRing(e.x,e.z,0xb2c5d8,5);if(d<5)damagePlayer(e.dmg*1.5);}
        else if(e.moveset==='venom-sigil'){createWarningRing(player.x,player.z,0x9fca60,3.5);if(d<3.5)damagePlayer(e.dmg*.9);}
        else if(e.moveset==='rift-blink'){e.x=player.x+Math.cos(e.phase)*3.5;e.z=player.z+Math.sin(e.phase)*3.5;if(Math.hypot(player.x-e.x,player.z-e.z)<4)damagePlayer(e.dmg);createBurst(e.x,e.z,0xa68ce5,12);}
        else if(e.moveset==='wind-feint'){const side=Math.sin(e.phase)>=0?1:-1;e.x+=(-dz/d)*side*4.2;e.z+=(dx/d)*side*4.2;createBurst(e.x,e.z,0xa8d7df,10);if(Math.hypot(player.x-e.x,player.z-e.z)<3.5)damagePlayer(e.dmg*1.15);}
        else {if(d<(e.ranged?12:3.2))damagePlayer(e.dmg*(e.hexUntil>performance.now()?.55:1));createBurst(e.x,e.z,e.color,9);}
        e.attackCd=e.moveset==='adaptive-warden'?2.0:2.5;
      }}else if(e.attackCd<=0&&d<(e.moveset==='venom-sigil'?14:e.moveset==='shield-crush'?6:e.ranged?12:4.5)){
        e.windup=e.moveset==='shield-crush'?1.0:e.moveset==='storm-dive'?.62:e.moveset==='riposte'?.8:e.moveset==='rift-blink'?.5:e.moveset==='wind-feint'?.42:.72;
        createWarningRing(e.x,e.z,e.color,e.moveset==='shield-crush'?4.8:2.4);
      }
      if(e.windup<=0&&d>2.4&&(!e.ranged||d>8)){const speed=(e.moveset==='storm-dive'?e.speed*1.15:e.speed)*(e.hexUntil>performance.now()?.65:1);e.x+=dx/d*speed*dt;e.z+=dz/d*speed*dt;}
      e.group.position.x=e.x;e.group.position.z=e.z;e.group.rotation.y=Math.atan2(-dx,-dz);if(e.group.userData.healthBar)e.group.userData.healthBar.lookAt(camera.position);
      if(e.hit>0)e.group.scale.setScalar(1+e.hit*.18);else e.group.scale.setScalar(1+Math.sin(e.phase)*.025);
    }
    for(const n of npcs){n.phase+=dt;n.group.position.y=Math.sin(n.phase*1.3)*.035;if(n.leftArm)n.leftArm.rotation.z=Math.sin(n.phase)*.09;if(n.rightArm)n.rightArm.rotation.z=-Math.sin(n.phase)*.09;if(n.marker)n.marker.position.y=(n.kind==='secret'||n.kind==='plinth'?2.35:2.65)+Math.sin(n.phase*1.8)*.13;}if(worldRoot)worldRoot.children.forEach(o=>{if(o.userData.float){o.userData.phase=(o.userData.phase||0)+dt;o.rotation.y+=dt*.42;o.position.y=(o.userData.baseY||0)+Math.sin(o.userData.phase*1.6)*.18;}})
    updateTimedEvents(dt);
    state.playSeconds=(state.playSeconds||0)+dt;
    player.x=THREE.MathUtils.clamp(player.x,-(WORLD_PLACES[zoneId].size/2-8),WORLD_PLACES[zoneId].size/2-8);player.z=THREE.MathUtils.clamp(player.z,-(WORLD_PLACES[zoneId].size/2-8),WORLD_PLACES[zoneId].size/2-8);
    // Projectiles.
    for(let i=projectiles.length-1;i>=0;i--){const p=projectiles[i];
      if(['Homing','Magnet','Lure','Seeking'].includes(p.behavior)&&enemies.length){const target=enemies.slice().sort((a,b)=>p.mesh.position.distanceTo(new THREE.Vector3(a.x,1.1,a.z))-p.mesh.position.distanceTo(new THREE.Vector3(b.x,1.1,b.z)))[0];if(target){const desired=new THREE.Vector3(target.x-p.mesh.position.x,1.1-p.mesh.position.y,target.z-p.mesh.position.z).normalize().multiplyScalar(p.speed||14);p.velocity.lerp(desired,Math.min(1,dt*2.8));}}
      p.mesh.position.addScaledVector(p.velocity,dt);p.mesh.rotation.x+=dt*2.3;p.mesh.rotation.y+=dt*3.1;p.glow.position.copy(p.mesh.position);p.life-=dt;let collided=false;
      for(const e of enemies.slice()){
        if(!p.hitEnemies?.includes(e)&&p.mesh.position.distanceTo(new THREE.Vector3(e.x,1.1,e.z))<1.15){
          p.hitEnemies=p.hitEnemies||[];p.hitEnemies.push(e);damageEnemy(e,p.damage,p.source||'magic');createBurst(p.mesh.position.x,p.mesh.position.z,FORM_COLORS[p.form]||FORM_COLORS.Thermal,5);collided=true;
          if(['Chain','Bounce','Branch','Cascade','Link'].includes(p.behavior)&&p.chainHits<2){const next=enemies.filter(v=>v!==e).sort((a,b)=>Math.hypot(a.x-e.x,a.z-e.z)-Math.hypot(b.x-e.x,b.z-e.z))[0];if(next&&Math.hypot(next.x-e.x,next.z-e.z)<7){damageEnemy(next,Math.round(p.damage*.62),'magic');createWarningRing(next.x,next.z,FORM_COLORS[p.form]||FORM_COLORS.Thermal,1.6);p.chainHits++;}}
          if(['Split','Scatter'].includes(p.behavior)&&!p.didSplit){p.didSplit=true;for(const spread of [-.24,.24]){const v=p.velocity.clone().applyAxisAngle(new THREE.Vector3(0,1,0),spread);const m=mesh(new THREE.IcosahedronGeometry(.13,1),new THREE.MeshBasicMaterial({color:FORM_COLORS[p.form]||FORM_COLORS.Thermal}),p.mesh.position.toArray());const g=mesh(new THREE.IcosahedronGeometry(.2,1),new THREE.MeshBasicMaterial({color:FORM_COLORS[p.form]||FORM_COLORS.Thermal,transparent:true,opacity:.16}),p.mesh.position.toArray());scene.add(m);scene.add(g);projectiles.push({mesh:m,glow:g,velocity:v,speed:p.speed||14,life:.9,damage:Math.round(p.damage*.42),form:p.form,behavior:'Direct',shape:'Bolt',pierce:false,hitEnemies:[],chainHits:0,didSplit:true});}}
          if(!p.pierce)break;
        }
      }
      if(p.life<=0||collided&&!p.pierce){scene.remove(p.mesh);scene.remove(p.glow);disposeTree(p.mesh);disposeTree(p.glow);projectiles.splice(i,1)}
    }
    for(let i=effects.length-1;i>=0;i--){const e=effects[i];e.life-=dt;if(e.velocity){e.mesh.position.addScaledVector(e.velocity,dt);e.velocity.y-=3*dt;e.mesh.material.opacity=Math.max(0,e.life)}else e.mesh.material.opacity=Math.max(0,e.life/.22);if(e.life<=0){scene.remove(e.mesh);disposeTree(e.mesh);effects.splice(i,1)}}
    updateCamera(dt);
    const nearest=nearestNpc();$('interact-hint').textContent=nearest&&nearest.d<5.2?`E · Speak to ${nearest.name}`:'WASD move · J action · Q spell · E interact · drag to orbit';$('world-target').textContent=nearest&&nearest.d<5.2?`Near ${nearest.name}`:(state.activeEvent&&state.activeEvent.place===zoneId?`EVENT · ${state.activeEvent.name}`:enemies.length?`${enemies.length} creatures nearby`:'Explore the region');
    updateUI(false);
  }
  function updateCamera(dt){if(!camera||!playerGroup)return;const target=new THREE.Vector3(player.x,1.7+(player.y||0)*.45,player.z);const horizontal=Math.cos(cameraPitch)*cameraDistance;const offset=new THREE.Vector3(Math.sin(cameraYaw)*horizontal,Math.sin(cameraPitch)*cameraDistance+2.0,Math.cos(cameraYaw)*horizontal);camera.position.lerp(target.clone().add(offset),Math.min(1,dt?dt*6:1));camera.lookAt(target);}

  function nearestNpc(){if(!npcs.length)return null;return npcs.map(n=>({...n,d:Math.hypot(n.x-player.x,n.z-player.z)})).sort((a,b)=>a.d-b.d)[0]}
  function interact(){if(!state.created)return;const n=nearestNpc();if(!n||n.d>5.2){toast('Move closer to a person, notice, relic or city character.');return;}openNpcDialog(n)}
  function openNpcDialog(n){
    if(n.kind==='board'){questJournalDialog();return;}
    if(n.kind==='plinth'){archivePlinthDialog(n);return;}
    if(n.kind==='healer'){openModal(`<div class="eyebrow">${n.title}</div><h2>${n.name}</h2><p>${n.quote}</p><p class="muted">${n.lore}</p><div class="actions"><button class="btn" id="npc-close">LEAVE</button><button class="btn primary" id="npc-heal">RESTORE · 8 GOLD</button></div>`);$('npc-close').onclick=closeModal;$('npc-heal').onclick=()=>{if(state.gold<8)return toast('You need 8 gold.');state.gold-=8;heal();closeModal();};return;}
    if(n.kind==='keeper'&&state.mainQuestStep===0){openModal(`<div class="eyebrow">${n.title}</div><h2>${n.name}</h2><p>${n.quote}</p><p class="muted">${n.lore}</p><p>“The first lesson is not power. It is structure. Bring a valid Tier 1 spell back to me.”</p><div class="actions"><button class="btn" id="npc-close">LATER</button><button class="btn primary" id="npc-main">ACCEPT MAIN QUEST</button></div>`);$('npc-close').onclick=closeModal;$('npc-main').onclick=()=>{state.mainQuestStep=1;state.quest=1;closeModal();toast('Main quest accepted · A Spark of Understanding');updateUI();save()};return;}
    if(n.kind==='smith'){openModal(`<div class="eyebrow">${n.title}</div><h2>${n.name}</h2><p>${n.quote}</p><p class="muted">${n.lore}</p><div class="actions"><button class="btn" id="npc-close">LEAVE</button>${n.moveset?'<button class="btn" id="npc-challenge">CHALLENGE TO SPAR</button>':''}<button class="btn primary" id="npc-smith">VISIT THE FORGE</button></div>`);$('npc-close').onclick=closeModal;$('npc-smith').onclick=()=>{closeModal();smithDialog()};if($('npc-challenge'))$('npc-challenge').onclick=()=>{closeModal();startNpcChallenge(n)};return;}
    const questButtons=(n.quests||[]).map(id=>{const q=QUEST_DEFS[id];if(!q)return '';const completed=(state.completedQuests||[]).includes(id);const active=state.sideQuests?.[id]?.accepted;const secret=q.kind==='Secret';const label=completed?'COMPLETED':secret?'INVESTIGATE':active?'TRACK QUEST':'ACCEPT QUEST';return `<button class="choice" data-quest-id="${id}" data-secret="${secret?'1':'0'}" ${completed?'disabled':''}><b>${q.title}</b><small>${q.description}</small><small>${label}</small></button>`}).join('');
    const challenge=n.moveset?`<button class="btn primary" id="npc-challenge">CHALLENGE TO SPAR</button>`:'';
    openModal(`<div class="eyebrow">${n.title} · ${WORLD_PLACES[zoneId].name.toUpperCase()}</div><h2>${n.name}</h2><p>${n.quote}</p><p class="muted">${n.lore}</p>${n.moveset?`<div class="recipe-preview"><b>Combat style</b><small>${n.moveset}</small></div>`:''}${questButtons?`<div class="npc-quest-list">${questButtons}</div>`:''}<div class="actions"><button class="btn" id="npc-close">LEAVE</button>${challenge}<button class="btn primary" id="npc-codex">ASK ABOUT RUNES</button></div>`);
    $('npc-close').onclick=closeModal;$('npc-codex').onclick=()=>{closeModal();showCodexDialog('')};
    document.querySelectorAll('[data-quest-id]').forEach(b=>b.onclick=()=>{if(b.dataset.secret==='1')discoverSecret(b.dataset.questId);else acceptQuest(b.dataset.questId);closeModal()});
    if($('npc-challenge'))$('npc-challenge').onclick=()=>{closeModal();startNpcChallenge(n)};
  }
  function archivePlinthDialog(n){
    const read=(state.archivePlinths||[]).includes(n.name);openModal(`<div class="eyebrow">HOLLOW ARCHIVE · MEMORY PLINTH</div><h2>${n.name}</h2><p>${n.quote}</p><p class="muted">${n.lore}</p><div class="recipe-preview"><b>Memory fragments</b><small>${(state.archivePlinths||[]).length} / 3 read</small></div><div class="actions"><button class="btn" id="plinth-close">LEAVE</button><button class="btn primary" id="plinth-read" ${read?'disabled':''}>${read?'MEMORY RECOVERED':'READ MEMORY'}</button></div>`);
    $('plinth-close').onclick=closeModal;$('plinth-read').onclick=()=>{state.archivePlinths=state.archivePlinths||[];if(!state.archivePlinths.includes(n.name))state.archivePlinths.push(n.name);if(state.archivePlinths.length>=3){state.archiveLoreRead=true;toast('Three memories restored. The Hollow Warden stirs.');if(!enemies.some(e=>e.name==='Hollow Warden'))createEnemy(ENEMY_TYPES.find(t=>t.name==='Hollow Warden'),12,-58);}else toast(`Archive memory recovered · ${state.archivePlinths.length} / 3`);closeModal();save();};
  }
  function acceptQuest(id){const q=QUEST_DEFS[id];if(!q)return;if((state.completedQuests||[]).includes(id))return toast('That request is already complete.');state.sideQuests=state.sideQuests||{};state.sideQuests[id]=state.sideQuests[id]||{accepted:true,progress:0,counts:{}};state.sideQuests[id].accepted=true;toast(`Quest accepted · ${q.title}`);save();}
  function discoverSecret(id){state.secretMissions=state.secretMissions||{};if(state.secretMissions[id])return toast('You have already investigated this secret.');state.secretMissions[id]=true;completeQuest(id);}
  function startNpcChallenge(n){const profile=n.moveset==='storm-dive'?ENEMY_TYPES.find(t=>t.name==='Tempest Alpha'):n.moveset==='shield-crush'?ENEMY_TYPES.find(t=>t.name==='Deepforge Sentinel'):n.moveset==='venom-sigil'?ENEMY_TYPES.find(t=>t.name==='Marsh Oracle'):n.moveset==='rift-blink'?ENEMY_TYPES.find(t=>t.name==='Rift Stalker'):ENEMY_TYPES.find(t=>t.name==='Ashen Duelist');const type={...profile,name:`${n.name} · Sparring Trial`,boss:false,hp:Math.round(profile.hp*.55),dmg:Math.round(profile.dmg*.55),xp:55,gold:0,moveset:n.moveset||profile.moveset,isSpar:true,zone:zoneId};createEnemy(type,player.x+9,player.z+6);toast(`${n.name} steps forward. Learn the rhythm of their ${profile.moveset} style.`)}
  function keeperDialog(){
    if(state.quest===0){openModal(`<div class="eyebrow">SPELLFORGE KEEPER</div><h2>Magic is a language.</h2><p>Runes are its letters. A form gives a spell its nature, an element gives it identity, and a shape decides how it travels. A spell is not powerful because it is loud; it is powerful because every part agrees.</p><p>Use the Spellforge to shape a Tier 1 creation spell, then return to me.</p><div class="actions"><button class="btn primary" id="accept">I'LL LEARN</button></div>`);$('accept').onclick=()=>{state.quest=1;closeModal();updateUI();save();toast('Quest updated: forge your first spell.')};}
    else if(state.quest===1&&!state.spellForged){openModal(`<div class="eyebrow">SPELLFORGE KEEPER</div><h2>Have you shaped a spell?</h2><p>Open the Spellforge and choose a form, an element, a shape and a behaviour. The first recipe is Tier 1.</p><div class="actions"><button class="btn" id="close-keeper">CLOSE</button><button class="btn primary" id="go-forge">OPEN SPELLFORGE</button></div>`);$('close-keeper').onclick=closeModal;$('go-forge').onclick=()=>{closeModal();showForge()};}
    else{openModal(`<div class="eyebrow">SPELLFORGE KEEPER</div><h2>The first spark is yours.</h2><p>Take your knowledge into the wilds. Ashen Ruins, Mirewood and Windcliff each hold a different elemental lesson. Defeat three creatures and return to the board.</p><div class="actions"><button class="btn primary" id="ok-keeper">UNDERSTOOD</button></div>`);$('ok-keeper').onclick=closeModal;}
  }
  function smithDialog(){openModal(`<div class="eyebrow">DWARF SMITH</div><h2>Simple gear. Honest craft.</h2><p>I can tune your class focus for 30 gold. It will increase your discipline action power.</p><div class="recipe-preview"><b>Focus tuning</b><small>+6 action power · Cost: 30 gold · Current: ${state.gold} gold</small></div><div class="actions"><button class="btn" id="smith-later">LATER</button><button class="btn primary" id="smith-buy" ${state.gold<30?'disabled':''}>TEMPER</button></div>`);$('smith-later').onclick=closeModal;$('smith-buy').onclick=()=>{if(state.gold>=30){state.gold-=30;state.actionPower+=6;toast('Your class focus has been tuned.');updateUI();save()}closeModal()}}
  function heal(){player.hp=player.maxHp;player.mana=player.maxMana;player.stamina=player.maxStamina;toast('The healer restores your strength.');updateUI();save()}
  function questDialog(){openModal(`<div class="eyebrow">TOWN NOTICEBOARD</div><h2>Requests from the frontier</h2><p><b>1. A Spark of Understanding</b><br>Meet the Keeper, forge a spell and defeat three creatures.</p><p><b>2. Trouble in the Ruins</b><br>Explore Ashen Ruins and defeat the Cinder Matron to recover a Codex shard.</p><p><b>Progress:</b> ${state.kills} creatures defeated · ${state.shard?'Codex shard recovered':'first shard outstanding'}</p><div class="actions"><button class="btn primary" id="close-board">CLOSE</button></div>`);$('close-board').onclick=closeModal}
  function questJournalDialog(){
    const main=[...Object.entries(QUEST_DEFS).filter(([id,q])=>q.kind==='Main')],others=Object.entries(QUEST_DEFS).filter(([id,q])=>q.kind!=='Main');
    const card=([id,q])=>{const e=state.sideQuests?.[id]||{},done=(state.completedQuests||[]).includes(id)||e.completed;return `<div class="recipe-preview"><div class="quest-card-top"><b>${q.title}</b><span>${q.kind}${done?' · COMPLETE':e.accepted?' · ACTIVE':' · AVAILABLE'}</span></div><small>${q.description}</small><small>${q.objective||'Speak with the character who posted this mission.'}</small>${e.accepted&&!done?`<small>Progress: ${e.progress||0} / ${q.count||1}</small>`:''}</div>`};
    openModal(`<div class="eyebrow">FIELD JOURNAL</div><h2>Stories written on the road</h2><p>Main story: ${state.mainQuestStep||0} / 5 · Side missions completed: ${(state.completedQuests||[]).filter(x=>QUEST_DEFS[x]?.kind==='Side').length} · Secrets found: ${(state.completedQuests||[]).filter(x=>QUEST_DEFS[x]?.kind==='Secret').length}</p><h3>Main story</h3>${main.map(card).join('')}<h3>Side requests & secrets</h3>${others.map(card).join('')}<div class="actions"><button class="btn primary" id="journal-close">CLOSE JOURNAL</button></div>`);$('journal-close').onclick=closeModal;
  }
  function completeMainQuest(){if(state.mainQuestStep===1&&state.spellForged){state.mainQuestStep=2;state.quest=2;toast('Main quest updated · Prove your spell in the wild.');}else if(state.mainQuestStep===2&&state.mainQuestKills>=3){state.mainQuestStep=3;state.quest=3;toast('Main quest updated · Ashen Ruins await.');}save();updateUI(false)}
  function updateTimedEvents(dt){
    if(!state.created)return;state.eventClock=(state.eventClock||0)+dt;
    if(state.activeEvent){state.activeEvent.remaining-=dt;if(state.activeEvent.remaining<=0){const expired=state.activeEvent;enemies.filter(e=>e.eventId===expired.id).forEach(e=>{scene.remove(e.group);disposeTree(e.group);enemies=enemies.filter(v=>v!==e)});toast(`The ${expired.name} event has ended.`);state.activeEvent=null;eventSpawnedFor='';}}
    if(!state.activeEvent&&state.eventClock>=EVENT_INTERVAL_SECONDS){state.eventClock=0;state.eventSequence=(state.eventSequence||0)+1;const idx=(state.eventSequence-1)%TIMED_EVENTS.length;const ev=TIMED_EVENTS[idx];state.activeEvent={...ev,duration:ev.duration||EVENT_DURATION_SECONDS,remaining:ev.duration||EVENT_DURATION_SECONDS};toast(`WORLD EVENT · ${ev.name}: ${ev.description}`);if(zoneId===ev.place)spawnTimedEventEnemy();save();}
  }
  function spawnTimedEventEnemy(){if(!state.activeEvent||eventSpawnedFor===state.activeEvent.id||!rendererReady)return;const ev=state.activeEvent;const type=ENEMY_TYPES.find(e=>slugKey(e.name)===ev.enemy)||ENEMY_TYPES.find(e=>e.id===ev.enemy);if(type){createEnemy({...type,hp:Math.round(type.hp*1.25),xp:Math.round(type.xp*1.5),name:`${ev.name} · ${type.name}`,boss:true,eventId:ev.id},player.x+18,player.z-16,{eventId:ev.id});eventSpawnedFor=ev.id;}}
  function characterSlotsDialog(){
    const slots=readSlots();const html=slots.map((slot,i)=>`<button class="choice slot-choice ${i===activeSlot?'selected':''}" data-slot="${i}"><b>SLOT ${i+1} · ${slot?.name||'EMPTY'}</b><small>${slot?.created?`${slot.data.race||'Human'} · ${slot.data.class||'Mage'} · Level ${slot.data.level||1} · ${slot.data.zone||'hub'}`:'No adventurer saved here'}</small><small>${slot?.updatedAt?new Date(slot.updatedAt).toLocaleString():'Available for a new character'}</small></button>`).join('');
    openModal(`<div class="eyebrow">ADVENTURER ARCHIVE · 3 CHARACTER SLOTS</div><h2>Choose a journey</h2><p>Each slot has its own autosave. Switching characters saves the current one before loading another.</p><div class="slot-grid">${html}</div><div class="actions"><button class="btn" id="slots-close">CLOSE</button></div>`);$('slots-close').onclick=closeModal;document.querySelectorAll('[data-slot]').forEach(b=>b.onclick=()=>switchCharacterSlot(Number(b.dataset.slot)));
  }
  function switchCharacterSlot(index){if(index<0||index>=SLOT_COUNT)return;save(true);activeSlot=index;localStorage.setItem(ACTIVE_SLOT_KEY,String(index));const slot=readSlots()[index];state=slot?.data?slot.data:freshState();restorePlayer(state);if(!RACES[state.race])state.race='Human';if(!WORLD_PLACES[state.zone])state.zone='hub';closeModal();if(rendererReady){createZone(state.zone);makePlayer();mountRendererInCreator(false)}updateUI(false);if(!state.created){openCharacterCreator();}else{creatorMode='edit';creatorOpen=false;$('creator-overlay').classList.add('hidden');}toast(`Character slot ${index+1} loaded.`);save(true)}
  function inventoryDialog(){
    if(!state.created)return toast('Create or select an adventurer first.');ensureInventory();
    const rows=state.inventory.map((item,i)=>`<div class="inventory-item"><div><b>${item.name}</b><small>${item.type.toUpperCase()} · ${item.rarity||'Common'} · ${item.description||''}</small></div><span>${item.equipped?'EQUIPPED':`×${item.quantity||1}`}</span>${item.type==='weapon'||item.type==='armour'?`<button class="btn small" data-equip="${i}">${item.equipped?'EQUIPPED':'EQUIP'}</button>`:''}</div>`).join('');
    openModal(`<div class="eyebrow">ADVENTURER PACK</div><h2>${state.name} · Inventory</h2><p>Your class starter kit is stored here. Equip a weapon or armour piece; equipment is saved with this character slot.</p><div class="inventory-list">${rows||'<p>Your pack is empty.</p>'}</div><div class="recipe-preview"><b>Equipped</b><small>Weapon: ${state.equipment.weapon||'None'} · Armour: ${state.equipment.armour||'None'}</small></div><div class="actions"><button class="btn primary" id="inventory-close">CLOSE PACK</button></div>`);
    $('inventory-close').onclick=closeModal;document.querySelectorAll('[data-equip]').forEach(b=>b.onclick=()=>{const item=state.inventory[Number(b.dataset.equip)];if(!item)return;state.inventory.forEach(v=>{if(v.type===item.type)v.equipped=false});item.equipped=true;state.equipment[item.type]=item.name;save();inventoryDialog();toast(`${item.name} equipped.`)});
  }
  function showMainMenu(){
    keys={};$('main-menu').classList.remove('hidden');$('main-menu-slot').textContent=state.created?`Selected: ${state.name} · ${state.class} · Level ${state.level}`:`Selected slot ${activeSlot+1} · No character yet`;
  }
  function playSelectedCharacter(){
    $('main-menu').classList.add('hidden');
    if(!state.created){openCharacterCreator();return;}
    creatorOpen=false;$('creator-overlay').classList.add('hidden');if(rendererReady){createZone(state.zone||'hub');makePlayer();mountRendererInCreator(false);updateCamera(0);}updateUI(false);toast(`Welcome back, ${state.name}.`);
  }
  function customizeFromMenu(){
    const slots=readSlots();const choices=slots.map((slot,i)=>`<button class="choice slot-choice ${i===activeSlot?'selected':''}" data-custom-slot="${i}"><b>SLOT ${i+1} · ${slot?.name||'EMPTY'}</b><small>${slot?.created?`${slot.data.race||'Human'} · ${slot.data.class||'Mage'} · Level ${slot.data.level||1}`:'Create a new character in this slot'}</small></button>`).join('');
    openModal(`<div class="eyebrow">CHARACTER SELECT</div><h2>Choose a character to customize</h2><p>Each slot has independent progress and autosaves. Choose a saved character to edit its appearance, class and talents, or start a new character in an empty slot.</p><div class="slot-grid">${choices}</div><div class="actions"><button class="btn" id="customize-cancel">CANCEL</button></div>`);
    $('customize-cancel').onclick=closeModal;document.querySelectorAll('[data-custom-slot]').forEach(b=>b.onclick=()=>{const index=Number(b.dataset.customSlot);if(state.created)save(true);activeSlot=index;localStorage.setItem(ACTIVE_SLOT_KEY,String(index));const slot=readSlots()[index];state=slot?.data?slot.data:freshState();restorePlayer(state);ensureInventory();closeModal();$('main-menu').classList.add('hidden');creatorMode=state.created?'edit':'new';openCharacterCreator();});
  }
  function showCodexDialog(query=''){
    if(!runeCodex){openModal(`<div class="eyebrow">CODEX OF ALL KNOWLEDGE</div><h2>Loading the rune alphabet…</h2><p>The 504-rune codex is being read. Check that rune-codex.json is alongside the game files.</p><div class="actions"><button class="btn" id="codex-retry">RETRY</button><button class="btn primary" id="codex-close">CLOSE</button></div>`);$('codex-retry').onclick=()=>{loadRuneCodex().then(()=>showCodexDialog(''))};$('codex-close').onclick=closeModal;return;}
    const family=$('codex-family')?.value||'All';const q=(query||$('codex-search')?.value||'').toLowerCase();const list=runeCodex.runes.filter(r=>(family==='All'||r.fam===family)&&(!q||`${r.name} ${r.fam} ${r.meaning} ${r.rule}`.toLowerCase().includes(q)));
    const families=['All',...new Set(runeCodex.runes.map(r=>r.fam))].sort((a,b)=>a==='All'?-1:a.localeCompare(b));
    const rows=list.map(r=>`<div class="rune-row"><span class="rune-id">${r.n}</span><div><b>${r.name}</b><small>${r.fam} · ${r.meaning}</small><small>${r.rule}</small></div><span class="rune-cost">${r.a||0} / ×${r.m||1}</span></div>`).join('');
    openModal(`<div class="eyebrow">CODEX OF ALL KNOWLEDGE · FULL REFERENCE</div><h2>${runeCodex.counts.runes} runes · ${runeCodex.counts.creation} creation recipes</h2><p>Browse the exact rune names, families, meanings and rules from the Rune Codex. Tier 1–3 recipes are used by the current Spellforge; higher rune systems remain reference material until their progression gates are implemented.</p><div class="codex-toolbar"><input id="codex-search" placeholder="Search name, meaning or rule…" value="${q.replace(/"/g,'&quot;')}"><select id="codex-family">${families.map(f=>`<option ${f===family?'selected':''}>${f}</option>`).join('')}</select></div><div class="rune-list">${rows||'<p class="muted">No runes match that search.</p>'}</div><h3>Destruction Codex · ${runeCodex.counts.destruction} sealed spells</h3><p>${runeCodex.destructionSpells.map(d=>`${d[0]} (${d[2]} mana · ${d[3]}s) — ${d[4]}`).join('<br>')}</p><h3>Energy Codex · the five forms</h3><p>Thermal: Flame, Frost, Magma, Steam, Ember. Kinetic: Gale, Tide, Impact, Sonic, Quake. Electromagnetic: Lightning, Radiance, Magnetism, Plasma, Spectrum. Gravitational: Stone, Metal, Gravity, Levitation, Singularity. Chemical: Acid, Toxin, Verdant, Volatile, Rust.</p><p>The three general branches are Creation, Destruction and Support; Dragons also access Draconic Arts. Tier 1–2 select one primary form or element. Tier 3+ blends a 60% primary with a 40% influence relation, using the form ring, opposition and conflict rules.</p><p><b>Mana:</b> c = (tier² + 3·tier − 4) / 2; Mana = e^c × N, where N = (1 + additive rune sum) × multiplier rune product × conflict factor.</p><p><b>Cast time:</b> base = 0.3 × 2.5^(tier−1); cast = base × (1 + 0.15 ln N) × Control factor. <b>Spell power budget:</b> e² divided across Potency, Reach, Velocity, Duration and Cunning. The Rune Codex list and recipe data are the generated source catalogue; some high-tier effects remain progression/reference content in this playable slice.</p><div class="actions"><a class="btn" href="./energy-codex.html" target="_blank" rel="noopener">FULL ENERGY CODEX ↗</a><a class="btn" href="./rune-codex.html" target="_blank" rel="noopener">RUNE CODEX SOURCE ↗</a><button class="btn primary" id="codex-close">CLOSE CODEX</button></div>`);
    $('codex-close').onclick=closeModal;$('codex-search').oninput=e=>showCodexDialog(e.target.value);$('codex-family').onchange=()=>showCodexDialog($('codex-search').value);
  }
  async function loadRuneCodex(){try{const response=await fetch('./rune-codex.json',{cache:'no-cache'});if(!response.ok)throw new Error(`HTTP ${response.status}`);const data=await response.json();if(!Array.isArray(data.runes)||data.runes.length!==504)throw new Error('Codex integrity check failed');runeCodex=data;return true;}catch(e){console.warn('Rune Codex unavailable',e);runeCodex=null;return false}}
  function showForge(){
    if(!state.created)return;
    if(!runeCodex){loadRuneCodex().then(()=>showForge());toast('Opening the Rune Codex…');return;}
    const maxTier=Math.min(3,1+Math.floor(Math.max(0,(state.level||1)-1)/5));
    const recipes=runeCodex.creationSpells.filter(r=>r.t<=maxTier);
    const opts=recipes.map((r,i)=>`<option value="${i}">${r.name} · Tier ${r.t} · ${Number(r.mana).toFixed(1)} mana · ${Number(r.cast).toFixed(2)}s</option>`).join('');
    openModal(`<div class="eyebrow">SPELLFORGE · FULL CREATION CATALOGUE</div><h2>Inscribe a spell from the Rune Codex.</h2><p>The recipe list is generated from the actual 500 creation recipes. Your current level unlocks recipes through Tier ${maxTier}. Exact rune line, mana requirement, cast time and power profile are shown before inscription.</p><label class="field"><span>CREATION RECIPE</span><select id="forge-recipe">${opts}</select></label><div class="recipe-preview" id="forge-recipe-preview"></div><label class="field"><span>RECIPE SEARCH</span><input id="forge-search" placeholder="Search spell name, element or shape"></label><div class="actions"><button class="btn" id="forge-codex">OPEN FULL RUNE CODEX</button><button class="btn" id="forge-cancel">CANCEL</button><button class="btn primary" id="forge-inscribe">INSCRIBE RECIPE</button></div>`);
    const select=$('forge-recipe');function updateRecipe(){const r=recipes[Number(select.value)]||recipes[0];const runes=r.runes.map(x=>`${x.n} ${x.name}`).join(' → ');$('forge-recipe-preview').innerHTML=`<b>${r.name}</b><small>Tier ${r.t} · Rune count ${r.runes.length} · Multiplier N=${Number(r.N).toFixed(3)}</small><small>Mana ${Number(r.mana).toFixed(2)} · Cast ${Number(r.cast).toFixed(2)} seconds</small><small>Power [Potency, Reach, Velocity, Duration, Cunning]: ${r.pts.map(x=>Number(x).toFixed(2)).join(' / ')}</small><small>Line: ${runes}</small>`;}
    select.onchange=updateRecipe;updateRecipe();$('forge-cancel').onclick=closeModal;$('forge-codex').onclick=()=>showCodexDialog('');$('forge-search').oninput=()=>{const q=$('forge-search').value.toLowerCase();const found=recipes.findIndex(r=>r.name.toLowerCase().includes(q)||r.runes.some(x=>x.name.toLowerCase().includes(q)));if(found>=0){select.value=String(found);updateRecipe()}};
    $('forge-inscribe').onclick=()=>{const r=recipes[Number(select.value)]||recipes[0];const tier=r.t;const formRune=r.runes.find(x=>x.fam==='Form');const primaryRune=r.runes.find(x=>x.fam==='Element'||x.fam==='Greater');const shapeRune=r.runes.find(x=>x.fam==='Shape');const behaviorRune=r.runes.find(x=>x.fam==='Behavior');const element=primaryRune?.name?.replace(/^Greater /,'')||ELEMENTS[formRune?.name||state.affinity][0];const form=formRune?.name||FORM_ELEMENT[element]||state.affinity||'Thermal';const mana=Math.max(1,Number(r.mana)||14);const damage=Math.max(14,Math.round(20+Number(r.pts?.[0]||.3)*30+(tier-1)*18));if(player.mana<mana){toast(`Not enough mana. This recipe costs ${mana.toFixed(1)}; current mana is ${Math.floor(player.mana)}.`);return;}state.spell={name:r.name,element,form,shape:shapeRune?.name||'Bolt',behavior:behaviorRune?.name||'Direct',tier,damage,mana,cast:Number(r.cast)||.3,multiplier:Number(r.N)||1,powerProfile:r.pts,runes:r.runes.map(x=>({id:x.n,name:x.name,family:x.fam}))};state.spellForged=true;if(state.mainQuestStep===1){state.mainQuestStep=2;state.quest=2;if(!state.completedQuests.includes('main-spark')){state.completedQuests.push('main-spark');completeQuestReward('main-spark');toast('Main quest complete · A Spark of Understanding · +25 gold and +45 XP');}}const markMission=state.sideQuests?.['side-inscription'];if(markMission?.accepted&&!markMission.completed&&tier>=2&&r.runes.some(v=>v.fam==='Mark'))completeQuest('side-inscription');closeModal();updateUI();save();toast(`${r.name} inscribed · ${r.runes.length} runes in sequence.`)};
  }
  function showZoneMap(){
    updateUnlocks();const layout={hub:[11,50],ashen:[34,24],mire:[34,51],wind:[34,78],emberwatch:[60,20],mirehaven:[60,50],skyreach:[60,80],deepforge:[82,28],archive:[84,68]};
    const links=[['hub','ashen'],['hub','mire'],['hub','wind'],['ashen','emberwatch'],['mire','mirehaven'],['wind','skyreach'],['emberwatch','deepforge'],['deepforge','archive'],['emberwatch','archive']];
    const lines=links.map(([a,b])=>{const A=layout[a],B=layout[b];return `<path d="M ${A[0]*8} ${A[1]*3.3} Q ${(A[0]+B[0])*4} ${(A[1]+B[1])*1.55} ${B[0]*8} ${B[1]*3.3}"/>`}).join('');
    const nodes=Object.entries(WORLD_PLACES).map(([id,p])=>{const open=(state.unlockedPlaces||['hub','ashen','mire','wind']).includes(id)||p.unlocked,[x,y]=layout[id];return `<button class="atlas-node ${open?'open':'locked'} ${id===zoneId?'current':''}" data-zone="${id}" style="left:${x}%;top:${y}%" ${open?'':'disabled'}><i></i><b>${p.name}</b><small>${open?p.kind.toUpperCase():'LOCKED'}</small></button>`}).join('');
    const cards=Object.entries(WORLD_PLACES).map(([id,p])=>{const open=(state.unlockedPlaces||['hub','ashen','mire','wind']).includes(id)||p.unlocked;const note=open?p.subtitle:({emberwatch:'Complete The Furnace That Forgot or recover the shard.',mirehaven:'Complete A Marsh Without Mercy.',skyreach:'Complete Feathers on the Wind.',deepforge:'Complete The Smith’s Debt.',archive:'Recover the first Codex Shard.'}[id]||'A path yet to be discovered.');return `<button class="choice map-destination ${id===zoneId?'selected':''}" data-zone="${id}" ${open?'':'disabled'}><b>${p.name} ${open?'':'· LOCKED'}</b><small>${p.kind.toUpperCase()} · ${p.form}</small><small>${note}</small></button>`}).join('');
    openModal(`<div class="eyebrow">WORLD ATLAS · NINE DESTINATIONS</div><h2>Roads beyond the Crossroads</h2><p>Five settlements, three frontier regions and the Hollow Archive. Follow the roads between populated maps; each destination has its own landmarks, characters, enemies and stories.</p><div class="atlas-map"><svg viewBox="0 0 800 330" preserveAspectRatio="none" aria-hidden="true"><defs><pattern id="atlas-grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M 32 0 L 0 0 0 32" fill="none" stroke="rgba(202,183,139,.14)" stroke-width="1"/></pattern></defs><rect width="800" height="330" fill="url(#atlas-grid)"/>${lines}<path d="M 70 250 C 180 190 200 275 310 220 S 520 95 690 215" fill="none" stroke="rgba(115,179,150,.16)" stroke-width="24"/><path d="M 75 55 C 210 110 300 70 405 115 S 630 255 735 295" fill="none" stroke="rgba(216,173,109,.12)" stroke-width="20"/></svg><div class="atlas-map-nodes">${nodes}</div><div class="atlas-caption">CROSSROADS FRONTIER · SCHEMATIC TRAVEL MAP</div></div><div class="world-map-grid">${cards}</div><div class="actions"><button class="btn" id="close-map">CLOSE ATLAS</button></div>`);$('close-map').onclick=closeModal;document.querySelectorAll('[data-zone]').forEach(b=>b.onclick=()=>{const id=b.dataset.zone;if(!(state.unlockedPlaces||[]).includes(id)&&!WORLD_PLACES[id].unlocked)return toast('That destination is still locked. Check the field journal.');closeModal();player.x=0;player.z=4;toast(`Loading ${WORLD_PLACES[id].name}…`);if(rendererReady){setTimeout(()=>{try{createZone(id);if(playerGroup)playerGroup.position.set(player.x,0,player.z);updateCamera(0);toast(`Arrived at ${WORLD_PLACES[id].name}.`);save();}catch(error){console.error('Map transition failed:',error);toast('This region could not load. Return to the Crossroads and try again.');}},40);}else{toast('3D rendering is unavailable. Check the connection and reload.');}});
  }
  function talentsDialog(){const choices=Object.entries(state.talents||{}).map(([n,r])=>`<div class="recipe-preview"><b>${n}</b><small>${r} · Creation selection</small></div>`).join('');openModal(`<div class="eyebrow">TALENTS & PROGRESSION</div><h2>${state.rank} path</h2><p>Your creation build used ${state.talentPoints||0} / 100 talent points. The original MVP uses five talents at creation: Mana Pool, Cast Speed, Proficiency, Learning Speed and Elemental Affinity.</p>${choices}<div class="recipe-preview"><b>Progression</b><small>Level ${state.level} / 25 Mortal · ${state.points} banked level points · ${state.talentNodes} tree nodes allocated. Ascension opens at the level wall and its required shard/trial.</small></div><div class="actions"><button class="btn primary" id="close-talents">CLOSE</button></div>`);$('close-talents').onclick=closeModal}
  function helpDialog(){openModal(`<div class="eyebrow">FIELD GUIDE</div><h2>Controls</h2><p><b>WASD</b> move · <b>J</b> weapon art · <b>Q</b> cast spell · <b>E</b> interact · <b>F</b> Spellforge · <b>R</b> Battle Aura · <b>Shift</b> dash. Open <b>Armory</b> to equip Sword, Bow or Staff, choose Vigor/Edge/Burst, bind a spell to gear and use Support effects or Hex.</p><p>Drag the 3D scene to orbit the camera. Use the mouse wheel or + / − controls to zoom; press Space to jump. World Map opens cities, frontier regions and the Archive as story gates unlock. Journal tracks main, side and secret missions; Codex browses all 504 runes, 500 Creation recipes and 25 sealed Destruction spells. Four timed events rotate every 10 minutes of active play and each lasts 3 minutes. Slots stores up to three adventurers with a 25-second local autosave.</p><div class="actions"><button class="btn primary" id="close-help">GOT IT</button></div>`);$('close-help').onclick=closeModal}
  function openCharacterCreator(){
    creatorMode=state.created?'edit':'new';
    if(!creatorInitialized)initializeCreator();
    else{populateRaceOptions();populateClassOptions();buildTalentControls();}
    $('create-name').value=state.name||'Wayfarer';
    $('gender-select').value=['Masculine','Feminine','Androgynous'].includes(state.gender)?state.gender:'Masculine';
    $('affinity-select').value=FORM_META[state.affinity]?state.affinity:'Thermal';
    $('height-select').value=String(state.height||1);$('height-value').textContent=heightLabel(Number(state.height||1));
    $('class-select').value=CLASSES[state.class]?state.class:'Mage';
    $('creator-overlay').classList.remove('hidden');creatorOpen=true;
    if(rendererReady){mountRendererInCreator(true);updateCharacterPreview();updateCamera(0);}
    toast(creatorMode==='edit'?'Character customization opened. Your progress will be preserved.':'Character creation opened.');
  }
  function resetGame(){if(!confirm('Start a new character in this slot? Other character slots will remain untouched.'))return;const slots=readSlots();slots[activeSlot]=null;writeSlots(slots);localStorage.removeItem('firstLightSave');state=freshState();player={x:0,y:0,z:3,yaw:0,hp:100,maxHp:100,mana:100,maxMana:100,stamina:100,maxStamina:100,attackCd:0,castCd:0,dashCd:0,invuln:0,aura:false};if(rendererReady){createZone('hub');makePlayer()}openCharacterCreator();updateUI(false);toast('New character creation in this slot.');}

  function updateUI(saveNow=true){
    if(!state)return;$('hero-name').textContent=state.name||'Wayfarer';$('hero-class').textContent=`${state.subrace||state.race||'Common Human'} · ${state.class||'Mage'} · ${state.rank||'Untrained'}`;$('level').textContent=`LV ${state.level||1}`;
    $('hp-text').textContent=`${Math.ceil(player.hp)} / ${player.maxHp}`;$('mana-text').textContent=`${Math.ceil(player.mana)} / ${player.maxMana}`;$('stamina-text').textContent=`${Math.ceil(player.stamina)} / ${player.maxStamina}`;
    $('hp-bar').style.width=`${100*player.hp/player.maxHp}%`;$('mana-bar').style.width=`${100*player.mana/player.maxMana}%`;$('stamina-bar').style.width=`${100*player.stamina/player.maxStamina}%`;
    $('xp-text').textContent=`${Math.floor(state.xp||0)} / ${state.xpNext||100}`;$('xp-bar').style.width=`${100*(state.xp||0)/(state.xpNext||100)}%`;
    $('spell-name').textContent=state.spell.name;$('spell-desc').textContent=`${state.spell.form} · ${state.spell.shape} · ${state.spell.behavior}`;$('technique-name').textContent=`${state.gear?.weapon||'Sword'} Art`;$('technique-desc').textContent=`${state.class} discipline · ${state.gear?.rank||'Trainee'} rank · ${state.actionPower||16} base power`;$('aura-name').textContent=`Battle Aura · ${state.auraStyle||'Vigor'}`;$('aura-desc').textContent=({Vigor:'Body reinforcement',Edge:'Weapon reinforcement',Burst:'Next Art burst'})[state.auraStyle]||'Body reinforcement';const activeBuffNames=(state.activeBuffs||[]).filter(b=>b.remaining>0).map(b=>`${b.name} ${Math.ceil(b.remaining)}s`);$('buff-status').textContent=activeBuffNames.length?`ACTIVE · ${activeBuffNames.join(' · ')}`:'No Support effects active';$('gold').textContent=state.gold||0;$('kills').textContent=state.kills||0;$('tier-label').textContent=`TIER ${state.spell.tier||1}`;
    const mainSteps=[['A Spark of Understanding','Speak with Ilyra Voss at the Crossroads.'],['Shape your first spell','Inscribe a compatible Tier 1 creation recipe.'],['Lessons in the wild',`Defeat three creatures to prove your spell. ${state.mainQuestKills||0} / 3 defeated.`],['The Ashen Matron','Travel to Ashen Ruins and defeat the Cinder Matron.'],['The Hollow Archive',`Read the three Archive memory plinths (${(state.archivePlinths||[]).length} / 3), then face the Hollow Warden.`],['A Fragment Remembered','The first fragment is yours. New roads and stories have opened.']];const step=Math.max(0,Math.min(5,state.mainQuestStep||0));$('quest-title').textContent=mainSteps[step][0];$('quest-text').textContent=mainSteps[step][1];$('quest-step').textContent=`MAIN STORY · ${step} / 5`;$('quest-progress').style.width=`${step/5*100}%`;
    if(state.activeEvent){$('event-banner').classList.remove('scheduled');$('event-banner').classList.add('active');$('event-banner').textContent=`WORLD EVENT · ${state.activeEvent.name} · ${WORLD_PLACES[state.activeEvent.place]?.name||state.activeEvent.place} · ${Math.ceil(state.activeEvent.remaining/60)}m left`; }else{$('event-banner').classList.remove('active');$('event-banner').classList.add('scheduled');const next=Math.max(0,EVENT_INTERVAL_SECONDS-(state.eventClock||0));$('event-banner').textContent=`NEXT WORLD EVENT · ${Math.ceil(next/60)}m · 3m event window`;}
    if(saveNow&&state.created)save();
  }

  function onPointerDown(e){if(!rendererReady)return;if(e.button!==0&&e.button!==2)return;pointer={x:e.clientX,y:e.clientY};dragging=true;renderer.domElement.setPointerCapture?.(e.pointerId)}
  function onPointerMove(e){if(!rendererReady||!dragging||!pointer)return;const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;pointer={x:e.clientX,y:e.clientY};cameraYaw-=dx*.006;cameraPitch=THREE.MathUtils.clamp(cameraPitch+dy*.003,-.12,.92)}
  function onPointerUp(){dragging=false;pointer=null}
  function onWheel(e){if(!rendererReady)return;e.preventDefault();cameraDistance=THREE.MathUtils.clamp(cameraDistance+e.deltaY*.014,4.8,24)}
  function keyDown(e){
    const target=e.target;
    if(target&&(/INPUT|TEXTAREA|SELECT/.test(target.tagName)||target.isContentEditable))return;
    const k=e.key.toLowerCase();
    if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();
    keys[k]=true;
    if(e.repeat)return;
    if(k==='j')action();if(k==='q')castSpell();if(k==='e')interact();if(k==='f')showForge();if(k==='r')toggleAura();if(k==='shift')dash();if(k==='escape')closeModal();
  }
  function keyUp(e){keys[e.key.toLowerCase()]=false}
  window.addEventListener('blur',()=>{Object.keys(keys).forEach(k=>keys[k]=false)});
  function bind(){
    window.addEventListener('keydown',keyDown);window.addEventListener('keyup',keyUp);
    $('inventory-btn').onclick=inventoryDialog;$('zoom-in-btn').onclick=()=>{cameraDistance=Math.max(4.8,cameraDistance-1.5)};$('zoom-out-btn').onclick=()=>{cameraDistance=Math.min(24,cameraDistance+1.5)};$('menu-btn').onclick=showMainMenu;$('menu-play').onclick=playSelectedCharacter;$('menu-customize').onclick=()=>{$('main-menu').classList.add('hidden');customizeFromMenu();};$('menu-slots').onclick=()=>{$('main-menu').classList.add('hidden');characterSlotsDialog();};$('help-btn').onclick=helpDialog;$('reset-btn').onclick=resetGame;$('customize-btn').onclick=()=>{if(state.created){$('main-menu').classList.add('hidden');openCharacterCreator();}else customizeFromMenu();};$('talents-btn').onclick=talentsDialog;$('zones-btn').onclick=showZoneMap;$('forge-btn').onclick=showForge;$('slots-btn').onclick=characterSlotsDialog;$('quests-btn').onclick=questJournalDialog;$('codex-btn').onclick=()=>showCodexDialog('');$('armory-btn').onclick=openArmoryDialog;
    $('modal').addEventListener('click',e=>{if(e.target===$('modal'))closeModal()});
    $('creator-form').addEventListener('keydown',e=>{if(e.key===' '&&e.target.tagName==='INPUT')e.stopPropagation()});
  }
  let renderErrorShown=false;
  function frame(){
    requestAnimationFrame(frame);
    if(!renderer||!scene||!camera)return;
    const dt=Math.min(.04,clock.getDelta());
    try{
      if(state.created)update(dt);else{if(playerGroup&&!dragging)playerGroup.rotation.y+=dt*.25;updateCamera(dt);}
      // Keep the live canvas in the correct viewport if a UI transition moved it.
      if(state.created&&renderer.domElement.parentElement!==container)mountRendererInCreator(false);
      renderer.render(scene,camera);
      renderErrorShown=false;
    }catch(error){
      console.error('Game update/render failed:',error);
      if(!renderErrorShown){
        renderErrorShown=true;
        const detail=String(error?.message||error||'Unknown game-loop error').slice(0,160);
        toast('Game loop error: '+detail);
      }
    }
  }

  // Boot: character creation works independently of WebGL, with a clear fallback message.
  state=safeLoad();
  restorePlayer(state);
  const oldCreated=!!state.created;
  if(!RACES[state.race]){state.race='Human';state.subrace='Common Human'}
  if(!getRawSubrace(state.race,state.subrace)){state.subrace=RACES[state.race].subraces[0].name}
  if(!CLASSES[state.class])state.class='Mage';
  if(!FORM_META[state.affinity])state.affinity='Thermal';
  state.skin=normaliseSkin(state.skin||SKIN,state.race);
  const savedSpec=getSubraceData(state.race,state.subrace);
  if(oldCreated&&!state.playerSnapshot){player.maxHp=Math.round(100*savedSpec.hp);player.hp=player.maxHp;player.maxMana=Math.round(100*Math.max(.7,1+savedSpec.mana*.055));player.mana=player.maxMana;player.maxStamina=100;player.stamina=100;}
  creatorMode=oldCreated?'edit':'new';
  // Always populate the creator, even when a prior save means its overlay starts hidden.
  initializeCreator();
  rendererReady=initThree();
  if(rendererReady){
    try{
      if(oldCreated){createZone(state.zone||'hub');makePlayer();creatorOpen=false;$('creator-overlay').classList.add('hidden');mountRendererInCreator(false);}
      else{player.x=0;player.z=3;createZone('hub');makePlayer();mountRendererInCreator(true);creatorOpen=true;}
    }catch(worldError){
      console.error('Initial world build failed; creating a safe starter scene.',worldError);
      try{
        while(worldRoot.children.length){const child=worldRoot.children[0];worldRoot.remove(child);disposeTree(child);}
        const fallbackGround=mesh(new THREE.PlaneGeometry(180,180),material(0x52634a),[0,-.16,0],null,[-Math.PI/2,0,0]);
        worldRoot.add(fallbackGround);
        player.x=0;player.z=3;makePlayer();
        mountRendererInCreator(!oldCreated);
        toast('The region had a loading issue. A safe starter area has been opened.');
      }catch(fallbackError){
        console.error('Starter scene recovery failed.',fallbackError);
        rendererReady=false;
        const preview=document.querySelector('.preview-window');
        if(preview)preview.insertAdjacentHTML('afterbegin','<div class="webgl-error"><b>The 3D scene could not finish loading.</b><span>'+String(fallbackError?.message||fallbackError).replace(/[&<>"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]))+'</span></div>');
      }
    }
  }else{
    if(oldCreated){creatorOpen=false;$('creator-overlay').classList.add('hidden');}
    else{creatorOpen=true;}
    const preview=document.querySelector('.preview-window');
    if(preview&&!preview.querySelector('.webgl-error'))preview.insertAdjacentHTML('afterbegin','<div class="webgl-error"><b>3D character preview is waiting for graphics access.</b><span>All character options remain available. Check internet access for Three.js and browser hardware acceleration to render the live scene.</span></div>');
  }
  bind();updateUI(false);startAutosave();loadRuneCodex();showMainMenu();if(rendererReady)frame();

})();
// Character creation: display the class's ten documented specializations, locked until Awakened.
