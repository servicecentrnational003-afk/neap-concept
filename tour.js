{
const $ = id => document.getElementById(id);
const stage = $('stage'), root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

/* ---------- Content ---------- */
const kinds = {
  reef: { name: 'Reef villa', rate: 1480, area: 140, sleeps: 3 },
  lagoon: { name: 'Lagoon villa', rate: 1240, area: 110, sleeps: 2 },
  horizon: { name: 'Horizon villa', rate: 1090, area: 96, sleeps: 2 }
};
// angle: place on the ring plan; at: place in the aerial photo (640 x 357)
const villas = [
  ['Manta', 'reef', 110, 222, 222, 'Closest to the reef edge. Coral on three sides of the glass.'],
  ['Nautilus', 'reef', 70, 412, 222, 'Closest to the reef edge, with the morning sun behind it.'],
  ['Cowrie', 'lagoon', 30, 525, 180, 'Sandy bottom and seagrass, where turtles feed at breakfast time.'],
  ['Triton', 'lagoon', -10, 520, 137, 'Beside the jetty, so it has the shortest walk to the island.'],
  ['Grouper', 'horizon', -50, 367, 102, 'Faces open water, close to the jetty and the island.'],
  ['Remora', 'horizon', -90, 279, 102, 'The farthest point of the ring. Nothing ahead but the horizon.'],
  ['Wrasse', 'horizon', -130, 200, 116, 'Faces open water and the last of the evening light.'],
  ['Anthias', 'lagoon', -170, 142, 137, 'Looks west over the shallows. The best deck for sunset.'],
  ['Octopus', 'lagoon', 150, 130, 182, 'The quiet side of the ring, over dark coral heads.']
].map(([name, kind, angle, x, y, line]) => ({ ...kinds[kind], name, angle, x, y, line, kind: kinds[kind].name }));
let villa = 0;
// Each villa has its own bedroom, bathroom and deck; dive centre and reef are shared
const interiors = [
  ['Pale plaster and oak, with the reef starting an arm’s length from the glass. You fall asleep watching it.', 'A stone tub under a round window. Fill it after dark, when the coral starts to shine.', 'Pale plaster, oak boards and a plunge pool. Stay for the evening: the stars come out over the sea.'],
  ['Mother-of-pearl walls, a shell headboard in blush velvet and brass that catches the morning sun.', 'A scalloped pink tub, brass taps and a window full of purple coral.', 'Blush loungers and a pool lined with mother-of-pearl. The brass rail leads back down to bed.'],
  ['Rammed earth, rattan and bamboo. Turtles cross the seagrass in front of the bed.', 'The tub is cut from honey travertine. The turtles pass here too.', 'Rattan loungers on honey-coloured boards, with a bamboo rail tied in rope.'],
  ['Teal panelling, mahogany and ship lanterns, set among the coral-covered posts of the jetty.', 'A copper tub behind a riveted brass porthole.', 'Laid like the deck of a yacht, with steamer chairs and a navy pool.'],
  ['Black basalt, steel and burnt-orange leather. The reef drops away outside, and groupers patrol it.', 'A black stone tub facing the drop-off. The copper warms up by candlelight.', 'Charred boards and a black pool. Nothing but open sea ahead.'],
  ['White walls, pale ash and nothing else to look at but blue.', 'A white tub, white walls and a window of open water.', 'All white, down to the rail. The horizon does the rest.'],
  ['Terracotta plaster, saffron linen and a floor of amber tiles.', 'A hammered brass tub on amber tiles, lit by pierced lanterns.', 'This deck gets the last sun of the ring. Lie on the saffron cushions and wait for it.'],
  ['Lilac walls, plum velvet and marble, with a cloud of orange anthias at the glass.', 'A tub of violet-veined marble, with chrome that picks up the blue.', 'Marble underfoot, plum loungers and the best seat for sunset.'],
  ['Emerald tiles, walnut and amber lamps. Look for the octopus among the dark coral heads.', 'A green marble tub in a tiled grotto, dim even at noon.', 'Ferns, walnut and a dark green pool, on the quiet side of the ring.']
];
const own = 'BCD', key = id => villa && own.includes(id) ? villa + id : id; // photo set of a room in the chosen villa

// pins and masks use the coordinates of a 640 x 357 frame
const scenes = {
  A: { room: 'Lagoon', depth: '+30 m', focus: .3, warm: 1, amp: 1, snow: 0,
    title: 'Sleep six metres under the lagoon',
    text: 'Nine villas stand on a ring of pier. Each has a deck above the tide and a bedroom below it. Scroll to dive in, or choose a villa.',
    pins: villas.map((v, i) => [v.x, v.y, i < 2 ? `Dive into ${v.name}` : `${v.name}, $${v.rate.toLocaleString('en-US')} a night`, 'B', i]) },
  D: { room: 'Deck', depth: '+2 m', focus: .42, warm: 1, amp: .8, snow: 0,
    title: 'The deck', text: 'A plunge pool, two loungers and a ladder straight into the sea. Stay for the evening: the stars come out over the sea.',
    pins: [[470, 262, 'Down to the bedroom', 'B']] },
  B: { room: 'Bedroom', depth: '−6 m', focus: .62, warm: .25, amp: 1, snow: 1,
    title: 'The bedroom', text: 'Six metres down, with the reef starting an arm’s length from the glass. You fall asleep watching it.',
    pins: [[117, 170, 'Bathroom', 'C'], [538, 182, 'Dive centre', 'E'], [576, 243, 'Up to the deck', 'D']] },
  C: { room: 'Bathroom', depth: '−6 m', focus: .68, warm: .25, amp: 1, snow: 1,
    title: 'The bathroom', text: 'A stone tub under a round window. Fill it after dark, when the coral starts to shine.',
    pins: [[167, 170, 'Back to the bedroom', 'B']] },
  E: { room: 'Dive centre', depth: '−7 m', focus: .5, warm: .25, amp: 1, snow: 1,
    title: 'The dive centre', text: 'Tanks are filled by seven. The round pool opens to the sea, so your dive starts indoors.',
    pins: [[327, 283, 'Dive to the reef', 'R'], [460, 178, 'Back to the bedroom', 'B']] },
  R: { room: 'Reef', depth: '−12 m', focus: .4, warm: 0, amp: 2.2, snow: 1.3,
    title: 'The house reef', text: 'Table coral, anthias and the odd turtle, twelve metres at the deepest. After dark, guides swim it with blue lights.',
    pins: [[330, 112, 'Up to the dive centre', 'E']] }
};
const order = Object.keys(scenes);

/* ---------- Photos ---------- */
self.IMG = self.IMG || {};
const photos = {};
const photo = id => photos[id] ||= new Promise((ok, no) => {
  const read = () => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = IMG[id]; };
  if (IMG[id]) return read();
  const s = document.createElement('script');
  s.src = `img/${id}.js`; s.onload = read; s.onerror = no;
  document.head.append(s);
});

/* ---------- Water: day and night photo mixed in one shader ---------- */
const mask = {
  // red: water that moves, green: drifting particles, blue: caustic light
  A(c, blob) {
    c.fillStyle = '#f00'; c.fillRect(0, 28, 640, 330);
    c.strokeStyle = c.fillStyle = '#000'; c.lineWidth = 15;
    c.beginPath(); c.ellipse(327, 156, 140, 41, 0, 0, 7); c.stroke();
    c.lineWidth = 12; c.beginPath(); c.moveTo(455, 130); c.lineTo(640, 118); c.stroke();
    for (const v of villas) { const s = v.y > 200 ? [56, 44] : v.y > 160 ? [44, 34] : [32, 20]; blob(v.x, v.y + 6, ...s); }
    blob(625, 58, 62, 22);
  },
  B(c, blob, poly) {
    c.fillStyle = '#ff0'; poly(257, 82, 332, 38, 400, 24, 438, 32, 468, 72, 468, 240, 430, 262, 398, 264, 257, 221); blob(538, 178, 24, 38);
    c.fillStyle = '#000'; c.fillRect(351, 20, 8, 250); c.fillRect(438, 25, 9, 240);
    c.fillStyle = '#90f'; poly(170, 205, 250, 85, 250, 218, 190, 225); c.fillStyle = '#00a'; poly(300, 250, 400, 270, 500, 262, 520, 340, 260, 340);
  },
  C(c, blob, poly) {
    c.fillStyle = '#ff0'; blob(412, 130, 99, 89); c.fillStyle = '#000'; c.fillRect(270, 226, 300, 60); c.fillRect(472, 195, 22, 60);
    c.fillStyle = '#80f'; poly(175, 262, 262, 205, 262, 280, 200, 285);
  },
  D(c, blob, poly) {
    c.fillStyle = '#f00'; poly(236, 159, 600, 159, 572, 196, 500, 186, 376, 190, 372, 243, 345, 246, 318, 192, 236, 190);
    c.fillStyle = '#f0f'; poly(77, 232, 168, 227, 208, 250, 52, 281);
  },
  E(c, blob, poly) {
    c.fillStyle = '#ff0'; poly(506, 80, 560, 34, 614, 6, 614, 274, 506, 244);
    c.fillStyle = '#000'; c.fillRect(514, 60, 9, 200);
    c.fillStyle = '#f08'; blob(327, 280, 113, 40); c.fillStyle = '#b0a'; blob(240, 65, 85, 58);
  },
  R(c) { c.fillStyle = '#ff5'; c.fillRect(0, 0, 640, 357); }
};
const drawMask = id => {
  const cv = document.createElement('canvas'), c = cv.getContext('2d');
  cv.width = 256; cv.height = 144; c.fillRect(0, 0, 256, 144); c.scale(256 / 640, 144 / 357);
  mask[id.slice(-1)](c,
    (x, y, a, b) => { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); c.fill(); },
    (...p) => { c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); });
  return cv;
};

const canvas = $('gl');
const gl = canvas.getContext('webgl', { alpha: false, antialias: false });
let U, tex, flat;
if (gl) {
  const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; };
  const p = gl.createProgram();
  gl.attachShader(p, make(gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x,1.-a.y);gl_Position=vec4(a*2.-1.,0.,1.);}'));
  gl.attachShader(p, make(gl.FRAGMENT_SHADER, `precision highp float;
varying vec2 v;uniform sampler2D D,N,M;uniform vec4 box;uniform float t,n,amp,snow,warm;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float caustic(vec2 uv){vec2 p=mod(uv*6.2832,6.2832)-250.;vec2 i=p;float c=1.,k=.005;
 for(int j=0;j<4;j++){float s=t*.55*(1.-3.5/float(j+1));i=p+vec2(cos(s-i.x)+sin(s+i.y),sin(s-i.y)+cos(s+i.x));c+=1./length(vec2(p.x/(sin(i.x+s)/k),p.y/(cos(i.y+s)/k)));}
 c=1.17-pow(c/4.,1.4);return clamp(pow(abs(c),8.),0.,1.);}
float motes(vec2 uv){float s=0.;for(int j=0;j<3;j++){float f=float(j);vec2 p=uv*vec2(1.79,1.)*(16.+f*11.)+vec2(sin(t*.13+f)*.8+f*7.3,t*(.11+f*.05));
 vec2 c=floor(p),q=fract(p)-.5;float h=hash(c+f*19.);vec2 o=vec2(hash(c+3.1),hash(c+7.7))*.6-.3;
 s+=step(.62,h)*smoothstep(.09,.0,length(q-o))*(.45+.55*sin(t*(.5+h)+h*40.));}return max(s,0.);}
void main(){vec2 uv=box.xy+v*box.zw;vec3 m=texture2D(M,uv).rgb;
 float pers=mix(.45,1.3,uv.y);
 vec2 w=vec2(sin(uv.y*70./pers+t*1.5)+sin(uv.y*31.-t*1.1+uv.x*19.),sin(uv.x*44.+t*1.2)+sin(uv.x*21.-t*.9+uv.y*37.));
 w+=1.6*vec2(sin(t*.6+uv.y*6.),cos(t*.5+uv.x*5.));
 uv+=w*.00075*amp*m.r;
 vec3 d=texture2D(D,uv).rgb,g=texture2D(N,uv).rgb;
 vec3 c=mix(d,g,smoothstep(.05,.95,n));
 float dusk=4.*n*(1.-n);c*=mix(vec3(1.),vec3(1.2,.93,.8),dusk*warm*.75);
 c+=caustic(uv*vec2(5.4,3.4))*m.b*mix(vec3(.42,.42,.36),vec3(.04,.22,.24),n);
 c+=motes(uv)*m.g*snow*mix(vec3(.3),vec3(.2,.55,.7),n);
 gl_FragColor=vec4(c,1.);}`));
  gl.linkProgram(p); gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'a');
  const loc = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  U = Object.fromEntries(['D', 'N', 'M', 'box', 't', 'n', 'amp', 'snow', 'warm'].map(k => [k, gl.getUniformLocation(p, k)]));
  tex = ['D', 'N', 'M'].map((k, i) => {
    const x = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); gl.uniform1i(U[k], i);
    for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    return x;
  });
} else {
  canvas.remove();
  flat = [0, 1].map(i => { const im = new Image(); im.alt = ''; im.className = 'flat'; im.style.objectFit = 'cover'; $('clips').before(im); return im; });
}

let shown = null; // photo set on screen, such as "B" or "3B"
const show = async id => {
  const pair = await Promise.all([photo(id + 'd'), photo(id + 'n')]);
  if (gl) {
    await Promise.all(pair.map(im => im.decode?.().catch(() => {})));
    const ims = [...pair, drawMask(id)];
    for (let i = 0; i < 3; i++) { // one upload per frame, so the clip playing on top doesn't stall
      if (asked && asked !== id) return;
      gl.activeTexture(gl.TEXTURE0 + i); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, ims[i]);
      if (shown) { shown = '-'; await new Promise(r => setTimeout(r, 34)); }
    }
  } else flat.forEach((im, i) => im.src = pair[i].src);
  if (asked && asked !== id) return;
  shown = id; dirty = true;
};

/* ---------- Clips: one file per pair of rooms, scrubbed both ways ---------- */
const clipNames = ['AB', 'BC', 'BD', 'BE', 'ER'];
const file = name => name === 'AB' ? 'v' + villa : name === 'ER' || !villa ? name.toLowerCase() : name.toLowerCase() + '-' + villa;
const clips = {};
const clip = pair => {
  const name = file(pair);
  if (clips[name]) return clips[name];
  const v = clips[name] = document.createElement('video'), url = `video/${name}-film.mp4`;
  v.muted = true; v.playsInline = true; v.preload = 'auto'; $('clips').append(v);
  // readyState drops during every seek, so remember that the clip has loaded: the last frame stays up meanwhile
  v.addEventListener('loadeddata', () => { v.ok = dirty = true; v.play().then(() => v.pause()).catch(() => {}); }, { once: true });
  // a fully downloaded blob seeks instantly; opened from disk, the file itself does
  v.loaded = fetch(url).then(r => r.ok ? r.blob() : Promise.reject()).then(b => { if (clips[name] === v) v.src = URL.createObjectURL(b); }).catch(() => { if (clips[name] === v) v.src = url; });
  return v;
};
const forget = () => { // free the clips of the villas the visitor has left
  const keep = clipNames.map(file);
  for (const [n, v] of Object.entries(clips)) if (!keep.includes(n)) { const src = v.src; v.removeAttribute('src'); v.load(); v.remove(); if (src.startsWith('blob:')) URL.revokeObjectURL(src); delete clips[n]; }
};
let warming = 0;
const warm = async () => { // load the chosen villa in the order the film needs it
  const id = ++warming;
  for (const n of clipNames) {
    if (id !== warming) return;
    await clip(n).loaded;
    if (id !== warming) return;
    photo(key(n[1]) + 'd').catch(() => {}); photo(key(n[1]) + 'n').catch(() => {});
  }
};

/* ---------- View: photo rectangle, parallax, drag to look around ---------- */
let W = 1, H = 1, night = 0, dirty = true, look = .5, pan = 0, here = 'A', row = 0;
const mouse = { x: 0, y: 0 }, eye = { x: 0, y: 0 };
look = scenes.A.focus;
let quality = 1, lag = 0, rail = { left: 0, floor: 0, step: 46 };
const size = () => {
  W = stage.clientWidth; H = canvas.clientHeight || $('clips').clientHeight;
  const k = Math.min(devicePixelRatio || 1, 1.5, 2048 / W) * quality;
  canvas.width = W * k; canvas.height = H * k; gl?.viewport(0, 0, canvas.width, canvas.height); dirty = true;
  const box = $('rail'); rail = { left: box.offsetLeft, floor: box.offsetTop + box.offsetHeight / 2 + 70, step: box.querySelector('button')?.offsetHeight || 46 };
};
const rect = () => {
  const s = Math.max(W / 640, H / 357) * 1.05, w = 640 * s, h = 357 * s;
  const roomy = w - W < W * .3;
  const fx = clamp(roomy ? .5 + eye.x * .25 : look + pan + eye.x * .02);
  return { s, w, h, x: -(w - W) * fx, y: -(h - H) * clamp(.5 + eye.y * .45) };
};
new ResizeObserver(size).observe(stage); size();
let drag = null;
stage.addEventListener('pointerdown', e => { if (!e.target.closest('button,a,input')) drag = { x: e.clientX, pan }; });
addEventListener('pointerup', () => drag = null); addEventListener('pointercancel', () => drag = null);
stage.addEventListener('pointermove', e => {
  if (drag) { const r = rect(); pan = clamp(look + drag.pan - (e.clientX - drag.x) / Math.max(1, r.w - W)) - look; dirty = true; }
  else if (e.pointerType === 'mouse' && !calm.matches) { mouse.x = e.clientX / W * 2 - 1; mouse.y = e.clientY / H * 2 - 1; }
});

/* ---------- Pins and rail ---------- */
let pins = [];
const setPins = id => {
  $('pins').textContent = '';
  pins = scenes[id].pins.map(([x, y, label, to, i]) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'pin' + (i > 1 ? ' quiet' : '');
    b.append(document.createElement('i'), Object.assign(document.createElement('span'), { textContent: label }));
    b.onclick = () => { if (i !== undefined) choose(i); go(to); };
    if (i !== undefined) b.onpointerenter = () => fetch(`video/v${i}-film.mp4`).then(r => r.blob()).catch(() => {}); // start loading on hover
    $('pins').append(b); return { b, x, y };
  });
  dirty = true;
};
$('rail').firstElementChild.innerHTML = order.map(id => `<li><button type="button" data-to="${id}"><b>${scenes[id].room}</b><small>${scenes[id].depth}</small></button></li>`).join('');
const railButtons = [...$('rail').querySelectorAll('button')];
railButtons.forEach(b => b.onclick = () => go(b.dataset.to));
const setRow = r => { row = r; $('float').style.transform = `translateY(${r * rail.step}px)`; };
const arrive = id => {
  const s = scenes[id];
  const n = own.indexOf(id);
  here = id; $('title').textContent = n < 0 ? s.title : `${villas[villa].name} ${s.room.toLowerCase()}`; $('text').textContent = n < 0 ? s.text : interiors[villa][n]; $('hint').hidden = id !== 'A';
  railButtons.forEach(b => b.dataset.to === id ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
  const act = railButtons[order.indexOf(id)], rail = $('rail');
  if (rail.scrollWidth > rail.clientWidth) rail.scrollTo({ left: act.offsetLeft - 60, behavior: 'smooth' });
  setPins(id); manual = null; pan = 0;
};

/* ---------- The film: scrolling is the playhead ---------- */
// len is in screen heights. The shots are daylight footage, so they always play at 3 pm;
// night falls and lifts again while the camera rests on the deck.
const hold = (at, len, tone = () => 0) => ({ at, len, tone });
const shot = (from, to, len) => { const back = !clipNames.includes(from + to); return { from, to, len, back, clip: back ? to + from : from + to }; };
const evening = k => { const x = clamp(Math.min((k - .08) / .34, (.94 - k) / .3)); return x * x * (3 - 2 * x); };
const film = [
  hold('A', .5), shot('A', 'B', 3.2),
  hold('B', .6), shot('B', 'C', 1.9),
  hold('C', .6), shot('C', 'B', .8), shot('B', 'D', 1.8),
  hold('D', 2.6, evening), shot('D', 'B', .9), shot('B', 'E', 1.8),
  hold('E', .5), shot('E', 'R', 2.4), hold('R', .8)
];
const EDGE = .07; // share of a shot in which photo and clip cross-fade while the clip stands still
const lines = { BC: 'Through the doorway to the bath', BD: 'Up the spiral stair into the sun', BE: 'A short swim along the reef to the dive centre', ER: 'Out through the pool, into open water' };
let total = 0;
for (const s of film) { s.start = total; total += s.len; }
const reel = $('film');
let unit = 1, head = 0, manual = null, asked = null, moving = 0;
const measure = () => { unit = stage.clientHeight; reel.style.height = (total + 1) * unit + 'px'; dirty = true; };
const goal = () => clamp((scrollY - reel.offsetTop) / unit, 0, total);
const jump = x => { scrollTo({ top: reel.offsetTop + x * unit, behavior: 'instant' }); head = x; dirty = true; };
const middle = id => { const s = film.find(f => f.at === id); return id === 'A' ? 0 : s.start + s.len / 2; };
new ResizeObserver(() => { const keep = goal(), inside = scrollY < reel.offsetTop + total * unit; measure(); if (inside && head) jump(keep); }).observe(stage);
measure(); head = goal();

// A click plays the same shot by itself; any wheel, touch or key hands the film back
const stop = () => { moving++; };
for (const e of ['wheel', 'touchstart', 'keydown']) addEventListener(e, stop, { passive: true });
const veil = async then => { stage.classList.add('cut'); await new Promise(r => setTimeout(r, calm.matches ? 0 : 320)); then(); setTimeout(() => stage.classList.remove('cut'), 250); };
const run = async (from, to) => {
  const s = film.find(f => f.from === from && f.to === to) || film.find(f => f.from === to && f.to === from);
  if (!s || calm.matches) return veil(() => jump(middle(to)));
  const a = s.from === from ? s.start : s.start + s.len, b = s.from === from ? s.start + s.len : s.start;
  const id = ++moving, time = 1300 + s.len * 1500, v = clip(s.clip);
  jump(a);
  if (!v.ok) { // wait for this villa's flight, but never leave a click without an answer
    stage.classList.add('wait');
    await Promise.race([new Promise(r => v.addEventListener('loadeddata', r, { once: true })), new Promise(r => setTimeout(r, 8000))]);
    stage.classList.remove('wait');
    if (id !== moving) return;
  }
  const t0 = performance.now();
  const tick = now => {
    if (id !== moving) return;
    const k = clamp((now - t0) / time), e = k < .5 ? 2 * k * k : 1 - 2 * (1 - k) ** 2;
    scrollTo({ top: reel.offsetTop + (a + (b - a) * e) * unit, behavior: 'instant' });
    if (k < 1) return requestAnimationFrame(tick);
    setTimeout(() => { if (id === moving) jump(middle(to)); }, 500);
  };
  requestAnimationFrame(tick);
};
const go = to => { if (to !== here || goal() >= total) run(here, to); };

/* ---------- Time of day ---------- */
let told = -1;
const setNight = x => {
  night = x; if (Math.abs(x - told) < .002) return; told = x;
  if (manual === null) $('hour').value = x * 100;
  const m = Math.round((15 + x * 8) * 12) * 5, h = Math.floor(m / 60);
  $('clock').textContent = `${h - 12}:${String(m % 60).padStart(2, '0')} pm`;
  $('hour').setAttribute('aria-valuetext', $('clock').textContent);
  root.style.setProperty('--n', x.toFixed(3)); root.classList.toggle('night', x > .6);
  if (flat) flat[1].style.opacity = x;
};
$('hour').addEventListener('input', () => { manual = $('hour').value / 100; dirty = true; });

/* ---------- Drawing ---------- */
let visible = true, last = 0;
const seen = new IntersectionObserver(e => { visible = e[0].isIntersecting; dirty = true; }); seen.observe(stage);
addEventListener('scroll', () => dirty = true, { passive: true });
const frame = now => {
  requestAnimationFrame(frame);
  const dt = Math.min(.1, (now - last) / 1000); last = now;
  if (!visible || (calm.matches && !dirty)) return;
  const g = goal(), ease = calm.matches ? 1 : 1 - Math.exp(-dt * 7);
  head += (g - head) * ease; if (Math.abs(g - head) < .0005) head = g;
  dirty = head !== g;

  let i = film.findIndex(s => head < s.start + s.len); if (i < 0) i = film.length - 1;
  const s = film[i], k = clamp((head - s.start) / s.len);
  const near = s.at || (k < .5 ? s.from : s.to);
  if (near !== here) arrive(near);
  const set = key(near);
  if (set !== asked) { asked = set; show(set).catch(() => {}); }

  const line = s.clip && !s.back ? clamp(Math.min(k - .2, .82 - k) / .1) : 0;
  if (line) $('line').textContent = lines[s.clip] || `Down to ${villas[villa].name}, your own piece of reef`;
  $('line').style.opacity = line;

  let text = 1, over = 0, v = null;
  if (s.clip) {
    v = clip(s.clip);
    const ready = v.ok, soft = k * k * (3 - 2 * k);
    text = k < .5 ? (film[i - 1].at ? 1 - k / .1 : 0) : (film[i + 1].at ? (k - .9) / .1 : 0);
    if (ready) {
      const run = clamp((k - EDGE) / (1 - 2 * EDGE)), t = (s.back ? 1 - run : run) * (v.duration - .05);
      if (!v.seeking && Math.abs(v.currentTime - t) > .015) v.currentTime = t;
      over = shown === set ? clamp((Math.min(k, 1 - k) - EDGE * .4) / (EDGE * .6)) : 1;
    }
    canvas.style.opacity = ready ? 1 : clamp(Math.abs(k - .5) * 5);
    look = scenes[s.from].focus + (scenes[s.to].focus - scenes[s.from].focus) * soft;
    const a = order.indexOf(s.from), b = order.indexOf(s.to); setRow(a + (b - a) * soft);
  } else { canvas.style.opacity = 1; look = scenes[s.at].focus; setRow(order.indexOf(s.at)); }
  for (const x of Object.values(clips)) x.style.opacity = x === v ? over : 0;
  text = clamp(text); $('say').style.opacity = text; $('pins').style.opacity = text; $('pins').style.visibility = text > .3 ? 'visible' : 'hidden';

  const tone = s.at ? manual ?? s.tone(k) : (manual ?? 0) * clamp(1 - Math.min(k, 1 - k) / (EDGE * .4));
  setNight(night + (tone - night) * ease); if (Math.abs(tone - night) > .002) dirty = true;

  eye.x += (mouse.x - eye.x) * .05; eye.y += (mouse.y - eye.y) * .05;
  const r = rect();
  if (v) Object.assign(v.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' });
  const wall = W > 860 ? rail.left - 78 : Infinity;
  for (const p of pins) {
    const x = r.x + p.x * r.s, y = r.y + p.y * r.s; // keep labels out from under the depth rail
    p.b.style.transform = `translate(${y < rail.floor ? Math.min(x, wall) : x}px,${y}px)`;
  }
  const c = scenes[shown?.slice(-1)];
  if (gl && c && over < 1) {
    // slow graphics: draw the water at a lower resolution instead of dropping frames
    lag = clamp(lag + (dt > .026 ? 1 : -.5), 0, 40);
    if (lag >= 40 && quality > .5) { quality -= .2; lag = 0; size(); }
    gl.uniform4f(U.box, -r.x / r.w, -r.y / r.h, W / r.w, H / r.h);
    gl.uniform1f(U.t, calm.matches ? 4 : now / 1000 % 3600); gl.uniform1f(U.n, night);
    for (const q of ['amp', 'snow', 'warm']) gl.uniform1f(U[q], c[q]);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
};

/* ---------- Villa plan and form ---------- */
const money = n => '$' + n.toLocaleString('en-US');
const at = (v, r) => [200 + r * Math.cos(v.angle * Math.PI / 180), 200 + r * Math.sin(v.angle * Math.PI / 180)];
$('spokes').innerHTML = villas.map(v => `<path d="M${at(v, 100)}L${at(v, 140)}"/>`).join('');
villas.forEach((v, i) => {
  const b = Object.assign(document.createElement('button'), { type: 'button', textContent: v.name }), [x, y] = at(v, 156);
  b.style.left = x / 4 + '%'; b.style.top = y / 4 + '%'; b.onclick = () => choose(i); $('plan').append(b);
  $('f-villa').append(new Option(`${v.name}, ${v.kind.toLowerCase()}, ${money(v.rate)} a night`, i));
});
const sum = () => {
  const n = clamp(+$('f-nights').value || 0, 0, 21), v = villas[$('f-villa').value];
  $('total').innerHTML = `${money(n * v.rate)}<small>${n} ${n === 1 ? 'night' : 'nights'} in ${v.name}</small>`;
};
const choose = i => {
  if (+i !== villa) { villa = +i; forget(); warm(); if (own.includes(here)) arrive(here); dirty = true; }
  const v = villas[villa], g = $('f-guests').value;
  [...$('plan').querySelectorAll('button')].forEach((b, k) => b.setAttribute('aria-pressed', k === villa));
  $('vname').textContent = `${v.name}, ${v.kind.toLowerCase()}`; $('vline').textContent = v.line;
  $('vrate').textContent = money(v.rate); $('varea').textContent = v.area + ' m²'; $('vsleeps').textContent = v.sleeps;
  $('dive').textContent = `Dive into ${v.name}`; $('f-villa').value = villa;
  $('f-guests').replaceChildren(...Array.from({ length: v.sleeps }, (_, k) => new Option(k + 1, k + 1)));
  $('f-guests').value = Math.min(g || 2, v.sleeps); sum();
};
$('dive').onclick = () => run('A', 'B');
$('f-villa').addEventListener('change', e => choose(e.target.value));
$('f-nights').addEventListener('input', sum);
const day = new Date(); day.setDate(day.getDate() + 1);
$('f-date').min = [day.getFullYear(), String(day.getMonth() + 1).padStart(2, '0'), String(day.getDate()).padStart(2, '0')].join('-');
$('form').addEventListener('submit', e => {
  e.preventDefault();
  const v = villas[$('f-villa').value], n = +$('f-nights').value, g = +$('f-guests').value;
  const [y, m, d] = $('f-date').value.split('-').map(Number);
  const when = new Date(y, m - 1, d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  $('recap').textContent = `${v.name} from ${when} for ${n} nights, ${g} ${g === 1 ? 'guest' : 'guests'}, ${money(n * v.rate)} in total. Diving experience: ${$('f-level').value.toLowerCase()}.`;
  $('form').reset(); choose(villa); $('form').hidden = true; $('form').style.display = 'none'; $('done').hidden = false; $('done').focus();
});
$('again').onclick = () => { $('done').hidden = true; $('form').hidden = false; $('form').style.display = ''; $('f-villa').focus(); };

choose(0);
arrive('A'); requestAnimationFrame(frame);
show('A').then(async () => {
  photo('Dn').then(im => $('ask').style.backgroundImage = `linear-gradient(#04202d66,#04202d99),url(${im.src})`);
  warm();
});
}
