let playerObj, swordPivot, enemies = [], chests = [];

function createPlayer3D() {
    playerObj = new THREE.Group();
    const body = new THREE.Mesh(
        new THREE.BoxGeometry(1, 1.6, 0.7),
        new THREE.MeshStandardMaterial({ color: 0x2980b9 })
    );
    body.position.y = 0.8; body.castShadow = true;

    const head = new THREE.Mesh(
        new THREE.BoxGeometry(0.7, 0.7, 0.7),
        new THREE.MeshStandardMaterial({ color: 0xf1c40f })
    );
    head.position.y = 2.0; head.castShadow = true;

    // Miecz 3D
    swordPivot = new THREE.Group();
    swordPivot.position.set(0.6, 1.1, 0);
    const blade = new THREE.Mesh(
        new THREE.BoxGeometry(0.15, 0.15, 1.8),
        new THREE.MeshStandardMaterial({ color: 0xecf0f1, metalness: 0.7 })
    );
    blade.position.z = 0.9;
    swordPivot.add(blade);

    playerObj.add(body, head, swordPivot);
    playerObj.position.set(0, 0, 5);
    scene.add(playerObj);
}

function spawnEntities3D() {
    enemies.forEach(e => scene.remove(e.mesh));
    chests.forEach(c => scene.remove(c.mesh));
    enemies = []; chests = [];

    // Skrzynie 3D
    const chestMat = new THREE.MeshStandardMaterial({ color: 0xd35400 });
    for (let i = 0; i < 12; i++) {
        let cx = (Math.random() - 0.5) * 120;
        let cz = (Math.random() - 0.5) * 120;
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.9, 0.9), chestMat);
        mesh.position.set(cx, 0.45, cz); mesh.castShadow = true;
        scene.add(mesh);
        chests.push({ mesh, opened: false });
    }

    // Potwory 3D
    for (let i = 0; i < 20; i++) {
        let ex, ez;
        do {
            ex = (Math.random() - 0.5) * 130;
            ez = (Math.random() - 0.5) * 130;
        } while (Math.hypot(ex, ez) < 18);

        const isSlime = Math.random() > 0.5;
        const geo = isSlime ? new THREE.SphereGeometry(0.9, 12, 12) : new THREE.BoxGeometry(1.1, 2, 1.1);
        const mat = new THREE.MeshStandardMaterial({ color: isSlime ? 0x2ecc71 : 0xbdc3c7 });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(ex, isSlime ? 0.7 : 1, ez); mesh.castShadow = true;
        scene.add(mesh);

        enemies.push({
            mesh, isBoss: false,
            hp: isSlime ? 35 : 50, atk: isSlime ? 8 : 14,
            speed: isSlime ? 0.06 : 0.08, xp: isSlime ? 20 : 30
        });
    }

    // Finałowy Boss 3D na północy (z = -65)
    const bossMesh = new THREE.Mesh(
        new THREE.BoxGeometry(2.8, 4.2, 2.8),
        new THREE.MeshStandardMaterial({ color: 0x8e44ad })
    );
    bossMesh.position.set(0, 2.1, -65); bossMesh.castShadow = true;
    scene.add(bossMesh);
    enemies.push({ mesh: bossMesh, isBoss: true, hp: 350, atk: 25, speed: 0.09, xp: 500 });
}
