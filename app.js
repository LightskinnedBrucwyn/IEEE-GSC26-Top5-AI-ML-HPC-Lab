import * as T from "three";
const $ = (id) => document.getElementById(id),
  sliders = ["cpu", "mem", "gap"].map($);
const presets = [
  [25, 40, 1],
  [65, 60, 2],
  [80, 85, 7],
  [45, 65, 2],
  [65, 80, 7],
  [70, 50, 4],
  [80, 30, 0],
  [50, 75, 4],
  [35, 55, 1],
];
const jobs = presets.map((x) => x.slice()),
  ids = jobs.map((_, i) => "N-0" + (i + 1));
let selected = 4,
  mode = 0,
  focus = false,
  auto = false,
  yaw = 0.52,
  pitch = 0.48,
  zoom = 1,
  dirty = true;
const cyan = "#84eaff",
  amber = "#ffac62";
const score = (i, k = 1) => {
  const [c, m, g] = jobs[i];
  return runs[mode].models[k].grid[
    (((c - 10) / 5) * 18 + (m - 10) / 5) * 9 + g
  ];
};
import {chapters,snapshot} from './incident.js';
let sled=false;
let minute=-1,playing=false,timer,saved;
const offline=i=>i===4&&minute>=24&&minute<48;
function pause(){clearInterval(timer);playing=false}
function seek(t){
 if(minute===-1)saved={jobs:jobs.map(a=>a.slice()),selected};
 minute=t;
 if(t===60)pause();
 jobs.splice(0,9,...snapshot(t));
 update()
}
function schedule(){
 clearInterval(timer);
 timer=setInterval(()=>seek(minute+1),400/Number($('speed').value))
}
$('speed').onchange=()=>{if(playing)schedule()};
$('run').onclick=()=>{
 if(playing){pause();update();return}
 if(minute<0||minute===60){
  seek(21);selected=4;focus=auto=false;zoom=1;yaw=.52;pitch=.48
 }
 playing=true;schedule();update()
};
$('exit').onclick=()=>{
 pause();
 if(minute>=0){jobs.splice(0,9,...saved.jobs);selected=saved.selected}
 minute=-1;update()
};
$('timeline').oninput=e=>{pause();seek(+e.target.value)};
for(const [time,title] of chapters){
 const b=document.createElement('button');b.textContent=title;b.onclick=()=>{pause();seek(time)};$('steps').append(b)
}
$('why').onclick=()=>{
 const pane=$('explanation');pane.hidden=!pane.hidden;
 $('why').setAttribute('aria-expanded',!pane.hidden);
 $('why').textContent=pane.hidden?'Explain this score ↓':'Hide explanation ↑';
 if(!pane.hidden) $('why').scrollIntoView({block:'center'})
};
$('tray').onclick=()=>{
 sled=!sled;
 if(sled){auto=false;pitch=.68;yaw=.48;zoom=1}
 update()
};
const replay=Array.from({length:61},(_,t)=>snapshot(t));
function inspect(){
 if(!focus)sled=false;
 $('tray').hidden=!focus;$('tray').setAttribute('aria-pressed',sled);
 $('tray').textContent=sled?'Close sled':'Open sled';
 if($('bay').dataset.basic!=='yes'){
 $('hint').innerHTML=sled?'Illustrative compute sled · Two processors and memory banks':focus?'Rack inspection · Open the sled to see internal components':'Select a rack to inspect a job &nbsp; · &nbsp; <span class=orange>Amber ≥ 0.5</span>';
 }
 $('history').toggleAttribute('hidden',minute<0);
 if(minute>=0){
 const points=replay.map((frame,t)=>{
 let [c,m,g]=frame[selected];
 return t*10+','+(32-30*runs[mode].models[1].grid[((c-10)/5*18+(m-10)/5)*9+g])
 });
 $('history').innerHTML='<path d="M0 17H600" stroke="#475869" stroke-dasharray="3 5"/><polyline fill="none" stroke="#415662" points="'+points.join(' ')+'"/><polyline fill="none" stroke="'+color(selected)+'" stroke-width="2" points="'+points.slice(0,minute+1).join(' ')+'"/><path d="M'+minute*10+' 0v34" stroke="white"/>';
 $('history').setAttribute('aria-label',ids[selected]+' model score history. Dashed line marks 0.5.');
 }

 const step=Math.floor(minute/12);
 const title=$('headline');
 title.textContent=minute<0?'Compute cluster':minute<12?'Normal operation':minute<24?'N-05 under pressure':minute<36?'N-05 offline':minute<48?'Workload spillover':minute<60?'N-05 recovering':'Cluster stable';
 title.style.color=offline(4)?'#ff8582':minute>=12&&minute<24?amber:'';
 if(minute>=0 && !focus && $('bay').dataset.basic!=='yes'){
 $('hint').textContent=chapters[step][2]
 }
 $('clock').textContent=minute<0?'Sandbox':'T + '+String(minute).padStart(2,'0')+' min';
 $('event').textContent=minute<0?'Start just before failure, or choose Normal for the full replay.':chapters[step][2];
 $('timeline').value=Math.max(0,minute);
 $('run').textContent=playing?'Pause':minute===60?'Replay':minute<0?'Start incident':'Resume';
 $('exit').disabled=minute<0;$('restore').disabled=minute>=0;
 $('restore').textContent=minute<0?'Restore values':'Replay locked';
 sliders.forEach(s=>s.disabled=minute>=0);
 Array.from($('steps').children).forEach((b,i)=>b.classList.toggle('current',i===step));
 if(offline(selected)) $('state').textContent='Frozen pre-outage score · no new telemetry';
 const [c,m,g]=jobs[selected],idx=(((c-10)/5)*18+(m-10)/5)*9+g;
 const vals=runs[mode].models[1].effects[idx],total=vals.reduce((a,b)=>a+b,0);
 $('effects').innerHTML=vals.slice(0,3).map((x,i)=>'<div class=row><span>'+['CPU','Memory','Missing readings'][i]+'</span><b>'+(x>=0?'+':'')+x.toFixed(3)+'</b></div><i class="'+(x<0?'down':'')+'" style="width:'+Math.min(100,100*Math.abs(x)/Math.max(...vals.slice(0,3).map(Math.abs),.001))+'%"></i>').join('');
 $('math').textContent='Starting value '+vals[3].toFixed(3)+' plus contributions = '+total.toFixed(3)+' log-odds. Converted score '+score(selected).toFixed(3)+'.';
}

const color = (i) => offline(i)?"#ff6867": (score(i) >= 0.5 ? amber : cyan);
function pick(i) {
  selected = i;
  update();
}
const buttons = jobs.map((_, i) => {
  const b = document.createElement("button");
  b.onclick = () => pick(i);
  b.textContent = ids[i];
  $("grid").append(b);
  return b;
});
let refresh = () => {};
function update() {
  const [c, m, g] = jobs[selected];
  sliders.forEach((s, i) => (s.value = jobs[selected][i]));
  $("cv").value = c + "%";
  $("mv").value = m + "%";
  $("gv").value = g + " / 12";
  $("name").textContent = "Rack " + ids[selected];
  $("state").textContent = score(selected) >= 0.5 ? "≥ 0.5" : "< 0.5";
  $("score").textContent = score(selected).toFixed(3);
  $("baseline").textContent = score(selected, 0).toFixed(3);
  $("state").style.color = $("score").style.color = color(selected);
  $("trace").innerHTML = Array.from(
    { length: 12 },
    (_, i) => '<i class="' + ((i * 5 + 2) % 12 < g ? "off" : "") + '"></i>',
  ).join("");
  buttons.forEach((b, i) => {
    b.classList.toggle("active", i === selected);
    b.setAttribute("aria-pressed", i === selected);
    b.style.color = color(i);
  });
  $("focus").textContent = focus ? "Overview" : "Focus rack";
  $("spin").textContent = auto ? "Pause" : "Orbit";
  dirty = true;
  inspect();refresh();
}
sliders.forEach(
  (s, k) =>
    (s.oninput = () => {
      jobs[selected][k] = +s.value;
      update();
    }),
);
$("restore").onclick = () => {
  jobs[selected] = presets[selected].slice();
  update();
};
$("focus").onclick = () => {
  focus = !focus;
  zoom = 1;
  auto = false;
  update();
};
$("reset").onclick = () => {
  yaw = 0.52;
  pitch = 0.48;
  zoom = 1;
  focus = auto = false;
  update();
};
$("spin").onclick = () => {
  auto = !auto;
  update();
};
function evaluate() {
  const r = runs[mode],
    [a, b] = r.models,
    d = b.ap - a.ap;
  $("ap0").textContent = a.ap.toFixed(4);
  $("ap1").textContent = b.ap.toFixed(4);
  $("delta").textContent = (d > 0 ? "+" : "") + d.toFixed(4);
  $("explain").textContent = mode
    ? "When failures depend on an unrelated random count instead, gaps add no useful signal in this run."
    : "Here the simulator deliberately links missing samples to failure. The improvement is expected by design.";
  let s =
    '<g fill="#bfcedd" font-size="12"><text x="5" y="16">Precision</text><text x="330" y="216">Recall</text>';
  for (let t = 0; t <= 4; t++) {
    let y = 182 - t * 39;
    s +=
      '<path stroke="#364f60" d="M40 ' +
      y +
      'H376"/><text x="2" y="' +
      (y + 4) +
      '">' +
      25 * t +
      '%</text><text text-anchor="middle" x="' +
      (40 + t * 84) +
      '" y="199">' +
      25 * t +
      "%</text>";
  }
  $("plot").innerHTML =
    s +
    '</g><path stroke="#dee7ea" stroke-dasharray="4 4" d="M40 ' +
    (182 - r.rate * 156) +
    'H376"/>' +
    r.models
      .map(
        (v, i) =>
          '<polyline fill="none" stroke="' +
          [amber, cyan][i] +
          '" stroke-width="2" points="' +
          v.curve
            .map(([x, y]) => 40 + x * 336 + "," + (182 - y * 156))
            .join(" ") +
          '"/>',
      )
      .join("");
  $("prev").textContent =
    "Dashed line = " + (r.rate * 100).toFixed(2) + "% failure prevalence.";
  $("gains").innerHTML = b.gain
    .map(
      (v, i) =>
        "<div class=row>" +
        ["CPU", "Memory", "Missing samples"][i] +
        "<b>" +
        (100 * v).toFixed(1) +
        '%</b></div><div class=line style="width:' +
        100 * v +
        '%"></div>',
    )
    .join("");
}
for (const id of ["condition", "mode"])
  $(id).onchange = () => {
    mode = $(id).selectedIndex;
    $("condition").selectedIndex = $("mode").selectedIndex = mode;
    update();
    evaluate();
  };
function tab(report) { if(report){pause();update()}
  $("report").hidden = !report;
  document.querySelector("main").hidden = report;
  $("home").setAttribute("aria-selected", !report);
  $("analysis").setAttribute("aria-selected", report);
  dirty = true;
  evaluate();
  scrollTo(0, 0);
}
$("analysis").onclick = () => tab(true);
$("home").onclick = $("back").onclick = () => tab(false);
update();

function scene() {
  const canvas = $("stage"),
    renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  const world = new T.Scene(),
    cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 160);
  const cube = new T.BoxGeometry(),
    lit = (c) =>
      new T.MeshStandardMaterial({
        color: c,
        roughness: 0.46,
        metalness: 0.34,
      }),
    flat = (c) => new T.MeshBasicMaterial({ color: c });
  function box(parent, x, y, z, w, h, d, material) {
    const obj = new T.Mesh(cube, material);
    obj.position.set(x, y, z);
    obj.scale.set(w, h, d);
    parent.add(obj);
    return obj;
  }
  const steel = lit(0x63788c),
    dark = lit(0x192637),
    edge = lit(0x3b5164),
    black = lit(0x080f19),
    wire = flat(0x42738d);
  world.add(new T.HemisphereLight(0xc7e4ff, 0x354659, 1.65));
  for (const [x, y, z, c, k] of [
    [-5, 8, 4, 0xe4f4ff, 2.4],
    [3, 4, -5, 0x93ceff, 3.2],
    [4, 2, 5, 0x709fed, 0.6],
  ]) {
    let l = new T.DirectionalLight(c, k);
    l.position.set(x, y, z);
    world.add(l);
  }
  const grid = new T.GridHelper(60, 60, 0x37566c, 0x2d475c);
  grid.position.y = -0.4;
  grid.material.transparent = true;
  grid.material.opacity = 0.32;
  world.add(grid);
  function ring(r, t, y, col) {
    let mesh = new T.Mesh(new T.RingGeometry(r, r + t, 160), flat(col));
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = y;
    world.add(mesh);
    return mesh;
  }
  ring(5.6, 0.017, -0.38, 0x36566d);
  ring(5.74, 0.01, -0.38, 0x426178);
  box(world, 0, -0.23, 0, 7.8, 0.33, 7.8, black);
  box(world, 0, -0.15, 0, 7.82, 0.025, 7.82, wire);
  for (let j = 0; j < 6; j++)
    for (let i = 0; i < 6; i++)
      box(
        world,
        (i - 2.5) * 1.28,
        -0.045,
        (j - 2.5) * 1.28,
        1.26,
        0.085,
        1.26,
        dark,
      );
  function panel(side) {
    const c = document.createElement("canvas");
    c.width = 384;
    c.height = 768;
    let p = c.getContext("2d");
    const rect = (x, y, w, h, col) => {
      p.fillStyle = col;
      p.fillRect(x, y, w, h);
    };
    rect(0, 0, 384, 768, "#0a111a");
    if (side) {
      rect(4, 6, 376, 756, "#283947");
      rect(14, 14, 356, 740, "#172431");
      for (let j = 0; j < 63; j++)
        for (let i = 0; i < 3; i++)
          rect(28 + i * 111, 45 + j * 11, 99, 5, "#060c15");
    } else {
      for (let j = 0; j < 12; j++) {
        let y = 6 + j * 63;
        rect(4, y, 376, 57, "#35485a");
        rect(9, y + 4, 366, 50, "#111e2a");
        for (let k = 0; k < 15; k++) {
          rect(35 + k * 17, y + 9, 14, 40, "#263441");
          rect(36 + k * 17, y + 11, 9, 27, "#060c10");
          rect(36 + k * 17, y + 41, 8, 3, (j + k) % 3 ? "#4e7085" : "#a8f3ff");
        }
        rect(310, y + 12, 40, 6, "#90f5ff");
        rect(310, y + 25, 17, 7, j % 3 ? "#68dfbe" : "#ffc578");
        rect(14, y + 10, 9, 34, "#617488");
      }
    }
    const map = new T.CanvasTexture(c);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    return new T.MeshBasicMaterial({ map });
  }
  const front = panel(false),
    side = panel(true);
  const glow = document.createElement("canvas");
  glow.width = glow.height = 128;
  let ctx = glow.getContext("2d"),
    grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "white");
  grad.addColorStop(1, "transparent");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  let map = new T.CanvasTexture(glow);
  const bodies = [],
    racks = jobs.map((job, i) => {
      const root = new T.Group(),
        body = new T.Group();
      root.position.set(
        ((i % 3) - 1) * 2.56,
        0,
        (Math.floor(i / 3) - 1) * 2.56,
      );
      world.add(root);
      root.add(body);
      const light = flat(cyan),
        rim = flat(cyan);
      box(root, 0, 0.07, 0, 1.84, 0.13, 1.98, black);
      box(root, 0, 0.15, 0, 1.78, 0.045, 1.92, rim);
      box(root, 0, 0.22, 0, 1.76, 0.11, 1.9, edge);
      const halo = new T.Mesh(
        new T.PlaneGeometry(3.5, 3.5),
        new T.MeshBasicMaterial({
          map,
          transparent: true,
          depthWrite: false,
          blending: T.AdditiveBlending,
        }),
      );
      halo.rotation.x = -Math.PI / 2;
      halo.position.y = 0.01;
      root.add(halo);
      const hit = box(body, 0, 1.46, 0, 1.12, 2.34, 1.31, [
        side,
        side,
        steel,
        dark,
        front,
        front,
      ]);
      hit.userData.i = i;
      bodies.push(hit);
      for (let a of [-1, 1])
        for (let b of [-1, 1]) {
          box(body, a * 0.56, 1.46, b * 0.65, 0.065, 2.35, 0.064, steel);
          box(body, a * 0.555, 1.46, b * 0.687, 0.022, 2.28, 0.012, light);
        }
      box(body, 0, 2.65, 0, 1.2, 0.09, 1.4, edge);
      box(body, 0, 2.701, 0, 1.09, 0.018, 1.29, black);
      for (let n = 0; n < 9; n++)
        box(body, 0, 2.719, (n - 4) * 0.11, 0.91, 0.02, 0.051, edge);
      box(body, 0, 2.734, 0.56, 0.68, 0.022, 0.043, light);
      const label = document.createElement("button");
      label.onclick = () => pick(i);
      $("tags").append(label);
      const tray=new T.Group();body.add(tray);tray.position.y=1.32;
      box(tray,0,0,.68,1.05,.06,1.22,steel);
      box(tray,0,.04,.68,.98,.03,1.17,lit(0x144947));
      for(const sideX of [-1,1]){
        box(tray,.51*sideX,.085,.68,.04,.17,1.18,edge);
        box(tray,.211*sideX,.085,.68,.28,.07,.31,black);
        box(tray,.211*sideX,.129,.68,.24,.038,.26,steel);
        for(let n=0;n<5;n++)box(tray,.211*sideX,.158,.58+n*.05,.22,.025,.017,light);
        for(let n=0;n<4;n++)box(tray,sideX*(.39+n*.03),.12,.65,.012,.13,.55,n%2?dark:wire);
        for(let n=0;n<2;n++)box(tray,sideX*(.13+n*.24),.085,1.08,.2,.08,.21,black);
      }
      box(tray,0,.1,1.28,1.06,.21,.045,dark);
      box(tray,0,.12,1.31,.86,.025,.012,light);
      return { body, root, light, rim, halo, label, tray };
    });
 const links=[[4,3],[4,5],[3,0],[5,8]].map(([a,b],k)=>{
  const src=racks[a].root.position.clone(), dst=racks[b].root.position.clone();
  src.y=dst.y=2.99;
  const mid=src.clone().lerp(dst,.5);mid.y=4.15;
  const path=new T.QuadraticBezierCurve3(src,mid,dst);
  const group=new T.Group();world.add(group);
  const tube=new T.Mesh(new T.TubeGeometry(path,32,.018,6,false),flat(k<2?0xff9950:0x6ddffe));group.add(tube);
  const dots=[0,1,2].map(()=>{const dot=new T.Mesh(new T.SphereGeometry(.057,10,8),flat(0xfff6dc));group.add(dot);return dot});
  return {group,path,dots}
 });
  let hover = -1;
  refresh = () =>
    racks.forEach(({ light, rim, halo, label }, i) => {
      const col = color(i);
      light.color.set(col);
      rim.color.set(i === selected ? "#ffffff" : col);
      halo.material.color.set(col);
      halo.material.opacity = i === selected ? 1 : 0.52;
      label.textContent =
        ids[i] + (offline(i)?" / OFF":i === selected ? " / " + score(i).toFixed(2) : "");
      label.style.color = col;
      label.classList.toggle("active", i === selected);
    });
  refresh();
  const target = new T.Vector3(),
    dir = new T.Vector3(),
    ray = new T.Raycaster(),
    pointer = new T.Vector2();
  let span = 13,
    drag = null,
    w = 0,
    h = 0,
    last = 0;
  function hit(e) {
    let rect = canvas.getBoundingClientRect();
    pointer.set(
      ((e.clientX - rect.left) / w) * 2 - 1,
      1 - ((e.clientY - rect.top) / h) * 2,
    );
    ray.setFromCamera(pointer, cam);
    return (
      ray
        .intersectObjects(bodies, false)
        .find((v) => racks[v.object.userData.i].root.visible)?.object.userData
        .i ?? -1
    );
  }
  canvas.onpointerdown = (e) => {
    drag = { x: e.clientX, y: e.clientY, yaw, pitch };
    canvas.setPointerCapture(e.pointerId);
    auto = false;
    update();
  };
  canvas.onpointermove = (e) => {
    if (!drag) {
      hover = hit(e);
      canvas.style.cursor = hover >= 0 ? "pointer" : "grab";
    } else {
      yaw = drag.yaw - (e.clientX - drag.x) * 0.009;
      pitch = T.MathUtils.clamp(
        drag.pitch + (e.clientY - drag.y) * 0.006,
        0.19,
        1.27,
      );
    }
    dirty = true;
  };
  canvas.onpointerleave = () => {
    hover = -1;
    dirty = true;
  };
  canvas.onpointerup = (e) => {
    if (drag && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 5) {
      let i = hit(e);
      if (i >= 0) pick(i);
    }
    drag = null;
  };
  canvas.onpointercancel = () => (drag = null);
  canvas.onwheel = (e) => {
    e.preventDefault();
    zoom = T.MathUtils.clamp(zoom * Math.exp(-e.deltaY * 0.001), 0.7, 2);
    dirty = true;
  };
  new ResizeObserver(() => (dirty = true)).observe(canvas);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function frame(time) {
    requestAnimationFrame(frame);
    const flowing=playing&&minute>=24&&minute<60&&!focus&&!reduce; if ((!dirty && !auto && !flowing) || !canvas.clientWidth) return;
    let dt = Math.min(0.05, (time - last) / 1000);
    last = time;
    if (auto) yaw += dt * 0.22;
    if (w !== canvas.clientWidth || h !== canvas.clientHeight) {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      renderer.setSize(w, h, false);
    }
    const alpha = reduce ? 1 : 1 - Math.exp(-dt * 10),
      aspect = w / h;
    const dest = focus ? racks[selected].root.position.clone() : new T.Vector3();
    if(sled)dest.z+=.48;
    const next =
      (focus ? Math.max(5.6, 4 / aspect) : Math.max(11.8, 12.2 / aspect)) /
      zoom;
    target.lerp(dest, alpha);
    span += (next - span) * alpha;
    dirty = target.distanceTo(dest) > 0.001 || Math.abs(next - span) > 0.001;
    const aim = target.clone();
    aim.y = focus ? 1.58 : 1.12;
    dir.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw));
    cam.position.copy(aim).addScaledVector(dir, 24);
    cam.lookAt(aim);
    cam.left = (-span * aspect) / 2;
    cam.right = -cam.left;
    cam.top = span * 0.555;
    cam.bottom = -span * 0.445;
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    racks.forEach(({ root, body, label, halo }, i) => {
      const tray=racks[i].tray;
      const extended=selected===i&&sled;
      const tz=extended?.585:-.66;
      if(tray.userData.ready!==true){tray.position.z=-.66;tray.userData.ready=true}
      tray.position.z+=(tz-tray.position.z)*alpha;
      tray.visible=extended||tray.position.z>-.65;
      if(Math.abs(tray.position.z-tz)>.002)dirty=true;
      root.visible = !focus || selected === i;
      let y = i === selected ? 0.26 : i === hover ? 0.09 : 0;
      body.position.y += (y - body.position.y) * alpha;
      if (Math.abs(y - body.position.y) > 0.001) dirty = true;
      halo.material.opacity = i === hover || i === selected ? 1 : 0.44;
      let p = root.position.clone();
      p.y = body.position.y + 2.79;
      p.project(cam);
      let x = ((1 + p.x) * w) / 2,
        top = ((1 - p.y) * h) / 2 - 12;
      label.hidden =
        !root.visible ||
        top < 35 ||
        top > h - 50 ||
        x < 25 ||
        x > w - 25 ||
        (w < 560 && i !== selected);
      label.style.left = x + "px";
      label.style.top = top + "px";
    });
    links.forEach(({group,path,dots},k)=>{
      group.visible=!focus && (k<2?minute>=24&&minute<48:minute>=36&&minute<60);
      if(group.visible)dots.forEach((dot,j)=>path.getPoint(((flowing?time/1600:minute/12)+j/3)%1,dot.position))
    });
    renderer.render(world, cam);
  }
  requestAnimationFrame(frame);
}
try {
  scene();
} catch (err) {
  console.warn(err);
  $("bay").dataset.basic="yes";$("tools").hidden = true;
  $("stage").hidden = true;
  $("bay").style.height = "175px";
  document.querySelector("main").style.display = "block";
  $("hint").textContent =
    "3D needs WebGL 2. Use the rack selector below to explore all nine jobs.";
}
