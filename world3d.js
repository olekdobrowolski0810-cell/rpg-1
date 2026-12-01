let scene, camera, renderer, fireLight;
const WORLD_SIZE = 160;

function initScene3D() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0c141d);
    scene.fog = new THREE.FogExp2(0x0c141d, 0.018);

    camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 1000);
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    document.body.appendChild(renderer.domElement);

    // Światło otoczenia i księżyca
    const ambient = new THREE.AmbientLight(0x405070, 0.6);
    scene.add(ambient);

    const dirLight = new THREE.DirectionalLight(0xaaccff, 0.7);
    dirLight.position.set(30, 60, 30);
    dirLight.castShadow = true;
    scene.add(dirLight);

    // Podłoże 3D
    const groundGeo = new THREE.PlaneGeometry(WORLD_SIZE, WORLD_SIZE);
    const groundMat = new THREE.MeshStandardMaterial({ color: 0x1d3320 });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Ścieżka na północ do Bossa
    const pathGeo = new THREE.PlaneGeometry(6, 70);
    const pathMat = new THREE.MeshStandardMaterial({ color: 0x3b3228 });
    const path = new THREE.Mesh(pathGeo, pathMat);
    path.rotation.x = -Math.PI / 2;
    path.position.set(0, 0.05, -35);
    scene.add(path);

    // Ognisko na środku (0, 0)
    const fireGeo = new THREE.ConeGeometry(0.8, 1.5, 6);
    const fireMat = new THREE.MeshBasicMaterial({ color: 0xff6600 });
    const fireMesh = new THREE.Mesh(fireGeo, fireMat);
    fireMesh.position.set(0, 0.75, 0);
    scene.add(fireMesh);

    fireLight = new THREE.PointLight(0xff7700, 2.5, 18);
    fireLight.position.set(0, 2.5, 0);
    scene.add(fireLight);

    // Generowanie drzew 3D
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a3018 });
    const leavesMat = new THREE.MeshStandardMaterial({ color: 0x14451a });
    for (let i = 0; i < 120; i++) {
        let tx = (Math.random() - 0.5) * (WORLD_SIZE - 15);
        let tz = (Math.random() - 0.5) * (WORLD_SIZE - 15);
        if (Math.hypot(tx, tz) < 12 || (Math.abs(tx) < 5 && tz < 0)) continue;

        const tree = new THREE.Group();
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.5, 2.5), trunkMat);
        trunk.position.y = 1.25; trunk.castShadow = true;
        const leaves = new THREE.Mesh(new THREE.ConeGeometry(2.2, 5, 7), leavesMat);
        leaves.position.y = 4.2; leaves.castShadow = true;
        tree.add(trunk, leaves);
        tree.position.set(tx, 0, tz);
        scene.add(tree);
    }

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
}
