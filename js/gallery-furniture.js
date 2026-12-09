/* =====================================
   AFTER HOURS - MUSEUM FURNITURE
===================================== */

const museumFurniture = new THREE.Group();

scene.add(museumFurniture);


/* =====================================
   FURNITURE MATERIALS
===================================== */

const furnitureMaterials = {

    wood: new THREE.MeshStandardMaterial({
        color: 0x352018,
        roughness: 0.55
    }),

    velvet: new THREE.MeshStandardMaterial({
        color: 0x651c2b,
        roughness: 0.95
    }),

    gold: new THREE.MeshStandardMaterial({
        color: 0xc5a059,
        metalness: 0.65,
        roughness: 0.35
    }),

    marble: new THREE.MeshStandardMaterial({
        color: 0xd9d2c3,
        roughness: 0.35
    }),

    glass: new THREE.MeshPhysicalMaterial({
        color: 0xc9e3e5,
        transparent: true,
        opacity: 0.15,
        roughness: 0.05,
        depthWrite: false,
        side: THREE.DoubleSide
    }),

    leaves: new THREE.MeshStandardMaterial({
        color: 0x294b32,
        roughness: 0.8
    })

};


/* =====================================
   GEOMETRY HELPERS
===================================== */

function furnitureBox(parent, w, h, d, x, y, z, material) {

    const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        material
    );

    mesh.position.set(x, y, z);

    parent.add(mesh);

    return mesh;

}


function furnitureCylinder(
    parent, top, bottom, height,
    x, y, z, material
) {

    const mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(
            top, bottom, height, 24
        ),
        material
    );

    mesh.position.set(x, y, z);

    parent.add(mesh);

    return mesh;

}


function furnitureSphere(parent, radius, x, y, z, material) {

    const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(radius, 24, 16),
        material
    );

    mesh.position.set(x, y, z);

    parent.add(mesh);

    return mesh;

}


/* =====================================
   VELVET MUSEUM BENCHES
===================================== */

function createMuseumBench(x, z, rotation = 0) {

    const bench = new THREE.Group();

    // Wooden foundation

    furnitureBox(
        bench, 3.2, 0.18, 1.15,
        0, 0.52, 0,
        furnitureMaterials.wood
    );

    // Velvet cushion

    furnitureBox(
        bench, 3.1, 0.25, 1.1,
        0, 0.73, 0,
        furnitureMaterials.velvet
    );

    // Gold decorative trim

    furnitureBox(
        bench, 3.25, 0.06, 1.18,
        0, 0.61, 0,
        furnitureMaterials.gold
    );

    // Wooden legs

    [-1.35, 1.35].forEach(lx => {

        [-0.43, 0.43].forEach(lz => {

            furnitureCylinder(
                bench, 0.09, 0.06, 0.45,
                lx, 0.23, lz,
                furnitureMaterials.wood
            );

        });

    });

    // Tufted cushion buttons

    for (let i = -1; i <= 1; i++) {

        [-0.3, 0.3].forEach(bz => {

            furnitureSphere(
                bench, 0.045,
                i * 0.85, 0.855, bz,
                furnitureMaterials.velvet
            );

        });

    }

    bench.position.set(x, 0, z);

    bench.rotation.y = rotation;

    museumFurniture.add(bench);

}


/* =====================================
   MARBLE SCULPTURES
===================================== */

function createMuseumSculpture(x, z) {

    const sculpture = new THREE.Group();

    // Pedestal base

    furnitureBox(
        sculpture, 1.5, 0.18, 1.5,
        0, 0.09, 0,
        furnitureMaterials.marble
    );

    // Main pedestal

    furnitureBox(
        sculpture, 1.15, 1.05, 1.15,
        0, 0.7, 0,
        furnitureMaterials.marble
    );

    // Pedestal top

    furnitureBox(
        sculpture, 1.4, 0.15, 1.4,
        0, 1.3, 0,
        furnitureMaterials.marble
    );

    // Abstract sculptural body

    const body = furnitureSphere(
        sculpture, 0.42,
        0, 1.75, 0,
        furnitureMaterials.marble
    );

    body.scale.set(1.15, 0.85, 0.65);

    // Neck

    furnitureCylinder(
        sculpture, 0.14, 0.2, 0.25,
        0, 2.05, 0,
        furnitureMaterials.marble
    );

    // Head

    const head = furnitureSphere(
        sculpture, 0.28,
        0, 2.35, 0,
        furnitureMaterials.marble
    );

    head.scale.set(0.85, 1.2, 0.9);

    // Decorative gold plaque

    furnitureBox(
        sculpture, 0.55, 0.23, 0.025,
        0, 0.85, 0.59,
        furnitureMaterials.gold
    );

    sculpture.position.set(x, 0, z);

    museumFurniture.add(sculpture);

}


/* =====================================
   GLASS DISPLAY CABINETS
===================================== */

function createMuseumDisplay(x, z, rotation = 0) {

    const display = new THREE.Group();

    // Wooden cabinet

    furnitureBox(
        display, 2.6, 0.9, 1.4,
        0, 0.45, 0,
        furnitureMaterials.wood
    );

    // Decorative foundation

    furnitureBox(
        display, 2.75, 0.12, 1.55,
        0, 0.06, 0,
        furnitureMaterials.wood
    );

    // Gold trim

    furnitureBox(
        display, 2.65, 0.07, 1.45,
        0, 0.92, 0,
        furnitureMaterials.gold
    );

    // Velvet exhibition surface

    furnitureBox(
        display, 2.4, 0.06, 1.2,
        0, 0.98, 0,
        furnitureMaterials.velvet
    );

    // Glass enclosure

    furnitureBox(
        display, 2.5, 0.85, 1.3,
        0, 1.42, 0,
        furnitureMaterials.glass
    );

    // Brass corner supports

    [-1.25, 1.25].forEach(px => {

        [-0.65, 0.65].forEach(pz => {

            furnitureBox(
                display, 0.035, 0.85, 0.035,
                px, 1.42, pz,
                furnitureMaterials.gold
            );

        });

    });

    // Antique vase

    const vase = furnitureSphere(
        display, 0.22,
        -0.65, 1.25, 0,
        furnitureMaterials.gold
    );

    vase.scale.set(0.75, 1.2, 0.75);

    furnitureCylinder(
        display, 0.11, 0.08, 0.15,
        -0.65, 1.53, 0,
        furnitureMaterials.gold
    );

    // Decorative artifact

    const artifact = furnitureBox(
        display, 0.45, 0.25, 0.35,
        0.55, 1.14, 0,
        furnitureMaterials.marble
    );

    artifact.rotation.y = Math.PI / 6;

    display.position.set(x, 0, z);

    display.rotation.y = rotation;

    museumFurniture.add(display);

}


/* =====================================
   DECORATIVE PLANTS
===================================== */

function createMuseumPlant(x, z) {

    const plant = new THREE.Group();

    // Brass planter

    furnitureCylinder(
        plant, 0.43, 0.3, 0.65,
        0, 0.325, 0,
        furnitureMaterials.gold
    );

    // Soil

    furnitureCylinder(
        plant, 0.39, 0.39, 0.04,
        0, 0.64, 0,
        furnitureMaterials.wood
    );

    // Stem

    furnitureCylinder(
        plant, 0.035, 0.055, 1.15,
        0, 1.1, 0,
        furnitureMaterials.wood
    );

    // Leaves

    for (let i = 0; i < 12; i++) {

        const angle = i * Math.PI / 6;

        const leaf = furnitureSphere(
            plant, 0.25,
            Math.cos(angle) * 0.35,
            1.05 + (i % 4) * 0.23,
            Math.sin(angle) * 0.35,
            furnitureMaterials.leaves
        );

        leaf.scale.set(0.45, 0.15, 1.7);

        leaf.rotation.y = -angle;

        leaf.rotation.x = Math.PI / 5;

    }

    plant.position.set(x, 0, z);

    museumFurniture.add(plant);

}


/* =====================================
   VELVET ROPE BARRIERS
===================================== */

function createMuseumBarrier(x1, z1, x2, z2) {

    const barrier = new THREE.Group();

    [[x1, z1], [x2, z2]].forEach(position => {

        const [x, z] = position;

        furnitureCylinder(
            barrier, 0.2, 0.25, 0.08,
            x, 0.04, z,
            furnitureMaterials.gold
        );

        furnitureCylinder(
            barrier, 0.035, 0.05, 0.95,
            x, 0.52, z,
            furnitureMaterials.gold
        );

        furnitureSphere(
            barrier, 0.085,
            x, 1.04, z,
            furnitureMaterials.gold
        );

    });

    // Curved velvet rope

    const curve = new THREE.QuadraticBezierCurve3(

        new THREE.Vector3(x1, 0.92, z1),

        new THREE.Vector3(
            (x1 + x2) / 2,
            0.45,
            (z1 + z2) / 2
        ),

        new THREE.Vector3(x2, 0.92, z2)

    );

    const rope = new THREE.Mesh(

        new THREE.TubeGeometry(
            curve, 24, 0.045, 8, false
        ),

        furnitureMaterials.velvet

    );

    barrier.add(rope);

    museumFurniture.add(barrier);

}


/* =====================================
   FURNISH ALL FIVE GALLERIES
===================================== */

// EMERALD GALLERY

createMuseumBench(-4, 0);

createMuseumBench(4, 0);

createMuseumPlant(-8, 7);

createMuseumPlant(8, 7);


// CRIMSON GALLERY

createMuseumSculpture(-18, -20);

createMuseumBarrier(-20, -18, -16, -18);

createMuseumPlant(-25, -27);

createMuseumPlant(-25, -13);


// MIDNIGHT GALLERY

createMuseumDisplay(15, -23);

createMuseumDisplay(21, -17);

createMuseumBench(21, -24);

createMuseumPlant(25, -27);


// ROYAL GALLERY

createMuseumSculpture(-18, -42);

createMuseumBench(-23, -42, Math.PI / 2);

createMuseumBench(-13, -42, Math.PI / 2);

createMuseumBarrier(-20, -40, -16, -40);


// HERITAGE GALLERY

createMuseumDisplay(15, -45);

createMuseumDisplay(21, -39);

createMuseumSculpture(21, -46);

createMuseumPlant(25, -35);

for (const piece of museumFurniture.children) {
    const bounds = new THREE.Box3().setFromObject(piece);

    playerObstacles.push({
        x: (bounds.min.x + bounds.max.x) / 2,
        z: (bounds.min.z + bounds.max.z) / 2,
        width: bounds.max.x - bounds.min.x,
        depth: bounds.max.z - bounds.min.z
    });
}


console.log("Museum furniture successfully loaded.");