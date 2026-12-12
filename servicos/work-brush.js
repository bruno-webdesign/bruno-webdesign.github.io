'use strict';

(() => {
  const canvas = document.querySelector('.work-brush');
  const context = canvas?.getContext('2d');
  if (!context) return;

  const width = 420;
  const height = 248;
  const frameWidth = 468;
  const topInset = 56;
  const pixelScale = canvas.width / frameWidth;
  const cycle = 10.4;
  const fadeStart = 9.36;
  const fadeDuration = .84;
  const brushExitDuration = .48;
  const strokes = [
    { curve: [[73, 128], [119, 69], [229, 130], [316, 62]], width: 38,
      palette: ['#2013b2', '#3019f4', '#5543fe'], start: .55, end: 1.85 },
    { curve: [[86, 166], [174, 192], [250, 96], [330, 117]], width: 30,
      palette: ['#c6006b', '#f3118d', '#ff499e'], start: 2.42, end: 3.72 },
    { curve: [[122, 210], [188, 202], [220, 152], [306, 176]], width: 20,
      palette: ['#e39204', '#ffc408', '#ffdd48'], start: 4.32, end: 5.4 },
  ];
  const lastStrokeEnd = strokes.at(-1).end;
  const holdStart = lastStrokeEnd + brushExitDuration;

  const clamp = value => Math.max(0, Math.min(1, value));
  const ease = value => value * value * (3 - 2 * value);
  const mix = (from, to, progress) => from + (to - from) * progress;

  function pointOnCurve([a, b, c, d], t) {
    const u = 1 - t;
    const at = i => u ** 3 * a[i] + 3 * u ** 2 * t * b[i] + 3 * u * t ** 2 * c[i] + t ** 3 * d[i];
    const tangent = i => u ** 2 * (b[i] - a[i]) + 2 * u * t * (c[i] - b[i]) + t ** 2 * (d[i] - c[i]);
    const dx = tangent(0);
    const dy = tangent(1);
    const length = Math.hypot(dx, dy);
    return { x: at(0), y: at(1), nx: -dy / length, ny: dx / length };
  }

  function randomSequence(seed) {
    return () => {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  // Paint each stroke once. Playback only reveals the painted layer beneath the bristles.
  function paintStroke(stroke, index) {
    const random = randomSequence(63 + index * 319);
    const layer = document.createElement('canvas');
    layer.width = width * pixelScale;
    layer.height = height * pixelScale;
    const paint = layer.getContext('2d');
    paint.scale(pixelScale, pixelScale);

    const samples = Array.from({ length: 91 }, (_, i) => {
      const t = i / 90;
      const point = pointOnCurve(stroke.curve, t);
      const pressure = .23 + .77 * Math.sin(Math.PI * (.11 + .87 * t)) ** .66;
      return { ...point, radius: stroke.width * .5 * pressure * (1 + .07 * Math.sin(21 * t)) };
    });
    const trace = (path, sample, offset, move = false) => {
      const x = sample.x + sample.nx * offset;
      const y = sample.y + sample.ny * offset;
      if (move) path.moveTo(x, y);
      else path.lineTo(x, y);
    };
    const silhouette = new Path2D();
    samples.forEach((sample, i) => trace(silhouette, sample, sample.radius * (.89 + .23 * random()), i === 0));
    [...samples].reverse().forEach(sample => trace(silhouette, sample, -sample.radius * (.89 + .23 * random())));
    silhouette.closePath();

    const [start, , , end] = stroke.curve;
    const color = paint.createLinearGradient(...start, ...end);
    color.addColorStop(0, stroke.palette[0]);
    color.addColorStop(.4, stroke.palette[1]);
    color.addColorStop(1, stroke.palette[2]);
    paint.fillStyle = color;
    paint.fill(silhouette);

    paint.save();
    paint.clip(silhouette);
    paint.lineCap = 'round';
    for (let strand = 0; strand < 57; strand++) {
      const fiber = new Path2D();
      const side = random() * 2 - 1;
      const first = Math.floor(random() * 68);
      const last = Math.min(samples.length, first + 7 + Math.floor(random() * 57));
      for (let i = first; i < last; i++) {
        const sample = samples[i];
        trace(fiber, sample, sample.radius * side + .6 * Math.sin(i / 9 + strand), i === first);
      }
      paint.strokeStyle = strand % 3 === 0 ? '#22132b' : '#fff6dc';
      paint.globalAlpha = .06 + .18 * random();
      paint.lineWidth = .35 + 1.05 * random();
      paint.stroke(fiber);
    }
    paint.restore();

    // Small breaks along the edges give the paint a dry-brush finish.
    paint.fillStyle = stroke.palette[1];
    for (let fleck = 0; fleck < 23; fleck++) {
      const sample = samples[8 + Math.floor(random() * 81)];
      const offset = (fleck % 2 ? -1 : 1) * (sample.radius + .6 + 3.5 * random());
      paint.globalAlpha = .14 + .38 * random();
      paint.fillRect(sample.x + sample.nx * offset, sample.y + sample.ny * offset, .8 + 2 * random(), .5 + .8 * random());
    }
    return { ...stroke, layer };
  }

  const paintings = strokes.map(paintStroke);
  const handle = new Path2D('M43 -6 C61 -8 100 -7 119 -4 Q127 -3 126 0 Q125 3 118 4 C97 5 65 7 43 6 Z');
  const ferrule = new Path2D('M24 -12 Q35 -10 49 -6 L49 6 Q35 10 24 12 Z');

  function drawBristles(tipX, tipY, pressure, tint) {
    // The roots stay under the ferrule while the free ends lag and fan out.
    const top = [[24, -12], [16, -14], [5 - 9 * pressure, tipY - 12 - 4 * pressure], [tipX + 1, tipY - 6 - 4 * pressure]];
    const bottom = [[24, 12], [15, 13], [6 - 10 * pressure, tipY + 12 + 5 * pressure], [tipX + 3, tipY + 7 + 6 * pressure]];
    const shape = new Path2D();
    shape.moveTo(...top[0]);
    shape.bezierCurveTo(...top[1], ...top[2], ...top[3]);
    shape.quadraticCurveTo(tipX - 4, tipY, ...bottom[3]);
    shape.bezierCurveTo(...bottom[2], ...bottom[1], ...bottom[0]);
    shape.closePath();

    const hairs = context.createLinearGradient(tipX, 0, 27, 0);
    hairs.addColorStop(0, tint);
    hairs.addColorStop(.37, tint);
    hairs.addColorStop(.68, '#77523b');
    hairs.addColorStop(1, '#3a2824');
    context.fillStyle = hairs;
    context.fill(shape);
    context.save();
    context.clip(shape);
    for (let strand = 0; strand < 17; strand++) {
      const across = strand / 16;
      const [root, bend, spread, end] = top.map(([x, y], i) => [mix(x, bottom[i][0], across), mix(y, bottom[i][1], across)]);
      context.beginPath();
      context.moveTo(...root);
      context.bezierCurveTo(...bend, ...spread, end[0] + .6 * Math.sin(strand * 1.8), end[1]);
      context.strokeStyle = strand % 3 === 0 ? '#3e203b61' : '#ffe4bc65';
      context.lineWidth = .48;
      context.stroke();
    }
    context.restore();
  }

  function drawBrush({ x, y, tilt, tint, pressure = 0 }) {
    const tipX = -4 - 12 * pressure;
    const tipY = -8 * pressure;
    context.save();
    context.translate(x, y);
    context.rotate(tilt);
    context.translate(-tipX, -tipY);

    const lacquer = context.createLinearGradient(0, -8, 0, 8);
    lacquer.addColorStop(0, '#27213b');
    lacquer.addColorStop(.35, '#5e4b70');
    lacquer.addColorStop(.6, '#30243f');
    lacquer.addColorStop(1, '#17131f');
    context.fillStyle = lacquer;
    context.shadowColor = '#22162845';
    context.shadowBlur = 12;
    context.shadowOffsetY = 6;
    context.fill(handle);
    context.shadowColor = 'transparent';

    drawBristles(tipX, tipY, pressure, tint);

    const metal = context.createLinearGradient(0, -13, 0, 13);
    metal.addColorStop(0, '#817989');
    metal.addColorStop(.28, '#f8f1e5');
    metal.addColorStop(.46, '#c5b6a9');
    metal.addColorStop(.68, '#807684');
    metal.addColorStop(.82, '#c1abb2');
    metal.addColorStop(1, '#776979');
    context.fillStyle = metal;
    context.fill(ferrule);
    context.fillStyle = '#5e53643d';
    context.fillRect(43, -7, 1.15, 14);
    context.fillRect(46, -6.5, .9, 13);
    context.restore();
  }

  function brushAt(time) {
    const first = paintings[0];
    const last = paintings.at(-1);
    if (time < first.start) {
      const [x, y] = first.curve[0];
      const progress = ease(clamp(time / first.start));
      return { x: x + 23 * (1 - progress), y: y - 36 * (1 - progress), tilt: mix(-.72, -.6, progress),
        tint: first.palette[1] };
    }

    for (let i = 0; i < paintings.length; i++) {
      const stroke = paintings[i];
      if (time <= stroke.end) {
        const progress = ease(clamp((time - stroke.start) / (stroke.end - stroke.start)));
        const point = pointOnCurve(stroke.curve, progress);
        const contact = ease(clamp(progress / .2)) * ease(clamp((1 - progress) / .18));
        const pressure = contact * (.46 + stroke.width / 75);
        return { ...point, pressure, tilt: -.61 + .13 * point.nx + .15 * pressure, tint: stroke.palette[1] };
      }
      const next = paintings[i + 1];
      if (next && time < next.start) {
        const progress = ease(clamp((time - stroke.end) / (next.start - stroke.end)));
        const [x, y] = stroke.curve[3];
        const [nextX, nextY] = next.curve[0];
        const lift = Math.sin(Math.PI * progress);
        return { x: mix(x, nextX, progress), y: mix(y, nextY, progress) - 30 * lift,
          tilt: -.62 - .22 * lift, tint: progress < .5 ? stroke.palette[1] : next.palette[1] };
      }
    }

    const [x, y] = last.curve[3];
    if (time >= fadeStart) {
      const [firstX, firstY] = first.curve[0];
      const progress = ease(clamp((time - fadeStart) / (cycle - fadeStart)));
      return { x: mix(x + 24, firstX + 23, progress), y: mix(y - 38, firstY - 36, progress) - 20 * Math.sin(Math.PI * progress),
        tilt: mix(-.81, -.72, progress), tint: progress < .5 ? last.palette[1] : first.palette[1] };
    }
    const progress = ease(clamp((time - last.end) / brushExitDuration));
    return { x: x + 24 * progress, y: y - 38 * progress, tilt: -.6 - .21 * progress,
      tint: last.palette[1] };
  }

  context.scale(pixelScale, pixelScale);
  context.translate(0, topInset);

  function render(time) {
    context.clearRect(0, -topInset, frameWidth, height + topInset);
    const paintOpacity = 1 - ease(clamp((time - fadeStart) / fadeDuration));
    context.globalAlpha = paintOpacity;
    for (const stroke of paintings) {
      if (time < stroke.start) break;
      context.save();
      if (time < stroke.end) {
        const progress = ease(clamp((time - stroke.start) / (stroke.end - stroke.start)));
        const { x } = pointOnCurve(stroke.curve, progress);
        context.beginPath();
        context.rect(0, 0, x + 4, height);
        context.clip();
      }
      context.drawImage(stroke.layer, 0, 0, width, height);
      context.restore();
    }
    context.globalAlpha = 1;
    drawBrush(brushAt(time));
  }

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = !('IntersectionObserver' in window);
  let frame = 0;
  let elapsed = 0;
  let previousTime;
  let holding = false;

  function animate(now) {
    elapsed = (elapsed + (previousTime === undefined ? 0 : (now - previousTime) / 1000)) % cycle;
    previousTime = now;
    const still = elapsed >= holdStart && elapsed < fadeStart;
    if (!still || !holding) render(elapsed);
    holding = still;
    frame = requestAnimationFrame(animate);
  }

  function updatePlayback() {
    const play = visible && !document.hidden && !reducedMotion.matches;
    if (!play && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
      previousTime = undefined;
    }
    if (reducedMotion.matches) {
      holding = false;
      render(holdStart);
    }
    else if (play && !frame) frame = requestAnimationFrame(animate);
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= .2;
      updatePlayback();
    }, { threshold: .2 });
    observer.observe(canvas);
  }
  reducedMotion.addEventListener('change', updatePlayback);
  document.addEventListener('visibilitychange', updatePlayback);
  updatePlayback();
})();
