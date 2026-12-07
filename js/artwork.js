
/* =====================================
   AFTER HOURS - ARTWORK MANAGEMENT
===================================== */

let artworkCollection = [];
let targetPaintings = [];


/* =====================================
   LOAD BROOKLYN MUSEUM ARTWORK
===================================== */

async function loadArtwork() {

    const params = new URLSearchParams({
        q: "collection:brooklynmuseum AND mediatype:image",
        rows: "50",
        output: "json"
    });

    params.append("fl[]", "identifier");
    params.append("fl[]", "title");

    const response = await fetch(
        "https://archive.org/advancedsearch.php?" + params
    );

    if (!response.ok) {
        throw new Error("Unable to load museum artwork.");
    }

    const data = await response.json();

    artworkCollection = data.response.docs
        .filter(art => art.identifier && art.title)
        .slice(0, 12)
        .map(art => ({

            id: art.identifier,

            title: art.title,

            image: "https://archive.org/services/img/"
                + art.identifier,

            url: "https://archive.org/details/"
                + art.identifier

        }));

    if (artworkCollection.length < 12) {
        throw new Error("Not enough artwork returned.");
    }

    console.log("Artwork loaded:", artworkCollection);

    selectTargets();

    document.getElementById("start-button")
        .disabled = false;
}


/* =====================================
   RANDOMIZE ARTWORK
===================================== */

function shuffleArtwork(artwork) {

    const shuffled = [...artwork];

    for (let i = shuffled.length - 1; i > 0; i--) {

        const j = Math.floor(
            Math.random() * (i + 1)
        );

        [shuffled[i], shuffled[j]] =
            [shuffled[j], shuffled[i]];
    }

    return shuffled;
}


/* =====================================
   SELECT THREE TARGET PAINTINGS
===================================== */

function selectTargets() {

    const shuffled = shuffleArtwork(
        artworkCollection
    );

    targetPaintings = shuffled
        .slice(0, 3)
        .map(art => art.id);

    renderPaintings("start-paintings");

    console.log("Selected targets:", targetPaintings);
}


/* =====================================
   FIND ARTWORK BY ID
===================================== */

function getArtwork(id) {

    return artworkCollection.find(
        painting => painting.id === id
    );
}


/* =====================================
   RENDER START AND VICTORY PAINTINGS
===================================== */

function renderPaintings(containerID) {

    const container =
        document.getElementById(containerID);

    container.replaceChildren();

    targetPaintings.forEach(id => {

        const art = getArtwork(id);

        if (!art) {
            return;
        }

        const card = document.createElement("div");

        card.className = "painting-card";


        // Painting image

        const image = document.createElement("img");

        image.src = art.image;
        image.alt = art.title;


        // Painting title

        const title = document.createElement("p");

        title.textContent = art.title;

        card.append(image, title);


        // Display archive links on victory screen

        if (containerID === "victory-paintings") {

            const link = document.createElement("a");

            link.href = art.url;
            link.target = "_blank";
            link.rel = "noopener noreferrer";

            link.textContent = "View Original Artwork";

            card.appendChild(link);
        }

        container.appendChild(card);
    });
}


/* =====================================
   LIVE PAINTING CHECKLIST
===================================== */

function updateChecklist() {

    const list =
        document.getElementById("target-list");

    list.replaceChildren();

    targetPaintings.forEach((id, index) => {

        const art = getArtwork(id);

        if (!art) {
            return;
        }

        const item = document.createElement("div");

        item.className = "checklist-item";


        // Painting preview

        const image = document.createElement("img");

        image.src = art.image;
        image.alt = art.title;


        // Painting label

        const label = document.createElement("p");

        label.textContent = "Target " + (index + 1);

        item.append(image, label);


        // Indicate collected paintings

        if (collectedPaintings.includes(id)) {

            item.classList.add("collected");

            const check = document.createElement("span");

            check.className = "checkmark";

            check.textContent = "✓";

            check.setAttribute("aria-label", "Collected");

            item.appendChild(check);
        }

        list.appendChild(item);
    });
}
