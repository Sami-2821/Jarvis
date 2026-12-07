const $=id=>document.getElementById(id);
const panels=["profilePanel","readyPanel","listenPanel","manualPanel","donePanel"];
let driver=localStorage.getItem("jarvis.driver")||"",profiles=JSON.parse(localStorage.getItem("jarvis.profiles")||"[]"),recognition=null,silenceTimer=null,hardTimer=null,finalTranscript="",isListening=false;
function show(panel,status){panels.forEach(p=>$(p).classList.toggle("hidden",p!==panel));$("status").textContent=status||"SYSTEM BEREIT";}
function speak(text){return new Promise(resolve=>{if(!("speechSynthesis"in window)){resolve();return}speechSynthesis.cancel();let u=new SpeechSynthesisUtterance(text);u.lang="de-DE";u.rate=.94;u.pitch=.88;u.onend=resolve;u.onerror=resolve;speechSynthesis.speak(u);setTimeout(resolve,7000)})}
function play(audio){return new Promise(resolve=>{audio.currentTime=0;audio.onended=resolve;audio.onerror=resolve;let p=audio.play();if(p)p.catch(resolve);setTimeout(resolve,10000)})}
function renderProfiles(){const el=$("profileList");el.innerHTML="";profiles.forEach(n=>{let b=document.createElement("button");b.className="profile-chip";b.textContent=n;b.onclick=()=>selectProfile(n);el.appendChild(b)})}
function selectProfile(n){driver=n;$("welcomeName").textContent=`Bereit, ${n}.`;$("status").textContent=`PROFIL GELADEN · ${n.toUpperCase()}`;show("readyPanel");}
function profile(){renderProfiles();$("driverName").value=driver;$("backendUrl").value=localStorage.getItem("jarvis.backend")||"";show("profilePanel","FAHRERPROFIL AUSWÄHLEN")}
$("saveProfile").onclick=()=>{let n=$("driverName").value.trim().replace(/\s+/g," ");if(!n)return;driver=n;if(!profiles.some(x=>x.toLowerCase()===n.toLowerCase()))profiles.push(n);localStorage.setItem("jarvis.profiles",JSON.stringify(profiles));localStorage.setItem("jarvis.driver",n);localStorage.setItem("jarvis.backend",$("backendUrl").value.trim());selectProfile(n)};
$("changeProfile").onclick=profile;
$("start").onclick=async()=>{if(!driver){profile();return}show("readyPanel","JARVIS WIRD HOCHGEFAHREN");await play($("sound"));if(driver.toLowerCase()==="dennis"){await play($("greeting"))}else{await speak(`Guten Abend, ${driver}. Wohin möchtest du fahren?`)}show("listenPanel","BEREIT FÜR SPRACHEINGABE");$("listenStatus").textContent="Tippe jetzt auf Mikrofon starten und erlaube Safari den Mikrofonzugriff."};
function beginListening(){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){show("manualPanel","SPRACHERKENNUNG NICHT VERFÜGBAR");return}finalTranscript="";$("transcript").textContent="";show("listenPanel","SPRACHEINGABE AKTIV");$("listenStatus").textContent="Ich höre zu. Zwei Sekunden Sprechpause beenden die Aufnahme.";recognition=new SR();recognition.lang="de-DE";recognition.continuous=true;recognition.interimResults=true;isListening=true;
recognition.onresult=e=>{let interim="";for(let i=e.resultIndex;i<e.results.length;i++){let t=e.results[i][0].transcript;if(e.results[i].isFinal)finalTranscript+=t+" ";else interim+=t} $("transcript").textContent=(finalTranscript+interim).trim();resetSilence()};
recognition.onspeechend=()=>resetSilence();
recognition.onerror=e=>{if(e.error==="not-allowed"||e.error==="service-not-allowed"||e.error==="unsupported-browser"){stopRecognition();show("manualPanel","MIKROFON ODER SPRACHERKENNUNG NICHT VERFÜGBAR")}else if(e.error==="no-speech"){resetSilence()} };
recognition.onend=()=>{if(isListening){try{recognition.start()}catch(_){}}};
try{recognition.start()}catch(e){show("manualPanel","SPRACHERKENNUNG NICHT VERFÜGBAR");return}
hardTimer=setTimeout(()=>finishListening(),30000);
}
function resetSilence(){clearTimeout(silenceTimer);silenceTimer=setTimeout(()=>finishListening(),2000)}
function stopRecognition(){isListening=false;clearTimeout(silenceTimer);clearTimeout(hardTimer);if(recognition){recognition.onend=null;try{recognition.stop()}catch(_){}recognition=null}}
function finishListening(){if(!isListening)return;let text=(finalTranscript||$("transcript").textContent).trim();stopRecognition();if(!text){show("manualPanel","KEIN ZIEL ERKANNT");return}processDestination(text)}
$("startMic").onclick=beginListening;
$("stopListening").onclick=finishListening;
$("manualGo").onclick=()=>{let t=$("manualDestination").value.trim();if(t)processDestination(t)};
async function processDestination(text){show("donePanel","NAVIGATIONSZIEL WIRD ÜBERGEBEN");let plan={destination:text,waypoints:[]};let endpoint=localStorage.getItem("jarvis.backend")||"";if(endpoint){try{let r=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text})});if(r.ok)plan=await r.json()}catch(e){console.warn("Gemini-Backend nicht erreichbar; direkte Maps-Übergabe",e)}}
const phrase=driver.toLowerCase()==="dennis"?"":`Alles klar, ${driver}. Gute Fahrt.`;if(driver.toLowerCase()==="dennis"){await play($("farewell"))}else{await speak(phrase)}
$("doneText").textContent=`Gute Fahrt, ${driver}.`;$("finalDestination").textContent=`Ziel: ${plan.destination||text}${plan.waypoints?.length? " · Zwischenziele: "+plan.waypoints.join(", "):""}`;
const dest=encodeURIComponent(plan.destination||text);const url="https://www.google.com/maps/dir/?api=1&destination="+dest+"&travelmode=driving";window.location.href=url;
}
$("restart").onclick=()=>{show("readyPanel","BEREIT FÜR DIE NÄCHSTE NAVIGATION")};
$("endSession").onclick=()=>{stopRecognition();speechSynthesis?.cancel();show("readyPanel","SITZUNG BEENDET")};
window.addEventListener("pagehide",()=>stopRecognition());
if("serviceWorker"in navigator && location.protocol.startsWith("http"))navigator.serviceWorker.register("sw.js").catch(()=>{});
if(driver)selectProfile(driver);else profile();
