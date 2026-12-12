const trailSize = 12;
const settleTime = 7600;
const inkDecay = 1300;

const vertexSource = `
  attribute vec2 a_position;
  varying vec2 v_uv;

  void main() {
    v_uv = a_position * .5 + .5;
    gl_Position = vec4(a_position, 0., 1.);
  }
`;

const fragmentSource = `
  precision highp float;
  varying vec2 v_uv;
  uniform float u_aspect;
  uniform vec3 u_disc;
  uniform vec4 u_trail[${trailSize}];
  uniform vec3 u_touch;

  float random(vec2 cell) {
    vec2 n = fract(cell * vec2(.1031, .1379));
    n += dot(n, n.yx + 37.31);
    return fract(n.x * n.y);
  }

  float noise(vec2 point) {
    vec2 cell = floor(point);
    vec2 fraction = fract(point);
    vec2 blend = fraction * fraction * (3. - 2. * fraction);
    return mix(
      mix(random(cell), random(cell + vec2(1., 0.)), blend.x),
      mix(random(cell + vec2(0., 1.)), random(cell + 1.), blend.x),
      blend.y
    );
  }

  float brush(vec2 point, float end, float halfWidth, float seed) {
    float taper = clamp(point.x / end, 0., 1.);
    float center = (noise(vec2(point.x * 8., seed)) - .5) * .031;
    float tip = end + .066 * (noise(vec2(seed, point.y * 37.)) - .5)
              + .009 * sin(point.y * 131. + seed)
              - .031 * smoothstep(.017, halfWidth, abs(point.y));
    float border = max(abs(point.y - center) - halfWidth * (1. - .13 * taper),
                       point.x - tip);
    float feather = (noise(point * vec2(45., 53.) + seed) - .5) * .019;
    float wetEdge = border + feather;
    float coverage = 1. - smoothstep(-.011, .009, wetEdge);
    if (coverage == 0.) return 0.;

    float blooms = noise(point * vec2(9., 16.) + seed);
    float mottling = noise(point * vec2(31., 45.) - seed);
    float grain = noise(point * 320. + seed);
    float pooledInk = .11 * smoothstep(-.028, .002, wetEdge);
    return coverage * (.40 + .21 * blooms + .17 * mottling + .13 * grain + pooledInk);
  }

  vec3 artwork(vec2 point) {
    float desktop = smoothstep(.72, 1.26, u_aspect);
    float grain = random(floor(point * 1050.)) - .5;
    vec3 paper = vec3(253., 235., 190.) / 255.;
    vec3 coral = vec3(236., 166., 153.) / 255.;

    float contour = length(point - u_disc.xy) - u_disc.z;
    float pigment = 1. - smoothstep(-.002, .002, contour);
    vec3 color = mix(paper, coral, pigment);

    float leftEnd = u_aspect * mix(.122, .392, desktop);
    float rightEnd = u_aspect * mix(.096, .377, desktop);
    vec2 left = vec2(point.x, point.y - mix(.482, .443, desktop)
                    - .024 * (point.x - leftEnd * .48));
    vec2 right = vec2(u_aspect - point.x, point.y - mix(.301, .264, desktop)
                    - .051 * (u_aspect - point.x - rightEnd * .45));
    float leftWash = brush(left, leftEnd, .080, 8.3);
    float rightWash = brush(right, rightEnd, .077, 19.6);
    vec3 overlap = pigment * vec3(.084, .108, .051);
    color = mix(color, vec3(94., 163., 146.) / 255. - overlap, leftWash);
    color = mix(color, vec3(103., 171., 154.) / 255. - overlap, rightWash);

    return color + grain * (.010 + .057 * max(leftWash, rightWash));
  }

  void main() {
    // Use the height for both axes so the cursor influence stays round.
    vec2 point = vec2(v_uv.x * u_aspect, 1. - v_uv.y);
    float radius = mix(.22, .32, smoothstep(.72, 1.32, u_aspect));
    vec2 drag = vec2(0.);
    for (int index = 0; index < ${trailSize}; index++) {
      vec4 samplePoint = u_trail[index];
      vec2 fromMark = point - samplePoint.xy;
      vec2 pull = samplePoint.zw;
      float pressure = length(pull);
      // As the drag subsides, the affected area spreads like a wet wash.
      float spread = radius * (1.18 - .18 * smoothstep(0., .12, pressure));
      float weight = 1. - smoothstep(0., spread, length(fromMark));
      float curl = .42 * dot(fromMark, pull / max(pressure, .0001)) / spread;
      vec2 drift = pull + vec2(-pull.y, pull.x) * curl;
      drag += drift * weight * weight;
    }

    vec2 fromTouch = point - u_touch.xy;
    float touchFalloff = 1. - smoothstep(0., radius, length(fromTouch));
    drag += fromTouch * touchFalloff * u_touch.z;

    // Sample the artwork through a local displacement that bends every layer.
    vec2 warped = point - drag / (1. + length(drag) / (radius * .8));
    gl_FragColor = vec4(artwork(warped), 1.);
  }
`;

function inkStrength(age) {
  const elapsed = Math.max(0, age);
  const fade = Math.max(0, Math.min(1, (settleTime - age) / 1600));
  const initialRelease = .28 * (1 - Math.exp(-elapsed / 800));
  return Math.exp(-elapsed / inkDecay - initialRelease) * fade * fade * (3 - 2 * fade);
}

function createShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
  return null;
}

function startServiceHero(hero, canvas) {
  const gl = canvas.getContext('webgl', {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false
  });
  if (!gl) return;

  const vertex = createShader(gl, gl.VERTEX_SHADER, vertexSource);
  const fragment = createShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram();
  if (!vertex || !fragment || !program) return;
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'a_position');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const aspectUniform = gl.getUniformLocation(program, 'u_aspect');
  const discUniform = gl.getUniformLocation(program, 'u_disc');
  const trailUniform = gl.getUniformLocation(program, 'u_trail[0]');
  const touchUniform = gl.getUniformLocation(program, 'u_touch');
  const trailValues = new Float32Array(trailSize * 4);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const listeners = new AbortController();
  let trail = [];
  let previousPointer;
  let touch;
  let frame = 0;
  let onScreen = true;

  function render(now) {
    frame = 0;
    trail = trail.filter(point => now - point.time < settleTime);
    if (touch && now - touch.time >= settleTime) touch = undefined;

    trailValues.fill(0);
    trail.forEach((point, index) => {
      const strength = inkStrength(now - point.time);
      trailValues.set([point.x, point.y, point.dx * strength, point.dy * strength], index * 4);
    });
    gl.uniform4fv(trailUniform, trailValues);
    const pressure = touch ? inkStrength(now - touch.time) : 0;
    gl.uniform3f(touchUniform, touch?.x ?? 0, touch?.y ?? 0, pressure * 2.15);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    canvas.classList.add('is-rendered');

    if (trail.length || touch) requestFrame();
  }

  function requestFrame() {
    if (!frame && onScreen) frame = requestAnimationFrame(render);
  }

  const art = canvas.parentElement;
  const resize = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect;
    if (width <= 0 || height <= 0) return;
    const scale = Math.min(devicePixelRatio, 1.6, Math.sqrt(1_650_000 / (width * height)));
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform1f(aspectUniform, width / height);
    const disc = getComputedStyle(art, '::before');
    gl.uniform3f(discUniform, parseFloat(disc.left) / height, parseFloat(disc.top) / height,
      parseFloat(disc.width) / (height * 2));
    requestFrame();
  });
  resize.observe(art);

  const visibility = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (!onScreen) {
      cancelAnimationFrame(frame);
      frame = 0;
    } else {
      requestFrame();
    }
  });
  visibility.observe(hero);

  function pointerPosition(event) {
    const { left, top, height } = hero.getBoundingClientRect();
    return {
      x: (event.clientX - left) / height,
      y: (event.clientY - top) / height,
      time: performance.now()
    };
  }

  const options = { passive: true, signal: listeners.signal };
  hero.addEventListener('pointermove', event => {
    if (motion.matches || !event.isPrimary) return;
    const point = pointerPosition(event);
    const previous = previousPointer;
    previousPointer = point;
    if (!previous || point.time - previous.time > 180) return;

    const dx = point.x - previous.x;
    const dy = point.y - previous.y;
    const distance = Math.hypot(dx, dy);
    if (distance < .001) return;

    const multiplier = Math.min(1.4, .15 / distance);
    const mark = { ...point, dx: dx * multiplier, dy: dy * multiplier };
    const nearby = trail.findIndex(sample => Math.hypot(sample.x - point.x, sample.y - point.y) < .042);
    if (nearby >= 0) {
      const [last] = trail.splice(nearby, 1);
      const remaining = inkStrength(point.time - last.time) * .5;
      mark.dx += last.dx * remaining;
      mark.dy += last.dy * remaining;
    }
    trail.unshift(mark);
    trail.length = Math.min(trail.length, trailSize);
    requestFrame();
  }, options);

  hero.addEventListener('pointerdown', event => {
    if (motion.matches || !event.isPrimary || event.pointerType === 'mouse') return;
    touch = pointerPosition(event);
    previousPointer = touch;
    requestFrame();
  }, options);

  function clearPointer() {
    previousPointer = undefined;
  }
  hero.addEventListener('pointerleave', clearPointer, options);
  hero.addEventListener('pointercancel', clearPointer, options);
  hero.addEventListener('pointerup', event => {
    if (event.pointerType !== 'mouse') clearPointer();
  }, options);
  motion.addEventListener('change', () => {
    trail = [];
    touch = undefined;
    clearPointer();
    requestFrame();
  }, options);

  canvas.addEventListener('webglcontextlost', () => {
    resize.disconnect();
    visibility.disconnect();
    listeners.abort();
    cancelAnimationFrame(frame);
    canvas.classList.remove('is-rendered');
  }, { once: true });
}

const canvas = document.querySelector('.service-hero-art canvas');
if (canvas) startServiceHero(canvas.closest('.service-menu-heading'), canvas);
