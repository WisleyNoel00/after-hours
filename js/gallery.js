/* =====================================
   AFTER HOURS - 3D MUSEUM GALLERY
===================================== */

const scene = new THREE.Scene();

scene.background = new THREE.Color(0x141210);

const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    150
);

camera.position.set(0, 1.7, 3);

const renderer = new THREE.WebGLRenderer({
    antialias: true
});

renderer.setSize(
    window.innerWidth,
    window.innerHeight
);

renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
);

renderer.outputEncoding = THREE.sRGBEncoding;

document.getElementById("gallery")
    .appendChild(renderer.domElement);


/* =====================================
   FIVE-ROOM MUSEUM LAYOUT
===================================== */

const rooms = [

    // Emerald Gallery
    {
        x: 0,
        z: 0,
        width: 20,
        depth: 18
    },

    // Crimson Gallery
    {
        x: -18,
        z: -20,
        width: 18,
        depth: 18
    },

    // Midnight Gallery
    {
        x: 18,
        z: -20,
        width: 18,
        depth: 18
    },

    // Royal Gallery
    {
        x: -18,
        z: -42,
        width: 18,
        depth: 18
    },

    // Heritage Gallery
    {
        x: 18,
        z: -42,
        width: 18,
        depth: 18
    }

];


/* =====================================
   MUSEUM HALLWAYS
===================================== */

const halls = [

    // Main corridor
    {
        x: 0,
        z: -30,
        width: 6,
        depth: 42
    },

    // Crimson connecting hallway
    {
        x: -6,
        z: -20,
        width: 6,
        depth: 6
    },

    // Midnight connecting hallway
    {
        x: 6,
        z: -20,
        width: 6,
        depth: 6
    },

    // Royal connecting hallway
    {
        x: -6,
        z: -42,
        width: 6,
        depth: 6
    },

    // Heritage connecting hallway
    {
        x: 6,
        z: -42,
        width: 6,
        depth: 6
    }

];

const walls = [];


/* =====================================
   CREATE WALLS
===================================== */

function createWall(x, z, width, depth) {

    const geometry = new THREE.BoxGeometry(
        width,
        4,
        depth
    );

    const material = new THREE.MeshStandardMaterial({
        color: 0x435647,
        roughness: 0.9
    });

    const wall = new THREE.Mesh(
        geometry,
        material
    );

    wall.position.set(x, 2, z);

    scene.add(wall);

    // Collision and guard detection

    walls.push({
        x,
        z,
        width,
        depth
    });

}


/* =====================================
   BUILD GALLERY ROOMS
===================================== */

function buildGalleryRoom(room, entrance) {

    const left = room.x - room.width / 2;
    const right = room.x + room.width / 2;

    const north = room.z - room.depth / 2;
    const south = room.z + room.depth / 2;

    const thickness = 0.3;
    const doorway = 6;


    // North and south walls

    function horizontalWall(z, hasDoor) {

        if (hasDoor) {

            const length =
                (room.width - doorway) / 2;

            createWall(
                left + length / 2,
                z,
                length,
                thickness
            );

            createWall(
                right - length / 2,
                z,
                length,
                thickness
            );

        } else {

            createWall(
                room.x,
                z,
                room.width,
                thickness
            );

        }
    }


    // East and west walls

    function verticalWall(x, hasDoor) {

        if (hasDoor) {

            const length =
                (room.depth - doorway) / 2;

            createWall(
                x,
                north + length / 2,
                thickness,
                length
            );

            createWall(
                x,
                south - length / 2,
                thickness,
                length
            );

        } else {

            createWall(
                x,
                room.z,
                thickness,
                room.depth
            );

        }
    }


    horizontalWall(
        north,
        entrance === "north"
    );

    horizontalWall(
        south,
        entrance === "south"
    );

    verticalWall(
        left,
        entrance === "west"
    );

    verticalWall(
        right,
        entrance === "east"
    );

}


/* =====================================
   CONSTRUCT ALL FIVE GALLERIES
===================================== */

// Starting gallery

buildGalleryRoom(rooms[0], "north");

// Left galleries

buildGalleryRoom(rooms[1], "east");

buildGalleryRoom(rooms[3], "east");

// Right galleries

buildGalleryRoom(rooms[2], "west");

buildGalleryRoom(rooms[4], "west");


/* =====================================
   MAIN CORRIDOR WALLS
===================================== */

[-3, 3].forEach(x => {

    // Starting gallery to first junction
    // Covers z = -9 through -17

    createWall(
        x,
        -13,
        0.3,
        8
    );

    // Between the two junctions
    // Covers z = -23 through -39

    createWall(
        x,
        -31,
        0.3,
        16
    );

    // Second junction to corridor end
    // Covers z = -45 through -51

    createWall(
        x,
        -48,
        0.3,
        6
    );

});


// End of main corridor

createWall(
    0,
    -51,
    6,
    0.3
);


/* =====================================
   CONNECTING HALLWAY WALLS
===================================== */

[-20, -42].forEach(z => {

    [-6, 6].forEach(x => {

        // North hallway wall

        createWall(
            x,
            z - 3,
            6,
            0.3
        );

        // South hallway wall

        createWall(
            x,
            z + 3,
            6,
            0.3
        );

    });

});

console.log("Five-room museum constructed.");


/* =====================================
   FLOOR AND CEILING
===================================== */

function createSurface(area, height, color) {

    const geometry = new THREE.BoxGeometry(
        area.width,
        0.2,
        area.depth
    );

    const material = new THREE.MeshStandardMaterial({
        color,
        roughness: 0.85
    });

    const surface = new THREE.Mesh(
        geometry,
        material
    );

    surface.position.set(
        area.x,
        height,
        area.z
    );

    scene.add(surface);

}


// Create floors and ceilings for every area

[...rooms, ...halls].forEach(area => {

    // Floor

    createSurface(
        area,
        -0.1,
        0x594535
    );

    // Ceiling

    createSurface(
        area,
        4,
        0xd0c3a8
    );

});


/* =====================================
   AMBIENT LIGHTING
===================================== */

const ambientLight = new THREE.AmbientLight(
    0xffffff,
    0.4
);

scene.add(ambientLight);


/* =====================================
   ROOM LIGHTING
===================================== */

function createLight(x, z) {

    const light = new THREE.PointLight(
        0xffdfaa,
        1.5,
        25
    );

    light.position.set(
        x,
        3.2,
        z
    );

    scene.add(light);

}


// Give every room and hallway a light

[...rooms, ...halls].forEach(area => {

    createLight(
        area.x,
        area.z
    );

});


/* =====================================
   CONNECT PLAYER MOVEMENT
===================================== */

const playerObstacles = walls.slice();

const galleryPlayer = createGalleryPlayer({
    camera: camera,
    canvas: renderer.domElement,
    walls: playerObstacles
});


/* =====================================
   CONNECT GUARD AND MINIMAP
===================================== */

const galleryPatrol = createGalleryPatrol({

    THREE: THREE,

    scene: scene,

    camera: camera,

    rooms: rooms,

    halls: halls,

    walls: walls,

    // Guard patrol starting position

    start: {
        x: 0,
        z: -12
    },

    // Guard patrol ending position

    end: {
        x: 0,
        z: -49
    },

    onSpotted: guardPenalty

});


/* =====================================
   RESET PLAYER POSITION
===================================== */

function resetGalleryPosition() {

    camera.position.set(
        0,
        1.7,
        3
    );

}


/* =====================================
   GAME EVENTS
===================================== */

document.addEventListener("game:start", () => {

    resetGalleryPosition();

    galleryPatrol.reset();

});


document.addEventListener("game:restart", () => {

    resetGalleryPosition();

    galleryPatrol.reset();

});


/* =====================================
   HANDLE WINDOW RESIZING
===================================== */

window.addEventListener("resize", () => {

    camera.aspect =
        window.innerWidth / window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );

});


/* =====================================
   MAIN ANIMATION LOOP
===================================== */

const galleryClock = new THREE.Clock();

function animateGallery() {

    requestAnimationFrame(animateGallery);

    const delta = Math.min(
        galleryClock.getDelta(),
        0.1
    );

    if (gameActive) {

        galleryPlayer.update(delta);

        galleryPatrol.update(delta);

    }

    renderer.render(
        scene,
        camera
    );

}

animateGallery();

console.log("After Hours gallery initialized.");