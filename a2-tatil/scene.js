// Arça: Blender'da çizilgan 3D sahna. Ikki rasm (söniq va yongan) + çuqurlik xaritasi, WebGL ularni birlaştiradi.
// ulugbek_english1 · t.me/actual_english0
window.Tree = (() => {
  const B = [[0.5, 0.2456, 0.768], [0.3964, 0.3123, 0.773], [0.6057, 0.3546, 0.787], [0.3329, 0.4129, 0.784], [0.5071, 0.448, 0.83], [0.6955, 0.4806, 0.797], [0.2709, 0.546, 0.804], [0.4466, 0.5827, 0.864], [0.6619, 0.6181, 0.855], [0.7957, 0.6531, 0.806], [0.1798, 0.7166, 0.816], [0.388, 0.7691, 0.905], [0.7287, 0.7876, 0.885]], R = 0.0484, STAR = [0.5, 0.075], RATIO = 1.4;                       // rasmdagi şarlar joyi (scene.py hisoblagan)
  const VS = 'attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  const FS = `precision mediump float;varying vec2 u;uniform sampler2D a,b,d,w;uniform vec2 s;uniform float t,l[13],full;uniform vec2 c[13];uniform vec2 st;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  void main(){
    float z=texture2D(d,u).r;vec2 q=u+s*(z-.45);z=texture2D(d,q).r;q=clamp(u+s*(z-.45),.001,.999);
    vec2 as=vec2(1.,${RATIO.toFixed(1)});float m=full;
    for(int i=0;i<13;i++){float r=distance(q*as,c[i]*as)/${'RAD'};float br=.94+.06*sin(t*1.3+float(i)*2.);m=max(m,l[i]*br*(1.-smoothstep(1.2,4.6,r)));}
    for(int i=0;i<13;i++){float r=distance(q*as,c[i]*as)/${'RAD'};m=mix(m,l[i],1.-smoothstep(.98,1.06,r));}
    m=mix(m,full,1.-smoothstep(1.7,2.0,distance(q*as,st*as)/${'RAD'}));
    vec3 x=texture2D(a,q).rgb,y=texture2D(b,q).rgb;vec2 g=floor(q*vec2(70.,98.));
    float tw=.82+.18*sin(t*(1.+h(g))+h(g+7.)*6.28);vec3 e=max(y-x,0.);float hot=smoothstep(.45,.8,min(e.r,e.g));
    float k=texture2D(w,q).r;gl_FragColor=vec4(mix(x,y*mix(1.,tw,hot),m)*k,k);}`;
  let imgs;
  const load = () => imgs || (imgs = Promise.all(['off', 'on', 'depth', 'matte'].map(n => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = `img/${n}.webp`; }))));
  function mount(box, state, opt = {}) {                                    // state: 13 ta 0/1
    const cur = state.map((v, i) => (opt.from ? opt.from[i] : v)), goal = [...state];
    let dead = false, gl, U, raf = 0, last = 0, px = 0, py = 0, sx = 0, sy = 0, full = +(goal.every(Boolean) && !opt.from);
    const cv = document.createElement('canvas'); cv.className = 'tc'; box.prepend(cv);
    const still = () => opt.still;
    const move = e => { const r = box.getBoundingClientRect(); px = Math.max(-1, Math.min(1, (e.clientX - r.left) / r.width * 2 - 1)); py = Math.max(-1, Math.min(1, (e.clientY - r.top) / r.height * 2 - 1)); };
    addEventListener('pointermove', move, {passive: true});
    const api = {set(v) { v.forEach((x, i) => goal[i] = x); kick(); }, stop() { dead = true; cancelAnimationFrame(raf); removeEventListener('pointermove', move); io && io.disconnect(); const x = gl && gl.getExtension('WEBGL_lose_context'); x && x.loseContext(); }};
    let vis = true;
    const io = 'IntersectionObserver' in window ? new IntersectionObserver(e => { vis = e[0].isIntersecting; kick(); }) : null; io && io.observe(box);
    const kick = () => { if (!raf && gl && !dead) raf = requestAnimationFrame(frame); };
    function frame(now) {
      raf = 0; if (dead) return;
      if (!cv.isConnected) return api.stop();
      if (document.hidden || !vis) { setTimeout(kick, 400); return; }
      if (now - last < 30 && !still()) { raf = requestAnimationFrame(frame); return; }
      const dt = Math.min(.1, (now - last) / 1000 || .03); last = now;
      const ease = still() ? 1 : 1 - Math.exp(-dt * 2.6);
      cur.forEach((v, i) => cur[i] += (goal[i] - v) * ease); full += ((goal.every(Boolean) ? 1 : 0) - full) * ease;
      const T = still() ? 0 : now / 1000;
      sx += ((Math.sin(T * .42) * .016 + px * .02) * (still() ? 0 : 1) - sx) * .08; sy += ((Math.sin(T * .31) * .005 + py * .008) * (still() ? 0 : 1) - sy) * .08;
      const w = cv.clientWidth, dpr = Math.min(devicePixelRatio || 1, 2), W = Math.min(1000, Math.round(w * dpr)), H = Math.round(W * RATIO);
      if (cv.width !== W) { cv.width = W; cv.height = H; gl.viewport(0, 0, W, H); }
      gl.uniform2f(U.s, sx, sy); gl.uniform1f(U.t, T % 1000); gl.uniform1fv(U.l, cur); gl.uniform1f(U.full, full); gl.drawArrays(gl.TRIANGLES, 0, 3);
      box.style.setProperty('--sx', -sx * w + 'px'); box.style.setProperty('--sy', -sy * w * RATIO + 'px'); box.classList.add('ok');
      if (!still()) raf = requestAnimationFrame(frame);
    }
    load().then(im => {
      if (dead) return;
      gl = cv.getContext('webgl', {alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power'}); if (!gl) throw 0;
      const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(o); return o; };
      const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS.replace(/RAD/g, R.toFixed(5)))); gl.linkProgram(p); gl.useProgram(p);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const lp = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
      im.forEach((x, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, x); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.uniform1i(gl.getUniformLocation(p, 'abdw'[i]), i); });
      U = {s: 's', t: 't', l: 'l', full: 'full'}; for (const k in U) U[k] = gl.getUniformLocation(p, U[k]);
      gl.uniform2fv(gl.getUniformLocation(p, 'c'), B.flatMap(b => [b[0], b[1]])); gl.uniform2f(gl.getUniformLocation(p, 'st'), STAR[0], STAR[1]);
      kick();
    }).catch(() => { // WebGL yöq telefon: oddiy rasm + yongan joylar
      if (dead) return; cv.remove(); const f = document.createElement('div'); f.className = 'tc fb'; box.prepend(f);
      const draw = () => { f.innerHTML = goal.every(Boolean) ? '<img src="img/on.webp" alt="">' : '<img src="img/off.webp" alt="">' + goal.map((v, i) => v ? `<img src="img/on.webp" alt="" style="-webkit-mask-image:radial-gradient(circle at ${B[i][0] * 100}% ${B[i][1] * 100}%,#000 6%,transparent 15%);mask-image:radial-gradient(circle at ${B[i][0] * 100}% ${B[i][1] * 100}%,#000 6%,transparent 15%)">` : '').join(''); };
      draw(); api.set = v => { v.forEach((x, i) => goal[i] = x); draw(); }; box.classList.add('ok');
    });
    return api;
  }
  /* ---------- qor (faqat boş sahifa va natijada, testda öçadi) ---------- */
  let sn, sr = 0;
  function snow(on) {
    if (!on) { cancelAnimationFrame(sr); sr = 0; if (sn) { sn.remove(); sn = null; } return; }
    if (sn) return;
    sn = document.createElement('canvas'); sn.className = 'snow'; sn.setAttribute('aria-hidden', 'true'); document.body.prepend(sn);
    const x = sn.getContext('2d'), dot = document.createElement('canvas'); dot.width = dot.height = 32; const g = dot.getContext('2d'), rg = g.createRadialGradient(16, 16, 0, 16, 16, 16); rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(.35, 'rgba(240,245,255,.7)'); rg.addColorStop(1, 'rgba(230,240,255,0)'); g.fillStyle = rg; g.fillRect(0, 0, 32, 32);
    const F = Array.from({length: 70}, () => ({x: Math.random(), y: Math.random(), z: Math.random() ** 2.2, p: Math.random() * 6.3})); let l = 0;
    const f = n => { if (!sn) return; sr = requestAnimationFrame(f); if (n - l < 32 || document.hidden) return; const dt = Math.min(.1, (n - l) / 1000); l = n; const w = innerWidth, h = innerHeight; if (sn.width !== w || sn.height !== h) { sn.width = w; sn.height = h; } x.clearRect(0, 0, w, h);
      for (const q of F) { q.y += dt * (.035 + q.z * .10); if (q.y > 1.03) { q.y = -.03; q.x = Math.random(); } const s = 3 + q.z * 15; x.globalAlpha = q.z > .6 ? .3 : .22 + .5 * q.z; x.drawImage(dot, (q.x + Math.sin(n / 2600 + q.p) * .012) * w - s / 2, q.y * h - s / 2, s, s); } };
    sr = requestAnimationFrame(f);
  }
  return {mount, snow, B, R};
})();
