import * as THREE from 'three';

/**
 * Interactive 3D Lab Network Topology Visualizer
 * Animates live simulated packets across lab nodes whenever commands execute in the terminal.
 */
export function mountLabTopologyScene(canvas, topology) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch {
    return null;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50);
  camera.position.set(0, 1.5, 6.2);
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.AmbientLight(0xffffff, 0.65));
  const light = new THREE.PointLight(0x10d98e, 12, 20);
  light.position.set(3, 4, 4);
  scene.add(light);

  const root = new THREE.Group();
  scene.add(root);

  // Subtle floor ring
  const floorRing = new THREE.Mesh(
    new THREE.RingGeometry(3.0, 3.04, 64),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.14, side: THREE.DoubleSide })
  );
  floorRing.rotation.x = Math.PI / 2;
  floorRing.position.y = -1.1;
  root.add(floorRing);

  const nodeMap = new Map();
  const meshes = [];
  (topology?.nodes || []).forEach((n) => {
    const pos = new THREE.Vector3(n.pos[0], n.pos[1], n.pos[2]);
    nodeMap.set(n.id, { ...n, vec: pos });

    const geo =
      n.role === 'gw'
        ? new THREE.CylinderGeometry(0.32, 0.32, 0.24, 6)
        : n.role === 'target'
          ? new THREE.OctahedronGeometry(0.34, 0)
          : new THREE.BoxGeometry(0.46, 0.46, 0.46);
    const mat = new THREE.MeshStandardMaterial({
      color: n.color,
      emissive: n.color,
      emissiveIntensity: 0.35,
      metalness: 0.55,
      roughness: 0.3,
    });
    const m = new THREE.Mesh(geo, mat);
    m.position.copy(pos);
    root.add(m);
    meshes.push(m);
  });

  const edgeVecs = [];
  (topology?.edges || []).forEach(([aId, bId]) => {
    const a = nodeMap.get(aId);
    const b = nodeMap.get(bId);
    if (!a || !b) return;
    edgeVecs.push({ from: a.vec, to: b.vec, color: b.color });
    root.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([a.vec, b.vec]),
        new THREE.LineBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.55 })
      )
    );
  });

  const activePulses = [];
  const pulseGeo = new THREE.SphereGeometry(0.09, 10, 10);

  function spawnPulse(color = 0x10d98e, burst = 1) {
    for (let k = 0; k < burst; k++) {
      edgeVecs.forEach((edge, i) => {
        const mesh = new THREE.Mesh(pulseGeo, new THREE.MeshBasicMaterial({ color }));
        root.add(mesh);
        activePulses.push({
          mesh,
          edge,
          t: -i * 0.18 - k * 0.12,
          speed: 0.95,
        });
      });
    }
  }

  function resize() {
    const parent = canvas.parentElement;
    if (!parent) return;
    const w = parent.clientWidth || 400;
    const h = parent.clientHeight || 240;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  window.addEventListener('resize', resize);
  resize();
  spawnPulse(0x38bdf8, 1);

  let rafId = 0;
  let last = performance.now();
  function animate(now) {
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    root.rotation.y = Math.sin(now * 0.00045) * 0.34;
    meshes.forEach((m, idx) => {
      m.rotation.y += dt * (0.4 + idx * 0.08);
    });

    for (let i = activePulses.length - 1; i >= 0; i--) {
      const p = activePulses[i];
      p.t += dt * p.speed;
      if (p.t < 0) {
        p.mesh.visible = false;
      } else if (p.t <= 1) {
        p.mesh.visible = true;
        p.mesh.position.lerpVectors(p.edge.from, p.edge.to, p.t);
      } else {
        root.remove(p.mesh);
        p.mesh.material.dispose();
        activePulses.splice(i, 1);
      }
    }

    renderer.render(scene, camera);
  }
  rafId = requestAnimationFrame(animate);

  return {
    firePacketPulse: spawnPulse,
    dispose() {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
    },
  };
}
