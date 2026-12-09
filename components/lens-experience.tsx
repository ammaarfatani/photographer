'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export function LensExperience() {
  const mount = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = mount.current;
    if (!host) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
    } catch {
      host.dataset.fallback = 'true';
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.z = 8;
    const group = new THREE.Group();
    scene.add(group);

    const ringMaterial = new THREE.MeshPhysicalMaterial({ color: 0xd6c6a5, metalness: 0.78, roughness: 0.22, clearcoat: 0.75 });
    const darkMetal = new THREE.MeshPhysicalMaterial({ color: 0x343632, metalness: 0.83, roughness: 0.28, clearcoat: 0.9 });
    const glass = new THREE.MeshPhysicalMaterial({ color: 0x718284, metalness: 0.5, roughness: 0.12, transmission: 0.32, transparent: true, opacity: 0.82, clearcoat: 1 });
    const addRing = (radius: number, tube: number, z: number, material: THREE.Material, segments = 12) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 16, 112), material);
      ring.position.z = z;
      group.add(ring);
      if (segments > 0) {
        const collar = new THREE.Mesh(new THREE.TorusGeometry(radius + tube * 1.9, tube * 0.22, 8, 112), ringMaterial);
        collar.position.z = z - 0.07;
        group.add(collar);
      }
    };
    addRing(1.48, 0.09, 0.2, darkMetal);
    addRing(1.31, 0.045, 0.03, ringMaterial);
    addRing(1.11, 0.13, -0.12, darkMetal);
    addRing(0.9, 0.045, -0.3, ringMaterial);
    const glassDisc = new THREE.Mesh(new THREE.CircleGeometry(0.82, 96), glass);
    glassDisc.position.z = -0.4;
    group.add(glassDisc);
    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.025, 12, 96), ringMaterial);
    innerRing.position.z = -0.31;
    group.add(innerRing);
    const iris = new THREE.Mesh(new THREE.CircleGeometry(0.32, 64), new THREE.MeshPhysicalMaterial({ color: 0x282a29, metalness: 0.38, roughness: 0.12, clearcoat: 1 }));
    iris.position.z = -0.27;
    group.add(iris);

    scene.add(new THREE.HemisphereLight(0xf6ead6, 0x25292b, 2));
    const key = new THREE.DirectionalLight(0xffe6b9, 4);
    key.position.set(-3, 4, 5);
    scene.add(key);
    const rim = new THREE.PointLight(0xa0bac2, 22, 12);
    rim.position.set(3, -1, 3);
    scene.add(rim);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.setAttribute('aria-hidden', 'true');
    host.appendChild(renderer.domElement);
    host.dataset.fallback = 'false';
    let frame = 0;
    let visible = true;
    const pointer = new THREE.Vector2();
    const target = new THREE.Vector2();
    const resize = () => {
      const width = host.clientWidth;
      const height = host.clientHeight;
      if (!width || !height) return;
      camera.aspect = width / height;
      camera.position.z = width < 540 ? 8.8 : 7.2;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(frame);
      if (visible) frame = requestAnimationFrame(render);
    });
    visibility.observe(host);
    const move = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      target.x = ((event.clientX - rect.left) / rect.width - 0.5) * 0.7;
      target.y = ((event.clientY - rect.top) / rect.height - 0.5) * -0.55;
    };
    const leave = () => target.set(0, 0);
    host.addEventListener('pointermove', move);
    host.addEventListener('pointerleave', leave, { passive: true });
    const render = (time: number) => {
      if (!visible) return;
      pointer.lerp(target, 0.035);
      group.rotation.y += (pointer.x + Math.sin(time * 0.00032) * 0.055 - group.rotation.y) * 0.03;
      group.rotation.x += (pointer.y + Math.cos(time * 0.00025) * 0.035 - group.rotation.x) * 0.03;
      renderer.render(scene, camera);
      frame = requestAnimationFrame(render);
    };
    resize();
    frame = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      visibility.disconnect();
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerleave', leave);
      renderer.dispose();
      scene.traverse(object => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach(material => material.dispose());
        }
      });
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={mount} className="lens-scene" aria-hidden="true"><div className="lens-fallback"><i/><i/><i/></div></div>;
}
