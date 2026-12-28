// Small WebGL helpers, eased pointer, and a frame loop that rests when nobody is looking.
window.Kit = (() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const q = new URLSearchParams(location.search);
  const still = q.has('still');               // used to capture poster frames
  const K = { reduce, still, q, scale: 1, rescale: null, H: innerHeight };
  // the sheet's height: the window, less any strip the host's badge needs at the foot of a small screen (see --badge in site.css)
  K.measure = () => K.H = innerHeight - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--badge')) || 0);

  K.program = (gl, vs, fs) => {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const o = gl.createShader(t);
      gl.shaderSource(o, '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;\n' + s);
      gl.compileShader(o);
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o));
      gl.attachShader(p, o);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name.replace('[0]', '')] = gl.getUniformLocation(p, a.name); }
    return { p, u };
  };
  K.tex = (gl, w, h, o = {}) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, o.i ?? gl.RGBA8, w, h, 0, o.f ?? gl.RGBA, o.t ?? gl.UNSIGNED_BYTE, o.d ?? null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, o.min ?? gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, o.mag ?? gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, o.wrap ?? gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, o.wrap ?? gl.CLAMP_TO_EDGE);
    return t;
  };
  K.fbo = (gl, t) => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return f; };
  K.QUAD = 'out vec2 uv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,0,1);}';

  // pointer, eased. `idle` rises when nobody is moving, so the piece can wander by itself.
  K.ptr = { x: .5, y: .5, tx: .5, ty: .5, idle: 1, seen: false };
  addEventListener('pointermove', e => { const p = K.ptr; p.tx = e.clientX / innerWidth; p.ty = e.clientY / K.H; p.last = performance.now(); p.seen = e.pointerType === 'mouse'; }, { passive: true });
  addEventListener('pointerdown', e => { const p = K.ptr; p.tx = e.clientX / innerWidth; p.ty = e.clientY / K.H; p.last = performance.now(); }, { passive: true });
  K.ease = (dt, k = 3) => { const p = K.ptr, a = 1 - Math.exp(-dt * k); p.x += (p.tx - p.x) * a; p.y += (p.ty - p.y) * a; const t = p.last && performance.now() - p.last < 4000 ? 0 : 1; p.idle += (t - p.idle) * (1 - Math.exp(-dt * .9)); };

  // frame loop: pauses when hidden, draws single frames under reduced motion
  K.loop = draw => {
    let last = 0, raf = 0, T = 0, on = true, slow = 0, n = 0;
    const tick = now => { raf = 0; const raw = (now - last) / 1000, dt = Math.min(.14, raw || .016); last = now; if (raw < .25 && ++n > 70) { slow += ((raw > .024 ? 1 : 0) - slow) * .02; if (slow > .62 && K.scale > .45 && K.rescale) { K.scale *= .8; slow = 0; n = 0; K.rescale(); } } T += dt; draw(T, dt); if (on && !reduce.matches && !document.hidden) raf = requestAnimationFrame(tick); };
    const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
    document.addEventListener('visibilitychange', kick); reduce.addEventListener('change', kick);
    for (const e of ['pointermove', 'pointerdown', 'resize', 'keyup', 'focusin']) addEventListener(e, () => { if (reduce.matches) kick(); }, { passive: true });
    K.kick = kick; K.stop = () => { on = false; };
    K.step = t => { T = t; draw(t, 0); };
    if (!q.has('manual')) kick();
  };

  K.fail = e => { console.info('Showing the still plate instead:', e.message); document.documentElement.classList.add('nogl'); };
  return K;
})();
