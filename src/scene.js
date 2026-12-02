import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const tau = Math.PI * 2;

function texture(draw, size = 512) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  draw(canvas.getContext('2d'), size);
  return new THREE.CanvasTexture(canvas);
}

function plateFace() {
  const map = texture((ctx, size) => {
    const center = size / 2;
    ctx.fillStyle = '#202020';
    ctx.fillRect(0, 0, size, size);
    let seed = 197;
    function random() {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    }
    for (let i = 0; i < 2400; i++) {
      ctx.fillStyle = random() > 0.5 ? '#fff1' : '#0004';
      ctx.fillRect(random() * size, random() * size, 1 + random() * 5, 1);
    }
    function ring(radius, color, width) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.arc(center, center, radius, 0, tau);
      ctx.stroke();
    }
    ring(244, '#44433f', 8);
    ring(227, '#db4d21', 3);
    ring(110, '#323232', 3);
    ring(56, '#989898', 7);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#dedbd2';
    ctx.font = 'bold 61px sans-serif';
    ctx.fillText('FORGE', center, 139);
    ctx.fillText('20 KG', center, 412);
    ctx.fillStyle = '#f15a2b';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('CAST SERIES', center, 169);
    ctx.fillText('FM / 020', center, 444);
    for (const x of [93, 419]) {
      ctx.fillStyle = '#121212';
      ctx.fillRect(x - 28, 222, 56, 68);
      ctx.strokeStyle = '#464646';
      ctx.lineWidth = 2;
      ctx.strokeRect(x - 28, 222, 56, 68);
    }
  });
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

function makeEquipment() {
  const face = plateFace();
  const knurl = texture((ctx, size) => {
    ctx.fillStyle = '#525252';
    ctx.fillRect(0, 0, size, size);
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#c2c2c2';
    for (let i = -size; i < size * 2; i += 8) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + size, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i - size, size);
      ctx.stroke();
    }
  }, 128);
  knurl.wrapS = knurl.wrapT = THREE.RepeatWrapping;
  knurl.repeat.set(6, 6);
  const rubber = new THREE.MeshStandardMaterial({ color: 0x262626, roughness: 0.68, metalness: 0.28 });
  const steel = new THREE.MeshStandardMaterial({ color: 0x8d939b, roughness: 0.26, metalness: 0.93 });
  const grip = new THREE.MeshStandardMaterial({ color: 0x86898d, roughness: 0.48, metalness: 0.85, bumpMap: knurl, bumpScale: 0.022 });
  const printed = new THREE.MeshStandardMaterial({ map: face, bumpMap: face, bumpScale: 0.014, roughness: 0.62, metalness: 0.22, side: THREE.DoubleSide });
  const orange = new THREE.MeshStandardMaterial({ color: 0xf54a19, roughness: 0.38, metalness: 0.45 });
  const plateBody = new THREE.LatheGeometry([[.113, -.106], [.21, -.106], [.23, -.084], [.66, -.084], [.69, -.105], [.76, -.105], [.79, -.078], [.8, -.049], [.8, .049], [.79, .078], [.76, .105], [.69, .105], [.66, .084], [.23, .084], [.21, .106], [.113, .106], [.113, -.106]].map(([x, y]) => new THREE.Vector2(x, y)), 96);
  const platePrint = new THREE.RingGeometry(.118, .762, 96);
  const hub = new THREE.LatheGeometry([[.112, -.115], [.163, -.115], [.18, -.096], [.18, .096], [.163, .115], [.112, .115], [.112, -.115]].map(([x, y]) => new THREE.Vector2(x, y)), 64);
  function mesh(geometry, material) {
    const result = new THREE.Mesh(geometry, material);
    result.castShadow = result.receiveShadow = true;
    return result;
  }
  function plate() {
    const group = new THREE.Group();
    group.add(mesh(plateBody, rubber), mesh(hub, steel));
    for (const side of [-1, 1]) {
      const label = mesh(platePrint, printed);
      label.rotation.x = side * -Math.PI / 2;
      label.position.y = side * .107;
      group.add(label);
    }
    return group;
  }
  const barbell = new THREE.Group();
  function cylinder(radius, length, x, material) {
    const piece = mesh(new THREE.CylinderGeometry(radius, radius, length, 48), material);
    piece.rotation.z = Math.PI / 2;
    piece.position.x = x;
    barbell.add(piece);
  }
  cylinder(.054, 4.3, 0, steel);
  for (const side of [-1, 1]) {
    cylinder(.057, .58, side * .65, grip);
    cylinder(.12, .92, side * 1.82, steel);
    cylinder(.185, .105, side * 1.38, steel);
    cylinder(.128, .045, side * 2.28, orange);
    for (let i = 0; i < 2; i++) {
      const piece = plate();
      const scale = 1 - i * .07;
      piece.scale.set(scale, .88, scale);
      piece.rotation.z = Math.PI / 2;
      piece.position.x = side * (1.52 + i * .20);
      barbell.add(piece);
    }
  }
  const single = plate();
  single.rotation.x = Math.PI / 2;
  single.scale.setScalar(1.55);
  const floating = plate();
  floating.rotation.set(1.08, .24, .25);
  floating.scale.setScalar(.55);
  floating.position.set(-1.82, .53, -.78);
  return { barbell, single, floating, textures: [face, knurl] };
}

function dust() {
  const points = new Float32Array(180 * 3);
  for (let i = 0; i < points.length; i += 3) {
    points[i] = Math.sin(i * 27.3) * 3.35;
    points[i + 1] = Math.cos(i * 9.4) * 1.55;
    points[i + 2] = Math.sin(i * 2.29) * 2.2;
  }
  const geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(points, 3));
  const material = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { time: { value: 0 }, scale: { value: 1 } },
    vertexShader: 'uniform float time; uniform float scale; varying float alpha; void main(){vec3 p=position; p.x+=sin(time*.32+p.y)*.24; p.y+=cos(time*.4+p.z)*.22; vec4 v=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*v; gl_PointSize=clamp(12.*scale/-v.z,1.,4.); alpha=.24+.18*sin(time+p.x*3.);}',
    fragmentShader: 'varying float alpha; void main(){float mask=1.-smoothstep(.02,.5,distance(gl_PointCoord,vec2(.5))); gl_FragColor=vec4(.95,.45,.22,alpha*mask);}',
  });
  return new THREE.Points(geometry, material);
}

export function createScene(host, onFailure) {
  let renderer;
  try {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' });
    if (!context) { onFailure(); return null; }
    renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  } catch {
    onFailure();
    return null;
  }
  renderer.setClearColor(0x111111, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.3;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  host.append(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(37, 1, .1, 40);
  const environment = new RoomEnvironment();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const reflections = pmrem.fromScene(environment, .045);
  scene.environment = reflections.texture;
  scene.environmentIntensity = .65;
  environment.dispose();
  pmrem.dispose();

  const pivot = new THREE.Group();
  scene.add(pivot);
  const model = makeEquipment();
  pivot.add(model.barbell, model.single, model.floating);
  model.single.visible = false;
  const particles = dust();
  scene.add(particles);

  const ambient = new THREE.HemisphereLight(0xc7d6ff, 0x6b331e, 1.25);
  const key = new THREE.SpotLight(0xffebe1, 70, 18, .62, .55);
  key.position.set(-1, 4, 3);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.bias = -.00024;
  const rim = new THREE.PointLight(0xff531e, 45, 16);
  rim.position.set(3, 1.7, -3);
  const fill = new THREE.PointLight(0xa3bbff, 24, 12);
  fill.position.set(-3, -.1, 2.3);
  scene.add(ambient, key, rim, fill);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ opacity: .42 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.32;
  floor.receiveShadow = true;
  scene.add(floor);

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let narrow = false;
  let visible = true;
  let lost = false;
  let frame = 0;
  let target = -.65;
  let angle = target;
  let pointerX = 0;
  let pointerY = 0;
  let drag;
  function draw(ms = 0) {
    frame = 0;
    if (!visible || lost) return;
    const t = reduce.matches ? 0 : ms / 1000;
    const progress = reduce.matches ? 0 : Math.min(1, window.scrollY / Math.max(1, window.innerHeight));
    const cameraDistance = narrow ? 8.5 : 7.5;
    angle = reduce.matches ? target : THREE.MathUtils.lerp(angle, target, .09);
    pivot.rotation.y = angle + (reduce.matches ? 0 : pointerX * .16 + Math.sin(t * .45) * .12);
    pivot.rotation.z = .19 + progress * .25;
    pivot.rotation.x = -.13 + (reduce.matches ? 0 : pointerY * .10);
    pivot.position.y = Math.sin(t * 1.15) * .12;
    model.floating.position.y = .53 + Math.sin(t * 1.35 + .8) * .22;
    model.floating.rotation.z = .25 + t * .31;
    camera.position.set(progress * .52, .65 - progress * .55, cameraDistance - progress * 1.16);
    camera.lookAt(0, 0, 0);
    rim.intensity = 45 + progress * 22 + Math.sin(t * .9) * 5;
    particles.material.uniforms.time.value = t;
    renderer.render(scene, camera);
    if (!reduce.matches) invalidate();
  }
  function invalidate() {
    if (!frame && visible && !lost && !document.hidden) frame = requestAnimationFrame(draw);
  }
  function resize() {
    const width = host.clientWidth;
    const height = host.clientHeight;
    if (!width || !height) return;
    narrow = width < 530;
    renderer.setPixelRatio(Math.min(devicePixelRatio, narrow ? 1.15 : 1.55));
    renderer.setSize(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    particles.material.uniforms.scale.value = renderer.getPixelRatio();
    invalidate();
  }
  function move(event) {
    const rect = host.getBoundingClientRect();
    if (drag?.id === event.pointerId) {
      target += (event.clientX - drag.x) * .012;
      drag.x = event.clientX;
    }
    pointerX = (event.clientX - rect.left) / rect.width * 2 - 1;
    pointerY = (event.clientY - rect.top) / rect.height * 2 - 1;
    invalidate();
  }
  function down(event) {
    if (event.button !== 0) return;
    drag = { id: event.pointerId, x: event.clientX };
    canvas.setPointerCapture(event.pointerId);
  }
  function end(event) { if (event.pointerId === drag?.id) drag = undefined; }
  function leave() { pointerX = pointerY = 0; invalidate(); }
  function contextLost(event) { event.preventDefault(); lost = true; onFailure(); }
  const listeners = [['pointermove', move], ['pointerdown', down], ['pointerup', end], ['pointercancel', end], ['pointerleave', leave], ['webglcontextlost', contextLost]];
  listeners.forEach(([type, handler]) => canvas.addEventListener(type, handler));
  reduce.addEventListener('change', invalidate);
  document.addEventListener('visibilitychange', invalidate);
  const sizeObserver = new ResizeObserver(resize);
  sizeObserver.observe(host);
  const visibilityObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    invalidate();
  });
  visibilityObserver.observe(host);
  resize();
  return {
    turn(delta) { target += delta; invalidate(); },
    setModel(value) {
      model.barbell.visible = value === 'barbell';
      model.single.visible = value === 'plate';
      model.floating.visible = model.barbell.visible;
      target = value === 'plate' ? -.28 : -.65;
      invalidate();
    },
    dispose() {
      lost = true;
      cancelAnimationFrame(frame);
      sizeObserver.disconnect();
      visibilityObserver.disconnect();
      reduce.removeEventListener('change', invalidate);
      document.removeEventListener('visibilitychange', invalidate);
      listeners.forEach(([type, handler]) => canvas.removeEventListener(type, handler));
      const geometries = new Set();
      const materials = new Set();
      scene.traverse(object => {
        if (object.geometry) geometries.add(object.geometry);
        if (object.material) materials.add(object.material);
      });
      geometries.forEach(item => item.dispose());
      materials.forEach(item => item.dispose());
      model.textures.forEach(item => item.dispose());
      key.shadow.dispose();
      reflections.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
