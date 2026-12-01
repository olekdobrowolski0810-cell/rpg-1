let state = 'MENU';
let stats = {};
const keys = {};

window.addEventListener('keydown', e => {
    keys[e.code] = true;
    if (e.code === 'Space' && state === 'PLAYING') attack3D();
    if (e.code === 'KeyH' && state === 'PLAYING') heal();
    if (e.code === 'KeyE' && state === 'PLAYING') buyPotion();
});
window.addEventListener('keyup', e => keys[e.code] = false);
window.addEventListener('mousedown', () => { if (state === 'PLAYING') attack3D(); });

initScene3D();
createPlayer3D();

function startGame() {
    document.getElementById('overlay').classList.add('hidden');
    stats = { hp: 100, maxHp: 100, atk: 20, lvl: 1, xp: 0, nextXp: 50, gold: 10, potions: 2, atkTimer: 0, invuln: 0 };
    playerObj.position.set(0, 0, 5);
    spawnEntities3D();
    updateHUD();
    state = 'PLAYING';
}

function attack3D() {
    if (stats.atkTimer > 0) return;
    stats.atkTimer = 15;

    // Trafienie wrogów przed graczem
    for (let i = enemies.length - 1; i >= 0; i--) {
        let en = enemies[i];
        if (playerObj.position.distanceTo(en.mesh.position) < (en.isBoss ? 5.5 : 3.8)) {
            en.hp -= stats.atk;
            en.mesh.position.y += 0.4; // Podskok przy trafieniu
            if (en.hp <= 0) {
                stats.xp += en.xp;
                stats.gold += en.isBoss ? 200 : 10;
                scene.remove(en.mesh);
                enemies.splice(i, 1);
                if (en.isBoss) endGame('ZWYCIĘSTWO 3D!', 'Pokonałeś Władcę Mroku!');
                checkLevelUp();
            }
        }
    }

    // Otwieranie skrzyń
    chests.forEach(c => {
        if (!c.opened && playerObj.position.distanceTo(c.mesh.position) < 3.5) {
            c.opened = true;
            c.baseMesh.material.color.setHex(0x333333);
            stats.gold += 25;
        }
    });
    updateHUD();
}

function checkLevelUp() {
    if (stats.xp >= stats.nextXp) {
        stats.lvl++; stats.xp -= stats.nextXp;
        stats.nextXp = Math.floor(stats.nextXp * 1.5);
        stats.maxHp += 25; stats.hp = stats.maxHp; stats.atk += 8;
    }
}

function heal() {
    if (stats.potions > 0 && stats.hp < stats.maxHp) {
        stats.potions--;
        stats.hp = Math.min(stats.maxHp, stats.hp + 50);
        updateHUD();
    }
}

function buyPotion() {
    if (playerObj.position.length() < 8 && stats.gold >= 20) {
        stats.gold -= 20; stats.potions++;
        updateHUD();
    }
}

function updateHUD() {
    document.getElementById('lvl-val').innerText = stats.lvl;
    document.getElementById('atk-val').innerText = stats.atk;
    document.getElementById('hp-text').innerText = `${Math.max(0, stats.hp)}/${stats.maxHp}`;
    document.getElementById('hp-bar').style.width = `${Math.max(0, (stats.hp / stats.maxHp) * 100)}%`;
    document.getElementById('xp-text').innerText = `${stats.xp}/${stats.nextXp}`;
    document.getElementById('xp-bar').style.width = `${(stats.xp / stats.nextXp) * 100}%`;
    document.getElementById('gold-val').innerText = stats.gold;
    document.getElementById('pot-val').innerText = stats.potions;
}

function endGame(title, desc) {
    state = 'END';
    document.getElementById('ov-title').innerText = title;
    document.getElementById('ov-desc').innerText = desc;
    document.getElementById('start-btn').innerText = 'ZAGRAJ PONOWNIE';
    document.getElementById('overlay').classList.remove('hidden');
}

function animate() {
    requestAnimationFrame(animate);
    fireLight.intensity = 2.2 + Math.sin(Date.now() * 0.01) * 0.5;

    if (state === 'PLAYING') {
        let dx = 0, dz = 0;
        if (keys['KeyW'] || keys['ArrowUp']) dz -= 1;
        if (keys['KeyS'] || keys['ArrowDown']) dz += 1;
        if (keys['KeyA'] || keys['ArrowLeft']) dx -= 1;
        if (keys['KeyD'] || keys['ArrowRight']) dx += 1;

        if (dx !== 0 || dz !== 0) {
            let angle = Math.atan2(dx, dz);
            playerObj.rotation.y = angle;
            playerObj.position.x = Math.max(-75, Math.min(75, playerObj.position.x + Math.sin(angle) * 0.22));
            playerObj.position.z = Math.max(-75, Math.min(75, playerObj.position.z + Math.cos(angle) * 0.22));
        }

        // Animacja machnięcia mieczem 3D
        if (stats.atkTimer > 0) {
            stats.atkTimer--;
            swordPivot.rotation.y = Math.sin((15 - stats.atkTimer) * 0.3) * 1.8;
        } else {
            swordPivot.rotation.y = 0;
        }

        if (stats.invuln > 0) stats.invuln--;
        if (playerObj.position.length() < 6 && Math.random() < 0.05 && stats.hp < stats.maxHp) {
            stats.hp++; updateHUD();
        }

        // Ruch i atak wrogów 3D
        enemies.forEach(en => {
            mesh.position.y > 0) en.mesh.position.y = Math.max(0, en.mesh.position.y - 0.05);
            let dist = playerObj.position.distanceTo(en.mesh.position);
            if (dist < (en.isBoss ? 28 : 18) && dist > (en.isBoss ? 3.2 : 1.8)) {
                let dir = new THREE.Vector3().subVectors(playerObj.position, en.mesh.position).normalize();
                en.mesh.position.addScaledVector(dir, en.speed);
            }
            if (dist <= (en.isBoss ? 3.5 : 2.0) && stats.invuln === 0) {
                stats.hp -= en.atk; stats.invuln = 45;
                updateHUD();
                if (stats.hp <= 0) endGame('POLEGŁEŚ', 'Mrok pochłonął Twoją postać.');
            }
        });

        // Kamera 3D podążająca za graczem
        camera.position.set(playerObj.position.x, 14, playerObj.position.z + 15);
        camera.lookAt(playerObj.position);
    }
    renderer.render(scene, camera);
}
animate();
