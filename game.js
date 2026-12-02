import * as THREE from 'three';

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
    Demon:{subraces:Array.from({length:9},(_,i)=>{const k=i+1,s=k<=4?(5-k)/4:0;return {name:`Bloodline Class ${k}`,nodes:Math.round(200+100*(9-k)/8),points:12+(k-1),str:k<=4?1+.8*s:1.1,hp:1+.5*s,def:1+.2*s,mana:3*s,desc:k<=4?`Demon King bloodline. +${Math.round(70*s)}% curse resistance; marked and hunted.`:'Regular demon bloodline with no special s scaling.'}})}
    },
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
  let toastTimer = 0, saveTimer = null, creatorOpen = true, renderMount = null;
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
      renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});
      renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.35));
      renderer.setSize(container.clientWidth||900,container.clientHeight||560);renderMount=container;
      renderer.shadowMap.enabled=false;
      renderer.outputColorSpace=THREE.SRGBColorSpace;
      renderer.toneMapping=THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure=1.12;
      container.appendChild(renderer.domElement);
      scene=new THREE.Scene();scene.background=new THREE.Color(0x17271e);scene.fog=new THREE.FogExp2(0x17271e,.014);
      camera=new THREE.PerspectiveCamera(52,1,.1,220);
      camera.position.set(0,8,13);
      clock=new THREE.Clock();
      scene.add(new THREE.HemisphereLight(0xcfe8d2,0x344333,2.0));
      const sun=new THREE.DirectionalLight(0xffe4b5,2.1);sun.position.set(-24,34,18);scene.add(sun);
      const fill=new THREE.DirectionalLight(0x8eb8d6,.65);fill.position.set(18,13,-18);scene.add(fill);
      worldRoot=new THREE.Group();scene.add(worldRoot);
      createZone('hub');
      makePlayer();
      resize();
      window.addEventListener('resize',resize);
      renderer.domElement.addEventListener('pointerdown',onPointerDown);
      window.addEventListener('pointermove',onPointerMove);
      window.addEventListener('pointerup',onPointerUp);
      renderer.domElement.addEventListener('wheel',onWheel,{passive:false});
      renderer.domElement.addEventListener('contextmenu',e=>e.preventDefault());
      return true;
    }catch(error){
      console.error(error);container.innerHTML='<div class="webgl-error">Your browser could not start the 3D renderer. Try enabling hardware acceleration and reload the page.</div>';return false;
    }
  }
  function resize(){if(!renderer||!camera)return;const target=renderMount||container;const w=Math.max(1,target.clientWidth),h=Math.max(1,target.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
  function mountRendererInCreator(show){if(!renderer)return;renderMount=show?document.querySelector('.preview-window'):container;renderMount.insertBefore(renderer.domElement,renderMount.firstChild);renderer.domElement.style.width='100%';renderer.domElement.style.height='100%';resize()}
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
    zoneId=id;state.zone=id;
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
    if(playerGroup)scene.remove(playerGroup);
    playerGroup=buildCharacter(getAppearanceFromState());scene.add(playerGroup);
    playerGroup.position.set(player.x,0,player.z);
    playerAura=mesh(new THREE.TorusGeometry(1.15,.055,7,30),new THREE.MeshBasicMaterial({color:0xb9a3f0,transparent:true,opacity:.7}),[0,.1,0],null,[-Math.PI/2,0,0]);
    playerGroup.add(playerAura);playerAura.visible=false;
  }
  function getAppearanceFromState(){return {race:state.race,subrace:state.subrace,gender:state.gender,height:state.height,face:state.face,hair:state.hair,scar:state.scar,skin:state.skin,hairColor:state.hairColor}}
  function buildCharacter(a){
    const root=new THREE.Group();
    const sk=material(new THREE.Color(a.skin||SKIN)),hair=material(new THREE.Color(a.hairColor||HAIR_DEFAULT)),cloth=material(state?.class==='Warrior'?0x536d5d:state?.class==='Spellblade'?0x536080:0x425d73),trim=material(0xc5a66e,.65,.15),dark=material(0x282722);
    const height=Number(a.height)||1,frame=a.gender==='Feminine'?.86:a.gender==='Androgynous'?.93:1;
    const dwarf=a.race==='Dwarf',bodyScale=dwarf?.86:1;
    const torso=mesh(new THREE.CapsuleGeometry(.55,.78,4,7),cloth,[0,1.55,0],[frame,1,bodyScale]);root.add(torso);
    // Short cloak and belt details.
    const cape=mesh(new THREE.ConeGeometry(.73,1.48,6),material(0x34483e),[0,1.4,-.32],[1,1, .5],[Math.PI,0,0]);root.add(cape);
    box(root,[0,1.19,.02],[.92,.12,.66],0x715c3c);
    const legMat=material(0x333d3a);
    for(const x of [-.23,.23]){
      cylinder(root,[x,.55,0],.19,.24,.78,0x343d3a,7);
      sphere(root,[x,.16,.12],[.25,.15,.38],0x41382d,1);
    }
    for(const x of [-.68,.68]){
      cylinder(root,[x,1.7,0],.17,.21,.82,0x3d4c4b,7,[0,0,x<0?-.17:.17]);
      sphere(root,[x,1.23,.02],[.19,.2,.18],sk.color,1);
    }
    // Face shape and head.
    let faceScale=[.46,.55,.43];if(a.face==='Angular')faceScale=[.47,.56,.40];if(a.face==='Round')faceScale=[.5,.49,.46];if(a.face==='Long')faceScale=[.43,.61,.42];
    const head=mesh(new THREE.IcosahedronGeometry(1,2),sk,[0,2.42,0],faceScale);root.add(head);
    sphere(root,[-.18,2.49,.36],[.045,.055,.035],0x241e19,1);sphere(root,[.18,2.49,.36],[.045,.055,.035],0x241e19,1);
    sphere(root,[0,2.35,.43],[.08,.12,.085],sk.color,1);
    // Ears differ by lineage.
    if(a.race==='Elf'){
      const earL=cone(root,[-.51,2.43,0],.14,.55,sk.color,4,[0,0,Math.PI/2]);const earR=cone(root,[.51,2.43,0],.14,.55,sk.color,4,[0,0,-Math.PI/2]);
    }else{
      sphere(root,[-.47,2.4,0],[.11,.17,.09],sk.color,1);sphere(root,[.47,2.4,0],[.11,.17,.09],sk.color,1);
    }
    // Hair styles are procedural low-poly silhouettes.
    const style=a.hair||'Short curls';
    if(style!=='Bald'){
      if(style==='Afro')sphere(root,[0,2.84,-.005],[.66,.47,.57],hair.color,1);
      else if(style==='Top knot'){sphere(root,[0,2.82,-.03],[.53,.26,.5],hair.color,1);sphere(root,[0,3.22,-.08],[.2,.28,.2],hair.color,1)}
      else if(style==='Long waves'){sphere(root,[0,2.79,-.07],[.53,.34,.52],hair.color,1);box(root,[0,2.26,-.43],[.86,1.0,.25],hair.color);}
      else if(style==='Braids'||style==='Locs'){
        sphere(root,[0,2.79,-.02],[.52,.27,.5],hair.color,1);
        for(let i=0;i<7;i++){const x=-.4+i*.13;cylinder(root,[x,2.48,-.2],style==='Locs'?.055:.035,.06,.9+(i%2)*.2,hair.color,5,[0,0,(i-3)*.035]);}
      }else if(style==='Undercut'){sphere(root,[0,2.78,-.05],[.49,.24,.5],hair.color,1);box(root,[0,2.94,.17],[.6,.18,.38],hair.color);}
      else{sphere(root,[0,2.8,-.04],[.53,.27,.52],hair.color,1);for(let i=0;i<9;i++){const x=((i%3)-1)*.25,z=-.3+Math.floor(i/3)*.18;sphere(root,[x,2.92+(i%2)*.045,z],[.14,.12,.14],hair.color,0)}}
    }
    // Scars are deliberately cosmetic; tiny coloured strokes on the face.
    if(a.scar&&a.scar!=='None'){
      const scarMat=material(0x70453a);
      const pts=a.scar==='Twin scars'?[-.16,.12]:[.19];
      pts.forEach((x,i)=>{const scar=mesh(new THREE.BoxGeometry(.035,.25,.025),scarMat,[x,2.5,.42],[1,1,1],[0,0,(i%2?-.5:.4)]);root.add(scar)})
    }
    // A few signature racial details, in addition to the selected skin tone.
    if(a.race==='Demon'||a.race==='Dragon'){
      for(const x of [-.31,.31]){const h=cone(root,[x,3.02,-.05],.16,.62,a.race==='Demon'?0x584039:0x77736a,5,[0,0,x<0?.24:-.24]);}
    }
    if(a.race==='Dragon'){
      const scaleMat=material(0x667c69);
      for(let i=0;i<4;i++)cone(root,[0,2.22-i*.28,-.49],.14,.34,scaleMat.color,5,[Math.PI/2,0,0]);
    }
    if(a.race==='Dwarf'){
      sphere(root,[0,2.15,.32],[.24,.19,.18],0x6f4b36,1);
    }
    root.scale.y=height*bodyScale;
    root.userData.baseY=0;
    return root;
  }
  function updateCharacterPreview(){
    if(!state)return;
    const app=getCreatorAppearance();state.race=app.race;state.subrace=app.subrace;state.gender=app.gender;state.height=app.height;state.face=app.face;state.hair=app.hair;state.scar=app.scar;state.skin=app.skin;state.hairColor=app.hairColor;state.class=$('class-select').value||state.class;
    if(playerGroup){const pos=playerGroup.position.clone();scene.remove(playerGroup);playerGroup=buildCharacter(app);playerGroup.position.copy(pos);scene.add(playerGroup);playerAura=mesh(new THREE.TorusGeometry(1.15,.055,7,30),new THREE.MeshBasicMaterial({color:0xb9a3f0,transparent:true,opacity:.7}),[0,.1,0],null,[-Math.PI/2,0,0]);playerGroup.add(playerAura);playerAura.visible=!!player.aura;}
    $('preview-race').textContent=(app.subrace||app.race).toUpperCase();$('preview-class').textContent=`${$('class-select').value||'MAGE'} · ${$('rank-preview').textContent.toUpperCase()} PATH`;
    updateRaceNote();
  }
  function getCreatorAppearance(){return {race:$('race-select').value,subrace:$('subrace-select').value,gender:$('gender-select').value,height:Number($('height-select').value),face:$('face-select').value,hair:$('hair-select').value,scar:$('scar-select').value,skin:document.querySelector('.swatch.active')?.dataset.skin||SKIN,hairColor:$('hair-colour').value}}

  function populateRaceOptions(){
    $('race-select').innerHTML=Object.keys(RACES).map(r=>`<option value="${r}">${r}</option>`).join('');
    $('race-select').value=state.race in RACES?state.race:'Human';populateSubraceOptions();
  }
  function populateSubraceOptions(){
    const race=$('race-select').value,opts=RACES[race].subraces;
    $('subrace-select').innerHTML=opts.map(s=>`<option value="${s.name}">${s.name}</option>`).join('');
    const previous=state.subrace;
    $('subrace-select').value=opts.some(s=>s.name===previous)?previous:opts[0].name;
    updateRaceNote();updateCreatorStats();
  }
  function updateRaceNote(){
    const race=$('race-select')?.value||state.race,sub=$('subrace-select')?.value||state.subrace;
    const spec=RACES[race]?.subraces.find(x=>x.name===sub)||RACES.Human.subraces[0];
    $('race-note').textContent=`${race} · ${spec.desc}`;
    $('preview-health').textContent=spec.hp===1?'Balanced':spec.hp>1?'High durability':'Reduced health profile';
    $('preview-magic').textContent=spec.mana===0?'Baseline pool':spec.mana>0?'Expanded mana profile':'Smaller mana pool';
    $('preview-nodes').textContent=`${spec.nodes} nodes`;
  }
  function populateClassOptions(){
    $('class-select').innerHTML=Object.entries(CLASSES).map(([name,c])=>`<option value="${name}">${name}${c.mvp?' · MVP':''}</option>`).join('');
    $('class-select').value=state.class in CLASSES?state.class:'Mage';updateClassNote();
  }
  function updateClassNote(){const name=$('class-select').value,c=CLASSES[name];$('class-note').textContent=`${name} · ${c.systems}. ${c.passive}. ${c.mvp?'Included in the original MVP.':'Full-design class; outside the original MVP slice.'}`;
    const select=$('subclass-select');select.innerHTML=`<option value="">Locked — unlock at Awakened (Category 2)</option>`+c.sub.map(n=>`<option disabled>${n}</option>`).join('');
    const list=$('specialization-preview');if(list)list.innerHTML=c.sub.map((n,i)=>`<span class="specialization-chip"><small>${String(i+1).padStart(2,'0')}</small>${n}</span>`).join('');
  }
  function buildTalentControls(){
    $('talent-list').innerHTML=TALENTS.map(t=>`<div class="talent-row"><label for="talent-${slug(t.id)}">${t.id}<small>${t.desc}</small></label><select id="talent-${slug(t.id)}" data-talent="${t.id}">${TALENT_RANKS.map(r=>`<option value="${r.name}">${r.name}</option>`).join('')}</select><b data-cost-for="${slug(t.id)}">0</b></div>`).join('');
    TALENTS.forEach(t=>{$(`talent-${slug(t.id)}`).value=state.talents[t.id]||'Untrained'});
    document.querySelectorAll('[data-talent]').forEach(sel=>sel.addEventListener('change',updateTalentBudget));updateTalentBudget();
  }
  function slug(s){return s.toLowerCase().replace(/[^a-z0-9]+/g,'-')}
  function updateTalentBudget(){
    let spent=0,maxRank='Untrained',maxIndex=0;
    document.querySelectorAll('[data-talent]').forEach(sel=>{const rank=TALENT_RANKS.find(r=>r.name===sel.value)||TALENT_RANKS[0];spent+=rank.cost;$(`[data-cost-for="${slug(sel.dataset.talent)}"]`).textContent=rank.cost;state.talents[sel.dataset.talent]=sel.value;const idx=TALENT_RANKS.indexOf(rank);if(idx>maxIndex){maxIndex=idx;maxRank=rank.name}});
    state.talentPoints=spent;state.rank=maxRank;$('talent-points').textContent=`${spent} / 100`;$('talent-points').style.color=spent>100?'#f18c83':'';$('rank-preview').textContent=maxRank;$('preview-class').textContent=`${$('class-select').value} · ${maxRank.toUpperCase()} PATH`;
    $('talent-points').parentElement.style.borderColor=spent>100?'#a75f55':'';
    $('creator-form').querySelector('.create-submit').disabled=spent>100;
    return spent;
  }
  function updateCreatorStats(){updateRaceNote()}
  function initializeCreator(){
    $('race-select').addEventListener('change',()=>{populateSubraceOptions();updateCharacterPreview()});
    $('subrace-select').addEventListener('change',()=>{updateCreatorStats();updateCharacterPreview()});
    $('class-select').addEventListener('change',()=>{updateClassNote();updateCharacterPreview()});
    ['gender-select','height-select','face-select','hair-select','scar-select','hair-colour'].forEach(id=>$(id).addEventListener('input',()=>{if(id==='height-select')$('height-value').textContent=heightLabel(Number($(id).value));updateCharacterPreview()}));
    $('skin-swatches').addEventListener('click',e=>{const sw=e.target.closest('[data-skin]');if(!sw)return;document.querySelectorAll('.swatch').forEach(b=>b.classList.remove('active'));sw.classList.add('active');updateCharacterPreview()});
    $('creator-form').addEventListener('submit',e=>{e.preventDefault();commitCharacter()});
    $('height-value').textContent='Average';
    populateRaceOptions();populateClassOptions();buildTalentControls();
    $('gender-select').value=state.gender;$('height-select').value=String(state.height||1);$('face-select').value=state.face||'Oval';$('hair-select').value=state.hair||'Short curls';$('scar-select').value=state.scar||'None';$('hair-colour').value=state.hairColor||HAIR_DEFAULT;$('affinity-select').value=state.affinity||'Thermal';
    document.querySelectorAll('.swatch').forEach(b=>b.classList.toggle('active',b.dataset.skin===(state.skin||SKIN)));
    if(!document.querySelector('.swatch.active'))document.querySelector('.swatch').classList.add('active');
    $('height-value').textContent=heightLabel(Number($('height-select').value));
    updateCharacterPreview();
  }
  function heightLabel(v){return v<.95?'Short':v>1.05?'Tall':'Average'}
  function commitCharacter(){
    if(updateTalentBudget()>100){toast('Creation talent budget cannot exceed 100 points.');return}
    const app=getCreatorAppearance();state.name=$('create-name').value.trim().slice(0,20)||'Wayfarer';state.race=app.race;state.subrace=app.subrace;state.gender=app.gender;state.height=app.height;state.face=app.face;state.hair=app.hair;state.scar=app.scar;state.skin=app.skin;state.hairColor=app.hairColor;state.class=$('class-select').value;state.affinity=$('affinity-select').value;state.rank=state.rank||'Untrained';
    const spec=RACES[state.race].subraces.find(x=>x.name===state.subrace)||RACES.Human.subraces[0];
    const classBonus=state.class==='Warrior'?1.12:state.class==='Mage'?1:state.class==='Spellblade'?1.05:1;
    player.maxHp=Math.round(100*spec.hp);player.hp=player.maxHp;player.maxMana=Math.round(100*Math.max(.7,1+spec.mana*.055));player.mana=player.maxMana;player.maxStamina=Math.round(100*(state.class==='Warrior'?1.2:1));player.stamina=player.maxStamina;player.attackCd=0;player.castCd=0;player.dashCd=0;player.invuln=0;player.aura=false;player.x=0;player.z=3;player.yaw=0;
    state.level=1;state.xp=0;state.xpNext=100;state.points=0;state.kills=0;state.gold=25;state.quest=0;state.created=true;state.actionLabel=state.class==='Mage'?'Arcane Pulse':state.class==='Artificer'?'Rune Pulse':'Discipline Burst';state.actionPower=Math.round(16*classBonus);state.spell={name:`${state.affinity==='Thermal'?'Flame':state.affinity==='Kinetic'?'Gale':state.affinity==='Chemical'?'Toxin':state.affinity==='Gravitational'?'Stone':'Spark'} Bolt`,element:ELEMENTS[state.affinity][0],form:state.affinity,shape:'Bolt',behavior:'Direct',tier:1,damage:24,mana:14};
    if(playerGroup)scene.remove(playerGroup);makePlayer();creatorOpen=false;$('creator-overlay').classList.add('hidden');createZone('hub');updateUI();save();toast(`Welcome, ${state.name}. Your journey begins.`);
  }

  function makeEnemyModel(type){
    const g=new THREE.Group(),body=material(type.color),dark=material(0x302c27),light=material(0xd7c9a7);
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
    enemies.forEach(e=>e.group&&scene.remove(e.group));enemies=[];
    const list=ENEMY_TYPES.filter(t=>t.zone===zoneId&&!t.boss);
    for(let i=0;i<5;i++){
      const type=list[i%list.length],x=(Math.random()-.5)*44,z=(Math.random()-.5)*44;
      createEnemy(type,x,z);
    }
    if(zoneId==='ashen'&&state.quest>=2&&state.kills>=2&&!state.shard)createEnemy(ENEMY_TYPES.find(t=>t.boss),21,-18);
  }
  function createEnemy(type,x,z){const group=makeEnemyModel(type);group.position.set(x,0,z);scene.add(group);enemies.push({...type,x,z,hp:type.hp,maxHp:type.hp,attackCd:1+Math.random()*2,hit:0,group});}
  function spawnProjectile(){
    const form=state.spell.form,color=FORM_COLORS[form],dir=new THREE.Vector3(Math.sin(player.yaw),0,Math.cos(player.yaw));
    const start=new THREE.Vector3(player.x,1.55,player.z).addScaledVector(dir,1.2);
    const orb=mesh(new THREE.IcosahedronGeometry(.22,1),new THREE.MeshBasicMaterial({color}),start.toArray(),null);scene.add(orb);
    const glow=mesh(new THREE.IcosahedronGeometry(.34,1),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.23}),start.toArray(),null);scene.add(glow);
    projectiles.push({mesh:orb,glow,velocity:dir.multiplyScalar(14),life:2,damage:state.spell.damage,form,pierce:state.spell.behavior==='Piercing'});
  }
  function createSlash(){
    const arc=mesh(new THREE.TorusGeometry(1.8,.065,6,24,Math.PI*1.2),new THREE.MeshBasicMaterial({color:0xe4c38b,transparent:true,opacity:.85}),[player.x,.8,player.z],[1,1,1],[-Math.PI/2,0,player.yaw]);scene.add(arc);effects.push({mesh:arc,life:.22});
  }
  function action(){if(!state.created)return;if(player.attackCd>0||player.stamina<9)return;player.attackCd=.52;player.stamina=Math.max(0,player.stamina-9);createSlash();let hit=false;
    enemies.slice().forEach(e=>{const d=Math.hypot(e.x-player.x,e.z-player.z);if(d<3.1){damageEnemy(e,state.actionPower+(state.class==='Warrior'?6:0));hit=true}});if(hit)toast('A clean strike lands.');updateUI();}
  function castSpell(){if(!state.created)return;if(player.castCd>0)return toast('Gathering energy…');if(player.mana<state.spell.mana)return toast('Not enough mana.');player.castCd=.56;player.mana-=state.spell.mana;spawnProjectile();updateUI()}
  function toggleAura(){if(!state.created)return;player.aura=!player.aura;playerAura.visible=player.aura;toast(player.aura?'Battle Aura · Vigor active.':'Battle Aura dismissed.');save()}
  function dash(){if(!state.created||player.dashCd>0||player.stamina<20)return;player.dashCd=.8;player.stamina-=20;player.invuln=.27;const dir=new THREE.Vector3(Math.sin(player.yaw),0,Math.cos(player.yaw));player.x+=dir.x*2.6;player.z+=dir.z*2.6;}
  function damageEnemy(e,amount){e.hp-=amount;e.hit=.15;e.group.scale.setScalar(1.035);if(e.group.userData.healthBar)e.group.userData.healthBar.scale.x=Math.max(.01,e.hp/e.maxHp);if(e.hp<=0)defeatEnemy(e)}
  function defeatEnemy(e){scene.remove(e.group);enemies=enemies.filter(x=>x!==e);state.kills++;state.gold+=e.boss?80:6+Math.floor(Math.random()*7);gainXP(e.xp);createBurst(e.x,e.z,e.color,16);toast(`${e.name} defeated · +${e.xp} XP`);if(e.boss){state.shard=true;state.quest=3;openModal(`<div class="eyebrow">CODEX SHARD RECOVERED</div><h2>The first fragment remembers you.</h2><p>The Cinder Matron falls. A shard of the Codex of All Knowledge is yours. In this prototype it marks the end of the first boss encounter.</p><div class="actions"><button class="btn primary" id="claim-shard">CLAIM THE SHARD</button></div>`);$('claim-shard').onclick=closeModal;}updateUI();save();}
  function createBurst(x,z,color,n){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,r=.2+Math.random()*1.1;const p=mesh(new THREE.IcosahedronGeometry(.06+Math.random()*.05,0),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.9}),[x,1+Math.random()*1.8,z]);scene.add(p);effects.push({mesh:p,life:.35+Math.random()*.4,velocity:new THREE.Vector3(Math.cos(a)*r,Math.random()*2,Math.sin(a)*r)})}}
  function damagePlayer(n){if(player.invuln>0)return;player.hp=Math.max(0,player.hp-n);player.invuln=.4;if(player.hp===0){player.hp=player.maxHp;player.mana=player.maxMana*.6;player.stamina=player.maxStamina;player.x=0;player.z=3;createZone('hub');toast('The healer returns you to the Crossroads.');}updateUI()}
  function gainXP(n){state.xp+=n;while(state.xp>=state.xpNext&&state.level<25){state.xp-=state.xpNext;state.level++;state.points+=RACES[state.race].subraces.find(s=>s.name===state.subrace)?.points||20;state.xpNext=Math.round(100+state.level*36);player.maxHp+=5;player.maxMana+=4;player.maxStamina+=3;player.hp=player.maxHp;toast(`Level ${state.level} reached · +${state.points} banked talent points`)}if(state.level>=25&&state.xp>=state.xpNext){state.xp=state.xpNext;toast('Mortal level wall reached. Ascension is the next path.')}}

  function update(dt){
    if(!state.created)return;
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
  function showZoneMap(){openModal(`<div class="eyebrow">WORLD MAP · STARTER REGION</div><h2>Choose your next destination.</h2><p>One frontier region surrounds the Crossroads. Each zone is tied to a different elemental form.</p><div class="modal-grid">${[['hub','The Crossroads','Town · Spellforge, smith, healer'],['ashen','Ashen Ruins','Thermal · Flame, Frost and Magma'],['mire','Mirewood','Chemical · Toxin, Verdant and Rust'],['wind','Windcliff','Kinetic · Gale, Impact and Quake']].map(([id,n,d])=>`<button class="choice ${id===zoneId?'selected':''}" data-zone="${id}"><b>${n}</b><small>${d}</small></button>`).join('')}</div><div class="actions"><button class="btn" id="close-map">CLOSE</button></div>`);$('close-map').onclick=closeModal;document.querySelectorAll('[data-zone]').forEach(b=>b.onclick=()=>{closeModal();player.x=0;player.z=0;createZone(b.dataset.zone);player.x=0;player.z=0;playerGroup.position.set(0,0,0);updateCamera(0);toast(`Entered ${$('zone-name').textContent}.`);save()})}

  function talentsDialog(){const choices=Object.entries(state.talents||{}).map(([n,r])=>`<div class="recipe-preview"><b>${n}</b><small>${r} · Creation selection</small></div>`).join('');openModal(`<div class="eyebrow">TALENTS & PROGRESSION</div><h2>${state.rank} path</h2><p>Your creation build used ${state.talentPoints||0} / 100 talent points. The original MVP uses five talents at creation: Mana Pool, Cast Speed, Proficiency, Learning Speed and Elemental Affinity.</p>${choices}<div class="recipe-preview"><b>Progression</b><small>Level ${state.level} / 25 Mortal · ${state.points} banked level points · ${state.talentNodes} tree nodes allocated. Ascension opens at the level wall and its required shard/trial.</small></div><div class="actions"><button class="btn primary" id="close-talents">CLOSE</button></div>`);$('close-talents').onclick=closeModal}
  function helpDialog(){openModal(`<div class="eyebrow">FIELD GUIDE</div><h2>Controls</h2><p><b>WASD</b> move · <b>J</b> action · <b>Q</b> cast spell · <b>E</b> interact · <b>F</b> Spellforge · <b>R</b> Battle Aura · <b>Shift</b> dash.</p><p>Drag the 3D scene to orbit the camera. Use the mouse wheel to zoom. Open World Map to travel between the hub and three frontier zones.</p><div class="actions"><button class="btn primary" id="close-help">GOT IT</button></div>`);$('close-help').onclick=closeModal}
  function resetGame(){if(!confirm('Start a new character? Your local save will be replaced.'))return;localStorage.removeItem('firstLightSave');state=freshState();player={x:0,y:0,z:0,yaw:0,hp:100,maxHp:100,mana:100,maxMana:100,stamina:100,maxStamina:100,attackCd:0,castCd:0,dashCd:0,invuln:0,aura:false};createZone('hub');makePlayer();$('creator-overlay').classList.remove('hidden');creatorOpen=true;initializeCreator();mountRendererInCreator(true);updateUI();toast('New character creation.');}

  function updateUI(saveNow=true){
    if(!state)return;$('hero-name').textContent=state.name||'Wayfarer';$('hero-class').textContent=`${state.subrace||state.race||'Common Human'} · ${state.class||'Mage'} · ${state.rank||'Untrained'}`;$('level').textContent=`LV ${state.level||1}`;
    $('hp-text').textContent=`${Math.ceil(player.hp)} / ${player.maxHp}`;$('mana-text').textContent=`${Math.ceil(player.mana)} / ${player.maxMana}`;$('stamina-text').textContent=`${Math.ceil(player.stamina)} / ${player.maxStamina}`;
    $('hp-bar').style.width=`${100*player.hp/player.maxHp}%`;$('mana-bar').style.width=`${100*player.mana/player.maxMana}%`;$('stamina-bar').style.width=`${100*player.stamina/player.maxStamina}%`;
    $('xp-text').textContent=`${Math.floor(state.xp||0)} / ${state.xpNext||100}`;$('xp-bar').style.width=`${100*(state.xp||0)/(state.xpNext||100)}%`;
    $('spell-name').textContent=state.spell.name;$('spell-desc').textContent=`${state.spell.form} · ${state.spell.shape} · ${state.spell.behavior}`;$('technique-name').textContent=state.actionLabel||'Class Technique';$('technique-desc').textContent=`${state.class} discipline · ${state.actionPower||16} power`;$('gold').textContent=state.gold||0;$('kills').textContent=state.kills||0;$('tier-label').textContent=`TIER ${state.spell.tier||1}`;
    $('quest-title').textContent=state.quest===0?'A Spark of Understanding':state.quest===1?'Shape your first spell':state.quest===2?'Lessons in the wild':'A New Elemental Path';$('quest-text').textContent=state.quest===0?'Speak to the Spellforge Keeper in the Crossroads.':state.quest===1?'Build a compatible Tier 1 spell at the Spellforge.':state.quest===2?'Defeat three creatures, then return to the town noticeboard.':'Your first shard has been recovered. Explore the region.';$('quest-step').textContent=`${Math.min(3,state.quest===0?0:state.quest===1?1:state.quest===2?2:3)} / 3 milestones`;$('quest-progress').style.width=`${(state.quest===0?0:state.quest===1?33:state.quest===2?66:100)}%`;
    if(saveNow&&state.created)save();
  }

  function onPointerDown(e){if(e.button!==0&&e.button!==2)return;pointer={x:e.clientX,y:e.clientY};dragging=true;renderer.domElement.setPointerCapture?.(e.pointerId)}
  function onPointerMove(e){if(!dragging||!pointer)return;const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;pointer={x:e.clientX,y:e.clientY};cameraYaw-=dx*.006;cameraPitch=THREE.MathUtils.clamp(cameraPitch+dy*.003,-.05,.72)}
  function onPointerUp(){dragging=false;pointer=null}
  function onWheel(e){e.preventDefault();cameraDistance=THREE.MathUtils.clamp(cameraDistance+e.deltaY*.012,7,18)}
  function keyDown(e){const k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();keys[k]=true;if(e.repeat)return;if(k==='j')action();if(k==='q')castSpell();if(k==='e')interact();if(k==='f')showForge();if(k==='r')toggleAura();if(k==='shift')dash();if(k==='escape')closeModal()}
  function keyUp(e){keys[e.key.toLowerCase()]=false}
  function bind(){
    window.addEventListener('keydown',keyDown);window.addEventListener('keyup',keyUp);
    $('help-btn').onclick=helpDialog;$('reset-btn').onclick=resetGame;$('talents-btn').onclick=talentsDialog;$('zones-btn').onclick=showZoneMap;$('forge-btn').onclick=showForge;
    $('modal').addEventListener('click',e=>{if(e.target===$('modal'))closeModal()});
    $('creator-form').addEventListener('keydown',e=>{if(e.key===' '&&e.target.tagName==='INPUT')e.stopPropagation()});
  }
  function frame(){requestAnimationFrame(frame);if(!renderer)return;const dt=Math.min(.04,clock.getDelta());if(state.created)update(dt);else{if(playerGroup&&!dragging)playerGroup.rotation.y+=dt*.25;updateCamera(dt)}renderer.render(scene,camera)}

  // Boot: if a legacy 2D save exists it is migrated to the creator's documented Common Human baseline.
  state=safeLoad();
  const oldCreated=state.created;
  if(oldCreated&&!RACES[state.race]){state.race='Human';state.subrace='Common Human'}
  if(oldCreated&&(!state.talents||typeof state.talents!=='object'))state.talents=freshState().talents;
  if(oldCreated){player.maxHp=100;player.hp=100;player.maxMana=100;player.mana=100;player.maxStamina=100;player.stamina=100;}
  if(initThree()){
    makePlayer();
    if(oldCreated){
      const spec=RACES[state.race]?.subraces.find(s=>s.name===state.subrace)||RACES.Human.subraces[0];
      player.maxHp=Math.round(100*spec.hp);player.hp=player.maxHp;player.maxMana=Math.round(100*Math.max(.7,1+spec.mana*.055));player.mana=player.maxMana;player.maxStamina=100;player.stamina=100;player.x=0;player.z=3;playerGroup.position.set(0,0,3);creatorOpen=false;$('creator-overlay').classList.add('hidden');createZone(state.zone||'hub');
    }else{
      player.x=0;player.z=3;playerGroup.position.set(0,0,3);initializeCreator();mountRendererInCreator(true);creatorOpen=true;
    }
    bind();updateUI(false);frame();
  }
})();
// Character creation: display the class's ten documented specializations, locked until Awakened.