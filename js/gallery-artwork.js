/* =====================================
   AFTER HOURS - GALLERY ARTWORK
===================================== */

const galleryPaintings = [];

const paintingLoader = new THREE.TextureLoader();

paintingLoader.setCrossOrigin("anonymous");

const paintingRaycaster = new THREE.Raycaster();

const paintingCenter = new THREE.Vector2(0, 0);

/* =====================================
   GENERATE PAINTING LOCATIONS
===================================== */

function getPaintingLocations() {

    const locations = [];

    walls.forEach(wall => {

        const horizontal = wall.width > wall.depth;

        const length = horizontal
            ? wall.width
            : wall.depth;

        const count = Math.floor(length / 3);

        for (let i = 0; i < count; i++) {

            const offset =
                (i - (count - 1) / 2) * 3;

            const x = horizontal
                ? wall.x + offset
                : wall.x;

            const z = horizontal
                ? wall.z
                : wall.z + offset;

            rooms.forEach(room => {

                const dx = room.x - x;
                const dz = room.z - z;

                const normal = horizontal
                    ? Math.sign(dz)
                    : Math.sign(dx);

                if (!normal) return;

                const px = horizontal
                    ? x
                    : x + normal * (wall.width / 2 + 0.06);

                const pz = horizontal
                    ? z + normal * (wall.depth / 2 + 0.06)
                    : z;

                const insideRoom =
                    Math.abs(px - room.x) < room.width / 2 &&
                    Math.abs(pz - room.z) < room.depth / 2;

                if (!insideRoom) return;

                locations.push({

                    x: px,
                    y: 2.1,
                    z: pz,

                    rotation: horizontal
                        ? (normal > 0 ? 0 : Math.PI)
                        : normal * Math.PI / 2

                });

            });

        }

    });

    return locations;

}

/* =====================================
   CREATE FRAMED PAINTING
===================================== */

function createGalleryPainting(art, location) {

    const group = new THREE.Group();

    const width = 1.7;
    const height = 1.9;
    const border = 0.12;

    const goldMaterial = new THREE.MeshStandardMaterial({

        color: 0xb99a50,
        metalness: 0.55,
        roughness: 0.4

    });

    const backing = new THREE.Mesh(

        new THREE.BoxGeometry(
            width + border * 2,
            height + border * 2,
            0.1
        ),

        goldMaterial

    );

    group.add(backing);

    const material = new THREE.MeshBasicMaterial({

        color: 0x54483a

    });

    const painting = new THREE.Mesh(

        new THREE.PlaneGeometry(width, height),

        material

    );

    painting.position.z = 0.065;

    painting.userData.paintingID = art.id;

    group.add(painting);

    paintingLoader.load(

        art.image,

        texture => {

            texture.encoding = THREE.sRGBEncoding;

            // Ignore textures belonging to removed paintings.
            if (!group.parent) {

                texture.dispose();
                return;

            }

            material.map = texture;
            material.color.set(0xffffff);
            material.needsUpdate = true;

            // Preserve the original artwork proportions.
            const aspect =
                texture.image.width / texture.image.height;

            const imageWidth =
                Math.min(width, height * aspect);

            const imageHeight =
                Math.min(height, width / aspect);

            painting.scale.set(
                imageWidth / width,
                imageHeight / height,
                1
            );

        },

        undefined,

        error => {

            console.error(
                "Unable to load painting:",
                art.title,
                error
            );

        }

    );

    group.position.set(

        location.x,
        location.y,
        location.z

    );

    group.rotation.y = location.rotation;

    scene.add(group);

    galleryPaintings.push({

        id: art.id,
        group: group,
        mesh: painting

    });

}

/* =====================================
   REMOVE OLD PAINTINGS
===================================== */

function clearGalleryPaintings() {

    galleryPaintings.forEach(painting => {

        scene.remove(painting.group);

        painting.group.traverse(object => {

            if (object.isMesh) {

                object.geometry.dispose();

                if (object.material.map) {

                    object.material.map.dispose();

                }

                object.material.dispose();

            }

        });

    });

    galleryPaintings.length = 0;

}

/* =====================================
   RANDOMIZE PAINTING PLACEMENT
===================================== */

function populateGallery(artwork) {

    clearGalleryPaintings();

    const locations = shuffleArtwork(
        getPaintingLocations()
    );

    const shuffledPaintings = shuffleArtwork(
        artwork
    );

    // Prioritize target paintings if the temporary
    // gallery does not have enough wall space.
    const orderedPaintings = [

        ...shuffledPaintings.filter(
            art => targetPaintings.includes(art.id)
        ),

        ...shuffledPaintings.filter(
            art => !targetPaintings.includes(art.id)
        )

    ];

    const count = Math.min(

        orderedPaintings.length,
        locations.length

    );

    for (let i = 0; i < count; i++) {

        createGalleryPainting(

            orderedPaintings[i],
            locations[i]

        );

    }

    console.log(
        "Gallery paintings placed:",
        galleryPaintings.length
    );

}

/* =====================================
   PAINTING INTERACTION
===================================== */

function findAimedPainting() {

    if (!gameActive) return null;

    if (
        document.pointerLockElement !==
        renderer.domElement
    ) return null;

    paintingRaycaster.setFromCamera(

        paintingCenter,
        camera

    );

    paintingRaycaster.far = 3.5;

    // Check the entire scene so walls block interaction.
    const intersections =
        paintingRaycaster.intersectObjects(
            scene.children,
            true
        );

    if (!intersections.length) return null;

    const object = intersections[0].object;

    return object.userData.paintingID || null;

}

renderer.domElement.addEventListener("click", () => {

    const paintingID = findAimedPainting();

    if (paintingID) {

        collectPainting(paintingID);

    }

});

/* =====================================
   INTERACTION PROMPT
===================================== */

function updatePaintingInteraction() {

    requestAnimationFrame(
        updatePaintingInteraction
    );

    const paintingID = findAimedPainting();

    showInteractionPrompt(

        Boolean(paintingID) &&
        !collectedPaintings.includes(paintingID)

    );

}

updatePaintingInteraction();

/* =====================================
   GAME EVENTS
===================================== */

document.addEventListener("game:start", event => {

    populateGallery(event.detail.artwork);

});

document.addEventListener("game:restart", () => {

    clearGalleryPaintings();

});