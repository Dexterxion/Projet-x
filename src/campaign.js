/* Campagne narrative persistante — Les Routes de la Première Aube. */
(()=>{
 const $=id=>document.getElementById(id);
 const SCHOOLS=["Ombre","Temps","Âme","Réalité","Création"];
 const META={
  Ombre:{glyph:"☾",title:"Voile des traces",tone:"Le secret, la mémoire enfouie et ce qui survit dans l'absence.",starter:"eclipse",desc:"Voir ce que le monde dissimule, protéger les souvenirs ou les consumer."},
  Temps:{glyph:"◷",title:"Fil des instants",tone:"Le rythme, les boucles et le prix de chaque seconde reprise.",starter:"prison",desc:"Ralentir, suspendre ou relier des instants qui ne devraient plus se toucher."},
  Âme:{glyph:"✧",title:"Souffle des vivants",tone:"La vie, la mort et la dignité de ce qui possède un nom.",starter:"soul-thread",desc:"Écouter les êtres, réparer les liens et négocier avec la frontière de la mort."},
  Réalité:{glyph:"◇",title:"Loi des possibles",tone:"La vérité, les règles du monde et les conséquences de leur rupture.",starter:"reality-axiom",desc:"Déformer les lois, révéler les contradictions et imposer une possibilité au réel."},
  Création:{glyph:"✿",title:"Graine première",tone:"La forme, la matière et la naissance de ce qui n'existait pas.",starter:"creation-spark",desc:"Façonner, assembler et donner une forme durable à une idée."}
 };
 const campaignStarterSpells=[
  {id:"soul-thread",name:"Fil des vivants",school:"Âme",rank:"C",level:1,cost:18,damage:20,manaGain:8,cooldown:2,risk:3,description:"Un fil de lumière relie le mage à sa cible. L'impact prélève une faible énergie et en restitue une part au lanceur.",incantation:"Anima, tene meum filum !",condition:"Choisir la signature Âme.",effect:"drain"},
  {id:"reality-axiom",name:"Axiome brisé",school:"Réalité",rank:"C",level:1,cost:20,damage:26,cooldown:2,risk:5,description:"Le mage fissure une règle locale du monde pour imposer une brève contradiction à sa cible.",incantation:"Lex Mundi, frangere !",condition:"Choisir la signature Réalité.",effect:"damage"},
  {id:"creation-spark",name:"Éclat façonné",school:"Création",rank:"C",level:1,cost:20,damage:23,cooldown:2,risk:4,description:"Une petite forme runique naît dans la paume du mage avant d'être projetée comme un éclat de matière vive.",incantation:"Forma Prima, surge !",condition:"Choisir la signature Création.",effect:"damage"}
 ];
 campaignStarterSpells.forEach(spell=>{if(!baseSpells.some(existing=>existing.id===spell.id))baseSpells.push(spell)});
 const NEW_CAMPAIGN=()=>({
  primary:null,secondary:null,stage:0,
  resonance:{Ombre:0,Temps:0,"Âme":0,"Réalité":0,"Création":0},
  progress:{combat:0,exploration:0,lore:0,craft:0,pact:0},
  choices:{memory:null,time:null,sharing:null,balance:null},
  echoes:[],awakened:false
 });
 if(!state.campaign)state.campaign=NEW_CAMPAIGN();
 let data=state.campaign;
 data.resonance=data.resonance||NEW_CAMPAIGN().resonance;
 data.progress=data.progress||NEW_CAMPAIGN().progress;
 data.choices=data.choices||NEW_CAMPAIGN().choices;
 data.echoes=Array.isArray(data.echoes)?data.echoes:[];
 data.stage=Number.isFinite(data.stage)?data.stage:0;
 data.awakened=data.awakened===true;

 const axiomanceSpells=[
  {id:"axiomance-origin",name:"Nœud de l’Aube première",school:"Axiomance",rank:"EX",level:1,cost:48,damage:58,cooldown:6,risk:14,goldGain:28,selfCost:6,description:"Les cinq signatures se nouent en un seul sceau. Le sort frappe l’ennemi et laisse derrière lui un éclat d’origine.",incantation:"Quinque Signa, in unum redeant !",condition:"Éveiller l’Axiomance.",effect:"chaos",unique:true},
  {id:"axiomance-heart",name:"Cœur des cinq aurores",school:"Axiomance",rank:"EX+",level:1,cost:62,damage:72,cooldown:7,risk:18,manaGain:34,description:"L’ombre recueille le temps, l’âme nourrit la matière et la réalité leur donne un même battement.",incantation:"Cor Unisonis, pulsa !",condition:"Éveiller l’Axiomance.",effect:"drain",unique:true},
  {id:"axiomance-sanctuary",name:"Sanctuaire de l’Unisson",school:"Axiomance",rank:"EX",level:1,cost:56,damage:0,cooldown:8,risk:12,healAmount:58,description:"Une trame silencieuse restaure le corps sans effacer les blessures qui ont forgé son porteur.",incantation:"Origo Serva, vita permane !",condition:"Éveiller l’Axiomance.",effect:"heal",unique:true}
 ];
 function activateAxiomanceSpells(){
  if(!data.awakened)return;
  axiomanceSpells.forEach(spell=>{
   if(!baseSpells.some(existing=>existing.id===spell.id))baseSpells.push(spell);
   if(!state.known.includes(spell.id))state.known.push(spell.id);
  });
 }
 function addProgress(kind,amount){
  if(!Number.isFinite(amount)||amount<=0||!data.progress)return;
  data.progress[kind]=Math.min(1000000,Math.max(0,Number(data.progress[kind])||0)+Math.floor(amount));
 }
 function addResonance(school,amount){
  if(!SCHOOLS.includes(school)||!Number.isFinite(amount)||amount<=0)return;
  data.resonance[school]=Math.min(99999,Math.max(0,Number(data.resonance[school])||0)+Math.floor(amount));
 }
 function allowedSchool(school){
  return school==="Axiomance"?data.awakened:(school===data.primary||school===data.secondary);
 }
 const originalUnlocked=unlocked;
 unlocked=function(spell){
  return !!spell&&allowedSchool(spell.school)&&originalUnlocked(spell);
 };
 const originalGainXp=gainXp;
 gainXp=function(amount){
  originalGainXp(amount);
  if(Number.isFinite(amount)&&amount>0){addProgress("combat",amount);renderCampaign();autoSave()}
 };
 const originalCast=cast;
 cast=function(id){
  const spell=allSpells().find(item=>item.id===id),before=state.casts;
  originalCast(id);
  if(state.casts>before&&spell){
   if(SCHOOLS.includes(spell.school))addResonance(spell.school,12);
   else if(spell.school==="Axiomance")SCHOOLS.forEach(school=>addResonance(school,3));
   renderCampaign();autoSave();
  }
 };
 const originalMakePact=makePact;
 makePact=function(id){
  const before=state.pactsDone;
  originalMakePact(id);
  if(state.pactsDone>before){addProgress("pact",15);renderCampaign();autoSave()}
 };
 const originalAdvanceFloor=advanceFloor;
 advanceFloor=function(){
  const run=state.run,before=run?.floor;
  originalAdvanceFloor();
  if(run&&run.floor!==before){addProgress("exploration",15);renderCampaign();autoSave()}
 };
 const originalRenderAll=renderAll;
 renderAll=function(){
  data=state.campaign||(state.campaign=NEW_CAMPAIGN());
  activateAxiomanceSpells();
  originalRenderAll();
  renderCampaign();
 };
 function showView(view){
  document.querySelectorAll(".nav button").forEach(button=>button.classList.toggle("active",button.dataset.view===view));
  document.querySelectorAll(".view").forEach(panel=>panel.classList.toggle("active",panel.id===view));
  if(view==="campaign")renderCampaign();
 }
 document.querySelectorAll(".nav button").forEach(button=>{
  const previous=button.onclick;
  button.onclick=()=>{
   if(!data.primary&&button.dataset.view!=="campaign"){
    popup("Le premier sceau attend","Choisis d’abord ta signature magique dans la campagne. Le Codex ne peut pas ouvrir ses autres pages avant ce choix.");
    showView("campaign");return;
   }
   if(previous)previous();
   if(button.dataset.view==="campaign")renderCampaign();
  };
 });
 function schoolCard(school,attribute,disabled=false){
  const meta=META[school];
  return '<article class="campaign-school-card '+(disabled?"sealed":"")+'" data-campaign-school="'+school+'"><div class="campaign-glyph">'+meta.glyph+'</div><span class="campaign-kicker">'+school+'</span><h3>'+meta.title+'</h3><p>'+meta.desc+'</p><small>'+meta.tone+'</small><button type="button" '+(disabled?"disabled ":"")+'data-'+attribute+'="'+school+'">'+(disabled?"Résonance déjà éveillée":(attribute==="primary"?"Choisir cette signature":"Éveiller cette résonance"))+'</button></article>';
 }
 function gate(level,wins){
  return {level,wins,ready:state.level>=level&&state.wins>=wins};
 }
 function gateText(level,wins){
  return '<div class="campaign-gate"><b>Conditions de progression</b><span>Niveau : '+Math.min(state.level,level)+' / '+level+'</span><span>Victoires : '+Math.min(state.wins,wins)+' / '+wins+'</span><div class="campaign-meter"><i style="width:'+Math.min(100,100*state.level/level)+'%"></i></div><div class="campaign-meter"><i style="width:'+Math.min(100,100*state.wins/wins)+'%"></i></div></div>';
 }
 const chapters=[
  {
   key:"memory",title:"Chapitre II — La Cité aux mille noms",place:"Veyra, cité des voix perdues",level:3,wins:4,
   intro:"Au-delà du Pont des Cendres, tu découvres Veyra. Ses habitants ont oublié leurs propres noms : un ancien rituel a enfermé leurs souvenirs dans les murs. Ena, une fillette qui ne se rappelle plus le visage de sa mère, t'arrête devant les archives. « Je sais qu'elle m'aimait. Je ne sais plus comment elle riait. Si tu peux retrouver sa voix, ne me rends pas seulement son chagrin. » Le Codex propose une solution plus rapide : effacer jusqu’à la douleur.",
   options:[
    {id:"protect",title:"Préserver les voix",desc:"Tu rends aux habitants leurs souvenirs, même ceux qui font mal. Une âme qui souffre reste une âme qui mérite d’être entendue.",reward:"Âme",positive:true},
    {id:"erase",title:"Effacer la souffrance",desc:"Tu supprimes les souvenirs douloureux. La ville retrouve le calme, mais perd une part de ce qui la rendait humaine.",reward:"Réalité",positive:false}
   ]
  },
  {
   key:"time",title:"Chapitre III — Le Jardin des secondes",place:"Les Jardins d’Horloge",level:4,wins:6,
   intro:"La route s’arrête devant un jardin où chaque feuille répète le même automne. Ilyan, le dernier Horloger, garde une horloge arrêtée entre ses mains. « Ma sœur est partie dans la Fracture. Je l'ai attendue si longtemps que j'ai fini par ne plus vivre. Donne-moi une seule seconde avec elle. » Le Codex révèle qu'il faudrait arracher une seconde à quelqu’un d’autre pour y parvenir.",
   options:[
    {id:"continue",title:"Laisser le temps poursuivre sa route",desc:"Tu refuses de voler un instant à un innocent. Tu acceptes le deuil et libères le jardin de sa boucle.",reward:"Temps",positive:true},
    {id:"rewrite",title:"Réécrire l’instant perdu",desc:"Tu forces le passé à revenir. Le jardin reverdit, mais une autre vie se retrouve privée de son lendemain.",reward:"Ombre",positive:false}
   ]
  },
  {
   key:"sharing",title:"Chapitre IV — L’Atelier du premier monde",place:"Les Forges d’Ilmar",level:5,wins:8,
   intro:"Dans les Forges d’Ilmar, les artisans ont découvert une matière capable de prendre la forme des pensées. Maître Orel, dont les mains sont couvertes de runes brûlées, te montre un pont encore inachevé. « Nous pouvons bâtir une ville entière si la formule nous appartient à tous. Ou nous pouvons bâtir ton palais, si tu préfères être le seul à savoir. » Le Codex t’offre le secret de sa fabrication. Le conserver ferait de toi le seul maître de cette puissance ; le partager permettrait à la cité de se reconstruire sans dépendre d’un seul mage.",
   options:[
    {id:"share",title:"Partager le savoir",desc:"Tu transmets le procédé aux artisans et leur laisses le droit de le transformer. La création cesse d’être un privilège.",reward:"Création",positive:true},
    {id:"hoard",title:"Garder le secret",desc:"Tu réserves la formule au Codex. Ton pouvoir grandit, mais les artisans restent dépendants de toi.",reward:"Réalité",positive:false}
   ]
  }
 ];
 function renderMeters(){
  const progress=[
   ["Expérience de combat",data.progress.combat||0,500,"combat"],
   ["Expérience d’exploration",data.progress.exploration||0,100,"exploration"],
   ["Savoir narratif",data.progress.lore||0,90,"lore"],
   ["Expérience de création",data.progress.craft||0,30,"craft"],
   ["Expérience des pactes",data.progress.pact||0,30,"pact"]
  ];
  const xpHtml=progress.map(([label,value,target])=>'<div class="campaign-progress-item"><div><span>'+label+'</span><b>'+value+' / '+target+'</b></div><div class="campaign-meter"><i style="width:'+Math.min(100,100*value/target)+'%"></i></div></div>').join("");
  const resonanceHtml=SCHOOLS.map(school=>{
   const value=data.resonance[school]||0;
   return '<div class="campaign-progress-item"><div><span>'+META[school].glyph+' '+school+'</span><b>'+value+' / 60</b></div><div class="campaign-meter"><i style="width:'+Math.min(100,100*value/60)+'%"></i></div></div>';
  }).join("");
  return '<div class="campaign-progress-grid"><section class="detail"><h3>Expériences accumulées</h3>'+xpHtml+'</section><section class="detail"><h3>Résonance des cinq signatures</h3>'+resonanceHtml+'</section></div>';
 }
 function renderOpening(){
  return '<div class="campaign-hero"><span class="campaign-kicker">Prologue · Le Codex sans nom</span><h2>Les Routes de la Première Aube</h2><p>Le monde de Néréa n’a pas toujours connu la nuit. Il fut façonné par cinq signatures magiques : l’Ombre, le Temps, l’Âme, la Réalité et la Création. Elles ne sont pas des éléments : elles sont cinq manières de toucher à l’existence.</p><p>Il y a trois siècles, les cinq Ordres tentèrent d’unir leurs pouvoirs pour refermer une faille apparue sous le monde. Le rituel échoua. La Fracture dispersa les cités, déforma les routes et fit disparaître des pans entiers de l’histoire. Depuis, chaque expédition dans les terres brisées ressemble à un chemin qui se souvient d’un autre chemin.</p><p>Tu es le Sans-Trace : un survivant dont aucun registre ne conserve le nom. Dans les ruines d’un relais, tu trouves un grimoire vivant, le Codex. Ses pages sont presque toutes noires. Une seule phrase y demeure : <em>« Choisis la première voix. Les quatre autres te jugeront. »</em></p><h3>Choisis la signature qui ouvrira ton chemin</h3><p class="muted">Ce choix détermine tes sorts accessibles au début. Une deuxième signature pourra être éveillée plus tard, au cours de la campagne.</p></div><div class="campaign-school-grid">'+SCHOOLS.map(school=>schoolCard(school,"primary")).join("")+'</div>';
 }
 function renderSecondary(){
  const requirements=gate(2,3);
  if(!requirements.ready)return '<div class="campaign-chapter"><span class="campaign-kicker">Chapitre I · Le carrefour des deux lumières</span><h2>Une seconde voix</h2><p>Le Codex réagit à tes premières victoires. Il ne veut plus seulement t’enseigner à survivre : il cherche une seconde signature capable de contredire ou de compléter la première.</p>'+gateText(2,3)+'</div>';
  return '<div class="campaign-chapter"><span class="campaign-kicker">Chapitre I · Le carrefour des deux lumières</span><h2>La seconde voix</h2><p>Au Carrefour des Deux Lumières, cinq chemins se superposent. Tu peux maintenant éveiller une deuxième signature. Elle ne remplace pas la première : elle ouvre une autre manière de résoudre les épreuves.</p><p class="muted">Signature première : <b>'+data.primary+'</b>. Choisis une école différente.</p></div><div class="campaign-school-grid">'+SCHOOLS.filter(school=>school!==data.primary).map(school=>schoolCard(school,"secondary")).join("")+'</div>';
 }
 function renderChapter(){
  const chapter=chapters[data.stage-2];
  if(!chapter)return "";
  if(state.level<chapter.level||state.wins<chapter.wins){
   return '<div class="campaign-chapter locked"><span class="campaign-kicker">'+chapter.place+'</span><h2>'+chapter.title+'</h2><p>La route ne révèle pas encore ce souvenir. Poursuis tes expéditions : certains lieux ne s’ouvrent qu’à ceux qui ont déjà affronté plusieurs fragments de la Fracture.</p>'+gateText(chapter.level,chapter.wins)+'</div>';
  }
  const decision=data.choices[chapter.key];
  const positive=chapter.options[0];
  let html='<div class="campaign-chapter"><span class="campaign-kicker">'+chapter.place+'</span><h2>'+chapter.title+'</h2><p>'+chapter.intro+'</p>';
  if(!decision){
   html+='<h3>Ton choix laissera une trace</h3><div class="campaign-choice-grid">'+chapter.options.map(option=>'<article class="detail"><h3>'+option.title+'</h3><p>'+option.desc+'</p><button type="button" data-choice-key="'+chapter.key+'" data-choice="'+option.id+'">Confirmer ce choix</button></article>').join("")+'</div>';
  }else{
   const selected=chapter.options.find(option=>option.id===decision);
   html+='<div class="campaign-consequence"><b>Conséquence inscrite : '+selected.title+'</b><p>'+selected.desc+'</p></div>';
   const missing=SCHOOLS.filter(school=>(data.resonance[school]||0)<60);
   if(missing.length){
    html+='<h3>Le Codex a trouvé un écho dans les ruines</h3><p class="muted">Choisis une signature encore silencieuse. Chaque écho nourrit sa résonance de 60 points. Les signatures déjà éveillées ne peuvent pas être choisies une seconde fois.</p><div class="campaign-school-grid">'+SCHOOLS.map(school=>schoolCard(school,"echo",!missing.includes(school))).join("")+'</div>';
   }else{
    html+='<p>Les cinq résonances sont déjà présentes. Tu peux poursuivre la route.</p><button type="button" data-continue-chapter="true">Poursuivre la route</button>';
   }
  }
  return html+'</div>';
 }
 function fusionChecks(){
  const checks=[
   ["Atteindre le niveau 6",state.level>=6,"Niveau "+state.level+" / 6"],
   ["Remporter dix combats",state.wins>=10,state.wins+" / 10 victoires"],
   ["Accumuler 500 XP de combat",(data.progress.combat||0)>=500,(data.progress.combat||0)+" / 500"],
   ["Explorer les routes brisées",(data.progress.exploration||0)>=100,(data.progress.exploration||0)+" / 100"],
   ["Comprendre les chroniques",(data.progress.lore||0)>=90,(data.progress.lore||0)+" / 90"],
   ["Créer deux sorts",(data.progress.craft||0)>=30,(data.progress.craft||0)+" / 30"],
   ["Conclure deux pactes",(data.progress.pact||0)>=30,(data.progress.pact||0)+" / 30"],
   ["Protéger les souvenirs",data.choices.memory==="protect","Choix : "+(data.choices.memory||"non effectué")],
   ["Respecter le cours du temps",data.choices.time==="continue","Choix : "+(data.choices.time||"non effectué")],
   ["Partager le savoir",data.choices.sharing==="share","Choix : "+(data.choices.sharing||"non effectué")],
   ["Renoncer au trône",data.choices.balance==="renounce","Choix : "+(data.choices.balance||"non effectué")]
  ];
  SCHOOLS.forEach(school=>checks.push(["Résonance "+school,(data.resonance[school]||0)>=60,(data.resonance[school]||0)+" / 60"]));
  return checks;
 }
 function canAwaken(){return data.primary&&data.secondary&&fusionChecks().every(check=>check[1])}
 function renderFinal(){
  if(state.level<6||state.wins<10)return '<div class="campaign-chapter locked"><span class="campaign-kicker">Chapitre V · Le Trône du Dernier Sceau</span><h2>Le gardien de la Première Aube</h2><p>Au sommet de la Flèche, le Drake du Dernier Sceau veille sur la page qui fut arrachée au Codex. Il ne protège pas un trésor : il empêche les cinq signatures de se confondre à nouveau.</p>'+gateText(6,10)+'</div>';
  let html='<div class="campaign-chapter"><span class="campaign-kicker">Chapitre V · Le Trône du Dernier Sceau</span><h2>Le choix du Sans-Trace</h2><p>Au terme de tes routes, le Codex te montre l’origine de la Fracture : les cinq Ordres n’ont pas échoué parce que leurs signatures étaient incompatibles. Ils ont échoué parce que chacun voulait être la voix qui commanderait aux autres. La dernière page t’offre le même pouvoir et le même piège.</p>';
  if(!data.choices.balance){
   html+='<div class="campaign-choice-grid"><article class="detail"><h3>Refuser le trône</h3><p>Tu renonces à commander aux cinq signatures. Tu choisis de les faire tenir ensemble sans les réduire à une seule volonté.</p><button type="button" data-choice-key="balance" data-choice="renounce">Préserver l’équilibre</button></article><article class="detail"><h3>Prendre le trône</h3><p>Tu imposes ton ordre au monde. La Fracture se referme, mais les cinq voix se taisent devant la tienne.</p><button type="button" data-choice-key="balance" data-choice="claim">Prendre le contrôle</button></article></div>';
  }else if(data.choices.balance==="claim"){
   html+='<div class="notice"><b>Fin de route : le Trône silencieux.</b><p>Tu as choisi le contrôle. Le monde t’obéit, mais l’Unisson ne peut naître d’une voix qui étouffe les autres. L’Axiomance reste hors de portée dans cette partie.</p></div>';
  }else{
   html+='<div class="campaign-consequence"><b>Tu as refusé le trône.</b><p>Pour la première fois depuis la Fracture, les cinq signatures ne cherchent plus à se dominer. Il ne reste qu’à prouver que tu les as réellement comprises.</p></div>';
   const checks=fusionChecks();
   html+='<h3>Conditions de l’Axiomance</h3><div class="campaign-checklist">'+checks.map(check=>'<div class="'+(check[1]?"complete":"incomplete")+'"><span>'+(check[1]?"✓":"○")+' '+check[0]+'</span><small>'+check[2]+'</small></div>').join("")+'</div>';
   if(canAwaken())html+='<button type="button" class="campaign-awaken" data-awaken="true">✧ Révéler l’Axiomance — Signature de l’Unisson</button>';
   else html+='<p class="muted">La page demeure fermée. Termine les conditions manquantes : tu peux encore retourner dans les expéditions, la forge et les pactes.</p>';
  }
  return html+'</div>';
 }
 function renderAwakened(){
  return '<div class="campaign-awakening"><span class="campaign-kicker">Épilogue secret · La page qui n’existait pas</span><div class="campaign-axiom-glyph">✥</div><h2>AXIOMANCE — La Signature de l’Unisson</h2><p>Les cinq sceaux s’élèvent autour de toi. L’Ombre ne dévore plus la lumière ; elle lui donne un contour. Le Temps ne retient plus les instants ; il leur permet de se répondre. L’Âme ne commande ni à la vie ni à la mort ; elle les relie. La Réalité cesse d’être une prison de lois, et la Création cesse d’être une possession.</p><p>Le Codex ouvre enfin sa page blanche. Ce n’est pas une sixième école, ni le mélange mécanique de cinq pouvoirs. L’Axiomance est une signature unique née lorsque les cinq autres acceptent de coexister sans se soumettre. Elle ne peut être transmise par un maître, copiée par une forge ou obtenue par la seule puissance. Elle est la preuve d’un chemin.</p><p>Les routes de Néréa ne sont pas réparées d’un seul geste. Mais pour la première fois, elles cessent de se répéter. Tu n’es plus seulement le Sans-Trace : tu es le premier porteur de l’Unisson.</p><h3>Nouvelle signature éveillée</h3><p>Trois incantations uniques rejoignent le Codex. Elles possèdent leur propre signature visuelle et restent utilisables aux côtés de tes deux écoles choisies.</p><div class="campaign-unique-list">'+axiomanceSpells.map(spell=>'<article class="detail"><span class="badge gold">Axiomance · '+spell.rank+'</span><h3>'+spell.name+'</h3><p>'+spell.description+'</p><small>'+spell.cost+' mana · '+spell.cooldown+' tours de recharge</small></article>').join("")+'</div></div>';
 }
 function renderCampaign(){
  data=state.campaign||(state.campaign=NEW_CAMPAIGN());
  activateAxiomanceSpells();
  const host=$("campaignContent");
  if(!host)return;
  if(!data.primary){host.innerHTML=renderOpening();bindCampaignButtons();$("campaignProgress").innerHTML="";syncSchoolControls();document.querySelectorAll(".nav button").forEach(button=>button.classList.toggle("active",button.dataset.view==="campaign"));document.querySelectorAll(".view").forEach(view=>view.classList.toggle("active",view.id==="campaign"));return}
  let heading='<div class="campaign-status"><div><span class="campaign-kicker">Campagne persistante · Néréa</span><h2>'+escapeHtml(state.name)+'</h2><p>Signature première : <b>'+data.primary+'</b> · Seconde : <b>'+(data.secondary||"à éveiller")+'</b> · Chapitre '+Math.min(5,Math.max(1,data.stage))+' / 5</p></div><span class="badge '+(data.awakened?"gold":"")+'">'+(data.awakened?"AXIOMANCE ÉVEILLÉE":"LE CODEX SE SOUVIENT")+'</span></div>';
  let story="";
  if(data.stage===1)story=renderSecondary();
  else if(data.stage>=2&&data.stage<=4)story=renderChapter();
  else if(data.stage===5)story=renderFinal();
  else if(data.stage>=6||data.awakened)story=renderAwakened();
  host.innerHTML=heading+story;
  $("campaignProgress").innerHTML=renderMeters();
  bindCampaignButtons();
  syncSchoolControls();
 }
 function bindCampaignButtons(){
  document.querySelectorAll("[data-primary]").forEach(button=>button.onclick=()=>choosePrimary(button.dataset.primary));
  document.querySelectorAll("[data-secondary]").forEach(button=>button.onclick=()=>chooseSecondary(button.dataset.secondary));
  document.querySelectorAll("[data-choice-key]").forEach(button=>button.onclick=()=>chooseStory(button.dataset.choiceKey,button.dataset.choice));
  document.querySelectorAll("[data-echo]").forEach(button=>button.onclick=()=>chooseEcho(button.dataset.echo));
  document.querySelectorAll("[data-continue-chapter]").forEach(button=>button.onclick=()=>{data.stage++;renderCampaign();autoSave()});
  document.querySelectorAll("[data-awaken]").forEach(button=>button.onclick=awakenAxiomance);
 }
 function choosePrimary(school){
  if(data.primary||!SCHOOLS.includes(school))return;
  data.primary=school;data.stage=1;addResonance(school,60);addProgress("lore",15);
  if(!state.known.includes(META[school].starter))state.known.push(META[school].starter);
  state.filter="Tous";log("La première signature s’éveille : "+school+". Le Codex ouvre la route de Néréa.");
  showView("campaign");renderAll();autoSave();
 }
 function chooseSecondary(school){
  if(data.stage!==1||data.secondary||!SCHOOLS.includes(school)||school===data.primary||!gate(2,3).ready)return;
  data.secondary=school;data.stage=2;addResonance(school,60);addProgress("lore",15);
  if(!state.known.includes(META[school].starter))state.known.push(META[school].starter);
  log("La seconde signature rejoint le Codex : "+school+". Deux voix peuvent désormais répondre.");
  renderAll();autoSave();
 }
 function chooseStory(key,choice){
  if(data.stage<2||data.stage>5)return;
  const allowed={memory:["protect","erase"],time:["continue","rewrite"],sharing:["share","hoard"],balance:["renounce","claim"]};
  if(!allowed[key]?.includes(choice)||data.choices[key])return;
  const chapter=chapters.find(item=>item.key===key);
  if(chapter&&data.stage!==chapters.indexOf(chapter)+2)return;
  if(key==="balance"&&data.stage!==5)return;
  data.choices[key]=choice;addProgress("lore",30);
  if(key==="memory")addResonance(choice==="protect"?"Âme":"Réalité",15);
  if(key==="time")addResonance(choice==="continue"?"Temps":"Ombre",15);
  if(key==="sharing")addResonance(choice==="share"?"Création":"Réalité",15);
  if(key==="balance"&&choice==="renounce")SCHOOLS.forEach(school=>addResonance(school,10));
  log("Chronique — "+key+" : "+choice+". Le Codex conserve la conséquence de ton choix.");
  renderCampaign();autoSave();
 }
 function chooseEcho(school){
  if(data.stage<2||data.stage>4||!SCHOOLS.includes(school)||(data.resonance[school]||0)>=60)return;
  const chapter=chapters[data.stage-2];
  if(!chapter||state.level<chapter.level||state.wins<chapter.wins||!data.choices[chapter.key])return;
  addResonance(school,60);addProgress("lore",5);addProgress("exploration",10);
  data.echoes.push(school);data.stage++;
  log("Écho retrouvé : la signature "+school+" résonne dans les pages du Codex.");
  renderAll();autoSave();
 }
 function awakenAxiomance(){
  if(data.awakened||!canAwaken())return;
  data.awakened=true;data.stage=6;activateAxiomanceSpells();
  log("ÉVEIL SECRET — L’Axiomance, Signature de l’Unisson, est née de la résonance des cinq écoles.");
  renderAll();window.CodexVFX?.spell("Axiomance","#campaignContent");playAudioCue("level");
  popup("L’Axiomance est éveillée","Les cinq signatures se sont accordées sans se soumettre. Trois incantations uniques sont désormais inscrites dans ton Codex.");
  autoSave();
 }
 function syncSchoolControls(){
  const select=$("customSchool");
  if(select)Array.from(select.options).forEach(option=>{option.disabled=!allowedSchool(option.value)});
 }
 activateAxiomanceSpells();
 if(data.primary){
  // Les sauvegardes antérieures au système de campagne sont migrées sans perdre leurs sorts.
  if(!data.secondary&&data.stage===0)data.stage=1;
  if(!data.primary||!SCHOOLS.includes(data.primary))data.primary=null;
 }
 $("createSpell").addEventListener("click",()=>{
  const before=state.custom.length;
  setTimeout(()=>{
   if(state.custom.length>before){
    const created=state.custom.at(-1);
    if(created&&allowedSchool(created.school)){
     addProgress("craft",15);addResonance("Création",10);
     renderCampaign();autoSave();
    }
   }
  },0);
 });
 // Le premier choix est obligatoire : aucune autre section ne s'ouvre avant lui.
 showView("campaign");
 // Recalcule aussi la bibliothèque avec les signatures réellement autorisées par la campagne.
 renderAll();
})();
