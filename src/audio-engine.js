/* Codex Audio — synthèse procédurale originale, sans échantillons tiers.
 * Les sons sont générés à l'exécution avec Web Audio API.
 * Code distribué avec le projet sous Apache-2.0.
 */
(()=> {
 "use strict";
 let context=null,master=null,sfxGain=null,musicGain=null,musicNodes=[],musicTimer=null;
 let sfxEnabled=false,musicEnabled=false,step=0;
 const progression=[110,130.81,146.83,164.81,196,174.61,146.83,130.81];
 const cues={
  ui:[[660,.055,"sine",.035],[880,.075,"sine",.025,35]],
  cast:[[220,.16,"sawtooth",.045],[440,.22,"triangle",.04,35],[880,.28,"sine",.025,75]],
  hit:[[105,.12,"triangle",.07],[72,.16,"sawtooth",.035,22]],
  victory:[[392,.22,"triangle",.045],[494,.25,"sine",.04,90],[587,.32,"sine",.04,180],[784,.48,"triangle",.035,270]],
  defeat:[[220,.3,"triangle",.04],[196,.35,"sine",.035,120],[146.83,.55,"sine",.035,260]],
  level:[[523.25,.2,"sine",.04],[659.25,.24,"triangle",.04,100],[783.99,.34,"sine",.04,205],[1046.5,.5,"triangle",.03,320]],
  reward:[[587.33,.16,"sine",.035],[739.99,.24,"triangle",.04,90],[880,.34,"sine",.03,180]],
  boss:[[82.41,.34,"sawtooth",.055],[110,.42,"triangle",.045,110],[164.81,.5,"sawtooth",.035,230]],
  pact:[[164.81,.24,"sawtooth",.035],[207.65,.32,"triangle",.04,95],[311.13,.48,"sine",.035,205]],
  potion:[[440,.13,"sine",.03],[554.37,.19,"triangle",.035,80],[659.25,.28,"sine",.03,160]]
 };
 function ensureContext(){
  if(context)return context;
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio)return null;
  context=new Audio();
  master=context.createGain();master.gain.value=.8;master.connect(context.destination);
  sfxGain=context.createGain();sfxGain.gain.value=.8;sfxGain.connect(master);
  musicGain=context.createGain();musicGain.gain.value=.0;musicGain.connect(master);
  return context;
 }
 function unlock(){
  const ctx=ensureContext();
  if(ctx&&ctx.state==="suspended")ctx.resume().catch(()=>{});
  return !!ctx;
 }
 function tone(frequency=330,duration=.16,wave="sine",volume=.04,delay=0,target=sfxGain){
  const ctx=ensureContext();if(!ctx||!target)return;
  const start=ctx.currentTime+Math.max(0,delay)/1000;
  const osc=ctx.createOscillator(),gain=ctx.createGain();
  osc.type=wave;osc.frequency.setValueAtTime(Math.max(25,frequency),start);
  gain.gain.setValueAtTime(Math.max(.0001,volume),start);
  gain.gain.exponentialRampToValueAtTime(.0001,start+Math.max(.035,duration));
  osc.connect(gain);gain.connect(target);osc.start(start);osc.stop(start+duration+.02);
 }
 function play(name){
  if(!sfxEnabled)return;
  unlock();
  (cues[name]||cues.ui).forEach(([f,d,w,v,t=0])=>tone(f,d,w,v,t));
 }
 function startMusic(){
  const ctx=ensureContext();if(!ctx||musicTimer)return;
  if(ctx.state==="suspended")ctx.resume().catch(()=>{});
  musicGain.gain.setTargetAtTime(.22,ctx.currentTime,.8);
  const drone=ctx.createOscillator(),droneGain=ctx.createGain();
  drone.type="sine";drone.frequency.value=55;droneGain.gain.value=.13;
  drone.connect(droneGain);droneGain.connect(musicGain);drone.start();
  const fifth=ctx.createOscillator(),fifthGain=ctx.createGain();
  fifth.type="triangle";fifth.frequency.value=82.41;fifthGain.gain.value=.035;
  fifth.connect(fifthGain);fifthGain.connect(musicGain);fifth.start();
  musicNodes=[drone,fifth];
  const playStep=()=>{
   if(!musicEnabled||document.hidden)return;
   const note=progression[step++%progression.length];
   tone(note,.9,"sine",.026,0,musicGain);
   if(step%4===0)tone(note*2,.55,"triangle",.012,0,musicGain);
  };
  playStep();musicTimer=window.setInterval(playStep,1450);
 }
 function stopMusic(){
  if(musicTimer!==null){clearInterval(musicTimer);musicTimer=null}
  const ctx=context;
  if(ctx&&musicGain)musicGain.gain.setTargetAtTime(.0001,ctx.currentTime,.25);
  musicNodes.forEach(node=>{try{node.stop()}catch(error){}});
  musicNodes=[];
 }
 function setSfxEnabled(enabled){sfxEnabled=!!enabled;if(sfxEnabled)unlock()}
 function setMusicEnabled(enabled){
  musicEnabled=!!enabled;
  if(musicEnabled){unlock();startMusic()}else stopMusic();
 }
 document.addEventListener("visibilitychange",()=>{
  if(document.hidden)stopMusic();
  else if(musicEnabled)startMusic();
 });
 window.CodexAudio={play,tone:(f,d)=>{if(sfxEnabled)tone(f,d,"triangle",.04)},setSfxEnabled,setMusicEnabled};
})();