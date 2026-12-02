let THREE = null;
try { THREE = await import('three'); } catch (error) { console.warn('Three.js could not be loaded; character creation remains available in fallback mode.', error); }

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
    {name:'Cinder Matron',zone:'ashen',form:'Thermal',element:'Magma',hp:240,dmg:17,speed:.9,xp:140,color:0xd65a42,kind:'boss',boss:true}
  ];

  let renderer, scene, camera, clock, worldRoot, playerGroup, playerAura, playerHead, characterMat, characterAppearance;
  let player = {x:0,y:0,z:0,yaw:0,hp:100,maxHp:100,mana:100,maxMana:100,stamina:100,maxStamina:100,attackCd:0,castCd:0,dashCd:0,invuln:0,aura:false};
  let keys = {}, enemies = [], projectiles = [], effects = [], npcs = [], zoneId = 'hub', state, cameraYaw = 0, cameraPitch = .22, cameraDistance = 11, pointer = null, dragging = false;
  let toastTimer = 0, saveTimer = null, creatorOpen = true, renderMount = null, creatorInitialized = false, creatorMode = 'new';
  let skinSelection = { hue: 25, saturation: 0.42, lightness: 0.48 };
  let rendererReady = false;
  const container = $('world-canvas');

  function freshState(){
    return {version:2,created:false,name:'Wayfarer',race:'Human',subrace:'Common Human',gender:'Masculine',height:1,face:'Oval',hair:'Short curls',scar:'None',skin:SKIN,hairColor:HAIR_DEFAULT,class:'Mage',subclass:null,affinity:'Thermal',talents:{'Mana Pool':'Untrained','Cast Speed':'Untrained','Proficiency':'Untrained','Learning Speed':'Untrained','Elemental Affinity':'Untrained'},talentPoints:0,rank:'Untrained',level:1,xp:0,xpNext:100,points:0,gold:25,kills:0,quest:0,spellForged:false,shard:false,actionLabel:'Arcane Pulse',actionPower:16,spell:{name:'Flame Bolt',element:'Flame',form:'Thermal',shape:'Bolt',behavior:'Direct',tier:1,damage:24,mana:14},zone:'hub',talentNodes:0};
  }
  function safeLoad(){
    try{
      const old=JSON.parse(localStorage.getItem('firstLightSave'));
      if(!old) return freshState();
      const s=freshState();
      Object.assign(s,old);
      s.talents={...freshState().talents,...(s.talents||{})};
      s.rank=s.rank||'Untrained';
      s.talentPoints=Number.isFinite(s.talentPoints)?s.talentPoints:0;
      s.actionPower=Number.isFinite(s.actionPower)?s.actionPower:16;
      s.actionLabel=s.actionLabel||(s.class==='Mage'?'Arcane Pulse':'Discipline Burst');
      if(!s.race || !RACES[s.race]) s.race='Human';
      if(!s.subrace) s.subrace='Common Human';
      if(!s.skin) s.skin=SKIN;
      if(!s.hairColor) s.hairColor=HAIR_DEFAULT;
      if(!s.zone || !['hub','ashen','mire','wind'].includes(s.zone)) s.zone='hub';
      s.player=undefined;
      return s;
    }catch(e){return freshState()}
  }
  function save(){
    try{localStorage.setItem('firstLightSave',JSON.stringify(state));$('save-state').textContent='SAVED';clearTimeout(saveTimer);saveTimer=setTimeout(()=>$('save-state').textContent='LOCAL SAVE',1100)}catch(e){$('save-state').textContent='SAVE ERROR'}
  }
  function toast(message){const el=$('toast');el.textContent=message;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2100);log(message)}
  function log(message){const el=document.createElement('div');el.textContent=message;$('log').appendChild(el);setTimeout(()=>el.remove(),4000)}
  function openModal(html){$('modal-content').innerHTML=html;$('modal').classList.add('open')}
  function closeModal(){$('modal').classList.remove('open')}

  function initThree(){
    try{
      if(!THREE)throw new Error('Three.js did not load from the configured CDN.');
      renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});
      renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.25));
      renderer.shadowMap.enabled=false;
      renderer.outputColorSpace=THREE.SRGBColorSpace;
      renderer.toneMapping=THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure=1.08;
      scene=new THREE.Scene();scene.background=new THREE.Color(0x17271e);scene.fog=new THREE.FogExp2(0x17271e,.014);
      camera=new THREE.PerspectiveCamera(52,1,.1,220);
      camera.position.set(0,8,13);
      clock=new THREE.Clock();
      scene.add(new THREE.HemisphereLight(0xcfe8d2,0x344333,1.8));
      const sun=new THREE.DirectionalLight(0xffe4b5,1.8);sun.position.set(-24,34,18);scene.add(sun);
      const fill=new THREE.DirectionalLight(0x8eb8d6,.55);fill.position.set(18,13,-18);scene.add(fill);
      worldRoot=new THREE.Group();scene.add(worldRoot);
      renderMount=container;container.innerHTML='';container.appendChild(renderer.domElement);
      renderer.domElement.style.width='100%';renderer.domElement.style.height='100%';
      window.addEventListener('resize',resize);
      renderer.domElement.addEventListener('pointerdown',onPointerDown);
      window.addEventListener('pointermove',onPointerMove);
      window.addEventListener('pointerup',onPointerUp);
      renderer.domElement.addEventListener('wheel',onWheel,{passive:false});
      renderer.domElement.addEventListener('contextmenu',e=>e.preventDefault());
      rendererReady=true;resize();return true;
    }catch(error){
      console.error('3D renderer unavailable:',error);rendererReady=false;renderer=null;
      container.innerHTML='<div class="webgl-error"><b>3D preview is unavailable on this load.</b><span>The character creator still works. Check your internet connection and browser hardware acceleration, then reload to enable the live 3D scene.</span></div>';
      return false;
    }
  }
  function resize(){if(!renderer||!camera)return;const target=renderMount||container;const w=Math.max(1,target.clientWidth),h=Math.max(1,target.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
  function mountRendererInCreator(show){
    if(!renderer)return;
    const target=show?document.querySelector('.preview-window'):container;
    if(!target)return;
    renderMount=target;
    if(renderer.domElement.parentElement!==target)target.appendChild(renderer.domElement);
    renderer.domElement.style.width='100%';renderer.domElement.style.height='100%';resize();
  }
  function material(color,roughness=1,metalness=0){return new THREE.MeshStandardMaterial({color,roughness,metalness,flatShading:true})}
  function mesh(geo,mat,pos,scale,rot){const m=new THREE.Mesh(geo,mat);if(pos)m.position.set(...pos);if(scale)m.scale.set(...scale);if(rot)m.rotation.set(...rot);m.castShadow=false;m.receiveShadow=false;return m}
  function box(parent,pos,size,color,rot){const m=mesh(new THREE.BoxGeometry(...size),material(color),pos,null,rot);parent.add(m);return m}
  function sphere(parent,pos,scale,color,detail=1){const m=mesh(new THREE.IcosahedronGeometry(1,detail),material(color),pos,scale);parent.add(m);return m}
  function cylinder(parent,pos,r1,r2,h,color,segments=7,rot){const m=mesh(new THREE.CylinderGeometry(r1,r2,h,segments),material(color),pos,null,rot);parent.add(m);return m}
  function cone(parent,pos,r,h,color,segments=7,rot){const m=mesh(new THREE.ConeGeometry(r,h,segments),material(color),pos,null,rot);parent.add(m);return m}
  function addTree(parent,x,z,scale=1,leaf=0x476b45){const g=new THREE.Group();g.position.set(x,0,z);parent.add(g);cylinder(g,[0,.8*scale,0],.16*scale,.24*scale,1.6*scale,0x5c4630,6);cone(g,[0,2.15*scale,0],1.05*scale,2.4*scale,leaf,7);cone(g,[0,2.9*scale,0],.77*scale,1.9*scale,leaf,7);return g}
  function addRock(parent,x,z,size=1,color=0x66705f){const r=sphere(parent,[x,size*.45,z],[size,size*.65,size*.8],color,0);r.rotation.set(Math.random()*.3,Math.random()*Math.PI,Math.random()*.25);return r}
  function addCrystal(parent,x,z,height,color=0x8bc5d8){const g=new THREE.Group();g.position.set(x,0,z);parent.add(g);const c=mesh(new THREE.OctahedronGeometry(.55,0),material(color,.35,.25),[0,height/2,0],[.7,height, .7]);g.add(c);return g}
  function house(parent,x,z,w,d,h,wall,roof,label){const g=new THREE.Group();g.position.set(x,0,z);parent.add(g);box(g,[0,h/2,0],[w,h,d],wall);const r=cone(g,[0,h+.8,0],Math.max(w,d)*.75,1.65,roof,4,[0,Math.PI/4,0]);r.rotation.y=Math.PI/4;box(g,[0,.95,d/2+.015],[w*.18,1.9,.08],0x49352a);for(const sx of [-1,1])box(g,[sx*w*.28,h*.57,d/2+.035],[.42,.55,.08],0x8dbac0);if(label){const sign=box(g,[0,h*.77,d/2+.07],[w*.7,.32,.07],0x9b8058);sign.material=material(0x9b8058)}return g}
  function createZone(id){
    zoneId=id;state.zone=id;if(!rendererReady||!worldRoot||!scene){if($('zone-name'))$('zone-name').textContent=id.toUpperCase();return;}
    while(worldRoot.children.length)worldRoot.remove(worldRoot.children[0]);
    enemies.forEach(e=>{if(e.group)scene.remove(e.group)});enemies=[];projectiles.forEach(p=>scene.remove(p.mesh));projectiles=[];effects.forEach(e=>scene.remove(e.mesh));effects=[];npcs=[];
    const cfg={
      hub:{ground:0x38503c,fog:0x17271e,sky:0x17271e,sub:'A quiet place between wild energies'},
      ashen:{ground:0x604637,fog:0x382b26,sky:0x382b26,sub:'Old stone remembers the heat'},
      mire:{ground:0x344b3b,fog:0x1c3025,sky:0x1c3025,sub:'The air tastes of strange alchemy'},
      wind:{ground:0x53626a,fog:0x27353b,sky:0x27353b,sub:'The cliffs hum with restless motion'}
    }[id];
    scene.background.setHex(cfg.sky);scene.fog.color.setHex(cfg.fog);
    const floor=mesh(new THREE.PlaneGeometry(110,110,1,1),material(cfg.ground),[0,-.16,0],null,[-Math.PI/2,0,0]);worldRoot.add(floor);
    // A low-poly world floor with a broad route through each area.
    if(id==='hub'){
      box(worldRoot,[0,-.06,0],[10,.12,110],0x8d7958);box(worldRoot,[0,-.055,0],[110,.12,9],0x8d7958);
      cylinder(worldRoot,[0,.02,0],5.7,5.7,.22,0x74694e,12);
      cylinder(worldRoot,[0,.18,0],2.2,2.2,.45,0x4d6f5a,10);
      cylinder(worldRoot,[0,.43,0],.75,.75,.13,0x9bba9a,10);
      house(worldRoot,-13,-12,10,8,5.5,0x9d8c6b,0x68533d,'SPELLFORGE');
      house(worldRoot,14,-10,8,8,4.5,0x8c8067,0x6b5741,'SMITHY');
      house(worldRoot,-14,13,8,8,4.4,0x8b9678,0x586b4d,'HEALER');
      house(worldRoot,13,13,7,7,4.1,0x918368,0x766244,'NOTICE BOARD');
      for(let i=0;i<18;i++){const a=i/18*Math.PI*2;addTree(worldRoot,Math.cos(a)*31,Math.sin(a)*31,.8+Math.random()*.45,0x426543)}
      for(let i=0;i<18;i++){const x=(Math.random()-.5)*84,z=(Math.random()-.5)*84;if(Math.abs(x)<20&&Math.abs(z)<20)continue;addRock(worldRoot,x,z,.35+Math.random()*.8,0x5b7256)}
      // town lamps and a little fountain-like monument
      for(const [x,z] of [[-8,4],[8,4],[-8,-4],[8,-4]]){cylinder(worldRoot,[x,1.5,z],.15,.2,3,0x6b5a43,6);sphere(worldRoot,[x,3.1,z],[.32,.42,.32],0xe0c27b,1)}
      makeNpc('Spellforge Keeper',-9,-7,'keeper',0xc7a56c);makeNpc('Dwarf Smith',14,-5,'smith',0x8fa5a0);makeNpc('Healer',-14,17,'healer',0x8ed3b1);makeNpc('Quest Board',13,17,'board',0xd7c28d);
    }else if(id==='ashen'){
      // Wind-carved ruins with broken columns and scorched stone.
      for(let i=0;i<14;i++){const x=(Math.random()-.5)*84,z=(Math.random()-.5)*84;addRock(worldRoot,x,z,.7+Math.random()*2,0x6e5545)}
      for(let i=0;i<8;i++){const x=-27+i*7,z=-12+(i%2)*24;cylinder(worldRoot,[x,3,z],.65,.9,6,0x8a6c54,6);cylinder(worldRoot,[x,6.15,z],1.15,1.15,.45,0x9a7959,6);if(i%3!==0)box(worldRoot,[x+1.1,2,z+1],[2,1.1,2],0x725341,[.2,.2,.1])}
      for(let i=0;i<11;i++)addTree(worldRoot,(Math.random()-.5)*80,(Math.random()-.5)*80,.55,0x5c543c);
      addCrystal(worldRoot,18,-21,3,0xd88d57);addCrystal(worldRoot,-19,24,2.5,0xe09a5d);
    }else if(id==='mire'){
      // Pools, twisted trees and alchemical glows.
      const pond=mesh(new THREE.CircleGeometry(13,18),material(0x284d49,.3),[12,-.025,6],null,[-Math.PI/2,0,0]);worldRoot.add(pond);
      for(let i=0;i<27;i++){const x=(Math.random()-.5)*88,z=(Math.random()-.5)*88;if(Math.hypot(x-12,z-6)<14)continue;addTree(worldRoot,x,z,.7+Math.random()*.6,0x385c43)}
      for(let i=0;i<14;i++){const x=(Math.random()-.5)*74,z=(Math.random()-.5)*74;addRock(worldRoot,x,z,.4+Math.random()*.8,0x526b4e);addCrystal(worldRoot,x+1,z+1,1+Math.random()*1.2,0x92c16e)}
      for(let i=0;i<18;i++){const x=(Math.random()-.5)*82,z=(Math.random()-.5)*82;cylinder(worldRoot,[x,.65,z],.05,.09,1.3,0x789565,5,[0,0,Math.random()*.35])}
    }else{
      // Windcliff: broken slate, tall cliffs and floating crystal markers.
      for(let i=0;i<22;i++){const x=(Math.random()-.5)*90,z=(Math.random()-.5)*90;addRock(worldRoot,x,z,1+Math.random()*2.7,0x687b80)}
      for(let i=0;i<6;i++){const x=-31+i*12,z=-30+(i%2)*57;const cliff=mesh(new THREE.ConeGeometry(4+Math.random()*2,11+Math.random()*7,5),material(0x596c75),[x,4.4,z]);cliff.rotation.z=(Math.random()-.5)*.25;worldRoot.add(cliff)}
      for(let i=0;i<9;i++)addCrystal(worldRoot,(Math.random()-.5)*75,(Math.random()-.5)*75,2+Math.random()*3,0x93c4d2);
    }
    $('zone-name').textContent=id==='hub'?'THE CROSSROADS':id==='ashen'?'ASHEN RUINS':id==='mire'?'MIREWOOD':'WINDCLIFF';
    $('zone-subtitle').textContent=cfg.sub;$('world-loc').textContent=$('zone-name').textContent;$('zone-short').textContent=id.toUpperCase();
    if(playerGroup)playerGroup.position.set(player.x,0,player.z);
    if(id!=='hub')spawnEnemies();
    updateCamera(0);
  }
  function makeNpc(name,x,z,kind,color){
    const g=new THREE.Group();g.position.set(x,0,z);worldRoot.add(g);
    cylinder(g,[0,.85,0],.35,.42,1.3,color,7);sphere(g,[0,1.75,0],[.32,.38,.31],0xd3ad8e,1);sphere(g,[0,2.03,-.015],[.35,.2,.34],kind==='smith'?0x5b5045:0x3b3129,1);
    if(kind==='smith'){cylinder(g,[-.43,.72,0],.09,.12,.9,0x8c8c83,6,[0,0,.25]);}
    npcs.push({name,x,z,kind,group:g});
  }
  function makePlayer(){
    if(!rendererReady||!scene)return;
    if(playerGroup)scene.remove(playerGroup);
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
    const cape=mesh(new THREE.ConeGeometry(.73,1.48,6),material(race==='Demon'?0x35242d:race==='Dragon'?0x29393c:0x34483e),[0,1.4,-.32],[1,1,.5],[Math.PI,0,0]);root.add(cape);
    box(root,[0,1.19,.02],[.92,.12,.66],0x715c3c);
    const legLength=race==='Dwarf'?.69:.78;
    for(const x of [-.23,.23]){cylinder(root,[x,.55,0],.19,.24,legLength,0x343d3a,7);sphere(root,[x,.16,.12],[.25,.15,.38],0x41382d,1)}
    for(const x of [-.68,.68]){cylinder(root,[x,1.7,0],.17,.21,.82,0x3d4c4b,7,[0,0,x<0?-.17:.17]);sphere(root,[x,1.23,.02],[.19,.2,.18],sk.color,1)}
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
    if(rendererReady&&scene&&playerGroup){const pos=playerGroup.position.clone();scene.remove(playerGroup);playerGroup=buildCharacter(app);playerGroup.position.copy(pos);scene.add(playerGroup);addPlayerAura()}
    $('preview-race').textContent=(app.subrace||app.race).toUpperCase();
    $('preview-class').textContent=`${app.class.toUpperCase()} · ${$('rank-preview').textContent.toUpperCase()} PATH`;
    const shell=document.querySelector('.creator-shell');if(shell){shell.dataset.race=app.race;shell.dataset.affinity=app.affinity}
    updateRaceNote();updateAffinityPanel();updateClassNote();
  }
  function addPlayerAura(){if(!playerGroup||!THREE)return;playerAura=mesh(new THREE.TorusGeometry(1.15,.055,7,30),new THREE.MeshBasicMaterial({color:FORM_COLORS[state.affinity]||0xb9a3f0,transparent:true,opacity:.7}),[0,.1,0],null,[-Math.PI/2,0,0]);playerGroup.add(playerAura);playerAura.visible=!!player.aura}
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
    state.created=true;state.actionLabel=({Warrior:'Weapon Technique',Mage:'Arcane Pulse',Ranger:'Ranger Technique',Rogue:'Shadow Technique',Cleric:'Mending Pulse',Guardian:'Guardian Stance',Warlock:'Hex Pulse',Spellblade:'Runeblade Pulse',Artificer:'Rune Pulse',Aurist:'Aura Strike'})[state.class]||'Discipline Burst';state.actionPower=Math.round(16*classBonus);
    if(!editing||oldAffinity!==state.affinity||!state.spell){const element=ELEMENTS[state.affinity][0];state.spell={name:`${element} Bolt`,element,form:state.affinity,shape:'Bolt',behavior:'Direct',tier:1,damage:24,mana:14};state.spellForged=false;}
    if(rendererReady&&scene){if(playerGroup)scene.remove(playerGroup);makePlayer();if(!editing)createZone('hub');mountRendererInCreator(false);updateCamera(0);}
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
    const list=ENEMY_TYPES.filter(t=>t.zone===zoneId&&!t.boss);
    for(let i=0;i<5;i++){
      const type=list[i%list.length],x=(Math.random()-.5)*44,z=(Math.random()-.5)*44;
      createEnemy(type,x,z);
    }
    if(zoneId==='ashen'&&state.quest>=2&&state.kills>=2&&!state.shard)createEnemy(ENEMY_TYPES.find(t=>t.boss),21,-18);
  }
  function createEnemy(type,x,z){if(!rendererReady||!scene)return;const group=makeEnemyModel(type);if(!group)return;group.position.set(x,0,z);scene.add(group);enemies.push({...type,x,z,hp:type.hp,maxHp:type.hp,attackCd:1+Math.random()*2,hit:0,group});}
  function spawnProjectile(){
    if(!rendererReady||!scene)return;const form=state.spell.form,color=FORM_COLORS[form],dir=new THREE.Vector3(Math.sin(player.yaw),0,Math.cos(player.yaw));
    const start=new THREE.Vector3(player.x,1.55,player.z).addScaledVector(dir,1.2);
    const orb=mesh(new THREE.IcosahedronGeometry(.22,1),new THREE.MeshBasicMaterial({color}),start.toArray(),null);scene.add(orb);
    const glow=mesh(new THREE.IcosahedronGeometry(.34,1),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.23}),start.toArray(),null);scene.add(glow);
    projectiles.push({mesh:orb,glow,velocity:dir.multiplyScalar(14),life:2,damage:state.spell.damage,form,pierce:state.spell.behavior==='Piercing'});
  }
  function createSlash(){
    const arc=mesh(new THREE.TorusGeometry(1.8,.065,6,24,Math.PI*1.2),new THREE.MeshBasicMaterial({color:0xe4c38b,transparent:true,opacity:.85}),[player.x,.8,player.z],[1,1,1],[-Math.PI/2,0,player.yaw]);scene.add(arc);effects.push({mesh:arc,life:.22});
  }
  function action(){if(!state.created)return;if(!rendererReady){toast('3D combat is unavailable until the renderer loads.');return;}if(player.attackCd>0||player.stamina<9)return;player.attackCd=.52;player.stamina=Math.max(0,player.stamina-9);createSlash();let hit=false;
    enemies.slice().forEach(e=>{const d=Math.hypot(e.x-player.x,e.z-player.z);if(d<3.1){damageEnemy(e,state.actionPower+(state.class==='Warrior'?6:0));hit=true}});if(hit)toast('A clean strike lands.');updateUI();}
  function castSpell(){if(!state.created)return;if(!rendererReady){toast('3D spellcasting is unavailable until the renderer loads.');return;}if(player.castCd>0)return toast('Gathering energy…');if(player.mana<state.spell.mana)return toast('Not enough mana.');player.castCd=.56;player.mana-=state.spell.mana;spawnProjectile();updateUI()}
  function toggleAura(){if(!state.created)return;if(!rendererReady||!playerAura){toast('Battle Aura will be available when the 3D renderer loads.');return;}player.aura=!player.aura;playerAura.visible=player.aura;toast(player.aura?'Battle Aura · Vigor active.':'Battle Aura dismissed.');save()}
  function dash(){if(!rendererReady||!state.created||player.dashCd>0||player.stamina<20)return;player.dashCd=.8;player.stamina-=20;player.invuln=.27;const dir=new THREE.Vector3(Math.sin(player.yaw),0,Math.cos(player.yaw));player.x+=dir.x*2.6;player.z+=dir.z*2.6;}
  function damageEnemy(e,amount){e.hp-=amount;e.hit=.15;e.group.scale.setScalar(1.035);if(e.group.userData.healthBar)e.group.userData.healthBar.scale.x=Math.max(.01,e.hp/e.maxHp);if(e.hp<=0)defeatEnemy(e)}
  function defeatEnemy(e){scene.remove(e.group);enemies=enemies.filter(x=>x!==e);state.kills++;state.gold+=e.boss?80:6+Math.floor(Math.random()*7);gainXP(e.xp);createBurst(e.x,e.z,e.color,16);toast(`${e.name} defeated · +${e.xp} XP`);if(e.boss){state.shard=true;state.quest=3;openModal(`<div class="eyebrow">CODEX SHARD RECOVERED</div><h2>The first fragment remembers you.</h2><p>The Cinder Matron falls. A shard of the Codex of All Knowledge is yours. In this prototype it marks the end of the first boss encounter.</p><div class="actions"><button class="btn primary" id="claim-shard">CLAIM THE SHARD</button></div>`);$('claim-shard').onclick=closeModal;}updateUI();save();}
  function createBurst(x,z,color,n){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,r=.2+Math.random()*1.1;const p=mesh(new THREE.IcosahedronGeometry(.06+Math.random()*.05,0),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.9}),[x,1+Math.random()*1.8,z]);scene.add(p);effects.push({mesh:p,life:.35+Math.random()*.4,velocity:new THREE.Vector3(Math.cos(a)*r,Math.random()*2,Math.sin(a)*r)})}}
  function damagePlayer(n){if(player.invuln>0)return;player.hp=Math.max(0,player.hp-n);player.invuln=.4;if(player.hp===0){player.hp=player.maxHp;player.mana=player.maxMana*.6;player.stamina=player.maxStamina;player.x=0;player.z=3;createZone('hub');toast('The healer returns you to the Crossroads.');}updateUI()}
  function gainXP(n){state.xp+=n;while(state.xp>=state.xpNext&&state.level<25){state.xp-=state.xpNext;state.level++;state.points+=getSubraceData(state.race,state.subrace).points||20;state.xpNext=Math.round(100+state.level*36);player.maxHp+=5;player.maxMana+=4;player.maxStamina+=3;player.hp=player.maxHp;toast(`Level ${state.level} reached · +${state.points} banked talent points`)}if(state.level>=25&&state.xp>=state.xpNext){state.xp=state.xpNext;toast('Mortal level wall reached. Ascension is the next path.')}}

  function update(dt){
    if(!rendererReady||!state.created||!playerGroup)return;
    player.attackCd=Math.max(0,player.attackCd-dt);player.castCd=Math.max(0,player.castCd-dt);player.dashCd=Math.max(0,player.dashCd-dt);player.invuln=Math.max(0,player.invuln-dt);
    player.stamina=Math.min(player.maxStamina,player.stamina+(player.aura?7:17)*dt);
    player.mana=Math.min(player.maxMana,player.mana+((state.class==='Mage'?1.2:.7)-(player.aura?.4:0))*dt);
    if(player.aura){player.mana-=player.maxMana*.004*dt;if(player.mana<=0){player.mana=0;player.aura=false;playerAura.visible=false;toast('Aura faded: mana depleted.')}}
    let forward=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0),strafe=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0);
    if(forward||strafe){const len=Math.hypot(forward,strafe)||1;forward/=len;strafe/=len;const speed=keys.shift?11:5.5;const vx=strafe*Math.cos(cameraYaw)-forward*Math.sin(cameraYaw),vz=strafe*Math.sin(cameraYaw)+forward*Math.cos(cameraYaw);player.x+=vx*speed*dt;player.z+=vz*speed*dt;player.yaw=Math.atan2(vx,vz);}
    player.x=THREE.MathUtils.clamp(player.x,-49,49);player.z=THREE.MathUtils.clamp(player.z,-49,49);
    playerGroup.position.set(player.x,Math.sin(performance.now()*.004)*.035,player.z);playerGroup.rotation.y=player.yaw;
    if(playerAura){playerAura.visible=player.aura;playerAura.rotation.z=performance.now()*.0004;}
    // Enemies pursue and pressure the player in the wilderness.
    for(const e of enemies){
      e.attackCd-=dt;e.hit=Math.max(0,e.hit-dt);const dx=player.x-e.x,dz=player.z-e.z,d=Math.hypot(dx,dz)||.001;
      if(e.ranged){if(d>9){e.x+=dx/d*e.speed*dt;e.z+=dz/d*e.speed*dt}else if(e.attackCd<=0){damagePlayer(e.dmg);e.attackCd=1.8;}}
      else if(d>2.1){e.x+=dx/d*e.speed*dt;e.z+=dz/d*e.speed*dt}else if(e.attackCd<=0){damagePlayer(e.dmg);e.attackCd=1.35;}
      e.group.position.set(e.x,0,e.z);e.group.rotation.y=Math.atan2(-dx,-dz);if(e.group.userData.healthBar)e.group.userData.healthBar.lookAt(camera.position);
      if(e.hit>0)e.group.scale.setScalar(1+e.hit*.18);else e.group.scale.setScalar(1);
    }
    // Projectiles.
    for(let i=projectiles.length-1;i>=0;i--){const p=projectiles[i];p.mesh.position.addScaledVector(p.velocity,dt);p.glow.position.copy(p.mesh.position);p.life-=dt;let collided=false;
      for(const e of enemies.slice()){if(p.mesh.position.distanceTo(new THREE.Vector3(e.x,1.1,e.z))<1.15){damageEnemy(e,p.damage);createBurst(p.mesh.position.x,p.mesh.position.z,FORM_COLORS[p.form],5);collided=true;if(!p.pierce)break}}
      if(p.life<=0||collided&&!p.pierce){scene.remove(p.mesh);scene.remove(p.glow);projectiles.splice(i,1)}
    }
    for(let i=effects.length-1;i>=0;i--){const e=effects[i];e.life-=dt;if(e.velocity){e.mesh.position.addScaledVector(e.velocity,dt);e.velocity.y-=3*dt;e.mesh.material.opacity=Math.max(0,e.life)}else e.mesh.material.opacity=Math.max(0,e.life/.22);if(e.life<=0){scene.remove(e.mesh);effects.splice(i,1)}}
    updateCamera(dt);
    if(zoneId==='hub'){
      const nearest=nearestNpc();$('interact-hint').textContent=nearest&&nearest.d<4.5?`E · Speak to ${nearest.name}`:'WASD move · drag to orbit · use World Map to travel';$('world-target').textContent=nearest&&nearest.d<4.5?`Near ${nearest.name}`:'Explore the hub';
    }else{$('interact-hint').textContent='Explore · defeat creatures · use World Map to return';$('world-target').textContent=enemies.length?`${enemies.length} creatures nearby`:'Area cleared';}
    updateUI(false);
  }
  function updateCamera(dt){if(!camera||!playerGroup)return;const target=new THREE.Vector3(player.x,1.7,player.z);const horizontal=Math.cos(cameraPitch)*cameraDistance;const offset=new THREE.Vector3(Math.sin(cameraYaw)*horizontal,Math.sin(cameraPitch)*cameraDistance+2.0,Math.cos(cameraYaw)*horizontal);camera.position.lerp(target.clone().add(offset),Math.min(1,dt?dt*6:1));camera.lookAt(target);}

  function nearestNpc(){if(!npcs.length)return null;return npcs.map(n=>({...n,d:Math.hypot(n.x-player.x,n.z-player.z)})).sort((a,b)=>a.d-b.d)[0]}
  function interact(){if(!state.created)return;if(zoneId!=='hub'){if(Math.hypot(player.x,player.z)>39)createZone('hub');else toast('There is nothing nearby to interact with.');return}const n=nearestNpc();if(!n||n.d>4.5){toast('Move closer to a town character or building.');return}if(n.kind==='keeper')keeperDialog();else if(n.kind==='smith')smithDialog();else if(n.kind==='healer')heal();else questDialog()}
  function keeperDialog(){
    if(state.quest===0){openModal(`<div class="eyebrow">SPELLFORGE KEEPER</div><h2>Magic is a language.</h2><p>Runes are its letters. A form gives a spell its nature, an element gives it identity, and a shape decides how it travels. A spell is not powerful because it is loud; it is powerful because every part agrees.</p><p>Use the Spellforge to shape a Tier 1 creation spell, then return to me.</p><div class="actions"><button class="btn primary" id="accept">I'LL LEARN</button></div>`);$('accept').onclick=()=>{state.quest=1;closeModal();updateUI();save();toast('Quest updated: forge your first spell.')};}
    else if(state.quest===1&&!state.spellForged){openModal(`<div class="eyebrow">SPELLFORGE KEEPER</div><h2>Have you shaped a spell?</h2><p>Open the Spellforge and choose a form, an element, a shape and a behaviour. The first recipe is Tier 1.</p><div class="actions"><button class="btn" id="close-keeper">CLOSE</button><button class="btn primary" id="go-forge">OPEN SPELLFORGE</button></div>`);$('close-keeper').onclick=closeModal;$('go-forge').onclick=()=>{closeModal();showForge()};}
    else{openModal(`<div class="eyebrow">SPELLFORGE KEEPER</div><h2>The first spark is yours.</h2><p>Take your knowledge into the wilds. Ashen Ruins, Mirewood and Windcliff each hold a different elemental lesson. Defeat three creatures and return to the board.</p><div class="actions"><button class="btn primary" id="ok-keeper">UNDERSTOOD</button></div>`);$('ok-keeper').onclick=closeModal;}
  }
  function smithDialog(){openModal(`<div class="eyebrow">DWARF SMITH</div><h2>Simple gear. Honest craft.</h2><p>I can tune your class focus for 30 gold. It will increase your discipline action power.</p><div class="recipe-preview"><b>Focus tuning</b><small>+6 action power · Cost: 30 gold · Current: ${state.gold} gold</small></div><div class="actions"><button class="btn" id="smith-later">LATER</button><button class="btn primary" id="smith-buy" ${state.gold<30?'disabled':''}>TEMPER</button></div>`);$('smith-later').onclick=closeModal;$('smith-buy').onclick=()=>{if(state.gold>=30){state.gold-=30;state.actionPower+=6;toast('Your class focus has been tuned.');updateUI();save()}closeModal()}}
  function heal(){player.hp=player.maxHp;player.mana=player.maxMana;player.stamina=player.maxStamina;toast('The healer restores your strength.');updateUI();save()}
  function questDialog(){openModal(`<div class="eyebrow">TOWN NOTICEBOARD</div><h2>Requests from the frontier</h2><p><b>1. A Spark of Understanding</b><br>Meet the Keeper, forge a spell and defeat three creatures.</p><p><b>2. Trouble in the Ruins</b><br>Explore Ashen Ruins and defeat the Cinder Matron to recover a Codex shard.</p><p><b>Progress:</b> ${state.kills} creatures defeated · ${state.shard?'Codex shard recovered':'first shard outstanding'}</p><div class="actions"><button class="btn primary" id="close-board">CLOSE</button></div>`);$('close-board').onclick=closeModal}
  function showForge(){if(!state.created)return;const opts=ELEMENTS[state.affinity].map(x=>`<option>${x}</option>`).join('');openModal(`<div class="eyebrow">SPELLFORGE · SLATE</div><h2>Inscribe a Tier 1 spell.</h2><p>The first build uses the documented rune order in simplified form: form, element, shape, behaviour, target and end. This early browser prototype validates compatible form/element pairs and keeps the starter recipe on Tier 1.</p><label class="field"><span>FORM</span><select id="forge-form">${FORMS.map(f=>`<option ${f===state.affinity?'selected':''}>${f}</option>`).join('')}</select></label><label class="field"><span>ELEMENT</span><select id="forge-element">${opts}</select></label><div class="field-row"><label class="field"><span>SHAPE</span><select id="forge-shape">${['Bolt','Orb','Wave','Wall','Burst','Ring','Mine','Lance','Cone','Homing'].map(s=>`<option>${s}</option>`).join('')}</select></label><label class="field"><span>BEHAVIOUR</span><select id="forge-behaviour">${['Direct','Piercing','Explosive','Homing','Chaining','Lingering','Seeking','Splitting'].map(s=>`<option>${s}</option>`).join('')}</select></label></div><div class="recipe-preview"><b>Power profile</b><small>Default spell budget: e² split across Potency, Reach, Velocity, Duration and Cunning. Affinity rules adjust caps.</small></div><div class="actions"><button class="btn" id="forge-cancel">CANCEL</button><button class="btn primary" id="forge-inscribe">INSCRIBE</button></div>`);
    $('forge-cancel').onclick=closeModal;$('forge-form').onchange=()=>{$('forge-element').innerHTML=ELEMENTS[$('forge-form').value].map(x=>`<option>${x}</option>`).join('')};$('forge-inscribe').onclick=()=>{const form=$('forge-form').value,element=$('forge-element').value;if(FORM_ELEMENT[element]!==form){toast('Invalid line: the element does not belong to that form.');return}const shape=$('forge-shape').value,behavior=$('forge-behaviour').value;state.spell={name:`${element} ${shape}`,element,form,shape,behavior,tier:1,damage:24+(state.talents['Elemental Affinity']!=='Untrained'?4:0),mana:14};state.spellForged=true;if(state.quest===1)state.quest=2;closeModal();updateUI();save();toast(`${state.spell.name} inscribed.`)};
  }
  function showZoneMap(){openModal(`<div class="eyebrow">WORLD MAP · STARTER REGION</div><h2>Choose your next destination.</h2><p>One frontier region surrounds the Crossroads. Each zone is tied to a different elemental form.</p><div class="modal-grid">${[['hub','The Crossroads','Town · Spellforge, smith, healer'],['ashen','Ashen Ruins','Thermal · Flame, Frost and Magma'],['mire','Mirewood','Chemical · Toxin, Verdant and Rust'],['wind','Windcliff','Kinetic · Gale, Impact and Quake']].map(([id,n,d])=>`<button class="choice ${id===zoneId?'selected':''}" data-zone="${id}"><b>${n}</b><small>${d}</small></button>`).join('')}</div><div class="actions"><button class="btn" id="close-map">CLOSE</button></div>`);$('close-map').onclick=closeModal;document.querySelectorAll('[data-zone]').forEach(b=>b.onclick=()=>{closeModal();player.x=0;player.z=0;if(rendererReady){createZone(b.dataset.zone);player.x=0;player.z=0;if(playerGroup)playerGroup.position.set(0,0,0);updateCamera(0)}else toast('3D world unavailable. Reload after enabling browser graphics.');toast(`Entered ${$('zone-name').textContent}.`);save()})}

  function talentsDialog(){const choices=Object.entries(state.talents||{}).map(([n,r])=>`<div class="recipe-preview"><b>${n}</b><small>${r} · Creation selection</small></div>`).join('');openModal(`<div class="eyebrow">TALENTS & PROGRESSION</div><h2>${state.rank} path</h2><p>Your creation build used ${state.talentPoints||0} / 100 talent points. The original MVP uses five talents at creation: Mana Pool, Cast Speed, Proficiency, Learning Speed and Elemental Affinity.</p>${choices}<div class="recipe-preview"><b>Progression</b><small>Level ${state.level} / 25 Mortal · ${state.points} banked level points · ${state.talentNodes} tree nodes allocated. Ascension opens at the level wall and its required shard/trial.</small></div><div class="actions"><button class="btn primary" id="close-talents">CLOSE</button></div>`);$('close-talents').onclick=closeModal}
  function helpDialog(){openModal(`<div class="eyebrow">FIELD GUIDE</div><h2>Controls</h2><p><b>WASD</b> move · <b>J</b> action · <b>Q</b> cast spell · <b>E</b> interact · <b>F</b> Spellforge · <b>R</b> Battle Aura · <b>Shift</b> dash.</p><p>Drag the 3D scene to orbit the camera. Use the mouse wheel to zoom. Open World Map to travel between the hub and three frontier zones.</p><div class="actions"><button class="btn primary" id="close-help">GOT IT</button></div>`);$('close-help').onclick=closeModal}
  function openCharacterCreator(){
    creatorMode=state.created?'edit':'new';
    if(!creatorInitialized)initializeCreator();
    else{populateRaceOptions();populateClassOptions();buildTalentControls();}
    $('create-name').value=state.name||'Wayfarer';
    $('creator-overlay').classList.remove('hidden');creatorOpen=true;
    if(rendererReady){mountRendererInCreator(true);updateCharacterPreview();updateCamera(0);}
    toast(creatorMode==='edit'?'Character customization opened. Your progress will be preserved.':'Character creation opened.');
  }
  function resetGame(){if(!confirm('Start a new character? Your local save will be replaced.'))return;creatorMode='new';localStorage.removeItem('firstLightSave');state=freshState();player={x:0,y:0,z:0,yaw:0,hp:100,maxHp:100,mana:100,maxMana:100,stamina:100,maxStamina:100,attackCd:0,castCd:0,dashCd:0,invuln:0,aura:false};if(rendererReady){createZone('hub');makePlayer();mountRendererInCreator(true)}$('creator-overlay').classList.remove('hidden');creatorOpen=true;initializeCreator();updateUI();toast('New character creation.');}

  function updateUI(saveNow=true){
    if(!state)return;$('hero-name').textContent=state.name||'Wayfarer';$('hero-class').textContent=`${state.subrace||state.race||'Common Human'} · ${state.class||'Mage'} · ${state.rank||'Untrained'}`;$('level').textContent=`LV ${state.level||1}`;
    $('hp-text').textContent=`${Math.ceil(player.hp)} / ${player.maxHp}`;$('mana-text').textContent=`${Math.ceil(player.mana)} / ${player.maxMana}`;$('stamina-text').textContent=`${Math.ceil(player.stamina)} / ${player.maxStamina}`;
    $('hp-bar').style.width=`${100*player.hp/player.maxHp}%`;$('mana-bar').style.width=`${100*player.mana/player.maxMana}%`;$('stamina-bar').style.width=`${100*player.stamina/player.maxStamina}%`;
    $('xp-text').textContent=`${Math.floor(state.xp||0)} / ${state.xpNext||100}`;$('xp-bar').style.width=`${100*(state.xp||0)/(state.xpNext||100)}%`;
    $('spell-name').textContent=state.spell.name;$('spell-desc').textContent=`${state.spell.form} · ${state.spell.shape} · ${state.spell.behavior}`;$('technique-name').textContent=state.actionLabel||'Class Technique';$('technique-desc').textContent=`${state.class} discipline · ${state.actionPower||16} power`;$('gold').textContent=state.gold||0;$('kills').textContent=state.kills||0;$('tier-label').textContent=`TIER ${state.spell.tier||1}`;
    $('quest-title').textContent=state.quest===0?'A Spark of Understanding':state.quest===1?'Shape your first spell':state.quest===2?'Lessons in the wild':'A New Elemental Path';$('quest-text').textContent=state.quest===0?'Speak to the Spellforge Keeper in the Crossroads.':state.quest===1?'Build a compatible Tier 1 spell at the Spellforge.':state.quest===2?'Defeat three creatures, then return to the town noticeboard.':'Your first shard has been recovered. Explore the region.';$('quest-step').textContent=`${Math.min(3,state.quest===0?0:state.quest===1?1:state.quest===2?2:3)} / 3 milestones`;$('quest-progress').style.width=`${(state.quest===0?0:state.quest===1?33:state.quest===2?66:100)}%`;
    if(saveNow&&state.created)save();
  }

  function onPointerDown(e){if(!rendererReady)return;if(e.button!==0&&e.button!==2)return;pointer={x:e.clientX,y:e.clientY};dragging=true;renderer.domElement.setPointerCapture?.(e.pointerId)}
  function onPointerMove(e){if(!rendererReady||!dragging||!pointer)return;const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;pointer={x:e.clientX,y:e.clientY};cameraYaw-=dx*.006;cameraPitch=THREE.MathUtils.clamp(cameraPitch+dy*.003,-.05,.72)}
  function onPointerUp(){dragging=false;pointer=null}
  function onWheel(e){if(!rendererReady)return;e.preventDefault();cameraDistance=THREE.MathUtils.clamp(cameraDistance+e.deltaY*.012,7,18)}
  function keyDown(e){const k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();keys[k]=true;if(e.repeat)return;if(k==='j')action();if(k==='q')castSpell();if(k==='e')interact();if(k==='f')showForge();if(k==='r')toggleAura();if(k==='shift')dash();if(k==='escape')closeModal()}
  function keyUp(e){keys[e.key.toLowerCase()]=false}
  function bind(){
    window.addEventListener('keydown',keyDown);window.addEventListener('keyup',keyUp);
    $('help-btn').onclick=helpDialog;$('reset-btn').onclick=resetGame;$('customize-btn').onclick=openCharacterCreator;$('talents-btn').onclick=talentsDialog;$('zones-btn').onclick=showZoneMap;$('forge-btn').onclick=showForge;
    $('modal').addEventListener('click',e=>{if(e.target===$('modal'))closeModal()});
    $('creator-form').addEventListener('keydown',e=>{if(e.key===' '&&e.target.tagName==='INPUT')e.stopPropagation()});
  }
  function frame(){requestAnimationFrame(frame);if(!renderer)return;const dt=Math.min(.04,clock.getDelta());if(state.created)update(dt);else{if(playerGroup&&!dragging)playerGroup.rotation.y+=dt*.25;updateCamera(dt)}renderer.render(scene,camera)}

  // Boot: character creation works independently of WebGL, with a clear fallback message.
  state=safeLoad();
  const oldCreated=!!state.created;
  if(!RACES[state.race]){state.race='Human';state.subrace='Common Human'}
  if(!getRawSubrace(state.race,state.subrace)){state.subrace=RACES[state.race].subraces[0].name}
  if(!CLASSES[state.class])state.class='Mage';
  if(!FORM_META[state.affinity])state.affinity='Thermal';
  state.skin=normaliseSkin(state.skin||SKIN,state.race);
  const savedSpec=getSubraceData(state.race,state.subrace);
  if(oldCreated){player.maxHp=Math.round(100*savedSpec.hp);player.hp=player.maxHp;player.maxMana=Math.round(100*Math.max(.7,1+savedSpec.mana*.055));player.mana=player.maxMana;player.maxStamina=100;player.stamina=100;}
  creatorMode=oldCreated?'edit':'new';
  // Always populate the creator, even when a prior save means its overlay starts hidden.
  initializeCreator();
  rendererReady=initThree();
  if(rendererReady){
    if(oldCreated){player.x=0;player.z=3;createZone(state.zone||'hub');makePlayer();creatorOpen=false;$('creator-overlay').classList.add('hidden');mountRendererInCreator(false)}
    else{player.x=0;player.z=3;createZone('hub');makePlayer();mountRendererInCreator(true);creatorOpen=true;}
  }else{
    if(oldCreated){creatorOpen=false;$('creator-overlay').classList.add('hidden');}
    else{creatorOpen=true;}
    const preview=document.querySelector('.preview-window');if(preview&&!preview.querySelector('.webgl-error'))preview.insertAdjacentHTML('afterbegin','<div class="webgl-error"><b>3D character preview is waiting for graphics access.</b><span>All character options remain available. Check internet access for Three.js and browser hardware acceleration to render the live scene.</span></div>');
  }
  bind();updateUI(false);if(rendererReady)frame();

})();
// Character creation: display the class's ten documented specializations, locked until Awakened.