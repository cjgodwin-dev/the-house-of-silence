// Renderer, scene and the first-person camera.
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x010102);
scene.fog = new THREE.FogExp2(0x010102, 0.14);
const cam = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 0.05, 50);
cam.rotation.order = "YXZ";
cam.position.set(0, EYE, 0.8);
scene.add(cam);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(settings.high ? Math.min(devicePixelRatio, 2) : 1);
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);
addEventListener("resize", () => {
    cam.aspect = innerWidth / innerHeight;
    cam.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
});

// A very dim fake environment so glossy surfaces are not pitch black.
(function () {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const env = new THREE.Scene();
    env.background = new THREE.Color(0x0b0b12);
    const panel = (color, x, y, z, w, h) => {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
        m.position.set(x, y, z);
        m.lookAt(0, 0, 0);
        env.add(m);
    };
    panel(0x40455a, 0, 6, 0, 8, 8);
    panel(0x252a44, 6, 2, 0, 4, 4);
    panel(0x2c2424, -6, 1, 2, 4, 4);
    panel(0x15151a, 0, -3, 0, 8, 8);
    panel(0x332d2a, 0, 2, 6, 6, 4);
    scene.environment = pmrem.fromScene(env, 0.04).texture;
    pmrem.dispose();
})();
