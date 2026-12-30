/* Campagne narrative persistante — Les Routes de la Première Aube. */
(()=>{
 const $=id=>document.getElementById(id);
 const SCHOOLS=["Ombre","Temps","Âme","Réalité","Création"];
 const META={
  Ombre:{glyph:"☾",title:"Voile des traces",tone:"Le secret, la mémoire enfouie et ce qui survit dans l'absence.",starter:"eclipse",desc:"Voir ce que le monde dissimule, protéger les souvenirs ou les consumer."},
  Temps:{glyph:"◷",title:"Fil des instants",tone:"Le rythme, les boucles et le prix de chaque seconde reprise.",starter:"prison",desc:"Ralentir, suspendre ou relier des instants qui ne devraient plus se toucher."},
  Âme:{glyph:"✧",title:"Souffle des vivants",tone:"La vie, la mort et la dignité de ce qui possède un nom.",starter:"soulmend",desc:"Écouter les êtres, réparer les liens et négocier avec la frontière de la mort."},
  Réalité:{glyph:"◇",title:"Loi des possibles",tone:"La vérité, les règles du monde et les conséquences de leur rupture.",starter:"mirror",desc:"Déformer les lois, révéler les contradictions et imposer une possibilité au réel."},
  Création:{glyph:"✿",title:"Graine première",tone:"La forme, la matière et la naissance de ce qui n'existait pas.",starter:"nova",desc:"Façonner, assembler et donner une forme durable à une idée."}
 };
 const NEW_CAMPAIGN=()=>({
  primary:null,secondary:null,stage:0,
  resonance:{Ombre:0,Temps:0,"Âme":0,"Réalité":0,"Création":0},
  progress:{combat:0,exploration:0,lore:0,craft:0,pact:0},
  choices:{memory:null,time:null,sharing:null,balance:null},
  echoes:[],awakened:false,dissonanceAwakened:false,eventHistory:[],eventChoices:{},storyFlags:[],activeEvent:null
 });
 if(!state.campaign)state.campaign=NEW_CAMPAIGN();
 let data=state.campaign;
 data.resonance=data.resonance||NEW_CAMPAIGN().resonance;
 data.progress=data.progress||NEW_CAMPAIGN().progress;
 data.choices=data.choices||NEW_CAMPAIGN().choices;
 data.echoes=Array.isArray(data.echoes)?data.echoes:[];
 data.eventHistory=Array.isArray(data.eventHistory)?data.eventHistory:[];
 data.eventChoices=data.eventChoices&&typeof data.eventChoices==="object"?data.eventChoices:{};
 data.storyFlags=Array.isArray(data.storyFlags)?data.storyFlags:[];
 data.activeEvent=typeof data.activeEvent==="string"?data.activeEvent:null;
 data.stage=Number.isFinite(data.stage)?data.stage:0;
 data.awakened=data.awakened===true;
 data.dissonanceAwakened=data.dissonanceAwakened===true&&!data.awakened;

 const axiomanceSpells=[
  {id:"axiomance-origin",name:"Nœud de l’Aube première",school:"Axiomance",rank:"EX",level:1,cost:48,damage:58,cooldown:6,risk:14,goldGain:28,selfCost:6,description:"Les cinq signatures se nouent en un seul sceau. Le sort frappe l’ennemi et laisse derrière lui un éclat d’origine.",incantation:"Quinque Signa, in unum redeant !",condition:"Éveiller l’Axiomance.",effect:"chaos",unique:true},
  {id:"axiomance-heart",name:"Cœur des cinq aurores",school:"Axiomance",rank:"EX+",level:1,cost:62,damage:72,cooldown:7,risk:18,manaGain:34,description:"L’ombre recueille le temps, l’âme nourrit la matière et la réalité leur donne un même battement.",incantation:"Cor Unisonis, pulsa !",condition:"Éveiller l’Axiomance.",effect:"drain",unique:true},
  {id:"axiomance-sanctuary",name:"Sanctuaire de l’Unisson",school:"Axiomance",rank:"EX",level:1,cost:56,damage:0,cooldown:8,risk:12,healAmount:58,description:"Une trame silencieuse restaure le corps sans effacer les blessures qui ont forgé son porteur.",incantation:"Origo Serva, vita permane !",condition:"Éveiller l’Axiomance.",effect:"heal",unique:true}
 ];
 const dissonanceSpells=[
  {id:"dissonance-fracture",name:"Rupture des cinq sceaux",school:"Dissonance",rank:"EX+",level:1,cost:74,damage:98,cooldown:9,risk:42,selfCost:20,goldGain:40,description:"Tu forces les cinq signatures à se séparer dans une seule déflagration. Le sort frappe violemment, prélève vingt PV et peut provoquer un contrecoup majeur.",incantation:"Quinque Signa, in partes frangantur !",condition:"Éveiller la Dissonance.",effect:"chaos",unique:true},
  {id:"dissonance-decree",name:"Décret du silence",school:"Dissonance",rank:"EX",level:1,cost:68,damage:76,cooldown:8,risk:38,selfCost:12,manaGain:36,description:"Une voix unique couvre les cinq autres. Tu arraches l'énergie de la cible pour nourrir ta volonté, au prix d'une part de ta vitalité.",incantation:"Una Vox, ceteræ taceant !",condition:"Éveiller la Dissonance.",effect:"drain",unique:true},
  {id:"dissonance-crown",name:"Couronne de l’Unique",school:"Dissonance",rank:"EX+",level:1,cost:64,damage:0,cooldown:10,risk:45,selfCost:14,shieldAmount:88,description:"Une couronne de sceaux brisés déploie une protection massive. Son autorité consume une part de la vitalité du porteur et peut se retourner contre lui.",incantation:"Regnum Unius, omnes submittantur !",condition:"Éveiller la Dissonance.",effect:"shield",unique:true}
 ];
 function activateAxiomanceSpells(){
  if(!data.awakened)return;
  axiomanceSpells.forEach(spell=>{
   if(!baseSpells.some(existing=>existing.id===spell.id))baseSpells.push(spell);
   if(!state.known.includes(spell.id))state.known.push(spell.id);
  });
 }
 function activateDissonanceSpells(){
  if(!data.dissonanceAwakened)return;
  dissonanceSpells.forEach(spell=>{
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
  return school==="Axiomance"?data.awakened:school==="Dissonance"?data.dissonanceAwakened:(school===data.primary||school===data.secondary);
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
  activateDissonanceSpells();
  originalRenderAll();
  renderCampaign();
  restoreCampaignEvent();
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
   // Le routeur narratif réapplique l'état de navigation après le gestionnaire historique.
   showView(button.dataset.view);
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
 const campaignEvents=[
  {
   id:"trial-ombre",kind:"trial",floor:0,place:"Le Relais des noms effacés",character:"Maelis, dernière Veilleuse du Voile",school:"Ombre",glyph:"☾",
   title:"La cloche qui se souvient",
   passage:"Sous les pierres du relais, une femme enveloppée d'un manteau gris entretient une cloche fendue. Elle se présente comme Maelis, dernière Veilleuse du Voile. « Les registres ont oublié les voyageurs, mais cette cloche se souvient de leurs voix. Si je la fais sonner, les noms reviendront. Si je la brise, les morts pourront enfin se taire. » Le Codex te laisse choisir ce que l'Ombre doit préserver.",
   choices:[
    {id:"preserve",title:"Faire résonner la cloche",description:"Tu aides Maelis à prononcer les noms un à un. Les voix reviennent, fragiles mais libres. Maelis inscrit ton geste dans son registre.",effects:{resonance:{Ombre:20},progress:{lore:15,exploration:5},flag:"trial-ombre"}},
    {id:"silence",title:"Briser la cloche",description:"Le silence retombe sur le relais. Maelis ne te maudit pas ; elle ferme simplement son registre. Tu récupères les éclats que les voix retenaient.",effects:{gold:22,resonance:{Réalité:8},progress:{combat:8},flag:"trial-ombre-fractured"}}
   ]
  },
  {
   id:"trial-temps",kind:"trial",floor:1,place:"Le Jardin des secondes",character:"Ilyan, dernier Horloger",school:"Temps",glyph:"◷",
   title:"La seconde rendue",
   passage:"Ilyan t'attend au milieu d'un jardin figé. Dans ses mains, une montre contient la dernière seconde vécue par sa sœur avant sa disparition. « Je pourrais la garder et l'entendre encore. Mais tant que je la retiens, personne ne peut sortir de cette boucle. » Le Temps réclame ici une décision, pas une formule.",
   choices:[
    {id:"release",title:"Rendre la seconde au monde",description:"Tu ouvres la montre. La seconde s'envole, le jardin recommence à respirer et Ilyan accepte enfin de reprendre sa route.",effects:{mana:12,resonance:{Temps:20},progress:{exploration:15,lore:12},flag:"trial-temps"}},
    {id:"keep",title:"Conserver la seconde",description:"Tu refermes la montre et gardes son énergie pour toi. Le jardin demeure immobile, mais le Codex gagne une réserve temporelle.",effects:{mana:28,gold:12,resonance:{Ombre:8},progress:{combat:8},flag:"trial-temps-bound"}}
   ]
  },
  {
   id:"trial-ame",kind:"trial",floor:2,place:"Le Sanctuaire des voix",character:"Ena, la gardienne des souvenirs",school:"Âme",glyph:"✧",
   title:"Le nom au bord du silence",
   passage:"Ena est assise devant un sanctuaire où des silhouettes translucides attendent qu'on les appelle. Elle reconnaît le Sans-Trace. « Une voix m'a confié le nom de ma mère. Je peux le prononcer, mais j'ai peur de découvrir que je ne ressens plus rien. » Le Codex t'avertit : l'Âme ne peut être forcée à guérir.",
   choices:[
    {id:"listen",title:"Écouter sans imposer de réponse",description:"Tu restes auprès d'Ena jusqu'à ce qu'elle prononce le nom d'elle-même. Sa mère ne revient pas, mais le souvenir cesse d'être une prison.",effects:{hp:14,resonance:{"Âme":20},progress:{lore:15,exploration:5},flag:"trial-ame"}},
    {id:"take",title:"Absorber la douleur",description:"Tu retires le poids de son chagrin et l'absorbes dans le Codex. Ena sourit, mais son souvenir devient lointain.",effects:{mana:24,gold:10,resonance:{Réalité:8},progress:{combat:8},flag:"trial-ame-absorbed"}}
   ]
  },
  {
   id:"trial-realite",kind:"trial",floor:5,place:"Le Tribunal des reflets",character:"Ysra, géomètre des possibles",school:"Réalité",glyph:"◇",
   title:"La vérité contradictoire",
   passage:"Ysra a construit une salle où deux vérités incompatibles existent côte à côte. Dans l'un des miroirs, le Sans-Trace apparaît avec un visage ; dans l'autre, il n'a jamais existé. « Les anciens Géomètres auraient détruit l'un des miroirs. Mais si les deux sont vrais, qui sommes-nous pour décider lequel mérite de vivre ? »",
   choices:[
    {id:"accept",title:"Accepter les deux reflets",description:"Tu laisses les miroirs coexister. Leur contradiction devient une porte au lieu d'une fracture.",effects:{resonance:{Réalité:20},progress:{lore:18,exploration:8},gold:8,flag:"trial-realite"}},
    {id:"shatter",title:"Briser le miroir impossible",description:"Tu imposes une seule version du monde. La salle se stabilise, mais le reflet qui disparaît emporte une vérité avec lui.",effects:{gold:26,hp:-8,resonance:{Ombre:8},progress:{combat:10},flag:"trial-realite-shattered"}}
   ]
  },
  {
   id:"trial-creation",kind:"trial",floor:6,place:"Les Forges d'Ilmar",character:"Maître Orel, artisan de la Première Forme",school:"Création",glyph:"✿",
   title:"La formule partagée",
   passage:"Orel a achevé le premier pont vivant depuis la Fracture. Il te tend une plaque runique encore chaude. « Cette formule pourrait rebâtir Ilmar. Si tu la gardes, elle pourrait aussi bâtir une forteresse que personne ne pourra t'enlever. » La Création demande ce que l'on choisit de faire exister.",
   choices:[
    {id:"share",title:"Partager la formule",description:"Tu confies la plaque aux artisans. Ils pourront la modifier et l'enseigner. Le pont s'achève sous les mains de toute la cité.",effects:{gold:10,resonance:{Création:20},progress:{craft:15,lore:12},flag:"trial-creation"}},
    {id:"hoard",title:"Garder la formule",description:"Tu graves la formule dans une page privée du Codex. Tu gagnes des matériaux, mais le pont reste incomplet.",effects:{gold:30,resonance:{Réalité:8},progress:{craft:5},flag:"trial-creation-hoarded"}}
   ]
  },
  {
   id:"ena-lantern",kind:"side",minFloor:3,maxFloor:8,place:"Le chemin des lanternes",character:"Ena",school:"Âme",glyph:"✧",
   title:"Une lumière pour le retour",
   passage:"Ena a quitté Veyra et porte désormais une lanterne faite de souvenirs retrouvés. Elle en allume une seconde pour les voyageurs qui n'ont jamais retrouvé leur chemin. « Je ne peux pas réparer toutes les routes. Mais je peux empêcher quelqu'un de marcher seul dans le noir. »",
   choices:[
    {id:"help",title:"L'aider à allumer les lanternes",description:"Tu consacres une partie de ton énergie à la route. Ena promet de guider les voyageurs qui suivront tes traces.",effects:{hp:10,resonance:{"Âme":10},progress:{lore:12,exploration:10},flag:"ena-lanterns"}},
    {id:"pass",title:"Poursuivre sans t'arrêter",description:"Tu reprends la route avec les éclats qu'Ena te donne pour financer la suite de ton voyage.",effects:{gold:24,progress:{combat:10}}}
   ]
  },
  {
   id:"ilyan-watch",kind:"side",minFloor:3,maxFloor:8,place:"L'Observatoire sans toit",character:"Ilyan",school:"Temps",glyph:"◷",
   title:"Le temps de choisir",
   passage:"Ilyan a réparé sa montre, mais il n'y inscrit plus le passé. Il y note les promesses que les vivants peuvent encore tenir. Il t'en propose une : revenir aider les Horlogers quand la Fracture sera refermée.",
   choices:[
    {id:"promise",title:"Promettre de revenir",description:"Tu lies ton nom à une route future. Ilyan te confie quelques secondes préservées pour tes prochaines épreuves.",effects:{mana:18,resonance:{Temps:10},progress:{exploration:12,lore:8},flag:"ilyan-promise"}},
    {id:"decline",title:"Refuser toute promesse",description:"Tu refuses de faire du futur une nouvelle chaîne. Ilyan respecte ton choix et te donne des éclats pour la route.",effects:{gold:20,resonance:{Ombre:5}}}
   ]
  },
  {
   id:"nyx-archive",kind:"side",minFloor:3,maxFloor:8,place:"Les archives sous la route",character:"Nyx, archiviste des absences",school:"Ombre",glyph:"☾",
   title:"Le nom derrière le nom",
   passage:"Nyx a suivi les traces du Sans-Trace depuis le relais. Elle affirme que ton absence des registres n'est pas une erreur : quelqu'un a retiré ton nom avant même la Fracture. Elle ne connaît pas la raison, mais possède une page arrachée au Codex.",
   choices:[
    {id:"read",title:"Lire la page",description:"Tu acceptes de voir une partie de ce qui t'a été caché. Le Codex reconnaît l'écriture et ouvre une ligne supplémentaire dans ses chroniques.",effects:{resonance:{Ombre:10,Réalité:5},progress:{lore:20},flag:"nyx-page"}},
    {id:"burn",title:"Brûler la page",description:"Tu refuses de laisser les morts décider de ton identité. Nyx ne s'oppose pas à toi et te remet les éclats qu'elle avait cachés.",effects:{gold:28,progress:{combat:10}}}
   ]
  }
 ,
  {
   id:"axiomance-name",kind:"epilogue",floor:7,place:"Le Palais des Serments",character:"Nyx, archiviste des absences",school:"Ombre",glyph:"☾",
   title:"Le nom sous les cinq sceaux",
   passage:"Au cœur du Palais des Serments, la page arrachée à ton histoire flotte au-dessus d'un pupitre. Nyx t'y attend. Elle ne détourne plus les yeux. « C'est moi qui ai retiré ton nom des registres. Tu étais encore un enfant lorsque les cinq Ordres ont compris que tes cinq résonances pouvaient se répondre. Ils ne voyaient pas un enfant : ils voyaient un moyen de commander à toutes les signatures. Je t'ai rendu introuvable pour qu'aucun d'eux ne puisse te réclamer. » Elle pose la page devant toi. L'encre ne révèle pas encore de lettres ; elle attend que tu décides ce que tu veux retrouver.",
   choices:[
    {id:"remember",title:"Écouter le nom oublié",description:"Tu poses la main sur la page. Tu n'entends pas un titre ni une prophétie, mais une voix familière qui te rappelle que tu as existé avant la Fracture.",effects:{resonance:{Ombre:6,Temps:6,"Âme":6,"Réalité":6,"Création":6},progress:{lore:20,exploration:12},flag:"axiomance-name-heard"}},
    {id:"release",title:"Laisser le nom reposer",description:"Tu remercies Nyx, puis tu refermes doucement la page. Ton passé t'appartient, mais il n'a pas à gouverner la personne que tu es devenu.",effects:{mana:35,resonance:{"Âme":8,"Création":8},progress:{lore:20,exploration:12},flag:"axiomance-name-released"}}
   ]
  },
  {
   id:"axiomance-heart",kind:"epilogue",floor:8,place:"L’Antichambre du Drake",character:"Aveline, première archiviste du Codex",school:"Axiomance",glyph:"✥",
   title:"Le cœur sous la Fracture",
   passage:"Derrière la dernière porte, une silhouette attend devant une page blanche. Aveline, première archiviste du Codex, ne ressemble ni à un fantôme ni à une déesse : seulement à une femme qui a veillé trop longtemps. « Tu n'as pas été créé par la Fracture. Tu es né avant elle, avec une résonance que les cinq Ordres ne savaient pas nommer. Ils ont voulu faire de toi leur clef. J'ai confié le Codex à Nyx pour que ta mémoire soit cachée, pas détruite. Le Drake garde le dernier sceau parce qu'il sait ce que coûte une harmonie imposée. Il ne t'empêche pas d'avancer : il attend de voir ce que tu feras de ta liberté. » Aveline ouvre la page blanche. « Le Codex n'a jamais dû appartenir à un seul porteur. »",
   choices:[
    {id:"open",title:"Ouvrir le Codex à tous",description:"Tu déposes le grimoire au centre des routes. Chaque école pourra y inscrire ses connaissances sans en revendiquer la propriété. Le Codex devient une mémoire commune.",effects:{resonance:{Ombre:8,Temps:8,"Âme":8,"Réalité":8,"Création":8},progress:{lore:25,exploration:15},gold:20,flag:"axiomance-codex-shared"}},
    {id:"carry",title:"Emporter le Codex comme témoin",description:"Tu gardes le grimoire auprès de toi, non comme une arme ou un trône, mais comme la mémoire vivante des routes. Tu promets de ne jamais en fermer les pages aux autres.",effects:{resonance:{"Âme":10,"Création":10},progress:{lore:25,exploration:15},mana:30,flag:"axiomance-codex-carried"}}
   ]
  },
  {
   id:"dissonance-name",kind:"epilogue",floor:7,place:"Le Palais des Serments",character:"Nyx, archiviste des absences",school:"Dissonance",glyph:"⟁",
   title:"Le nom qui commande",
   passage:"Dans le Palais des Serments, Nyx ne te tend pas la page arrachée à ton enfance. Elle la garde contre elle. « J'ai effacé ton nom pour que les Ordres ne puissent pas te posséder. Mais toi, tu as choisi le trône. Tu crois que je vais te rendre ce qu'ils auraient utilisé comme une chaîne ? » Le Codex répond à sa place : les cinq sceaux inscrivent un nouveau nom au-dessus de l'ancien. Ce nom n'est pas celui de ta naissance. C'est le titre que le monde devra prononcer désormais.",
   choices:[
    {id:"inscribe",title:"Inscrire ton nom au-dessus des autres",description:"Tu acceptes le nom de Souverain des Sceaux. Nyx refuse de s'incliner, mais elle ne peut empêcher l'encre de s'inscrire.",effects:{resonance:{Ombre:8,Réalité:8},progress:{lore:20,exploration:12},gold:18,flag:"dissonance-name-inscribed"}},
    {id:"refuse",title:"Refuser jusqu'à ton propre titre",description:"Tu refuses que même ton identité devienne un ordre. Nyx conserve la page et te laisse repartir sans nom, mais pas sans vérité.",effects:{resonance:{"Âme":8,Temps:8},progress:{lore:20,exploration:12},mana:30,flag:"dissonance-name-refused"}}
   ]
  },
  {
   id:"dissonance-heart",kind:"epilogue",floor:8,place:"L’Antichambre du Drake",character:"Aveline, première archiviste du Codex",school:"Dissonance",glyph:"⟁",
   title:"Le monde à une seule voix",
   passage:"Aveline apparaît au seuil de l'Antichambre. « L'Axiomance n'était pas le seul secret de la page blanche. Lorsque les cinq Ordres ont découvert qu'une même personne pouvait entendre les cinq signatures, ils ont aussi imaginé l'autre issue : un monde stable parce qu'une seule volonté déciderait de tout. La Dissonance n'est pas née du chaos. Elle est née de la peur du désaccord. » Elle t'explique que le Drake ne garde pas seulement l'Unisson : il garde aussi le sceau qui empêche une volonté unique de devenir la loi de Néréa. Pourtant, il ne peut plus effacer ce que tu as choisi.",
   choices:[
    {id:"bind",title:"Sceller les cinq voix sous ton nom",description:"Tu refermes le Codex sur les cinq signatures. Elles demeurent puissantes, mais ne pourront plus s'accorder sans ton autorisation.",effects:{resonance:{Ombre:10,Temps:10,"Âme":10,"Réalité":10,"Création":10},progress:{lore:25,exploration:15},gold:24,flag:"dissonance-codex-bound"}},
    {id:"unseal",title:"Laisser une fissure dans le sceau",description:"Tu refuses de prétendre que ton règne est éternel. Tu laisses une brèche par laquelle les cinq voix pourront un jour te contredire.",effects:{resonance:{"Âme":10,"Création":10},progress:{lore:25,exploration:15},mana:34,flag:"dissonance-codex-unsealed"}}
   ]
  }
 ];
 function pickCampaignEvent(floor){
  const epilogueByFloor=data.dissonanceAwakened
   ?{7:"dissonance-name",8:"dissonance-heart"}
   :{7:"axiomance-name",8:"axiomance-heart"};
  const epilogueId=epilogueByFloor[floor];
  if((data.awakened||data.dissonanceAwakened)&&epilogueId&&!data.eventHistory.includes(epilogueId)){
   const epilogue=campaignEvents.find(event=>event.id===epilogueId);
   if(epilogue)return epilogue;
  }
  const trialByFloor={0:"trial-ombre",1:"trial-temps",2:"trial-ame",5:"trial-realite",6:"trial-creation"};
  const trialId=trialByFloor[floor];
  if(trialId&&!data.eventHistory.includes(trialId)){
   const trial=campaignEvents.find(event=>event.id===trialId);
   if(trial)return trial;
  }
  const side=campaignEvents.filter(event=>event.kind==="side"&&floor>=event.minFloor&&floor<=event.maxFloor&&!data.eventHistory.includes(event.id));
  if(side.length)return side[Math.floor(Math.random()*side.length)];
  return null;
 }
 function renderCampaignEvent(event){
  const panel=$("rewardPanel");
  if(!panel||!event)return;
  $("mapPanel").classList.add("hidden");
  $("combatPanel").classList.add("hidden");
  panel.classList.remove("hidden");
  const selectedId=data.eventChoices[event.id];
  const selected=event.choices.find(choice=>choice.id===selectedId);
  if(selected){
   const sacrificeAvailable=event.id==="dissonance-heart"&&data.dissonanceAwakened&&data.eventChoices["dissonance-name"]==="inscribe"&&selectedId==="bind";
   const sacrificeMarkup=sacrificeAvailable
    ?(hasDissonanceMastery()
      ?'<div class="campaign-consequence campaign-dissonance-price"><b>Le rêve de paix a été consumé.</b><p>Les cinq voix ne peuvent plus te blesser : la Dissonance est entièrement maîtrisée. Tu as obtenu cette stabilité en renonçant définitivement à l’espoir d’une paix fondée sur le choix et la coexistence.</p></div>'
      :'<div class="campaign-consequence campaign-dissonance-price"><b>Le dernier sceau réclame ton rêve de paix.</b><p>Tu as inscrit ton nom au-dessus des autres et scellé les cinq voix sous ton autorité. Tu peux consumer le dernier vestige de ton rêve de paix : les incantations de Dissonance ne provoqueront alors plus de contrecoup et ne prélèveront plus leur tribut personnel. En échange, tu renonces définitivement à toute possibilité de rechercher l’Unisson ou une paix libre entre les cinq signatures. Ce choix est irréversible.</p><button type="button" id="sacrificeDissonancePeace">Brûler le rêve de paix — maîtriser la Dissonance</button></div>')
    :"";
   panel.innerHTML='<div class="campaign-event-panel" data-story-event="'+escapeHtml(event.id)+'"><span class="campaign-kicker">'+escapeHtml(event.place)+'</span><div class="campaign-event-glyph">'+escapeHtml(event.glyph||"✦")+'</div><h2>'+escapeHtml(event.title)+'</h2><p class="campaign-event-character">'+escapeHtml(event.character)+'</p><div class="campaign-consequence"><b>'+escapeHtml(selected.title)+'</b><p>'+escapeHtml(selected.description)+'</p></div>'+sacrificeMarkup+'<p class="muted">Le Codex a inscrit cette rencontre dans ses pages. La route peut reprendre.</p><button type="button" id="continueCampaignEvent">Poursuivre l’expédition</button></div>';
   if(sacrificeAvailable&&!hasDissonanceMastery())$("sacrificeDissonancePeace").onclick=sacrificeDissonancePeace;
   $("continueCampaignEvent").onclick=()=>{
    if(!state.run?.active||state.run.pending!=="event")return;
    data.activeEvent=null;panel.classList.add("hidden");autoSave();advanceFloor();
   };
   return;
  }
  panel.innerHTML='<div class="campaign-event-panel" data-story-event="'+escapeHtml(event.id)+'"><span class="campaign-kicker">'+escapeHtml(event.place)+'</span><div class="campaign-event-glyph">'+escapeHtml(event.glyph||"✦")+'</div><h2>'+escapeHtml(event.title)+'</h2><p class="campaign-event-character">'+escapeHtml(event.character)+'</p><p class="campaign-event-passage">'+escapeHtml(event.passage)+'</p><h3>Que décides-tu ?</h3><div class="campaign-event-choices">'+event.choices.map(choice=>'<article class="detail"><h3>'+escapeHtml(choice.title)+'</h3><p>'+escapeHtml(choice.description)+'</p><button type="button" data-campaign-event-choice="'+escapeHtml(choice.id)+'">Choisir</button></article>').join("")+'</div><small class="muted">Cette décision est conservée dans la chronique et peut influencer les prochaines rencontres.</small></div>';
  panel.querySelectorAll("[data-campaign-event-choice]").forEach(button=>button.onclick=()=>chooseCampaignEvent(event.id,button.dataset.campaignEventChoice));
 }
 function chooseCampaignEvent(eventId,choiceId){
  if(!state.run?.active||state.run.pending!=="event"||data.activeEvent!==eventId)return;
  const event=campaignEvents.find(item=>item.id===eventId);
  const choice=event?.choices.find(item=>item.id===choiceId);
  if(!event||!choice||data.eventChoices[eventId])return;
  const effects=choice.effects||{};
  if(Number.isFinite(effects.maxHp)){state.maxHp=Math.max(1,Math.min(100000,state.maxHp+effects.maxHp));state.hp=Math.min(state.maxHp,state.hp)}
  if(Number.isFinite(effects.hp))state.hp=Math.max(1,Math.min(state.maxHp,state.hp+effects.hp));
  if(Number.isFinite(effects.mana))state.mana=Math.max(0,Math.min(state.maxMana,state.mana+effects.mana));
  if(Number.isFinite(effects.gold))state.gold=Math.max(0,Math.min(100000000,state.gold+effects.gold));
  if(effects.resonance)Object.entries(effects.resonance).forEach(([school,amount])=>addResonance(school,amount));
  if(effects.progress)Object.entries(effects.progress).forEach(([kind,amount])=>addProgress(kind,amount));
  if(typeof effects.flag==="string"&&!data.storyFlags.includes(effects.flag))data.storyFlags.push(effects.flag);
  data.eventChoices[eventId]=choiceId;
  if(!data.eventHistory.includes(eventId))data.eventHistory.push(eventId);
  data.eventHistory=data.eventHistory.slice(-60);
  log("Rencontre — "+event.character+" : "+choice.title+". Le Codex conserve cette décision.");
  renderCampaignEvent(event);renderCampaign();autoSave();playAudioCue("ui");
 }
 function sacrificeDissonancePeace(){
   if(!state.run?.active||state.run.pending!=="event"||data.activeEvent!=="dissonance-heart"||!data.dissonanceAwakened||data.eventChoices["dissonance-name"]!=="inscribe"||data.eventChoices["dissonance-heart"]!=="bind"||hasDissonanceMastery())return;
   if(!data.storyFlags.includes("dissonance-peace-sacrificed"))data.storyFlags.push("dissonance-peace-sacrificed");
   log("SACRIFICE IRRÉVERSIBLE — Le Sans-Trace consume son dernier rêve de paix. La Dissonance ne peut désormais plus le blesser.");
   renderCampaignEvent(campaignEvents.find(event=>event.id==="dissonance-heart"));
   renderCampaign();autoSave();
   window.CodexVFX?.spell("Dissonance","#rewardPanel");playAudioCue("boss");
   popup("Le rêve de paix est consumé","Tu as renoncé à la coexistence libre. En retour, les sorts de Dissonance ne peuvent plus provoquer de contrecoup ni prélever leur tribut personnel. Le coût en mana, les recharges et les pénalités de tes pactes restent actifs.");
  }
  function restoreCampaignEvent(){
  if(state.run?.active&&state.run.pending==="event"&&data.activeEvent){
   const event=campaignEvents.find(item=>item.id===data.activeEvent);
   if(event){
    // Une rencontre interrompue doit rouvrir l'expédition, pas rester derrière la vue Campagne.
    showView("combat");
    renderCampaignEvent(event);
   }else{data.activeEvent=null;state.run.pending=null;autoSave()}
  }
 }
 const originalChooseNode=chooseNode;
 chooseNode=function(type){
  if(type!=="event"){originalChooseNode(type);return}
  const run=state.run;
  if(!run||!run.active||run.pending){originalChooseNode(type);return}
  const awakenedEpilogueFloor=(data.awakened||data.dissonanceAwakened)&&run.floor===7;
  const allowed=run.floor===9?["boss"]:run.floor===4?["combat","elite","boss"]:run.floor%4===3?(awakenedEpilogueFloor?["rest","treasure","event"]:["rest","treasure"]):["combat","elite","event"];
  if(!allowed.includes("event"))return;
  const event=pickCampaignEvent(run.floor);
  if(!event){originalChooseNode(type);return}
  soundUi();
  run.pending="event";run.rewardClaimed=false;run.relicRewardClaimed=false;run.route.push("event");
  data.activeEvent=event.id;
  renderCampaignEvent(event);autoSave();
 };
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
  const trials=[["trial-ombre","☾","Ombre"],["trial-temps","◷","Temps"],["trial-ame","✧","Âme"],["trial-realite","◇","Réalité"],["trial-creation","✿","Création"]];
  const trialHtml=trials.map(([flag,glyph,school])=>'<div class="campaign-trial-state '+(data.storyFlags.includes(flag)?"complete":"incomplete")+'"><span>'+(data.storyFlags.includes(flag)?"✓":"○")+' '+glyph+' '+school+'</span><small>'+(data.storyFlags.includes(flag)?"Serment conservé":"Épreuve non accomplie")+'</small></div>').join("");
  return '<div class="campaign-progress-grid"><section class="detail"><h3>Expériences accumulées</h3>'+xpHtml+'</section><section class="detail"><h3>Résonance des cinq signatures</h3>'+resonanceHtml+'</section><section class="detail campaign-trials"><h3>Les cinq serments</h3><p class="muted">Ces épreuves anciennes sont nécessaires à l’éveil de l’Axiomance.</p>'+trialHtml+'</section></div>';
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
  const trials=[["trial-ombre","Épreuve de l’Ombre"],["trial-temps","Épreuve du Temps"],["trial-ame","Épreuve de l’Âme"],["trial-realite","Épreuve de la Réalité"],["trial-creation","Épreuve de la Création"]];
  trials.forEach(([flag,label])=>checks.push([label,data.storyFlags.includes(flag),data.storyFlags.includes(flag)?"Épreuve accomplie":"Rencontre à découvrir"]));
  return checks;
 }
 function dissonanceChecks(){
  const checks=[
   ["Atteindre le niveau 6",state.level>=6,"Niveau "+state.level+" / 6"],
   ["Remporter dix combats",state.wins>=10,state.wins+" / 10 victoires"],
   ["Accumuler 500 XP de combat",(data.progress.combat||0)>=500,(data.progress.combat||0)+" / 500"],
   ["Explorer les routes brisées",(data.progress.exploration||0)>=100,(data.progress.exploration||0)+" / 100"],
   ["Comprendre les chroniques",(data.progress.lore||0)>=90,(data.progress.lore||0)+" / 90"],
   ["Créer deux sorts",(data.progress.craft||0)>=30,(data.progress.craft||0)+" / 30"],
   ["Conclure deux pactes",(data.progress.pact||0)>=30,(data.progress.pact||0)+" / 30"],
   ["Effacer les souvenirs douloureux",data.choices.memory==="erase","Choix : "+(data.choices.memory||"non effectué")],
   ["Réécrire le temps",data.choices.time==="rewrite","Choix : "+(data.choices.time||"non effectué")],
   ["Garder le savoir pour soi",data.choices.sharing==="hoard","Choix : "+(data.choices.sharing||"non effectué")],
   ["Prendre le trône",data.choices.balance==="claim","Choix : "+(data.choices.balance||"non effectué")]
  ];
  SCHOOLS.forEach(school=>checks.push(["Résonance "+school,(data.resonance[school]||0)>=60,(data.resonance[school]||0)+" / 60"]));
  const trials=[
   ["trial-ombre-fractured","Épreuve de l’Ombre — cloche brisée"],
   ["trial-temps-bound","Épreuve du Temps — seconde retenue"],
   ["trial-ame-absorbed","Épreuve de l’Âme — douleur absorbée"],
   ["trial-realite-shattered","Épreuve de la Réalité — miroir brisé"],
   ["trial-creation-hoarded","Épreuve de la Création — formule gardée"]
  ];
  trials.forEach(([flag,label])=>checks.push([label,data.storyFlags.includes(flag),data.storyFlags.includes(flag)?"Épreuve accomplie":"Rencontre à découvrir"]));
  return checks;
 }
 function canAwaken(){return !data.dissonanceAwakened&&data.primary&&data.secondary&&fusionChecks().every(check=>check[1])}
 function canAwakenDissonance(){return !data.awakened&&!data.dissonanceAwakened&&data.primary&&data.secondary&&dissonanceChecks().every(check=>check[1])}
 function renderFinal(){
  if(state.level<6||state.wins<10)return '<div class="campaign-chapter locked"><span class="campaign-kicker">Chapitre V · Le Trône du Dernier Sceau</span><h2>Le gardien de la Première Aube</h2><p>Au sommet de la Flèche, le Drake du Dernier Sceau veille sur la page qui fut arrachée au Codex. Il ne protège pas un trésor : il empêche les cinq signatures de se confondre à nouveau.</p>'+gateText(6,10)+'</div>';
  let html='<div class="campaign-chapter"><span class="campaign-kicker">Chapitre V · Le Trône du Dernier Sceau</span><h2>Le choix du Sans-Trace</h2><p>Au terme de tes routes, le Codex te montre l’origine de la Fracture : les cinq Ordres n’ont pas échoué parce que leurs signatures étaient incompatibles. Ils ont échoué parce que chacun voulait être la voix qui commanderait aux autres. La dernière page t’offre le même pouvoir et le même piège.</p>';
  if(!data.choices.balance){
   html+='<div class="campaign-choice-grid"><article class="detail"><h3>Refuser le trône</h3><p>Tu renonces à commander aux cinq signatures. Tu choisis de les faire tenir ensemble sans les réduire à une seule volonté.</p><button type="button" data-choice-key="balance" data-choice="renounce">Préserver l’équilibre</button></article><article class="detail"><h3>Prendre le trône</h3><p>Tu imposes ton ordre au monde. La Fracture se referme, mais les cinq voix se taisent devant la tienne.</p><button type="button" data-choice-key="balance" data-choice="claim">Prendre le contrôle</button></article></div>';
  }else if(data.choices.balance==="claim"){
   html+='<div class="campaign-consequence"><b>Fin de route : le Trône silencieux.</b><p>Tu as choisi le contrôle. Le monde t’obéit, mais l’Unisson ne peut naître d’une voix qui étouffe les autres. L’Axiomance reste hors de portée dans cette partie. Pourtant, une page sombre s’est ouverte derrière le sceau : la Dissonance pourrait répondre à tes choix, si tu assumes jusqu’au bout le prix de l’autorité.</p></div>';
   const checks=dissonanceChecks();
   html+='<h3>Conditions de la Dissonance</h3><div class="campaign-checklist">'+checks.map(check=>'<div class="'+(check[1]?"complete":"incomplete")+'"><span>'+(check[1]?"✓":"○")+' '+check[0]+'</span><small>'+check[2]+'</small></div>').join("")+'</div>';
   if(canAwakenDissonance())html+='<button type="button" class="campaign-awaken campaign-dissonance-awaken" data-awaken-dissonance="true">⟁ Révéler la Dissonance — Signature de la Rupture</button>';
   else html+='<p class="muted">Le sceau inversé demeure fermé. Il exige les cinq épreuves accomplies par la voie de la domination, ainsi que les mêmes efforts de combat, d’exploration et de maîtrise.</p>';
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
 function renderDissonanceAwakened(){
  return '<div class="campaign-awakening campaign-dissonance-awakening"><span class="campaign-kicker">Épilogue interdit · La page retournée</span><div class="campaign-dissonance-glyph">⟁</div><h2>DISSONANCE — La Signature de la Rupture</h2><p>Les cinq sceaux se dressent devant toi, puis se courbent. L’Ombre efface les noms qui pourraient te contester. Le Temps retient les instants qui servent ton règne et abandonne les autres. L’Âme devient une réserve de douleurs que tu peux prélever. La Réalité ne tolère plus deux vérités contraires. La Création bâtit ce que tu ordonnes, jamais ce qu’elle imagine.</p><p>La Dissonance n’est pas une sixième école et elle n’est pas le simple contraire élémentaire de l’Axiomance. Elle est une signature unique née lorsque les cinq voix sont contraintes à répondre à une seule volonté. Elle ne supprime pas leur puissance : elle supprime leur liberté de se répondre. Sa stabilité ressemble à la paix, jusqu’au jour où plus personne n’ose parler.</p><p>Le Sans-Trace devient le Souverain des Sceaux. Le monde n’est pas guéri : il est tenu. Le Drake du Dernier Sceau ne reconnaît pas ton règne, mais il ne peut nier que tu as ouvert la page que les Ordres avaient cachée. Tu es le premier porteur de la Rupture.</p><h3>Incantations interdites éveillées</h3><p>Trois sorts uniques rejoignent le Codex. Ils restent accessibles aux côtés des deux signatures choisies, mais ne peuvent coexister avec l’Axiomance dans une même campagne.</p><div class="campaign-unique-list">'+dissonanceSpells.map(spell=>'<article class="detail"><span class="badge red">Dissonance · '+spell.rank+'</span><h3>'+spell.name+'</h3><p>'+spell.description+'</p><small>'+spell.cost+' mana · '+spell.cooldown+' tours · risque '+spell.risk+' % · tribut '+(Number.isFinite(spell.selfCost)?spell.selfCost:(spell.effect==="chaos"?8:0))+' PV</small></article>').join("")+'</div></div>';
 }
 function renderCampaign(){
  data=state.campaign||(state.campaign=NEW_CAMPAIGN());
  activateAxiomanceSpells();
  activateDissonanceSpells();
  const host=$("campaignContent");
  if(!host)return;
  if(!data.primary){host.innerHTML=renderOpening();bindCampaignButtons();$("campaignProgress").innerHTML="";syncSchoolControls();document.querySelectorAll(".nav button").forEach(button=>button.classList.toggle("active",button.dataset.view==="campaign"));document.querySelectorAll(".view").forEach(view=>view.classList.toggle("active",view.id==="campaign"));return}
  const awakenedLabel=data.awakened?"AXIOMANCE ÉVEILLÉE":data.dissonanceAwakened?"DISSONANCE ÉVEILLÉE":"LE CODEX SE SOUVIENT";
  let heading='<div class="campaign-status"><div><span class="campaign-kicker">Campagne persistante · Néréa</span><h2>'+escapeHtml(state.name)+'</h2><p>Signature première : <b>'+data.primary+'</b> · Seconde : <b>'+(data.secondary||"à éveiller")+'</b> · Chapitre '+Math.min(5,Math.max(1,data.stage))+' / 5</p></div><span class="badge '+((data.awakened||data.dissonanceAwakened)?"gold":"")+'">'+awakenedLabel+'</span></div>';
  let story="";
  if(data.stage===1)story=renderSecondary();
  else if(data.stage>=2&&data.stage<=4)story=renderChapter();
  else if(data.stage===5)story=renderFinal();
  else if(data.dissonanceAwakened)story=renderDissonanceAwakened();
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
  document.querySelectorAll("[data-awaken-dissonance]").forEach(button=>button.onclick=awakenDissonance);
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
  if(data.awakened||data.dissonanceAwakened||!canAwaken())return;
  data.awakened=true;data.stage=6;activateAxiomanceSpells();
  log("ÉVEIL SECRET — L’Axiomance, Signature de l’Unisson, est née de la résonance des cinq écoles.");
  renderAll();window.CodexVFX?.spell("Axiomance","#campaignContent");playAudioCue("level");
  popup("L’Axiomance est éveillée","Les cinq signatures se sont accordées sans se soumettre. Trois incantations uniques sont désormais inscrites dans ton Codex.");
  autoSave();
 }
 function awakenDissonance(){
  if(data.awakened||data.dissonanceAwakened||!canAwakenDissonance())return;
  data.dissonanceAwakened=true;data.stage=6;activateDissonanceSpells();
  log("ÉVEIL INTERDIT — La Dissonance, Signature de la Rupture, a soumis les cinq voix à une seule volonté.");
  renderAll();window.CodexVFX?.spell("Dissonance","#campaignContent");playAudioCue("boss");
  popup("La Dissonance est éveillée","Les cinq signatures ont cessé de se répondre librement. Trois incantations uniques sont désormais inscrites dans ton Codex.");
  autoSave();
 }
 function syncSchoolControls(){
  const select=$("customSchool");
  if(!select)return;
  Array.from(select.options).forEach(option=>{option.disabled=!allowedSchool(option.value)});
  if(!allowedSchool(select.value))select.value=data.primary||"";
 }
 activateAxiomanceSpells();
 activateDissonanceSpells();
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
