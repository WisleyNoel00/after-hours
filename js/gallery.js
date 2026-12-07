const scene = new THREE.Scene();

scene.background = new THREE.Color(0x141210);

const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    100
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
   GALLERY LAYOUT
===================================== */

const rooms = [
    {
        x: 0,
        z: 0,
        width: 12,
        depth: 12
    }
];

const halls = [
    {
        x: 0,
        z: -11,
        width: 4,
        depth: 10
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
        color: 0x435647
    });

    const wall = new THREE.Mesh(
        geometry,
        material
    );

    wall.position.set(x, 2, z);

    scene.add(wall);

    // Used by player collision and guard detection

    walls.push({
        x,
        z,
        width,
        depth
    });
}


// Main room walls

createWall(-6, 0, 0.3, 12);
createWall(6, 0, 0.3, 12);
createWall(0, 6, 12, 0.3);

// Split north wall to create doorway

createWall(-4, -6, 4, 0.3);
createWall(4, -6, 4, 0.3);


// Hallway walls

createWall(-2, -11, 0.3, 10);
createWall(2, -11, 0.3, 10);
createWall(0, -16, 4, 0.3);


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
        color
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

[...rooms, ...halls].forEach(area => {

    createSurface(area, -0.1, 0x594535);

    createSurface(area, 4, 0xd0c3a8);

});


/* =====================================
   LIGHTING
===================================== */

const ambientLight = new THREE.AmbientLight(
    0xffffff,
    0.4
);

scene.add(ambientLight);


function createLight(x, z) {

    const light = new THREE.PointLight(
        0xffdfaa,
        1.5,
        20
    );

    light.position.set(x, 3.2, z);

    scene.add(light);
}

createLight(0, 0);

createLight(0, -11);


/* =====================================
   CONNECT PLAYER MOVEMENT
===================================== */

const galleryPlayer = createGalleryPlayer({

    camera: camera,

    canvas: renderer.domElement,

    walls: walls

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

    start: {
        x: 0,
        z: -8
    },

    end: {
        x: 0,
        z: -14
    },

    onSpotted: guardPenalty

});


/* =====================================
   GAME EVENTS
===================================== */

document.addEventListener("game:start", () => {

    galleryPatrol.reset();

});

document.addEventListener("game:restart", () => {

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

    renderer.render(scene, camera);

}

animateGallery();