const REGIONS = {
 east:{name:"Восточно-Казахстанская область",short:"ВКО",cities:"Усть-Каменогорск · Риддер",group:1},
 north:{name:"Северо-Казахстанская область",short:"СКО",cities:"Петропавловск и окрестности",group:1},
 aktobe:{name:"Актюбинская область",short:"Актобе",cities:"Актобе · Хромтау",group:2},
 karaganda:{name:"Карагандинская область",short:"Караганда",cities:"Караганда · Темиртау · Балхаш",group:2}
};
const METALS = {
 1:[{id:"Pb",name:"Свинец",symbol:"Pb"},{id:"Cd",name:"Кадмий",symbol:"Cd"},{id:"Hg",name:"Ртуть",symbol:"Hg"}],
 2:[{id:"Cr6",name:"Хром (VI)",symbol:"Cr⁶⁺"},{id:"Zn",name:"Цинк",symbol:"Zn²⁺"},{id:"Hg",name:"Ртуть",symbol:"Hg"}]
};
const UNITS={air:"мг/м³",soil:"мг/кг",water:"мг/л"};
const SAMPLES={air:"Воздух",soil:"Почва",water:"Вода"};
// Постоянные учебные значения. Не являются результатами реального мониторинга.
const DATA={
 east:{air:{Pb:"0,00042",Cd:"0,00018",Hg:"0,00012"},soil:{Pb:"28,0",Cd:"0,42",Hg:"2,65"},water:{Pb:"0,018",Cd:"0,0016",Hg:"0,00038"}},
 north:{air:{Pb:"0,00021",Cd:"0,00036",Hg:"0,00008"},soil:{Pb:"36,0",Cd:"0,18",Hg:"1,75"},water:{Pb:"0,041",Cd:"0,0007",Hg:"0,00062"}},
 aktobe:{air:{Cr6:"0,0011",Zn:"0,064",Hg:"0,00009"},soil:{Cr6:"0,072",Zn:"18,0",Hg:"2,45"},water:{Cr6:"0,038",Zn:"6,2",Hg:"0,00032"}},
 karaganda:{air:{Cr6:"0,0018",Zn:"0,032",Hg:"0,00015"},soil:{Cr6:"0,041",Zn:"27,0",Hg:"1,85"},water:{Cr6:"0,061",Zn:"3,8",Hg:"0,00072"}}
};
const $=s=>document.querySelector(s);
const state={group:null,region:null,sample:null,metal:null,fromJournal:false};
let journal=loadJournal();
function loadJournal(){try{return JSON.parse(localStorage.getItem("ecolab-journal-v1")||"[]")}catch{return []}}
function save(){localStorage.setItem("ecolab-journal-v1",JSON.stringify(journal));$("#saveState").textContent="● Данные сохраняются на устройстве"}
function show(id){document.querySelectorAll(".screen").forEach(x=>x.classList.remove("active"));$("#screen-"+id).classList.add("active");window.scrollTo({top:0,behavior:"smooth"})}
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2400)}
function chooseGroup(g){state.group=Number(g);state.region=null;$("#activeGroupChip").textContent="ГРУППА "+g;renderRegions();show("map")}
function renderRegions(){
 const list=$("#regionList");list.innerHTML="";
 Object.entries(REGIONS).forEach(([id,r])=>{
  const active=r.group===state.group;
  const b=document.createElement("button");b.className="region-card "+(active?"":"locked");
  b.innerHTML=`<span class="region-code">${r.short}</span><strong>${r.name}</strong><small>${r.cities}</small>${active?"":'<span class="lock">🔒</span>'}`;
  b.addEventListener("click",()=>{if(!active){toast("Эта территория доступна другой исследовательской группе");return}state.region=id;document.querySelectorAll(".map-point").forEach(p=>p.classList.toggle("selected",p.dataset.region===id));$("#sampleRegionChip").textContent=r.name;show("sample")});
  list.appendChild(b);
 });
 document.querySelectorAll(".map-point").forEach(p=>{const active=REGIONS[p.dataset.region].group===state.group;p.classList.toggle("disabled",!active);p.classList.remove("selected");p.onclick=()=>{if(!active){toast("Эта территория доступна другой исследовательской группе");return}state.region=p.dataset.region;$("#sampleRegionChip").textContent=REGIONS[state.region].name;show("sample")}})
}
function chooseSample(sample){state.sample=sample;state.metal=null;$("#labRegionChip").textContent=REGIONS[state.region].name;$("#labSampleName").textContent=SAMPLES[sample];$("#labSampleIcon").innerHTML={air:"<svg viewBox=\"0 0 96 96\" aria-hidden=\"true\"><defs><linearGradient id=\"airg\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop stop-color=\"#53d9f5\"/><stop offset=\"1\" stop-color=\"#287de0\"/></linearGradient></defs><circle cx=\"48\" cy=\"48\" r=\"44\" fill=\"url(#airg)\"/><path d=\"M17 35h39c12 0 12-15 2-15-6 0-9 4-9 8M13 49h59c14 0 14 18 2 18-6 0-9-4-9-8M23 63h22\" fill=\"none\" stroke=\"#fff\" stroke-width=\"5\" stroke-linecap=\"round\"/><circle cx=\"72\" cy=\"28\" r=\"4\" fill=\"#d9fbff\"/></svg>",soil:"<svg viewBox=\"0 0 96 96\" aria-hidden=\"true\"><defs><linearGradient id=\"soilg\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop stop-color=\"#9bd85b\"/><stop offset=\"1\" stop-color=\"#29975e\"/></linearGradient></defs><circle cx=\"48\" cy=\"48\" r=\"44\" fill=\"url(#soilg)\"/><path d=\"M15 55q16-8 33 0t33 0v20H15z\" fill=\"#85502f\"/><path d=\"M15 55q16-8 33 0t33 0\" fill=\"none\" stroke=\"#e9f8b4\" stroke-width=\"4\" stroke-linecap=\"round\"/><path d=\"M48 54V29m0 13c-13 0-18-8-18-16 12-1 18 5 18 16zm0-7c0-12 7-18 18-18 1 12-6 18-18 18z\" fill=\"#efffd5\" stroke=\"#fff\" stroke-width=\"2.5\" stroke-linejoin=\"round\"/><path d=\"M30 68l7 4m20-4l-5 5m15-7l-4 5\" stroke=\"#e8c08b\" stroke-width=\"3\" stroke-linecap=\"round\"/></svg>",water:"<svg viewBox=\"0 0 96 96\" aria-hidden=\"true\"><defs><linearGradient id=\"waterg\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop stop-color=\"#39d5d0\"/><stop offset=\"1\" stop-color=\"#1678d4\"/></linearGradient></defs><circle cx=\"48\" cy=\"48\" r=\"44\" fill=\"url(#waterg)\"/><path d=\"M48 17C39 32 26 44 26 58a22 22 0 0 0 44 0c0-14-13-26-22-41z\" fill=\"#e8ffff\" stroke=\"#fff\" stroke-width=\"2.5\"/><path d=\"M35 59c1 8 6 12 13 13\" fill=\"none\" stroke=\"#62c9ed\" stroke-width=\"4\" stroke-linecap=\"round\"/><circle cx=\"68\" cy=\"28\" r=\"4\" fill=\"#d8ffff\"/></svg>"}[sample];$("#analysisPanel").innerHTML='<div class="ready-logo" aria-hidden="true"><svg viewBox="0 0 96 96"><defs><linearGradient id="ecoReady" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#56c979"/><stop offset="1" stop-color="#16865a"/></linearGradient></defs><circle cx="48" cy="48" r="43" fill="url(#ecoReady)"/><path d="M48 70V43m0 10C29 53 24 39 26 27c15 0 22 8 22 26zm0-8c0-17 12-25 27-24 1 16-9 25-27 27z" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M30 72h36" stroke="#d9ffe5" stroke-width="4" stroke-linecap="round"/></svg></div><div><b>Готов к анализу</b><p>Выбери металл, затем нажми «Провести анализ».</p></div>';$("#analyzeButton").disabled=true;renderMetals();show("lab")}
function renderMetals(){const grid=$("#metalGrid");grid.innerHTML="";METALS[state.group].forEach(m=>{const b=document.createElement("button");b.className="metal-card";b.dataset.metal=m.id;const colors={Pb:["#8061c9","#eee8ff"],Cd:["#159d91","#def8f1"],Hg:["#347ec5","#e2f1ff"],Cr6:["#63a63e","#eaf6df"],Zn:["#d18a2e","#fff0d7"]};const [tone,bg]=colors[m.id]||colors.Hg;b.style.setProperty("--metal-tone",tone);b.style.setProperty("--metal-tint",bg);b.innerHTML=`<span class="metal-emblem" aria-hidden="true"><svg viewBox="0 0 88 88"><circle cx="44" cy="44" r="37" class="emblem-ring"/><path d="M18 43c8-20 43-28 52-5M19 51c11 21 42 24 51 3" class="emblem-arc"/><circle cx="44" cy="44" r="5" class="emblem-core"/><circle cx="68" cy="31" r="4" class="emblem-dot"/><circle cx="22" cy="54" r="3" class="emblem-dot"/><path d="M44 7v8M44 73v8" class="emblem-tick"/></svg><span class="emblem-symbol">${m.symbol}</span></span><span class="metal-name">${m.name}</span><span class="metal-prompt">Выбрать элемент <span>↗</span></span>`;b.onclick=()=>{state.metal=m.id;grid.querySelectorAll(".metal-card").forEach(x=>x.classList.remove("selected"));b.classList.add("selected");$("#analyzeButton").disabled=false;$("#analyzeButton").innerHTML='Рассчитать результат <span>→</span>';$("#analysisPanel").innerHTML='<div class="analysis-ready"><span class="analysis-ready-icon">✓</span><div><b>Элемент выбран</b><p>Нажми кнопку ниже, чтобы получить учебное значение концентрации.</p></div></div>'};grid.appendChild(b)})}
function analyze(){
 if(!state.region||!state.sample||!state.metal)return;
 const value=DATA[state.region][state.sample][state.metal];
 const metal=METALS[state.group].find(m=>m.id===state.metal);
 const key=[state.region,state.sample,state.metal].join("|");
 const already=journal.some(x=>x.key===key);
 if(!already){journal.push({key,group:state.group,region:state.region,sample:state.sample,metal:state.metal,metalName:metal.name,symbol:metal.symbol,value,unit:UNITS[state.sample],date:new Date().toISOString()});save()}
 $("#analysisPanel").innerHTML=`<div class="analysis-result"><div class="analysis-result-top"><span class="analysis-check">✓</span><span class="analysis-kicker">РЕЗУЛЬТАТ ИССЛЕДОВАНИЯ</span><span class="analysis-status">${already?"Уже в журнале":"Сохранено"}</span></div><div class="analysis-result-main"><div><span class="analysis-caption">Концентрация ${metal.name.toLowerCase()}</span><div class="result-value">${value}<span>${UNITS[state.sample]}</span></div></div><div class="analysis-element-badge"><b>${metal.symbol}</b><small>${metal.name}</small></div></div><div class="analysis-result-meta"><span>⌖ ${REGIONS[state.region].short}</span><span>◉ ${SAMPLES[state.sample]}</span></div><p class="analysis-footnote">Учебное модельное значение · не является результатом реального лабораторного измерения</p></div>`;
 $("#analyzeButton").innerHTML="Анализ завершён ✓";$("#analyzeButton").disabled=true;
 toast(already?"Этот анализ уже есть в журнале":"Результат сохранён в журнале");
}
function renderJournal(){
 $("#resultCount").textContent=journal.length+" "+(journal.length===1?"анализ":journal.length<5?"анализа":"анализов");
 $("#journalEmpty").hidden=journal.length>0;$("#journalTableWrap").hidden=journal.length===0;
 $("#journalBody").innerHTML=journal.map(x=>`<tr><td>${REGIONS[x.region].name}</td><td>${SAMPLES[x.sample]}</td><td>${x.metalName} (${x.symbol})</td><td><b>${x.value} ${x.unit}</b></td><td>${new Date(x.date).toLocaleDateString("ru-RU")}</td></tr>`).join("");
}
function openJournal(){state.fromJournal=true;renderJournal();show("journal")}
function csv(){if(!journal.length){toast("В журнале пока нет результатов");return}const rows=[["Группа","Регион","Среда","Металл","Концентрация","Единица","Дата"],...journal.map(x=>[x.group,REGIONS[x.region].name,SAMPLES[x.sample],x.metalName,x.value,x.unit,new Date(x.date).toLocaleString("ru-RU")])];const content="\uFEFF"+rows.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(";")).join("\n");download("eco-lab-results.csv",content,"text/csv;charset=utf-8")}
function download(name,content,type){const a=document.createElement("a");const url=URL.createObjectURL(new Blob([content],{type}));a.href=url;a.download=name;a.click();URL.revokeObjectURL(url)}
function backup(){download("eco-lab-backup.json",JSON.stringify({app:"ECO LAB",version:1,exported:new Date().toISOString(),journal},null,2),"application/json")}
document.querySelectorAll("[data-group]").forEach(b=>b.addEventListener("click",()=>chooseGroup(b.dataset.group)));
document.querySelectorAll("[data-sample]").forEach(b=>b.addEventListener("click",()=>chooseSample(b.dataset.sample)));
document.querySelectorAll("[data-back]").forEach(b=>b.addEventListener("click",()=>show(b.dataset.back)));
$("#analyzeButton").addEventListener("click",analyze);$("#openJournal").addEventListener("click",openJournal);$("#journalTop").addEventListener("click",openJournal);
$("#downloadCsv").addEventListener("click",csv);$("#downloadJson").addEventListener("click",backup);$("#printJournal").addEventListener("click",()=>window.print());
$("#journalBack").addEventListener("click",()=>show(state.region?"lab":"home"));
$("#resetAll").addEventListener("click",()=>{if(confirm("Удалить все сохранённые результаты на этом устройстве? Это действие нельзя отменить.")){journal=[];save();renderJournal();toast("Журнал очищен")}});
$("#homeLink").addEventListener("click",e=>{e.preventDefault();show("home")});
if("serviceWorker" in navigator && location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});
