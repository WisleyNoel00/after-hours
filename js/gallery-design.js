/* =====================================
   AFTER HOURS - GALLERY DESIGN
===================================== */

const galleryThemes = [

    {
        background: "#263e32",
        pattern: "#526b53"
    },

    {
        background: "#49252d",
        pattern: "#80505a"
    },

    {
        background: "#23334a",
        pattern: "#50617b"
    },

    {
        background: "#75603d",
        pattern: "#a18a60"
    },

    {
        background: "#3d2922",
        pattern: "#715346"
    }

];

const hallwayTheme = {
    background: "#302a24",
    pattern: "#51473a"
};


/* =====================================
   GENERATE VINTAGE WALLPAPER
===================================== */

function createWallpaper(theme, width) {

    const canvas = document.createElement("canvas");

    canvas.width = 512;
    canvas.height = 512;

    const ctx = canvas.getContext("2d");

    ctx.fillStyle = theme.background;
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = theme.pattern;
    ctx.fillStyle = theme.pattern;
    ctx.lineWidth = 2;

    function drawOrnament(x, y) {

        ctx.save();
        ctx.translate(x, y);

        // Diamond outline

        ctx.beginPath();
        ctx.moveTo(0, -85);
        ctx.quadraticCurveTo(30, -30, 55, 0);
        ctx.quadraticCurveTo(30, 30, 0, 85);
        ctx.quadraticCurveTo(-30, 30, -55, 0);
        ctx.quadraticCurveTo(-30, -30, 0, -85);
        ctx.stroke();

        // Decorative leaves

        for (let i = 0; i < 4; i++) {

            ctx.save();
            ctx.rotate(i * Math.PI / 2);

            ctx.beginPath();
            ctx.moveTo(0, 0);

            ctx.bezierCurveTo(
                -28, -15,
                -20, -48,
                0, -58
            );

            ctx.bezierCurveTo(
                20, -48,
                28, -15,
                0, 0
            );

            ctx.fill();

            ctx.restore();
        }

        // Center ornament

        ctx.beginPath();
        ctx.arc(0, 0, 7, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    for (let x = -128; x <= 640; x += 128) {

        for (let y = -128; y <= 640; y += 192) {

            drawOrnament(
                x,
                y + ((x / 128) % 2) * 96
            );
        }
    }

    const texture = new THREE.CanvasTexture(canvas);

    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;

    texture.repeat.set(
        Math.max(width / 4, 0.1),
        1
    );

    texture.encoding = THREE.sRGBEncoding;

    texture.anisotropy = Math.min(
        8,
        renderer.capabilities.getMaxAnisotropy()
    );

    return new THREE.MeshStandardMaterial({
        map: texture,
        roughness: 0.95,
        metalness: 0
    });
}


/* =====================================
   IDENTIFY ROOM FROM POSITION
===================================== */

function getGalleryTheme(x, z) {

    const roomIndex = rooms.findIndex(room => {

        return (
            Math.abs(x - room.x) < room.width / 2 &&
            Math.abs(z - room.z) < room.depth / 2
        );

    });

    if (roomIndex !== -1) {

        return galleryThemes[
            roomIndex % galleryThemes.length
        ];
    }

    return hallwayTheme;
}


/* =====================================
   APPLY WALLPAPER TO WALLS
===================================== */

function applyGalleryWallpaper() {

    scene.children.forEach(mesh => {

        if (!mesh.isMesh) return;

        if (!mesh.geometry) return;

        if (mesh.geometry.type !== "BoxGeometry") {
            return;
        }

        const geometry = mesh.geometry.parameters;

        if (geometry.height !== 4) return;

        const x = mesh.position.x;
        const z = mesh.position.z;

        const width = geometry.width;
        const depth = geometry.depth;

        const offsetX = width / 2 + 0.05;
        const offsetZ = depth / 2 + 0.05;

        const oldMaterial = mesh.material;

        // Different wallpaper on each wall face

        mesh.material = [

            // Right
            createWallpaper(
                getGalleryTheme(x + offsetX, z),
                depth
            ),

            // Left
            createWallpaper(
                getGalleryTheme(x - offsetX, z),
                depth
            ),

            // Top
            new THREE.MeshStandardMaterial({
                color: 0x30251d
            }),

            // Bottom
            new THREE.MeshStandardMaterial({
                color: 0x30251d
            }),

            // Front
            createWallpaper(
                getGalleryTheme(x, z + offsetZ),
                width
            ),

            // Back
            createWallpaper(
                getGalleryTheme(x, z - offsetZ),
                width
            )

        ];

        if (!Array.isArray(oldMaterial)) {
            oldMaterial.dispose();
        }
    });

    console.log("Vintage wallpaper applied.");
}


/* =====================================
   DECORATIVE WOODEN TRIM
===================================== */

function addGalleryTrim() {

    const trimMaterial = new THREE.MeshStandardMaterial({
        color: 0x38251b,
        roughness: 0.65
    });

    walls.forEach(wall => {

        [0.15, 3.82].forEach(height => {

            const trim = new THREE.Mesh(

                new THREE.BoxGeometry(
                    wall.width + 0.04,
                    0.18,
                    wall.depth + 0.04
                ),

                trimMaterial
            );

            trim.position.set(
                wall.x,
                height,
                wall.z
            );

            scene.add(trim);

        });

    });
}


/* =====================================
   ATMOSPHERIC MUSEUM LIGHTING
===================================== */

function applyGalleryLighting() {

    // Remove existing point lights

    const oldLights = scene.children.filter(
        object => object.isPointLight
    );

    oldLights.forEach(light => {
        scene.remove(light);
    });

    ambientLight.intensity = 0.4;

    [...rooms, ...halls].forEach(area => {

        const light = new THREE.PointLight(
            0xffd6a0,
            1.6,
            20
        );

        light.position.set(
            area.x,
            3.4,
            area.z
        );

        scene.add(light);

        // Antique brass ceiling fixture

        const fixture = new THREE.Mesh(

            new THREE.CylinderGeometry(
                0.28,
                0.38,
                0.15,
                32
            ),

            new THREE.MeshStandardMaterial({
                color: 0x9c793c,
                metalness: 0.7,
                roughness: 0.35
            })
        );

        fixture.position.set(
            area.x,
            3.78,
            area.z
        );

        scene.add(fixture);

        // Glowing light bulb

        const bulb = new THREE.Mesh(

            new THREE.SphereGeometry(
                0.18,
                24,
                16
            ),

            new THREE.MeshBasicMaterial({
                color: 0xffe3b0
            })
        );

        bulb.position.set(
            area.x,
            3.58,
            area.z
        );

        scene.add(bulb);

    });

    console.log("Museum lighting applied.");
}


/* =====================================
   INITIALIZE GALLERY DESIGN
===================================== */

function initializeGalleryDesign() {

    applyGalleryWallpaper();

    addGalleryTrim();

    applyGalleryLighting();

}

initializeGalleryDesign();
/* =====================================
   VINTAGE HARDWOOD FLOORING
===================================== */

function createWoodFloor() {

    const canvas = document.createElement("canvas");

    canvas.width = 512;
    canvas.height = 512;

    const ctx = canvas.getContext("2d");

    const colors = [
        "#493225",
        "#51392a",
        "#60432f",
        "#583c29",
        "#674832"
    ];

    for (let y = 0; y < 512; y += 64) {

        for (let x = -128; x < 512; x += 128) {

            const offset = (y / 64 % 2) * 64;

            ctx.fillStyle = colors[
                Math.floor(Math.random() * colors.length)
            ];

            ctx.fillRect(x + offset, y, 128, 64);

            ctx.strokeStyle = "#302219";
            ctx.lineWidth = 2;

            ctx.strokeRect(x + offset, y, 128, 64);

            // Wood grain

            for (let i = 0; i < 12; i++) {

                ctx.strokeStyle = "rgba(20,10,5,0.12)";
                ctx.lineWidth = 1;

                const grainY = y + Math.random() * 64;

                ctx.beginPath();

                ctx.moveTo(x + offset, grainY);

                ctx.lineTo(
                    x + offset + 128,
                    grainY + Math.random() * 3
                );

                ctx.stroke();
            }
        }
    }

    return canvas;
}


/* =====================================
   CHECKERBOARD MARBLE FLOOR
===================================== */

function createMarbleFloor() {

    const canvas = document.createElement("canvas");

    canvas.width = 512;
    canvas.height = 512;

    const ctx = canvas.getContext("2d");

    const size = 128;

    for (let x = 0; x < 4; x++) {

        for (let y = 0; y < 4; y++) {

            ctx.fillStyle = (x + y) % 2 === 0
                ? "#c4b8a1"
                : "#302e2b";

            ctx.fillRect(
                x * size,
                y * size,
                size,
                size
            );

            ctx.strokeStyle = "#81796d";
            ctx.lineWidth = 2;

            ctx.strokeRect(
                x * size,
                y * size,
                size,
                size
            );
        }
    }

    return canvas;
}


/* =====================================
   DECORATIVE CEILING
===================================== */

function createCeilingPattern() {

    const canvas = document.createElement("canvas");

    canvas.width = 512;
    canvas.height = 512;

    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#c7b99d";
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = "#99866a";
    ctx.lineWidth = 12;

    ctx.strokeRect(12, 12, 488, 488);

    ctx.strokeStyle = "#e1d4b8";
    ctx.lineWidth = 6;

    ctx.strokeRect(30, 30, 452, 452);

    ctx.strokeStyle = "#ad9878";
    ctx.lineWidth = 4;

    ctx.strokeRect(48, 48, 416, 416);

    return canvas;
}


/* =====================================
   APPLY FLOOR AND CEILING TEXTURES
===================================== */

function upgradeGallerySurfaces() {

    scene.children.forEach(mesh => {

        if (!mesh.isMesh || !mesh.geometry) return;

        if (mesh.geometry.type !== "BoxGeometry") {
            return;
        }

        const geo = mesh.geometry.parameters;

        if (Math.abs(geo.height - 0.2) > 0.001) {
            return;
        }

        const isFloor =
            Math.abs(mesh.position.y + 0.1) < 0.01;

        const isCeiling =
            Math.abs(mesh.position.y - 4) < 0.01;

        if (!isFloor && !isCeiling) return;

        const isHallway = halls.some(hall =>

            Math.abs(mesh.position.x - hall.x) < 0.01 &&
            Math.abs(mesh.position.z - hall.z) < 0.01

        );

        let canvas;

        if (isCeiling) {

            canvas = createCeilingPattern();

        } else if (isHallway) {

            canvas = createMarbleFloor();

        } else {

            canvas = createWoodFloor();

        }

        const texture = new THREE.CanvasTexture(canvas);

        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;

        texture.repeat.set(
            geo.width / 4,
            geo.depth / 4
        );

        texture.encoding = THREE.sRGBEncoding;

        texture.anisotropy = Math.min(
            8,
            renderer.capabilities.getMaxAnisotropy()
        );

        mesh.material.dispose();

        mesh.material = new THREE.MeshStandardMaterial({

            map: texture,

            roughness: isHallway ? 0.45 : 0.85,

            metalness: 0

        });
    });

    console.log("Gallery surfaces upgraded.");
}


/* =====================================
   VINTAGE GALLERY CARPETS
===================================== */

function addGalleryCarpets() {

    rooms.forEach(room => {

        const canvas = document.createElement("canvas");

        canvas.width = 512;
        canvas.height = 512;

        const ctx = canvas.getContext("2d");

        // Burgundy carpet

        ctx.fillStyle = "#54262c";
        ctx.fillRect(0, 0, 512, 512);

        // Antique gold borders

        ctx.strokeStyle = "#ad8951";
        ctx.lineWidth = 8;

        ctx.strokeRect(18, 18, 476, 476);
        ctx.strokeRect(40, 40, 432, 432);

        // Decorative diamond pattern

        ctx.strokeStyle = "#89613e";
        ctx.lineWidth = 3;

        for (let x = 80; x < 480; x += 88) {

            for (let y = 80; y < 480; y += 88) {

                ctx.beginPath();

                ctx.moveTo(x, y - 28);
                ctx.lineTo(x + 28, y);
                ctx.lineTo(x, y + 28);
                ctx.lineTo(x - 28, y);

                ctx.closePath();
                ctx.stroke();

            }
        }

        const texture = new THREE.CanvasTexture(canvas);

        texture.encoding = THREE.sRGBEncoding;

        const carpet = new THREE.Mesh(

            new THREE.PlaneGeometry(
                room.width * 0.55,
                room.depth * 0.65
            ),

            new THREE.MeshStandardMaterial({
                map: texture,
                roughness: 1
            })
        );

        carpet.rotation.x = -Math.PI / 2;

        carpet.position.set(
            room.x,
            0.015,
            room.z
        );

        scene.add(carpet);

    });

    console.log("Vintage carpets added.");
}


/* =====================================
   INITIALIZE SURFACE DESIGN
===================================== */

upgradeGallerySurfaces();

addGalleryCarpets();