let playerObj, swordPivot, enemies = [], chests = [];

function createPlayer3D() {
    playerObj = new THREE.Group();

    const armorMat = new THREE.MeshStandardMaterial({ color: 0xb0bec5, metalness: 0.7, roughness: 0.25 });
    const capeMat = new THREE.MeshStandardMaterial({ color: 0xc0392b, roughness: 0.8 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xf1c40f, metalness: 0.8, roughness: 0.2 });

    // Tułów (zbroja)
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.35, 1.3, 12), armorMat);
    torso.position.y = 1.05; torso.castShadow = true;

    // Peleryna
    const cape = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.2, 0.08), capeMat);
    cape.position.set(0, 1.05, -0.35); cape.rotation.x = 0.15; cape.castShadow = true;

    // Głowa i hełm z pióropuszem
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 16), armorMat);
    head.position.y = 2.05; head.castShadow = true;

    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.1, 0.2), new THREE.MeshBasicMaterial({ color: 0x111111 }));
    visor.position.set(0, 2.05, 0.3);

    const plume = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), capeMat);
    plume.scale.set(0.6, 1.5, 1.8);
    plume.position.set(0, 2.45, -0.05);

    // Okrągła tarcza na lewym ramieniu
    const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.1, 16), armorMat);
    shield.rotation.z = Math.PI / 2;
    shield.position.set(-0.55, 1.15, 0.15); shield.castShadow = true;
    const shieldBoss = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), goldMat);
    shieldBoss.position.set(-0.6, 1.15, 0.15);

    // Miecz z rękojeścią i jelcem
    swordPivot = new THREE.Group();
    swordPivot.position.set(0.55, 1.15, 0.1);
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.1, 0.12), goldMat);
    const blade = new THREE.Mesh(new THREE.ConeGeometry(0.12, 1.7, 4), armorMat);
    blade.rotation.x = Math.PI / 2;
    blade.position.z = 0.85; blade.castShadow = true;
    swordPivot.add(guard, blade);

    playerObj.add(torso, cape, head, visor, plume, shield, shieldBoss, swordPivot);
    playerObj.position.set(0, 0, 5);
    scene.add(playerObj);
}

function spawnEntities3D() {
    enemies.forEach(e => scene.remove(e.mesh));
    chests.forEach(c => scene.remove(c.mesh));
    enemies = []; chests = [];

    // Skrzynie ze złotymi okuciami
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x6d4c41, roughness: 0.7 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xf1c40f, metalness: 0.8, roughness: 0.2 });

    for (let i = 0; i < 12; i++) {
        let cx = (Math.random() - 0.5) * 120;
        let cz = (Math.random() - 0.5) * 120;
        const chestGroup = new THREE.Group();
        const base = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.65, 0.85), woodMat);
        base.position.y = 0.325; base.castShadow = true;
        const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.425, 0.425, 1.2, 12, 1, false, 0, Math.PI), woodMat);
        lid.rotation.z = Math.PI / 2; lid.position.y = 0.65; lid.castShadow = true;
        const lock = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.9), trimMat);
        lock.position.y = 0.65;

        chestGroup.add(base, lid, lock);
        chestGroup.position.set(cx, 0, cz);
        scene.add(chestGroup);
        chests.push({ mesh: chestGroup, baseMesh: base, opened: false });
    }

    // Potwory 3D (półprzezroczyste Slime'y z jądrem oraz mroczne upiory)
    const slimeMat = new THREE.MeshPhysicalMaterial({ color: 0x2ecc71, roughness: 0.1, transparent: true, opacity: 0.82 });
    const wraithMat = new THREE.MeshStandardMaterial({ color: 0x2c3e50, roughness: 0.5 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xff3b30 });

    for (let i = 0; i < 20; i++) {
        let ex, ez;
        do {
            ex = (Math.random() - 0.5) * 130;
            ez = (Math.random() - 0.5) * 130;
        } while (Math.hypot(ex, ez) < 18);

        const isSlime = Math.random() > 0.45;
        const enemyGroup = new THREE.Group();

        if (isSlime) {
            const body = new THREE.Mesh(new THREE.SphereGeometry(0.85, 20, 16), slimeMat);
            body.scale.set(1.1, 0.85, 1.1); body.position.y = 0.7; body.castShadow = true;
            const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.3, 0), new THREE.MeshBasicMaterial({ color: 0xa3ffac }));
            core.position.y = 0.7;
            enemyGroup.add(body, core);
        } else {
            const cloak = new THREE.Mesh(new THREE.ConeGeometry(0.75, 2.2, 12), wraithMat);
            cloak.position.y = 1.1; cloak.castShadow = true;
            const hood = new THREE.Mesh(new THREE.SphereGeometry(0.4, 14, 14), wraithMat);
            hood.position.y = 2.1;
            const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), eyeMat);
            eyeL.position.set(-0.14, 2.12, 0.34);
            const eyeR = eyeL.clone(); eyeR.position.x = 0.14;
            enemyGroup.add(cloak, hood, eyeL, eyeR);
        }

        enemyGroup.position.set(ex, 0, ez);
        scene.add(enemyGroup);

        enemies.push({
            mesh: enemyGroup, isBoss: false,
            hp: isSlime ? 35 : 55, atk: isSlime ? 8 : 14,
            speed: isSlime ? 0.06 : 0.085, xp: isSlime ? 20 : 35
        });
    }

    // Finałowy Boss: Rogaty Władca Mroku
    const bossGroup = new THREE.Group();
    const bossMat = new THREE.MeshStandardMaterial({ color: 0x4a148c, metalness: 0.4, roughness: 0.3 });
    const hornMat = new THREE.MeshStandardMaterial({ color: 0xf1c40f, metalness: 0.7, roughness: 0.2 });

    const bossBody = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.5, 3.6, 14), bossMat);
    bossBody.position.y = 1.8; bossBody.castShadow = true;
    const bossHead = new THREE.Mesh(new THREE.SphereGeometry(0.85, 16, 16), bossMat);
    bossHead.position.y = 4.0; bossHead.castShadow = true;

    const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.25, 1.4, 10), hornMat);
    hornL.position.set(-0.65, 4.7, 0); hornL.rotation.z = 0.45;
    const hornR = hornL.clone(); hornR.position.x = 0.65; hornR.rotation.z = -0.45;

    const bossEyeL = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffd700 }));
    bossEyeL.position.set(-0.3, 4.05, 0.75);
    const bossEyeR = bossEyeL.clone(); bossEyeR.position.x = 0.3;

    bossGroup.add(bossBody, bossHead, hornL, hornR, bossEyeL, bossEyeR);
    bossGroup.position.set(0, 0, -65);
    scene.add(bossGroup);

    enemies.push({ mesh: bossGroup, isBoss: true, hp: 350, atk: 25, speed: 0.09, xp: 500 });
}
