function createGalleryPlayer({ camera, canvas, walls }) {
    // The gallery sets the camera at the starting position before calling this.
    camera.rotation.reorder("YXZ");
    const spawn = camera.position.clone();
    const startingRotation = camera.rotation.clone();

    const keys = new Set();
    const movementKeys = [
        "KeyW", "KeyA", "KeyS", "KeyD",
        "ArrowUp", "ArrowLeft", "ArrowDown", "ArrowRight"
    ];

    const speed = 3.5;
    const radius = 0.25;
    const sensitivity = 0.002;
    let active = false;

    function hasControl() {
        return active && document.pointerLockElement === canvas;
    }

    function captureMouse() {
        if (active && !document.pointerLockElement) {
            const request = canvas.requestPointerLock();
            request?.catch(() => {
                // The player can click the gallery to try again.
            });
        }
    }

    function resetPosition() {
        keys.clear();
        camera.position.copy(spawn);
        camera.rotation.copy(startingRotation);
    }

    document.addEventListener("game:start", () => {
        resetPosition();
        active = true;
        captureMouse();
    });

    document.addEventListener("game:end", () => {
        active = false;
        keys.clear();
    });

    document.addEventListener("game:restart", () => {
        active = false;
        resetPosition();
    });

    canvas.addEventListener("click", captureMouse);
    window.addEventListener("blur", () => keys.clear());
    document.addEventListener("pointerlockchange", () => keys.clear());

    window.addEventListener("keydown", event => {
        if (hasControl() && movementKeys.includes(event.code)) {
            event.preventDefault();
            keys.add(event.code);
        }
    });

    window.addEventListener("keyup", event => keys.delete(event.code));

    document.addEventListener("mousemove", event => {
        if (!hasControl()) return;

        camera.rotation.y -= event.movementX * sensitivity;
        camera.rotation.x -= event.movementY * sensitivity;

        const limit = Math.PI / 2 - 0.01;
        camera.rotation.x = Math.max(-limit, Math.min(limit, camera.rotation.x));
    });

    function hitsWall(x, z) {
        return walls.some(wall => {
            // Find the closest point on this wall to the player's center.
            const gapX = Math.max(Math.abs(x - wall.x) - wall.width / 2, 0);
            const gapZ = Math.max(Math.abs(z - wall.z) - wall.depth / 2, 0);
            return gapX * gapX + gapZ * gapZ < radius * radius;
        });
    }

    function update(seconds) {
        if (!hasControl() || !(seconds > 0)) return;

        const forward = Number(keys.has("KeyW") || keys.has("ArrowUp"))
                      - Number(keys.has("KeyS") || keys.has("ArrowDown"));
        const right = Number(keys.has("KeyD") || keys.has("ArrowRight"))
                    - Number(keys.has("KeyA") || keys.has("ArrowLeft"));

        const inputLength = Math.hypot(forward, right);
        if (inputLength === 0) return;

        const distance = speed * Math.min(seconds, 0.1);
        const yaw = camera.rotation.y;
        const dx = (right * Math.cos(yaw) - forward * Math.sin(yaw))
                 * distance / inputLength;
        const dz = (-right * Math.sin(yaw) - forward * Math.cos(yaw))
                 * distance / inputLength;

        // Small steps prevent skipping thin walls. Checking X and Z
        // separately lets the player slide along a wall.
        const steps = Math.ceil(distance / (radius / 2));
        const position = camera.position;

        for (let i = 0; i < steps; i++) {
            const nextX = position.x + dx / steps;
            if (!hitsWall(nextX, position.z)) position.x = nextX;

            const nextZ = position.z + dz / steps;
            if (!hitsWall(position.x, nextZ)) position.z = nextZ;
        }
    }

    return { update };
}