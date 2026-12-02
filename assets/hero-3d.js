import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const canvas = document.querySelector('#vanteraScene');
const host = canvas?.parentElement;
if (canvas && host && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  try {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    camera.position.set(0, 0, 8.6);
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;

    scene.add(new THREE.AmbientLight(0x9a7acb, 1.2));
    const key = new THREE.PointLight(0xd8c1ff, 95, 18); key.position.set(3, 3, 5); scene.add(key);
    const violet = new THREE.PointLight(0x812bff, 130, 16); violet.position.set(-3, -2, 2); scene.add(violet);
    const group = new THREE.Group(); scene.add(group);

    const knotGeometry = new THREE.TorusKnotGeometry(1.08, 0.31, 220, 28, 2, 5);
    const knotMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x8e4dff, metalness: 0.72, roughness: 0.19,
      clearcoat: 1, clearcoatRoughness: 0.12, emissive: 0x210044, emissiveIntensity: 0.7
    });
    const knot = new THREE.Mesh(knotGeometry, knotMaterial); group.add(knot);

    const shell = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.82, 2),
      new THREE.MeshBasicMaterial({ color: 0xb89aff, wireframe: true, transparent: true, opacity: 0.13 })
    );
    group.add(shell);

    const ringMaterial = new THREE.MeshStandardMaterial({ color: 0xd8c5ff, metalness: 0.8, roughness: 0.22, emissive: 0x5420a0, emissiveIntensity: 0.6 });
    const ringA = new THREE.Mesh(new THREE.TorusGeometry(2.25, 0.012, 8, 180), ringMaterial);
    ringA.rotation.set(1.05, 0.3, 0.35); group.add(ringA);
    const ringB = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.008, 8, 180), new THREE.MeshBasicMaterial({ color: 0x8c45ff, transparent: true, opacity: 0.55 }));
    ringB.rotation.set(0.3, 1.1, -0.5); group.add(ringB);

    const particleCount = 850;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const radius = 2.4 + Math.random() * 2.7;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i*3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i*3+1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i*3+2] = radius * Math.cos(phi);
    }
    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particles = new THREE.Points(particleGeometry, new THREE.PointsMaterial({ color: 0xc9a9ff, size: 0.018, transparent: true, opacity: 0.8 }));
    scene.add(particles);

    let pointerX = 0, pointerY = 0, targetX = 0, targetY = 0;
    host.addEventListener('pointermove', event => {
      const rect = host.getBoundingClientRect();
      targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 0.7;
      targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 0.55;
    }, { passive: true });
    host.addEventListener('pointerleave', () => { targetX = 0; targetY = 0; }, { passive: true });

    const resize = () => {
      const width = Math.max(host.clientWidth, 1);
      const height = Math.max(host.clientHeight, 1);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    const observer = new ResizeObserver(resize); observer.observe(host); resize();

    const clock = new THREE.Clock();
    let frame = 0;
    const animate = () => {
      frame = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      pointerX += (targetX - pointerX) * 0.035;
      pointerY += (targetY - pointerY) * 0.035;
      group.rotation.y = t * 0.17 + pointerX;
      group.rotation.x = Math.sin(t * 0.23) * 0.12 + pointerY;
      knot.rotation.z = t * 0.11;
      shell.rotation.y = -t * 0.07;
      ringA.rotation.z = t * 0.08;
      ringB.rotation.x = 0.4 + Math.sin(t * 0.17) * 0.08;
      particles.rotation.y = t * 0.018;
      renderer.render(scene, camera);
      if (frame === 1) host.classList.add('is-live');
    };
    animate();
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) cancelAnimationFrame(frame);
      else animate();
    });
  } catch (error) {
    console.warn('VANTERA 3D scene unavailable; showing brand artwork fallback.', error);
  }
}