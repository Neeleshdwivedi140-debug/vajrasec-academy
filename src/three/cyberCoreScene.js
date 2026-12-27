import * as THREE from 'three';

/**
 * Interactive 3D VajraSec Global Cyber Citadel Scene
 * Supports smooth drag rotation, scroll zoom, raycast hover & click selection,
 * animated packet pulses along inter-domain links, and full disposal.
 */
export function mountCyberCoreScene(canvas, paths, { onSelect, onHover } = {}) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 0.9, 7.6);

  // Lighting — crisp, moody studio rim lighting
  const ambient = new THREE.AmbientLight(0xdbeafe, 0.55);
  scene.add(ambient);

  const keyLight = new THREE.PointLight(0x10d98e, 14, 24);
  keyLight.position.set(5, 5, 5);
  scene.add(keyLight);

  const rimLight = new THREE.PointLight(0x38bdf8, 11, 22);
  rimLight.position.set(-5, -3, -4);
  scene.add(rimLight);

  // Root rotatable group
  const root = new THREE.Group();
  scene.add(root);

  // Inner dark obsidian core + geodesic wireframe
  const coreGeo = new THREE.IcosahedronGeometry(1.18, 1);
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0x0b1620,
    roughness: 0.35,
    metalness: 0.72,
    emissive: 0x07261c,
    emissiveIntensity: 0.65,
    flatShading: true,
  });
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  root.add(coreMesh);

  const wireGeo = new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.26, 1));
  const wireMat = new THREE.LineBasicMaterial({ color: 0x10d98e, transparent: true, opacity: 0.42 });
  const wireMesh = new THREE.LineSegments(wireGeo, wireMat);
  root.add(wireMesh);

  // Precision orbital rings
  const rings = [];
  const ringConfigs = [
    { radius: 2.35, tube: 0.008, color: 0x10d98e, opacity: 0.25, rx: Math.PI / 2.2, rz: 0.2 },
    { radius: 2.75, tube: 0.006, color: 0x38bdf8, opacity: 0.2, rx: Math.PI / 3.4, rz: -0.45 },
    { radius: 3.15, tube: 0.005, color: 0x94a3b8, opacity: 0.14, rx: -Math.PI / 4, rz: 0.6 },
  ];
  ringConfigs.forEach((rc) => {
    const rMesh = new THREE.Mesh(
      new THREE.TorusGeometry(rc.radius, rc.tube, 8, 96),
      new THREE.MeshBasicMaterial({ color: rc.color, transparent: true, opacity: rc.opacity })
    );
    rMesh.rotation.x = rc.rx;
    rMesh.rotation.z = rc.rz;
    root.add(rMesh);
    rings.push(rMesh);
  });

  // Subtle ambient starfield particles
  const starCount = 180;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const r = 5.5 + Math.random() * 6;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    starPositions[i * 3 + 2] = r * Math.cos(phi);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  const stars = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({ color: 0x94a3b8, size: 0.032, transparent: true, opacity: 0.45 })
  );
  scene.add(stars);

  // Interactive Learning Path Nodes
  const nodeMeshes = [];
  const nodeHalos = [];
  const links = [];

  paths.forEach((p, idx) => {
    const pos = new THREE.Vector3(p.coords[0], p.coords[1], p.coords[2]);
    const sphere = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.24, 1),
      new THREE.MeshStandardMaterial({
        color: p.colorHex,
        emissive: p.colorHex,
        emissiveIntensity: 0.35,
        roughness: 0.25,
        metalness: 0.5,
      })
    );
    sphere.position.copy(pos);
    sphere.userData = { path: p, index: idx };
    root.add(sphere);
    nodeMeshes.push(sphere);

    const halo = new THREE.Mesh(
      new THREE.RingGeometry(0.32, 0.37, 28),
      new THREE.MeshBasicMaterial({
        color: p.colorHex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: idx === 0 ? 0.9 : 0.35,
      })
    );
    halo.position.copy(pos);
    root.add(halo);
    nodeHalos.push(halo);

    // Connect node to core
    const lineToCore = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), pos]);
    root.add(
      new THREE.Line(
        lineToCore,
        new THREE.LineBasicMaterial({ color: p.colorHex, transparent: true, opacity: 0.28 })
      )
    );
    links.push({ from: new THREE.Vector3(0, 0, 0), to: pos, color: p.colorHex });

    // Connect to next domain in perimeter loop
    const next = paths[(idx + 1) % paths.length];
    const nextPos = new THREE.Vector3(next.coords[0], next.coords[1], next.coords[2]);
    root.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([pos, nextPos]),
        new THREE.LineBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.2 })
      )
    );
    links.push({ from: pos, to: nextPos, color: p.colorHex });
  });

  // Animated traveling data pulses
  const pulseGeo = new THREE.SphereGeometry(0.055, 8, 8);
  const pulses = links.map((lnk, i) => {
    const mesh = new THREE.Mesh(
      pulseGeo,
      new THREE.MeshBasicMaterial({ color: lnk.color })
    );
    root.add(mesh);
    return { mesh, lnk, t: (i * 0.19) % 1, speed: 0.18 + (i % 4) * 0.05 };
  });

  let activeIndex = 0;
  let hoveredIndex = -1;
  let isDragging = false;
  let dragMoved = false;
  let prevX = 0;
  let prevY = 0;
  let targetRotY = -0.35;
  let targetRotX = 0.22;
  let currentRotY = targetRotY;
  let currentRotX = targetRotX;
  let targetZ = 7.6;

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  function setActiveIndex(idx) {
    activeIndex = idx;
    nodeHalos.forEach((h, i) => {
      h.material.opacity = i === activeIndex ? 0.95 : 0.28;
      h.scale.setScalar(i === activeIndex ? 1.24 : 1);
    });
  }

  function resize() {
    const parent = canvas.parentElement;
    if (!parent) return;
    const w = parent.clientWidth || 600;
    const h = parent.clientHeight || 480;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function updatePointer(ev) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
  }

  const onPointerDown = (e) => {
    isDragging = true;
    dragMoved = false;
    prevX = e.clientX;
    prevY = e.clientY;
  };

  const onPointerMove = (e) => {
    updatePointer(e);
    if (isDragging) {
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      if (Math.abs(dx) + Math.abs(dy) > 3) dragMoved = true;
      targetRotY += dx * 0.007;
      targetRotX = Math.max(-0.9, Math.min(0.9, targetRotX + dy * 0.006));
      prevX = e.clientX;
      prevY = e.clientY;
      return;
    }
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(nodeMeshes, false);
    if (hits.length > 0) {
      const idx = hits[0].object.userData.index;
      if (hoveredIndex !== idx) {
        hoveredIndex = idx;
        canvas.style.cursor = 'pointer';
        onHover?.(paths[idx], idx);
      }
    } else if (hoveredIndex !== -1) {
      hoveredIndex = -1;
      canvas.style.cursor = 'grab';
    }
  };

  const onPointerUp = (e) => {
    isDragging = false;
    if (!dragMoved) {
      updatePointer(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(nodeMeshes, false);
      if (hits.length > 0) {
        const idx = hits[0].object.userData.index;
        setActiveIndex(idx);
        onSelect?.(paths[idx], idx);
      }
    }
  };

  const onWheel = (e) => {
    e.preventDefault();
    targetZ = Math.max(5.2, Math.min(10.5, targetZ + e.deltaY * 0.004));
  };

  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('resize', resize);

  resize();
  setActiveIndex(0);

  let rafId = 0;
  let lastTime = performance.now();

  function animate(now) {
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (!isDragging) {
      targetRotY += dt * 0.14;
    }
    currentRotY += (targetRotY - currentRotY) * 0.08;
    currentRotX += (targetRotX - currentRotX) * 0.08;
    root.rotation.y = currentRotY;
    root.rotation.x = currentRotX;
    camera.position.z += (targetZ - camera.position.z) * 0.08;

    coreMesh.rotation.y -= dt * 0.25;
    wireMesh.rotation.y += dt * 0.18;
    rings[0].rotation.z += dt * 0.1;
    rings[1].rotation.z -= dt * 0.08;

    // Make halos face camera and pulse active node
    nodeHalos.forEach((h, i) => {
      h.lookAt(camera.position);
      const scale = i === activeIndex ? 1.2 + Math.sin(now * 0.004) * 0.09 : i === hoveredIndex ? 1.15 : 1;
      h.scale.setScalar(scale);
    });

    nodeMeshes.forEach((m, i) => {
      m.rotation.y += dt * (i === activeIndex ? 1.4 : 0.6);
      m.rotation.x += dt * 0.35;
    });

    // Update packet pulses
    pulses.forEach((p) => {
      p.t = (p.t + dt * p.speed) % 1;
      p.mesh.position.lerpVectors(p.lnk.from, p.lnk.to, p.t);
    });

    stars.rotation.y += dt * 0.015;
    renderer.render(scene, camera);
  }

  rafId = requestAnimationFrame(animate);

  return {
    focusNode(idx) {
      setActiveIndex(idx);
    },
    dispose() {
      cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('wheel', onWheel);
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
