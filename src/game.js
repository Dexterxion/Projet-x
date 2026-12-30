const $=id=>document.getElementById(id);
const baseSpells=[
 {id:"eclipse",name:"Éclipse des âmes",school:"Ombre",rank:"S",level:1,cost:25,damage:34,cooldown:3,risk:8,description:"Une nappe de ténèbres engloutit la cible et mord son énergie vitale.",incantation:"Umbra Mortis, dévore la lumière.",condition:"Accessible dès le début.",effect:"damage"},
 {id:"prison",name:"Sceau de l'éternité",school:"Temps",rank:"A",level:1,cost:20,damage:18,cooldown:2,risk:5,description:"Une boucle temporelle ralentit la cible et inflige une frappe arcanique.",incantation:"Tempus Vinculum !",condition:"Accessible dès le début.",effect:"damage"},
 {id:"devour",name:"Dévoreur de destin",school:"Âme",rank:"SS",level:2,cost:40,damage:48,cooldown:4,risk:18,description:"Absorbe une parcelle de force adverse pour nourrir le lanceur.",incantation:"Fatum Devoro !",condition:"Atteindre le niveau 2 et lancer 3 sorts.",effect:"drain"},
 {id:"rebirth",name:"Résurrection du néant",school:"Âme",rank:"EX",level:3,cost:55,damage:0,healAmount:45,cooldown:6,risk:30,description:"Rappelle symboliquement une étincelle de vie. Le rituel épuise le corps du mage.",incantation:"Anima Revertis !",condition:"Atteindre le niveau 3, lancer 8 sorts et posséder 50 éclats.",effect:"heal"},
 {id:"rewrite",name:"Réécriture de l'existence",school:"Réalité",rank:"SSS",level:4,cost:75,damage:65,cooldown:7,risk:38,description:"Déforme brièvement les lois du monde autour de la cible.",incantation:"Existentia, obéis à ma volonté !",condition:"Atteindre le niveau 4 et conclure un pacte.",effect:"chaos"},
 {id:"nihil",name:"Annihilation absolue",school:"Réalité",rank:"EX+",level:5,cost:95,damage:100,cooldown:9,risk:45,description:"Le sort ultime. Une vague d'annulation consume la cible et laisse le mage au bord de l'épuisement.",incantation:"Nihil… Finis Omnium !",condition:"Niveau 5, 15 incantations, 2 pactes conclus et 100 éclats.",effect:"damage"}
];
const pacts=[
 {id:"ember",name:"Pacte de la Braise",price:"10 points de vie",desc:"Renforce les dégâts de 25 % pendant 3 incantations.",bonus:"damage",amount:1.25,uses:3,hp:10},
 {id:"echo",name:"Pacte de l'Écho",price:"20 points de mana",desc:"Réduit de 30 % le coût en mana pendant 4 incantations.",bonus:"cost",amount:.7,uses:4,mana:20},
 {id:"veil",name:"Pacte du Voile",price:"15 points de vie à la conclusion",desc:"Réduit les risques de contrecoup de 40 % pendant 3 incantations.",bonus:"risk",amount:.6,uses:3,hp:15},
 {id:"mirror-contract",name:"Pacte du Miroir",price:"12 points de vie à la conclusion",desc:"Rend 25 % du mana dépensé après chaque sort pendant 4 incantations.",bonus:"refund",amount:.25,uses:4,hp:12},
 {id:"ledger",name:"Pacte de la Dette",price:"8 mana prélevés après chaque incantation",desc:"Augmente les dégâts de 30 % pendant 3 incantations. En contrepartie, le Codex prélève 8 mana après chaque sort.",bonus:"damage",amount:1.3,uses:3,afterCastManaCost:8},
 {id:"sanguine",name:"Pacte de la Chair",price:"10 PV à la conclusion, puis 3 PV par incantation",desc:"Renforce de 50 % les soins et protections pendant 3 incantations. Chaque sort lancé coûte ensuite 3 PV.",bonus:"heal",amount:1.5,uses:3,hp:10,afterCastHpCost:3}
];
const MAX_LEVEL=100;
const MAX_ARCANE_POINTS=25;
function xpRequiredForLevel(level){
 const step=Math.max(0,level-1);
 return Math.round(100+step*100+3*Math.pow(step,1.5));
}
const FORGE_SCHOOLS=["Ombre","Temps","Âme","Réalité","Création"];
function createInitialForge(){
 return {dust:5,cores:0,unbound:2,essence:{Ombre:0,Temps:0,"Âme":0,Réalité:0,Création:0},mastery:{Ombre:0,Temps:0,"Âme":0,Réalité:0,Création:0},crafted:0,failures:0,nextId:1,history:["Orel a laissé cinq pages vierges et quelques fragments pour ton premier essai."]};
}
function sanitizeForgeData(raw,fallback=createInitialForge()){
 const source=isRecord(raw)?raw:{},base=isRecord(fallback)?fallback:createInitialForge();
 const cleanMap=(key,max=100000)=>Object.fromEntries(FORGE_SCHOOLS.map(school=>[school,boundedNumber(source[key]?.[school],base[key]?.[school]||0,0,max)]));
 return {dust:boundedNumber(source.dust,base.dust??5,0,100000),cores:boundedNumber(source.cores,base.cores??0,0,100000),unbound:boundedNumber(source.unbound,base.unbound??2,0,100000),essence:cleanMap("essence"),mastery:cleanMap("mastery",6),crafted:boundedNumber(source.crafted,base.crafted||0,0,100000),failures:boundedNumber(source.failures,base.failures||0,0,100000),nextId:boundedNumber(source.nextId,base.nextId||1,1,1000000),history:Array.isArray(source.history)?source.history.filter(entry=>typeof entry==="string").slice(0,12).map(entry=>entry.slice(0,180)):(Array.isArray(base.history)?base.history.slice(0,12):[])};
}
function createInitialState(){
 return {name:"Aspirant occultiste",level:1,xp:0,ascensionPoints:0,attributes:{vitality:0,mana:0,arcane:0},mana:100,maxMana:100,hp:100,maxHp:100,gold:0,casts:0,pactsDone:0,known:["eclipse","prison"],custom:[],forge:createInitialForge(),cooldowns:{},activePact:null,logs:["Le Codex s'éveille. Choisis la première voix qui guidera ton voyage."],turn:0,filter:"Tous",battle:null,potions:2,wins:0,run:null,deck:[],relics:[],campaign:{primary:null,secondary:null,stage:0,resonance:{Ombre:0,Temps:0,"Âme":0,"Réalité":0,"Création":0},progress:{combat:0,exploration:0,lore:0,craft:0,pact:0},choices:{memory:null,time:null,sharing:null,balance:null},echoes:[],awakened:false,dissonanceAwakened:false},saveVersion:6};
}
let state=createInitialState();
let selected=null, soundOn=false,audioCtx=null;
function log(msg){state.logs.unshift("Tour "+state.turn+" — "+msg);state.logs=state.logs.slice(0,80);renderLogs()}
let modalReturnFocus=null;
function closePopup(){
 $("modal").classList.remove("open");
 if(modalReturnFocus?.isConnected)modalReturnFocus.focus();
 modalReturnFocus=null;
}
function popup(title,msg){
 modalReturnFocus=document.activeElement instanceof HTMLElement?document.activeElement:null;
 $("modalTitle").textContent=title;
 $("modalText").textContent=msg;
 $("modal").classList.add("open");
 $("modalOk").focus();
}
$("modalOk").onclick=closePopup;
$("modal").addEventListener("keydown",event=>{
 if(event.key==="Escape"){event.preventDefault();closePopup();return}
 if(event.key!=="Tab")return;
 const controls=[...$("modal").querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')].filter(el=>el.getClientRects().length);
 if(!controls.length)return;
 const first=controls[0],last=controls[controls.length-1];
 if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
 else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
});
function allSpells(){return [...baseSpells,...state.custom]}
function hasDissonanceMastery(){
 const campaign=state.campaign;
 return campaign?.dissonanceAwakened===true
  &&campaign?.eventChoices?.["dissonance-name"]==="inscribe"
  &&campaign?.eventChoices?.["dissonance-heart"]==="bind"
  &&Array.isArray(campaign?.storyFlags)
  &&campaign.storyFlags.includes("dissonance-peace-sacrificed");
}
function calculateSpellBacklash(cost,risk){
 const chance=Math.max(0,Math.min(100,Number.isFinite(risk)?risk:0));
 if(chance<=0)return {hp:0,mana:0};
 const hpMaximum=Number.isFinite(state.maxHp)&&state.maxHp>0?state.maxHp:100;
 const manaCost=Number.isFinite(cost)&&cost>0?cost:0;
 return {
  hp:Math.max(4,Math.round(hpMaximum*chance/125)),
  mana:Math.max(3,Math.round(manaCost*chance/200))
 };
}
function rankName(){
 const ranks=[
  [1,"I — Novice"],[3,"II — Initié"],[6,"III — Arcaniste"],[10,"IV — Maître"],
  [20,"V — Archonte"],[35,"VI — Grand Arcaniste"],[50,"VII — Transcendant"],[75,"VIII — Légende"]
 ];
 return ranks.filter(([minimum])=>state.level>=minimum).at(-1)?.[1]||ranks[0][1];
}
function renderStats(){
 const required=state.level>=MAX_LEVEL?0:xpRequiredForLevel(state.level);
 $("mageName").value=state.name;$("level").textContent=state.level;$("gold").textContent=state.gold;
 $("known").textContent=state.known.length+state.custom.length;$("rankText").textContent=rankName();
 $("manaText").textContent=Math.floor(state.mana)+" / "+state.maxMana;$("hpText").textContent=Math.floor(state.hp)+" / "+state.maxHp;
 $("xpText").textContent=state.level>=MAX_LEVEL?"MAX":state.xp+" / "+required;
 $("manaBar").style.width=Math.min(100,100*state.mana/state.maxMana)+"%";
 $("hpBar").style.width=Math.min(100,100*state.hp/state.maxHp)+"%";
 $("xpBar").style.width=(state.level>=MAX_LEVEL?100:Math.min(100,100*state.xp/required))+"%";
}
function renderLevelProgression(){
 const attributes=state.attributes||{vitality:0,mana:0,arcane:0};
 const arcaneBonus=Math.min(.5,attributes.arcane*.02);
 $("ascensionPoints").textContent=state.ascensionPoints;
 $("levelProgressText").textContent=state.level>=MAX_LEVEL
  ?"Niveau maximal atteint : le Codex ne peut plus accorder d'expérience supplémentaire."
  :"Prochain niveau : "+state.xp+" / "+xpRequiredForLevel(state.level)+" XP.";
 $("attributeSummary").textContent="Voies choisies : Vitalité "+attributes.vitality+" · Réserve "+attributes.mana+" · Maîtrise "+Math.round(arcaneBonus*100)+" % de dégâts magiques.";
 $("upgradeVitality").disabled=state.ascensionPoints<=0;
 $("upgradeMana").disabled=state.ascensionPoints<=0;
 $("upgradeArcane").disabled=state.ascensionPoints<=0||attributes.arcane>=MAX_ARCANE_POINTS;
 $("upgradeArcane").textContent=attributes.arcane>=MAX_ARCANE_POINTS?"Maîtrise maximale":"Choisir : Maîtrise arcanique";
 $("upgradeVitality").textContent="Choisir : Vitalité (+12 PV max)";
 $("upgradeMana").textContent="Choisir : Réserve (+18 mana max)";
}
function allocateAttribute(key){
 if(state.ascensionPoints<=0||!["vitality","mana","arcane"].includes(key))return;
 if(key==="arcane"&&state.attributes.arcane>=MAX_ARCANE_POINTS){
  popup("Maîtrise maximale","La maîtrise arcanique est déjà à son plafond de +50 %.");
  return;
 }
 state.ascensionPoints--;
 if(key==="vitality"){
  state.attributes.vitality++;state.maxHp+=12;state.hp=Math.min(state.maxHp,state.hp+12);
  log("Ascension : +12 PV maximum et +12 PV actuels.");
 }else if(key==="mana"){
  state.attributes.mana++;state.maxMana+=18;state.mana=Math.min(state.maxMana,state.mana+18);
  log("Ascension : +18 mana maximum et +18 mana actuels.");
 }else{
  state.attributes.arcane++;log("Ascension : maîtrise arcanique +2 % de dégâts magiques.");
 }
 renderAll();
}
function renderLogs(){$("miniLog").innerHTML=state.logs.slice(0,5).map(x=>`<p>${escapeHtml(x)}</p>`).join("");$("fullLog").innerHTML=state.logs.map(x=>`<p>${escapeHtml(x)}</p>`).join("")}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function unlocked(s){return state.known.includes(s.id)||s.level<=0}
function spriteMarkup(school){
 const cls=school==="Temps"?"hourglass":school==="Âme"?"skull":school==="Réalité"?"blood":school==="Création"?"book":"";
 const symbol=school==="Temps"?"⌛":school==="Âme"?"☠":school==="Réalité"?"✹":school==="Création"?"✦":"◆";
 return `<div class="card-sprite"><div class="sprite3d ${cls}"><div class="core"></div><i class="orbit"></i><i class="spark"></i><i class="spark"></i></div></div>`;
}
function renderLibrary(){
 const q=$("search").value.toLowerCase();let list=allSpells().filter(s=>(state.filter==="Tous"||s.school===state.filter)&&(`${s.name} ${s.school} ${s.rank}`).toLowerCase().includes(q));
 $("spellList").innerHTML=list.map(s=>{let ok=unlocked(s);let cd=state.cooldowns[s.id]||0;return `<article class="card ${ok?"":"locked"}" data-spell="${escapeHtml(s.id)}" data-school="${escapeHtml(s.school)}">${spriteMarkup(s.school)}<span class="badge ${s.rank.includes("EX")||s.rank.includes("SS")?"red":"gold"}">${ok?"Rang "+s.rank:"SCELLÉ · "+s.rank}</span><h3>${ok?escapeHtml(s.name):"🔒 ???"}</h3><p class="muted">${ok?escapeHtml(s.school)+" · "+s.cost+" mana":"Conditions non remplies"}</p><small>${ok?(cd>0?"Recharge : "+cd+" tour(s)":"Prêt à incanter"):escapeHtml(s.condition)}</small></article>`}).join("")||"<p class='muted'>Aucun sort trouvé.</p>";
 document.querySelectorAll("[data-spell]").forEach(el=>el.onclick=()=>showSpell(el.dataset.spell));
}
function showSpell(id){
 let s=allSpells().find(x=>x.id===id);if(!s)return;
 if(!unlocked(s)){popup("Sceau verrouillé",s.condition);return}
 selected=s;
 let cd=state.cooldowns[id]||0;
 let cost=s.cost,risk=Number.isFinite(s.risk)?s.risk:0;
 if(state.activePact?.bonus==="cost")cost=Math.ceil(cost*state.activePact.amount);
 if(state.activePact?.bonus==="risk")risk=Math.ceil(risk*state.activePact.amount);
 const masteredDissonance=s.school==="Dissonance"&&hasDissonanceMastery();
 const tribute=masteredDissonance?0:(Number.isFinite(s.selfCost)?Math.max(0,s.selfCost):(s.effect==="chaos"?8:0));
 if(masteredDissonance)risk=0;
 const backlash=calculateSpellBacklash(cost,risk);
 const backlashText=masteredDissonance?"Aucun — Dissonance maîtrisée":risk>0?risk+" % · −"+backlash.hp+" PV / −"+backlash.mana+" mana sur échec":"Aucun";
 const tributeText=masteredDissonance&&((s.selfCost||0)>0||s.effect==="chaos")?"Neutralisé par la maîtrise":tribute>0?"−"+tribute+" PV à chaque lancement":"Aucun";
 $("spellDetail").classList.remove("hidden");
 $("spellDetail").innerHTML=`<div class="rune">ᚷ ᛟ ᚨ ᛉ</div><div class="seal">✧</div><h2>${escapeHtml(s.name)}</h2><span class="badge gold">${escapeHtml(s.school)} · Rang ${escapeHtml(s.rank)}</span><p>${escapeHtml(s.description)}</p><p><b>Incantation :</b> « ${escapeHtml(s.incantation)} »</p><p><b>Coût :</b> ${cost} mana · <b>Recharge :</b> ${s.cooldown} tours</p><p><b>Risque de contrecoup :</b> ${backlashText}</p><p><b>Tribut personnel :</b> ${tributeText}</p><p><b>État :</b> ${cd>0?"En recharge ("+cd+" tours)":"Prêt"}</p><button id="castBtn" ${cd>0?"disabled":""}>✧ Lancer l'incantation</button>`;
 $("castBtn").onclick=()=>cast(s.id);
}
function tickCooldowns(){Object.keys(state.cooldowns).forEach(k=>{state.cooldowns[k]=Math.max(0,state.cooldowns[k]-1);if(!state.cooldowns[k])delete state.cooldowns[k]})}
function sound(freq=330,duration=.18){
 if(soundOn)window.CodexAudio?.tone(freq,duration);
}
function soundChord(notes=[440,554,659],duration=.24){
 if(!soundOn)return;
 notes.forEach((freq,index)=>setTimeout(()=>sound(freq,duration),index*55));
}
function playAudioCue(name){if(soundOn)window.CodexAudio?.play(name)}
function soundVictory(){playAudioCue("victory")}
function soundHit(){playAudioCue("hit")}
function soundUi(){playAudioCue("ui")}
function cast(id){
 let s=allSpells().find(x=>x.id===id);if(!s||!unlocked(s))return;
 const battle=state.battle&&!state.battle.over?state.battle:null;
 if(battle?.spellUsed){popup("Sort déjà lancé","Tu peux lancer un seul sort par tour de combat. Tes cartes restent utilisables normalement.");return}
 if((state.cooldowns[id]||0)>0){popup("Sort en recharge","Attends encore "+state.cooldowns[id]+" tour(s).");return}
 let cost=s.cost,risk=Number.isFinite(s.risk)?s.risk:0;
 if(state.activePact?.bonus==="cost")cost=Math.ceil(cost*state.activePact.amount);
 if(state.activePact?.bonus==="risk")risk=Math.ceil(risk*state.activePact.amount);
 const dissonanceMastered=s.school==="Dissonance"&&hasDissonanceMastery();
 const personalTribute=dissonanceMastered?0:(Number.isFinite(s.selfCost)?Math.max(0,s.selfCost):(s.effect==="chaos"?8:0));
 if(dissonanceMastered)risk=0;
 risk=Math.max(0,Math.min(100,risk));
 if(state.mana<cost){popup("Mana insuffisant","Il te faut "+cost+" mana pour lancer ce sort.");return}
 state.mana-=cost;state.casts++;state.turn++;
 if(battle)battle.spellUsed=true;
 let pact=state.activePact;
 if(pact?.bonus==="damage"&&["damage","drain","chaos"].includes(s.effect)&&(s.damage||0)>0)s={...s,damage:Math.round(s.damage*pact.amount)};
 if((s.damage||0)>0&&state.attributes.arcane>0)s={...s,damage:Math.round(s.damage*(1+Math.min(.5,state.attributes.arcane*.02)))};
 if(pact?.bonus==="heal"&&s.effect==="heal")s={...s,healAmount:Math.round((Number.isFinite(s.healAmount)?s.healAmount:35)*pact.amount)};
 if(pact?.bonus==="heal"&&s.effect==="shield")s={...s,shieldAmount:Math.round((Number.isFinite(s.shieldAmount)?s.shieldAmount:15)*pact.amount)};
 if(battle){
  if(["damage","drain","chaos"].includes(s.effect)&&(s.damage||0)>0){
   const relicBonus=state.relics.some(relic=>relic.effect==="damage")?2:0;
   const spellDamage=Math.max(0,Math.round(s.damage)+relicBonus);
   battle.enemy.hp=Math.max(0,battle.enemy.hp-spellDamage);
   battleFeed(s.name+" inflige "+spellDamage+" dégâts magiques.");soundHit();
  }
  if(s.effect==="heal"){const heal=Number.isFinite(s.healAmount)?s.healAmount:35;state.hp=Math.min(state.maxHp,state.hp+heal);battleFeed(s.name+" restaure "+heal+" PV.")}
  if(s.effect==="drain"){const manaGain=Number.isFinite(s.manaGain)?s.manaGain:18;state.mana=Math.min(state.maxMana,state.mana+manaGain);battleFeed(s.name+" absorbe "+manaGain+" mana.")}
  if(s.effect==="shield"){const shield=Number.isFinite(s.shieldAmount)?s.shieldAmount:15;battle.block+=shield;battleFeed(s.name+" accorde "+shield+" points de blocage.")}
  if(s.effect==="chaos"){const goldGain=Number.isFinite(s.goldGain)?s.goldGain:15;state.gold+=goldGain;battleFeed(s.name+" apporte "+goldGain+" éclats.")}
 }else{
  if(s.effect==="damage"){let reward=Math.max(2,Math.floor(s.damage/12));log(s.name+" frappe la cible pour "+s.damage+" dégâts magiques et rapporte "+reward+" éclats.");state.gold+=reward}
  if(s.effect==="heal"){let heal=Number.isFinite(s.healAmount)?s.healAmount:35;state.hp=Math.min(state.maxHp,state.hp+heal);log(s.name+" restaure "+heal+" points de vie.");}
  if(s.effect==="drain"){let manaGain=Number.isFinite(s.manaGain)?s.manaGain:18;state.mana=Math.min(state.maxMana,state.mana+manaGain);log(s.name+" absorbe "+manaGain+" mana et frappe pour "+s.damage+" dégâts.");}
  if(s.effect==="shield"){let shield=Number.isFinite(s.shieldAmount)?s.shieldAmount:15;state.hp=Math.min(state.maxHp,state.hp+shield);log(s.name+" restaure "+shield+" points de vitalité grâce à sa protection.");}
  if(s.effect==="chaos"){let goldGain=Number.isFinite(s.goldGain)?s.goldGain:15;state.gold+=goldGain;log(s.name+" frappe la cible pour "+(s.damage||0)+" dégâts et accorde +"+goldGain+" éclats.");}
 }
 if(personalTribute>0){
  state.hp=Math.max(1,state.hp-personalTribute);
  const tributeMessage=s.name+" prélève "+personalTribute+" PV de tribut personnel.";
  if(battle)battleFeed(tributeMessage);else log(tributeMessage);
 }
 if(pact?.bonus==="refund"){const refund=Math.floor(cost*pact.amount);state.mana=Math.min(state.maxMana,state.mana+refund);if(refund)log("Le Pacte du Miroir restitue "+refund+" mana.");}
 let roll=Math.random()*100;
 if(roll<risk){
  const backlash=calculateSpellBacklash(cost,risk);
  const hpLoss=Math.min(backlash.hp,Math.max(0,state.hp-1));
  const manaLoss=Math.min(backlash.mana,state.mana);
  state.hp=Math.max(1,state.hp-hpLoss);state.mana=Math.max(0,state.mana-manaLoss);
  log("CONTRECOUP ! L'instabilité frappe le mage : -"+hpLoss+" PV et -"+manaLoss+" mana.");
  sound(95,.5);
  popup("Contrecoup arcanique !","L'instabilité s'est retournée contre toi. Tu perds "+hpLoss+" points de vie et "+manaLoss+" mana.");
 }else{log("Incantation réussie : "+s.incantation);playAudioCue("cast")}
 if(pact?.afterCastManaCost){const paid=Math.min(state.mana,pact.afterCastManaCost);state.mana=Math.max(0,state.mana-pact.afterCastManaCost);log("La dette du pacte prélève "+paid+" mana après l'incantation.");}
 if(pact?.afterCastHpCost){state.hp=Math.max(1,state.hp-pact.afterCastHpCost);log("Le pacte prélève "+pact.afterCastHpCost+" PV après l'incantation.");}
 if(pact){pact.uses--;if(pact.uses<=0){log("Le pacte "+pact.name+" est arrivé à son terme.");state.activePact=null}}
 if(battle){
  state.cooldowns[id]=Math.max(1,s.cooldown+1);
  if(battle.enemy.hp<=0)winBattle();else renderAll();
  autoSave();window.CodexVFX?.spell(s.school,"#arena");
 }else{
  tickCooldowns();state.cooldowns[id]=s.cooldown;renderAll();
  $("spellDetail").classList.add("spell-flash");setTimeout(()=>$("spellDetail").classList.remove("spell-flash"),800);
  window.CodexVFX?.spell(s.school,"#spellDetail");
 }
}
function gainXp(amount){
 if(!Number.isFinite(amount)||amount<=0||state.level>=MAX_LEVEL)return;
 state.xp+=Math.floor(amount);
 const gained=[];
 while(state.level<MAX_LEVEL&&state.xp>=xpRequiredForLevel(state.level)){
  state.xp-=xpRequiredForLevel(state.level);
  state.level++;
  state.ascensionPoints++;
  state.maxHp+=5;state.maxMana+=5;
  state.hp=Math.min(state.maxHp,state.hp+5);
  state.mana=Math.min(state.maxMana,state.mana+5);
  gained.push(state.level);
  log("NIVEAU SUPÉRIEUR ! Tu atteins le niveau "+state.level+".");
  playAudioCue("level");
 }
 if(state.level>=MAX_LEVEL)state.xp=0;
 if(gained.length){
  renderStats();renderLevelProgression();renderUnlocks();renderForge();
  popup("Éveil du mage","Niveau(x) "+gained.join(", ")+" atteint(s). Tu gagnes "+gained.length+" point(s) d'ascension. Affecte-les dans Progression & sceaux.");
 }
}
function renderUnlocks(){
 $("unlockList").innerHTML=baseSpells.map(s=>{let ok=state.known.includes(s.id);const req=s.unlock||{};let condition=state.level>=s.level&&(s.id==="devour"?state.casts>=3:s.id==="rebirth"?state.casts>=8&&state.gold>=50:s.id==="rewrite"?state.pactsDone>=1:s.id==="nihil"?state.casts>=15&&state.pactsDone>=2&&state.gold>=100:true)&&(req.casts===undefined||state.casts>=req.casts)&&(req.gold===undefined||state.gold>=req.gold)&&(req.pacts===undefined||state.pactsDone>=req.pacts)&&(req.wins===undefined||state.wins>=req.wins);
 return `<div class="detail"><h3>${ok?"✧":"🔒"} ${ok?s.name:"Sceau — "+s.rank}</h3><p>${escapeHtml(s.condition)}</p><p class="muted">Progression : ${ok?"Débloqué":condition?"Conditions remplies":"En attente"}</p><button class="unlockBtn" data-id="${s.id}" ${ok||!condition?"disabled":""}>${ok?"Déjà inscrit":"Briser le sceau"}</button></div>`}).join("");
 document.querySelectorAll(".unlockBtn").forEach(b=>b.onclick=()=>{let s=baseSpells.find(x=>x.id===b.dataset.id);if(!s||state.known.includes(s.id))return;state.known.push(s.id);log("Le sceau de "+s.name+" est brisé. Le sort rejoint tes archives.");sound(620,.4);renderAll()});
}
function forgeMasteryTier(school){
 const mastery=state.forge?.mastery?.[school]||0;
 return mastery>=6?"Maître forgeron":mastery>=4?"Compagnon":mastery>=2?"Apprenti confirmé":"Novice";
}
function renderForgeInventory(){
 const forge=state.forge||(state.forge=createInitialForge());
 $("forgeMaterials").innerHTML=`<div class="forge-resource"><b>${forge.dust}</b><span>Poussière runique</span></div><div class="forge-resource"><b>${forge.unbound}</b><span>Fragments libres</span></div><div class="forge-resource"><b>${forge.cores}</b><span>Noyaux de fracture</span></div><div class="forge-resource forge-resource-gold"><b>${state.gold}</b><span>Éclats</span></div>`;
 $("forgeEssences").innerHTML=FORGE_SCHOOLS.map(school=>`<div class="forge-essence"><span>${escapeHtml(school)}</span><b>${forge.essence[school]||0}</b></div>`).join("");
 $("forgeMastery").innerHTML=FORGE_SCHOOLS.map(school=>{
  const mastery=forge.mastery[school]||0,next=mastery>=6?"Maîtrise accomplie":mastery>=4?"Prochain seuil : 6":mastery>=2?"Prochain seuil : 4":"Prochain seuil : 2";
  return `<div class="forge-mastery-row"><span><b>${escapeHtml(school)}</b><small>${forgeMasteryTier(school)}</small></span><span><b>${mastery} / 6</b><small>${next}</small></span></div>`;
 }).join("");
 $("forgeHistory").innerHTML=(forge.history||[]).map(entry=>`<p>${escapeHtml(entry)}</p>`).join("")||"<p class='muted'>Aucune opération enregistrée.</p>";
}
function renderForge(){
 renderForgeInventory();
 $("customList").innerHTML=state.custom.map(s=>{
  const quality=s.forgeQuality||"Héritage",power=s.forgePower||Math.max(1,Math.round((s.damage||s.healAmount||s.shieldAmount||8)/8)),catalyst=s.forgeCatalyst&&s.forgeCatalyst!=="none"?" · "+s.forgeCatalyst:"";
  return `<article class="card forge-created-spell"><span class="badge">Création · ${escapeHtml(s.school)}</span><h3>${escapeHtml(s.name)}</h3><p>${s.cost} mana · ${s.damage||s.healAmount||s.shieldAmount||s.manaGain||0} puissance · ${s.risk}% risque</p><small>${escapeHtml(quality)} · Puissance de forge ${power}${escapeHtml(catalyst)}</small><button class="secondary" data-dismantle="${escapeHtml(s.id)}">Démanteler · récupérer des matériaux</button></article>`;
 }).join("")||"<p class='muted'>Aucune création pour le moment. Tes premières recettes attendent des matériaux.</p>";
 document.querySelectorAll("[data-dismantle]").forEach(button=>button.onclick=()=>dismantleForgeSpell(button.dataset.dismantle));
 previewForge();
}
function renderPacts(){
 $("pactList").innerHTML=pacts.map(p=>`<div class="card"><span class="badge red">Pacte occulte</span><h3>${escapeHtml(p.name)}</h3><p>${escapeHtml(p.desc)}</p><p class="muted">Prix : ${escapeHtml(p.price)}</p><button data-pact="${escapeHtml(p.id)}" ${state.activePact?"disabled":""}>Conclure le pacte</button></div>`).join("");
 document.querySelectorAll("[data-pact]").forEach(b=>b.onclick=()=>makePact(b.dataset.pact));
 $("activePact").classList.toggle("hidden",!state.activePact);
 if(state.activePact)$("activePact").innerHTML=`<h3>✧ Pacte actif : ${escapeHtml(state.activePact.name)}</h3><p>${escapeHtml(state.activePact.desc)}</p><b>Incantations restantes : ${state.activePact.uses}</b><p class="muted">Prix prévu : ${escapeHtml(state.activePact.price)}</p>`;
}
function makePact(id){
 let p=pacts.find(x=>x.id===id);if(!p||state.activePact)return;
 if(p.hp&&state.hp<=p.hp){popup("Vitalité insuffisante","Le pacte réclame "+p.hp+" points de vie.");return}
 if(p.mana&&state.mana<p.mana){popup("Mana insuffisant","Le pacte réclame "+p.mana+" mana.");return}
 if(p.hp)state.hp-=p.hp;if(p.mana)state.mana-=p.mana;
 state.activePact={...p};state.pactsDone++;state.turn++;playAudioCue("pact");log("Pacte conclu : "+p.name+". Prix annoncé : "+p.price+".");
 const paidNow=p.hp||p.mana;
 popup("Pacte scellé",p.desc+(paidNow?" Le prix initial a été payé.":" Le premier prélèvement aura lieu après la prochaine incantation."));
 sound(150,.5);renderAll();
}
const enemies=[
 {name:"Loup des brumes",kind:"wolf",hp:48,atk:8,xp:25,gold:10},
 {name:"Cultiste du Néant",kind:"skull",hp:58,atk:10,xp:32,gold:13},
 {name:"Chevalier sans visage",kind:"knight",hp:82,atk:13,xp:48,gold:18},
 {name:"Démon du grimoire",kind:"demon",hp:112,atk:16,xp:70,gold:26},
 {name:"Gardien du sceau",kind:"guardian",hp:155,atk:20,xp:100,gold:40}
];
const cardLibrary=[
 {id:"strike",name:"Frappe runique",type:"attack",cost:1,desc:"Inflige 6 dégâts.",icon:"⚔️",damage:6},
 {id:"strike2",name:"Entaille d'ombre",type:"attack",cost:1,desc:"Inflige 8 dégâts.",icon:"🗡️",damage:8},
 {id:"defend",name:"Garde gravée",type:"skill",cost:1,desc:"Gagne 5 blocage.",icon:"🛡️",block:5},
 {id:"defend2",name:"Voile protecteur",type:"skill",cost:1,desc:"Gagne 8 blocage.",icon:"🔰",block:8},
 {id:"bash",name:"Brisure occulte",type:"attack",cost:2,desc:"Inflige 12 dégâts et applique 2 Faiblesse.",icon:"💥",damage:12,weak:2},
 {id:"drain",name:"Ponction vitale",type:"attack",cost:1,desc:"Inflige 5 dégâts et soigne 3 PV.",icon:"🩸",damage:5,heal:3},
 {id:"spark",name:"Étincelle du Codex",type:"attack",cost:0,desc:"Inflige 4 dégâts.",icon:"✨",damage:4},
 {id:"meditate",name:"Méditation brève",type:"skill",cost:1,desc:"Pioche 2 cartes.",icon:"🧘",draw:2},
 {id:"ritual",name:"Rituel d'accélération",type:"power",cost:1,desc:"Gagne 1 énergie et 4 blocage.",icon:"⏳",energy:1,block:4},
 {id:"curse",name:"Sceau dévorant",type:"attack",cost:2,desc:"Inflige 17 dégâts, mais perd 3 PV.",icon:"☠️",damage:17,self:3}
];
const relicLibrary=[
 {id:"fang",name:"Croc d'obsidienne",desc:"Tes attaques infligent +2 dégâts.",effect:"damage"},
 {id:"heart",name:"Cœur de cendre",desc:"Tu récupères 2 PV à chaque début de combat.",effect:"heal"},
 {id:"battery",name:"Batterie runique",desc:"Tu commences chaque combat avec 4 énergies au lieu de 3.",effect:"energy"},
 {id:"purse",name:"Bourse maudite",desc:"Les récompenses en éclats sont augmentées de 50 %.",effect:"gold"}
];
function battleFx(label){let arena=$("arena");if(!arena)return;let fx=document.createElement("div");fx.className="battle-fx";fx.textContent=label;arena.appendChild(fx);setTimeout(()=>fx.remove(),850)}
function battleFeed(msg){let el=$("combatFeed");if(!el)return;let p=document.createElement("p");p.textContent="› "+msg;el.prepend(p);while(el.children.length>22)el.lastChild.remove()}
function mageSprite(){return `<svg class="character-svg mage-svg" viewBox="0 0 220 250" role="img" aria-label="Porteur du Codex"><defs><linearGradient id="cloak" x2="1" y2="1"><stop stop-color="#171323"/><stop offset=".55" stop-color="#59233f"/><stop offset="1" stop-color="#100d1c"/></linearGradient><linearGradient id="violet" x2="0" y2="1"><stop stop-color="#f0caff"/><stop offset=".45" stop-color="#a34dff"/><stop offset="1" stop-color="#34105f"/></linearGradient></defs><ellipse cx="110" cy="235" rx="72" ry="10" fill="#07040d" opacity=".7"/><path d="M75 82 Q35 110 18 218 L78 205 111 236 145 205 202 220 Q183 119 139 82Z" fill="url(#cloak)" stroke="#9e4c89" stroke-width="3"/><path d="M72 112 Q104 145 143 108 L163 199 111 228 57 194Z" fill="#21172e" stroke="#6e3c6f" stroke-width="2"/><path d="M83 81 Q52 48 78 20 Q111 -4 143 24 Q164 51 137 89Z" fill="#10101d" stroke="#6e4d91" stroke-width="3"/><path d="M73 48 Q50 6 94 13 Q117 -9 144 24 L133 53 111 39 89 63Z" fill="#171525"/><path d="M83 53 Q109 42 137 57 L132 85 Q108 105 86 81Z" fill="#e7c5bd"/><path d="M82 59 L103 64 91 71Z M116 64 L137 57 126 72Z" fill="#9d55ff"/><path d="M92 85 Q111 99 131 83 L145 111 109 137 76 109Z" fill="#301b3b"/><path d="M73 111 Q35 134 20 182 L57 176 91 131Z" fill="#21182c" stroke="#9b537e" stroke-width="3"/><path d="M145 110 Q184 129 192 174 L157 178 128 132Z" fill="#21182c" stroke="#9b537e" stroke-width="3"/><path d="M25 179 Q44 154 65 160 L81 178 55 199 18 199Z" fill="#d7b0a8"/><circle cx="43" cy="177" r="23" fill="url(#violet)" opacity=".9"/><circle cx="43" cy="177" r="11" fill="#fff0ff"/><path d="M39 145 Q4 126 10 166 M53 145 Q90 124 78 165" fill="none" stroke="#c58aff" stroke-width="5" stroke-linecap="round"/><path d="M65 152 Q40 188 17 202 M57 165 Q24 178 8 190" stroke="#a85bff" stroke-width="3" fill="none"/><path d="M93 122 l17 13 17-13" fill="none" stroke="#cf9b64" stroke-width="5"/><path d="M90 185 l20 12 20-12" stroke="#d7ad68" stroke-width="4" fill="none"/><g fill="#e8b5ff"><circle cx="14" cy="111" r="3"/><circle cx="190" cy="95" r="4"/><circle cx="175" cy="205" r="3"/></g></svg>`}
function enemySprite(kind){let art={wolf:`<path d="M48 96 31 35 77 60 105 42 142 60 185 30 174 103 155 160 111 191 66 160Z" fill="#d9d4e8" stroke="#8e6dba" stroke-width="5"/><path d="M73 105 91 111 77 119Z M132 111 151 103 142 120Z" fill="#ff456e"/><path d="M92 145 Q111 158 132 143" fill="none" stroke="#6c314c" stroke-width="5"/>`,skull:`<path d="M47 77 Q50 20 112 19 Q174 22 177 79 L158 143 140 170 84 170 64 143Z" fill="#171326" stroke="#a66ce0" stroke-width="5"/><path d="M70 87 98 96 78 110Z M125 96 154 85 143 111Z" fill="#d8a6ff"/><path d="M94 137 111 124 129 137 121 161 101 161Z" fill="#0a0710"/><path d="M47 80 15 170 61 148 M177 80 207 170 159 148" stroke="#8b55bd" stroke-width="9" fill="none"/>`,knight:`<path d="M55 53 111 17 169 54 157 143 112 185 65 144Z" fill="#24202e" stroke="#c05b6f" stroke-width="6"/><path d="M72 67 111 39 151 67 139 120 111 143 82 120Z" fill="#10101b"/><path d="M82 88 108 98 139 85" stroke="#ff4f79" stroke-width="7"/><path d="M57 124 18 201 81 174 110 207 148 174 201 203 164 124" fill="#301d36" stroke="#8b536c" stroke-width="5"/><path d="M171 56 206 8" stroke="#c9d3e8" stroke-width="8"/>`,demon:`<path d="M51 74 25 12 89 44 111 18 139 44 198 10 169 90 159 164 111 194 61 164Z" fill="#6f233f" stroke="#e46a76" stroke-width="5"/><path d="M75 95 103 107 81 117Z M133 107 160 95 147 119Z" fill="#ffdb7b"/><path d="M90 151 Q112 175 139 148" fill="none" stroke="#ffd4c4" stroke-width="7"/><path d="M73 40 55 4 M147 39 170 2" stroke="#e2b0a2" stroke-width="11"/>`,guardian:`<path d="M111 12 173 55 163 154 111 207 59 154 49 55Z" fill="#49315d" stroke="#d9b56e" stroke-width="6"/><path d="M80 69 111 49 143 69 133 126 111 147 89 126Z" fill="#130e20"/><circle cx="91" cy="96" r="9" fill="#b989ff"/><circle cx="132" cy="96" r="9" fill="#b989ff"/><path d="M111 149 V186 M73 155 40 205 M149 155 183 205" stroke="#d9b56e" stroke-width="8"/>`};let shapes=art[kind]||art.skull;return `<svg class="character-svg enemy-svg" viewBox="0 0 220 230" role="img" aria-label="Créature ennemie"><ellipse cx="110" cy="215" rx="72" ry="9" fill="#05030a" opacity=".7"/>${shapes}<g fill="#e5bdff"><circle cx="24" cy="82" r="3"/><circle cx="192" cy="60" r="4"/><circle cx="181" cy="184" r="3"/></g></svg>`}
function makeStarterDeck(){return ["strike","strike","strike","strike","strike2","defend","defend","defend","defend2","bash"].map((id,i)=>({...cardLibrary.find(c=>c.id===id),uid:id+"_"+i}))}
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function drawCards(n){let b=state.battle;if(!b)return;for(let i=0;i<n;i++){if(!b.draw.length&&b.discard.length){b.draw=shuffle(b.discard);b.discard=[];battleFeed("La défausse est mélangée dans la pioche.")}if(b.draw.length)b.hand.push(b.draw.pop())}}
function enemyAttackDamage(b){
 let cycle=(b.turn-1)%3;
 let raw=b.enemy.atk+(cycle===1?4:0);
 if(b.enemy.boss===true&&b.enemy.kind==="guardian"&&cycle===2)raw+=7;
 if(b.enemy.boss===true&&b.enemy.kind==="dragon"&&cycle===2)raw+=9;
 if(b.enemy.boss===true&&b.enemy.enraged===true)raw+=b.enemy.kind==="dragon"?6:4;
 return Math.max(1,raw-(b.weak||0));
}
function currentIntent(){
 let b=state.battle;if(!b)return "—";
 let cycle=(b.turn-1)%3,damage=enemyAttackDamage(b),prefix=b.enemy.boss&&b.enemy.enraged?"Phase II — ":"";
 if(b.enemy.boss&&b.enemy.kind==="guardian"&&cycle===2)return prefix+"Sceau drainant : "+damage+" dégâts et -8 mana";
 if(b.enemy.boss&&b.enemy.kind==="dragon"&&cycle===2)return prefix+"Souffle draconique : "+damage+" dégâts (ignore 50 % du blocage)";
 if(cycle===1)return prefix+"Attaque renforcée : "+damage+" dégâts";
 return prefix+"Attaque : "+damage+" dégâts";
}
function renderMap(){
 const r=state.run;
 if(!r){$("runMap").innerHTML='<span class="muted">Aucune expédition en cours.</span>';return}
 const stages=["Pont des Cendres","Faubourg des Sans-noms","Forêt des Horloges","Cité de Veyra","Sanctuaire du Gardien","Atelier des Premières Formes","Mer des Reflets","Palais des Serments","Antichambre du Drake","Trône du Dernier Sceau"];
 const labels={combat:"Combat",elite:"Élite",event:"Événement",rest:"Repos",treasure:"Trésor",boss:"Boss"};
 const stageIndex=Math.min(9,Math.max(0,r.floor));
 let html='<div class="expedition-progress"><div><strong>Étage '+Math.min(10,r.floor+1)+' / 10</strong><small>'+stages[stageIndex]+'</small></div><b>Boss vaincus : '+(r.bossesDefeated||0)+' / 2</b></div>';
 const traversedFloors=r.completed?10:r.floor;
 for(let i=0;i<traversedFloors&&i<10;i++){
  const routeType=r.route?.[i],detail=labels[routeType]||"Salle traversée";
  html+='<div class="map-node done">✓<br>Étage '+(i+1)+'<small>'+detail+'</small></div>';
 }
 if(r.active&&r.floor<10){
  let choices;
  if(r.floor===9)choices=[{type:"boss",label:"☠ Drake du dernier sceau"}];
  else if(r.floor===4)choices=[{type:"combat",label:"⚔ Combat"},{type:"elite",label:"♛ Élite"},{type:"boss",label:"☠ Gardien du sceau"}];
  else if(r.floor%4===3)choices=r.floor===7&&(state.campaign?.awakened||state.campaign?.dissonanceAwakened)
   ?[{type:"rest",label:"🔥 Sanctuaire"},{type:"treasure",label:"💎 Trésor"},{type:"event",label:"✥ Révélation"}]
   :[{type:"rest",label:"🔥 Sanctuaire"},{type:"treasure",label:"💎 Trésor"}];
  else choices=[{type:"combat",label:"⚔ Combat"},{type:"elite",label:"♛ Élite"},{type:"event",label:"❖ Événement"}];
  html+=choices.map(n=>'<div class="map-node current '+(n.type==="boss"?"boss":"")+'"><button data-node="'+n.type+'">'+n.label+'</button><small>Étage '+(r.floor+1)+'</small></div>').join("");
 }else if(r.completed)html+='<b>🏆 Expédition conquise</b>';
 else if(r.failed)html+='<b>☠ Expédition terminée</b>';
 $("runMap").innerHTML=html;
 document.querySelectorAll("[data-node]").forEach(el=>el.onclick=()=>chooseNode(el.dataset.node));
}
function startBattle(){
 soundChord([220,330,440],.24);
 if(state.run){
  if(state.run.active){
   popup("Expédition en cours","Poursuis ton chemin sur la carte avant d'en commencer une autre.");
   return;
  }
  restartExpedition();
  return;
 }
 state.run={active:true,floor:0,route:[],bossesDefeated:0,completed:false,failed:false};
 state.deck=makeStarterDeck();
 state.potions=Math.max(2,state.potions);
 state.relics=[];
 state.battle=null;
 $("rewardPanel").classList.add("hidden");
 $("combatPanel").classList.add("hidden");
 $("mapPanel").classList.remove("hidden");
 battleFeed("Une nouvelle expédition commence. Dix étages t'attendent, avec deux gardiens possibles.");
 renderCombat();
 renderStats();
 autoSave();
}
function enemyForEncounter(type,floor){
 if(type==="boss"){
  const bossKind=floor>=9?"dragon":"guardian";
  return enemies.find(enemy=>enemy.kind===bossKind)||enemies[4];
 }
 const tier=floor<3?0:floor<6?1:2;
 const pools={
  combat:[["wolf","skull","spider"],["knight","spider","specter","witch"],["demon","specter","witch"]],
  elite:[["knight","spider"],["demon","specter","witch"],["demon","witch","dragon"]]
 };
 const kinds=(pools[type]||pools.combat)[tier];
 const choices=kinds.map(kind=>enemies.find(enemy=>enemy.kind===kind)).filter(Boolean);
 return choices[Math.floor(Math.random()*choices.length)]||enemies[0];
}
function chooseNode(type){
 soundUi();
 const r=state.run;if(!r||!r.active||r.pending)return;
 const allowed=r.floor===9?["boss"]:r.floor===4?["combat","elite","boss"]:r.floor%4===3?["rest","treasure"]:["combat","elite","event"];
 if(!allowed.includes(type))return;
 r.pending=type;r.rewardClaimed=false;r.relicRewardClaimed=false;r.route.push(type);if(type==="boss")playAudioCue("boss");
 if(type==="rest"){state.hp=Math.min(state.maxHp,state.hp+25);battleFeed("Sanctuaire : tu récupères 25 PV.");advanceFloor();return}
 if(type==="treasure"){let g=22+Math.floor(Math.random()*16);state.gold+=g;battleFeed("Coffre découvert : +"+g+" éclats.");offerRelic();return}
 if(type==="event"){
  let choice=Math.random();
  if(choice<.5){state.maxHp+=5;state.hp+=5;battleFeed("Événement : le Codex renforce ton corps. +5 PV max.")}
  else{state.gold+=18;battleFeed("Événement : un marchand spectral t'offre 18 éclats.")}
  advanceFloor();return;
 }
 let baseEnemy=enemyForEncounter(type,r.floor),e={...baseEnemy,maxHp:baseEnemy.hp};
 if(type==="elite"){
  e.hp=Math.round(e.hp*1.25);e.maxHp=e.hp;e.atk+=3;
  e.xp=Math.round(e.xp*1.5);e.gold=Math.round(e.gold*1.5);e.name="Élite — "+e.name;
 }
 if(type==="boss"){
  const finalBoss=r.floor>=9,scale=finalBoss?1.6:1.35,rewardScale=finalBoss?2:1.7;
  e.hp=Math.round(e.hp*scale);e.maxHp=e.hp;e.atk+=finalBoss?5:3;
  e.xp=Math.round(e.xp*rewardScale);e.gold=Math.round(e.gold*rewardScale);
  e.boss=true;e.bossId=finalBoss?"final-drake":"seal-guardian";e.enraged=false;e.transformed=false;
  e.name=finalBoss?"BOSS FINAL — Drake du dernier sceau":"BOSS — Gardien du sceau";
 }
 const deck=(state.deck.length?state.deck:makeStarterDeck()).map((c,i)=>({...c,uid:c.uid||c.id+"_"+i}));
 const energy=state.relics.some(x=>x.effect==="energy")?4:3;
 if(state.relics.some(x=>x.effect==="heal"))state.hp=Math.min(state.maxHp,state.hp+2);
 state.battle={enemy:e,turn:1,over:false,won:false,block:0,energy,maxEnergy:3,draw:shuffle(deck.slice()),discard:[],hand:[],weak:0,spellUsed:false};
 drawCards(5);$("mapPanel").classList.add("hidden");$("combatPanel").classList.remove("hidden");$("rewardPanel").classList.add("hidden");
 battleFeed("La salle se referme. "+e.name+" apparaît.");
 if(e.boss)battleFeed(e.bossId==="final-drake"?"Le dernier sceau s'ouvre : le Drake prépare son souffle perce-armure.":"Le Gardien annonce un sceau qui consume le mana à chaque troisième tour.");
 renderCombat();
}
function playerAction(){return !!(state.battle&&!state.battle.over&&state.battle.energy>=0)}
function playCard(uid){
 soundUi();
 let b=state.battle;if(!playerAction())return;let ix=b.hand.findIndex(c=>c.uid===uid);if(ix<0)return;
 let c=b.hand[ix];if(c.cost>b.energy){battleFeed("Pas assez d'énergie pour cette carte.");return}
 b.energy-=c.cost;b.hand.splice(ix,1);b.discard.push(c);
 let bonus=c.type==="attack"&&(c.damage||0)>0&&state.relics.some(x=>x.effect==="damage")?2:0,damage=(c.damage||0)+bonus;
 if(damage){b.enemy.hp-=damage;battleFeed(c.name+" : "+damage+" dégâts.");soundHit();const foe=$("enemyFighter");foe.classList.remove("hit");void foe.offsetWidth;foe.classList.add("hit");battleFx(c.type==="attack"?"✦ IMPACT ✦":"✧ ARCANES ✧")}
 if(c.block){b.block+=c.block;battleFeed("Blocage +"+c.block+".")}
 if(c.heal){state.hp=Math.min(state.maxHp,state.hp+c.heal);battleFeed("Tu récupères "+c.heal+" PV.")}
 if(c.weak){b.weak=Math.max(b.weak||0,c.weak);battleFeed("L'ennemi est affaibli.")}
 if(c.self){state.hp=Math.max(1,state.hp-c.self);battleFeed("Le rituel te coûte "+c.self+" PV.")}
 if(c.energy){b.energy+=c.energy;battleFeed("Énergie +"+c.energy+".")}
 if(c.draw)drawCards(c.draw);
 if(b.enemy.boss===true&&!b.enemy.enraged&&b.enemy.hp>0&&b.enemy.hp<=b.enemy.maxHp*.5){b.enemy.enraged=true;battleFeed("PHASE II : "+b.enemy.name+" libère sa véritable puissance !")}
 if(b.enemy.hp<=0){winBattle();return}
 renderCombat();
}
function endTurn(){
 sound(260,.14);
 let b=state.battle;if(!b||b.over)return;
 b.discard.push(...b.hand);b.hand=[];
 const cycle=(b.turn-1)%3,raw=enemyAttackDamage(b),piercingBreath=b.enemy.boss===true&&b.enemy.kind==="dragon"&&cycle===2;
 const effectiveBlock=piercingBreath?Math.floor(b.block/2):b.block,dmg=Math.max(0,raw-effectiveBlock);
 battleFeed(b.enemy.name+" — "+currentIntent()+". Dégâts reçus : "+dmg+".");
 state.hp=Math.max(0,state.hp-dmg);
 if(b.enemy.boss===true&&b.enemy.kind==="guardian"&&cycle===2){const drained=Math.min(8,state.mana);state.mana=Math.max(0,state.mana-8);battleFeed("Le sceau consume "+drained+" mana.");}
 if(dmg>0){soundHit();$("playerFighter").classList.remove("hit");void $("playerFighter").offsetWidth;$("playerFighter").classList.add("hit");battleFx("−"+dmg+" PV")}
 b.block=0;b.weak=Math.max(0,b.weak-1);
 if(state.hp<=0){sound(82,.42);b.over=true;b.won=false;state.hp=1;state.mana=Math.min(state.maxMana,state.mana+15);battleFeed("Tu es vaincu. Le Codex te ramène à 1 PV.");state.run.active=false;state.run.failed=true;state.run.pending=null;showRunDefeat("Expédition interrompue");renderCombat();renderStats();return}
 tickCooldowns();b.spellUsed=false;
 b.turn++;b.energy=b.maxEnergy;drawCards(5);renderCombat();renderStats();
}
function forgeLootSchool(enemy){
 return ({wolf:"Ombre",skull:"Âme",knight:"Réalité",demon:"Création",guardian:"Temps",dragon:"Temps"})[enemy?.kind]||state.campaign?.primary||"Ombre";
}
function awardForgeMaterials(enemy){
 const forge=state.forge||(state.forge=createInitialForge()),boss=enemy?.boss===true,elite=!boss&&String(enemy?.name||"").startsWith("Élite");
 const dust=boss?5:elite?3:2,essence=boss?3:elite?2:1,cores=boss?2:elite?1:0,school=forgeLootSchool(enemy);
 forge.dust=Math.min(100000,forge.dust+dust);forge.essence[school]=Math.min(100000,(forge.essence[school]||0)+essence);forge.cores=Math.min(100000,forge.cores+cores);
 const line="Récolte — +"+dust+" poussière, +"+essence+" essence de "+school+(cores?" et +"+cores+" noyau(x) de fracture":"")+".";
 forge.history.unshift(line);forge.history=forge.history.slice(0,12);battleFeed("Récolte des Forges : "+line);log(line);
}
function winBattle(){
 let b=state.battle;
 soundVictory();if(!b||b.over)return;
 b.enemy.hp=0;b.over=true;b.won=true;state.wins++;
 let gold=b.enemy.gold*(state.relics.some(x=>x.effect==="gold")?1.5:1);
 state.gold+=Math.round(gold);
 const xpReward=state.level>=MAX_LEVEL?0:b.enemy.xp;
 gainXp(xpReward);awardForgeMaterials(b.enemy);
 battleFeed("Victoire ! +"+xpReward+" XP, +"+Math.round(gold)+" éclats.");
 if(b.enemy.boss===true&&state.run)state.run.bossesDefeated=Math.min(2,(state.run.bossesDefeated||0)+1);
 if(state.run?.floor>=9){state.run.active=false;state.run.completed=true;state.run.failed=false;state.run.pending=null;showRunComplete()}
 else showCardReward();
 renderCombat();renderStats();renderForge();autoSave();
}
function showCardReward(){
 playAudioCue("reward");
 let choices=shuffle(cardLibrary.filter(c=>!['curse'].includes(c.id))).slice(0,3);
 let panel=$("rewardPanel"),resolved=false,rewardSelected=false;
 panel.classList.remove("hidden");
 panel.innerHTML='<h3>Récompense : choisis une carte</h3><p class="muted">Ajoute une carte à ton deck ou refuse la récompense.</p><div class="reward-options">'+choices.map(c=>'<button class="reward-card" data-reward="'+escapeHtml(c.id)+'"><b>'+escapeHtml(c.icon)+' '+escapeHtml(c.name)+'</b><p>'+escapeHtml(c.desc)+'</p><small>'+c.cost+' énergie · '+escapeHtml(c.type)+'</small></button>').join("")+'</div><div class="actions"><button id="skipReward" class="secondary">Ne rien prendre</button><button id="continueRun">Continuer</button></div>';
 panel.querySelectorAll("[data-reward]").forEach(el=>el.onclick=()=>{
  if(resolved||rewardSelected)return;
  let c=cardLibrary.find(x=>x.id===el.dataset.reward);if(!c)return;
  rewardSelected=true;
  if(state.run)state.run.rewardClaimed=true;
  state.deck.push({...c,uid:c.id+"_"+Date.now()});
  battleFeed("Carte ajoutée au deck : "+c.name+".");
  panel.querySelectorAll("[data-reward]").forEach(x=>x.disabled=true);
  $("skipReward").disabled=true;
  el.textContent="✓ Ajoutée : "+c.name;
 });
 const continueOnce=()=>{if(resolved)return;resolved=true;if(state.run)state.run.rewardClaimed=true;panel.classList.add("hidden");advanceFloor()};
 $("skipReward").onclick=continueOnce;
 $("continueRun").onclick=continueOnce;
}
function offerRelic(){
 let choices=relicLibrary.filter(x=>!state.relics.some(r=>r.id===x.id));
 let panel=$("rewardPanel"),resolved=false,relicTaken=false;
 panel.classList.remove("hidden");
 const continueOnce=()=>{if(resolved)return;resolved=true;if(state.run)state.run.relicRewardClaimed=true;panel.classList.add("hidden");advanceFloor()};
 if(!choices.length){
  panel.innerHTML='<h3>Trésor</h3><p>Tu trouves 20 éclats supplémentaires.</p><button id="continueRun">Continuer</button>';
  state.gold+=20;
  if(state.run)state.run.relicRewardClaimed=true;
  $("continueRun").onclick=continueOnce;
  return;
 }
 let r=choices[Math.floor(Math.random()*choices.length)];
 panel.innerHTML='<h3>Relique découverte</h3><div class="reward-options"><button class="reward-card" id="takeRelic"><b>✧ '+escapeHtml(r.name)+'</b><p>'+escapeHtml(r.desc)+'</p></button></div><button id="continueRun">Continuer</button>';
 $("takeRelic").onclick=()=>{
  if(resolved||relicTaken)return;
  relicTaken=true;
  state.relics.push(r);
  if(state.run)state.run.relicRewardClaimed=true;
  battleFeed("Relique obtenue : "+r.name+".");
  $("takeRelic").disabled=true;
 };
 $("continueRun").onclick=continueOnce;
}
function advanceFloor(){
 if(!state.run)return;
 sound(520,.16);
 state.run.floor++;state.run.pending=null;state.run.rewardClaimed=false;state.run.relicRewardClaimed=false;state.battle=null;
 $("combatPanel").classList.add("hidden");$("mapPanel").classList.remove("hidden");$("rewardPanel").classList.add("hidden");
 if(state.run.floor>=10){state.run.active=false;state.run.completed=true;showRunComplete();return}
 renderCombat();
}
function restartExpedition(){
 state.run=null;state.deck=makeStarterDeck();state.relics=[];state.battle=null;state.hp=state.maxHp;state.mana=state.maxMana;
 $("rewardPanel").classList.add("hidden");startBattle();renderStats();autoSave();
}
function showRunComplete(){
 let p=$("rewardPanel"),bosses=state.run?.bossesDefeated||0;p.classList.remove("hidden");
 p.innerHTML='<h3>🏆 La Flèche est conquise !</h3><p>Tu as traversé les dix étages et vaincu le Drake du dernier sceau.</p><p>Gardiens vaincus : <b>'+bosses+' / 2</b>. '+(bosses===2?"Tu as aussi brisé le sceau du Gardien intermédiaire.":"Le Gardien intermédiaire a été laissé derrière toi.")+'</p><p>Le Codex reconnaît ta victoire et conserve le bilan de ton expédition.</p><button id="newRun">Nouvelle expédition</button>';
 $("newRun").onclick=restartExpedition;
}
function showRunDefeat(title="Expédition terminée"){
 playAudioCue("defeat");
 let p=$("rewardPanel"),bosses=state.run?.bossesDefeated||0;p.classList.remove("hidden");
 p.innerHTML='<h3>☠ '+escapeHtml(title)+'</h3><p>La Flèche t’a repoussé à l’étage '+Math.min(10,(state.run?.floor||0)+1)+'. Gardiens vaincus : <b>'+bosses+' / 2</b>.</p><p>Rassemble tes forces et prépare une nouvelle expédition.</p><button id="newRun">Recommencer la Flèche</button>';
 $("newRun").onclick=restartExpedition;
}
function battleSpellCost(spell){
 let cost=spell.cost;
 if(state.activePact?.bonus==="cost")cost=Math.ceil(cost*state.activePact.amount);
 return cost;
}
function renderCombatSpells(b){
 const container=$("combatSpellList"),count=$("combatSpellCount");
 if(!container)return;
 if(!b||b.over){container.innerHTML="";if(count)count.textContent="";return}
 const spells=allSpells().filter(spell=>unlocked(spell));
 if(count)count.textContent=spells.length+" sort(s) accessibles";
 if(!spells.length){container.innerHTML='<p class="muted">Aucun sort débloqué pour le moment.</p>';return}
 container.innerHTML=spells.map(spell=>{
  const cooldown=state.cooldowns[spell.id]||0,cost=battleSpellCost(spell);
  const blocked=b.spellUsed||cooldown>0||state.mana<cost;
  const status=b.spellUsed?"Déjà utilisé ce tour":cooldown>0?"Recharge : "+cooldown+" tour(s)":state.mana<cost?"Mana insuffisant":"Prêt à incanter";
  const effect=spell.effect==="heal"?"Soin":spell.effect==="shield"?"Protection":spell.effect==="drain"?"Drain":spell.effect==="chaos"?"Altération":"Dégâts";
  const hazards=[];
  const masteredDissonance=spell.school==="Dissonance"&&hasDissonanceMastery();
  let effectiveRisk=Number.isFinite(spell.risk)?Math.max(0,spell.risk):0;
  if(state.activePact?.bonus==="risk")effectiveRisk=Math.ceil(effectiveRisk*state.activePact.amount);
  if(masteredDissonance)effectiveRisk=0;
  const nativeTribute=masteredDissonance?0:(Number.isFinite(spell.selfCost)?Math.max(0,spell.selfCost):(spell.effect==="chaos"?8:0));
  if(masteredDissonance)hazards.push("Dissonance maîtrisée · aucun contrecoup propre");
  else if(effectiveRisk>0){
   const backlash=calculateSpellBacklash(cost,effectiveRisk);
   hazards.push("Contrecoup "+effectiveRisk+" % · −"+backlash.hp+" PV / −"+backlash.mana+" mana sur échec");
  }
  if(masteredDissonance&&((spell.selfCost||0)>0||spell.effect==="chaos"))hazards.push("Tribut personnel neutralisé");
  else if(nativeTribute>0)hazards.push("Tribut personnel : −"+nativeTribute+" PV");
  if(Number(state.activePact?.afterCastManaCost)>0)hazards.push("Pacte : −"+state.activePact.afterCastManaCost+" mana après");
  if(Number(state.activePact?.afterCastHpCost)>0)hazards.push("Pacte : −"+state.activePact.afterCastHpCost+" PV après");
  const hazardMarkup=hazards.length?'<div class="combat-spell-hazards" aria-label="Risques et contreparties">'+hazards.map(item=>'<span>'+escapeHtml(item)+'</span>').join("")+'</div>':"";
  return '<article class="combat-spell-card"><div class="combat-spell-meta"><span>'+escapeHtml(spell.school)+'</span><span>Rang '+escapeHtml(spell.rank)+'</span></div><h4>'+escapeHtml(spell.name)+'</h4><p>'+escapeHtml(spell.description)+'</p><div class="combat-spell-details"><span>'+cost+' mana</span><span>'+spell.cooldown+' tour(s) de recharge</span><span>'+effect+'</span></div>'+hazardMarkup+'<small class="combat-spell-status">'+status+'</small><button type="button" data-combat-spell="'+escapeHtml(spell.id)+'" '+(blocked?"disabled":"")+'>✧ Incanter</button></article>';
 }).join("");
 container.querySelectorAll("[data-combat-spell]").forEach(button=>button.onclick=()=>cast(button.dataset.combatSpell));
}

function renderCombat(){
 let b=state.battle,r=state.run;
 $("battleState").textContent=!r?"Aucune":r.active?"En expédition":r.completed?"Conquise":r.failed?"Échouée":"Terminée";
 $("battleTurn").textContent=r?(Math.min(10,r.floor+1))+" / 10":"0 / 10";
 $("potions").textContent=state.potions;$("wins").textContent=state.wins;$("runTitle").textContent="La Flèche du Codex";
 $("startBattle").disabled=!!(r&&r.active);
 $("mapPanel").classList.toggle("hidden",!!(b&&!b.over)||!$("rewardPanel").classList.contains("hidden"));
 $("combatPanel").classList.toggle("hidden",!(b&&!b.over));
 if(r)renderMap();
 if(!b||b.over){$("combatDeck").innerHTML="";renderCombatSpells(null);return}
 $("combatMageName").textContent=state.name;$("playerSprite").innerHTML=mageSprite();
 $("combatPlayerHp").style.width=Math.max(0,100*state.hp/state.maxHp)+"%";
 $("combatPlayerHpText").textContent=Math.floor(state.hp)+" / "+state.maxHp+" PV";
 $("playerBlock").textContent="Blocage : "+b.block;$("blockValue").textContent=b.block;
 $("energyText").textContent=b.energy+" / "+b.maxEnergy;$("energyLarge").textContent=b.energy+" / "+b.maxEnergy;
 $("drawCount").textContent=b.draw.length;$("discardCount").textContent=b.discard.length;
 $("enemyName").textContent=b.enemy.name;$("enemySprite").innerHTML=enemySprite(b.enemy.kind);
 $("combatEnemyHp").style.width=Math.max(0,100*b.enemy.hp/b.enemy.maxHp)+"%";
 $("combatEnemyHpText").textContent=Math.max(0,b.enemy.hp)+" / "+b.enemy.maxHp+" PV";
 $("enemyIntent").textContent=currentIntent();$("turnLabel").textContent="Tour "+b.turn+" — joue tes cartes et tes sorts";
 $("potion").disabled=state.potions<=0;
 $("combatDeck").innerHTML=b.hand.map(c=>'<button class="deck-card '+escapeHtml(c.type)+'" data-card="'+escapeHtml(c.uid||"")+'" '+(c.cost>b.energy?'disabled':'')+'><div><span class="cost">'+c.cost+'</span><div class="card-art">'+escapeHtml(c.icon)+'</div><span class="card-type">'+(c.type==='attack'?'Attaque':c.type==='skill'?'Compétence':'Pouvoir')+'</span><strong>'+escapeHtml(c.name)+'</strong></div><small>'+escapeHtml(c.desc)+'</small></button>').join('')||'<p class="muted">Main vide. Termine ton tour pour piocher.</p>';
 document.querySelectorAll('[data-card]').forEach(el=>el.onclick=()=>playCard(el.dataset.card));renderCombatSpells(b);
}
$("startBattle").onclick=startBattle;$("endTurn").onclick=endTurn;$("potion").onclick=()=>{if(!state.battle||state.battle.over||state.potions<=0)return;state.potions--;state.hp=Math.min(state.maxHp,state.hp+25);battleFeed("Potion : +25 PV.");playAudioCue("potion");renderCombat();renderStats()};$("escape").onclick=()=>{if(!state.run?.active)return;if(confirm("Abandonner cette expédition ?")){state.run.active=false;state.run.failed=true;state.run.pending=null;state.battle=null;showRunDefeat("Expédition abandonnée");renderCombat()}};

function renderAll(){renderStats();renderLevelProgression();document.querySelectorAll("#filters button").forEach(b=>{const active=b.dataset.filter===state.filter;b.classList.toggle("active",active);b.classList.toggle("secondary",!active)});renderLibrary();renderUnlocks();renderForge();renderPacts();renderLogs();renderCombat();autoSave()}
document.querySelectorAll(".nav button").forEach(b=>b.onclick=()=>{document.querySelectorAll(".nav button").forEach(x=>x.classList.toggle("active",x===b));document.querySelectorAll(".view").forEach(x=>x.classList.toggle("active",x.id===b.dataset.view))});
document.querySelectorAll("#filters button").forEach(b=>b.onclick=()=>{state.filter=b.dataset.filter;document.querySelectorAll("#filters button").forEach(x=>{x.classList.toggle("active",x===b);x.classList.toggle("secondary",x!==b)});renderLibrary();autoSave()});
$("search").oninput=renderLibrary;
$("upgradeVitality").onclick=()=>{soundUi();allocateAttribute("vitality")};
$("upgradeMana").onclick=()=>{soundUi();allocateAttribute("mana")};
$("upgradeArcane").onclick=()=>{soundUi();allocateAttribute("arcane")};
$("mageName").onchange=()=>{state.name=$("mageName").value.trim()||"Mage sans nom";log("Le porteur du Codex se nomme désormais "+state.name+".")};
$("restBtn").onclick=()=>{if(state.run?.active){popup("Repos indisponible","Pendant une expédition, utilise les sanctuaires de la carte pour récupérer ta vitalité.");return}state.turn++;state.hp=Math.min(state.maxHp,state.hp+35);state.mana=Math.min(state.maxMana,state.mana+45);tickCooldowns();log("Repos au Codex : +35 vitalité, +45 mana. Les recharges avancent d'un tour.");renderAll()};
$("meditateBtn").onclick=()=>{if(state.run?.active){popup("Méditation indisponible","La méditation est réservée au refuge, hors expédition.");return}state.turn++;state.mana=Math.min(state.maxMana,state.mana+30);tickCooldowns();log("Méditation au Codex : +30 mana. Aucune expérience n'est accordée hors combat.");renderAll()};
$("customPower").oninput=previewForge;
$("customRisk").onchange=previewForge;$("customEffect").onchange=previewForge;$("customSchool").onchange=previewForge;$("customCatalyst").onchange=previewForge;
function forgePowerLimit(){return Math.min(10,Math.max(2,state.level*2))}
function forgeRisk(power,mode){return mode==="safe"?Math.max(5,power*3):mode==="medium"?Math.min(70,10+power*4):Math.min(90,20+power*6)}
function forgeCatalystAvailable(school,catalyst){
 const mastery=state.forge?.mastery?.[school]||0;
 if(catalyst==="echo")return mastery>=2;
 if(catalyst==="fracture")return mastery>=4;
 if(catalyst==="ilmar")return state.campaign?.eventChoices?.["trial-creation"]==="share"&&state.campaign?.storyFlags?.includes("trial-creation");
 return catalyst==="none";
}
function forgeRecipe(school,effect,power,mode,catalyst,freeFragments=0){
 const modeData={safe:{name:"Stable",failure:5,multiplier:1},medium:{name:"Instable",failure:18,multiplier:1.12},high:{name:"Surchargée",failure:32,multiplier:1.28}}[mode]||{name:"Stable",failure:5,multiplier:1};
 const traits={
  Ombre:{label:"Tranchant obscur",damage:1.1,healing:1,shield:1,mana:1,cooldown:0,risk:2,description:"L'Ombre aiguise les dégâts et rend le sort plus incisif."},
  Temps:{label:"Seconde capturée",damage:1,healing:1,shield:1,mana:1,cooldown:-1,risk:-4,description:"Le Temps raccourcit la recharge en comprimant l'instant de l'incantation."},
  "Âme":{label:"Résonance vitale",damage:1,healing:1.15,shield:1.08,mana:1.12,cooldown:0,risk:-2,description:"L'Âme renforce les effets de soin, de protection et de drain."},
  Réalité:{label:"Loi fracturée",damage:1.16,healing:1.08,shield:1.12,mana:1,cooldown:0,risk:6,description:"La Réalité accroît l'intensité, mais rend la formule plus instable."},
  Création:{label:"Forme persistante",damage:1,healing:1.08,shield:1.18,mana:1,cooldown:1,risk:-2,description:"La Création donne de la tenue aux soins et aux protections."}
 }[school]||{label:"Forme brute",damage:1,healing:1,shield:1,mana:1,cooldown:0,risk:0,description:"Une formule sans affinité connue."};
 let multiplier=modeData.multiplier,risk=forgeRisk(power,mode)+traits.risk+(freeFragments*2),cooldown=Math.max(1,Math.ceil(power/2)+traits.cooldown),failure=modeData.failure+(freeFragments*4);
 if(catalyst==="echo"){risk-=10;cooldown++;failure-=8}
 if(catalyst==="fracture"){multiplier*=1.2;risk+=12;cooldown++;failure+=14}
 if(catalyst==="ilmar"){multiplier*=1.1;risk-=7;failure-=10}
 risk=Math.max(0,Math.min(95,risk));
 const mastery=state.forge?.mastery?.[school]||0;
 failure=Math.max(2,Math.min(55,failure-Math.min(12,mastery*2)));
 const damageBase=effect==="damage"?power*8:effect==="chaos"?power*6:effect==="drain"?power*5:0;
 const damageFactor=["damage","chaos","drain"].includes(effect)?traits.damage:1;
 if(effect==="heal")multiplier*=traits.healing;
 if(effect==="shield")multiplier*=traits.shield;
 if(effect==="drain")multiplier*=traits.mana;
 return {modeName:modeData.name,trait:traits.label,traitDescription:traits.description,multiplier,damage:Math.round(damageBase*multiplier*damageFactor),healAmount:effect==="heal"?Math.round(power*6*multiplier):0,manaGain:effect==="drain"?Math.round((6+power*2)*multiplier):0,shieldAmount:effect==="shield"?Math.round(power*4*multiplier):0,goldGain:effect==="chaos"?Math.round(5+power*2):0,selfCost:effect==="chaos"?Math.max(4,Math.round(power*1.2)):(catalyst==="fracture"?Math.max(3,Math.round(power*.65)):0),cooldown,risk,failure,mastery,quality:modeData.name+(catalyst==="fracture"?" · Fracture":catalyst==="ilmar"?" · Ilmar":catalyst==="echo"?" · Écho":"")};
}
function forgeCosts(power,catalyst){
 return {dust:1+Math.ceil(power/2)+(catalyst==="fracture"?1:0),essence:1+(power>=7?1:0)+(catalyst==="ilmar"?1:0),cores:(power>=6?1:0)+(["echo","fracture","ilmar"].includes(catalyst)?1:0),gold:power*4};
}
function forgeCanPay(school,costs){
 const forge=state.forge,schoolEssence=forge.essence[school]||0,freeNeeded=Math.max(0,costs.essence-schoolEssence);
 return forge.dust>=costs.dust&&forge.cores>=costs.cores&&forge.unbound>=freeNeeded&&state.gold>=costs.gold;
}
function forgeMaterialsText(school,costs){
 const schoolEssence=state.forge.essence[school]||0,schoolUsed=Math.min(schoolEssence,costs.essence),freeUsed=Math.max(0,costs.essence-schoolUsed);
 return costs.dust+" poussière · "+schoolUsed+" essence "+school+" · "+freeUsed+" fragment(s) libre(s) · "+costs.cores+" noyau(x) · "+costs.gold+" éclats";
}
function previewForge(){
 const slider=$("customPower"),limit=forgePowerLimit();
 slider.max=String(limit);if(+slider.value>limit)slider.value=String(limit);
 const power=Math.max(1,+slider.value),school=$("customSchool").value,effect=$("customEffect").value,mode=$("customRisk").value;
 let catalyst=$("customCatalyst").value;
 if(!forgeCatalystAvailable(school,catalyst)){catalyst="none";$("customCatalyst").value="none"}
 $("customCatalyst").querySelectorAll("option").forEach(option=>{option.disabled=option.value!=="none"&&!forgeCatalystAvailable(school,option.value)});
 const costs=forgeCosts(power,catalyst),schoolEssence=state.forge.essence[school]||0,freeFragments=Math.max(0,costs.essence-schoolEssence);
 const recipe=forgeRecipe(school,effect,power,mode,catalyst,freeFragments),canPay=forgeCanPay(school,costs);
 $("powerValue").textContent=power+" / "+limit;
 $("forgePreview").innerHTML='<b>'+escapeHtml(recipe.trait)+' — '+escapeHtml(recipe.quality)+'</b><p>'+escapeHtml(recipe.traitDescription)+'</p><p>Effet estimé : '+(recipe.damage||recipe.healAmount||recipe.shieldAmount||recipe.manaGain||0)+' · Coût d’incantation : '+(power*10)+' mana · Recharge : '+recipe.cooldown+' tour(s).</p><p>Risque au lancement : '+recipe.risk+' % · Chance de réussite de forge : '+(100-recipe.failure)+' %.</p><p>Matériaux : '+escapeHtml(forgeMaterialsText(school,costs))+'</p><p class="'+(canPay?"forge-affordable":"forge-unaffordable")+'">'+(canPay?"Matériaux suffisants pour commencer.":"Matériaux ou éclats insuffisants.")+'</p>';
 $("createSpell").disabled=!canPay||!!state.run?.active||!!(state.battle&&!state.battle.over);
}
function forgeHistory(entry){
 const forge=state.forge||(state.forge=createInitialForge());
 forge.history.unshift(String(entry).slice(0,180));forge.history=forge.history.slice(0,12);
}
function forgeSpell(){
 const name=$("customName").value.trim(),school=$("customSchool").value,effect=$("customEffect").value,mode=$("customRisk").value,catalyst=$("customCatalyst").value,power=+$("customPower").value;
 if(name.length<3){popup("Nom trop court","Choisis un nom d'au moins 3 caractères.");return}
 if(state.run?.active||state.battle&&!state.battle.over){popup("Forge inaccessible","Les Forges d'Ilmar sont hors d'atteinte pendant une expédition. Reviens au refuge.");return}
 if(!FORGE_SCHOOLS.includes(school)||!["damage","heal","drain","shield","chaos"].includes(effect)){popup("Recette invalide","La signature ou l'effet choisi n'appartient pas au registre des Forges.");return}
 if(power>forgePowerLimit()){popup("Puissance scellée","Ton niveau actuel permet une puissance maximale de "+forgePowerLimit()+".");return}
 if(!forgeCatalystAvailable(school,catalyst)){popup("Catalyseur scellé","Ce procédé doit d'abord être découvert par la maîtrise de l'école ou la chronique d'Ilmar.");return}
 const costs=forgeCosts(power,catalyst);
 if(!forgeCanPay(school,costs)){popup("Composants manquants","La recette exige : "+forgeMaterialsText(school,costs)+".");return}
 const forge=state.forge,schoolUsed=Math.min(forge.essence[school]||0,costs.essence),freeUsed=costs.essence-schoolUsed;
 forge.dust-=costs.dust;forge.essence[school]-=schoolUsed;forge.unbound-=freeUsed;forge.cores-=costs.cores;state.gold-=costs.gold;
 const recipe=forgeRecipe(school,effect,power,mode,catalyst,freeUsed);
 if(Math.random()*100<recipe.failure){
  forge.failures++;forge.dust=Math.min(100000,forge.dust+1);
  const burn=mode==="high"?Math.max(8,Math.round(power*2)):mode==="medium"?Math.max(4,power):Math.max(2,Math.ceil(power/2));
  const hpLoss=Math.min(burn,Math.max(0,state.hp-1));state.hp=Math.max(1,state.hp-hpLoss);
  const entry="Échec — "+name+" : la matrice s'est rompue. −"+hpLoss+" PV, composants consommés ; 1 poussière récupérée.";
  forgeHistory(entry);log(entry);renderAll();popup("La matrice se brise",entry+" Le Codex n'a pas inscrit le sort.");return;
 }
 const id="custom_"+Date.now()+"_"+forge.nextId++;
 const spell={id,name,school,rank:recipe.modeName==="Stable"?"Forgé":recipe.modeName==="Instable"?"Renforcé":"Surchargé",level:1,cost:power*10,damage:recipe.damage,cooldown:recipe.cooldown,risk:recipe.risk,healAmount:recipe.healAmount,manaGain:recipe.manaGain,shieldAmount:recipe.shieldAmount,goldGain:recipe.goldGain,selfCost:recipe.selfCost,description:"Formule d'Ilmar : "+recipe.traitDescription+" "+$("customEffect").selectedOptions[0].text+".",incantation:"Arcanum "+name+" — "+school+" !",condition:"Création personnelle · recette des Forges d'Ilmar.",effect,forgeQuality:recipe.quality,forgeCatalyst:catalyst,forgePower:power};
 state.custom.push(spell);state.known.push(id);forge.crafted++;
 const previousMastery=forge.mastery[school]||0;
 forge.mastery[school]=Math.min(6,previousMastery+(mode==="high"?2:1));
 const mastery=forge.mastery[school];
 const unlockMessages=[];
 if(previousMastery<2&&mastery>=2)unlockMessages.push("Le Fil d'Écho est désormais accessible.");
 if(previousMastery<4&&mastery>=4)unlockMessages.push("L'Éclat de Fracture a été découvert.");
 const unlockMessage=unlockMessages.length?" "+unlockMessages.join(" "):"";
 const entry="Réussite — "+name+" : "+recipe.quality+", "+recipe.trait+", risque d'incantation "+recipe.risk+" %. Maîtrise "+school+" : "+mastery+"/6."+unlockMessage;
 forgeHistory(entry);log(entry);$("customName").value="";renderAll();popup("Sort forgé avec succès",name+" rejoint ton Codex. La recette a consommé "+costs.gold+" éclats."+unlockMessage);
}
function dismantleForgeSpell(id){
 if(state.run?.active||state.battle&&!state.battle.over){popup("Démantèlement impossible","Tu ne peux pas démonter une formule pendant une expédition.");return}
 const index=state.custom.findIndex(spell=>spell.id===id);if(index<0)return;
 const spell=state.custom[index];if(!confirm("Démanteler « "+spell.name+" » ? Le sort sera retiré du Codex et une partie des composants sera récupérée."))return;
 const power=boundedNumber(spell.forgePower,2,1,10);state.custom.splice(index,1);state.known=state.known.filter(knownId=>knownId!==id);delete state.cooldowns[id];
 const dust=Math.max(1,Math.floor(power/3));state.forge.dust=Math.min(100000,state.forge.dust+dust);state.forge.essence[spell.school]=Math.min(100000,(state.forge.essence[spell.school]||0)+1);
 const entry="Démantèlement — "+spell.name+" : +"+dust+" poussière et +1 essence "+spell.school+".";forgeHistory(entry);log(entry);renderAll();popup("Formule démantelée",entry);
}
$("createSpell").onclick=forgeSpell;
let musicOn=false;
function updateSoundButton(){
 $("soundBtn").textContent="♫ Effets : "+(soundOn?"ON":"OFF");
 $("soundBtn").setAttribute("aria-pressed",String(soundOn));
 $("musicBtn").textContent="♪ Ambiance : "+(musicOn?"ON":"OFF");
 $("musicBtn").setAttribute("aria-pressed",String(musicOn));
}
try{
 soundOn=localStorage.getItem("codexSoundEnabled")==="true";
 musicOn=localStorage.getItem("codexMusicEnabled")==="true";
}catch(error){/* Les préférences restent désactivées si le stockage est interdit. */}
window.CodexAudio?.setSfxEnabled(soundOn);
updateSoundButton();
if(musicOn)window.addEventListener("pointerdown",()=>{if(musicOn)window.CodexAudio?.setMusicEnabled(true)},{once:true});
$("soundBtn").onclick=()=>{
 soundOn=!soundOn;window.CodexAudio?.setSfxEnabled(soundOn);
 try{localStorage.setItem("codexSoundEnabled",String(soundOn))}catch(error){}
 updateSoundButton();if(soundOn)sound(520,.25);
};
$("musicBtn").onclick=()=>{
 musicOn=!musicOn;window.CodexAudio?.setMusicEnabled(musicOn);
 try{localStorage.setItem("codexMusicEnabled",String(musicOn))}catch(error){}
 updateSoundButton();if(soundOn&&musicOn)playAudioCue("ui");
};
const SAVE_VERSION=6;
function isRecord(value){return !!value&&typeof value==="object"&&!Array.isArray(value)}
function boundedNumber(value,fallback,min,max){return Number.isFinite(value)?Math.min(max,Math.max(min,value)):fallback}
function sanitizeCampaignData(raw,fallback){
 const schools=["Ombre","Temps","Âme","Réalité","Création"];
 const defaults=isRecord(fallback)?fallback:{};
 const source=isRecord(raw)?raw:{};
 const rawResonance=isRecord(source.resonance)?source.resonance:{};
 const rawProgress=isRecord(source.progress)?source.progress:{};
 const rawChoices=isRecord(source.choices)?source.choices:{};
 const primary=schools.includes(source.primary)?source.primary:null;
 const secondary=schools.includes(source.secondary)&&source.secondary!==primary?source.secondary:null;
 return {
  primary,secondary,
  stage:boundedNumber(source.stage,defaults.stage||0,0,6),
  resonance:Object.fromEntries(schools.map(school=>[school,boundedNumber(rawResonance[school],defaults.resonance?.[school]||0,0,99999)])),
  progress:{
   combat:boundedNumber(rawProgress.combat,defaults.progress?.combat||0,0,1000000),
   exploration:boundedNumber(rawProgress.exploration,defaults.progress?.exploration||0,0,1000000),
   lore:boundedNumber(rawProgress.lore,defaults.progress?.lore||0,0,1000000),
   craft:boundedNumber(rawProgress.craft,defaults.progress?.craft||0,0,1000000),
   pact:boundedNumber(rawProgress.pact,defaults.progress?.pact||0,0,1000000)
  },
  choices:{
   memory:["protect","erase"].includes(rawChoices.memory)?rawChoices.memory:null,
   time:["continue","rewrite"].includes(rawChoices.time)?rawChoices.time:null,
   sharing:["share","hoard"].includes(rawChoices.sharing)?rawChoices.sharing:null,
   balance:["renounce","claim"].includes(rawChoices.balance)?rawChoices.balance:null
  },
  echoes:Array.isArray(source.echoes)?source.echoes.filter(school=>schools.includes(school)).slice(0,3):[],
  awakened:source.awakened===true&&!!primary&&!!secondary,
  dissonanceAwakened:source.dissonanceAwakened===true&&source.awakened!==true&&!!primary&&!!secondary,
  eventHistory:Array.isArray(source.eventHistory)?[...new Set(source.eventHistory.filter(id=>typeof id==="string"&&/^[a-z0-9-]{1,60}$/.test(id)))].slice(-60):[],
  eventChoices:isRecord(source.eventChoices)?Object.fromEntries(Object.entries(source.eventChoices).filter(([id,choice])=>/^[a-z0-9-]{1,60}$/.test(id)&&typeof choice==="string"&&/^[a-z0-9-]{1,40}$/.test(choice)).slice(0,60)): {},
  storyFlags:Array.isArray(source.storyFlags)?[...new Set(source.storyFlags.filter(flag=>typeof flag==="string"&&/^[a-z0-9-]{1,60}$/.test(flag)))].slice(0,60):[],
  activeEvent:typeof source.activeEvent==="string"&&/^[a-z0-9-]{1,60}$/.test(source.activeEvent)?source.activeEvent:null
 };
}
function sanitizeCard(card){
 if(!isRecord(card)||typeof card.id!=="string"||typeof card.name!=="string"||!["attack","skill","power"].includes(card.type))return null;
 const clean={id:card.id.slice(0,80),name:card.name.slice(0,80),type:card.type,cost:boundedNumber(card.cost,0,0,20),desc:typeof card.desc==="string"?card.desc.slice(0,240):"",icon:typeof card.icon==="string"?card.icon.slice(0,12):"✦"};
 for(const key of ["damage","block","heal","weak","self","energy","draw","burn","poison"])if(Number.isFinite(card[key]))clean[key]=boundedNumber(card[key],0,0,999);
 if(typeof card.uid==="string")clean.uid=card.uid.slice(0,100);
 return clean;
}
function sanitizeEnemy(enemy){
 if(!isRecord(enemy)||typeof enemy.name!=="string"||typeof enemy.kind!=="string")return null;
 const hp=boundedNumber(enemy.hp,0,0,100000),maxHp=boundedNumber(enemy.maxHp,hp,1,100000);
 const allowedKinds=["wolf","skull","knight","demon","guardian","specter","spider","dragon","witch"],bossIds=["seal-guardian","final-drake"];
 return {name:enemy.name.slice(0,100),kind:allowedKinds.includes(enemy.kind)?enemy.kind:"skull",hp:Math.min(hp,maxHp),maxHp,atk:boundedNumber(enemy.atk,1,0,10000),xp:boundedNumber(enemy.xp,0,0,100000),gold:boundedNumber(enemy.gold,0,0,100000),...(enemy.boss===true?{boss:true}:{}),...(bossIds.includes(enemy.bossId)?{bossId:enemy.bossId}:{}),...(enemy.enraged===true?{enraged:true}:{}),...(enemy.transformed===true?{transformed:true}:{})};
}
function sanitizeBattle(battle){
 if(!isRecord(battle)||!Array.isArray(battle.hand)||!Array.isArray(battle.draw)||!Array.isArray(battle.discard))return null;
 const enemy=sanitizeEnemy(battle.enemy);if(!enemy)return null;
 const cards=list=>list.slice(0,100).map(sanitizeCard).filter(Boolean);
 return {enemy,turn:boundedNumber(battle.turn,1,1,100000),over:battle.over===true,won:battle.won===true,block:boundedNumber(battle.block,0,0,100000),energy:boundedNumber(battle.energy,0,0,100),maxEnergy:boundedNumber(battle.maxEnergy,3,1,100),weak:boundedNumber(battle.weak,0,0,100),spellUsed:battle.spellUsed===true,poison:boundedNumber(battle.poison,0,0,10000),burn:boundedNumber(battle.burn,0,0,10000),hand:cards(battle.hand),draw:cards(battle.draw),discard:cards(battle.discard)};
}
function sanitizeSave(parsed,defaults=state){
 if(!isRecord(parsed))return null;
 const next={...defaults};
 if(typeof parsed.name==="string")next.name=parsed.name.trim().slice(0,32)||"Aspirant occultiste";
 for(const [key,min,max] of [["level",1,MAX_LEVEL],["xp",0,1000000],["gold",0,100000000],["casts",0,1000000],["pactsDone",0,100000],["turn",0,10000000],["potions",0,999],["wins",0,1000000]])next[key]=boundedNumber(parsed[key],next[key],min,max);
 const earnedPoints=Math.max(0,next.level-1);
 const rawAttributes=isRecord(parsed.attributes)?parsed.attributes:{};
 next.attributes={
  vitality:boundedNumber(rawAttributes.vitality,0,0,earnedPoints),
  mana:boundedNumber(rawAttributes.mana,0,0,earnedPoints),
  arcane:boundedNumber(rawAttributes.arcane,0,0,Math.min(MAX_ARCANE_POINTS,earnedPoints))
 };
 let assigned=next.attributes.vitality+next.attributes.mana+next.attributes.arcane;
 if(assigned>earnedPoints){
  let excess=assigned-earnedPoints;
  for(const key of ["arcane","mana","vitality"]){
   const take=Math.min(excess,next.attributes[key]);next.attributes[key]-=take;excess-=take;
  }
  assigned=earnedPoints;
 }
 next.ascensionPoints=boundedNumber(parsed.ascensionPoints,Math.max(0,earnedPoints-assigned),0,Math.max(0,earnedPoints-assigned));
 if(next.level>=MAX_LEVEL)next.xp=0;
 next.maxHp=boundedNumber(parsed.maxHp,next.maxHp,1,100000);next.maxMana=boundedNumber(parsed.maxMana,next.maxMana,1,100000);
 next.hp=boundedNumber(parsed.hp,next.maxHp,0,next.maxHp);next.mana=boundedNumber(parsed.mana,next.maxMana,0,next.maxMana);
 next.forge=sanitizeForgeData(parsed.forge,next.forge||createInitialForge());
 if(Array.isArray(parsed.known))next.known=[...new Set(parsed.known.filter(x=>typeof x==="string"&&x.length<=100))].slice(0,200);
 if(Array.isArray(parsed.custom))next.custom=parsed.custom.slice(0,100).filter(s=>isRecord(s)&&typeof s.id==="string"&&s.id.startsWith("custom_")&&typeof s.name==="string"&&s.name.length<=80&&typeof s.school==="string"&&["damage","drain","heal","shield","chaos"].includes(s.effect)).map(s=>({...s,id:s.id.slice(0,100),name:s.name.slice(0,80),school:["Ombre","Temps","Âme","Réalité","Création"].includes(s.school)?s.school:"Ombre",rank:typeof s.rank==="string"?s.rank.slice(0,20):"Personnalisé",description:typeof s.description==="string"?s.description.slice(0,300):"",incantation:typeof s.incantation==="string"?s.incantation.slice(0,120):"",condition:typeof s.condition==="string"?s.condition.slice(0,160):"Création personnelle.",cost:boundedNumber(s.cost,10,1,10000),damage:boundedNumber(s.damage,0,0,100000),cooldown:boundedNumber(s.cooldown,1,1,100),risk:boundedNumber(s.risk,0,0,100),healAmount:boundedNumber(s.healAmount,s.effect==="heal"?35:0,0,1000),manaGain:boundedNumber(s.manaGain,s.effect==="drain"?18:0,0,1000),shieldAmount:boundedNumber(s.shieldAmount,s.effect==="shield"?15:0,0,1000),goldGain:boundedNumber(s.goldGain,s.effect==="chaos"?15:0,0,100000),selfCost:boundedNumber(s.selfCost,s.effect==="chaos"?8:0,0,1000),level:boundedNumber(s.level,1,1,100),forgePower:boundedNumber(s.forgePower,2,1,10),forgeQuality:typeof s.forgeQuality==="string"?s.forgeQuality.slice(0,40):"Héritage",forgeCatalyst:["none","echo","fracture","ilmar"].includes(s.forgeCatalyst)?s.forgeCatalyst:"none"}));
 if(Array.isArray(parsed.logs))next.logs=parsed.logs.filter(x=>typeof x==="string").slice(0,80).map(x=>x.slice(0,500));
  const legacyCampaign = !isRecord(parsed.campaign) && Array.isArray(parsed.known)
   ? {primary:"Ombre",secondary:"Temps",stage:2,resonance:{Ombre:60,Temps:60,"Âme":0,"Réalité":0,"Création":0}}
   : parsed.campaign;
  next.campaign=sanitizeCampaignData(legacyCampaign,next.campaign);
 if(isRecord(parsed.cooldowns))next.cooldowns=Object.fromEntries(Object.entries(parsed.cooldowns).filter(([k,v])=>k.length<=100&&Number.isFinite(v)&&v>0).slice(0,200).map(([k,v])=>[k,Math.min(1000,Math.floor(v))]));
 if(isRecord(parsed.activePact)&&pacts.some(p=>p.id===parsed.activePact.id)){
  const pact=pacts.find(p=>p.id===parsed.activePact.id);next.activePact={...pact,uses:boundedNumber(parsed.activePact.uses,pact.uses,1,100)};
 }else next.activePact=null;
 if(Array.isArray(parsed.deck))next.deck=parsed.deck.slice(0,100).map(sanitizeCard).filter(Boolean);
 if(Array.isArray(parsed.relics))next.relics=parsed.relics.filter(r=>isRecord(r)&&relicLibrary.some(x=>x.id===r.id)).map(r=>relicLibrary.find(x=>x.id===r.id));
 if(Array.isArray(parsed.battle))next.battle=null;else next.battle=sanitizeBattle(parsed.battle);
 if(isRecord(parsed.run)&&typeof parsed.run.active==="boolean"){
  const route=Array.isArray(parsed.run.route)?parsed.run.route.filter(x=>["combat","elite","event","rest","treasure","boss"].includes(x)).slice(0,10):[];
  next.run={active:parsed.run.active,floor:boundedNumber(parsed.run.floor,0,0,10),route,bossesDefeated:boundedNumber(parsed.run.bossesDefeated,0,0,2),completed:parsed.run.completed===true,failed:parsed.run.failed===true,pending:["combat","elite","event","rest","treasure","boss"].includes(parsed.run.pending)?parsed.run.pending:null,rewardClaimed:parsed.run.rewardClaimed===true,relicRewardClaimed:parsed.run.relicRewardClaimed===true};
 }else next.run=null;
 if(next.battle&&next.run?.pending==="boss"&&next.battle.enemy.boss!==true){next.battle.enemy.boss=true;next.battle.enemy.bossId=next.battle.enemy.kind==="dragon"?"final-drake":"seal-guardian";}
 if(["Tous","Ombre","Temps","Âme","Réalité","Création","Axiomance","Dissonance"].includes(parsed.filter))next.filter=parsed.filter;
 next.saveVersion=SAVE_VERSION;
 return next;
}
function save(){
 try{state.saveVersion=SAVE_VERSION;localStorage.setItem("forbiddenCodexSave",JSON.stringify(state));log("Progression sauvegardée dans ce navigateur.");popup("Sauvegarde réussie","Ta progression est enregistrée sur cet appareil.");}
 catch(err){popup("Sauvegarde indisponible","Le navigateur bloque le stockage local. Tu peux utiliser « Exporter la sauvegarde » dans le Journal pour conserver ta partie.");}
}
// La sauvegarde automatique ne doit jamais interrompre une partie si le stockage est indisponible.
function autoSave(){try{state.saveVersion=SAVE_VERSION;localStorage.setItem("forbiddenCodexSave",JSON.stringify(state));}catch(err){/* Stockage privé, quota atteint ou accès refusé : le jeu reste jouable. */}}
window.addEventListener("beforeunload",autoSave);
$("saveBtn").onclick=save;
const MAX_SAVE_FILE_BYTES=1024*1024;
$("importBtn").onclick=()=>$("importFile").click();
$("importFile").onchange=async event=>{
 const file=event.target.files?.[0];
 event.target.value="";
 if(!file)return;
 if(file.size>MAX_SAVE_FILE_BYTES){popup("Fichier trop volumineux","La sauvegarde doit faire 1 Mo ou moins.");return}
 try{
  const parsed=JSON.parse(await file.text());
  const hasSaveData=["name","level","known","custom","mana","hp","battle","run","deck","saveVersion"].some(key=>Object.prototype.hasOwnProperty.call(parsed||{},key));
  if(!hasSaveData)throw new Error("Ce fichier ne ressemble pas à une sauvegarde du Codex.");
  const restored=sanitizeSave(parsed,createInitialState());
  if(!restored)throw new Error("Le format de sauvegarde est invalide.");
  if(!confirm("Remplacer la partie actuelle par cette sauvegarde ? Pense à exporter ta partie actuelle avant de continuer."))return;
  const validSpellIds=new Set([...baseSpells.map(spell=>spell.id),...restored.custom.map(spell=>spell.id)]);
  restored.known=[...new Set(restored.known.filter(id=>validSpellIds.has(id)))];
  state={...createInitialState(),...restored};
  renderAll();
  $("spellDetail").classList.add("hidden");
  popup("Sauvegarde importée","La progression a été restaurée et enregistrée dans ce navigateur.");
 }catch(error){
  console.warn("Import de sauvegarde refusé",error);
  popup("Import impossible",error instanceof SyntaxError?"Le fichier JSON est illisible. Vérifie le fichier puis réessaie.":(error.message||"Le fichier ne peut pas être importé."));
 }
};
$("exportBtn").onclick=()=>{
 try{
  const blob=new Blob([JSON.stringify({...state,saveVersion:SAVE_VERSION},null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="codex-sauvegarde.json";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }catch(err){popup("Export impossible","Le navigateur n'a pas pu créer le fichier de sauvegarde.");}
};
$("resetBtn").onclick=()=>{if(confirm("Effacer toute la progression ? Cette action est irréversible.")){try{localStorage.removeItem("forbiddenCodexSave")}catch(err){console.warn("Impossible d'effacer le stockage local",err)}location.reload()}};
function load(){
 try{
  const raw=localStorage.getItem("forbiddenCodexSave");if(!raw)return;
  const parsed=JSON.parse(raw),restored=sanitizeSave(parsed);
  if(!restored){console.warn("Sauvegarde ignorée : format invalide.");return}
  state={...state,...restored};
 }catch(err){console.warn("Sauvegarde illisible ou stockage bloqué",err)}
}
try {
 load();
 if(!Array.isArray(state.known))state.known=["eclipse","prison"];
 if(!Array.isArray(state.custom))state.custom=[];
 if(!Array.isArray(state.logs))state.logs=["Le Codex s'éveille."];
 if(!isRecord(state.cooldowns))state.cooldowns={};
 if(!Number.isFinite(state.maxHp)||state.maxHp<=0)state.maxHp=100;
 if(!Number.isFinite(state.maxMana)||state.maxMana<=0)state.maxMana=100;
 if(!isRecord(state.attributes))state.attributes={vitality:0,mana:0,arcane:0};
 if(!Number.isFinite(state.ascensionPoints))state.ascensionPoints=Math.max(0,state.level-1);
 if(!Number.isFinite(state.hp))state.hp=state.maxHp;
 if(!Number.isFinite(state.mana))state.mana=state.maxMana;
 if(!Number.isFinite(state.potions))state.potions=2;
 if(!Number.isFinite(state.wins))state.wins=0;
 if(!Array.isArray(state.deck))state.deck=[];
 if(!Array.isArray(state.relics))state.relics=[];
 if(state.run&&!isRecord(state.run))state.run=null;
 if(state.battle&&!sanitizeBattle(state.battle))state.battle=null;
 renderAll();previewForge();
 if(state.run?.completed)showRunComplete();
 else if(state.run?.failed)showRunDefeat();
 else if(state.run?.active&&state.run.pending==="treasure"&&!state.battle){if(state.run.relicRewardClaimed)advanceFloor();else offerRelic()}
 else if(state.run?.active&&["combat","elite","boss"].includes(state.run.pending)&&state.battle?.over&&state.battle.won){if(state.run.rewardClaimed)advanceFloor();else showCardReward()}
} catch(err) {
 console.error("Erreur au démarrage du Codex",err);
 const message=document.createElement("div");
 message.style.cssText="margin:30px auto;max-width:760px;padding:22px;background:#351725;color:#fff;border:1px solid #d7ad68;border-radius:12px;font:16px Arial,sans-serif";
 message.innerHTML="<h2>Le Codex a rencontré une erreur au démarrage.</h2><p>Essaie de recharger la page. Si le problème persiste, utilise le bouton ci-dessous pour réinitialiser uniquement la sauvegarde locale.</p>";
 const reset=document.createElement("button");reset.textContent="Réinitialiser la sauvegarde locale";
 reset.onclick=()=>{try{localStorage.removeItem("forbiddenCodexSave")}catch(e){}location.reload()};
 message.appendChild(reset);document.body.prepend(message);
}
function registerOfflineSupport(){
 if(!("serviceWorker" in navigator)||!window.isSecureContext||["localhost","127.0.0.1"].includes(location.hostname))return;
 window.addEventListener("load",()=>{
  navigator.serviceWorker.register("./service-worker.js")
   .catch(error=>console.warn("Le mode hors ligne n'a pas pu être activé",error));
 },{once:true});
}
registerOfflineSupport();
