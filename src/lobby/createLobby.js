/* eslint-disable */
// The 3D lobby portfolio. Builds the Three.js scene and the on-screen controls inside `root`
// and returns a function that removes everything again (React calls it on unmount).
import * as THREE from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { LOGO, LCOL, PROJ_LOGOS, ABOUT_LOGOS } from "./logos";
import { a11yHTML, initA11y, stillWanted } from "./a11y";

const HUD = L => `<canvas id="c" aria-hidden="true"></canvas>
<div id="fade" aria-hidden="true"></div>
<div id="vig" aria-hidden="true"></div>
<button class="hud name" id="home" aria-label="${L("Gil Shwartz — back to the lobby","גיל שוורץ — חזרה ללובי")}"><img class="mark" src="${process.env.PUBLIC_URL}/favicon.svg" alt="" width="40" height="40"><b>${L("Gil Shwartz","גיל שוורץ")}</b><span>${L("DevOps Engineer","מהנדס DevOps")}</span></button>
<div class="hud xp" id="xp" aria-live="polite"><span>${L("Explored","נחקרו")}</span><b id="xpn">0</b><span>/ 5</span><span class="ticks" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span></div>
<div class="hud toast" id="toast" role="status"><img class="seal" src="${process.env.PUBLIC_URL}/favicon.svg" alt="" width="34" height="34"><p><b>${L("You've seen it all.","ראיתם הכול.")}</b> ${L("Let's talk.","בואו נדבר.")}</p><a id="toastl" target="_blank" rel="noopener noreferrer">LinkedIn</a><button id="toastx" aria-label="${L("Dismiss","סגירה")}">✕</button></div>
<nav class="hud jump" id="jump" aria-label="${L("Rooms","חדרים")}"></nav>
<button class="hud lg" id="lg" lang="${L("he","en")}" aria-label="${L("עברית — החלפת שפה","English — switch language")}"><span class="lgl">${L("עברית","English")}</span><span class="lgs">${L("עב","EN")}</span></button>
<div class="hud prompt" id="prompt" aria-live="polite"></div>
<div class="hud lnav" id="lnav" role="group" aria-label="${L("Doors","דלתות")}"><button class="lnb" id="lnp" aria-label="${L("Previous door","הדלת הקודמת")}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><button class="lne" id="lne">${L("Enter ","כניסה ל")}<b id="lnn"></b></button><button class="lnb" id="lnx" aria-label="${L("Next door","הדלת הבאה")}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></div>
<button class="hud rb" id="rb" aria-label="${L("Back to the lobby","חזרה ללובי")}" tabindex="-1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg><span>${L("Lobby","לובי")}</span><kbd>Esc</kbd></button>
<aside class="panel" id="panel" aria-label="${L("Room content","תוכן החדר")}"><button class="sh" id="sh" aria-label="${L("Resize the panel","שינוי גודל החלונית")}" aria-expanded="true"><i></i></button><button class="back" id="bk">${L("← Back to the lobby","→ חזרה ללובי")}</button><p class="kick" id="pk"></p><div class="ptr"><button class="pback" id="pback" aria-label="${L("Back to the lobby","חזרה ללובי")}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><h2 id="pt"></h2></div><button class="pdet" id="pdet"><span>${L("Details","פרטים")}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg></button><div id="pb"></div></aside>
<div class="sv" id="sv" role="dialog" aria-modal="true" aria-labelledby="svt" hidden>
  <header class="svbar">
    <div class="svh"><small id="svk"></small><b id="svt"></b></div>
    <span class="svn" id="svn" aria-live="polite"></span>
    <button class="svi" id="svf" aria-label="${L("Full screen","מסך מלא")}" title="${L("Full screen (F)","מסך מלא (F)")}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button>
    <button class="svi" id="svx" aria-label="${L("Close slides","סגירת המצגת")}" title="${L("Close (Esc)","סגירה (Esc)")}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
  </header>
  <div class="svstage">
    <button class="svnav" id="svp" aria-label="${L("Previous slide","השקף הקודם")}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
    <figure class="svfig" id="svfig"><img id="svimg" alt="" draggable="false"><span class="svspin" aria-hidden="true"></span><span class="svend" id="svend"></span></figure>
    <button class="svnav" id="svq" aria-label="${L("Next slide","השקף הבא")}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
  </div>
  <div class="svbot"><p class="svrot">${L("Turn your phone sideways for a bigger view","סובבו את הטלפון לתצוגה גדולה יותר")}</p><div class="svprog" aria-hidden="true"><i id="svpr"></i></div><nav class="svth" id="svth" aria-label="${L("Slides","שקפים")}"></nav></div>
  <footer class="svfoot"><button class="svproj" id="svpp"></button><span class="svhint">${L("← → to page through · Esc to close","← → לדפדוף · Esc לסגירה")}</span><button class="svproj nx" id="svnp"></button></footer>
</div>
${a11yHTML(L, process.env.PUBLIC_URL)}`;

export default function createLobby(root, { projects, skills, skShort, aboutP, aboutTags, education, photoUrl, linkedin, lang = "en", startRoom = null, onLang = null }) {
  const HE = lang === "he", L = (en, he) => (HE ? he : en), allTex = [];   /* L("English","עברית"): every visible string */
  const probe = document.createElement("canvas");
  const gl = probe.getContext("webgl") || probe.getContext("experimental-webgl");
  if (!gl) {
    root.innerHTML = '<div class="nogl"><h1>Gil Shwartz</h1><p>DevOps Engineer</p><p>This interactive portfolio needs WebGL, which your browser does not support or has switched off.</p><p><a href="' + linkedin + '" target="_blank" rel="noopener noreferrer">LinkedIn</a></p></div>';
    return () => { root.replaceChildren(); };
  }
  root.innerHTML = HUD(L);
  const baseTitle = document.title;   /* set by Lobby.jsx; rooms prefix their name (enter / leave) */
  let dead = false, raf = 0;
  const offs = [];
  const on = (t, e, f, o) => { t.addEventListener(e, f, o); offs.push(() => t.removeEventListener(e, f, o)); };
  const PHOTO = photoUrl;
  function dispose() {
    dead = true;
    cancelAnimationFrame(raf);
    clearTimeout(showT);
    offs.forEach((f) => f());
    allTex.forEach((t) => t.dispose());   /* canvas textures, including those held in shader uniforms (not freed by the traversal below) */
    document.body.classList.remove("panelopen", "inroom");
    S3.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      const m = o.material;
      (Array.isArray(m) ? m : m ? [m] : []).forEach((mm) => { if (mm.map) mm.map.dispose(); mm.dispose(); });
    });
    if(refl)refl.getRenderTarget().dispose();
    try{pRTs.forEach(t=>t.dispose())}catch(_){}
    R.dispose();
    if (R.forceContextLoss) R.forceContextLoss();
    root.replaceChildren();
  }

/* ---------- content ---------- */
const esc=t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const rooms={
 about:{name:L("About","אודות"),c:"#d9a066",side:"L",idx:1,html:()=>`<div class="who"><img class="av" src="${PHOTO}" alt="Gil Shwartz"><div><b>${L("Gil Shwartz","גיל שוורץ")}</b><span>${L("DevOps Engineer","מהנדס DevOps")}</span></div></div>`+aboutP.map(t=>`<p>${esc(t)}</p>`).join("")},
 skills:{name:L("Skills","כישורים"),c:"#7fa7d9",side:"R",idx:1,html:()=>`<p class="note">${skills.length} ${fineP?L("disciplines. Point at one on the wall, or pick a row below, to see its tools.","תחומים. הצביעו על אחד על הקיר, או בחרו שורה למטה, כדי לראות את הכלים שלו."):L("disciplines. Tap one on the wall or below, or scroll the list, to see its tools.","תחומים. הקישו על אחד על הקיר או למטה, או גללו את הרשימה, כדי לראות את הכלים שלו.")}</p>`+skills.map(([n,d],i)=>`<div class="sk" data-i="${i}" style="--c:#${skCol(i).getHexString()}"><div><span><u></u>${n}</span></div><small>${d}</small><div class="bar"><i style="width:100%"></i></div></div>`).join("")},
 projects:{name:L("Projects","פרויקטים"),c:"#a597dc",side:"L",idx:2,html:()=>projects.map((p,i)=>`<div class="card" data-i="${i}"><h3>${esc(p.t)}</h3><ul><li><b>${esc(p.l)}</b>, ${esc(p.y)}</li></ul><p>${esc(p.d)}</p><div class="lk">${p.sl&&p.sl.length?`<button type="button" class="svb" data-sv="${i}">${L("View slides","צפייה במצגת")} (${p.sl.length})</button>`:""}${p.g?`<a href="${p.g}" target="_blank" rel="noopener noreferrer">GitHub</a>`:""}${p.v?`<a href="${p.v}" target="_blank" rel="noopener noreferrer">${L("Video demo","הדגמת וידאו")}</a>`:""}${p.s?`<a href="${p.s}" target="_blank" rel="noopener noreferrer">${L("Script","סקריפט")}</a>`:""}</div></div>`).join("")},
 education:{name:L("Education","השכלה"),c:"#86c2a6",side:"R",idx:2,wall:0x1a201f,html:()=>education.map(e=>`<div class="card"><h3>${esc(e.school)}</h3><ul>${e.credentials.filter(c=>c.panel!==false).map(c=>`<li><b>${esc(c.year)}</b>: ${esc(c.title+(c.note?", "+c.note:""))}</li>`).join("")}</ul>${e.topics?`<p>${esc(e.topics)}</p>`:""}</div>`).join("")},
 contact:{name:L("Contact","צור קשר"),c:"#e0908a",side:null,idx:3,html:()=>`<p class="lead">${L("Let’s talk about your next project or role.","בואו נדבר על הפרויקט או התפקיד הבא.")}</p><a class="lnk" href="${linkedin}" target="_blank" rel="noopener noreferrer">${L("Message me on LinkedIn","שלחו לי הודעה בלינקדאין")} <span aria-hidden="true">↗</span></a><p class="note mono">${esc(linkedin.replace(/^https?:\/\/(www\.)?/,"").replace(/\/$/,""))}</p>`}
};
const stops=[4,-4,-14,-24];

/* ---------- scene ---------- */
const $=s=>document.querySelector(s);let calm=stillWanted();   /* no motion: the OS setting or the accessibility menu (updated live, see initA11y below) */
const R=new THREE.WebGLRenderer({canvas:$("#c"),antialias:true});const QPIN=/[?&]q=hi\b/.test(location.search);let dprQ=Math.min(2,Math.max(devicePixelRatio||1,1.5));R.setPixelRatio(dprQ);
const S3=new THREE.Scene();S3.background=new THREE.Color(0x0b0c0f);S3.fog=new THREE.Fog(0x0b0c0f,16,52);
const cam=new THREE.PerspectiveCamera(70,1,.1,80);cam.position.set(0,1.6,4);
const ambL=new THREE.AmbientLight(0xd9d2c7,.36),hemL=new THREE.HemisphereLight(0xefe7da,0x16161a,.42),hallLights=[];S3.add(ambL,hemL);
const std=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.8},o));
function box(w,h,d,x,y,z,m){const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);S3.add(b);return b}
const glow=c=>new THREE.MeshBasicMaterial({color:c});
/* fill lights along the line of the old hallway: the rooms' look was tuned with them */
[2,-8,-18,-27].forEach(z=>{const l=new THREE.PointLight(0xfff0e0,.85,18);l.position.set(0,3.2,z);S3.add(l);hallLights.push([l,.85])});
const poolT=tex(128,128,(x,W,H)=>{const g=x.createRadialGradient(64,64,2,64,64,64);g.addColorStop(0,"rgba(255,255,255,.95)");g.addColorStop(.5,"rgba(255,255,255,.25)");g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(0,0,W,H)});
const addM=(c,o)=>new THREE.MeshBasicMaterial({map:poolT,color:c,transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false});
const pool=(x,z,w,h,c,o)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),addM(c,o));m.rotation.x=-Math.PI/2;m.position.set(x,.02,z);S3.add(m);return m};

/* signs */
function tex(W,H,draw){const c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d"),t=new THREE.CanvasTexture(c);t.anisotropy=R.capabilities.getMaxAnisotropy();const go=()=>{x.clearRect(0,0,W,H);x.direction=HE?"rtl":"ltr";draw(x,W,H);t.needsUpdate=true};allTex.push(t);t.redraw=go;go();if(document.fonts)document.fonts.ready.then(go);return t}
function plate(w,h,draw){return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex(w*256,h*256,draw)}))}
const frameRect=(x,W,H,c)=>{x.fillStyle="#0f1522";x.fillRect(0,0,W,H);x.strokeStyle=c;x.lineWidth=H*.06;x.strokeRect(H*.03,H*.03,W-H*.06,H-H*.06)};
const txt=(x,s,px,py,sz,c,al="center")=>{x.font=`700 ${sz}px 'Inter Tight','Heebo','Segoe UI',sans-serif`;x.textAlign=al;x.textBaseline="middle";x.fillStyle=c;x.fillText(s,px,py)};
const pick=[];

/* rooms */
/* every room: graphite box, matte concrete floor, a warm slot light in the ceiling and a shadow gap at the floor (no extra lights) */
let roomFloorT=null;
function shell(cx,cz,w,d,c,wc,so=0){box(w,3.6,d,cx,1.8,cz,std(wc||0x1d1f24,{side:THREE.BackSide,roughness:.92}));const l=new THREE.PointLight(new THREE.Color(0xffead6).lerp(new THREE.Color(c),.25),1.2,11);l.position.set(cx,3,cz);S3.add(l);
  if(!roomFloorT){roomFloorT=tex(256,256,(x,W,H)=>{x.fillStyle="#26262a";x.fillRect(0,0,W,H);let sd=13;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
    for(let i=0;i<30;i++){const px=rnd()*W,py=rnd()*H,r=20+rnd()*70,g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,i%2?"rgba(255,255,255,.03)":"rgba(0,0,0,.07)");g.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=g;x.fillRect(0,0,W,H)}
    for(let i=0;i<1600;i++){x.fillStyle=i%3?`rgba(0,0,0,${(rnd()*.12).toFixed(3)})`:`rgba(255,255,255,${(rnd()*.05).toFixed(3)})`;x.fillRect(rnd()*W,rnd()*H,1,1)}
    x.fillStyle="rgba(0,0,0,.5)";x.fillRect(0,0,W,1.5);x.fillRect(0,0,1.5,H)});roomFloorT.wrapS=roomFloorT.wrapT=THREE.RepeatWrapping;roomFloorT.repeat.set(2.2,2.2)}
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(w-.02,d-.02),std(0xffffff,{map:roomFloorT,roughness:.82,metalness:.04}));fl.rotation.x=-Math.PI/2;fl.position.set(cx,.008,cz);S3.add(fl);
  const along=cx!==0,slot=glow(0xfff1e0)   /* side rooms: slot runs along the wall the camera faces; contact: across the view */,sof=std(0x121316,{roughness:.9});
  if(so!==null){box(along?.07:w-1.4,.015,along?d-1.4:.07,cx+so,3.592,cz,slot);box(along?.34:w-1.2,.03,along?d-1.2:.34,cx+so,3.6,cz,sof)}}   /* so: slot offset toward the back wall (keeps it clear of the HUD when the camera stands near the door) */
const anim=[];let hoverTV=-1;const chart={spin:null,bars:[],hover:-1,sel:-1,t0:-99,call:null,ctx:null,ct:null,callSet:-2,listSet:-2,vel:0,drag:null,s:1};const tvs=[],car={s:1,z0:0,dir:1,w:1.6,lab:null,f:0,d:null};   /* car: the phone carousel of TVs (see layTVs) */
function rug(x,z,c){const m=new THREE.Mesh(new THREE.CircleGeometry(1.9,64),std(0x1e1e21,{roughness:1}));m.rotation.x=-Math.PI/2;m.position.set(x,.014,z);S3.add(m);   /* graphite wool, a fine brass edge */
  const e=new THREE.Mesh(new THREE.RingGeometry(1.86,1.875,96),new THREE.MeshBasicMaterial({color:0xd4a86a,transparent:true,opacity:.4,depthWrite:false}));e.rotation.x=-Math.PI/2;e.position.set(x,.016,z);S3.add(e)}
function place(g,x,z){g.position.set(x,0,z);S3.add(g);return g}
const mk=(geo,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);return o};
const B=THREE.BoxGeometry;
const skCol=i=>new THREE.Color().setHSL((.58+i/skills.length)%1,.34,.27),SKB=new THREE.Color(0xd4a86a);
const rr=(x,a,b,w,h,r)=>{x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()};
const FD="'Inter Tight','Heebo','Segoe UI',sans-serif",FB="'Inter','Heebo','Segoe UI',sans-serif",FM="'JetBrains Mono','Heebo',Consolas,monospace";

/* Skills: a radial instrument on a graphite plinth. Each skill is a slim matte arc (all the same length: no levels are shown);
   the active one lifts, gains a brass edge and its name turns brass. Names run around the rim; the callout above names the active skill. */
/* skShort (the monolith labels) comes from src/content/skills.js */
function buildChart(g,s){
  const n=skills.length,tilt=new THREE.Group(),spin=new THREE.Group();
  chart.s=s;tilt.rotation.z=.62*s;tilt.position.y=1.25;tilt.scale.setScalar(innerWidth<innerHeight?.66:.8);   /* sized to sit clear of the walls */tilt.add(spin);g.add(tilt);chart.spin=spin;
  const BR=0xd4a86a,flat=(r0,r1,col,op,y)=>{const o=mk(new THREE.RingGeometry(r0,r1,160),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:op,side:THREE.DoubleSide,depthWrite:false}),0,y,0);o.rotation.x=-Math.PI/2;return o};
  tilt.add(mk(new THREE.CylinderGeometry(2.04,2.1,.12,128),std(0x17181b,{roughness:.86,metalness:.08}),0,-.07,0));   /* plinth */
  tilt.add(flat(2.0,2.022,BR,.6,-.006));                                                                                 /* brass rim */
  const tp=[];for(let i=0;i<144;i++){const a=i/144*Math.PI*2,r0=i%12?1.9:1.85;tp.push(Math.cos(a)*r0,-.005,Math.sin(a)*r0,Math.cos(a)*1.96,-.005,Math.sin(a)*1.96)}
  const tg=new THREE.BufferGeometry();tg.setAttribute("position",new THREE.Float32BufferAttribute(tp,3));
  spin.add(new THREE.LineSegments(tg,new THREE.LineBasicMaterial({color:BR,transparent:true,opacity:.32})));               /* tick ring turns with the dial */
  tilt.add(mk(new THREE.CylinderGeometry(.34,.37,.1,64),std(0x131417,{roughness:.55,metalness:.3}),0,.04,0));            /* hub */
  const hub=mk(new THREE.CircleGeometry(.33,64),new THREE.MeshBasicMaterial({map:tex(256,256,(x,W,H)=>{x.textAlign="center";x.textBaseline="alphabetic";x.fillStyle="#ece8e1";x.font="600 108px "+FD;x.fillText(String(n),W/2,H*.57);
    x.fillStyle="#d4a86a";x.font="500 21px "+FM;x.fillText(L("SKILL  AREAS","תחומים"),W/2,H*.75)}),transparent:true}),0,.092,0);hub.rotation.set(-Math.PI/2,0,-s*Math.PI/2);tilt.add(hub);
  skills.forEach((sk,i)=>{
    const a0=i*2*Math.PI/n+.04,a1=(i+1)*2*Math.PI/n-.04,m=(a0+a1)/2,r1=1.7,sh=new THREE.Shape();   /* every arc has full reach: no levels are shown */
    sh.absarc(0,0,r1,a0,a1,false);sh.absarc(0,0,.46,a1,a0,true);
    const geo=new THREE.ExtrudeGeometry(sh,{depth:1,bevelEnabled:false,curveSegments:20}),col=skCol(i);
    const mat=new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.06,roughness:.8,metalness:.04,transparent:true,opacity:1});
    const mesh=new THREE.Mesh(geo,mat);mesh.rotation.x=-Math.PI/2;mesh.userData.sk=i;
    const edge=new THREE.LineSegments(new THREE.EdgesGeometry(geo,30),new THREE.LineBasicMaterial({color:BR,transparent:true,opacity:0}));mesh.add(edge);
    /* name on the plinth, running around the rim (flipped in fx so it always reads upright) */
    const lb=new THREE.Mesh(new THREE.PlaneGeometry(.84,.17),new THREE.MeshBasicMaterial({map:tex(512,104,(x,W,H)=>{const t=skShort[i];let fs=58;x.font="500 "+fs+"px "+FB;while(x.measureText(t).width>W-24&&fs>28){fs-=2;x.font="500 "+fs+"px "+FB}
      x.textAlign="center";x.textBaseline="middle";x.fillStyle="#e2ddd5";x.fillText(t,W/2,H/2+2)}),transparent:true,depthWrite:false}));
    lb.position.set(Math.cos(m)*1.76,Math.sin(m)*1.76,.06);mesh.add(lb);
    spin.add(mesh);chart.bars.push({m:mesh,mat,col,lb,edge,a:m,hh:.01,lift:0,k:0});
  });
  const cv=document.createElement("canvas");cv.width=640;cv.height=200;chart.ctx=cv.getContext("2d");chart.ct=new THREE.CanvasTexture(cv);chart.ct.anisotropy=R.capabilities.getMaxAnisotropy();
  const call=new THREE.Sprite(new THREE.SpriteMaterial({map:chart.ct,transparent:true,opacity:0,depthWrite:false,depthTest:false}));
  call.scale.set(2.4,.75,1);call.position.set(0,3.2,0);call.renderOrder=10;g.add(call);chart.call=call;
}
function drawCall(i){const x=chart.ctx,W=640,H=200;x.clearRect(0,0,W,H);x.direction=HE?"rtl":"ltr";
  if(i>=0){const n=skills[i][0],d=skills[i][1],c="#"+skCol(i).getHexString();
    rr(x,4,4,W-8,H-8,20);x.fillStyle="rgba(17,18,22,.94)";x.fill();x.lineWidth=2;x.strokeStyle="rgba(255,255,255,.14)";x.stroke();
    x.fillStyle="#d4a86a";x.fillRect(30,36,3,H-72);
    x.textAlign="left";x.textBaseline="alphabetic";x.font="500 20px "+FM;x.fillStyle="#d4a86a";x.fillText(String(i+1).padStart(2,"0")+" / "+String(skills.length).padStart(2,"0"),56,64);
    x.fillStyle=c;x.beginPath();x.arc(W-44,57,7,0,7);x.fill();
    let fs=50;x.font="600 "+fs+"px "+FD;while(x.measureText(n).width>W-96&&fs>28){fs-=2;x.font="600 "+fs+"px "+FD}
    x.fillStyle="#ece8e1";x.fillText(n,56,120);
    x.font="400 25px "+FB;x.fillStyle="#94908a";x.fillText(d,56,160,W-96)}
  chart.ct.needsUpdate=true}

/* Projects: one TV per project, hung on the wall facing the entrance */
const tvCol=i=>["#a597dc","#7fa7d9","#e0908a","#86c2a6","#d9b46a","#8fb7c9"][i%6];
const tagline=p=>{const c=p.d.indexOf(":");return c>0&&c<70?p.d.slice(0,c):p.d.split(/(?<=\.)\s/)[0]};   /* "A recipe book for cloud servers: ..." -> the part before the colon */
function buildTVs(s,z0){
  const n=projects.length,C=n>6?4:3,dir=s===-1?1:-1,w=C===4?1.55:1.6,h=w*.5625,dz=w+(C===4?.13:.2);   /* 3 per row up to 6 TVs, 4 per row beyond */
  projects.forEach((p,i)=>{
    const cl=i%C,rw=i/C|0,nr=Math.min(C,n-rw*C),zz=z0-dir*(cl-(nr-1)/2)*dz,y=(C===4?2.4:2.5)-rw*(h+(C===4?.23:.3)),hex=tvCol(i),col=new THREE.Color(hex);
    const rgb=[col.r,col.g,col.b].map(v=>Math.round(v*255)).join(","),tag=tagline(p);
    /* the face is read from across the room, so it carries only a few large items: the full text is in the side panel and the slides */
    const map=tex(1024,576,(x,W,H)=>{
      x.fillStyle="#111214";x.fillRect(0,0,W,H);
      const gr=x.createRadialGradient(W*.92,H*.06,10,W*.92,H*.06,W*.8);gr.addColorStop(0,`rgba(${rgb},.22)`);gr.addColorStop(1,"rgba(17,18,20,0)");x.fillStyle=gr;x.fillRect(0,0,W,H);
      x.fillStyle=hex;x.fillRect(0,0,10,H);
      x.font="800 300px "+FD;x.textAlign="right";x.textBaseline="alphabetic";x.fillStyle="rgba(255,255,255,.05)";x.fillText(String(i+1).padStart(2,"0"),W-30,H-20);
      x.textAlign="left";x.textBaseline="middle";
      x.font="500 30px "+FM;x.fillStyle="#d4a86a";x.fillText((L("Project ","פרויקט ")+String(i+1).padStart(2,"0")+"  ·  "+p.y).toUpperCase(),64,72,W-128);
      let fs=104;x.font="700 "+fs+"px "+FD;while(x.measureText(p.t).width>W-128&&fs>56){fs-=4;x.font="700 "+fs+"px "+FD}
      x.fillStyle="#efebe4";x.fillText(p.t,64,164,W-128);
      x.font="400 50px "+FB;x.fillStyle="#bdb7ae";
      const lines=[];let ln="";for(const wd of tag.split(" ")){const t2=ln?ln+" "+wd:wd;if(x.measureText(t2).width>W-128){lines.push(ln);ln=wd}else ln=t2}lines.push(ln);
      lines.slice(0,2).forEach((l,k)=>x.fillText(k===1&&lines.length>2?l.replace(/\s*\S*$/,"")+"…":l,64,256+k*62,W-128));
      let tx=64;x.font="500 34px "+FB;
      p.l.split(" | ").slice(0,4).forEach(t=>{const tw=x.measureText(t).width+40;if(tx+tw>W-64)return;rr(x,tx,384,tw,56,28);x.strokeStyle="rgba(255,255,255,.22)";x.lineWidth=2;x.stroke();x.fillStyle="#d9d4cc";x.fillText(t,tx+20,413);tx+=tw+14;});
      let bx=64;[[L("▶  View slides","▶  צפייה במצגת"),p.sl&&p.sl.length],["GitHub",p.g],[L("▶  Video","▶  וידאו"),p.v],[L("Script","סקריפט"),p.s]].forEach(([t,on])=>{if(!on||bx>W-200)return;x.font="600 38px "+FB;const bw=x.measureText(t).width+56;rr(x,bx,470,bw,70,35);x.fillStyle=t==="GitHub"?"rgba(255,255,255,.12)":"#ece8e1";x.fill();x.fillStyle=t==="GitHub"?"#fff":"#0b0c0f";x.fillText(t,bx+28,506);bx+=bw+16});
    });
    const g=new THREE.Group();g.position.set(s*9.95,y,zz);g.rotation.y=s===-1?Math.PI/2:-Math.PI/2;
    g.add(mk(new B(w+.06,h+.06,.05),std(0x141518,{roughness:.45,metalness:.5})));   /* slim satin bezel */
    const mat=new THREE.MeshBasicMaterial({map}),sc=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);sc.position.z=.026;sc.userData.tv=i;g.add(sc);
    g.add(mk(new B(.5,.28,.06),std(0x18191c),0,0,-.06));
    const halo=new THREE.Mesh(new THREE.PlaneGeometry(w+.34,h+.34),new THREE.MeshBasicMaterial({map:poolT,color:0xffe3c2,transparent:true,opacity:.07,blending:THREE.AdditiveBlending,depthWrite:false}));halo.position.z=-.075;g.add(halo);   /* faint warm wash on the wall */
    g.add(mk(new THREE.SphereGeometry(.011,8,8),glow(0xd4a86a),w/2-.05,-(h/2+.018),.026));
    S3.add(g);tvs.push({g,screen:sc,mat,i,k:0,gp:[y,zz],bs:1});
  });
  Object.assign(car,{s,z0,dir,w});
  /* the carousel pager under the centred TV: a dot per project and a short instruction */
  const lab=new THREE.Mesh(new THREE.PlaneGeometry(1,.16),new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,map:tex(1024,164,(x,W,H)=>{const n=tvs.length,f=car.f,gap=34;let px=W/2-((n-1)*gap+26)/2;
    for(let k=0;k<n;k++){const on=k===f,ww=on?40:12;x.fillStyle=on?"#d4a86a":"rgba(236,232,225,.32)";rr(x,px,26,ww,12,6);x.fill();px+=ww+gap-12}
    x.font="500 40px "+FB;x.textAlign="center";x.textBaseline="middle";x.fillStyle="rgba(236,232,225,.78)";
    x.fillText(L("Swipe  ·  Tap the screen to open","החליקו  ·  הקישו על המסך לפתיחה"),W/2,112,W-40)})}));
  lab.rotation.y=s===-1?Math.PI/2:-Math.PI/2;lab.visible=false;S3.add(lab);car.lab=lab;
}
function wrapT(x,t,px,py,mw,lh){let ln="",y=py;const al=x.textAlign;if(HE){x.textAlign="right";px+=mw}   /* Hebrew: right-aligned */
  for(const w of t.split(" ")){const t2=ln?ln+" "+w:w;if(x.measureText(t2).width>mw){x.fillText(ln,px,y);y+=lh;ln=w}else ln=t2}x.fillText(ln,px,y);x.textAlign=al;return y+lh}
/* Left wall: every logo is its own framed picture, hung directly on the wall */
function buildLogoWall(s,z0,list,accent,far){
  const d0=s===-1?1:-1,dir=far?-d0:d0,zw=z0+dir*3.5,X=u=>s*(10.05-u),ry=dir===1?Math.PI:0,fm=std(0x18191c,{metalness:.4,roughness:.5});   /* far: the wall at the other end of the TV row (mirrors this one) */
  list.forEach((k,i)=>{
    const col=i%4,row=i/4|0,u=.38+col*.6,y=3.05-row*.6,c=LCOL[k],lg=LOGO[k],w=lg[0],h=lg[1],d=lg[2];
    const map=tex(256,256,(x,W,H)=>{
      const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,"#19191c");g.addColorStop(1,"#0f1012");x.fillStyle=g;x.fillRect(0,0,W,H);
      const rg=x.createRadialGradient(W/2,H/2,8,W/2,H/2,W*.6);rg.addColorStop(0,c+"1c");rg.addColorStop(1,c+"00");x.fillStyle=rg;x.fillRect(0,0,W,H);
      x.strokeStyle="#d4a86a55";x.lineWidth=2;x.strokeRect(12,12,W-24,H-24);
      const sc=120/Math.max(w,h);x.save();x.shadowColor=c;x.shadowBlur=10;x.translate(W/2-w*sc/2,H/2-h*sc/2);x.scale(sc,sc);x.fillStyle=c;x.fill(new Path2D(d));x.restore()});
    S3.add(mk(new B(.5,.5,.035),fm,X(u),y,zw-dir*.0175));
    const pic=new THREE.Mesh(new THREE.PlaneGeometry(.44,.44),new THREE.MeshBasicMaterial({map}));pic.position.set(X(u),y,zw-dir*.04);pic.rotation.y=ry;S3.add(pic)});
}

/* About room, right wall: a window onto a futuristic city with parks and trees */
function cityTex(x,W,H){
  let sd=11;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
  const sg=x.createLinearGradient(0,0,0,H*.82);[[0,"#07080b"],[.5,"#151821"],[.82,"#3b3036"],[1,"#a8705a"]].forEach(a=>sg.addColorStop(a[0],a[1]));x.fillStyle=sg;x.fillRect(0,0,W,H);
  for(let i=0;i<170;i++){x.fillStyle="rgba(255,255,255,"+(.2+rnd()*.7).toFixed(2)+")";x.fillRect(rnd()*W,rnd()*H*.55,1+rnd()*2,1+rnd()*2)}
  const mg=x.createRadialGradient(W*.82,H*.2,6,W*.82,H*.2,150);mg.addColorStop(0,"rgba(255,245,220,.95)");mg.addColorStop(.3,"rgba(255,245,220,.35)");mg.addColorStop(1,"rgba(255,245,220,0)");x.fillStyle=mg;x.fillRect(W*.5,0,W*.5,H*.6);
  x.fillStyle="#fff6df";x.beginPath();x.arc(W*.82,H*.2,40,0,7);x.fill();
  const layer=(base,mnH,mxH,mnW,mxW,fill,neon,wins)=>{let px=-20;while(px<W){const w=mnW+rnd()*(mxW-mnW),h=mnH+rnd()*(mxH-mnH);x.fillStyle=fill;x.fillRect(px,base-h,w,h+H);
    if(neon&&rnd()<.55){x.fillStyle=rnd()<.5?"rgba(255,214,160,.5)":"rgba(220,225,235,.35)";x.fillRect(px,base-h,2,h)}
    if(wins)for(let wy=base-h+10;wy<base-6;wy+=12)for(let wx=px+5;wx<px+w-5;wx+=9)if(rnd()<.35){x.fillStyle=rnd()<.75?"rgba(255,200,130,.7)":"rgba(220,228,240,.55)";x.fillRect(wx,wy,4,6)}
    if(rnd()<.25){x.strokeStyle="rgba(200,200,205,.4)";x.lineWidth=2;x.beginPath();x.moveTo(px+w/2,base-h);x.lineTo(px+w/2,base-h-30-rnd()*40);x.stroke();x.fillStyle="#e07a5a";x.beginPath();x.arc(px+w/2,base-h-30,3,0,7);x.fill()}
    if(rnd()<.22){x.fillStyle="#2f4a3a";x.fillRect(px,base-h-8,w,8);for(let tx=px+6;tx<px+w;tx+=14){x.beginPath();x.arc(tx,base-h-12,7,0,7);x.fill()}}
    px+=w+2+rnd()*6}};
  layer(H*.72,90,230,28,62,"#1c1e26",0,0);layer(H*.8,160,380,42,92,"#111318",1,1);
  const hx=W*.3,hw=84,hb=H*.84,ht=H*.78,hg=x.createLinearGradient(hx,hb-ht,hx+hw,hb);hg.addColorStop(0,"#8f9aa8");hg.addColorStop(.5,"#3a4250");hg.addColorStop(1,"#15181e");x.fillStyle=hg;x.fillRect(hx,hb-ht,hw,ht+H);
  x.fillStyle="rgba(255,226,190,.2)";for(let i=0;i<9;i++)x.fillRect(hx+8,hb-ht+30+i*46,hw-16,3);
  x.strokeStyle="rgba(255,214,160,.45)";x.lineWidth=3;x.beginPath();x.ellipse(hx+hw/2,hb-ht*.55,hw*1.1,16,0,0,7);x.stroke();
  x.fillStyle="#e07a5a";x.fillRect(hx+hw/2-1.5,hb-ht-34,3,34);x.beginPath();x.arc(hx+hw/2,hb-ht-34,5,0,7);x.fill();
  x.strokeStyle="rgba(220,210,195,.3)";x.lineWidth=3;x.beginPath();x.moveTo(0,H*.56);x.lineTo(W,H*.56);x.stroke();
  for(let i=0;i<7;i++){x.fillStyle="rgba(255,205,140,.8)";x.fillRect(W*.5+i*44,H*.535,38,16)}
  [["#ffe0b8",0],["#e8ecf2",1],["#ffcf8a",2]].forEach(a=>{for(let i=0;i<5;i++){const lx=rnd()*W,ly=H*(.2+rnd()*.32),ll=50+rnd()*110,lg=x.createLinearGradient(lx,ly,lx+ll,ly);lg.addColorStop(0,"rgba(255,255,255,0)");lg.addColorStop(1,a[0]);x.strokeStyle=lg;x.lineWidth=3;x.beginPath();x.moveTo(lx,ly);x.lineTo(lx+ll,ly+(rnd()-.5)*8);x.stroke()}});
  const mi=x.createLinearGradient(0,H*.6,0,H*.88);mi.addColorStop(0,"rgba(255,190,150,0)");mi.addColorStop(1,"rgba(255,190,150,.12)");x.fillStyle=mi;x.fillRect(0,H*.6,W,H*.3);
  const wt=x.createLinearGradient(0,H*.88,0,H);wt.addColorStop(0,"#15181e");wt.addColorStop(1,"#08090c");x.fillStyle=wt;x.fillRect(0,H*.88,W,H*.12);
  for(let i=0;i<60;i++){x.fillStyle=["rgba(255,214,160,.2)","rgba(230,232,238,.12)","rgba(255,200,130,.18)"][i%3];x.fillRect(rnd()*W,H*.89+rnd()*H*.1,2,6+rnd()*14)}
  x.fillStyle="#141a17";x.beginPath();x.moveTo(0,H*.8);x.quadraticCurveTo(W*.18,H*.7,W*.38,H*.92);x.lineTo(W*.38,H);x.lineTo(0,H);x.fill();
  x.fillStyle="#182019";x.beginPath();x.moveTo(W,H*.78);x.quadraticCurveTo(W*.82,H*.72,W*.6,H*.94);x.lineTo(W*.6,H);x.lineTo(W,H);x.fill();
  const qb=(x0,y0,cx,cy,x1,y1,t)=>[(1-t)*(1-t)*x0+2*(1-t)*t*cx+t*t*x1,(1-t)*(1-t)*y0+2*(1-t)*t*cy+t*t*y1];
  const tree=(tx,ty,sz,pine)=>{x.fillStyle="#2c1f14";x.fillRect(tx-sz*.05,ty-sz*.45,sz*.1,sz*.45);
    if(pine){for(let i=0;i<3;i++){const y0=ty-sz*.3-i*sz*.28,w=sz*(.5-i*.1);x.fillStyle=i%2?"#2a3a2f":"#223028";x.beginPath();x.moveTo(tx,y0-sz*.4);x.lineTo(tx-w,y0);x.lineTo(tx+w,y0);x.fill()}}
    else{x.fillStyle="#2e4235";[[0,-.8,.38],[-.28,-.6,.3],[.28,-.6,.3]].forEach(a=>{x.beginPath();x.arc(tx+a[0]*sz,ty+a[1]*sz,a[2]*sz,0,7);x.fill()});x.fillStyle="#3c5444";x.beginPath();x.arc(tx-sz*.1,ty-sz*.9,sz*.18,0,7);x.fill()}};
  [.04,.16,.28,.4,.52,.64,.78,.9].forEach((t,i)=>{const a=qb(0,H*.8,W*.18,H*.7,W*.38,H*.92,t),b=qb(W,H*.78,W*.82,H*.72,W*.6,H*.94,t);tree(a[0],a[1]+8,60+((i*37)%30),i%3===1);tree(b[0],b[1]+8,56+((i*53)%30),i%3===0)});
  const vg=x.createRadialGradient(W/2,H/2,H*.35,W/2,H/2,W*.65);vg.addColorStop(0,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(0,0,0,.5)");x.fillStyle=vg;x.fillRect(0,0,W,H);
}
function buildWindow(s,z0){
  const dir=s===-1?1:-1,zw=z0-dir*3.5,X=u=>s*(10.05-u),ry=dir===1?0:Math.PI,cx=X(1.15),cy=1.95,ww=1.4,wh=1.85,zi=d=>zw+dir*d;
  const view=new THREE.Mesh(new THREE.PlaneGeometry(ww,wh),new THREE.MeshBasicMaterial({map:tex(840,1100,cityTex)}));view.position.set(cx,cy,zi(.02));view.rotation.y=ry;S3.add(view);
  const fm=std(0x18191c,{metalness:.5,roughness:.4}),tr=std(0x2e2f33,{roughness:.6}),add=(w,h,d,x,y,z,m)=>S3.add(mk(new B(w,h,d),m,x,y,z));
  /* inner frame with mullions */
  add(.06,wh+.12,.1,cx-ww/2-.03,cy,zi(.05),fm);add(.06,wh+.12,.1,cx+ww/2+.03,cy,zi(.05),fm);add(ww+.12,.06,.1,cx,cy+wh/2+.03,zi(.05),fm);add(ww+.12,.06,.1,cx,cy-wh/2-.03,zi(.05),fm);
  add(.045,wh,.08,cx,cy,zi(.05),fm);add(ww,.04,.08,cx,cy+wh*.14,zi(.05),fm);
  /* painted trim (architrave) flush with the wall, and a slim sill */
  add(.12,wh+.4,.03,cx-ww/2-.12,cy,zi(.015),tr);add(.12,wh+.4,.03,cx+ww/2+.12,cy,zi(.015),tr);add(ww+.4,.12,.03,cx,cy+wh/2+.2,zi(.015),tr);
  add(ww+.34,.035,.1,cx,cy-wh/2-.1,zi(.05),tr);add(ww+.3,.12,.025,cx,cy-wh/2-.18,zi(.012),tr);
  /* curtains on a brass rod */
  const ct=tex(128,256,(x,W,H)=>{for(let i=0;i<W;i+=8){const g=x.createLinearGradient(i,0,i+8,0);g.addColorStop(0,"#26231f");g.addColorStop(.5,"#47413a");g.addColorStop(1,"#26231f");x.fillStyle=g;x.fillRect(i,0,8,H)}});
  const cm=new THREE.MeshStandardMaterial({map:ct,roughness:.9});
  [-1,1].forEach(k=>{add(.32,2.9,.07,cx+k*(ww/2+.24),1.55,zi(.2),cm);S3.add(mk(new THREE.SphereGeometry(.04,10,8),std(0xc8a45a,{metalness:.7,roughness:.35}),cx+k*(ww/2+.5),3.05,zi(.2)))});
  const rod=mk(new THREE.CylinderGeometry(.016,.016,ww+1.0,10),std(0xc8a45a,{metalness:.7,roughness:.35}),cx,3.05,zi(.2));rod.rotation.z=Math.PI/2;S3.add(rod);
  /* glass sheen, moonlight on the floor and a cool spill of light */
  const gl=new THREE.Mesh(new THREE.PlaneGeometry(ww,wh),new THREE.MeshBasicMaterial({map:tex(256,256,(x,W,H)=>{const g=x.createLinearGradient(0,H,W,0);g.addColorStop(0,"rgba(255,255,255,0)");g.addColorStop(.45,"rgba(255,255,255,0)");g.addColorStop(.52,"rgba(190,225,255,.12)");g.addColorStop(.64,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(0,0,W,H)}),transparent:true,depthWrite:false}));
  gl.position.set(cx,cy,zi(.1));gl.rotation.y=ry;S3.add(gl);
  pool(cx,zi(1.4),1.9,2.8,0xc8d2e4,.12);
  const wl=new THREE.PointLight(0xc8d2e4,.45,5);wl.position.set(cx,cy,zi(1));S3.add(wl);
  const leaf=[0x3f5a48,0x4c6a52,0x34483b],pot=std(0x2a2b2f,{roughness:.6});
  const bush=(px,py,pz,k)=>{const g=new THREE.Group();g.position.set(px,py,pz);S3.add(g);g.add(mk(new THREE.CylinderGeometry(.16*k,.11*k,.3*k,18),pot,0,.15*k,0));
    for(let i=0;i<9;i++){const a=i*2.1,r=.09*k*(1+i%3);g.add(mk(new THREE.SphereGeometry(.12*k,10,8),std(leaf[i%3],{roughness:.6}),Math.cos(a)*r,.38*k+(i%4)*.06,Math.sin(a)*r))}};
}

/* About room: a big TV with the About content, and a desk setup below it */
let aboutTex=null,aboutTexP=null;const lay={};const phImg=new Image();phImg.onload=()=>{aboutTex&&aboutTex.redraw();aboutTexP&&aboutTexP.redraw()};phImg.src=PHOTO;
function drawAbout(x,W,H){
  x.fillStyle="#111214";x.fillRect(0,0,W,H);
  const gr=x.createRadialGradient(W*.16,H*.4,10,W*.16,H*.4,W*.45);gr.addColorStop(0,"rgba(217,160,102,.12)");gr.addColorStop(1,"rgba(17,18,20,0)");x.fillStyle=gr;x.fillRect(0,0,W,H);
  x.fillStyle="rgba(255,255,255,.07)";x.fillRect(780,70,2,H-140);   /* hairline between portrait and text */
  const cx=390,cy=285,r=205;
  x.beginPath();x.arc(cx,cy,r+9,0,7);x.strokeStyle="#d4a86a";x.lineWidth=3;x.stroke();   /* fine brass ring, no rainbow */
  x.save();x.beginPath();x.arc(cx,cy,r,0,7);x.clip();if(phImg.complete&&phImg.naturalWidth)x.drawImage(phImg,cx-r,cy-r,2*r,2*r);else{x.fillStyle="#1c1d20";x.fillRect(cx-r,cy-r,2*r,2*r)}x.restore();
  txt(x,L("Gil Shwartz","גיל שוורץ"),cx,572,78,"#efebe4");x.font="500 30px "+FM;x.fillStyle="#d4a86a";x.textAlign="center";x.fillText(L("DEVOPS ENGINEER","מהנדס DEVOPS"),cx,636);
  x.font="500 30px "+FB;x.textAlign="left";
  [aboutTags.slice(0,Math.ceil(aboutTags.length/2)),aboutTags.slice(Math.ceil(aboutTags.length/2))].forEach((row,ri)=>{const ws=row.map(t=>x.measureText(t).width+44),tot=ws.reduce((a,b)=>a+b+14,-14);let bx=cx-tot/2;
    row.forEach((t,k)=>{rr(x,bx,712+ri*70,ws[k],52,26);x.strokeStyle="rgba(255,255,255,.2)";x.lineWidth=2;x.stroke();x.fillStyle="#d9d4cc";x.textBaseline="middle";x.fillText(t,bx+22,739+ri*70);bx+=ws[k]+14})});
  const tx=860,tw=W-tx-100;x.textAlign="left";x.textBaseline="middle";
  x.font="500 30px "+FM;x.fillStyle="#d4a86a";if(HE){x.textAlign="right";x.fillText("01  ·  אודות",tx+tw,82);x.textAlign="left"}else x.fillText(L("01  ·  ABOUT","01  ·  אודות"),tx,82);
  x.font="400 50px "+FB;x.fillStyle="#cfcac2";let y=170;aboutP.forEach(t=>{y=wrapT(x,t,tx,y,tw,66)+18});
}
/* the upright About screen for portrait phones: photo and name across the top, the tool chips, then the About text, sized to fit */
function drawAboutP(x,W,H){
  x.fillStyle="#111214";x.fillRect(0,0,W,H);
  const gr=x.createRadialGradient(W*.2,H*.1,10,W*.2,H*.1,W*.9);gr.addColorStop(0,"rgba(217,160,102,.13)");gr.addColorStop(1,"rgba(17,18,20,0)");x.fillStyle=gr;x.fillRect(0,0,W,H);
  const P=84,r=118,cx=HE?W-P-r:P+r,cy=P+r,tx=HE?W-P-2*r-48:P+2*r+48;
  x.beginPath();x.arc(cx,cy,r+8,0,7);x.strokeStyle="#d4a86a";x.lineWidth=3;x.stroke();
  x.save();x.beginPath();x.arc(cx,cy,r,0,7);x.clip();if(phImg.complete&&phImg.naturalWidth)x.drawImage(phImg,cx-r,cy-r,2*r,2*r);else{x.fillStyle="#1c1d20";x.fillRect(cx-r,cy-r,2*r,2*r)}x.restore();
  x.textAlign=HE?"right":"left";x.textBaseline="alphabetic";x.font="700 80px "+FD;x.fillStyle="#efebe4";x.fillText(L("Gil Shwartz","גיל שוורץ"),tx,cy+6,W-P-2*r-140);
  x.font="500 30px "+FM;x.fillStyle="#d4a86a";x.fillText(L("DEVOPS ENGINEER","מהנדס DEVOPS"),tx,cy+62);
  x.fillStyle="rgba(255,255,255,.08)";x.fillRect(P,cy+r+46,W-2*P,2);
  /* tool chips: one centred row, or two when they do not fit */
  const tags=aboutTags;x.font="500 32px "+FB;x.textBaseline="middle";x.textAlign="left";
  const cw=t=>x.measureText(t).width+44,rowsOf=tags.reduce((a,t)=>a+cw(t)+14,-14)>W-2*P?[tags.slice(0,Math.ceil(tags.length/2)),tags.slice(Math.ceil(tags.length/2))]:[tags];
  let y=cy+r+96;rowsOf.forEach(row=>{const tot=row.reduce((a,t)=>a+cw(t)+14,-14);let bx=W/2-tot/2;row.forEach(t=>{const w=cw(t);rr(x,bx,y,w,56,28);x.strokeStyle="rgba(255,255,255,.22)";x.lineWidth=2;x.stroke();x.fillStyle="#d9d4cc";x.fillText(t,bx+22,y+29);bx+=w+14});y+=70});
  /* the text: the largest size that fits the space left */
  const top=y+44,mw=W-2*P;let fs=48;const lines=f=>{x.font="400 "+f+"px "+FB;let n=0;aboutP.forEach(t=>{let ln="";n++;for(const w of t.split(" ")){const t2=ln?ln+" "+w:w;if(x.measureText(t2).width>mw&&ln){n++;ln=w}else ln=t2}});return n};
  while(fs>30&&top+lines(fs)*fs*1.36+(aboutP.length-1)*fs*.5>H-P+fs*.4)fs-=2;
  x.font="400 "+fs+"px "+FB;x.fillStyle="#cfcac2";x.textAlign="left";x.textBaseline="alphabetic";let ty=top+fs;aboutP.forEach(t=>{ty=wrapT(x,t,P,ty,mw,Math.round(fs*1.36))+fs*.5});
}
function buildAbout(s,z0){
  const X=u=>s*(10.05-u),f=-s,Z=z0,W=6.2,H=2.3;
  aboutTex=tex(2400,890,drawAbout);
  const g=new THREE.Group();g.position.set(X(.1),2.22,Z);g.rotation.y=s===-1?Math.PI/2:-Math.PI/2;
  /* two screens on the same mount: the wide one, and an upright one for portrait phones (see layRooms) */
  const tvSet=(W,H,map)=>{const t=new THREE.Group();t.add(mk(new B(W+.08,H+.08,.06),std(0x141518,{roughness:.45,metalness:.5})));
    const sc=new THREE.Mesh(new THREE.PlaneGeometry(W,H),new THREE.MeshBasicMaterial({map}));sc.position.z=.032;t.add(sc);
    t.add(mk(new B(Math.min(1.4,W*.5),.7,.06),std(0x18191c),0,0,-.07));
    const halo=new THREE.Mesh(new THREE.PlaneGeometry(W+.8,H+.8),new THREE.MeshBasicMaterial({color:0xd9a066,transparent:true,opacity:.07,blending:THREE.AdditiveBlending,depthWrite:false}));halo.position.z=-.085;t.add(halo);
    t.add(mk(new THREE.SphereGeometry(.013,8,8),glow(0xd4a86a),W/2-.06,-(H/2+.03),.033));g.add(t);return t};
  aboutTexP=tex(1100,1244,drawAboutP);lay.aL=tvSet(W,H,aboutTex);lay.aP=tvSet(2.3,2.6,aboutTexP);lay.aP.position.y=-.02;lay.aP.visible=false;S3.add(g);
  const wood=std(0x3f2e23,{roughness:.5}),dark=std(0x1c1d21,{roughness:.6,metalness:.3}),metal=std(0x2a2b2f,{roughness:.4,metalness:.7});
  const add=(w,h,d,u,y,dz,m)=>{const o=mk(new B(w,h,d),m,X(u),y,Z+dz);S3.add(o);return o};
  add(.85,.06,3.4,.62,.76,0,wood);
  [[-1.65,.25],[-1.65,.98],[1.65,.25],[1.65,.98]].forEach(([dz,u])=>add(.06,.73,.06,u,.365,dz,metal));
  add(.03,.5,3.2,.24,.45,0,dark);add(.7,.55,.6,.64,.42,1.15,dark);add(.4,.46,.2,.64,.25,-1.15,dark);add(.01,.03,.03,.845,.4,-1.15,glow(0xd4a86a));
  add(.34,.02,.48,.7,.79,-.1,metal);add(.26,.004,.34,.72,.802,-.1,dark);
  const ls=new THREE.Group();ls.position.set(X(.53),.8,Z-.1);ls.rotation.z=-s*.28;ls.add(mk(new B(.014,.3,.48),metal,0,.15,0));
  const scr=mk(new THREE.PlaneGeometry(.44,.27),new THREE.MeshBasicMaterial({map:tex(320,196,(x,W2,H2)=>{x.fillStyle="#111214";x.fillRect(0,0,W2,H2);x.font="500 20px "+FM;x.textBaseline="top";x.fillStyle="#d4a86a";["$ kubectl get pods","$ terraform apply","✓ pipeline passed","$ _"].forEach((l,i)=>x.fillText(l,14,16+i*34))})}),f*.0085,.155,0);
  scr.rotation.y=f===1?Math.PI/2:-Math.PI/2;ls.add(scr);S3.add(ls);
  add(.28,.006,.24,.95,.793,.55,dark);add(.07,.03,.11,.95,.81,.55,metal);
  S3.add(mk(new THREE.CylinderGeometry(.04,.036,.09,16),std(0xd9cfc0),X(.9),.835,Z-.8));
  add(.2,.03,.28,.42,.805,.8,std(0x3a4048,{roughness:.8}));add(.19,.03,.27,.42,.835,.8,std(0x5a4034,{roughness:.8}));
  const lamp=new THREE.Group();lamp.position.set(X(.4),.79,Z+1.35);S3.add(lamp);
  lamp.add(mk(new THREE.CylinderGeometry(.07,.08,.02,20),metal,0,0,0),mk(new B(.012,.3,.012),metal,0,.16,0),mk(new THREE.CylinderGeometry(.03,.085,.1,18,1,true),std(0xe9dfcf,{side:THREE.DoubleSide}),0,.34,0),mk(new THREE.CircleGeometry(.075,18),glow(0xffe2a8),0,.289,0));lamp.children[3].rotation.x=Math.PI/2;
  
  const hp=new THREE.Group();hp.position.set(X(.42),.79,Z-1.35);S3.add(hp);
  hp.add(mk(new THREE.CylinderGeometry(.05,.055,.015,16),metal,0,0,0),mk(new THREE.CylinderGeometry(.01,.01,.22,8),metal,0,.11,0));
  const band=mk(new THREE.TorusGeometry(.085,.012,8,24,Math.PI),std(0x18191c),0,.2,0);band.rotation.y=Math.PI/2;hp.add(band);
  [-1,1].forEach(k=>{const cup=mk(new THREE.CylinderGeometry(.04,.04,.03,16),std(0xd9cfc0),0,.2,k*.085);cup.rotation.x=Math.PI/2;hp.add(cup)});
  const pl=new THREE.Group();pl.position.set(X(.85),.79,Z+.2);S3.add(pl);pl.add(mk(new THREE.CylinderGeometry(.07,.055,.12,16),std(0xd8d2c4),0,.06,0));
  [[0,.2,0,.09],[.05,.17,.03,.07],[-.05,.18,-.03,.07]].forEach(([a,b,c2,r])=>pl.add(mk(new THREE.SphereGeometry(r,10,10),std(0x34493c,{roughness:.8}),a,b,c2)));
  const ch=new THREE.Group();ch.position.set(X(1.7),0,Z+.1);S3.add(ch);const cm=std(0x232428,{roughness:.7});
  ch.add(mk(new THREE.CylinderGeometry(.27,.27,.07,24),cm,0,.5,0),mk(new B(.06,.5,.44),cm,f*.27,.8,0),mk(new B(.062,.12,.3),std(0x3a3d45),f*.27,.92,0),mk(new THREE.CylinderGeometry(.03,.03,.4,12),metal,0,.27,0));
  for(let k=0;k<5;k++){const a=k*Math.PI*2/5,b=mk(new B(.3,.03,.05),metal,Math.cos(a)*.15,.06,Math.sin(a)*.15);b.rotation.y=-a;ch.add(b)}
  buildWindow(s,z0);buildLogoWall(s,z0,ABOUT_LOGOS,"#d9a066");rug(X(1.2),Z,0xd9a066);const l=new THREE.PointLight(0xffe2c4,.85,9);l.position.set(X(2.4),2.9,Z);S3.add(l);
}
/* Education room: a study with a teaching board, display books, framed course cards and a reading corner */
const BKC=[0x2a2d33,0x3a3530,0x2f3a36,0x4a3430,0x5a4a32,0x24262a,0x3a4048,0x4a3b2d,0x343a3a,0x6b5a40];   /* muted cloth spines */
let boardTex=null,boardTexP=null;
function drawBoard(x,W,H){
  let sd=5;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
  const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,"#202225");g.addColorStop(1,"#16171a");x.fillStyle=g;x.fillRect(0,0,W,H);   /* slate */
  for(let i=0;i<9;i++){x.fillStyle="rgba(255,255,255,"+(.018+rnd()*.02)+")";x.beginPath();x.ellipse(rnd()*W,rnd()*H,120+rnd()*260,30+rnd()*60,rnd()*3,0,7);x.fill()}
  for(let i=0;i<500;i++){x.fillStyle="rgba(255,255,255,"+(rnd()*.05)+")";x.fillRect(rnd()*W,rnd()*H,1+rnd()*2,1)}
  const CH="Caveat,'Amatic SC','Segoe Print','Bradley Hand',cursive",wob=()=>(rnd()-.5)*3;
  const line=(x1,y1,x2,y2,col,w)=>{x.strokeStyle=col;x.lineWidth=w||5;x.lineCap="round";x.beginPath();x.moveTo(x1,y1);for(let i=1;i<=8;i++)x.lineTo(x1+(x2-x1)*i/8+wob(),y1+(y2-y1)*i/8+wob());x.stroke()};
  const rect=(a,b,w,h,col)=>{line(a,b,a+w,b,col);line(a+w,b,a+w,b+h,col);line(a+w,b+h,a,b+h,col);line(a,b+h,a,b,col)};
  x.shadowColor="rgba(255,255,255,.35)";x.shadowBlur=3;x.textBaseline="middle";x.textAlign="left";
  x.font="700 128px "+CH;x.fillStyle="#efe9dd";x.fillText(L("Education","השכלה"),70,100);
  line(70,170,560,166,"#d4a86a",6);line(70,184,430,182,"#d4a86a",4);
  x.strokeStyle="#efe9dd";x.lineWidth=5;x.beginPath();x.moveTo(690,70);x.lineTo(770,40);x.lineTo(850,70);x.lineTo(770,100);x.closePath();x.stroke();
  x.beginPath();x.moveTo(720,86);x.lineTo(720,118);x.quadraticCurveTo(770,138,820,118);x.lineTo(820,86);x.stroke();line(850,70,850,120,"#d4a86a",5);
  const pt=W<H*1.6;   /* portrait board: an upright timeline, one row per period (the notes stay in the side panel) */
  x.font="600 "+(pt?46:52)+"px "+CH;x.fillStyle="#b9b2a6";x.fillText(L("DevOps and cyber, step by step","DevOps וסייבר, צעד אחר צעד"),pt?70:900,pt?238:100,pt?W-140:W-940);
  const cols=education.slice().reverse().map(e=>({c:e.color,y:e.years,i:e.school,t:e.credentials[0].title,n:e.board}));   /* oldest on the left (src/content/education.js) */
  if(pt){const y0=290,gap=26,rh=(H-y0-50-gap*(cols.length-1))/cols.length,fitF=(t,f,w,min)=>{x.font="700 "+f+"px "+CH;while(x.measureText(t).width>w&&f>min){f-=2;x.font="700 "+f+"px "+CH}};
    cols.forEach((c,k)=>{const y=y0+k*(rh+gap),yw=330;rect(70,y,W-140,rh,c.c);
      fitF(c.y,72,yw-40,40);x.fillStyle=c.c;x.fillText(c.y,100,y+rh/2,yw-40);
      line(70+yw,y+22,70+yw,y+rh-22,c.c,3);
      const tx=100+yw,tw=W-140-yw-60;fitF(c.i,58,tw,34);x.fillStyle="#efe9dd";x.fillText(c.i,tx,y+rh*.36,tw);
      x.font="600 44px "+CH;x.fillStyle="#d6d0c4";x.fillText(c.t,tx,y+rh*.72,tw);
      if(k<cols.length-1){const ax=70+yw/2,ay=y+rh+4;line(ax,ay,ax,ay+gap-8,"#efe9dd",4)}});
    return}
  cols.forEach((c,k)=>{const cx=70+k*445,cy=230,cw=390,ch=530,p=26,mw=cw-2*p;rect(cx,cy,cw,ch,c.c);
    let ys=88;x.font="700 "+ys+"px "+CH;while(x.measureText(c.y).width>mw&&ys>50){ys-=2;x.font="700 "+ys+"px "+CH}
    x.fillStyle=c.c;x.fillText(c.y,cx+p,cy+70);
    let fs=60;x.font="700 "+fs+"px "+CH;while(x.measureText(c.i).width>mw&&fs>34){fs-=2;x.font="700 "+fs+"px "+CH}
    x.fillStyle="#efe9dd";x.fillText(c.i,cx+p,cy+150,mw);
    x.font="600 46px "+CH;x.fillStyle="#e3ddd2";let ln="",ly=cy+210;c.t.split(" ").forEach(w=>{const t2=ln?ln+" "+w:w;if(x.measureText(t2).width>mw&&ln){x.fillText(ln,cx+p,ly);ly+=48;ln=w}else ln=t2});x.fillText(ln,cx+p,ly);
    line(cx+p,ly+34,cx+cw-p,ly+32,c.c,3);
    x.font="600 36px "+CH;x.fillStyle="#b9b2a6";c.n.forEach((t,j)=>x.fillText("- "+t,cx+p,ly+84+j*46,mw));
    if(k<3){const ax=cx+cw+6,ay=cy+ch/2;line(ax,ay,ax+46,ay,"#efe9dd",5);line(ax+28,ay-16,ax+46,ay,"#efe9dd",5);line(ax+28,ay+16,ax+46,ay,"#efe9dd",5)}});
}
function coverTex(t,sub,yr,col,acc){return tex(256,352,(x,W,H)=>{
  const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,col);g.addColorStop(1,"#0b0f1a");x.fillStyle=g;x.fillRect(0,0,W,H);
  x.strokeStyle=acc;x.lineWidth=3;x.strokeRect(14,14,W-28,H-28);x.lineWidth=1;x.strokeRect(22,22,W-44,H-44);
  x.textAlign="center";x.textBaseline="middle";x.fillStyle=acc;x.font="500 15px "+FB;x.fillText(sub.toUpperCase(),W/2,48,W-60);x.fillRect(W/2-24,66,48,3);
  let fs=40,L=[t];const ws=t.split(" ");
  const fit=()=>{x.font="700 "+fs+"px "+FD;L=[];let ln="";ws.forEach(w=>{const t2=ln?ln+" "+w:w;if(x.measureText(t2).width>W-64&&ln){L.push(ln);ln=w}else ln=t2});L.push(ln)};
  fit();while((L.length>3||Math.max(...L.map(l=>x.measureText(l).width))>W-64)&&fs>20){fs-=2;fit()}
  x.fillStyle="#f4efe3";L.forEach((l,k)=>x.fillText(l,W/2,H*.46+(k-(L.length-1)/2)*fs*1.2,W-64));
  x.fillStyle=acc;x.beginPath();x.moveTo(W/2,H-86);x.lineTo(W/2+8,H-78);x.lineTo(W/2,H-70);x.lineTo(W/2-8,H-78);x.fill();
  x.font="500 20px "+FB;x.fillText(yr,W/2,H-46)})}
function buildEducation(s,z0){
  const X=u=>s*(10.05-u),ry=s===-1?Math.PI/2:-Math.PI/2,wood=std(0x2f2620,{roughness:.6}),woodL=std(0x43372d,{roughness:.55}),brass=std(0xd4a86a,{metalness:.8,roughness:.32});   /* smoked oak, brass */
  let sd=3;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
  /* floor, rug, trim, ceiling lights */
  const woodDraw=(x,W,H)=>{for(let r=0;r<8;r++){const y=r*64;x.fillStyle="hsl(28,13%,"+(14+rnd()*6)+"%)";x.fillRect(0,y,W,64);for(let k=0;k<3;k++){x.fillStyle="rgba(0,0,0,.18)";x.fillRect(rnd()*W,y,2,64)}
    for(let k=0;k<14;k++){x.strokeStyle="rgba(255,230,200,"+(.02+rnd()*.035)+")";x.lineWidth=1;x.beginPath();x.moveTo(0,y+rnd()*64);x.lineTo(W,y+rnd()*64);x.stroke()}x.fillStyle="rgba(0,0,0,.35)";x.fillRect(0,y,W,2)}};
  const fl2=new THREE.Mesh(new THREE.PlaneGeometry(6.96,6.96),new THREE.MeshStandardMaterial({map:tex(512,512,woodDraw),roughness:.6,metalness:.05}));fl2.rotation.x=-Math.PI/2;fl2.position.set(X(3.5),.012,z0);S3.add(fl2);
  [[.05,.12,6.9,X(.03),3.5,z0],[6.9,.12,.05,X(3.5),3.5,z0-3.47],[6.9,.12,.05,X(3.5),3.5,z0+3.47]].forEach(a=>S3.add(mk(new B(a[0],a[1],a[2]),brass,a[3],a[4],a[5])));
  [-1,1].forEach(k=>S3.add(mk(new B(6.9,.9,.03),std(0x1c1e20,{roughness:.8}),X(3.5),.45,z0+k*3.485),mk(new B(6.9,.03,.05),brass,X(3.5),.92,z0+k*3.47)));
  const rg=(w,h,c,y)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),std(c,{roughness:.95}));m.rotation.x=-Math.PI/2;m.position.set(X(3.1),y,z0);S3.add(m)};rg(2.7,3.7,0x1a1a1c,.016);rg(2.56,3.56,0x29292b,.018);
  lay.eSl=[-.9,.9].map(k=>{const g=new THREE.Group(),m=glow(0xfff1e0),c=new THREE.Mesh(new THREE.CylinderGeometry(.022,.022,1,12,1,true),m),a=new THREE.Mesh(new THREE.SphereGeometry(.022,12,8),m),b=a.clone();c.rotation.x=Math.PI/2;g.add(c,a,b);g.position.set(X(2.4+k),3.585,z0);
    g.setLen=l=>{c.scale.y=l;a.position.z=l/2;b.position.z=-l/2};g.setLen(5.2);g.u=2.4+k;S3.add(g);return g});   /* two slim slot lights, round-ended tubes (layRooms hides them on portrait phones) */
  const wl=new THREE.PointLight(0xffe2b0,.8,9);wl.position.set(X(2.4),3.2,z0);S3.add(wl);pool(X(2.4),z0,5.2,5.2,0xffe6c0,.22);
  /* teaching board on the back wall */
  boardTex=tex(1840,800,drawBoard);if(document.fonts)["700 60px Caveat","600 40px Caveat"].forEach(f=>document.fonts.load(f).then(()=>boardTex.redraw()));
  const bg=new THREE.Group();bg.position.set(X(.1),2.25,z0);bg.rotation.y=ry;S3.add(bg);
  const fr=std(0x3a2a1f,{roughness:.5});
  bg.add(mk(new B(4.8,.1,.1),fr,0,1.05,0),mk(new B(4.8,.1,.1),fr,0,-1.05,0),mk(new B(.1,2.2,.1),fr,-2.35,0,0),mk(new B(.1,2.2,.1),fr,2.35,0,0));
  bg.add(mk(new THREE.PlaneGeometry(4.6,2),new THREE.MeshBasicMaterial({map:boardTex,color:0xe6e6e6}),0,0,.03));
  bg.add(mk(new B(4.6,.05,.16),fr,0,-1.12,.07));
  [[0xf4f1e6,-1.4],[0xd9b47a,-1.25],[0xb4bcc6,-1.1],[0xc9b9a8,-.95]].forEach(a=>{const c=mk(new THREE.CylinderGeometry(.009,.009,.1,8),std(a[0],{roughness:.9}),a[1],-1.077,.07);c.rotation.z=Math.PI/2;bg.add(c)});
  bg.add(mk(new B(.2,.05,.08),std(0x2a2a2a,{roughness:.9}),1.3,-1.075,.07),mk(new B(.2,.025,.08),woodL,1.3,-1.04,.07));
  /* the upright board for portrait phones (see layRooms): same frame and tray, timeline layout */
  boardTexP=tex(1250,1100,drawBoard);if(document.fonts)["700 60px Caveat","600 40px Caveat"].forEach(f=>document.fonts.load(f).then(()=>boardTexP.redraw()));
  const bp=new THREE.Group(),BW=2.5,BH=2.2;bp.position.copy(bg.position);bp.rotation.y=ry;bp.visible=false;S3.add(bp);
  bp.add(mk(new B(BW+.2,.1,.1),fr,0,BH/2+.05,0),mk(new B(BW+.2,.1,.1),fr,0,-BH/2-.05,0),mk(new B(.1,BH+.2,.1),fr,-BW/2-.05,0,0),mk(new B(.1,BH+.2,.1),fr,BW/2+.05,0,0));
  bp.add(mk(new THREE.PlaneGeometry(BW,BH),new THREE.MeshBasicMaterial({map:boardTexP,color:0xe6e6e6}),0,0,.03),mk(new B(BW,.05,.16),fr,0,-BH/2-.12,.07));
  lay.eL=bg;lay.eP=bp;
  /* credenza with the display books, globe and banker's lamp */
  S3.add(mk(new B(.5,.7,3.9),wood,X(.3),.35,z0),mk(new B(.56,.04,3.96),woodL,X(.3),.72,z0));
  [-1,0,1].forEach(k=>S3.add(mk(new B(.012,.24,1.1),std(0x3a2a20,{roughness:.5}),X(.56),.4,z0+k*1.3),mk(new B(.016,.025,.22),brass,X(.572),.46,z0+k*1.3)));
  education.flatMap(e=>e.credentials.filter(c=>c.book).map(c=>[c.title,c.bookSub||e.school,c.year,c.book])).forEach((b,i)=>{
    const g=new THREE.Group();g.position.set(X(.3),.95,z0+(i-3)*.5);g.rotation.y=ry;
    const cov=new THREE.MeshBasicMaterial({map:coverTex(b[0],b[1],b[2],b[3],"#d9b66a")}),side=std(parseInt(b[3].slice(1),16),{roughness:.7}),pg=std(0xe9e2d0,{roughness:.9});
    const bk=new THREE.Mesh(new THREE.BoxGeometry(.3,.42,.045),[pg,side,pg,pg,cov,side]);bk.rotation.x=-.14;g.add(bk);S3.add(g)});
  const gt=tex(256,128,(x,W,H)=>{x.fillStyle="#2a3440";x.fillRect(0,0,W,H);x.fillStyle="#6a6450";for(let i=0;i<9;i++){x.beginPath();x.ellipse(rnd()*W,20+rnd()*(H-40),14+rnd()*28,8+rnd()*14,rnd()*3,0,7);x.fill()}});
  const gb=new THREE.Group();gb.position.set(X(.3),.74,z0+1.78);S3.add(gb);
  gb.add(mk(new THREE.CylinderGeometry(.07,.08,.02,20),brass,0,.01,0),mk(new THREE.SphereGeometry(.13,24,16),new THREE.MeshStandardMaterial({map:gt,roughness:.5}),0,.25,0));
  const ga=mk(new THREE.TorusGeometry(.15,.008,8,30,Math.PI),brass,0,.23,0);ga.rotation.z=Math.PI/2-.2;gb.add(ga);
  const bl=new THREE.Group();bl.position.set(X(.3),.74,z0-1.78);S3.add(bl);
  bl.add(mk(new THREE.CylinderGeometry(.07,.08,.03,20),brass,0,.015,0),mk(new THREE.CylinderGeometry(.012,.012,.26,8),brass,0,.15,0),mk(new THREE.SphereGeometry(.11,16,8,0,Math.PI*2,0,Math.PI/2),new THREE.MeshStandardMaterial({color:0x2e3b33,roughness:.4,side:THREE.DoubleSide}),0,.3,0),mk(new THREE.SphereGeometry(.03,10,8),glow(0xfff0b0),0,.29,0));
  /* bookcases either side of the board */
  const bookcase=(z)=>{const g=new THREE.Group();g.position.set(X(.2),0,z);g.rotation.y=ry;S3.add(g);const wd=std(0x3b2a20,{roughness:.6});
    g.add(mk(new B(.04,2.6,.34),wd,-.5,1.3,0),mk(new B(.04,2.6,.34),wd,.5,1.3,0),mk(new B(1.04,2.6,.015),std(0x1a1410,{roughness:.9}),0,1.3,-.17));
    [.06,.68,1.3,1.92,2.54].forEach((y,si)=>{g.add(mk(new B(1.04,.035,.34),wd,0,y,0));if(si>3)return;let px=-.46;const lim=si===1?.1:.44;
      while(px<lim){const w=.05+rnd()*.05,h=.24+rnd()*.17,c=BKC[(rnd()*BKC.length)|0];g.add(mk(new B(w,h,.24),std(c,{roughness:.75}),px+w/2,y+.0175+h/2,0),mk(new B(w+.002,.012,.242),brass,px+w/2,y+.0175+h*.8,0));px+=w+.004}
      if(si===1){g.add(mk(new THREE.CylinderGeometry(.08,.06,.14,16),std(0xd8d2c4,{roughness:.7}),.3,y+.09,0));for(let i=0;i<4;i++)g.add(mk(new THREE.SphereGeometry(.06,10,8),std(0x4c6a52,{roughness:.7}),.3+Math.cos(i*1.6)*.03,y+.2+(i%2)*.04,Math.sin(i*1.6)*.03))}})};
  bookcase(z0-2.85);bookcase(z0+2.85);
  /* framed course cards on the side walls, and a clock */
  const cardTex=(i,c,y,n)=>tex(512,384,(x,W,H)=>{const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,"#f6f1e4");g.addColorStop(1,"#e8dfca");x.fillStyle=g;x.fillRect(0,0,W,H);
    x.strokeStyle="#b08d3c";x.lineWidth=8;x.strokeRect(12,12,W-24,H-24);x.lineWidth=2;x.strokeRect(26,26,W-52,H-52);
    x.textAlign="center";x.textBaseline="middle";x.fillStyle="#6b5b34";x.font="600 24px "+FB;x.fillText(i.toUpperCase(),W/2,72,W-90);x.fillStyle="#b08d3c";x.fillRect(W/2-40,98,80,3);
    let fs=46,L=[c];const ws=c.split(" ");if(ws.length>1&&c.length>16){const m=Math.ceil(ws.length/2);L=[ws.slice(0,m).join(" "),ws.slice(m).join(" ")]}
    x.font="700 "+fs+"px "+FD;while(Math.max(...L.map(l=>x.measureText(l).width))>W-100&&fs>24){fs-=2;x.font="700 "+fs+"px "+FD}
    x.fillStyle="#1d2a3a";L.forEach((l,k)=>x.fillText(l,W/2,190+(k-(L.length-1)/2)*fs*1.15,W-100));
    x.font="500 28px "+FB;x.fillStyle="#6b5b34";x.fillText(y,W/2,292);if(n){x.font="italic 500 22px "+FB;x.fillText(n,W/2,326,W-100)}
    x.fillStyle="#b08d3c";x.beginPath();x.arc(W-86,H-82,30,0,7);x.fill();x.fillStyle="#f6f1e4";x.beginPath();x.arc(W-86,H-82,22,0,7);x.fill();x.fillStyle="#b08d3c";x.font="700 26px "+FD;x.fillText("★",W-86,H-80)});
  const hangCard=(zw,dIn,u,y,map,w,h)=>{S3.add(mk(new B(w+.08,h+.08,.03),std(0x2a1f18,{roughness:.5}),X(u),y,zw+dIn*.015),mk(new B(.4,.02,.06),glow(0xffd9a0),X(u),y+h/2+.1,zw+dIn*.04));
    const pl=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map,color:0xd8d8d8}));pl.position.set(X(u),y,zw+dIn*.034);pl.rotation.y=dIn===1?0:Math.PI;S3.add(pl)};
  const EC=education.flatMap(e=>e.credentials.filter(c=>c.card).map(c=>[e.school,c.title,c.year,c.note?c.note[0].toUpperCase()+c.note.slice(1):""]));
  EC.slice(0,3).forEach((e,i)=>hangCard(z0-3.5,1,1.09+i*.62,1.85,cardTex(e[0],e[1],e[2],e[3]),.54,.405));
  EC.slice(3).forEach((e,i)=>hangCard(z0+3.5,-1,1.09+i*.62,1.85,cardTex(e[0],e[1],e[2],e[3]),.54,.405));
  const ck=tex(256,256,(x,W,H)=>{x.fillStyle="#f3ecdc";x.beginPath();x.arc(128,128,124,0,7);x.fill();x.strokeStyle="#1d2a3a";x.fillStyle="#1d2a3a";for(let i=0;i<12;i++){const a=i*Math.PI/6;x.lineWidth=i%3?3:6;x.beginPath();x.moveTo(128+Math.sin(a)*100,128-Math.cos(a)*100);x.lineTo(128+Math.sin(a)*114,128-Math.cos(a)*114);x.stroke()}
    x.lineCap="round";x.lineWidth=9;x.beginPath();x.moveTo(128,128);x.lineTo(128+Math.sin(-1.05)*60,128-Math.cos(-1.05)*60);x.stroke();x.lineWidth=6;x.beginPath();x.moveTo(128,128);x.lineTo(128+Math.sin(1.05)*88,128-Math.cos(1.05)*88);x.stroke();x.beginPath();x.arc(128,128,8,0,7);x.fill()});
  const cm=new THREE.Mesh(new THREE.CircleGeometry(.25,40),new THREE.MeshBasicMaterial({map:ck,color:0xd8d8d8}));cm.position.set(X(2.33),1.85,z0+3.5-.036);cm.rotation.y=Math.PI;S3.add(cm);
  const cr=mk(new THREE.TorusGeometry(.26,.022,8,40),brass,X(2.33),1.85,z0+3.5-.025);S3.add(cr);
  /* reading corner: armchair, floor lamp and plants */
  const ch=new THREE.Group();ch.position.set(X(2),0,z0-2.5);S3.add(ch);const lt=std(0x3f2b20,{roughness:.6});   /* dark cognac leather */
  ch.add(mk(new B(.75,.2,.75),lt,0,.34,0),mk(new B(.75,.55,.14),lt,0,.7,-.3),mk(new B(.12,.32,.75),lt,-.32,.5,0),mk(new B(.12,.32,.75),lt,.32,.5,0),mk(new B(.62,.1,.6),std(0x4a3426,{roughness:.6}),0,.5,.02));
  [[-.3,-.3],[.3,-.3],[-.3,.3],[.3,.3]].forEach(a=>ch.add(mk(new THREE.CylinderGeometry(.025,.02,.2,8),wood,a[0],.1,a[1])));
  const lx=X(2.0),lz=z0-1.65;
  S3.add(mk(new THREE.CylinderGeometry(.22,.22,.03,24),woodL,lx,.55,lz),mk(new THREE.CylinderGeometry(.03,.03,.52,10),wood,lx,.28,lz),mk(new THREE.CylinderGeometry(.16,.18,.03,24),wood,lx,.02,lz));
  S3.add(mk(new THREE.CylinderGeometry(.05,.06,.02,16),brass,lx,.575,lz),mk(new THREE.CylinderGeometry(.01,.01,.24,8),brass,lx,.7,lz),mk(new THREE.CylinderGeometry(.11,.14,.15,20,1,true),new THREE.MeshBasicMaterial({color:0xffe3b0,side:THREE.DoubleSide,transparent:true,opacity:.85}),lx,.88,lz));pool(lx,lz,2.2,2.2,0xffd7a0,.2);
  const potp=(px,pz,k)=>{const g=new THREE.Group();g.position.set(px,0,pz);S3.add(g);g.add(mk(new THREE.CylinderGeometry(.2*k,.15*k,.34*k,20),std(0x2a2b2f,{roughness:.6}),0,.17*k,0));
    for(let i=0;i<14;i++){const a=i*2.39,r=.06+((i*29)%10)/60*k,h=.5*k+((i*17)%10)/10*.9*k,lf=mk(new THREE.SphereGeometry(.15*k,10,8),std([0x2c3f33,0x364c3e,0x26362c][i%3],{roughness:.75}),Math.cos(a)*r,h,Math.sin(a)*r);lf.scale.set(1,.4,1.4);lf.rotation.set(Math.sin(a)*.6,a,Math.cos(a)*.5);g.add(lf)}};
  potp(X(1.3),z0+3.05,1.2);
}
/* Skills room dressing: a smoked-oak slat wall behind the dial with a hidden grazing light, the heading set on the wall above it,
   and a walnut shelf with a framed line-art print on the visible side wall. s: +1 room on the right of the old hallway, -1 on the left. */
function skillsRoom(s,z0){
  const BX=s*10.05,ry=s===1?-Math.PI/2:Math.PI/2,inX=v=>s*(10.05-v),oak=std(0x2b2119,{roughness:.62,metalness:.05});
  /* slats: one instanced mesh, 48 vertical battens */
  const n=48,sl=new THREE.InstancedMesh(new B(.05,2.72,.07),oak,n),m4=new THREE.Matrix4();
  for(let i=0;i<n;i++){m4.makeTranslation(inX(.06),.14+1.36,z0-3.29+i*.14);sl.setMatrixAt(i,m4)}S3.add(sl);
  box(.02,2.8,6.92,inX(.02),1.5,z0,std(0x0d0e10,{roughness:1}));                                         /* dark backing between the slats */
  box(.2,.04,6.96,inX(.1),2.9,z0,std(0x141518,{roughness:.8}));box(.03,.012,6.8,inX(.17),2.875,z0,glow(0xffe3c2));   /* cap ledge hiding a warm strip */
  box(.04,.03,6.96,inX(.09),.015,z0,new THREE.MeshBasicMaterial({color:0x060708}));                    /* shadow gap at the floor */
  const wash=new THREE.Mesh(new THREE.PlaneGeometry(6.8,2.72),new THREE.MeshBasicMaterial({map:tex(8,256,(x,W,H)=>{const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"rgba(255,227,194,.55)");g.addColorStop(.35,"rgba(255,227,194,.12)");g.addColorStop(1,"rgba(255,227,194,0)");x.fillStyle=g;x.fillRect(0,0,W,H)}),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:.6}));
  wash.position.set(inX(.1),1.5,z0);wash.rotation.y=ry;S3.add(wash);
  /* heading set onto the plaster band above the slats, left-aligned with the wall's visible left end */
  const por=innerWidth<innerHeight,sub=skills.length+L(" AREAS  ·  THE TOOLKIT"," תחומים  ·  ארגז הכלים");   /* portrait phones: centred over the dial, clear of the back button */
  const hd=new THREE.Mesh(new THREE.PlaneGeometry(3.4,.56),new THREE.MeshBasicMaterial({map:tex(1088,180,(x,W,H)=>{x.textBaseline="alphabetic";x.textAlign="left";
    const f1="600 "+Math.round(H*.56)+"px "+FD,f2="500 "+Math.round(H*.15)+"px "+FM;x.font=f1;const w=x.measureText(L("Skills","כישורים")).width;x.font=f2;const ws=x.measureText(sub).width,x0=por?(W-(w+34+ws))/2:4;
    if(HE){x.font=f2;x.fillStyle="#d4a86a";x.fillText(sub,x0,H*.6);x.font=f1;x.fillStyle="#efebe4";x.fillText("כישורים",x0+ws+34,H*.62)}else{x.font=f1;x.fillStyle="#efebe4";x.fillText("Skills",x0,H*.62);x.font=f2;x.fillStyle="#d4a86a";x.fillText(sub,x0+w+34,H*.6)}}),transparent:true,depthWrite:false}));
  hd.position.set(inX(.012),3.26,por?z0:z0-s*1.6);hd.rotation.y=ry;/* not added: the monolith carries the title now */   /* portrait phones: the panel title below does this job; the wall band sits under the HUD */
  /* side wall on the view's left: a walnut shelf with a few objects, and a framed print above it */
  const LZ0=z0-s*3.5,iz=v=>LZ0+s*v,ryw=s===1?0:Math.PI,walnut=std(0x3f2e23,{roughness:.5}),brass=std(0xd4a86a,{metalness:.85,roughness:.3});
  S3.add(mk(new B(1.5,.045,.26),walnut,s*9.05,1.5,iz(.13)),mk(new B(.04,.06,.2),std(0x141518),s*8.4,1.45,iz(.11)),mk(new B(.04,.06,.2),std(0x141518),s*9.7,1.45,iz(.11)));
  [[8.55,.32,0x3a3d45],[8.62,.29,0x4a4036],[8.69,.34,0x2f3a3a],[8.76,.27,0x5a4a3a]].forEach(([x,h,c])=>S3.add(mk(new B(.055,h,.2),std(c,{roughness:.85}),s*x,1.5+.023+h/2,iz(.13))));
  S3.add(mk(new THREE.SphereGeometry(.07,24,16),brass,s*9.15,1.595,iz(.13)),mk(new THREE.CylinderGeometry(.05,.07,.04,24),std(0x141518,{roughness:.6}),s*9.15,1.54,iz(.13)),
    mk(new THREE.CylinderGeometry(.045,.06,.2,20),std(0xd9cfc0,{roughness:.7}),s*9.55,1.623,iz(.13)));
  box(1.0,1.26,.03,s*9.05,2.5,iz(.015),std(0x0b0d10,{metalness:.6,roughness:.4}));
  const pt=new THREE.Mesh(new THREE.PlaneGeometry(.9,1.16),new THREE.MeshBasicMaterial({map:tex(300,386,(x,W,H)=>{x.fillStyle="#17181b";x.fillRect(0,0,W,H);x.strokeStyle="rgba(212,168,106,.85)";x.lineWidth=2;
    for(let i=0;i<7;i++){x.globalAlpha=.25+i*.1;x.beginPath();x.arc(W/2,H*.56,22+i*15,Math.PI*(1.05+i*.05),Math.PI*(1.95-i*.03));x.stroke()}
    x.globalAlpha=1;x.fillStyle="#d4a86a";x.beginPath();x.arc(W/2,H*.56,5,0,7);x.fill();x.fillStyle="#94908a";x.font="500 11px "+FM;x.textAlign="center";x.fillText("RANGE  ·  STUDY Nº 3",W/2,H*.88)})}));
  pt.position.set(s*9.05,2.5,iz(.032));pt.rotation.y=ryw;S3.add(pt);
  box(.5,.02,.05,s*9.05,3.16,iz(.04),glow(0xffd9a0));                                                         /* picture light */
  /* projector: the hovered skill is projected onto the free stretch of this side wall, between the camera and the print
     (the print and shelf stay where they are). Additive blending makes it read as light on the wall. Desktop/landscape only:
     on portrait phones this wall is out of view, so the floating card is used instead (see fx). */
  const PW=1.5,PH=.84,PX=s*7.6,PY=2.2,PZ=iz(.02),pcv=document.createElement("canvas");pcv.width=1024;pcv.height=576;
  chart.pctx=pcv.getContext("2d");chart.pt=new THREE.CanvasTexture(pcv);chart.pt.anisotropy=R.capabilities.getMaxAnisotropy();
  const proj=new THREE.Mesh(new THREE.PlaneGeometry(PW,PH),new THREE.MeshBasicMaterial({map:chart.pt,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));
  proj.position.set(PX,PY,PZ);proj.rotation.y=ryw;S3.add(proj);chart.proj=proj;chart.pw={s,PW,PH,PY,PZ};
  const LP=new THREE.Vector3(s*7.1,3.32,z0+s*.4);                                                                 /* lens, under the ceiling */
  const pj=new THREE.Group();pj.position.copy(LP);pj.lookAt(PX,PY,PZ);S3.add(pj);chart.pj=pj;chart.lens=LP;
  pj.add(mk(new B(.34,.13,.3),std(0x1a1b1f,{roughness:.6,metalness:.3}),0,0,-.12),mk(new THREE.CylinderGeometry(.045,.05,.06,24),std(0x0c0d0f,{roughness:.3,metalness:.6}),0,0,.04));
  pj.children[1].rotation.x=Math.PI/2;
  pj.add(mk(new THREE.CircleGeometry(.036,24),new THREE.MeshBasicMaterial({color:0xffe9cc}),0,0,.071));
  chart.rod=box(.02,3.6-3.39,.02,LP.x,3.39+(3.6-3.39)/2,LP.z-s*.12,std(0x141518,{metalness:.5,roughness:.4}));           /* ceiling rod */
  /* the beam: a faint pyramid of light from the lens to the image corners */
  const cs=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([u,v])=>new THREE.Vector3(PX+u*PW/2,PY+v*PH/2,PZ)),bp=[];
  for(let i=0;i<4;i++){const a=cs[i],b=cs[(i+1)%4];bp.push(LP.x,LP.y,LP.z,a.x,a.y,a.z,b.x,b.y,b.z)}
  const bg=new THREE.BufferGeometry();bg.setAttribute("position",new THREE.Float32BufferAttribute(bp,3));
  chart.beam=new THREE.Mesh(bg,new THREE.MeshBasicMaterial({color:0xffe3c2,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));S3.add(chart.beam);
  drawProj(-1);   /* placed by placeProj(), which size() runs at start-up and on resize */
  /* portrait phones: the dial gives way to an index. A black-glass monolith on a stone plinth stands in front of the slats, a brass picture
     light above it; the disciplines are set in it, and the chosen one's tools appear at its foot (see layRooms, drawDir, monoHit) */
  const MW=2.3,MH=2.62,MB0=.3,mono=new THREE.Group();mono.position.set(inX(.62),0,z0);mono.rotation.y=ry;mono.visible=false;S3.add(mono);
  const stone=std(0x1c1d20,{roughness:.88}),glass=std(0x0b0c0e,{metalness:.75,roughness:.22}),bz=std(0xd4a86a,{metalness:.88,roughness:.3});
  mono.add(mk(new B(MW+.36,MB0,.74),stone,0,MB0/2,0),mk(new B(MW+.38,.016,.016),bz,0,MB0-.008,.372),mk(new B(MW+.3,.03,.68),new THREE.MeshBasicMaterial({color:0x060708}),0,.015,0));
  mono.add(mk(new B(MW+.1,MH+.1,.12),glass,0,MB0+MH/2,0));
  [[MW+.1,.018,0,MH/2+.05],[MW+.1,.018,0,-MH/2-.05],[.018,MH+.1,MW/2+.05,0],[.018,MH+.1,-MW/2-.05,0]].forEach(([w,h,x,y])=>mono.add(mk(new B(w,h,.125),bz,x,MB0+MH/2+y,0)));
  chart.dirT=tex(1100,1254,drawDir);const face=new THREE.Mesh(new THREE.PlaneGeometry(MW,MH),new THREE.MeshBasicMaterial({map:chart.dirT}));face.position.set(0,MB0+MH/2,.062);mono.add(face);chart.face=face;
  mono.add(mk(new B(1.3,.035,.07),bz,0,MB0+MH+.22,.34),mk(new B(1.2,.008,.04),glow(0xffe0b0),0,MB0+MH+.2,.34),mk(new B(.025,.025,.36),bz,-.5,MB0+MH+.22,.17),mk(new B(.025,.025,.36),bz,.5,MB0+MH+.22,.17));   /* picture light on two arms */
  const pl=new THREE.SpotLight(0xffe3c2,1.1,6,.55,.6,1.4);pl.position.set(inX(1.1),MB0+MH+.3,z0);pl.target.position.set(inX(.62),1.4,z0);S3.add(pl,pl.target);mono.userData.light=pl;pl.visible=false;
  lay.sMono=mono;
  /* either side of the monolith, so the slat wall is not bare on wide screens: a snake plant in a graphite planter on the view's left,
     and on its right a low walnut credenza (the shelf's materials) with books, a vase and a small print leaning on the slats */
  const zl=z0-s*2.3,zr=z0+s*2.3,dark=std(0x141518,{roughness:.6}),gap=new THREE.MeshBasicMaterial({color:0x060708});
  const rim=mk(new THREE.TorusGeometry(.228,.009,8,48),brass,inX(.62),.6,zl);rim.rotation.x=Math.PI/2;
  const soil=mk(new THREE.CircleGeometry(.215,32),std(0x17130f,{roughness:1}),inX(.62),.585,zl);soil.rotation.x=-Math.PI/2;
  S3.add(mk(new THREE.CylinderGeometry(.23,.18,.6,40),stone,inX(.62),.3,zl),rim,soil);
  for(let i=0;i<13;i++){const a=i*2.39,r=.025+(i%4)*.03,h=.62+((i*37)%10)/10*.55,pv=new THREE.Group(),tl=new THREE.Group();   /* upright blades, leaning out a little */
    pv.position.set(inX(.62)+Math.cos(a)*r,.58,zl+Math.sin(a)*r);pv.rotation.y=-a;tl.rotation.z=-(.06+(i%3)*.07);pv.add(tl);
    const bl=mk(new THREE.ConeGeometry(.055,h,6),std([0x2c3f33,0x364c3e,0x3e5640][i%3],{roughness:.7}),0,h/2,0);bl.scale.x=.28;tl.add(bl);S3.add(pv)}
  const cx=inX(.3);
  S3.add(mk(new B(.3,.07,1.4),gap,cx,.035,zr),mk(new B(.38,.44,1.5),walnut,cx,.29,zr),mk(new B(.4,.03,1.54),walnut,cx,.525,zr),   /* recessed base, body, top */
    mk(new B(.012,.4,.008),gap,inX(.49),.29,zr),mk(new B(.012,.14,.012),brass,inX(.495),.36,zr-.06),mk(new B(.012,.14,.012),brass,inX(.495),.36,zr+.06));   /* door seam and pulls */
  [[.05,0x3a3d45,.1],[.04,0x4a4036,-.08],[.055,0x2f3a3a,.04]].reduce((y,[h,c,r])=>{const b=mk(new B(.22,h,.3),std(c,{roughness:.85}),inX(.32),y+h/2,zr+s*.48);b.rotation.y=r;S3.add(b);return y+h},.54);   /* a stack of books */
  S3.add(mk(new THREE.SphereGeometry(.06,24,16),brass,inX(.32),.705,zr+s*.48),
    mk(new THREE.CylinderGeometry(.055,.075,.3,24),std(0xd9cfc0,{roughness:.7}),inX(.3),.69,zr-s*.5),mk(new THREE.CylinderGeometry(.035,.055,.04,24),std(0xd9cfc0,{roughness:.7}),inX(.3),.86,zr-s*.5));   /* sphere on the books, ceramic vase */
  const lean=new THREE.Group(),tlt=new THREE.Group();lean.position.set(inX(.2),.54,zr-s*.02);lean.rotation.y=ry;tlt.rotation.x=-.1;lean.add(tlt);S3.add(lean);
  tlt.add(mk(new B(.5,.62,.025),std(0x0b0d10,{metalness:.6,roughness:.4}),0,.31,0));
  const lp=new THREE.Mesh(new THREE.PlaneGeometry(.44,.56),new THREE.MeshBasicMaterial({map:tex(264,336,(x,W,H)=>{x.fillStyle="#17181b";x.fillRect(0,0,W,H);   /* 16 disciplines as a 4 x 4 field, one ringed */
    for(let i=0;i<16;i++){const px=W/2+((i%4)-1.5)*40,py=H*.42+((i/4|0)-1.5)*40;x.fillStyle=i===6?"#d4a86a":"rgba(212,168,106,.45)";x.beginPath();x.arc(px,py,i===6?5:3.5,0,7);x.fill();
      if(i===6){x.strokeStyle="rgba(212,168,106,.85)";x.lineWidth=1.5;x.beginPath();x.arc(px,py,14,0,7);x.stroke()}}
    x.fillStyle="#94908a";x.font="500 10px "+FM;x.textAlign="center";x.direction=HE?"rtl":"ltr";x.fillText(L("FIELD  ·  STUDY Nº 4","שדה  ·  מחקר מס׳ 4"),W/2,H*.86)})}));
  lp.position.set(0,.31,.014);tlt.add(lp);
  /* the side wall on the view's right, beside the panel: a tall slim print (the left print's frame and picture light) a little out from
     the corner, a pipeline of brass stages running down it with a branch that splits off and merges back, bold enough to read at a steep angle */
  const RZ=z0+s*3.5,ryr=s===1?Math.PI:0,ax=inX(.6);
  box(.4,2.1,.03,ax,1.85,RZ-s*.015,std(0x0b0d10,{metalness:.6,roughness:.4}));
  const rp=new THREE.Mesh(new THREE.PlaneGeometry(.34,2.04),new THREE.MeshBasicMaterial({map:tex(192,1152,(x,W,H)=>{x.fillStyle="#17181b";x.fillRect(0,0,W,H);
    const ys=[.1,.22,.34,.46,.58,.7].map(v=>v*H),x0=W*.38,x1=W*.72,dim="rgba(212,168,106,.5)",mid="rgba(212,168,106,.8)",B0="#d4a86a";
    x.lineWidth=3;x.strokeStyle=dim;x.beginPath();x.moveTo(x0,ys[0]);x.lineTo(x0,ys[5]);x.stroke();
    x.beginPath();x.moveTo(x0,ys[1]);x.bezierCurveTo(x0,ys[1]+40,x1,ys[2]-50,x1,ys[2]);x.lineTo(x1,ys[3]);x.bezierCurveTo(x1,ys[3]+50,x0,ys[4]-40,x0,ys[4]);x.stroke();   /* the branch */
    const node=(px,py,st)=>{const on=st===2;x.fillStyle="#17181b";x.beginPath();x.arc(px,py,on?22:16,0,7);x.fill();x.strokeStyle=on?B0:mid;x.lineWidth=on?4:3;x.stroke();
      if(st){x.fillStyle=on?B0:mid;x.beginPath();x.arc(px,py,on?9:6,0,7);x.fill()}};   /* st: 0 to come, 1 passed, 2 current */
    ys.forEach((py,i)=>node(x0,py,i<4?1:i===4?2:0));node(x1,ys[2],1);node(x1,ys[3],1);
    x.fillStyle="#94908a";x.font="500 11px "+FM;x.textAlign="center";x.direction=HE?"rtl":"ltr";x.fillText(L("FLOW  ·  STUDY Nº 5","זרימה  ·  מחקר מס׳ 5"),W/2,H*.9)})}));
  rp.position.set(ax,1.85,RZ-s*.032);rp.rotation.y=ryr;S3.add(rp);
  box(.28,.02,.05,ax,2.97,RZ-s*.04,glow(0xffd9a0));                                                              /* picture light */
}
/* the monolith's face: header, the disciplines in two columns, and below a rule the chosen one with its tools (or a prompt) */
const DIR={P:84,y0:326,rh:76};
function drawDir(x,W,H){const n=skills.length,rows=Math.ceil(n/2),P=DIR.P,cw=(W-2*P)/2,a=chart.dirA===undefined?-1:chart.dirA;
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"#141518");g.addColorStop(1,"#0b0c0e");x.fillStyle=g;x.fillRect(0,0,W,H);
  const gl=x.createRadialGradient(W/2,-40,10,W/2,-40,W*.75);gl.addColorStop(0,"rgba(255,227,194,.14)");gl.addColorStop(1,"rgba(255,227,194,0)");x.fillStyle=gl;x.fillRect(0,0,W,H);   /* the picture light's spill */
  x.textBaseline="alphabetic";x.textAlign="center";x.font="500 26px "+FM;x.fillStyle="#d4a86a";const hd=L("SKILLS  ·  "+n+" DISCIPLINES","כישורים  ·  "+n+" תחומים");
  if(HE)x.fillText(hd,W/2,96);else{const ch=[...hd],ws=ch.map(c=>x.measureText(c).width),tw=ws.reduce((a,b)=>a+b,0)+6*(ch.length-1);let px=W/2-tw/2;x.textAlign="left";ch.forEach((c,i)=>{x.fillText(c,px,96);px+=ws[i]+6})}
  x.textAlign="center";x.font="600 86px "+FD;x.fillStyle="#efebe4";x.fillText(L("The Toolkit","ארגז הכלים"),W/2,196);
  x.fillStyle="rgba(212,168,106,.6)";x.fillRect(W/2-56,236,112,2);
  const al=HE?"right":"left";
  for(let i=0;i<n;i++){const c=i<rows?0:1,r=i%rows,y=DIR.y0+r*DIR.rh,x0=HE?W-P-c*cw:P+c*cw,on=i===a,dimd=a>=0&&!on,sg=HE?-1:1;
    if(on){x.fillStyle="rgba(212,168,106,.12)";x.fillRect(HE?x0-cw+8:x0-18,y-54,cw-10,74);x.fillStyle="#d4a86a";x.fillRect(HE?x0+14:x0-18,y-54,3,74)}
    x.textAlign=al;x.font="500 24px "+FM;x.fillStyle=on?"#d4a86a":dimd?"rgba(212,168,106,.3)":"rgba(212,168,106,.65)";x.fillText(String(i+1).padStart(2,"0"),x0,y);
    x.font=(on?"600 ":"500 ")+"50px "+FD;x.fillStyle=on?"#f4efe7":dimd?"rgba(233,228,220,.4)":"#e4dfd7";x.fillText(skShort[i]||skills[i][0],x0+sg*58,y,cw-80)}
  const yr=DIR.y0+(rows-1)*DIR.rh+62;x.fillStyle="rgba(255,255,255,.1)";x.fillRect(P,yr,W-2*P,2);
  x.textAlign=HE?"right":"left";const tx=HE?W-P:P,mw=W-2*P;
  if(a>=0){x.font="500 24px "+FM;x.fillStyle="#d4a86a";x.fillText(String(a+1).padStart(2,"0")+"  ·  "+L("TOOLS","כלים"),tx,yr+64);
    let fs=62;x.font="600 "+fs+"px "+FD;while(x.measureText(skills[a][0]).width>mw&&fs>36){fs-=2;x.font="600 "+fs+"px "+FD}x.fillStyle="#f4efe7";x.fillText(skills[a][0],tx,yr+138);
    x.font="400 38px "+FB;x.fillStyle="#bdb7ae";let ln="",ly=yr+204,k=0;for(const w of String(skills[a][1]).split(" ")){const t2=ln?ln+" "+w:w;if(x.measureText(t2).width>mw&&ln){if(k<2)x.fillText(ln,tx,ly);ly+=52;k++;ln=w}else ln=t2}if(k<3)x.fillText(ln,tx,ly)}
  else{x.font="500 46px "+FD;x.fillStyle="rgba(236,232,225,.62)";const mp=matchMedia("(hover:hover) and (pointer:fine)").matches;x.fillText(mp?L("Point at a discipline","הצביעו על תחום"):L("Tap a discipline","הקישו על תחום"),tx,yr+120);
    x.font="400 34px "+FB;x.fillStyle="rgba(236,232,225,.38)";x.fillText(L("Its tools appear here.","הכלים שלו יופיעו כאן."),tx,yr+176)}
}
/* which discipline a tap on the monolith's face hit (-1: none) */
function monoHit(){const h=ray.intersectObject(chart.face)[0];if(!h||!h.uv)return -1;const W=1100,H=1254,px=h.uv.x*W,py=(1-h.uv.y)*H,n=skills.length,rows=Math.ceil(n/2);
  const r=Math.floor((py-(DIR.y0-52))/DIR.rh);if(r<0||r>=rows)return -1;let c=px<W/2?0:1;if(HE)c=1-c;const i=c*rows+r;return i<n?i:-1}
/* slide the projected image toward the viewer: its near edge sits just inside the left edge of the screen (how much of this
   side wall is visible depends on the screen's shape), but never past its original spot next to the print. Runs on resize. */
function placeProj(){const P=chart.pw;if(!P)return;const s=P.s,a=innerWidth/innerHeight,th=Math.tan((innerWidth<innerHeight?82:70)*Math.PI/360);
  const m=Math.min(.45,2*(SAFE_L+28)/innerWidth),lat=Math.abs(P.PZ-stops[rooms.skills.idx]),xVis=Math.abs(camX("skills"))+lat/(th*a*(1-m));   /* first x on the wall that shows clear of the left safe area plus a margin (iPhone landscape: the island and the rounded corner) */
  const ax=Math.max(5.4,Math.min(7.6,xVis+.04+P.PW/2)),PX=s*ax;chart.proj.position.x=PX;chart.pj.lookAt(PX,P.PY,P.PZ);
  const LP=chart.lens,cs=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([u,v])=>[PX+u*P.PW/2,P.PY+v*P.PH/2,P.PZ]),pos=chart.beam.geometry.attributes.position;
  for(let i=0;i<4;i++){const c=cs[i],d=cs[(i+1)%4];pos.setXYZ(i*3,LP.x,LP.y,LP.z);pos.setXYZ(i*3+1,c[0],c[1],c[2]);pos.setXYZ(i*3+2,d[0],d[1],d[2])}
  pos.needsUpdate=true;chart.beam.geometry.computeBoundingSphere()}
/* the projected "slide": a soft lit field, then the skill (or an idle prompt) set large enough to read at the wall's angle */
function drawProj(i){const x=chart.pctx,W=1024,H=576;if(!x)return;x.clearRect(0,0,W,H);
  const g=x.createRadialGradient(W/2,H/2,60,W/2,H/2,W*.62);g.addColorStop(0,"rgba(255,238,214,.085)");g.addColorStop(1,"rgba(255,238,214,.02)");x.fillStyle=g;x.fillRect(0,0,W,H);
  const X0=HE?W-84:84,X1=HE?W-124:124;x.direction=HE?"rtl":"ltr";x.textAlign=HE?"right":"left";x.textBaseline="alphabetic";const N=String(skills.length).padStart(2,"0");   /* Hebrew: right-aligned */
  if(i>=0){const n=skills[i][0],d=skills[i][1];
    x.font="500 34px "+FM;x.fillStyle="#d4a86a";x.fillText(L("SKILL  ","כישור  ")+String(i+1).padStart(2,"0")+" / "+N,X0,130);
    x.fillStyle="#"+skCol(i).clone().lerp(new THREE.Color(0xffffff),.35).getHexString();x.fillRect(HE?W-92:84,168,8,236);
    let fs=118;x.font="600 "+fs+"px "+FD;while(x.measureText(n).width>W-200&&fs>60){fs-=4;x.font="600 "+fs+"px "+FD}
    x.fillStyle="#f4efe7";x.fillText(n,X1,272);
    x.font="400 44px "+FB;x.fillStyle="rgba(236,232,225,.82)";
    const ws=d.split(" ");let ln="",y=352;for(const w of ws){const t=ln?ln+" "+w:w;if(x.measureText(t).width>W-220){x.fillText(ln,X1,y);y+=58;ln=w}else ln=t}x.fillText(ln,X1,y)}
  else{x.font="500 34px "+FM;x.fillStyle="#d4a86a";x.fillText(L("SKILLS  ·  "+N+" AREAS","כישורים  ·  "+N+" תחומים"),X0,130);
    x.font="600 96px "+FD;x.fillStyle="rgba(244,239,231,.8)";x.fillText(L("Hover a skill","בחרו כישור"),X0,262);
    x.font="400 42px "+FB;x.fillStyle="rgba(236,232,225,.55)";x.fillText(L("Its tools are projected here.","הכלים שלו יוקרנו כאן."),X0,340)}
  chart.pt.needsUpdate=true}
function centerpiece(id,x,z){const c=rooms[id].c,g=new THREE.Group();
  if(id==="about"){buildAbout(rooms[id].side==="L"?-1:1,stops[rooms[id].idx]);return}
  if(id==="skills"){const s=rooms[id].side==="L"?-1:1;buildChart(g,s);skillsRoom(s,stops[rooms[id].idx]);
    g.add(mk(new THREE.CylinderGeometry(.06,.08,1.12,24),std(0x16171a,{roughness:.55,metalness:.35}),0,.56,0),mk(new THREE.CylinderGeometry(.4,.44,.05,48),std(0x141518,{roughness:.7}),0,.025,0),
      mk(new THREE.CylinderGeometry(.445,.445,.006,64),new THREE.MeshBasicMaterial({color:0xd4a86a,transparent:true,opacity:.45}),0,.052,0))}   /* slim pedestal under the dial */
  if(id==="projects"){const s=rooms[id].side==="L"?-1:1,z0=stops[rooms[id].idx];
    /* a long walnut bench with a graphite cushion, a warm grazing strip over the screens and a shadow gap below */
    S3.add(mk(new B(.62,.38,3.6),std(0x3f2e23,{roughness:.5}),s*7.2,.21,z0),mk(new B(.56,.07,3.5),std(0x26272b,{roughness:.95}),s*7.2,.435,z0),mk(new B(.5,.02,3.4),std(0x0c0d0f,{roughness:1}),s*7.2,.01,z0),
      mk(new B(.03,.02,6.6),glow(0xffe3c2),s*10.0,3.32,z0),mk(new B(.03,.04,6.9),new THREE.MeshBasicMaterial({color:0x060708}),s*10.0,.02,z0));
    buildTVs(s,z0);{const far=[...new Set([...projects.flatMap(p=>(p.l||"").split("|").map(x=>x.trim())),...ABOUT_LOGOS])].filter(k=>LOGO[k]&&!PROJ_LOGOS.includes(k)).slice(0,PROJ_LOGOS.length);   /* the projects' other tools first, topped up from the About tools to the same 16 as the left wall */buildLogoWall(s,z0,PROJ_LOGOS,"#d4a86a");buildLogoWall(s,z0,far,"#d4a86a",true)}   /* the other end wall: the projects' other tools that have a logo */rug(s*7.4,z0,c);const l=new THREE.PointLight(new THREE.Color(0xffe6cc).lerp(new THREE.Color(c),.2),1,9);l.position.set(s*7.4,2.8,z0);S3.add(l);return}
  if(id==="education"){buildEducation(rooms[id].side==="L"?-1:1,stops[rooms[id].idx]);return}
  if(id==="contact"){
    /* a stone plinth with two slowly turning brass rings around a warm core, and "Let's talk." set onto the back wall */
    const brass=std(0xd4a86a,{metalness:.85,roughness:.3}),stone=std(0x1b1c1f,{roughness:.9});
    g.add(mk(new B(.9,.95,.9),stone,0,.475,0),mk(new B(.96,.03,.96),std(0x2a2b2f,{roughness:.6}),0,.965,0),mk(new B(.92,.012,.92),glow(0xffe3c2),0,.012,0));
    const r1=mk(new THREE.TorusGeometry(.62,.016,12,160),brass,0,1.75,0),r2=mk(new THREE.TorusGeometry(.48,.012,12,140),brass,0,1.75,0);r2.rotation.x=Math.PI/2;
    const core=mk(new THREE.SphereGeometry(.1,32,24),glow(0xffe3c2),0,1.75,0),coreH=new THREE.Sprite(new THREE.SpriteMaterial({map:poolT,color:0xffd8a8,transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false}));
    coreH.scale.set(1.1,1.1,1);coreH.position.set(0,1.75,0);g.add(r1,r2,core,coreH);
    anim.push(t=>{if(calm)return;r1.rotation.y=t*.32;r1.rotation.x=Math.sin(t*.21)*.25;r2.rotation.z=t*.27;coreH.material.opacity=.5+Math.sin(t*1.4)*.08});
    const wt=new THREE.Mesh(new THREE.PlaneGeometry(3,.93),new THREE.MeshBasicMaterial({map:tex(768,238,(c2,W,H)=>{c2.textBaseline="alphabetic";c2.textAlign="left";c2.fillStyle="#efebe4";c2.font="600 "+Math.round(H*.5)+"px "+FD;c2.fillText(L("Let’s talk.","בואו נדבר."),6,H*.6);
      c2.fillStyle="#d4a86a";c2.font="500 "+Math.round(H*.085)+"px "+FM;c2.fillText(L("NEXT PROJECT  ·  NEXT ROLE  ·  LINKEDIN","הפרויקט הבא  ·  התפקיד הבא  ·  LINKEDIN"),10,H*.86)}),transparent:true,depthWrite:false}));
    wt.position.set(x+2.55,2.62,-38.5);S3.add(wt);
    /* portrait phones: the same words centred above the rings (see layRooms) */
    const wp=new THREE.Mesh(new THREE.PlaneGeometry(2.3,.71),new THREE.MeshBasicMaterial({map:tex(832,256,(c2,W,H)=>{c2.textBaseline="alphabetic";c2.textAlign="center";c2.fillStyle="#efebe4";c2.font="600 "+Math.round(H*.5)+"px "+FD;c2.fillText(L("Let’s talk.","בואו נדבר."),W/2,H*.6,W-20);
      c2.fillStyle="#d4a86a";c2.font="500 "+Math.round(H*.09)+"px "+FM;c2.fillText(L("NEXT PROJECT  ·  NEXT ROLE  ·  LINKEDIN","הפרויקט הבא  ·  התפקיד הבא  ·  LINKEDIN"),W/2,H*.88,W-20)}),transparent:true,depthWrite:false}));
    wp.position.set(x,3.2,-38.5);wp.visible=false;S3.add(wp);lay.cL=wt;lay.cP=wp}   /* right of the centrepiece, clear of the rings and the side panel */
  place(g,x,z);if(id==="skills"){lay.sDial=g;lay.sDialZ=z+(rooms[id].side==="L"?-1:1)*(innerWidth<innerHeight?0:1.3)}rug(x,z,c);const l=new THREE.PointLight(new THREE.Color(0xffe6cc).lerp(new THREE.Color(c),.2),1,8);l.position.set(x,2.6,z);S3.add(l)}
Object.entries(rooms).forEach(([id,r])=>{
  if(id==="contact"){shell(0,-34.55,8,8,r.c);centerpiece(id,-1.8,-36.8);return}
  const s=r.side==="L"?-1:1,z=stops[r.idx];shell(s*6.55,z,7,7,r.c,r.wall,id==="skills"?(innerWidth<innerHeight?null:s*1.7):0);   /* skills on portrait phones: no ceiling slot (it would cross the HUD) */
  /* the skills dial stands nearer the camera and clear of the walls; on portrait phones it sits on the camera axis (the panel is below it, not beside it) */
  const sk=id==="skills",off=sk?(innerWidth<innerHeight?0:1.3):1.6;
  centerpiece(id,s*(sk?7.5:8.6),z+(s===-1?off:-off))});

/* ---------- lobby: one large wall with a door for every room ---------- */
/* Dark architectural: graphite wall, polished concrete floor with real reflections, slim doors with warm light at the seams.
   The rooms stay where they were built; a door here leads to its room through a short fade. */
const ORDER=["about","skills","projects","education","contact"],LZ=30,DSP=3.4,LW=26,LH=7,DW=1.4,DH=3,ldoors={},WARM=0xffe3c2,ACC="#d4a86a";let refl=null;
const DX=ORDER.map((_,i)=>(i-(ORDER.length-1)/2)*DSP);   /* door centres along the wall, left to right */
/* text set straight onto the wall: a transparent canvas label, no backing board */
function label(w,h,draw){return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex(Math.round(w*256),Math.round(h*256),draw),transparent:true,depthWrite:false}))}
const spaced=(x,t,cx,y,gap)=>{if(HE){x.textAlign="center";x.fillText(t,cx,y);return}const ch=[...t],ws=ch.map(c=>x.measureText(c).width),tw=ws.reduce((a,b)=>a+b,0)+gap*(ch.length-1);let px=cx-tw/2;x.textAlign="left";ch.forEach((c,i)=>{x.fillText(c,px,y);px+=ws[i]+gap})};
const LX={slots:[]};   /* lobby: handles the intro, ambient effects and exploration marks animate (see lobbyFx) */
/* a free quad from four corners (near-left, near-right, far-left, far-right); v runs 1 at the near edge to 0 at the far edge */
function quad(a,b,c,d,m){const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute([...a,...b,...c,...d],3));g.setAttribute("uv",new THREE.Float32BufferAttribute([0,1,1,1,0,0,1,0],2));g.setIndex([0,2,1,1,2,3]);g.computeVertexNormals();const o=new THREE.Mesh(g,m);S3.add(o);return o}
/* light blade texture: bright at the doorway, fading outward, with soft side edges */
const bladeT=tex(64,256,(x,W,H)=>{const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"rgba(255,227,194,1)");g.addColorStop(.3,"rgba(255,227,194,.4)");g.addColorStop(1,"rgba(255,227,194,0)");x.fillStyle=g;x.fillRect(0,0,W,H);
  const e=x.createLinearGradient(0,0,W,0);e.addColorStop(0,"rgba(0,0,0,1)");e.addColorStop(.3,"rgba(0,0,0,0)");e.addColorStop(.7,"rgba(0,0,0,0)");e.addColorStop(1,"rgba(0,0,0,1)");x.globalCompositeOperation="destination-out";x.fillStyle=e;x.fillRect(0,0,W,H);x.globalCompositeOperation="source-over"});
(function(){
  /* door leaf face: smoked oak in fine vertical flutes (each flute lit on one edge, shadowed on the other) with a faint grain */
  const fluteT=tex(256,512,(x,W,H)=>{x.fillStyle="#1b1a19";x.fillRect(0,0,W,H);const n=16,fw=W/n;
    for(let i=0;i<n;i++){const g=x.createLinearGradient(i*fw,0,(i+1)*fw,0);g.addColorStop(0,"rgba(255,236,210,.075)");g.addColorStop(.18,"rgba(255,236,210,.02)");g.addColorStop(.8,"rgba(0,0,0,.12)");g.addColorStop(1,"rgba(0,0,0,.42)");x.fillStyle=g;x.fillRect(i*fw,0,fw,H)}
    let sd=29;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
    for(let i=0;i<900;i++){x.fillStyle=`rgba(${rnd()<.5?"255,240,220":"0,0,0"},${(rnd()*.05).toFixed(3)})`;x.fillRect(rnd()*W,rnd()*H,1,2+rnd()*26)}   /* grain streaks */
    const v=x.createLinearGradient(0,0,0,H);v.addColorStop(0,"rgba(0,0,0,.28)");v.addColorStop(.12,"rgba(0,0,0,0)");v.addColorStop(.85,"rgba(0,0,0,0)");v.addColorStop(1,"rgba(0,0,0,.35)");x.fillStyle=v;x.fillRect(0,0,W,H)});
  const plaqueF=new THREE.MeshBasicMaterial({color:0x3e2c19}),plaqueB=new THREE.MeshBasicMaterial({color:0x0a0806}),   /* unlit: every sign's frame is the same dim bronze (the Education sign's), whatever the lights near it */
    wallM=std(0x1d1f24,{roughness:.94}),leafM=std(0xffffff,{map:fluteT,roughness:.62,metalness:.08}),edgeM=std(0x101113,{roughness:.5,metalness:.3}),
    brass=std(0xb48f5a,{metalness:.85,roughness:.34}),steel=std(0xcfc8bd,{metalness:.9,roughness:.28}),shadow=new THREE.MeshBasicMaterial({color:0x060708});
  /* soft inner shadow at the head and sides of each reveal, so the doorway reads as recessed */
  const revG=(vert)=>tex(64,64,(x,W,H)=>{const g=vert?x.createLinearGradient(0,0,0,H):x.createLinearGradient(W,0,0,0);g.addColorStop(0,"rgba(0,0,0,.6)");g.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=g;x.fillRect(0,0,W,H)});
  const revM=(vert)=>new THREE.MeshBasicMaterial({map:revG(vert),transparent:true,depthWrite:false,side:THREE.DoubleSide}),revHM=revM(true),revJM=revM(false);   /* darkest at the back, by the leaf */
  box(LW,LH,16,0,LH/2,LZ+6,std(0x17181c,{side:THREE.BackSide,roughness:.95}));   /* side walls, back wall and ceiling */
  /* floor: a mirror under a semi-transparent concrete slab, which reads as polished concrete with soft reflections */
  const conc=tex(512,512,(x,W,H)=>{x.fillStyle="#2a2a2d";x.fillRect(0,0,W,H);let sd=7;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
    for(let i=0;i<70;i++){const cx=rnd()*W,cy=rnd()*H,r=30+rnd()*130,g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,i%2?"rgba(255,255,255,.035)":"rgba(0,0,0,.08)");g.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=g;x.fillRect(0,0,W,H)}
    for(let i=0;i<5000;i++){x.fillStyle=i%3?`rgba(0,0,0,${(rnd()*.14).toFixed(3)})`:`rgba(255,255,255,${(rnd()*.06).toFixed(3)})`;x.fillRect(rnd()*W,rnd()*H,1,1)}
    x.fillStyle="rgba(0,0,0,.6)";x.fillRect(0,0,W,2);x.fillRect(0,0,2,H)});   /* slab joints */
  conc.wrapS=conc.wrapT=THREE.RepeatWrapping;conc.repeat.set(LW/3.2,16/3.2);
  const pr=R.getPixelRatio();
  refl=new Reflector(new THREE.PlaneGeometry(LW,16),{textureWidth:Math.round(innerWidth*pr*.5),textureHeight:Math.round(innerHeight*pr*.5),color:0x8c8c8c,clipBias:.003});
  refl.rotation.x=-Math.PI/2;refl.position.set(0,.002,LZ+6);S3.add(refl);
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(LW,16),std(0xffffff,{map:conc,roughness:.6,metalness:.05,transparent:true,opacity:.8}));fl.rotation.x=-Math.PI/2;fl.position.set(0,.006,LZ+6);fl.renderOrder=-1;S3.add(fl);   /* drawn before every other see-through layer: the door glows, blades and pools lying on it are sorted by distance, and as the phone camera slides along the wall they swapped order with this slab, which covered them every other moment (flicker) */
  /* the wall: piers between the doorways, a lintel over each, a shadow gap at the floor */
  const edges=[-LW/2];DX.forEach(x=>edges.push(x-DW/2,x+DW/2));edges.push(LW/2);
  for(let i=0;i<edges.length;i+=2){const a=edges[i],b=edges[i+1],w=b-a,c=(a+b)/2;box(w,DH,.4,c,DH/2,LZ,wallM);box(w,.045,.02,c,.022,LZ+.205,shadow)}
  box(LW,LH-DH,.4,0,DH+(LH-DH)/2,LZ,wallM);   /* one unbroken band above the doors, so no joints cross the name */
  /* a hidden ceiling slot washes the wall with warm light from above */
  box(LW,.24,.7,0,LH-.12,LZ+.55,std(0x111215,{roughness:.9}));LX.cove=box(LW,.012,.02,0,LH-.25,LZ+.88,glow(WARM));
  const wash=new THREE.Mesh(new THREE.PlaneGeometry(LW,LH-.24),new THREE.MeshBasicMaterial({map:tex(8,256,(x,W,H)=>{const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"rgba(255,227,194,.6)");g.addColorStop(.3,"rgba(255,227,194,.18)");g.addColorStop(1,"rgba(255,227,194,0)");x.fillStyle=g;x.fillRect(0,0,W,H)}),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:.55}));
  wash.position.set(0,(LH-.24)/2,LZ+.205);S3.add(wash);LX.wash=wash;
  /* name, set into the wall above the doors */
  const nm=label(9,2.1,(x,W,H)=>{x.textBaseline="alphabetic";x.textAlign="center";x.fillStyle="#efebe4";x.font="600 "+Math.round(H*.4)+"px "+FD;x.fillText(L("Gil Shwartz","גיל שוורץ"),W/2,H*.52);
    x.fillStyle="rgba(255,255,255,.22)";x.fillRect(W/2-H*.22,H*.64,H*.44,2);
    x.fillStyle=ACC;x.font="500 "+Math.round(H*.085)+"px "+FM;spaced(x,L("DEVOPS ENGINEER","מהנדס DevOps"),W/2,H*.83,H*.045)});
  nm.position.set(0,5.05,LZ+.21);S3.add(nm);LX.name=nm;LX.ny=5.05;
  /* payoff once every room has been explored: a brass line draws across under the name */
  LX.done=box(1,.014,.01,0,5.05-.14*2.1,LZ+.212,new THREE.MeshBasicMaterial({color:ACC}));LX.done.scale.x=.001;
  /* ceiling: two linear slot lights parallel to the wall */
  [LZ+4.5,LZ+9].forEach((z,i)=>{LX.slots.push(box(LW-6,.02,.06,0,LH-.01,z,glow(0xfff1e0)));const l=new THREE.PointLight(0xffe9d2,i?.45:.6,18);l.position.set(0,LH-.8,z);S3.add(l);hallLights.push([l,i?.45:.6])});
  const kl=new THREE.PointLight(WARM,.5,12);kl.position.set(0,3,LZ+3);S3.add(kl);hallLights.push([kl,.5]);
  ORDER.forEach((id,i)=>{const r=rooms[id],x=DX[i];
    /* the leaf sits back in the reveal and swings into the room on a hinge at its OUTER edge (left for doors left of centre,
       right otherwise), so from the middle of the lobby the opening leaf always swings toward the jamb you can see */
    const hs=x<-.01?1:-1,g=new THREE.Group();g.position.set(x-hs*DW/2,0,LZ-.12);
    const leaf=mk(new B(DW-.02,DH-.01,.05),[edgeM,edgeM,edgeM,edgeM,leafM,leafM],hs*DW/2,DH/2,0);   /* fluted faces, dark edges */
    /* long brass pull on two standoffs, near the free edge */
    const px=hs*(DW/2-.16);leaf.add(mk(new B(.02,1.15,.02),brass,px,-.08,.075),mk(new B(.012,.012,.05),steel,px,.42,.05),mk(new B(.012,.012,.05),steel,px,-.58,.05));
    leaf.userData.room=id;g.add(leaf);S3.add(g);
    /* hit area: a fixed, invisible plane over the doorway. Not the leaf: a hovered leaf swings open, slides out from under the pointer,
       loses the hover, swings back and so on, which made the light flicker */
    const hit=new THREE.Mesh(new THREE.PlaneGeometry(DW+.3,DH+.15),new THREE.MeshBasicMaterial({visible:false}));hit.position.set(x,(DH+.15)/2,LZ+.23);hit.userData.room=id;S3.add(hit);pick.push(hit);
    /* slim brass casing on the wall face and a brass threshold across the reveal */
    box(.03,DH+.03,.03,x-DW/2-.015,(DH+.03)/2,LZ+.215,brass);box(.03,DH+.03,.03,x+DW/2+.015,(DH+.03)/2,LZ+.215,brass);box(DW+.06,.03,.03,x,DH+.015,LZ+.215,brass);
    box(DW,.012,.36,x,.006,LZ+.03,brass);
    /* inner shadow on the reveal: under the head and down both jambs */
    const rh=new THREE.Mesh(new THREE.PlaneGeometry(DW,.3),revHM);rh.rotation.x=-Math.PI/2;rh.position.set(x,DH-.003,LZ+.04);S3.add(rh);   /* local +y (dark) points back */
    [-1,1].forEach(sd=>{const rj=new THREE.Mesh(new THREE.PlaneGeometry(.3,DH),revJM);rj.rotation.y=Math.PI/2;rj.position.set(x+sd*(DW/2-.003),DH/2,LZ+.04);S3.add(rj)});   /* local +x (dark) points back */
    /* warm light leaking at the seams and under the door, and spilling onto the floor */
    const seam=new THREE.MeshBasicMaterial({color:WARM,transparent:true,opacity:.5});
    box(.014,DH,.02,x-DW/2+.006,DH/2,LZ-.09,seam);box(.014,DH,.02,x+DW/2-.006,DH/2,LZ-.09,seam);box(DW,.014,.02,x,DH-.006,LZ-.09,seam);box(DW,.01,.02,x,.006,LZ-.09,seam);
    const spill=pool(x,LZ+.6,2.4,1.5,WARM,.2);
    /* behind the door: a lit vestibule, seen as the door opens */
    const vm=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{tMap:{value:null},res:{value:new THREE.Vector2(1,1)},tint:{value:new THREE.Color(r.c).multiplyScalar(.2)},mixv:{value:0}},
      vertexShader:"void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
      fragmentShader:"uniform sampler2D tMap;uniform vec2 res;uniform vec3 tint;uniform float mixv;void main(){vec3 c=tint;if(mixv>0.0)c=mix(tint,texture2D(tMap,gl_FragCoord.xy/res).rgb,mixv);gl_FragColor=vec4(c,1.0);}"});
    const vest=box(DW,DH,1.4,x,DH/2,LZ-.85,vm);
    /* label above the door, aligned to its left edge: number in mono, name in the display face */
    /* the sign: a halo-lit plaque centred over the door. Brushed dark bronze in a fine brass frame, standing off the wall on a hidden
       mount; warm light spills onto the wall behind it (brighter for the chosen door). The number is set between brass rules, the name in spaced capitals */
    const PY=DH+.62,PZ=LZ+.2,halo=new THREE.Mesh(new THREE.PlaneGeometry(3.2,1.3),addM(0xffd9a8,.14));halo.position.set(x,PY,PZ+.004);S3.add(halo);
    box(2.06,.68,.03,x,PY,PZ+.03,plaqueF);box(2,.62,.03,x,PY,PZ+.04,plaqueB);
    const nmT=HE?r.name:r.name.toUpperCase(),ink=(c,W,col)=>{c.textBaseline="alphabetic";c.fillStyle=col;c.font="600 "+(HE?104:82)+"px "+FD;spaced(c,nmT,W/2,226,HE?0:16)};   /* the name (white on the sign, the shine's mask) */
    const lb=new THREE.Mesh(new THREE.PlaneGeometry(1.94,.56),new THREE.MeshBasicMaterial({transparent:true,map:tex(1024,296,(c,W,H)=>{
      const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,"#1c1813");g.addColorStop(1,"#0f0d0b");c.fillStyle=g;c.fillRect(0,0,W,H);
      let sd=11+i;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};for(let k=0;k<260;k++){c.fillStyle="rgba(255,236,205,"+(rnd()*.035).toFixed(3)+")";c.fillRect(0,rnd()*H,W,1)}   /* brushed grain */
      c.strokeStyle="rgba(212,168,106,.55)";c.lineWidth=2.5;c.strokeRect(14,14,W-28,H-28);
      c.textBaseline="alphabetic";c.fillStyle=ACC;c.font="500 42px "+FM;const no=String(i+1).padStart(2,"0");spaced(c,no,W/2,96,10);
      c.fillRect(W/2-136,82,80,2);c.fillRect(W/2+56,82,80,2);ink(c,W,"#efe9df")})}));
    lb.position.set(x,PY,PZ+.056);lb.userData.room=id;S3.add(lb);pick.push(lb);
    /* hover shine, as on the brand medallion: a slanted band of light sweeps once across the room name (in reading direction). It is a separate
       additive layer masked to the name's glyphs (plus a soft glow around them); the text itself never moves. sx: the name's extent across
       the sign (0..1), so the sweep starts right at its first letter instead of crossing empty plaque first */
    const sx=[0,1];
    const shine=new THREE.Mesh(new THREE.PlaneGeometry(1.94,.56),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
      uniforms:{tMap:{value:tex(1024,296,(c,W)=>{c.shadowColor="rgba(255,255,255,.6)";c.shadowBlur=16;ink(c,W,"#fff");
        c.font="600 "+(HE?104:82)+"px "+FD;const tw=HE?c.measureText(nmT).width:[...nmT].reduce((a,ch)=>a+c.measureText(ch).width,0)+16*(nmT.length-1);sx[0]=.5-tw/2/W;sx[1]=.5+tw/2/W})},p:{value:-1},o:{value:1}},
      vertexShader:"varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
      fragmentShader:"uniform sampler2D tMap;uniform float p,o;varying vec2 vUv;void main(){float b=1.0-smoothstep(0.0,.075,abs(vUv.x+(vUv.y-.5)*.1-p));gl_FragColor=vec4(1.0,.93,.8,texture2D(tMap,vUv).a*b*o*.9);}"}));
    shine.position.set(x,PY,PZ+.057);shine.visible=false;S3.add(shine);
    const bar=box(DW,.012,.01,x,DH+.17,LZ+.21,new THREE.MeshBasicMaterial({color:ACC}));bar.scale.x=.001;   /* draws across under the plaque of the chosen door */
    /* light pouring out of the opening: a blade across the floor and a faint slanted sheet in the air (fake volumetrics) */
    const lm=()=>new THREE.MeshBasicMaterial({map:bladeT,color:WARM,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
    const blade=quad([x-DW/2,.012,LZ-.06],[x+DW/2,.012,LZ-.06],[x-DW*1.3,.012,LZ+3.8],[x+DW*1.3,.012,LZ+3.8],lm());
    const shaft=quad([x-DW/2,DH,LZ-.06],[x+DW/2,DH,LZ-.06],[x-DW*1.15,.03,LZ+2.7],[x+DW*1.15,.03,LZ+2.7],lm());blade.visible=shaft.visible=false;
    /* visited mark: a small lit brass dot beside the room number */
    const dot=new THREE.Group();dot.position.set(x+.82,PY+.17,LZ+.258);dot.add(new THREE.Mesh(new THREE.CircleGeometry(.03,20),new THREE.MeshBasicMaterial({color:ACC})));
    const dh=new THREE.Mesh(new THREE.PlaneGeometry(.34,.34),addM(0xd4a86a,.55));dh.position.z=-.001;dot.add(dh);dot.scale.setScalar(.001);S3.add(dot);
    ldoors[id]={halo,g,hs,a:0,k:0,pool:spill,seam,bar,bx:x-DW/2,lb,shine,sx,sw:-9,blade,shaft,dot,dv:0,iv:1,pulse:-9,vest,vm}});
})();

/* crisper text: every canvas texture except the tiled floor patterns samples a sharper mip level (negative LOD bias) */
const sharpFrag=f=>f.replace("#include <map_fragment>","#ifdef USE_MAP\n\tvec4 texelColor = texture2D( map, vUv, -0.75 );\n\ttexelColor = mapTexelToLinear( texelColor );\n\tdiffuseColor *= texelColor;\n#endif");
S3.traverse(o=>{const m=o.material;(Array.isArray(m)?m:m?[m]:[]).forEach(mm=>{const t=mm.map;if(!t||!t.isCanvasTexture||t.wrapS===THREE.RepeatWrapping||mm.userData.sharp)return;
  mm.userData.sharp=1;mm.onBeforeCompile=sh=>{sh.fragmentShader=sharpFrag(sh.fragmentShader)};mm.customProgramCacheKey=()=>"sharp"})});

/* ---------- state + controls ---------- */
const St={room:null,focus:2,hover:-1};let showT,tr=null,swH=-1,swF=St.focus;   /* swH/swF: last frame's hover and focus, to start a door sign's shine when either moves to it */
const rb=$("#rb"),lnav=$("#lnav"),panel=$("#panel");
$("#jump").innerHTML=ORDER.map((id,i)=>`<button data-r="${id}" style="--c:${rooms[id].c}"><i>0${i+1}</i>${rooms[id].name}</button>`).join("");
/* the side panel covers the right of the screen on desktop; the camera centres the room in the space left of it (see frame) */
const panelW=()=>innerWidth>700?Math.min(430,innerWidth-36)+36:0;
/* Projects: stand as close to the TV wall as the visible area allows while every TV still fits (TV wall half-width 3.45) */
const projX=()=>{const fa=Math.max(.3,(innerWidth-panelW())/innerHeight),th=Math.tan(baseFov*Math.PI/360);return Math.max(3.6,Math.min(6.2,9.95-3.55/(th*fa)))};
const camX=id=>id==="education"?4.4:id==="about"?5:id==="projects"?projX():id==="skills"?(innerWidth<innerHeight?3.2:3.5):5.6;
/* Projects on touch screens with little free width (phones): the TVs hang in one row at eye level and the camera stands close,
   so one TV fills most of the free area and its neighbours peek in at the edges. Swipe to move along the row; tap the centred TV to open it */
function tvCar(){return!fineP&&innerWidth-panelW()<760}
const carPitch=()=>Math.min(1.05,6.7/tvs.length),carH=()=>(carPitch()-.1)*.5625+.34;   /* TV height plus the pager below it */
function carFree(){const ph=innerWidth<=700,hdr=ph?$("#jump").getBoundingClientRect().bottom:0,po=ph&&panel.classList.contains("open");return[innerWidth-panelW(),Math.max(120,(po?panel.getBoundingClientRect().top-10:innerHeight-OB)-hdr)]}
/* camera distance: the TV takes ~82% of the free width, and the TV with its pager ~86% of the free height */
function carD(){const th=Math.tan(baseFov*Math.PI/360),[fw,fh]=carFree(),wC=carPitch()-.1;return Math.max(1,Math.min(6,Math.max(wC*innerHeight/(2*th*.82*fw),carH()*innerHeight/(2*th*.86*fh))))}
function layTVs(){if(!tvs.length)return;const on=tvCar(),n=tvs.length,P=carPitch(),sc=(P-.1)/car.w;
  tvs.forEach((v,i)=>{if(on){v.g.position.set(car.s*9.95,1.6,car.z0-car.dir*(i-(n-1)/2)*P);v.bs=sc}else{v.g.position.set(car.s*9.95,v.gp[0],v.gp[1]);v.bs=1}v.g.scale.setScalar(v.bs)});
  car.lab.visible=on;car.lab.scale.setScalar((P-.1)/.82*.94);car.lab.position.set(car.s*9.93,1.6-(P-.1)*.5625/2-.13,car.z0)}
function carGo(i){i=Math.max(0,Math.min(tvs.length-1,i));if(i!==car.f){car.f=i;car.lab.material.map.redraw();buzz()}carShow(i)}   /* the details always follow (carShow) */
/* portrait phones: each room frames its main piece (the upright About screen, the timeline board, the contact plinth) to fit the free area
   between the header and the sheet, tilting up a little when it hangs high. y/h: centre height and size of the piece, m: furthest the room allows */
function portr(){return innerWidth<=700&&innerWidth<innerHeight}
const HERO={skills:{y:1.62,w:2.75,h:3.3,m:5.9,f:9.37},about:{y:2.2,w:2.45,h:2.75,m:6.6},education:{y:2.25,w:2.75,h:2.5,m:6.6},contact:{x:-1.8,z:-37.7,y:2.05,w:2.4,h:3.6,m:6.8,e:2.15}};   /* e: eye height (contact looks from higher, so the rings sit below the lettering) */
function heroPose(id){const H=HERO[id],th=Math.tan(baseFov*Math.PI/360),[fw,fh]=carFree(),k=portr()?.88:.6,d=Math.max(1.5,Math.min(H.m,Math.max(H.w*innerHeight/(2*th*k*fw),H.h*innerHeight/(2*th*k*fh)))),   /* k: share of the free area the piece fills (desktop shows more of the room) */e=H.e||1.6;let y=H.y;if(portr()&&id==="education"){const pu=innerHeight/(2*d*th);y-=Math.max(0,(fh-H.h*pu)/4)/pu}   /* portrait phones, education: the board is width-bound, so it leaves spare height; lift it by half of the empty ceiling it would show under the tabs (all of it pressed the board against the tabs and bared the floor) */const pt=Math.atan2(y-e,d);
  if(id==="contact")return[H.x,H.z+d,0,pt,e];const sd=rooms[id].side==="L"?-1:1;return[sd*((H.f||9.95)-d),stops[rooms[id].idx],sd===-1?Math.PI/2:-Math.PI/2,pt]}
/* the room pieces first designed for portrait phones are now used everywhere (desktop too): upright About screen, timeline board,
   centred contact lettering and the skills monolith. The wide versions are still built (cheap) but stay hidden */
function layRooms(){const P=true;
  if(lay.eSl)lay.eSl.forEach(g=>{g.visible=!portr()});   /* portrait phones: no Education ceiling lights (the near one read as a bright bar across the top) */
if(lay.aL){lay.aL.visible=!P;lay.aP.visible=P}if(lay.eL){lay.eL.visible=!P;lay.eP.visible=P}if(lay.cL){lay.cL.visible=!P;lay.cP.visible=P}
  if(lay.sDial){const pt=innerWidth<innerHeight,sd=rooms.skills.side==="L"?-1:1;lay.sDial.position.z=lay.sDialZ-sd*(pt?0:1.3);chart.spin.parent.scale.setScalar(pt?.66:.8);   /* the dial: on the camera axis in portrait, left of the panel in landscape */
    lay.sDial.visible=!P;lay.sMono.visible=P;lay.sMono.userData.light.visible=P;[chart.pj,chart.rod,chart.call,chart.proj,chart.beam].forEach(o=>{if(o)o.visible=!P})}}   /* skills: monolith instead of dial, projector and floating card */
/* camera poses as [x, z, yaw, pitch, eye height] */
const roomPose=id=>{const r=rooms[id];if(HERO[id])return heroPose(id);if(!r.side)return[0,-33,0];const sd=r.side==="L"?-1:1;if(id==="projects"&&tvCar())return[sd*(9.95-carD()),tvs[car.f].g.position.z,sd===-1?Math.PI/2:-Math.PI/2];return[sd*camX(id),stops[r.idx],sd===-1?Math.PI/2:-Math.PI/2]};
const doorPose=i=>[DX[i],LZ+2.4,0];
/* lobby view: back far enough to show the whole wall, and fixed there (desktop). On screens too narrow for that (phones)
   it stands closer and follows the chosen door; the visitor can also drag it along the wall (see drag*) */
function lobbyPose(){const g=lobbyGeo(),x=DX[St.focus];return[g.mx>0?Math.max(-g.mx,Math.min(g.mx,x)):0,LZ+g.d,0,portr()?-.066:0]}   /* portrait phones: tilted down 3.8 degrees, so the wall fills the top of the screen (level, the dark soffit along the ceiling showed as a bar under the buttons) */
const fineP=matchMedia("(hover:hover) and (pointer:fine)").matches,K=k=>"<kbd>"+k+"</kbd>",DOT='<span class="dot"></span>';
function ui(){const inR=St.room,busy=!!tr,f=rooms[ORDER[St.focus]].name,tgt=inR||(tr&&tr.id);
  const showB=!!inR&&!busy;rb.classList.toggle("on",showB);document.body.classList.toggle("inroom",!!inR&&!(tr&&!tr.id));   /* in a room, or switching between rooms (not while heading back to the lobby): the phone top bar keys off this, so a room-to-room switch keeps the brand and tabs */rb.tabIndex=showB?0:-1;rb.setAttribute("aria-hidden",showB?"false":"true");   /* back button: rooms only */
  const hintR={skills:L("Point at a discipline to see its tools","הצביעו על תחום כדי לראות את הכלים שלו"),projects:L("Click a screen to see its slides","לחצו על מסך כדי לראות את המצגת")}[inR];
  const p=inR?(fineP&&hintR?hintR:"")
    :fineP?K("←")+K("→")+L(" Choose a door"," בחרו דלת")+DOT+K("↵")+"<span>"+L("Enter ","כניסה ל")+"<b>"+f+"</b></span>"+DOT+L("or click any door","או לחצו על דלת"):L("Drag to look along the wall","גררו כדי לסייר לאורך הקיר")+DOT+L("Tap a door to enter","הקישו על דלת כדי להיכנס");
  /* phones: lobby door buttons (prev / enter / next); hidden in rooms and while passing through a door */
  const showN=!fineP&&!inR&&!busy;lnav.classList.toggle("on",showN);lnav.setAttribute("aria-hidden",showN?"false":"true");lnav.querySelectorAll("button").forEach(b=>b.tabIndex=showN?0:-1);
  $("#lnn").textContent=f;$("#lnp").disabled=St.focus===0;$("#lnx").disabled=St.focus===ORDER.length-1;
  $("#prompt").innerHTML=p;document.querySelectorAll("#jump button").forEach(b=>b.classList.toggle("on",b.dataset.r===tgt));
  const jb=$("#jump"),jo=jb.querySelector(".on");if(jo&&jb.scrollWidth>jb.clientWidth+1){const a=jb.getBoundingClientRect(),c=jo.getBoundingClientRect();jb.scrollBy({left:c.left+c.width/2-a.left-a.width/2,behavior:calm?"auto":"smooth"})}}   /* phones, when the tabs overflow (large text): slide the strip so the current room's tab is in view (never scrollIntoView) */
/* About on a wide, tall screen: the wall screen carries the content, so the panel stays hidden. Landscape phones (short) keep the panel: the wall text is too small there */
const tvOnly=id=>id==="about"&&innerWidth>700&&innerHeight>520;
function enter(id){St.room=id;document.title=rooms[id].name+" · "+baseTitle;sheet(1);$("#pk").textContent=L("Room ","חדר ")+String(ORDER.indexOf(id)+1).padStart(2,"0")+" / "+String(ORDER.length).padStart(2,"0");panel.classList.toggle("tvonly",tvOnly(id));if(id==="skills"){chart.t0=performance.now()/1000;chart.sel=-1;chart.hover=-1;chart.listSet=-2}hoverTV=-1;const r=rooms[id];$("#pt").textContent=r.name;$("#pb").innerHTML=r.html();panel.style.setProperty("--c",r.c);clearTimeout(showT);showT=setTimeout(()=>{panel.classList.add("open");panel.scrollTop=0;if(id==="skills")requestAnimationFrame(carSync);if(!tvOnly(id))document.body.classList.add("panelopen")},800);ui()}
function leave(){St.room=null;document.title=baseTitle;clearTimeout(showT);panel.classList.remove("open");document.body.classList.remove("panelopen")}
const snap=p=>{MA.x=MB.x=p[0];MA.z=MB.z=p[1];MA.y=MB.y=p[2];MA.p=MB.p=p[3]||0;MA.h=MB.h=p[4]||1.6};
/* the change of place itself, done while the screen is dark */
function swap(id){const prev=St.room;if(prev)leave();
  if(id){snap(roomPose(id));enter(id);markVisited(id)}
  else{const k=ORDER.indexOf(prev);St.focus=k;ldoors[prev].a=1.5;snap(doorPose(k))}
  ui()}
/* go to a room (id) or back to the lobby (null): from the lobby, walk up to the door as it opens; then fade out, swap, fade in */
const FADE=.32;
function go(id){if(tr||St.room===id||(!id&&!St.room))return;
  if(id&&!St.room)St.focus=ORDER.indexOf(id);
  if(calm){swap(id);return}
  if(St.room){clearTimeout(showT);panel.classList.remove("open");document.body.classList.remove("panelopen")}
  const bk=!id;tr={id,t0:performance.now()/1000,ap:St.room?(bk?.42:FADE):1.15,fd:bk?.42:FADE,fi:bk?.75:.5,ez:bk};ui()}   /* back to the lobby: longer, eased fades (fd out, fi in); see frame */
const goRoom=go;
function up(){if(!St.room)go(ORDER[St.focus])}
function down(){if(St.room)go(null)}
/* arrow keys / door buttons move the selection; they also take the highlight back from a resting mouse hover */
const buzz=()=>{try{if(!fineP&&navigator.vibrate)navigator.vibrate(8)}catch(_){}};   /* a light tick on phones (Android) when the door changes */
function left(){if(!St.room&&!tr&&St.focus>0){St.focus--;St.hover=-1;buzz();ui()}}
function right(){if(!St.room&&!tr&&St.focus<ORDER.length-1){St.focus++;St.hover=-1;buzz();ui()}}
rb.onclick=down;$("#home").onclick=()=>{if(St.room)down()};   /* the name is a home link: back to the lobby */$("#bk").onclick=down;$("#lnp").onclick=left;$("#lnx").onclick=right;$("#lne").onclick=up;
$("#jump").onclick=e=>{const b=e.target.closest("[data-r]");if(b)goRoom(b.dataset.r)};
on(window,"keydown",e=>{
  if(a11yOpen())return;   /* the accessibility menu (a modal dialog) owns the keyboard */
  if(svP>=0){svKey(e);return}   /* slide viewer open: it owns the keyboard */
  if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;if(e.key==="Enter"&&e.target.closest("button,a"))return;
  const k={ArrowUp:up,ArrowDown:down,ArrowLeft:left,ArrowRight:right,Enter:up,Escape:()=>St.room&&down()}[e.key];if(k){e.preventDefault();k()}});
const ray=new THREE.Raycaster(),pt=new THREE.Vector2();
const aim=e=>{pt.set(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1);ray.setFromCamera(pt,cam)};
const skPin=()=>document.querySelectorAll("#pb .sk").forEach(el=>el.classList.toggle("pin",+el.dataset.i===chart.sel));
function toggleSel(i){if(skSheet()){if(chart.sel!==i){chart.sel=i;skPin()}skShow(i);return}   /* phone sheet: a tap selects (no toggle off) and scrolls the list so the line points at it */
  chart.sel=chart.sel===i?-1:i;skPin();
  const el=document.querySelector('#pb .sk[data-i="'+i+'"]');if(chart.sel>=0&&el)panelReveal(el)}
/* scroll a row of the panel into view by scrolling the panel alone. Not scrollIntoView: iOS Safari also scrolls the page with it, which shoves the
   whole fixed layout up and, with the phone sheet lowered, scrolls the title out of the bar. Nothing scrolls while the sheet is lowered */
function panelReveal(el){if(panel.classList.contains("peek"))return;const r=el.getBoundingClientRect(),pr=panel.getBoundingClientRect();let d=0;
  if(r.top<pr.top+8)d=r.top-pr.top-8;else if(r.bottom>pr.bottom-8)d=Math.min(r.bottom-pr.bottom+8,r.top-pr.top-8);if(Math.abs(d)>1)panel.scrollBy({top:d,behavior:calm?"auto":"smooth"})}
/* phone carousel <-> details: while the sheet is raised the TV and the card the sheet shows are always the same project.
   The skills room does the same on touch screens: the row the sheet shows is the discipline lit on the monolith (when the list scrolls at all).
   The sheet "shows" the card under a line that moves from the top of the visible sheet to its bottom as the list scrolls (so the first and last cards are reachable);
   carTo(i) is the inverse, the scroll that puts the point of card i at the line's own fraction under that line (so its header is never pushed out above the sheet). TV -> details: carShow scrolls there. Details -> TV: carSync on every scroll.
   pbGo marks a scroll carShow started: its scroll events are ignored until it arrives (or the user touches the sheet), so a smooth scroll never drags the TV
   back through the cards it passes. Quick successive changes (fast swipes, live updates during a drag) jump instead of scrolling, so the details never lag */
let pbGo=null,pbRaf=0,pbLast=0;
const pbUp=()=>panel.classList.contains("open")&&!panel.classList.contains("peek");
const carSheet=()=>St.room==="projects"&&tvCar()&&pbUp();
const skSheet=()=>St.room==="skills"&&!fineP&&pbUp()&&panel.scrollHeight-panel.clientHeight>1;
const pbRows=()=>[...document.querySelectorAll(St.room==="skills"?"#pb .sk[data-i]":"#pb .card[data-i]")];
function pbView(){const pr=panel.getBoundingClientRect(),top=Math.max(pr.top,0),bot=Math.min(pr.bottom,innerHeight-OB);return{pr,top,vh:bot-top,mx:panel.scrollHeight-panel.clientHeight}}
function carTo(i){const cs=pbRows(),el=cs.find(e=>+e.dataset.i===i);if(!el)return null;const v=pbView();
  if(el===cs[0])return 0;if(el===cs[cs.length-1])return Math.max(0,v.mx);   /* the ends go all the way: the first card keeps the room's headline in view (the line formula alone scrolled past it) */const r=el.getBoundingClientRect(),C=r.top-v.top+panel.scrollTop,dn=v.mx+v.vh-r.height;   /* C: the scroll that puts the card's top at the sheet's top */
  return v.mx>1&&dn>1?Math.max(0,Math.min(v.mx,C*v.mx/dn)):0}   /* the card's point at the same fraction f of its height as the line (f = scroll/max) sits under the line: its top stays in view near the start of the list, its end near the end (centring it pushed the header of a tall early card above the sheet) */
function cardHL(i){document.querySelectorAll("#pb .card[data-i]").forEach(el=>el.classList.toggle("hl",+el.dataset.i===i))}
function pbTo(s,jump){const now=performance.now(),j=jump||calm||now-pbLast<350;pbLast=now;
  if(Math.abs(panel.scrollTop-s)<2){pbGo=null;return}pbGo={s,t:now};panel.scrollTo({top:s,behavior:j?"auto":"smooth"})}
function carShow(i,jump){if(!carSheet()){focusCard(i);return}const s=carTo(i);if(s===null)return;cardHL(i);pbTo(s,jump)}
function skShow(i,jump){if(!skSheet())return;const s=carTo(i);if(s!==null)pbTo(s,jump)}
function carSync(){pbRaf=0;if(!(carSheet()||skSheet())||tr||car.d)return;
  if(pbGo){if(Math.abs(panel.scrollTop-pbGo.s)>2&&performance.now()-pbGo.t<900)return;pbGo=null}   /* still on its way to the card carShow asked for */
  const v=pbView();if(v.vh<40)return;const y=v.top+v.vh*(v.mx>1?Math.min(1,panel.scrollTop/v.mx):0);let b=-1,bd=1e9;
  pbRows().forEach(el=>{const r=el.getBoundingClientRect(),d=y<r.top?r.top-y:y>r.bottom?y-r.bottom:0;if(d<bd){bd=d;b=+el.dataset.i}});
  if(b<0)return;if(St.room==="skills"){if(b!==chart.sel){chart.sel=b;skPin();buzz()}return}cardHL(b);if(b===car.f)return;car.f=b;car.lab.material.map.redraw();buzz()}
const pbUser=()=>{pbGo=null};on(panel,"touchstart",pbUser,{passive:true});on(panel,"wheel",pbUser,{passive:true});   /* the user takes over the sheet: stop ignoring its scrolls */
on(panel,"scroll",()=>{if(!pbRaf)pbRaf=requestAnimationFrame(carSync)},{passive:true});
function focusCard(i){const el=document.querySelector('#pb .card[data-i="'+i+'"]');if(!el)return;panelReveal(el);el.classList.add("hl");setTimeout(()=>el.classList.remove("hl"),1600)}
/* slide viewer: a full-screen overlay that pages through a project's slide images */
/* Pages: thumbnails, progress bar, preloading, slide transitions, swipe, click zones, full screen.
   Paging past the last slide continues into the next project's deck (and back past the first into the previous one). */
const sv=$("#sv"),svimg=$("#svimg"),svfig=$("#svfig"),svth=$("#svth");let svP=-1,svK=0,svRet=null,svSw=null,svTok=0,svHideT=0;
const svHas=i=>i>=0&&i<projects.length&&projects[i].sl&&projects[i].sl.length;
const svNear=(i,d)=>{for(let j=i+d;j>=0&&j<projects.length;j+=d)if(svHas(j))return j;return -1};
function svLoad(i){const p=projects[i];sv.style.setProperty("--c",tvCol(i));$("#svk").textContent=L("Project ","פרויקט ")+(i+1)+L(" of "," מתוך ")+projects.length;$("#svt").textContent=p.t;
  svth.innerHTML=p.sl.map((u,k)=>`<button data-k="${k}" aria-label="${L("Slide","שקף")} ${k+1}"><img src="${u}" alt="" loading="lazy" draggable="false"></button>`).join("");
  p.sl.forEach(u=>{new Image().src=u});
  const pp=svNear(i,-1),np=svNear(i,1);
  $("#svpp").hidden=pp<0;$("#svnp").hidden=np<0;
  if(pp>=0)$("#svpp").innerHTML="‹ <span>"+esc(projects[pp].t)+"</span>";if(np>=0)$("#svnp").innerHTML="<span>"+esc(projects[np].t)+"</span> ›";
  $("#svpp").dataset.i=pp;$("#svnp").dataset.i=np}
function svShow(d){const p=projects[svP],s=p.sl,n=s.length,tok=++svTok,last=svK===n-1,np=svNear(svP,1),pp=svNear(svP,-1);
  $("#svn").textContent=(svK+1)+" / "+n;$("#svpr").style.width=((svK+1)/n*100)+"%";
  svth.querySelectorAll("button").forEach((b,k)=>{const on=k===svK;b.classList.toggle("on",on);if(on){b.setAttribute("aria-current","true");const r=b.getBoundingClientRect(),q=svth.getBoundingClientRect(),d=r.left-q.left-(q.width-r.width)/2;if(Math.abs(d)>1)svth.scrollBy({left:d,behavior:calm?"auto":"smooth"})}else b.removeAttribute("aria-current")});
  $("#svp").disabled=svK===0&&pp<0;$("#svq").disabled=last&&np<0;
  $("#svp").setAttribute("aria-label",svK===0&&pp>=0?L("Previous project: ","הפרויקט הקודם: ")+projects[pp].t:L("Previous slide","השקף הקודם"));
  $("#svq").setAttribute("aria-label",last&&np>=0?L("Next project: ","הפרויקט הבא: ")+projects[np].t:L("Next slide","השקף הבא"));
  $("#svnp").classList.toggle("hot",last&&np>=0);
  $("#svend").textContent=last&&np>=0?L("Next: ","הבא: ")+projects[np].t+" ›":"";$("#svend").classList.toggle("on",last&&np>=0);
  svfig.classList.add("loading");
  const im=new Image();im.src=s[svK];(im.decode?im.decode():Promise.resolve()).catch(()=>{}).then(()=>{if(tok!==svTok)return;
    svimg.src=s[svK];svimg.alt=p.t+L(", slide ",", שקף ")+(svK+1)+L(" of "," מתוך ")+n;svfig.classList.remove("loading");
    if(d&&!calm&&svimg.animate)svimg.animate([{opacity:0,transform:`translateX(${d*40}px) scale(.985)`},{opacity:1,transform:"none"}],{duration:280,easing:"cubic-bezier(.2,.8,.2,1)"})})}
function svGo(d){const n=projects[svP].sl.length;
  if(svK+d>=0&&svK+d<n){svK+=d;svShow(d);return}
  const j=svNear(svP,d);if(j<0)return;svP=j;svK=d>0?0:projects[j].sl.length-1;svLoad(j);svShow(d)}
function svTo(k){if(k===svK)return;const d=k>svK?1:-1;svK=k;svShow(d)}
function openSlides(i,k=0){if(!svHas(i))return;clearTimeout(svHideT);if(svP<0)svRet=document.activeElement;svP=i;svK=k;svLoad(i);svShow(0);
  sv.hidden=false;document.body.classList.add("svopen");requestAnimationFrame(()=>sv.classList.add("show"));$("#svx").focus({preventScroll:true})}
function closeSlides(){if(svP<0)return;svP=-1;svTok++;sv.classList.remove("show");document.body.classList.remove("svopen");
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
  svHideT=setTimeout(()=>{sv.hidden=true},calm?0:220);if(svRet&&svRet.focus)svRet.focus({preventScroll:true})}   /* preventScroll: iOS Safari otherwise scrolls the page to reveal the focused control, shifting the fixed layout (the viewer's top bar went off screen) */
function svFull(){if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});else if(sv.requestFullscreen)sv.requestFullscreen().catch(()=>{})}
function svKey(e){const k=e.key;
  if(k==="ArrowRight"||k==="PageDown"||(k===" "&&!e.target.closest("button"))){e.preventDefault();svGo(1)}
  else if(k==="ArrowLeft"||k==="PageUp"){e.preventDefault();svGo(-1)}
  else if(k==="Home"){e.preventDefault();svTo(0)}else if(k==="End"){e.preventDefault();svTo(projects[svP].sl.length-1)}
  else if(k==="Escape"){if(!document.fullscreenElement){e.preventDefault();closeSlides()}}
  else if(k==="f"||k==="F"){if(!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();svFull()}}
  else if(k==="Tab"){const f=[...sv.querySelectorAll("button")].filter(b=>!b.disabled&&!b.hidden&&b.offsetParent),j=f.indexOf(document.activeElement);if(!f.length)return;e.preventDefault();f[(j+(e.shiftKey?-1:1)+f.length)%f.length].focus()}}
if(!document.fullscreenEnabled)$("#svf").hidden=true;
on(document,"fullscreenchange",()=>{$("#svf").setAttribute("aria-label",document.fullscreenElement?L("Exit full screen","יציאה ממסך מלא"):L("Full screen","מסך מלא"))});
$("#svx").onclick=closeSlides;$("#svf").onclick=svFull;$("#svp").onclick=()=>svGo(-1);$("#svq").onclick=()=>svGo(1);
$("#svpp").onclick=e=>{const j=+e.currentTarget.dataset.i;if(j>=0)openSlides(j)};$("#svnp").onclick=e=>{const j=+e.currentTarget.dataset.i;if(j>=0)openSlides(j)};
svth.onclick=e=>{const b=e.target.closest("[data-k]");if(b)svTo(+b.dataset.k)};
const svBg=t=>t===sv||t.classList.contains("svstage");let svDn=false;   /* close only when the tap both started and ended on the backdrop: after a slide tap pages on pointerup, the swapped image can briefly collapse, so iOS re-targeted the click at the stage and closed the viewer */
sv.addEventListener("pointerdown",e=>{svDn=svBg(e.target)});
sv.addEventListener("click",e=>{const d=svDn;svDn=false;if(d&&svBg(e.target))closeSlides()});
/* on the slide: swipe to page; a tap on the left third goes back, anywhere else goes forward */
svfig.addEventListener("pointerdown",e=>{svSw={x:e.clientX,y:e.clientY}});
svfig.addEventListener("pointerup",e=>{const s=svSw;svSw=null;if(!s)return;const dx=e.clientX-s.x;
  if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(e.clientY-s.y))svGo(dx<0?1:-1);
  else if(Math.abs(dx)<8){const r=svimg.getBoundingClientRect();if(e.clientX>=r.left&&e.clientX<=r.right)svGo(e.clientX<r.left+r.width/3?-1:1)}});
svfig.addEventListener("pointercancel",()=>{svSw=null});
const barHit=()=>ray.intersectObjects(chart.bars.map(b=>b.m))[0],tvHit=()=>ray.intersectObjects(tvs.map(v=>v.screen))[0];
$("#c").addEventListener("pointerdown",e=>{aim(e);
  if(St.room==="skills"){chart.drag={x:e.clientX,lx:e.clientX,m:false};try{$("#c").setPointerCapture(e.pointerId)}catch(_){}return}
  if(St.room==="projects"&&tvCar()){car.d={f0:car.f,id:e.pointerId,sx:e.clientX,sy:e.clientY,lx:e.clientX,lt:performance.now()/1000,z0:MB.z,z:MB.z,v:0,on:false};try{$("#c").setPointerCapture(e.pointerId)}catch(_){}return}   /* carousel: decided on release (tap or swipe) */
  if(St.room==="projects"){const h=tvHit();if(h){focusCard(h.object.userData.tv);openSlides(h.object.userData.tv);return}}
  if(!St.room&&!tr){lsw={x:e.clientX,y:e.clientY};if(!fineP){dragStart(e);try{$("#c").setPointerCapture(e.pointerId)}catch(_){}}}});
$("#c").addEventListener("pointermove",e=>{aim(e);
  if(chart.drag){const d=chart.drag;if(Math.abs(e.clientX-d.x)>5)d.m=true;if(d.m){chart.vel=(e.clientX-d.lx)*.011*chart.s;chart.spin.rotation.y+=chart.vel;$("#c").style.cursor="grabbing"}d.lx=e.clientX;return}
  let cur=false;if(!St.room&&!tr){const h=ray.intersectObjects(pick)[0],i=h?ORDER.indexOf(h.object.userData.room):-1;
    if(i>=0&&fineP&&lobbyGeo().mx===0&&i!==St.focus){St.focus=i;ui()}   /* desktop (fixed view): pointing at a door selects it, so crossing the wall between doors keeps it lit instead of flashing back */
    St.hover=i;cur=!!h}
  if(St.room==="skills"){if(lay.sMono&&lay.sMono.visible){const i=fineP?monoHit():-1;chart.hover=i;$("#c").style.cursor=i>=0?"pointer":"default";return}const h=barHit();chart.hover=h?h.object.userData.sk:-1;$("#c").style.cursor=h?"pointer":"grab";return}
  if(St.room==="projects"){const h=tvHit();hoverTV=h?h.object.userData.tv:-1;cur=cur||!!h}
  $("#c").style.cursor=cur?"pointer":"default"});
const endDrag=e=>{const d=chart.drag;if(!d)return;chart.drag=null;
  if(!d.m){aim(e);let i=-1;if(lay.sMono&&lay.sMono.visible)i=monoHit();else{const h=barHit();if(h)i=h.object.userData.sk}if(i>=0)toggleSel(i);else if(chart.sel>=0)toggleSel(chart.sel)}};   /* portrait: taps on the monolith's index */
let lsw=null;
/* carousel: the view follows a horizontal drag; on release it snaps to the TV nearest where the flick would carry it. A tap opens the centred TV, or centres a side one */
const carWpp=()=>2*Math.abs(9.95-Math.abs(MB.x))*Math.tan(baseFov*Math.PI/360)/innerHeight,carRd=()=>-car.dir;   /* world units per pixel at the wall; the z direction of screen-right */
$("#c").addEventListener("pointermove",e=>{const d=car.d;if(!d||d.id!==e.pointerId)return;const dx=e.clientX-d.sx;
  if(!d.on&&Math.abs(dx)>8&&Math.abs(dx)>Math.abs(e.clientY-d.sy))d.on=true;if(!d.on)return;
  const za=tvs[0].g.position.z,zb=tvs[tvs.length-1].g.position.z,lo=Math.min(za,zb)-.15,hi=Math.max(za,zb)+.15,now=performance.now()/1000,w=carWpp();
  d.z=Math.max(lo,Math.min(hi,d.z0-carRd()*dx*w));{let b=0;tvs.forEach((v,i)=>{if(Math.abs(v.g.position.z-d.z)<Math.abs(tvs[b].g.position.z-d.z))b=i});if(b!==car.f){car.f=b;car.lab.material.map.redraw();buzz();carShow(b,true)}}   /* live: the pager and the details follow the TV nearest the view */d.v=d.v*.6+(-carRd()*(e.clientX-d.lx)*w/Math.max(.008,now-d.lt))*.4;d.lx=e.clientX;d.lt=now});
$("#c").addEventListener("pointerup",e=>{const d=car.d;if(!d||d.id!==e.pointerId)return;car.d=null;
  if(d.on){MA.z=MB.z;const dx=e.clientX-d.sx;let b=0;tvs.forEach((v,i)=>{if(Math.abs(v.g.position.z-d.z)<Math.abs(tvs[b].g.position.z-d.z))b=i});
    if(b===d.f0&&Math.abs(dx)>30)b=d.f0+(dx<0?1:-1);carGo(b);return}   /* the TV nearest the view; a short swipe still moves one (finger left = next) */
  if(Math.hypot(e.clientX-d.sx,e.clientY-d.sy)<10&&St.room==="projects"){aim(e);const h=tvHit();if(!h)return;const i=h.object.userData.tv;if(i===car.f)openSlides(i);else carGo(i)}});
$("#c").addEventListener("pointercancel",()=>{car.d=null});
/* lobby: a door opens on release, never after a drag (touch drags pan the view; see drag*) */
$("#c").addEventListener("pointermove",e=>{if(!fineP)dragMove(e)});
$("#c").addEventListener("pointerup",e=>{const s=lsw,dragged=drag.on||drag.moved;lsw=null;if(!fineP)dragEnd();if(!s||St.room||tr||dragged)return;
  if(Math.hypot(e.clientX-s.x,e.clientY-s.y)<10){aim(e);const h=ray.intersectObjects(pick)[0];if(h)go(h.object.userData.room)}});
$("#c").addEventListener("pointercancel",()=>{lsw=null;if(!fineP)dragEnd()});
$("#c").addEventListener("pointerup",endDrag);$("#c").addEventListener("pointercancel",()=>{chart.drag=null});
$("#c").addEventListener("pointerleave",()=>{hoverTV=-1;St.hover=-1;if(St.room==="skills"&&!chart.drag)chart.hover=-1});
$("#pb").addEventListener("pointerover",e=>{if(e.pointerType!=="mouse")return;if(St.room==="skills"){const r=e.target.closest(".sk");chart.hover=r?+r.dataset.i:-1}
  if(St.room==="projects"){const c=e.target.closest(".card[data-i]");hoverTV=c?+c.dataset.i:-1}});
$("#pb").addEventListener("pointerleave",e=>{if(e.pointerType!=="mouse")return;chart.hover=-1;hoverTV=-1});
function pbAct(el){const b=el.closest("[data-sv]");if(b){openSlides(+b.dataset.sv);return true}const r=el.closest(".sk");if(r&&St.room==="skills"){toggleSel(+r.dataset.i);return true}return false}
let pbTap=null,pbSkip=0;
$("#pb").addEventListener("pointerdown",e=>{pbTap=e.pointerType==="mouse"?null:{x:e.clientX,y:e.clientY,t:performance.now()}});
$("#pb").addEventListener("pointerup",e=>{const s=pbTap;pbTap=null;if(!s||Math.hypot(e.clientX-s.x,e.clientY-s.y)>10||performance.now()-s.t>700)return;if(pbAct(e.target))pbSkip=performance.now()+700});
$("#pb").addEventListener("pointercancel",()=>{pbTap=null});
$("#pb").addEventListener("click",e=>{if(performance.now()<pbSkip&&(e.target.closest("[data-sv]")||e.target.closest(".sk")))return;pbAct(e.target)});

/* per-frame effects for the chart and the TVs */
function fx(t){
  const cr=car.lab&&car.lab.visible;if(cr)car.lab.position.z=cam.position.z;   /* the pager stays centred under the view */
  if(cr){const pt=portr(),wpp=carWpp(),hT=(carPitch()-.1)*.5625,gp=carFree()[1]/2-hT/2/wpp,lift=pt?Math.max(0,Math.min(80,gp*.33-4))*wpp:0;tvs.forEach(v=>{v.g.position.y=1.6+lift})}   /* portrait carousel: the TVs sit higher, closing the gap under the top bar (~77px at peek, less as the sheet rises); the pager stays put. Not in landscape: there carFree() does not count the tab band, so a lift pushed the TVs up into it */
  tvs.forEach(v=>{const on=St.room==="projects"&&v.i===(cr?car.f:hoverTV);v.k+=((on?1:0)-v.k)*.15;v.g.scale.setScalar(v.bs*(1+v.k*(cr?.02:.04)));v.mat.color.setScalar(cr?.5+v.k*.55:.9+Math.sin(t*1.3+v.i)*.025+v.k*.2)});
  if(!chart.spin)return;
  const inR=St.room==="skills",act=inR?(chart.hover>=0?chart.hover:chart.sel):-1;
  if(!chart.drag){chart.spin.rotation.y+=chart.vel;chart.vel*=.93;if(Math.abs(chart.vel)<.001&&!calm&&!(inR&&act>=0))chart.spin.rotation.y+=.0025}
  const rot=chart.spin.rotation.y;
  chart.bars.forEach((b,i)=>{
    const gr=inR?Math.min(1,Math.max(0,(t-chart.t0-i*.06)/.8)):0,e=1-Math.pow(1-gr,3),on=i===act;
    b.lift+=((on?.15:0)-b.lift)*.15;b.hh+=(.07*e+b.lift-b.hh)*.2;b.m.scale.z=Math.max(b.hh,.004);
    b.k+=((on?1:0)-b.k)*.18;
    b.mat.emissiveIntensity+=((on?.05:(act>=0?.02:.05))-b.mat.emissiveIntensity)*.15;
    b.mat.opacity+=((act>=0&&!on?.4:1)-b.mat.opacity)*.15;
    b.edge.material.opacity=.9*b.k;b.mat.color.copy(b.col).lerp(SKB,.6*b.k).multiplyScalar(1-.18*b.k);b.mat.emissive.copy(b.mat.color);   /* the active arc turns brass */
    b.lb.material.opacity=e*(act>=0&&!on?.35:1);b.lb.material.color.setRGB(1,1-.2*b.k,1-.48*b.k);   /* active name turns brass */
    /* names run around the rim; their top always points away from the viewer so they read upright */
    b.lb.rotation.z=(chart.s*Math.cos(b.a+rot)>0?b.a:b.a+Math.PI)-Math.PI/2});
  const wallP=!!chart.proj&&innerWidth>=innerHeight;   /* landscape: project onto the side wall; portrait phones: floating card */
  if(chart.callSet!==act){chart.callSet=act;drawCall(act);drawProj(act);chart.dirA=act;if(chart.dirT)chart.dirT.redraw();if(chart.proj&&!calm)chart.proj.material.opacity*=.3}   /* slide change: brief dip, like a projector */
  chart.call.material.opacity+=((act>=0&&!wallP?1:0)-chart.call.material.opacity)*.2;
  if(chart.proj){const po=wallP&&inR?1:0;chart.proj.material.opacity+=(po-chart.proj.material.opacity)*(calm?1:.12);chart.beam.material.opacity=.045*chart.proj.material.opacity}
  if(chart.listSet!==act){chart.listSet=act;document.querySelectorAll("#pb .sk").forEach(el=>el.classList.toggle("on",+el.dataset.i===act))}
}

/* lobby: exploration loop. Visited rooms are remembered (localStorage), marked on their doors and counted in the HUD;
   seeing all five draws a brass line under the name and shows a one-time "let's talk" toast. */
let visited=new Set(),toastSeen=false,pendingToast=false,toastT=0;
try{const v=JSON.parse(localStorage.getItem("gs-visited")||"[]");if(Array.isArray(v))v.forEach(id=>{if(ORDER.includes(id))visited.add(id)})}catch(_){}
try{toastSeen=localStorage.getItem("gs-toast")==="1"}catch(_){}
const xpEl=$("#xp"),toastEl=$("#toast");$("#toastl").href=linkedin;
function xpUI(bump){document.querySelectorAll("#jump button").forEach(b=>b.classList.toggle("v",visited.has(b.dataset.r)));$("#xpn").textContent=visited.size;xpEl.querySelectorAll(".ticks i").forEach((el,i)=>el.classList.toggle("on",visited.has(ORDER[i])));xpEl.classList.toggle("all",visited.size===ORDER.length);
  if(bump&&!calm){xpEl.classList.remove("bump");void xpEl.offsetWidth;xpEl.classList.add("bump")}}
function markVisited(id){if(visited.has(id))return;visited.add(id);try{localStorage.setItem("gs-visited",JSON.stringify([...visited]))}catch(_){}setTimeout(()=>{if(!dead)xpUI(true)},650);if(visited.size===ORDER.length&&!toastSeen)pendingToast=true}
function showToast(){if(dead)return;toastSeen=true;try{localStorage.setItem("gs-toast","1")}catch(_){}toastEl.classList.add("on");clearTimeout(toastT);toastT=setTimeout(hideToast,10000)}
function hideToast(){if(!dead)toastEl.classList.remove("on")}
$("#toastx").onclick=hideToast;xpUI(false);
ORDER.forEach(id=>{if(visited.has(id))ldoors[id].dv=1});LX.doneV=visited.size===ORDER.length?3.6:0;   /* returning visitors see their marks at once */

/* lobby: input. Any key or click skips the intro; idle time arms the attract pulse */
let introSkip=calm,introDone=calm,lastIn=performance.now()/1000,attracted=false;
const noteIn=()=>{lastIn=performance.now()/1000;attracted=false;if(!introDone)introSkip=true};
on(window,"keydown",noteIn);on(window,"pointerdown",noteIn);on(window,"wheel",noteIn,{passive:true});
on($("#c"),"pointermove",()=>{lastIn=performance.now()/1000;attracted=false});

/* lobby: per-frame effects (intro sequence, wash breathing, visited marks, payoff, attract pulse) */
const sm=(a,b,v)=>{const x=Math.min(1,Math.max(0,(v-a)/(b-a)));return x*x*(3-2*x)},SLOT=new THREE.Color(0xfff1e0),COVE=new THREE.Color(WARM);
function lobbyFx(t,dt,t0){const it=introSkip?99:(t-t0)*1.5,   /* the intro clock runs 1.5x: the whole sequence takes ~1.7 s */inL=!St.room,ke=k=>calm?1:1-Math.exp(-dt*k);
  if(!introDone){   /* lights come on in sequence: ceiling slots, wall wash, each door left to right, then the name rises in */
    const s1=sm(.15,.6,it),s2=sm(.5,1.2,it),s4=sm(1.75,2.55,it),gl=.3+.7*sm(.1,1.3,it),dk=dim?.62:1;
    LX.slots.forEach(m=>m.material.color.copy(SLOT).multiplyScalar(s1));LX.cove.material.color.copy(COVE).multiplyScalar(s2);LX.washK=s2;
    ORDER.forEach((id,i)=>{const d=ldoors[id];d.iv=sm(.95+i*.16,1.4+i*.16,it);d.lb.material.opacity=d.iv});
    LX.name.material.opacity=s4;LX.name.position.y=LX.ny-(1-s4)*.16;
    ambL.intensity=.36*dk*gl;hemL.intensity=.42*dk*gl;hallLights.forEach(([l,b])=>l.intensity=b*dk*gl);
    if(it>2.6)introDone=true}
  const wk=LX.washK===undefined?1:LX.washK;
  LX.wash.material.opacity=.55*wk*(1+(calm?0:.07*Math.sin(t*.55)));   /* the wash breathes, very slightly */
  if(inL){ORDER.forEach(id=>{const d=ldoors[id];d.dv+=((visited.has(id)?1:0)-d.dv)*ke(3)});   /* marks grow in once you are back in the lobby */
    LX.doneV+=((visited.size===ORDER.length?3.6:0)-LX.doneV)*ke(1.2)}
  ORDER.forEach(id=>{const d=ldoors[id];d.dot.scale.setScalar(Math.max(.001,d.dv*d.iv));d.dot.visible=d.dv>.01});
  LX.done.scale.x=Math.max(.001,LX.doneV);LX.done.visible=LX.doneV>.01;
  if(pendingToast&&inL&&!tr){pendingToast=false;setTimeout(showToast,1400)}
  if(inL&&!tr&&introDone&&!calm&&!attracted&&t-lastIn>6.5){attracted=true;ldoors[ORDER[St.focus]].pulse=t}}
/* lobby: drag to pan (touch / coarse pointers only). The view follows the finger along the wall; on release it carries on
   a little with the flick and eases to the nearest door, which becomes the chosen one. Desktop keeps a fixed camera. */
const drag={on:false,x:0,x0:0,sx:0,s0:0,sy:0,lx:0,lt:0,v:0,mv:0,moved:false,id:-1};
const lobbyGeo=()=>{const th=Math.tan(baseFov*Math.PI/360),a=innerWidth/innerHeight,half=DX[DX.length-1]+2.4,need=half/(th*a),d=need>11?7:Math.max(6.5,need);return{th,d,mx:Math.max(0,half-d*th*a)}};
function dragStart(e){drag.id=e.pointerId;drag.sx=drag.s0=drag.lx=e.clientX;drag.mv=0;drag.sy=e.clientY;drag.lt=performance.now()/1000;drag.x0=drag.x=MB.x;drag.v=0;drag.moved=false;drag.on=false}
function dragMove(e){if(drag.id!==e.pointerId||St.room||tr)return;const dx=e.clientX-drag.sx;
  if(!drag.moved&&Math.abs(dx)>8&&Math.abs(dx)>Math.abs(e.clientY-drag.sy)){drag.moved=true;drag.on=true;drag.sx=e.clientX;drag.x0=MB.x}   /* the wall follows from here, so leaving the 8px dead zone does not jump it */
  if(!drag.on)return;const dx2=e.clientX-drag.sx;const g=lobbyGeo(),wpp=2*g.d*g.th/innerHeight,now=performance.now()/1000,lim=g.mx+.6;
  drag.x=Math.max(-lim,Math.min(lim,drag.x0-dx2*wpp));const dtm=Math.max(.008,now-drag.lt);drag.v=drag.v*.6+(-(e.clientX-drag.lx)*wpp/dtm)*.4;drag.lx=e.clientX;drag.lt=now}
/* release: the door nearest the view; a swipe that did not get that far still moves one door (finger left = next). No speed projection:
   iOS touch timing makes it jumpy. The glide to the door starts from the view as it is, moving at the speed the view had (drag.mv), so it neither jolts nor stops dead */
function dragEnd(){if(!drag.on){drag.id=-1;return}let b=0;DX.forEach((x,i)=>{if(Math.abs(x-drag.x)<Math.abs(DX[b]-drag.x))b=i});
  const dx=drag.lx-drag.s0;if(b===St.focus&&Math.abs(dx)>30)b=Math.max(0,Math.min(DX.length-1,St.focus+(dx<0?1:-1)));
  MA.x=MB.x+Math.max(-DSP*.8,Math.min(DSP*.8,drag.mv*.3));drag.on=false;drag.id=-1;if(b!==St.focus){St.focus=b;buzz();ui()}}

/* phone sheet: 0 peek (title only, the room fills the screen), 1 half, 2 full */
let shS=1,shD=null;
/* carousel: align the details only after the sheet's .4s max-height transition has ended (transitionend, 800ms fallback). A fixed 450ms timer
   measured a sheet that was still growing on iPhones (the transition starts a frame or two late), so carTo() overshot and scrolled past the card's header */
let shAT=0,shAE=null;function shAlign(){clearTimeout(shAT);if(shAE)panel.removeEventListener("transitionend",shAE);
  const done=()=>{clearTimeout(shAT);panel.removeEventListener("transitionend",shAE);shAE=null;requestAnimationFrame(()=>{if(St.room!=="skills")carShow(car.f,true);else if(chart.sel>=0)skShow(chart.sel,true);else carSync()})};
  shAE=e=>{if(e.target===panel&&e.propertyName==="max-height")done()};panel.addEventListener("transitionend",shAE);shAT=setTimeout(done,800)}
function sheet(k){shS=Math.max(0,Math.min(2,k));panel.classList.toggle("peek",shS===0);panel.classList.toggle("full",shS===2);$("#sh").setAttribute("aria-expanded",shS>0?"true":"false");const pd=$("#pdet");pd.firstChild.textContent=shS===0?L("Details","פרטים"):L("Minimize","מזעור");pd.classList.toggle("up",shS>0);pd.setAttribute("aria-expanded",shS>0?"true":"false");   /* one button: raises the lowered sheet, lowers a raised one */if(shS>0&&(St.room==="projects"&&tvCar()||St.room==="skills"&&!fineP))shAlign();   /* raised or resized in the carousel: line the details up with the centred TV once the sheet has its final height */if(shS===0)panel.scrollTop=0}
const shGrab=e=>{if(innerWidth>700||e.pointerType==="mouse"&&e.button)return;const h=e.target.closest(".sh,.kick,h2");if(!h)return;shD={y:e.clientY,t:performance.now(),moved:false};try{h.setPointerCapture(e.pointerId)}catch(_){}};   /* captured: the release still counts when the finger has left the bar */
on(panel,"pointerdown",shGrab);on($("#pdet"),"click",()=>sheet(shS===0?1:0));on($("#pback"),"click",()=>go(null));
on(panel,"pointermove",e=>{if(shD&&Math.abs(e.clientY-shD.y)>8)shD.moved=true});
on(panel,"pointerup",e=>{const d=shD;shD=null;if(!d)return;const dy=e.clientY-d.y;
  if(Math.abs(dy)>36)sheet(shS+(dy<0?1:-1));else if(!d.moved&&e.target.closest(".sh,.kick,h2"))sheet(shS===0?1:0)});
on(panel,"pointercancel",()=>{shD=null});
/* adaptive resolution: averages frame time over ~1.5 s once the intro is over; below ~40 fps it lowers the pixel ratio a step */
let pfN=0,pfS=0,pfT0=-1;
function perf(t,raw){if(QPIN||dprQ<=1||document.hidden||tr||svP>=0||drag.on){pfN=pfS=0;return}if(pfT0<0)pfT0=t;if(t-pfT0<3.5)return;
  if(raw>0&&raw<.5){pfN++;pfS+=raw}if(pfN<90)return;const avg=pfS/pfN;pfN=0;pfS=0;
  if(avg>1/40){dprQ=Math.max(1,Math.round((dprQ-.25)*4)/4);size()}}

/* lobby: portals. The most-open door shows its actual room. A second camera stands in the room as if the doorway were the room's
   entrance: the doorway maps onto the spot the room's own camera takes, so walking up to a door moves the view inside it with
   correct parallax, and at the fade the doorway shows exactly the view you arrive to. The room is rendered into a half-size
   texture that the space behind the door samples at screen coordinates. A clip plane at the room camera removes anything
   between the portal camera and the room. Only one door renders; a barely-open door refreshes every other frame. */
const pRTs=[new THREE.WebGLRenderTarget(2,2),new THREE.WebGLRenderTarget(2,2)],pCam=new THREE.PerspectiveCamera();pCam.matrixAutoUpdate=false;
const pM=new THREE.Matrix4(),pR=new THREE.Matrix4(),pP=new THREE.Matrix4(),pT=new THREE.Matrix4(),pV=new THREE.Vector3(),pO=new THREE.Vector3(),pClip=new THREE.Plane(),pBuf=new THREE.Vector2();
/* desktop keeps a live view in the two most-open doors (each with its own target), so a door that is closing while the next opens
   keeps its room instead of snapping to the flat hue as the other overtakes it. Phones: one */
function portal(){ORDER.forEach(id=>{ldoors[id].vm.uniforms.mixv.value=0});if(St.room)return;
  const open=ORDER.filter(id=>ldoors[id].a>.03).sort((a,b)=>ldoors[b].a-ldoors[a].a).slice(0,fineP?2:1);if(!open.length)return;
  R.getDrawingBufferSize(pBuf);const w=Math.max(2,pBuf.x>>1),h=Math.max(2,pBuf.y>>1);cam.updateMatrixWorld();
  open.forEach((id,k)=>{const d=ldoors[id],u=d.vm.uniforms,i=ORDER.indexOf(id),rt=pRTs[k],ba=d.a,mv=Math.min(1,ba/.1);if(rt.width!==w||rt.height!==h)rt.setSize(w,h);
    u.res.value.copy(pBuf);u.tMap.value=rt.texture;
    if(ba<.3&&!fineP)return;   /* phones: a door that is only ajar shows its hue; a stale view would jitter while the camera pans */
    /* the doorway maps onto the room camera's spot, with its eye height and tilt (rooms frame their piece looking slightly up) */
    const rp=roomPose(id),yaw=rp[2],e=rp[4]||1.6;
    pT.makeTranslation(-DX[i],-1.6,-LZ);pR.makeRotationY(yaw);pP.makeRotationX(rp[3]||0);pM.makeTranslation(rp[0],e,rp[1]).multiply(pR).multiply(pP).multiply(pT);
    pCam.matrix.multiplyMatrices(pM,cam.matrixWorld);pCam.matrixWorld.copy(pCam.matrix);pCam.matrixWorldInverse.copy(pCam.matrixWorld).invert();
    pCam.projectionMatrix.copy(cam.projectionMatrix);pCam.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
    pV.set(-Math.sin(yaw),0,-Math.cos(yaw));pClip.setFromNormalAndCoplanarPoint(pV,pO.set(rp[0],e,rp[1]));
    const rv=refl?refl.visible:false;if(refl)refl.visible=false;d.vest.visible=false;
    R.clippingPlanes=[pClip];R.setRenderTarget(rt);R.clear();R.render(S3,pCam);R.setRenderTarget(null);R.clippingPlanes=[];
    if(refl)refl.visible=rv;d.vest.visible=true;u.mixv.value=mv})}

/* ---------- loop ---------- */
let baseFov=70,voC=0,voY=0;
/* iOS Safari's bottom toolbar floats over the page: OB is how much of the layout viewport it covers (layout height minus the small viewport, 100svh).
   The CSS lifts every bottom control above it (--ob, see --sb) and the room framing leaves it out */
let OB=0,SAFE_L=0;const obP=document.createElement("div");obP.style.cssText="position:fixed;left:0;top:0;width:1px;height:100vh;height:100svh;padding-left:env(safe-area-inset-left,0px);box-sizing:content-box;visibility:hidden;pointer-events:none";root.appendChild(obP);
function size(){if(LX.name){LX.ny=portr()?5.25:5.05;LX.name.position.y=LX.ny;LX.done.position.y=LX.ny-.14*2.1}   /* portrait phones: the wall name sits a little higher (with the lobby camera tilted down there, 5.45 crowded the top buttons) */
OB=innerWidth<innerHeight?Math.max(0,Math.min(160,Math.round(innerHeight-obP.getBoundingClientRect().height))):0;   /* portrait only: in landscape Safari's bar sits at the top, so nothing covers the bottom */SAFE_L=parseFloat(getComputedStyle(obP).paddingLeft)||0;document.documentElement.style.setProperty("--ob",OB+"px");R.setPixelRatio(dprQ);R.setSize(innerWidth,innerHeight,false);placeProj();if(refl){const pr=R.getPixelRatio();refl.getRenderTarget().setSize(Math.round(innerWidth*pr*.5),Math.round(innerHeight*pr*.5))}cam.aspect=innerWidth/innerHeight;baseFov=innerWidth<innerHeight?82:70;cam.fov=baseFov;cam.updateProjectionMatrix();layTVs();layRooms()}
size();on(window,"resize",size);
/* the page itself never scrolls (everything is fixed); iOS can still shift it, e.g. while the keyboard or a focus moves, so put it straight back */
on(window,"scroll",()=>{if(scrollX||scrollY)scrollTo(0,0)});
/* two cascaded smoothing stages give every move a soft start and a soft stop, whatever the frame rate */
let backT=-9;const MA={x:0,z:0,y:0,p:0,h:1.6},MB={x:0,z:0,y:0,p:0,h:1.6},fadeEl=$("#fade");let lastT=0,fop=-1,t00=-1;snap(lobbyPose());
function frame(now){if(dead)return;raf=requestAnimationFrame(frame);const t=now/1000,dt=Math.min(.05,Math.max(.001,t-(lastT||t-.016)));perf(t,now/1000-(lastT||now/1000));lastT=t;
  /* transition: approach (from the lobby) and fade out, swap places, fade in */
  let fo=0;
  if(tr){const e=t-tr.t0;
    const ss=v=>tr.ez?v*v*(3-2*v):v;   /* smoothstep for the return to the lobby: the dark eases in and out instead of starting and stopping abruptly */
    if(!tr.at){if(tr.sw){tr.at=t;if(!tr.id)backT=t;fo=1}else{fo=ss(Math.min(1,Math.max(0,(e-(tr.ap-tr.fd))/tr.fd)));if(e>=tr.ap){tr.sw=1;fo=1;swap(tr.id)}}}   /* the fade-in clock starts on the frame after the swap: the first render of the new place can be slow, and that now happens in the dark instead of eating the start of the fade */
    if(tr.at){fo=ss(Math.max(0,1-(t-tr.at)/tr.fi));if(fo===0){tr=null;ui()}}}
  if(t00<0)t00=t;if(!introSkip)fo=Math.max(fo,Math.min(1,1-(t-t00)/.3));   /* a brief dark open, then the lights come on (lobbyFx); clock-timed so slow devices are not held dark */
  if(Math.abs(fo-fop)>.004){fop=fo;fadeEl.style.opacity=fo.toFixed(3)}
  const p=St.room?roomPose(St.room):tr&&!tr.at&&tr.id?doorPose(ORDER.indexOf(tr.id)):lobbyPose(),ty=p[2]+Math.PI*2*Math.round((MB.y-p[2])/(Math.PI*2));
  const tp=p[3]||0,th2=p[4]||1.6;if(calm){MA.x=MB.x=p[0];MA.z=MB.z=p[1];MA.y=MB.y=ty;MA.p=MB.p=tp;MA.h=MB.h=th2}
  else{const kp=1-Math.exp(-dt/(St.room?.26:t-backT<1.8?.4:.3)),   /* just back in the lobby: a slower pull-back from the door */ky=1-Math.exp(-dt/.17);
    MA.x+=(p[0]-MA.x)*kp;MA.z+=(p[1]-MA.z)*kp;MA.y+=(ty-MA.y)*ky;MA.p+=(tp-MA.p)*ky;MB.p+=(MA.p-MB.p)*ky;MA.h+=(th2-MA.h)*kp;MB.h+=(MA.h-MB.h)*kp;
    MB.x+=(MA.x-MB.x)*kp;MB.z+=(MA.z-MB.z)*kp;MB.y+=(MA.y-MB.y)*ky}
  if(drag.on&&!St.room){const px=MB.x;MB.x+=(drag.x-MB.x)*(calm?1:1-Math.exp(-dt/.04));MA.x=MB.x;drag.mv+=((MB.x-px)/dt-drag.mv)*.35}   /* drag.mv: the view's own speed; on release dragEnd leads MA by mv*.3 (the easing's time constant), so the glide to the door starts at the swipe's speed instead of stopping dead first */   /* the finger owns the view while dragging (lightly smoothed: touch events arrive out of step with frames); on release the smoothing eases to the door */
  if(car.d&&car.d.on&&St.room==="projects"){MB.z+=(car.d.z-MB.z)*(calm?1:1-Math.exp(-dt/.04));MA.z=MB.z}   /* carousel: the finger owns the view, as in the lobby */
  cam.position.set(MB.x,MB.h,MB.z);if(!St.room){const nx=portr()?MB.x:0;LX.name.position.x=nx;LX.done.position.x=nx}   /* portrait: the name stays centred on screen while the wall slides */cam.rotation.set(MB.p,MB.y,0,"YXZ");cam.fov=baseFov;
  /* shift the projection so the room sits centred in the part of the screen the panel leaves free (left of it on desktop, above it on phones) */
  const po=panel.classList.contains("open")&&!panel.classList.contains("tvonly"),vk=calm?1:1-Math.exp(-dt*5);
  voC+=((po?panelW():0)/2-voC)*vk;   /* the skills and contact centrepieces are already placed left of the panel */const hdr=innerWidth<=700?$("#jump").getBoundingClientRect().bottom:0;voY+=((po&&innerWidth<=700?innerHeight-panel.getBoundingClientRect().top+10-hdr:!St.room&&innerWidth>700&&innerHeight<=520?-84:0)/2-voY)*vk;   /* landscape phones, lobby: the view sits 42px lower, so the name on the wall clears the room tabs */
  if(voC>.5||Math.abs(voY)>.5)cam.setViewOffset(innerWidth,innerHeight,voC,voY,innerWidth,innerHeight);else if(cam.view&&cam.view.enabled)cam.clearViewOffset();
  cam.updateProjectionMatrix();
  /* lobby doors: the highlighted one opens a crack, the one being entered (or just left) swings wide */
  lobbyFx(t,dt,t00);
  /* the light pours out as a blade on the floor and a sheet in the air; it flares as you pass through; an idle pulse nudges the chosen door */
  const hi=St.room?-1:St.hover>=0?St.hover:St.focus;
  const sw=St.room||tr?-1:fineP&&St.hover>=0&&St.hover!==swH?St.hover:St.focus!==swF?St.focus:-1;swH=St.hover;swF=St.focus;if(sw>=0&&!calm)ldoors[ORDER[sw]].sw=t;   /* pointer onto a door (desktop), or the selection moves (keys, swipes) */
  ORDER.forEach((id,i)=>{const d=ldoors[id],pe=t-d.pulse<1.6?Math.sin(Math.PI*(t-d.pulse)/1.6):0,ent=tr&&!tr.at&&tr.id===id,w=ent?1.5:(i===hi?.14:0)+.22*pe;
    d.a+=(w-d.a)*(calm?1:1-Math.exp(-dt*(w>d.a?2.8:2.2)));d.g.rotation.y=d.hs*d.a;   /* positive a swings the free edge into the room, whichever side the hinge is on */
    d.k+=((i===hi?1:0)-d.k)*(calm?1:1-Math.exp(-dt*8));const iv=d.iv;
    d.pool.material.opacity=(.2+.35*d.k+.25*pe)*iv;d.halo.material.opacity=(.1+.2*d.k+.1*pe)*iv;d.seam.opacity=(.42+.58*Math.max(d.k,pe))*iv;d.bar.scale.x=Math.max(.001,d.k);d.bar.position.x=d.bx+DW*d.k/2;d.bar.visible=d.k>.01;
    const fl=ent?Math.min(1,(t-tr.t0)/tr.ap):0,sh=Math.min(1,.5*d.k+d.a/1.1+.5*pe);
    d.blade.material.opacity=(.5*sh+.5*fl)*iv;d.shaft.material.opacity=(.11*sh+.2*fl)*iv;d.blade.visible=d.shaft.visible=!St.room&&d.blade.material.opacity>.004;
    const u=(t-d.sw)/.7,su=d.shine.material.uniforms;d.shine.visible=u<1&&!calm;if(d.shine.visible){const e=1-(1-u)*(1-u),a=d.sx[0]-.12,b=d.sx[1]+.12;su.p.value=HE?b-(b-a)*e:a+(b-a)*e;su.o.value=iv}});   /* 0.7 s, easing out: the band is on the first letter at once, then slows across the name */
  if(svP>=0)return;   /* the slide viewer covers the scene: skip the render */
  if(refl)refl.visible=!St.room;   /* the mirror pass is only needed in the lobby */
  fx(t);anim.forEach(f=>f(t));portal();R.render(S3,cam)}
/* lighting is always "dim" (the soft option and its toggle were removed); the intro scales its fade-in by this too */
const dim=true;ambL.intensity=.36*.62;hemL.intensity=.42*.62;hallLights.forEach(([l,b])=>l.intensity=b*.62);
const a11yOpen=initA11y($,on,()=>{calm=stillWanted();if(calm)introSkip=true;size()});   /* src/lobby/a11y.js: text size, contrast, greyscale, links, font, motion */
$("#lg").onclick=()=>{if(onLang)onLang(HE?"en":"he",St.room||(tr&&tr.id)||null)};
if(startRoom&&rooms[startRoom]){introSkip=true;St.focus=ORDER.indexOf(startRoom);swap(startRoom)}   /* language switch: back in the same room, no intro */
if(HE&&document.fonts)Promise.all(["400","500","600","700"].map(w=>document.fonts.load(w+" 40px Heebo","אבגד"))
  .concat([document.fonts.load("700 40px 'Amatic SC'","אבגד")])).then(()=>{if(dead)return;allTex.forEach(t=>t.redraw());chart.callSet=-2}).catch(()=>{});
ui();raf=requestAnimationFrame(frame);
return dispose;

}
