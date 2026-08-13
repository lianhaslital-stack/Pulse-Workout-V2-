const $=id=>document.getElementById(id);
const LIB=[["Liegestütze","Oberkörper"],["Kniebeugen","Beine"],["Ausfallschritte","Beine"],["Plank","Core"],["Mountain Climbers","Ganzkörper"],["Burpees","Ganzkörper"],["Jumping Jacks","Ganzkörper"],["Crunches","Core"],["Russian Twists","Core"],["Glute Bridge","Beine"],["Dips","Oberkörper"],["High Knees","Cardio"],["Wall Sit","Beine"],["Bicycle Crunches","Core"],["Superman","Rücken"]];
let workouts=JSON.parse(localStorage.getItem("pulse2")||"null")||[
{id:crypto.randomUUID(),name:"Full Body",spotify:"",items:[{name:"Kniebeugen",mode:"reps",value:15,rest:15},{name:"Liegestütze",mode:"reps",value:10,rest:15},{name:"Plank",mode:"time",value:30,rest:15}]},
{id:crypto.randomUUID(),name:"Schnelles Workout",spotify:"",items:[{name:"Jumping Jacks",mode:"time",value:30,rest:10},{name:"Mountain Climbers",mode:"time",value:30,rest:10},{name:"Burpees",mode:"reps",value:8,rest:20}]}
];
let edit=null,player={w:null,i:0,phase:"exercise",remaining:0,total:0,paused:false,t:null};
let music={files:[],index:0,audio:new Audio(),ducked:false};
music.audio.preload="auto"; music.audio.volume=0.9;
music.audio.addEventListener("ended",()=>{if(music.files.length){music.index=(music.index+1)%music.files.length;playMusic()}});

function save(){localStorage.setItem("pulse2",JSON.stringify(workouts))}
function fmt(s){s=Math.max(0,Math.round(s));return `${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`}
function total(w){return w.items.reduce((a,x,i)=>a+(x.mode==="time"?+x.value:0)+(i<w.items.length-1?+x.rest:0),0)}
function esc(x){return String(x).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]))}
function show(id){document.querySelectorAll(".view").forEach(x=>x.classList.remove("active"));$(id).classList.add("active");scrollTo(0,0)}
function toast(t){$("toast").textContent=t;$("toast").classList.add("show");setTimeout(()=>$("toast").classList.remove("show"),1800)}

function home(){
 $("count").textContent=workouts.length;
 $("workouts").innerHTML=workouts.map(w=>`<article class="workout"><div><p class="eyebrow">${w.items.length} ÜBUNGEN</p><h3>${esc(w.name)}</h3><span class="muted">${fmt(total(w))}${music.files.length?" · 🎵 Musik bereit":""}</span></div><div class="actions"><button class="primary" onclick="start('${w.id}')">▶ Start</button><button class="secondary" onclick="editW('${w.id}')">Bearbeiten</button><button class="danger" onclick="delW('${w.id}')">🗑</button></div></article>`).join("");
 $("chips").innerHTML=LIB.slice(0,8).map(x=>`<span class="chip">${x[0]}</span>`).join("")
}
function newW(){edit={id:crypto.randomUUID(),name:"Mein Workout",spotify:"",items:[]};renderBuilder();show("builder")}
function editW(id){edit=structuredClone(workouts.find(w=>w.id===id));renderBuilder();show("builder")}
function renderBuilder(){
 $("builderTitle").textContent=edit.name==="Mein Workout"?"Neues Workout":"Workout bearbeiten";$("name").value=edit.name;$("spotify").value=edit.spotify||"";
 $("items").innerHTML=edit.items.map((x,i)=>`<div class="item"><div class="drag">☷</div><div><input class="input" value="${esc(x.name)}" onchange="setI(${i},'name',this.value)"><div class="controls"><div><label class="label">Modus</label><select class="mini" onchange="setI(${i},'mode',this.value);renderBuilder()"><option value="reps" ${x.mode==="reps"?"selected":""}>Wiederholungen</option><option value="time" ${x.mode==="time"?"selected":""}>Zeit</option></select></div><div><label class="label">${x.mode==="reps"?"Anzahl":"Sekunden"}</label><input class="mini" type="number" min="1" value="${x.value}" onchange="setI(${i},'value',this.value)"></div><div><label class="label">Pause (Sek.)</label><input class="mini" type="number" min="0" value="${x.rest}" onchange="setI(${i},'rest',this.value)"></div></div><div class="actions2"><button onclick="move(${i},-1)">↑</button><button onclick="move(${i},1)">↓</button><button onclick="removeI(${i})">Löschen</button></div></div></div>`).join("");
 $("empty").style.display=edit.items.length?"none":"block";summary()
}
function setI(i,k,v){edit.items[i][k]=k==="name"?v:+v;summary()}
function addI(name="Neue Übung"){edit.items.push({name,mode:"reps",value:10,rest:15});renderBuilder()}
function removeI(i){edit.items.splice(i,1);renderBuilder()}
function move(i,d){let n=i+d;if(n<0||n>=edit.items.length)return;[edit.items[i],edit.items[n]]=[edit.items[n],edit.items[i]];renderBuilder()}
function summary(){let work=edit.items.filter(x=>x.mode==="time").reduce((a,x)=>a+x.value,0),rest=edit.items.reduce((a,x,i)=>a+(i<edit.items.length-1?x.rest:0),0);$("sumN").textContent=edit.items.length;$("sumWork").textContent=fmt(work);$("sumRest").textContent=fmt(rest);$("sumTotal").textContent=fmt(work+rest)}
function saveW(){edit.name=$("name").value.trim()||"Mein Workout";edit.spotify=$("spotify").value.trim();let n=workouts.findIndex(w=>w.id===edit.id);if(n>=0)workouts[n]=structuredClone(edit);else workouts.push(structuredClone(edit));save();home();show("home");toast("Workout gespeichert ✓")}
function delW(id){if(confirm("Workout wirklich löschen?")){workouts=workouts.filter(w=>w.id!==id);save();home()}}
function start(id){let w=workouts.find(w=>w.id===id);if(w)startW(structuredClone(w))}
function startW(w){if(!w.items.length)return toast("Füge zuerst Übungen hinzu.");player={w,i:0,phase:"exercise",remaining:0,total:0,paused:false,t:null};show("player");startExercise()}
function startExercise(){clearInterval(player.t);let x=player.w.items[player.i];player.phase="exercise";$("phase").textContent="ÜBUNG";$("pName").textContent=x.name;$("reps").textContent=x.mode==="reps"?`${x.value} Wiederholungen`:"Zeit";$("doneReps").style.display=x.mode==="reps"?"inline-block":"none";$("pause").style.display=x.mode==="time"?"inline-block":"none";if(x.mode==="time"){player.remaining=x.value;player.total=x.value;beep();renderPlayer();run()}else{$("timer").textContent="—";$("bar").style.width="100%";nextText();beep()}}
function startRest(){clearInterval(player.t);let x=player.w.items[player.i];if(!x.rest||player.i>=player.w.items.length-1){nextExercise();return}player.phase="rest";player.remaining=x.rest;player.total=x.rest;$("phase").textContent="PAUSE";$("pName").textContent="Pause";$("reps").textContent="Erhole dich";$("doneReps").style.display="none";$("pause").style.display="inline-block";beep();renderPlayer();run()}
function run(){clearInterval(player.t);player.t=setInterval(()=>{if(player.paused)return;player.remaining--;renderPlayer();if($("countdown").checked&&player.remaining>0&&player.remaining<=3)beep();if(player.remaining<=0){clearInterval(player.t);beep("end");setTimeout(()=>player.phase==="exercise"?startRest():nextExercise(),400)}},1000)}
function completeReps(){if(player.phase!=="exercise")return;let x=player.w.items[player.i];if(x.mode!=="reps")return;beep("end");setTimeout(startRest,400)}
function nextExercise(){player.i++;if(player.i>=player.w.items.length){finish();return}startExercise()}
function skip(){clearInterval(player.t);player.i++;if(player.i>=player.w.items.length)finish();else startExercise()}
function toggle(){player.paused=!player.paused;$("pause").textContent=player.paused?"▶":"Ⅱ"}
function renderPlayer(){ $("pCount").textContent=`${player.i+1} / ${player.w.items.length}`;$("timer").textContent=fmt(player.remaining);$("bar").style.width=(player.total?((player.total-player.remaining)/player.total)*100:100)+"%";nextText()}
function nextText(){let n=player.phase==="rest"?player.w.items[player.i].name:(player.i<player.w.items.length-1?player.w.items[player.i+1].name:"Workout beendet");$("next").textContent="Als Nächstes: "+n}
function finish(){clearInterval(player.t);$("phase").textContent="GESCHAFFT";$("pName").textContent="Workout beendet 🎉";$("timer").textContent="✓";$("reps").textContent="Starke Leistung!";$("bar").style.width="100%";$("next").textContent="Workout abgeschlossen.";$("doneReps").style.display="none";$("pause").style.display="none";toast("Workout geschafft! 🎉")}
function beep(){duckMusic();if(!$("sound").checked)return;try{let c=new AudioContext(),o=c.createOscillator(),g=c.createGain();o.connect(g);g.connect(c.destination);o.frequency.value=760;g.gain.value=.15;o.start();o.stop(c.currentTime+.18)}catch{}}
function library(){let q=$("search").value.toLowerCase();$("libraryList").innerHTML=LIB.filter(x=>(x[0]+" "+x[1]).toLowerCase().includes(q)).map(x=>`<div class="libraryItem"><div><b>${x[0]}</b><div class="muted">${x[1]}</div></div><button class="primary" onclick="addFromLib('${esc(x[0])}')">＋</button></div>`).join("")}
function addFromLib(n){if(!edit)newW();edit.items.push({name:n,mode:"reps",value:10,rest:15});renderBuilder();show("builder")}
function addMusic(files){
  music.files=Array.from(files||[]).filter(f=>f.type.startsWith("audio/"));
  music.index=0;
  if(music.files.length){music.audio.src=URL.createObjectURL(music.files[0]);music.audio.load();renderMusic();}
  else toast("Keine Audiodateien ausgewählt.");
}
function playMusic(){if(!music.files.length)return;music.audio.src=URL.createObjectURL(music.files[music.index]);music.audio.volume=.9;music.audio.play().catch(()=>{});renderMusic();}
function toggleMusic(){if(!music.files.length)return toast("Wähle zuerst Musik aus.");if(music.audio.paused)music.audio.play().catch(()=>{});else music.audio.pause();renderMusic();}
function duckMusic(){
  if(!music.files.length)return;
  const start=music.audio.volume;
  if(music.ducked)return;
  music.ducked=true;
  let t=0; const down=setInterval(()=>{t+=.05;music.audio.volume=Math.max(.22,start-(start-.22)*(t/.25));if(t>=.25){clearInterval(down);setTimeout(()=>{let u=0;const up=setInterval(()=>{u+=.05;music.audio.volume=.22+(start-.22)*(u/.4);if(u>=.4){clearInterval(up);music.audio.volume=start;music.ducked=false}},50)},300)}},50);
}
function renderMusic(){
  const n=music.files.length?music.files[music.index].name:"Keine Musik ausgewählt";
  const el=document.getElementById("musicName"); if(el)el.textContent=n;
  const ep=document.getElementById("musicNamePlayer"); if(ep)ep.textContent=n;
  const b=document.getElementById("musicToggle"); if(b)b.textContent=music.audio.paused?"▶ Musik starten":"Ⅱ Musik pausieren";
  const bp=document.getElementById("musicTogglePlayer"); if(bp)bp.textContent=music.audio.paused?"▶ Musik starten":"Ⅱ Musik pausieren";
}


$("newBtn").onclick=newW;$("addBtn").onclick=()=>addI();$("saveBtn").onclick=saveW;$("startBuilder").onclick=()=>startW(structuredClone(edit));$("libraryBtn").onclick=()=>{library();show("library")};$("search").oninput=library;$("settingsBtn").onclick=()=>show("settings");
$("name").oninput=()=>{edit.name=$("name").value;summary()};$("musicFiles").onchange=e=>{addMusic(e.target.files);};
$("musicToggle").onclick=toggleMusic;$("musicTogglePlayer").onclick=toggleMusic;
$("musicFilesPlayer").onchange=e=>{addMusic(e.target.files); playMusic();};
$("doneReps").onclick=completeReps;$("skip").onclick=skip;$("pause").onclick=toggle;$("restart").onclick=()=>startW(player.w);$("exit").onclick=()=>{clearInterval(player.t);show("home")};
$("clear").onclick=()=>{if(confirm("Alle Workouts löschen?")){workouts=[];save();home();toast("Gelöscht")}};
document.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>show(b.dataset.go));
home();
