import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { CITY_BEACONS } from '../../data/beacons.js';

/* Rough lon/lat → scene mapping so the beacons sit where the cities are. */
const LON0 = 75.6;
const LAT0 = 22;
const toScene = (lon, lat) => [(lon - LON0) * 0.92, -(lat - LAT0) * 0.31];


/* Terrain: Western Ghats along the west coast, Aravallis, Himalaya in the north. */
function heightAt(x, z) {
  const ghats = Math.exp(-((x + 2.2) ** 2) * 1.6) * Math.exp(-((z - 1.4) ** 2) * 0.08) * 0.55;
  const aravalli = Math.exp(-((x + 0.1) ** 2 + (z + 1.3) ** 2) * 0.9) * 0.3;
  const himalaya = (1 / (1 + Math.exp((z + 3.1) * 3.2))) * (0.9 + Math.sin(x * 2.1) * 0.25);
  const ripple = Math.sin(x * 1.7 + z * 0.9) * 0.05 + Math.cos(z * 2.3 - x) * 0.04;
  return ghats + aravalli + himalaya + ripple;
}

/**
 * Interactive Three.js topographic India terrain with glowing route arcs
 * from Mumbai to each beacon city.
 *  - `u` along the corridor curve is clamped to [0, 0.9999]
 *  - the RAF loop pauses whenever the canvas is off-screen (IntersectionObserver)
 *  - degrades to a single static frame for reduced motion / no WebGL
 */
export default function IndiaCorridor3D({
  theme = 'light',
  variant = 'hero',
  activeCode = 'SXR',
  onBeaconChange,
  showBeacons = true,
  className = '',
}) {
  const wrapRef = useRef(null);
  const labelRefs = useRef([]);
  const themeRef = useRef(theme);
  const activeRef = useRef(activeCode);
  const renderOnceRef = useRef(() => {});
  themeRef.current = theme;
  activeRef.current = activeCode;

  useEffect(() => {
    renderOnceRef.current();
  }, [theme, activeCode]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return undefined;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    } catch {
      return undefined;
    }
    if (!renderer.getContext()) return undefined;

    const W0 = el.clientWidth || 600;
    const H0 = el.clientHeight || 400;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(W0, H0, false);
    Object.assign(renderer.domElement.style, { width: '100%', height: '100%', display: 'block', position: 'absolute', inset: '0' });
    el.prepend(renderer.domElement);

    const isHero = variant === 'hero';
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(isHero ? 38 : 42, W0 / H0, 0.1, 100);
    if (isHero) camera.position.set(0.2, 6.4, 6.9);
    else camera.position.set(1.6, 4.6, 7.6);
    camera.lookAt(isHero ? -0.6 : 0.4, 0, isHero ? 0.2 : -0.4);

    const world = new THREE.Group();
    scene.add(world);
    const disposables = [];
    const track = (...items) => { disposables.push(...items); return items[0]; };

    // ---- terrain: faint wire mesh + dot field
    const plane = track(new THREE.PlaneGeometry(11, 11, 64, 64));
    plane.rotateX(-Math.PI / 2);
    const p = plane.attributes.position;
    for (let i = 0; i < p.count; i += 1) p.setY(i, heightAt(p.getX(i), p.getZ(i)) - 0.4);
    plane.computeVertexNormals();

    const wireMat = track(new THREE.MeshBasicMaterial({ color: 0xf5f1ea, wireframe: true, transparent: true, opacity: 0.055, depthWrite: false }));
    world.add(new THREE.Mesh(plane, wireMat));
    const dotMat = track(new THREE.PointsMaterial({ color: 0xf5f1ea, size: 0.03, transparent: true, opacity: 0.42, depthWrite: false }));
    world.add(new THREE.Points(plane, dotMat));

    // ---- beacons
    const beacons = CITY_BEACONS.map((c) => {
      const [x, z] = toScene(c.lon, c.lat);
      return { ...c, pos: new THREE.Vector3(x, heightAt(x, z) - 0.4 + 0.06, z) };
    });
    const origin = beacons[0].pos;

    const nodeGeo = track(new THREE.SphereGeometry(0.07, 16, 16));
    const nodeMat = track(new THREE.MeshBasicMaterial({ color: 0xffd2b8 }));
    beacons.forEach((b) => {
      const m = new THREE.Mesh(nodeGeo, nodeMat);
      m.position.copy(b.pos);
      world.add(m);
    });

    // ---- arcs from Mumbai to every city
    const arcs = beacons.slice(1).map((b) => {
      const mid = origin.clone().lerp(b.pos, 0.5);
      mid.y += 0.55 + origin.distanceTo(b.pos) * 0.22;
      const curve = new THREE.QuadraticBezierCurve3(origin.clone(), mid, b.pos.clone());
      const geo = track(new THREE.TubeGeometry(curve, 64, 0.016, 6, false));
      const mat = track(new THREE.MeshBasicMaterial({ color: 0xf06a3b, transparent: true, opacity: 0.35, depthWrite: false }));
      world.add(new THREE.Mesh(geo, mat));
      return { code: b.code, curve, mat };
    });

    // ---- the overland corridor BOM → PNQ → JAI → DEL → SXR (ground-hugging)
    const pune = toScene(73.86, 18.52);
    const corridorPts = [
      origin,
      new THREE.Vector3(pune[0], heightAt(pune[0], pune[1]) - 0.3, pune[1]),
      beacons[3].pos, beacons[4].pos, beacons[5].pos,
    ].map((v) => v.clone().setY(v.y + 0.04));
    const corridor = new THREE.CatmullRomCurve3(corridorPts, false, 'centripetal');
    const corridorGeo = track(new THREE.TubeGeometry(corridor, 140, 0.026, 8, false));
    const corridorMat = track(new THREE.MeshBasicMaterial({ color: 0xf06a3b, transparent: true, opacity: 0.9 }));
    world.add(new THREE.Mesh(corridorGeo, corridorMat));

    const pulseGeo = track(new THREE.SphereGeometry(0.085, 16, 16));
    const pulseMat = track(new THREE.MeshBasicMaterial({ color: 0xffe2a8 }));
    const pulse = new THREE.Mesh(pulseGeo, pulseMat);
    world.add(pulse);

    // expanding sonar ring at Mumbai HQ
    const ringGeo = track(new THREE.RingGeometry(0.16, 0.19, 48));
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = track(new THREE.MeshBasicMaterial({ color: 0xf06a3b, transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false }));
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.copy(origin);
    world.add(ring);

    // ---- theme + active state
    const applyState = () => {
      const dark = themeRef.current === 'dark';
      const accent = dark ? 0xf06a3b : 0xe86536;
      corridorMat.color.setHex(accent);
      ringMat.color.setHex(accent);
      arcs.forEach((a) => {
        const on = a.code === activeRef.current;
        a.mat.color.setHex(on ? 0xffb089 : accent);
        a.mat.opacity = on ? 0.95 : 0.28;
      });
    };

    // ---- HTML beacon label projection
    const v = new THREE.Vector3();
    const placeLabels = () => {
      if (!showBeacons) return;
      const w = el.clientWidth;
      const h = el.clientHeight;
      world.updateMatrixWorld();
      beacons.forEach((b, i) => {
        const node = labelRefs.current[i];
        if (!node) return;
        v.copy(b.pos).applyMatrix4(world.matrixWorld).project(camera);
        const x = ((v.x + 1) / 2) * w;
        const y = ((1 - v.y) / 2) * h;
        node.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
        node.style.opacity = v.z < 1 ? '1' : '0';
      });
    };

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointerMove = (e) => {
      const r = el.getBoundingClientRect();
      if (!r.width) return;
      pointer.tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
      pointer.ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let rafId = 0;
    let isVisible = true;
    const start = performance.now();

    const draw = (now) => {
      const t = Math.max(0, (now - start) * 0.001);
      applyState();
      if (!reduceMotion) {
        pointer.x += (pointer.tx - pointer.x) * 0.035;
        pointer.y += (pointer.ty - pointer.y) * 0.035;
        world.rotation.y = Math.sin(t * 0.12) * 0.05 + pointer.x * 0.08;
        world.rotation.x = pointer.y * 0.035;

        const u = Math.min(0.9999, Math.max(0, (t * 0.12) % 1));
        corridor.getPointAt(u, pulse.position);
        pulse.scale.setScalar(0.85 + Math.sin(t * 3.4) * 0.18);

        const k = (t * 0.45) % 1;
        ring.scale.setScalar(1 + k * 5);
        ringMat.opacity = 0.6 * (1 - k);
      } else {
        corridor.getPointAt(0.999, pulse.position);
        ringMat.opacity = 0;
      }
      renderer.render(scene, camera);
      placeLabels();
    };

    const loop = (now) => {
      draw(now);
      rafId = isVisible ? requestAnimationFrame(loop) : 0;
    };
    renderOnceRef.current = () => {
      if (!rafId) draw(performance.now());
    };

    const onResize = () => {
      const w = el.clientWidth || 600;
      const h = el.clientHeight || 400;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      if (!rafId) draw(performance.now());
    };
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
    ro?.observe(el);

    const io = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(([entry]) => {
          isVisible = Boolean(entry?.isIntersecting);
          if (isVisible && !reduceMotion && !rafId) rafId = requestAnimationFrame(loop);
          else if (!isVisible && rafId) {
            cancelAnimationFrame(rafId);
            rafId = 0;
          }
        }, { threshold: 0 })
      : null;
    io?.observe(el);

    if (reduceMotion) draw(start);
    else rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      rafId = 0;
      renderOnceRef.current = () => {};
      io?.disconnect();
      ro?.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      disposables.forEach((d) => d.dispose?.());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [variant, showBeacons]);

  return (
    <div ref={wrapRef} className={`overflow-hidden ${className || 'relative'}`}>
      {showBeacons && (
        <ul aria-label="Majestic Tour beacon cities" className="absolute inset-0 z-10">
          {CITY_BEACONS.map((c, i) => {
            const on = c.code === activeCode;
            return (
              <li
                key={c.code}
                ref={(n) => { labelRefs.current[i] = n; }}
                className="absolute top-0 left-0 opacity-0 transition-opacity duration-300 will-change-transform"
              >
                <button
                  type="button"
                  aria-pressed={on}
                  aria-label={`${c.name} (${c.code})`}
                  onPointerEnter={() => onBeaconChange?.(c.code)}
                  onFocus={() => onBeaconChange?.(c.code)}
                  onClick={() => onBeaconChange?.(c.code)}
                  className="group relative -translate-x-1/2 -translate-y-1/2 cursor-pointer p-3"
                >
                  <span className="relative grid size-3.5 place-items-center" aria-hidden="true">
                    {on && <span className="beacon-ping absolute inset-0 rounded-full bg-[#F06A3B]" />}
                    <span className={`size-2 rounded-full ring-2 transition-colors duration-200 ${on ? 'bg-[#FFB089] ring-[#F06A3B]' : 'bg-[#F5F1EA] ring-[#F5F1EA]/30 group-hover:ring-[#F06A3B]'}`} />
                  </span>
                  <span
                    aria-hidden="true"
                    className={`absolute top-1/2 left-full -ml-1 -translate-y-1/2 rounded-md px-1.5 py-0.5 font-mono text-[0.68rem] font-semibold tracking-[0.06em] whitespace-nowrap transition-colors duration-200 ${on ? 'bg-[#F06A3B] text-[#0A1110]' : 'bg-[#0A1110]/70 text-[#F5F1EA]'}`}
                  >
                    {c.code}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
