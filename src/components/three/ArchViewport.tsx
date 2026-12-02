"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { ARCH_EDGES, ARCH_NODES } from "@/data/architecture";
import { ArchNodeSpec } from "@/types/spec";
import { audioEngine } from "@/lib/audio-engine";

interface ArchViewportProps {
  selectedNodeId: string;
  onSelectNode: (nodeId: string) => void;
  traceSequence: string[];
  traceTrigger: number;
  alertNodeId?: string | null;
  expanded: boolean;
}

interface LabelProjection {
  id: string;
  label: string;
  x: number;
  y: number;
  visible: boolean;
}

interface PulseState {
  active: boolean;
  points: THREE.Vector3[];
  progress: number;
}

type NodeMeshRecord = Record<string, THREE.Mesh>;

export default function ArchViewport({
  selectedNodeId,
  onSelectNode,
  traceSequence,
  traceTrigger,
  alertNodeId,
  expanded,
}: ArchViewportProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [projections, setProjections] = useState<LabelProjection[]>([]);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const targetLookRef = useRef({ x: 0, y: 0, z: 0 });
  const nodeMeshesRef = useRef<NodeMeshRecord>({});
  const pulseRef = useRef<PulseState>({
    active: false,
    points: [],
    progress: 0,
  });
  const onSelectRef = useRef(onSelectNode);

  useEffect(() => {
    onSelectRef.current = onSelectNode;
  }, [onSelectNode]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#f5f9fc");

    const width = el.clientWidth || 640;
    const height = el.clientHeight || 420;
    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
    camera.position.set(0, 4.4, 11.4);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    el.innerHTML = "";
    el.appendChild(renderer.domElement);

    const grid = new THREE.GridHelper(22, 22, 0x94b8d7, 0xd6e4f0);
    grid.position.y = -2.8;
    scene.add(grid);

    const ambient = new THREE.AmbientLight(0xffffff, 1.3);
    scene.add(ambient);
    const dirLight = new THREE.DirectionalLight(0x0284c7, 1.4);
    dirLight.position.set(6, 10, 8);
    scene.add(dirLight);

    const topologyGroup = new THREE.Group();
    scene.add(topologyGroup);

    const nodeLookup: Record<string, ArchNodeSpec> = {};
    ARCH_NODES.forEach((n) => {
      nodeLookup[n.id] = n;
    });

    const meshes: NodeMeshRecord = {};

    const buildGeometry = (type: ArchNodeSpec["geometry"]) => {
      switch (type) {
        case "cylinder":
          return new THREE.CylinderGeometry(0.62, 0.62, 1.15, 20);
        case "octahedron":
          return new THREE.OctahedronGeometry(0.76, 0);
        case "torus":
          return new THREE.TorusGeometry(0.58, 0.22, 14, 28);
        case "icosahedron":
          return new THREE.IcosahedronGeometry(0.74, 0);
        case "prism":
          return new THREE.BoxGeometry(0.78, 1.28, 0.42);
        default:
          return new THREE.BoxGeometry(1.05, 0.85, 0.85);
      }
    };

    ARCH_NODES.forEach((node) => {
      const geo = buildGeometry(node.geometry);
      const mat = new THREE.MeshStandardMaterial({
        color: 0xe0f2fe,
        emissive: 0x0284c7,
        emissiveIntensity: 0.14,
        roughness: 0.35,
        metalness: 0.1,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(...node.position);
      mesh.userData = { nodeId: node.id };

      const wireGeo = new THREE.EdgesGeometry(geo);
      const wireMat = new THREE.LineBasicMaterial({ color: 0x0284c7 });
      const wire = new THREE.LineSegments(wireGeo, wireMat);
      mesh.add(wire);

      topologyGroup.add(mesh);
      meshes[node.id] = mesh;
    });
    nodeMeshesRef.current = meshes;

    const ambientPackets: {
      mesh: THREE.Mesh;
      start: THREE.Vector3;
      end: THREE.Vector3;
      t: number;
      speed: number;
    }[] = [];

    ARCH_EDGES.forEach((edge, idx) => {
      const a = nodeLookup[edge.from];
      const b = nodeLookup[edge.to];
      if (!a || !b) return;
      const start = new THREE.Vector3(...a.position);
      const end = new THREE.Vector3(...b.position);
      const lineGeo = new THREE.BufferGeometry().setFromPoints([start, end]);
      const lineMat = new THREE.LineBasicMaterial({ color: 0x94b8d7 });
      const line = new THREE.Line(lineGeo, lineMat);
      topologyGroup.add(line);

      const pktGeo = new THREE.SphereGeometry(0.08, 10, 10);
      const pktMat = new THREE.MeshBasicMaterial({ color: 0x0284c7 });
      const pkt = new THREE.Mesh(pktGeo, pktMat);
      topologyGroup.add(pkt);
      ambientPackets.push({
        mesh: pkt,
        start,
        end,
        t: (idx * 0.17) % 1,
        speed: 0.004 + (idx % 3) * 0.0015,
      });
    });

    const traceSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0x059669 })
    );
    traceSphere.visible = false;
    topologyGroup.add(traceSphere);

    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let downX = 0;
    let downY = 0;
    let rotY = 0;
    let rotX = 0;

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      prevX = e.clientX;
      prevY = e.clientY;
      rotY += dx * 0.0065;
      rotX = Math.max(-0.48, Math.min(0.48, rotX + dy * 0.0045));
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (moved < 6) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(Object.values(meshes), false);
        if (hits.length > 0) {
          const hitId = hits[0].object.userData?.nodeId as string | undefined;
          if (hitId) {
            onSelectRef.current(hitId);
          }
        }
      }
    };

    const domEl = renderer.domElement;
    domEl.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    const handleResize = () => {
      const w = el.clientWidth || 640;
      const h = el.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(el);

    let rafId = 0;
    let frameCounter = 0;
    const tempVec = new THREE.Vector3();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (document.hidden) return;

      const amp = audioEngine.getAmplitude();
      topologyGroup.rotation.y += (rotY - topologyGroup.rotation.y) * 0.08;
      topologyGroup.rotation.x += (rotX - topologyGroup.rotation.x) * 0.08;

      Object.values(meshes).forEach((mesh) => {
        mesh.rotation.y += 0.006 + amp * 0.03;
      });

      ambientPackets.forEach((p) => {
        p.t = (p.t + p.speed) % 1;
        p.mesh.position.lerpVectors(p.start, p.end, p.t);
      });

      const pulse = pulseRef.current;
      if (pulse.active && pulse.points.length >= 2) {
        traceSphere.visible = true;
        pulse.progress += 0.018;
        const totalSegments = pulse.points.length - 1;
        const scaled = pulse.progress * totalSegments;
        const segIdx = Math.min(totalSegments - 1, Math.floor(scaled));
        const localT = scaled - segIdx;
        if (pulse.progress >= 1) {
          pulse.active = false;
          traceSphere.visible = false;
        } else {
          traceSphere.position.lerpVectors(pulse.points[segIdx], pulse.points[segIdx + 1], localT);
        }
      }

      const look = targetLookRef.current;
      camera.lookAt(look.x, look.y, look.z);
      renderer.render(scene, camera);

      frameCounter += 1;
      if (frameCounter % 2 === 0) {
        const w = el.clientWidth;
        const h = el.clientHeight;
        const nextLabels: LabelProjection[] = [];
        ARCH_NODES.forEach((node) => {
          const mesh = meshes[node.id];
          if (!mesh) return;
          mesh.getWorldPosition(tempVec);
          tempVec.y += 0.98;
          tempVec.project(camera);
          const x = (tempVec.x * 0.5 + 0.5) * w;
          const y = (-tempVec.y * 0.5 + 0.5) * h;
          const visible = tempVec.z < 1 && x > 24 && x < w - 24 && y > 18 && y < h - 18;
          nextLabels.push({
            id: node.id,
            label: node.shortLabel,
            x,
            y,
            visible,
          });
        });
        setProjections(nextLabels);
      }
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      domEl.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    const cam = cameraRef.current;
    const node = ARCH_NODES.find((n) => n.id === selectedNodeId);
    if (!cam || !node) return;

    const [nx, ny, nz] = node.position;
    gsap.to(cam.position, {
      x: nx * 0.55,
      y: ny * 0.45 + 3.2,
      z: nz * 0.45 + 9.2,
      duration: 0.75,
      ease: "power3.out",
    });
    gsap.to(targetLookRef.current, {
      x: nx * 0.45,
      y: ny * 0.45,
      z: nz * 0.45,
      duration: 0.75,
      ease: "power3.out",
    });

    Object.entries(nodeMeshesRef.current).forEach(([id, mesh]) => {
      const mat = mesh.material as THREE.MeshStandardMaterial;
      const isSelected = id === selectedNodeId;
      const isAlert = id === alertNodeId;
      mat.color.setHex(isAlert ? 0xfee2e2 : isSelected ? 0x0284c7 : 0xe0f2fe);
      mat.emissive.setHex(isAlert ? 0xdc2626 : 0x0284c7);
      mat.emissiveIntensity = isAlert ? 0.5 : isSelected ? 0.35 : 0.14;
      gsap.to(mesh.scale, {
        x: isSelected ? 1.22 : 1,
        y: isSelected ? 1.22 : 1,
        z: isSelected ? 1.22 : 1,
        duration: 0.35,
        ease: "power2.out",
      });
    });
  }, [selectedNodeId, alertNodeId]);

  useEffect(() => {
    if (!traceTrigger || traceSequence.length < 2) return;
    const pts: THREE.Vector3[] = [];
    traceSequence.forEach((id) => {
      const node = ARCH_NODES.find((n) => n.id === id);
      if (node) pts.push(new THREE.Vector3(...node.position));
    });
    if (pts.length >= 2) {
      pulseRef.current = { active: true, points: pts, progress: 0 };
    }
  }, [traceSequence, traceTrigger]);

  return (
    <div
      className={`relative w-full overflow-hidden border border-line bg-cad-grid transition-all ${
        expanded ? "h-[68vh] min-h-115" : "h-90 sm:h-107.5"
      }`}
    >
      <div ref={containerRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

      <div className="pointer-events-none absolute inset-0">
        {projections.map((item) => {
          if (!item.visible) return null;
          const active = item.id === selectedNodeId;
          const isAlert = item.id === alertNodeId;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectNode(item.id)}
              style={{ transform: `translate(-50%, -50%) translate(${item.x}px, ${item.y}px)` }}
              className={`pointer-events-auto absolute left-0 top-0 whitespace-nowrap border px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider transition-colors ${
                isAlert
                  ? "border-err bg-err text-white"
                  : active
                    ? "border-sky-brand bg-sky-brand text-white"
                    : "border-line-strong bg-surface/95 text-ink hover:border-sky-brand hover:text-sky-brand"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="pointer-events-none absolute bottom-2.5 left-3 flex flex-wrap items-center gap-3 border border-line bg-surface/90 px-2 py-1 font-mono text-[10px] text-ink-muted">
        <span>DRAG TO ORBIT</span>
        <span>•</span>
        <span>CLICK NODE TO INSPECT</span>
      </div>
    </div>
  );
}