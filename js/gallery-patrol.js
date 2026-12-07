// After Hours | Guard-map
// Load this classic script before the inline game script in index.html.
// After the gallery creates its scene, camera, and layout:
//   patrol = createGalleryPatrol({ THREE, scene, camera, rooms, halls, walls, start, end });
// In startGame(), call patrol?.reset() after activating the game.
// After moving the player each frame, call patrol?.update(deltaSeconds) if gameActive.
// start and end are { x, z } points inside the same straight hallway.
// All rectangles are world-space { x, z, width, depth }, measured from their centers.
// walls contains solid wall sections; split walls at doorways. The scene uses Y-up.
function createGalleryPatrol({
  THREE, scene, camera, rooms, halls, walls, start, end, onSpotted = window.guardPenalty,
  speed = 1.6, sightRange = 8, fieldOfView = 80, floorY = 0,
  hud = document.getElementById('hud') || document.body
}) {
  if (typeof onSpotted !== 'function') {
    throw new Error('Initialize the patrol after guardPenalty is defined or supply onSpotted.');
  }
  const dx = end.x - start.x;
  const dz = end.z - start.z;
  const length = Math.hypot(dx, dz);
  if (!(length > 0)) throw new Error('Choose two different hallway patrol endpoints.');
  const ux = dx / length, uz = dz / length;
  const cone = Math.cos(fieldOfView * Math.PI / 360);
  const guard = new THREE.Group();
  const pieces = [];
  function box(w, h, d, x, y, z, color) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d),
      new THREE.MeshStandardMaterial({ color }));
    mesh.position.set(x, y, z);
    guard.add(mesh);
    pieces.push(mesh);
    return mesh;
  }
  const navy = 0x243654;
  const legs = [-0.13, 0.13].map(x => box(0.18, 0.76, 0.22, x, 0.38, 0, 0x202430));
  box(0.54, 0.68, 0.32, 0, 1.08, 0, navy);
  const arms = [-0.34, 0.34].map(x => box(0.14, 0.58, 0.18, x, 1.09, 0, navy));
  box(0.32, 0.34, 0.30, 0, 1.59, 0, 0xb78263);
  box(0.38, 0.12, 0.36, 0, 1.79, 0, navy);
  box(0.34, 0.04, 0.17, 0, 1.74, 0.18, 0x19212e);
  box(0.09, 0.12, 0.02, -0.12, 1.26, 0.17, 0xe5b95f);
  scene.add(guard);

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 448;
  canvas.setAttribute('aria-label', 'Gallery floor plan and player direction');
  canvas.setAttribute('role', 'img');
  canvas.style.cssText = 'position:fixed;bottom:16px;right:16px;width:min(30vw,224px);height:auto;pointer-events:none;z-index:5;border:1px solid #af9263;border-radius:6px;background:#182025';
  hud.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  const areas = [...rooms, ...halls, ...walls];
  const left = Math.min(...areas.map(r => r.x - r.width / 2));
  const right = Math.max(...areas.map(r => r.x + r.width / 2));
  const top = Math.min(...areas.map(r => r.z - r.depth / 2));
  const bottom = Math.max(...areas.map(r => r.z + r.depth / 2));
  const scale = 190 / Math.max(right - left, bottom - top);
  const mapX = x => 112 + (x - (left + right) / 2) * scale;
  const mapZ = z => 118 + (z - (top + bottom) / 2) * scale;
  const player = new THREE.Vector3(), look = new THREE.Vector3();

  function drawMap() {
    camera.getWorldPosition(player);
    camera.getWorldDirection(look);
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, 224, 224);
    ctx.fillStyle = '#efdfbb';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('FLOOR PLAN', 12, 16);
    function rectangles(items, color) {
      ctx.fillStyle = color;
      for (const r of items) {
        ctx.fillRect(mapX(r.x - r.width / 2), mapZ(r.z - r.depth / 2),
          r.width * scale, r.depth * scale);
      }
    }
    rectangles(halls, '#65726e');
    rectangles(rooms, '#a09985');
    rectangles(walls, '#393734');
    ctx.save();
    ctx.translate(mapX(player.x), mapZ(player.z));
    ctx.rotate(Math.atan2(look.x, -look.z));
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(4.5, 4.5);
    ctx.lineTo(0, 2.5);
    ctx.lineTo(-4.5, 4.5);
    ctx.closePath();
    ctx.fillStyle = '#8cffe7';
    ctx.strokeStyle = '#112c2a';
    ctx.lineWidth = 1.4;
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Clip the guard-to-player sight segment against a solid wall footprint.
  function blocksSight(wall) {
    let enter = 0, leave = 1;
    for (const [origin, target, center, size] of [
      [guard.position.x, player.x, wall.x, wall.width],
      [guard.position.z, player.z, wall.z, wall.depth]
    ]) {
      const low = center - size / 2, high = center + size / 2;
      const delta = target - origin;
      if (Math.abs(delta) < 1e-9) {
        if (origin < low || origin > high) return false;
      } else {
        const a = (low - origin) / delta, b = (high - origin) / delta;
        enter = Math.max(enter, Math.min(a, b));
        leave = Math.min(leave, Math.max(a, b));
        if (enter > leave) return false;
      }
    }
    return true;
  }

  let travel, hiddenFor, armed;
  function placeGuard() {
    const forward = travel < length;
    const offset = forward ? travel : 2 * length - travel;
    guard.position.set(start.x + ux * offset, floorY, start.z + uz * offset);
    const sign = forward ? 1 : -1;
    guard.rotation.y = Math.atan2(sign * ux, sign * uz);
    const swing = 0.22 * Math.sin(travel * Math.PI * 2);
    legs[0].rotation.x = arms[1].rotation.x = swing;
    legs[1].rotation.x = arms[0].rotation.x = -swing;
    return sign;
  }
  function reset() {
    travel = hiddenFor = 0;
    armed = true;
    placeGuard();
    drawMap();
  }
  function update(seconds) {
    travel = (travel + speed * seconds) % (2 * length);
    const sign = placeGuard();
    drawMap();
    const x = player.x - guard.position.x, z = player.z - guard.position.z;
    const distance = Math.hypot(x, z);
    const visible = distance <= sightRange &&
      sign * (ux * x + uz * z) >= distance * cone && !walls.some(blocksSight);
    if (visible) {
      hiddenFor = 0;
      if (armed) {
        armed = false;
        onSpotted(10);
      }
    } else {
      hiddenFor += seconds;
      if (hiddenFor >= 1) armed = true;
    }
  }
  reset();
  return { update, reset, dispose() {
    scene.remove(guard);
    canvas.remove();
    for (const piece of pieces) {
      piece.geometry.dispose();
      piece.material.dispose();
    }
  } };
}
