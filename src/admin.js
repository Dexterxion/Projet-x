/* Console propriétaire — authentification GitHub sans stockage du jeton. */
(()=>{
 "use strict";
 const OWNER_LOGIN="Dexterxion";
 const $=id=>document.getElementById(id);
 const trigger=$("adminAccessBtn"),navButton=$("adminNavBtn"),loginPanel=$("adminLoginPanel");
 const adminPanel=$("adminPanel"),tokenInput=$("adminToken"),loginButton=$("adminLoginBtn");
 const loginStatus=$("adminLoginStatus"),actionStatus=$("adminActionStatus");
 if(!trigger||!navButton||!loginPanel||!adminPanel||!tokenInput||!loginButton)return;
 let authenticated=false;

 function setStatus(node,message,type=""){
  if(!node)return;
  node.textContent=message;
  node.classList.remove("success","error","muted");
  if(type)node.classList.add(type);
 }
 function showAdminView(){
  document.querySelectorAll(".nav button").forEach(button=>button.classList.remove("active"));
  document.querySelectorAll(".view").forEach(view=>view.classList.toggle("active",view.id==="admin"));
  $("gameMain")?.focus({preventScroll:true});
 }
 function leaveAdminView(){
  document.querySelector('[data-view="campaign"]')?.click();
 }
 function currentAdmin(){
  return authenticated===true;
 }
 function persistAdminChange(message){
  if(!currentAdmin())return;
  renderAll();
  autoSave();
  setStatus(actionStatus,message,"success");
 }
 function readAmount(id,maximum){
  const value=Number($(id)?.value);
  if(!Number.isSafeInteger(value)||value<1||value>maximum){
   setStatus(actionStatus,"Valeur invalide. Saisis un nombre entier compris entre 1 et "+maximum+".","error");
   return null;
  }
  return value;
 }

 trigger.addEventListener("click",showAdminView);
 $("adminCreateTokenLink")?.addEventListener("click",()=>window.open("https://github.com/settings/personal-access-tokens/new","_blank","noopener,noreferrer"));
 loginButton.addEventListener("click",async()=>{
  if(authenticated)return;
  const candidate=tokenInput.value.trim();
  if(candidate.length<20){
   setStatus(loginStatus,"Saisis un jeton personnel GitHub à granularité fine valide.","error");
   tokenInput.focus();
   return;
  }
  loginButton.disabled=true;
  setStatus(loginStatus,"Vérification de l'identité auprès de GitHub…");
  try{
   const response=await fetch("https://api.github.com/user",{
    method:"GET",
    mode:"cors",
    credentials:"omit",
    cache:"no-store",
    referrerPolicy:"no-referrer",
    headers:{
     "Accept":"application/vnd.github+json",
     "Authorization":"Bearer "+candidate,
     "X-GitHub-Api-Version":"2026-03-10"
    }
   });
   if(!response.ok){
    if(response.status===401)throw new Error("Jeton refusé par GitHub. Vérifie sa validité.");
    if(response.status===403)throw new Error("GitHub limite temporairement les vérifications. Réessaie plus tard.");
    throw new Error("GitHub n'a pas pu vérifier le compte (HTTP "+response.status+").");
   }
   const profile=await response.json();
   if(profile?.login!==OWNER_LOGIN){
    tokenInput.value="";
    throw new Error("Accès refusé. Ce compte GitHub n'est pas le propriétaire autorisé.");
   }
   authenticated=true;
   tokenInput.value="";
   loginPanel.hidden=true;
   adminPanel.hidden=false;
   navButton.hidden=false;
   trigger.textContent="🛡️ Ouvrir l'administration";
   setStatus(loginStatus,"Identité propriétaire vérifiée.","success");
   setStatus(actionStatus,"Bienvenue, "+OWNER_LOGIN+". Les commandes agissent uniquement sur cette sauvegarde locale.","success");
   showAdminView();
  }catch(error){
   tokenInput.value="";
   setStatus(loginStatus,error?.message||"La vérification a échoué. Aucun accès n'a été accordé.","error");
  }finally{
   // Le jeton n'est conservé ni en mémoire applicative, ni dans le stockage du navigateur.
   loginButton.disabled=false;
  }
 });

 $("adminLogoutBtn")?.addEventListener("click",()=>{
  if(!currentAdmin())return;
  authenticated=false;
  loginPanel.hidden=false;
  adminPanel.hidden=true;
  navButton.hidden=true;
  trigger.textContent="🔐 Accès propriétaire";
  setStatus(loginStatus,"Session fermée. Une nouvelle vérification GitHub sera nécessaire.");
  setStatus(actionStatus,"");
  leaveAdminView();
 });

 $("adminGrantXp")?.addEventListener("click",()=>{
  if(!currentAdmin())return;
  const amount=readAmount("adminXpAmount",100000);if(amount===null)return;
  gainXp(amount);
  autoSave();
  setStatus(actionStatus,amount+" XP accordés.","success");
 });
 $("adminGrantGold")?.addEventListener("click",()=>{
  if(!currentAdmin())return;
  const amount=readAmount("adminGoldAmount",100000);if(amount===null)return;
  state.gold=Math.min(100000000,(Number(state.gold)||0)+amount);
  persistAdminChange(amount+" éclats accordés.");
 });
 $("adminGrantWins")?.addEventListener("click",()=>{
  if(!currentAdmin())return;
  const amount=readAmount("adminWinsAmount",1000);if(amount===null)return;
  state.wins=Math.min(100000,(Number(state.wins)||0)+amount);
  persistAdminChange(amount+" victoire(s) ajoutée(s).");
 });
 $("adminRestoreResources")?.addEventListener("click",()=>{
  if(!currentAdmin())return;
  state.hp=state.maxHp;state.mana=state.maxMana;state.potions=Math.max(state.potions||0,5);
  persistAdminChange("PV, mana et potions restaurés.");
 });
 $("adminUnlockActive")?.addEventListener("click",()=>{
  if(!currentAdmin())return;
  const schools=[state.campaign?.primary,state.campaign?.secondary].filter(Boolean);
  if(state.campaign?.awakened)schools.push("Axiomance");
  if(state.campaign?.dissonanceAwakened)schools.push("Dissonance");
  const spells=allSpells().filter(spell=>schools.includes(spell.school));
  state.known=[...new Set([...(state.known||[]),...spells.map(spell=>spell.id)])];
  persistAdminChange(spells.length+" sort(s) des signatures choisies débloqué(s).");
 });
 function awakenSecret(kind){
  if(!currentAdmin())return;
  if(!state.campaign)state.campaign={};
  state.campaign.primary=state.campaign.primary||"Ombre";
  state.campaign.secondary=state.campaign.secondary||"Temps";
  state.campaign.stage=6;
  state.campaign.awakened=kind==="axiomance";
  state.campaign.dissonanceAwakened=kind==="dissonance";
  if(kind==="axiomance"){
   state.campaign.choices={...(state.campaign.choices||{}),balance:"renounce"};
   persistAdminChange("Axiomance éveillée en mode administrateur.");
  }else{
   state.campaign.choices={...(state.campaign.choices||{}),balance:"claim"};
   persistAdminChange("Dissonance éveillée en mode administrateur.");
  }
 }
 $("adminAwakenAxiomance")?.addEventListener("click",()=>awakenSecret("axiomance"));
 $("adminAwakenDissonance")?.addEventListener("click",()=>awakenSecret("dissonance"));

 // Fail closed: aucun bouton de console n'apparaît avant la vérification GitHub.
 navButton.hidden=true;
 adminPanel.hidden=true;
 loginPanel.hidden=false;
 window.CodexAdmin={
  isAuthenticated:currentAdmin,
  logout:()=> $("adminLogoutBtn")?.click()
 };
})();
