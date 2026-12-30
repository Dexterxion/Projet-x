/* Codex — extension de contenu et de combat. Tout reste autonome, sans CDN. */
(()=>{
 const extraSpells=[
  ['nova','Nova des cendres','Création','A',2,32,28,3,10,'Une explosion de braises arcanes consume la cible.','Ignis Nova !','damage'],
  ['mirror','Miroir des regrets','Réalité','S',2,30,0,3,12,'Un reflet arcanique restaure une part de ta vitalité.','Speculum Doloris !','shield'],
  ['frost','Tombeau de givre','Temps','A',2,26,22,3,9,'Fige le rythme de la cible.','Glacies Aeternum !','damage'],
  ['soulchain','Chaînes de l’âme','Âme','S',3,42,40,4,18,'Des liens spectraux drainent la force ennemie.','Anima Catena !','drain'],
  ['voidstep','Pas du néant','Ombre','A',2,24,0,2,7,'Une faille obscure détourne le coup et rend un peu de vitalité.','Umbra Saltus !','shield'],
  ['bloodmoon','Lune de sang','Âme','SS',3,52,54,5,24,'Une lune rouge réclame son tribut.','Sanguis Luna !','damage'],
  ['chronobreak','Rupture chronale','Temps','SS',4,68,58,6,30,'Brise une seconde et frappe entre deux instants.','Tempus Fracta !','damage'],
  ['worldseed','Graine des mondes','Création','S',3,45,0,4,14,'Fait éclore une énergie vitale et restaure 30 PV.','Origo Vitae !','heal'],
  ['paradox','Paradoxe vivant','Réalité','SSS',4,76,72,7,38,'Le réel se contredit autour de la cible.','Paradoxum !','chaos'],
  ['blackstar','Étoile noire','Ombre','EX',5,90,96,8,48,'Une étoile sans lumière absorbe tout sur son passage.','Astra Nihil !','damage'],
  ['soulmend','Couture des esprits','Âme','A',2,28,0,3,8,'Rassemble les fragments de vitalité et restaure 18 PV.','Anima Sana !','heal'],
  ['realitywall','Mur de l’impossible','Réalité','S',3,48,0,4,15,'Une paroi de réalité restaure 20 PV au porteur.','Mundus Defendo !','shield'],
  ['sigilfracture','Brisure des sceaux','Temps','A',2,28,24,3,11,'Une déchirure temporelle brise les protections symboliques de la cible.','Sigillum Frange !','damage'],
  ['soultempest','Tempête des âmes','Âme','S',3,45,34,4,18,'Un tourbillon spectral frappe la cible et restitue une part de mana.','Anima Tempestas !','drain'],
  ['worldbloom','Floraison du premier monde','Création','S',3,40,0,4,16,'Une graine primordiale restaure une large part de la vitalité.','Prima Origo !','heal'],
  ['truthaegis','Égide des vérités brisées','Réalité','S',4,52,0,5,20,'Une armure de réalités superposées protège le mage.','Veritas Aegis !','shield'],
  ['paradoxheart','Cœur paradoxal','Temps','SS',4,64,54,6,28,'Le sort déforme le réel, frappe la cible et exige un tribut vital.','Cor Paradoxum !','chaos'],
  ['lastdawn','Dernière aube noire','Ombre','EX',5,90,84,8,42,'Une dernière lueur obscure consume la cible au prix d’une forte instabilité.','Ultima Nox !','damage']
 ].map(([id,name,school,rank,level,cost,damage,cooldown,risk,description,incantation,effect])=>({id,name,school,rank,level,cost,damage,cooldown,risk,description,incantation,effect,condition:`Atteindre le niveau ${level} et progresser dans la Flèche du Codex.`}));
 extraSpells.find(spell=>spell.id==="soulchain").manaGain=16;
 extraSpells.find(spell=>spell.id==="worldseed").healAmount=30;
 extraSpells.find(spell=>spell.id==="soulmend").healAmount=18;
 extraSpells.find(spell=>spell.id==="mirror").shieldAmount=12;
 extraSpells.find(spell=>spell.id==="voidstep").shieldAmount=8;
 extraSpells.find(spell=>spell.id==="realitywall").shieldAmount=20;
 extraSpells.find(spell=>spell.id==="soultempest").manaGain=20;
 extraSpells.find(spell=>spell.id==="worldbloom").healAmount=32;
 extraSpells.find(spell=>spell.id==="truthaegis").shieldAmount=26;
 extraSpells.find(spell=>spell.id==="paradoxheart").selfCost=10;
 extraSpells.find(spell=>spell.id==="paradoxheart").goldGain=14;
 const unlockRules={
  sigilfracture:{casts:4},
  soultempest:{casts:8,gold:25},
  worldbloom:{casts:7,gold:30},
  truthaegis:{casts:10,pacts:1},
  paradoxheart:{casts:15,pacts:1},
  lastdawn:{casts:22,gold:100,pacts:2}
 };
 const unlockDescriptions={
  sigilfracture:"Niveau 2 et 4 incantations lancées.",
  soultempest:"Niveau 3, 8 incantations lancées et 25 éclats.",
  worldbloom:"Niveau 3, 7 incantations lancées et 30 éclats.",
  truthaegis:"Niveau 4, 10 incantations lancées et 1 pacte conclu.",
  paradoxheart:"Niveau 4, 15 incantations lancées et 1 pacte conclu.",
  lastdawn:"Niveau 5, 22 incantations lancées, 100 éclats et 2 pactes conclus."
 };
 extraSpells.forEach(spell=>{if(unlockRules[spell.id]){spell.unlock=unlockRules[spell.id];spell.condition=unlockDescriptions[spell.id]}});
 baseSpells.push(...extraSpells);
 const extraCards=[
  {id:'meteor',name:'Météore runique',type:'attack',cost:2,desc:'Inflige 15 dégâts.',icon:'☄️',damage:15},
  {id:'flame',name:'Marque incendiaire',type:'attack',cost:1,desc:'Inflige 5 dégâts et applique 3 brûlure.',icon:'🔥',damage:5,burn:3},
  {id:'venom',name:'Aiguille spectrale',type:'attack',cost:1,desc:'Inflige 4 dégâts et applique 2 poison.',icon:'🦂',damage:4,poison:2},
  {id:'fortress',name:'Forteresse d’éther',type:'skill',cost:2,desc:'Gagne 16 blocage.',icon:'🏰',block:16},
  {id:'focus',name:'Concentration absolue',type:'skill',cost:1,desc:'Pioche 1 carte.',icon:'🔮',draw:1},
  {id:'siphon',name:'Siphon du vide',type:'attack',cost:1,desc:'Inflige 6 dégâts et soigne 3 PV.',icon:'🕳️',damage:6,heal:3},
  {id:'storm',name:'Orage des arcanes',type:'attack',cost:2,desc:'Inflige 3 fois 5 dégâts.',icon:'🌩️',damage:15},
  {id:'ward',name:'Sceau miroir',type:'skill',cost:1,desc:'Gagne 7 blocage et affaiblit l’ennemi.',icon:'🪞',block:7,weak:1},
  {id:'sacrifice',name:'Offrande vitale',type:'power',cost:0,desc:'Perd 6 PV, gagne 1 énergie et pioche 1 carte.',icon:'🩸',self:6,energy:1,draw:1},
  {id:'execution',name:'Sentence du Codex',type:'attack',cost:3,desc:'Inflige 25 dégâts.',icon:'⚖️',damage:25},
  {id:'phoenix',name:'Plume du phénix',type:'skill',cost:1,desc:'Récupère 8 PV.',icon:'🪶',heal:8},
  {id:'gravity',name:'Puits gravitationnel',type:'attack',cost:2,desc:'Inflige 10 dégâts et applique 2 Faiblesse.',icon:'🌀',damage:10,weak:2}
 ];
 cardLibrary.push(...extraCards);
 const art={wolf:'🐺',skull:'💀',knight:'🛡️',demon:'👹',guardian:'🗿',specter:'👻',spider:'🕷️',dragon:'🐉',witch:'🧙'};
 enemySprite=function(kind){return `<div class="sprite2d" data-creature="${kind}"><span class="body">${art[kind]||"💀"}</span></div>`};
 function fx(symbol,profile="impact",options={}){if(window.CodexVFX?.burst(profile,options))return;const arena=$('arena');if(!arena)return;const el=document.createElement('div');el.className='battle-fx';el.textContent=symbol;arena.appendChild(el);setTimeout(()=>el.remove(),850)}
 function animateEnemy(cls){const el=$('enemySprite')?.querySelector('.sprite2d');if(!el)return;el.classList.remove('enemy-hit','enemy-attack','enemy-death');void el.offsetWidth;el.classList.add(cls);if(cls==='enemy-death')fx('☠️','death',{target:'#enemyFighter'})}
 const oldPlayCard=playCard;
 playCard=function(uid){const b=state.battle;if(!b)return;const c=b.hand.find(x=>x.uid===uid);if(!c||c.cost>b.energy)return;const before=b.enemy.hp;oldPlayCard(uid);if(state.battle!==b)return;if(c.damage){fx('✨','cast',{target:'#playerFighter',strength:.7});const profile=c.burn?'burn':c.poison?'poison':c.damage>=15?'critical':'impact';fx(c.burn?'🔥':c.poison?'☠️':c.damage>=15?'💥':'✨',profile,{target:'#enemyFighter'});animateEnemy(b.enemy.hp<=0?'enemy-death':'enemy-hit')}else if(c.block||c.heal){fx(c.heal?'💚':'🛡️',c.heal?'heal':'shield',{target:'#playerFighter'})}if(c.heal&&c.damage)fx('💚','heal',{target:'#playerFighter',strength:.7});if(c.burn)b.burn=(b.burn||0)+c.burn;if(c.poison)b.poison=(b.poison||0)+c.poison;renderStatusLine()};
 const oldEndTurn=endTurn;
 endTurn=function(){const b=state.battle;if(!b||b.over)return;const dot=(b.poison||0)+(b.burn||0);if(b.poison)fx('☠️','poison',{target:'#enemyFighter',strength:.7});if(b.burn)fx('🔥','burn',{target:'#enemyFighter',strength:.7});if(dot){b.enemy.hp-=dot;battleFeed(`Altérations : ${dot} dégâts (poison ${b.poison||0}, brûlure ${b.burn||0}).`);b.poison=Math.max(0,(b.poison||0)-1);b.burn=Math.max(0,(b.burn||0)-2);if(b.enemy.hp<=0){winBattle();animateEnemy('enemy-death');return}}animateEnemy('enemy-attack');fx('⚔️','impact',{target:'#playerFighter',strength:.85});oldEndTurn();renderStatusLine()};
 function renderStatusLine(){let arena=$('arena');if(!arena)return;let line=$('battleStatusLine');if(!line){line=document.createElement('div');line.id='battleStatusLine';line.className='battle-statusline';arena.after(line)}let b=state.battle;line.innerHTML=b?[(b.poison?`<span class="status-pill">☠ Poison : ${b.poison}</span>`:''),(b.burn?`<span class="status-pill">🔥 Brûlure : ${b.burn}</span>`:''),(b.weak?`<span class="status-pill">⬇ Faiblesse : ${b.weak}</span>`:'')].join(''):' '}
 const oldRenderCombat=renderCombat;
 renderCombat=function(){oldRenderCombat();renderStatusLine()};
 // Récompenses de cartes : plus de variété et présentation illustrée.
 const oldShowCardReward=showCardReward;
 showCardReward=function(){oldShowCardReward();const panel=$('rewardPanel');if(!panel)return;panel.querySelectorAll('[data-reward]').forEach(btn=>{const c=cardLibrary.find(x=>x.id===btn.dataset.reward);if(c)btn.insertAdjacentHTML('afterbegin',`<div style="font-size:27px;margin-bottom:5px">${c.icon}</div>`)});};
 // Plus de rencontres et des ennemis élites plus distincts.
 enemies.push(
  {name:'Araignée des cryptes',kind:'spider',hp:68,atk:10,xp:38,gold:14},
  {name:'Spectre fracturé',kind:'specter',hp:90,atk:13,xp:54,gold:19},
  {name:'Sorcière des cendres',kind:'witch',hp:100,atk:14,xp:62,gold:22},
  {name:'Drake du dernier sceau',kind:'dragon',hp:165,atk:20,xp:110,gold:50}
 );

 // Contrôleur de poses : chaque SVG vectoriel passe par plusieurs états d'animation.
 function pose(id, cls, duration=900){const el=$(id);if(!el)return;el.classList.remove(...cls.split(' ').map(x=>x+'-unused'));void el.offsetWidth;cls.split(' ').forEach(c=>el.classList.add(c));setTimeout(()=>cls.split(' ').forEach(c=>el.classList.remove(c)),duration)}
 function battleBanner(label){const arena=$('arena');if(!arena)return;const n=document.createElement('div');n.className='transformation-banner';n.textContent=label;arena.appendChild(n);setTimeout(()=>n.remove(),2200)}
 const basePlayCardAnimation=playCard;
 playCard=function(uid){const b=state.battle;if(!b||b.over)return;const c=b.hand.find(x=>x.uid===uid);if(!c||c.cost>b.energy)return;const mage=$('playerFighter');if(mage){mage.classList.remove('casting','attacking');void mage.offsetWidth;mage.classList.add((c.damage||c.burn||c.poison)?'attacking':'casting');setTimeout(()=>mage.classList.remove('casting','attacking'),1000)}const oldHp=b.enemy.hp;basePlayCardAnimation(uid);const foe=$('enemyFighter');if(foe&&b.enemy.hp<oldHp){foe.classList.remove('enemy-hit');void foe.offsetWidth;foe.classList.add('enemy-hit');setTimeout(()=>foe.classList.remove('enemy-hit'),550)}if(foe&&b.enemy.boss===true&&b.enemy.hp<=b.enemy.maxHp*.5&&!b.enemy.transformed){b.enemy.transformed=true;foe.classList.add('boss-awakened');battleBanner('✦ ÉVEIL DU BOSS ✦');fx('☠️','boss',{target:'#enemyFighter',strength:1.4});battleFeed(b.enemy.name+' révèle sa seconde forme !')}};
 const baseEndTurnAnimation=endTurn;
 endTurn=function(){const b=state.battle;if(!b||b.over)return;const foe=$('enemyFighter');if(foe){foe.classList.remove('enemy-attacking');void foe.offsetWidth;foe.classList.add('enemy-attacking');setTimeout(()=>foe.classList.remove('enemy-attacking'),700)}baseEndTurnAnimation();};
 const baseWinBattleAnimation=winBattle;
 winBattle=function(){const b=state.battle;if(!b)return;baseWinBattleAnimation();if(b.won){const hero=$('playerFighter');if(hero){hero.classList.add('victory');setTimeout(()=>hero.classList.remove('victory'),2600)}const foe=$('enemyFighter');if(foe){foe.classList.add('enemy-dead');setTimeout(()=>foe.classList.remove('enemy-dead'),1000)}battleBanner('✧ VICTOIRE ✧');fx('✧','victory',{target:'#arena',strength:1.1})}};
 // Animation d'éveil spécifique au boss final, réinitialisée à chaque rencontre.
 const baseChooseNodeAnimation=chooseNode;
 chooseNode=function(type){const before=state.battle;baseChooseNodeAnimation(type);const b=state.battle;if(b&&b!==before){const hero=$('playerFighter');if(hero){hero.classList.remove('victory','transformed');}const foe=$('enemyFighter');if(foe)foe.classList.remove('boss-awakened','enemy-dead','enemy-hit','enemy-attacking')}};

 // Restauration des données de combat étendues sur les anciennes sauvegardes.
 if(state.battle){state.battle.poison=state.battle.poison||0;state.battle.burn=state.battle.burn||0}
 renderAll();
})();
