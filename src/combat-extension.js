/* Codex — extension de contenu et de combat. Tout reste autonome, sans CDN. */
(()=>{
 const extraSpells=[
  ['nova','Nova des cendres','Création','A',2,32,28,3,10,'Une explosion de braises arcanes consume la cible.','Ignis Nova !','damage'],
  ['mirror','Miroir des regrets','Réalité','S',2,30,0,3,12,'Renvoie une partie de la prochaine attaque.','Speculum Doloris !','shield'],
  ['frost','Tombeau de givre','Temps','A',2,26,22,3,9,'Fige le rythme de la cible.','Glacies Aeternum !','damage'],
  ['soulchain','Chaînes de l’âme','Âme','S',3,42,40,4,18,'Des liens spectraux drainent la force ennemie.','Anima Catena !','drain'],
  ['voidstep','Pas du néant','Ombre','A',2,24,0,2,7,'Le mage se dérobe dans une faille obscure.','Umbra Saltus !','shield'],
  ['bloodmoon','Lune de sang','Âme','SS',3,52,54,5,24,'Une lune rouge réclame son tribut.','Sanguis Luna !','damage'],
  ['chronobreak','Rupture chronale','Temps','SS',4,68,58,6,30,'Brise une seconde et frappe entre deux instants.','Tempus Fracta !','damage'],
  ['worldseed','Graine des mondes','Création','S',3,45,0,4,14,'Fait éclore une protection issue du premier monde.','Origo Vitae !','heal'],
  ['paradox','Paradoxe vivant','Réalité','SSS',4,76,72,7,38,'Le réel se contredit autour de la cible.','Paradoxum !','chaos'],
  ['blackstar','Étoile noire','Ombre','EX',5,90,96,8,48,'Une étoile sans lumière absorbe tout sur son passage.','Astra Nihil !','damage'],
  ['soulmend','Couture des esprits','Âme','A',2,28,0,3,8,'Rassemble les fragments de vitalité.','Anima Sana !','heal'],
  ['realitywall','Mur de l’impossible','Réalité','S',3,48,0,4,15,'Une paroi de réalité protège le porteur.','Mundus Defendo !','shield']
 ].map(([id,name,school,rank,level,cost,damage,cooldown,risk,description,incantation,effect])=>({id,name,school,rank,level,cost,damage,cooldown,risk,description,incantation,effect,condition:`Atteindre le niveau ${level} et progresser dans la Flèche du Codex.`}));
 baseSpells.push(...extraSpells);
 const extraCards=[
  {id:'meteor',name:'Météore runique',type:'attack',cost:2,desc:'Inflige 15 dégâts.',icon:'☄️',damage:15},
  {id:'flame',name:'Marque incendiaire',type:'attack',cost:1,desc:'Inflige 5 dégâts et brûle la cible.',icon:'🔥',damage:5,burn:4},
  {id:'venom',name:'Aiguille spectrale',type:'attack',cost:1,desc:'Inflige 4 dégâts et applique 3 poison.',icon:'🦂',damage:4,poison:3},
  {id:'fortress',name:'Forteresse d’éther',type:'skill',cost:2,desc:'Gagne 14 blocage.',icon:'🏰',block:14},
  {id:'focus',name:'Concentration absolue',type:'skill',cost:0,desc:'Pioche 1 carte et gagne 1 énergie.',icon:'🔮',draw:1,energy:1},
  {id:'siphon',name:'Siphon du vide',type:'attack',cost:1,desc:'Inflige 7 dégâts et soigne 4 PV.',icon:'🕳️',damage:7,heal:4},
  {id:'storm',name:'Orage des arcanes',type:'attack',cost:2,desc:'Inflige 3 fois 5 dégâts.',icon:'🌩️',damage:15},
  {id:'ward',name:'Sceau miroir',type:'skill',cost:1,desc:'Gagne 9 blocage et affaiblit l’ennemi.',icon:'🪞',block:9,weak:1},
  {id:'sacrifice',name:'Offrande vitale',type:'power',cost:0,desc:'Perd 4 PV, gagne 2 énergie et pioche 1 carte.',icon:'🩸',self:4,energy:2,draw:1},
  {id:'execution',name:'Sentence du Codex',type:'attack',cost:3,desc:'Inflige 25 dégâts.',icon:'⚖️',damage:25},
  {id:'phoenix',name:'Plume du phénix',type:'skill',cost:1,desc:'Récupère 8 PV.',icon:'🪶',heal:8},
  {id:'gravity',name:'Puits gravitationnel',type:'attack',cost:2,desc:'Inflige 10 dégâts et applique 2 Faiblesse.',icon:'🌀',damage:10,weak:2}
 ];
 cardLibrary.push(...extraCards);
 const art={wolf:'🐺',skull:'💀',knight:'🛡️',demon:'👹',guardian:'🗿',specter:'👻',spider:'🕷️',dragon:'🐉',witch:'🧙'};
 const oldEnemySprite=enemySprite;
 enemySprite=function(kind){return `<div class="sprite2d" data-creature="${kind}">${oldEnemySprite(kind)}</div>`};
 function fx(symbol){const arena=$('arena');if(!arena)return;const el=document.createElement('div');el.className='battle-fx';el.textContent=symbol;arena.appendChild(el);setTimeout(()=>el.remove(),850)}
 function animateEnemy(cls){const el=$('enemySprite')?.querySelector('.sprite2d');if(!el)return;el.classList.remove('enemy-hit','enemy-attack','enemy-death');void el.offsetWidth;el.classList.add(cls)}
 const oldPlayCard=playCard;
 playCard=function(uid){const b=state.battle;if(!b)return;const c=b.hand.find(x=>x.uid===uid);if(!c||c.cost>b.energy)return;const before=b.enemy.hp;oldPlayCard(uid);if(state.battle!==b)return;if(c.damage){fx(c.burn?'🔥':c.poison?'☠️':c.damage>=15?'💥':'✨');animateEnemy(b.enemy.hp<=0?'enemy-death':'enemy-hit')}else if(c.block||c.heal){fx(c.heal?'💚':'🛡️')}if(c.burn)b.burn=(b.burn||0)+c.burn;if(c.poison)b.poison=(b.poison||0)+c.poison;renderStatusLine()};
 const oldEndTurn=endTurn;
 endTurn=function(){const b=state.battle;if(!b||b.over)return;const dot=(b.poison||0)+(b.burn||0);if(dot){b.enemy.hp-=dot;battleFeed(`Altérations : ${dot} dégâts (poison ${b.poison||0}, brûlure ${b.burn||0}).`);b.poison=Math.max(0,(b.poison||0)-1);b.burn=Math.max(0,(b.burn||0)-2);if(b.enemy.hp<=0){winBattle();animateEnemy('enemy-death');return}}animateEnemy('enemy-attack');fx('⚔️');oldEndTurn();renderStatusLine()};
 function renderStatusLine(){let arena=$('arena');if(!arena)return;let line=$('battleStatusLine');if(!line){line=document.createElement('div');line.id='battleStatusLine';line.className='battle-statusline';arena.after(line)}let b=state.battle;line.innerHTML=b?[(b.poison?`<span class="status-pill">☠ Poison : ${b.poison}</span>`:''),(b.burn?`<span class="status-pill">🔥 Brûlure : ${b.burn}</span>`:''),(b.weak?`<span class="status-pill">⬇ Faiblesse : ${b.weak}</span>`:'')].join(''):' '}
 const oldRenderCombat=renderCombat;
 renderCombat=function(){oldRenderCombat();renderStatusLine()};
 // Récompenses de cartes : plus de variété et présentation illustrée.
 const oldShowCardReward=showCardReward;
 showCardReward=function(){oldShowCardReward();const panel=$('rewardPanel');if(!panel)return;panel.querySelectorAll('[data-reward]').forEach(btn=>{const c=cardLibrary.find(x=>x.id===btn.dataset.reward);if(c)btn.insertAdjacentHTML('afterbegin',`<div style="font-size:27px;margin-bottom:5px">${c.icon}</div>`)});};
 // Plus de rencontres et des ennemis élites plus distincts.
 enemies.push(
  {name:'Araignée des cryptes',kind:'spider',hp:72,atk:11,xp:40,gold:15},
  {name:'Spectre fracturé',kind:'specter',hp:92,atk:14,xp:56,gold:20},
  {name:'Sorcière des cendres',kind:'witch',hp:105,atk:15,xp:65,gold:24},
  {name:'Drake du dernier sceau',kind:'dragon',hp:180,atk:22,xp:120,gold:55}
 );

 // Contrôleur de poses : chaque SVG vectoriel passe par plusieurs états d'animation.
 function pose(id, cls, duration=900){const el=$(id);if(!el)return;el.classList.remove(...cls.split(' ').map(x=>x+'-unused'));void el.offsetWidth;cls.split(' ').forEach(c=>el.classList.add(c));setTimeout(()=>cls.split(' ').forEach(c=>el.classList.remove(c)),duration)}
 function battleBanner(label){const arena=$('arena');if(!arena)return;const n=document.createElement('div');n.className='transformation-banner';n.textContent=label;arena.appendChild(n);setTimeout(()=>n.remove(),2200)}
 const basePlayCardAnimation=playCard;
 playCard=function(uid){const b=state.battle;if(!b||b.over)return;const c=b.hand.find(x=>x.uid===uid);if(!c||c.cost>b.energy)return;const mage=$('playerFighter');if(mage){mage.classList.remove('casting','attacking');void mage.offsetWidth;mage.classList.add((c.damage||c.burn||c.poison)?'attacking':'casting');setTimeout(()=>mage.classList.remove('casting','attacking'),1000)}const oldHp=b.enemy.hp;basePlayCardAnimation(uid);const foe=$('enemyFighter');if(foe&&b.enemy.hp<oldHp){foe.classList.remove('enemy-hit');void foe.offsetWidth;foe.classList.add('enemy-hit');setTimeout(()=>foe.classList.remove('enemy-hit'),550)}if(foe&&b.enemy.hp<=b.enemy.maxHp*.5&&!b.enemy.transformed&&(b.enemy.kind==='demon'||b.enemy.kind==='guardian'||b.enemy.kind==='dragon')){b.enemy.transformed=true;foe.classList.add('boss-awakened');battleBanner('✦ ÉVEIL DU BOSS ✦');fx('☠️');battleFeed(b.enemy.name+' révèle sa seconde forme !')}};
 const baseEndTurnAnimation=endTurn;
 endTurn=function(){const b=state.battle;if(!b||b.over)return;const foe=$('enemyFighter');if(foe){foe.classList.remove('enemy-attacking');void foe.offsetWidth;foe.classList.add('enemy-attacking');setTimeout(()=>foe.classList.remove('enemy-attacking'),700)}baseEndTurnAnimation();};
 const baseWinBattleAnimation=winBattle;
 winBattle=function(){const b=state.battle;if(!b)return;baseWinBattleAnimation();if(b.won){const hero=$('playerFighter');if(hero){hero.classList.add('victory');setTimeout(()=>hero.classList.remove('victory'),2600)}const foe=$('enemyFighter');if(foe){foe.classList.add('enemy-dead');setTimeout(()=>foe.classList.remove('enemy-dead'),1000)}battleBanner('✧ VICTOIRE ✧')}};
 // Animation d'éveil spécifique au boss final, réinitialisée à chaque rencontre.
 const baseChooseNodeAnimation=chooseNode;
 chooseNode=function(type){const before=state.battle;baseChooseNodeAnimation(type);const b=state.battle;if(b&&b!==before){const hero=$('playerFighter');if(hero){hero.classList.remove('victory','transformed');}const foe=$('enemyFighter');if(foe)foe.classList.remove('boss-awakened','enemy-dead','enemy-hit','enemy-attacking')}};

 // Restauration des données de combat étendues sur les anciennes sauvegardes.
 if(state.battle){state.battle.poison=state.battle.poison||0;state.battle.burn=state.battle.burn||0}
 renderAll();
})();
