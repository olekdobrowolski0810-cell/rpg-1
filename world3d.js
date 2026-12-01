let scene, camera, renderer, fireLight;
const WORLD_SIZE = 160;

// Generator proceduralnych tekstur (trawa i kamień)
function createGroundTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512; canvas.height = 512;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#1b361e';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 6000; i++) {
        ctx.fillStyle = Math.random() > 0.5 ? '#234727' : '#132615';
        ctx.fillRect(Math.random() * 512, Math.random() * 512, 3, 6);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(25, 25);
    return tex;
}

function initScene3D() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a1324);
    scene.fog = new THREE.FogExp2(0x0a1324, 0.015);

    camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 1000);
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    document.body.appendChild(renderer.domElement);

    // Oświetlenie nieba, ziemi i księżyca
    const hemiLight = new THREE.HemisphereLight(0x6688cc, 0x1b331e, 0.7);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xcce0ff, 0.9);
    dirLight.position.set(35, 65, 35);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    dirLight.shadow.camera.near = 10;
    dirLight.shadow.camera.far = 160;
    const d = 65;
    dirLight.shadow.camera.left = -d; dirLight.shadow.camera.right = d;
    dirLight.shadow.camera.top = d; dirLight.shadow.camera.bottom = -d;
    scene.add(dirLight);

    // Teksturowane podłoże
    const groundMat = new THREE.MeshStandardMaterial({ map: createGroundTexture(), roughness: 0.9 });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(WORLD_SIZE, WORLD_SIZE), groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Brukowana ścieżka na północ
    const pathMat = new THREE.MeshStandardMaterial({ color: 0x4a433d, roughness: 0.85 });
    const path = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 70), pathMat);
    path.rotation.x = -Math.PI / 2;
    path.position.set(0, 0.03, -35);
    path.receiveShadow = true;
    scene.add(path);

    // Ognisko z kamiennym kręgiem i polanami
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x636e72, roughness: 0.8, flatShading: true });
    for (let i = 0; i < 10; i++) {
        const angle = (i / 10) * Math.PI * 2;
        const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.35, 0), stoneMat);
        stone.position.set(Math.cos(angle) * 1.4, 0.2, Math.sin(angle) * 1.4);
        stone.castShadow = true; stone.receiveShadow = true;
        scene.add(stone);
    }

    const fireGeo = new THREE.ConeGeometry(0.7, 1.6, 12);
    const fireMat = new THREE.MeshBasicMaterial({ color: 0xff7700 });
    const fireMesh = new THREE.Mesh(fireGeo, fireMat);
    fireMesh.position.set(0, 0.8, 0);
    scene.add(fireMesh);

    fireLight = new THREE.PointLight(0xff6b00, 3, 22);
    fireLight.position.set(0, 2.5, 0);
    scene.add(fireLight);

    // Rozbudowane drzewa i głazy
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4e342e, roughness: 0.9 });
    const leavesMat1 = new THREE.MeshStandardMaterial({ color: 0x1b5e20, roughness: 0.7 });
    const leavesMat2 = new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.7 });

    for (let i = 0; i < 110; i++) {
        let tx = (Math.random() - 0.5) * (WORLD_SIZE - 15);
        let tz = (Math.random() - 0.5) * (WORLD_SIZE - 15);
        if (Math.hypot(tx, tz) < 11 || (Math.abs(tx) < 5 && tz < 0)) continue;

        const tree = new THREE.Group();
        const scale = 0.8 + Math.random() * 0.6;
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.45, 2.2, 8), trunkMat);
        trunk.position.y = 1.1; trunk.castShadow = true;

        const crown1 = new THREE.Mesh(new THREE.ConeGeometry(2.1, 3.2, 9), leavesMat1);
        crown1.position.y = 3.0; crown1.castShadow = true;
        const crown2 = new THREE.Mesh(new THREE.ConeGeometry(1.5, 2.6, 9), leavesMat2);
        crown2.position.y = 4.6; crown2.castShadow = true;

        tree.add(trunk, crown1, crown2);
        tree.scale.set(scale, scale, scale);
        tree.position.set(tx, 0, tz);
        scene.add(tree);
    }

    // Dekoracyjne głazy w lesie
    for (let i = 0; i < 35; i++) {
        let rx = (Math.random() - 0.5) * (WORLD_SIZE - 20);
        let rz = (Math.random() - 0.5) * (WORLD_SIZE - 20);
        if (Math.hypot(rx, rz) < 10) continue;
        const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.6 + Math.random() * 0.9, 1), stoneMat);
        rock.position.set(rx, 0.3, rz);
        rock.rotation.set(Math.random(), Math.random(), Math.random());
        rock.castShadow = true; rock.receiveShadow = true;
        scene.add(rock);
    }

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
}
