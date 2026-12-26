import { useEffect, useRef } from "react";
import * as THREE from "three";
import { STLLoader } from "three/addons/loaders/STLLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

function CADViewer({ modelUrl }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !modelUrl) return;

    let isMounted = true;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0f172a");

    const width = container.clientWidth || 1;
    const height = container.clientHeight || 1;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 10000);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;

    scene.add(new THREE.AmbientLight(0xffffff, 1.5));

    const light = new THREE.DirectionalLight(0xffffff, 2);
    light.position.set(100, 200, 300);
    scene.add(light);

    const loader = new STLLoader();
    let mesh = null;

    loader.load(
      modelUrl,
      (geometry) => {
        if (!isMounted) {
          geometry.dispose();
          return;
        }

        geometry.center();
        geometry.computeVertexNormals();
        geometry.computeBoundingSphere();

        const material = new THREE.MeshStandardMaterial({
          color: 0x3b82f6,
          metalness: 0.55,
          roughness: 0.35,
        });

        mesh = new THREE.Mesh(geometry, material);
        mesh.rotation.x = Math.PI / 2;
        scene.add(mesh);

        const radius = geometry.boundingSphere?.radius || 50;
        camera.position.set(radius * 2, radius * 1.5, radius * 2);
        controls.target.set(0, 0, 0);
        controls.update();
      },
      undefined,
      (error) => {
        if (isMounted) {
          console.error("STL loading failed:", error);
        }
      }
    );

    let animationId;

    function animate() {
      animationId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    }

    animate();

    const resizeObserver = new ResizeObserver(() => {
      const nextWidth = container.clientWidth;
      const nextHeight = container.clientHeight;
      if (!nextWidth || !nextHeight) return;

      camera.aspect = nextWidth / nextHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(nextWidth, nextHeight);
    });

    resizeObserver.observe(container);

    return () => {
      isMounted = false;
      cancelAnimationFrame(animationId);
      resizeObserver.disconnect();
      controls.dispose();

      if (mesh) {
        scene.remove(mesh);
        mesh.geometry.dispose();
        mesh.material.dispose();
      }

      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [modelUrl]);

  return <div ref={containerRef} className="cad-viewer" />;
}

export default CADViewer;
