
/* =====================================
   AFTER HOURS - GAME MECHANICS
===================================== */


/* =====================================
   GAME VARIABLES
===================================== */

const gameDuration = 180;

let timeRemaining = gameDuration;

let gameActive = false;

let gameDeadline = 0;

let timerInterval;

let messageTimeout;

let lastGuardPenalty = -Infinity;

let collectedPaintings = [];


// Set to false before final submission

const developmentMode = false;


/* =====================================
   START GAME
===================================== */

function startGame() {

    if (targetPaintings.length !== 3) {

        showMessage("Artwork has not finished loading.");

        return;
    }

    if (gameActive) {
        return;
    }

    clearInterval(timerInterval);

    timeRemaining = gameDuration;

    gameDeadline =
        performance.now() + gameDuration * 1000;

    collectedPaintings = [];

    lastGuardPenalty = -Infinity;

    gameActive = true;


    // Hide menu screens

    document.getElementById("start-screen")
        .classList.add("hidden");

    document.getElementById("victory-screen")
        .classList.add("hidden");

    document.getElementById("defeat-screen")
        .classList.add("hidden");


    // Display gameplay interface

    document.getElementById("hud")
        .classList.remove("hidden");

    document.getElementById("crosshair")
        .classList.remove("hidden");

    document.getElementById("target-checklist")
        .classList.remove("hidden");


    // Development controls

    if (developmentMode) {

        document.getElementById("test-controls")
            .classList.remove("hidden");
    }


    // Reset visual effects

    document.getElementById("guard-warning")
        .classList.remove("active");

    updateHUD();

    updateChecklist();

    showMessage("Find the three assigned paintings.");


    // Notify the 3D environment that gameplay has started

    document.dispatchEvent(
        new CustomEvent("game:start", {
            detail: {
                artwork: shuffleArtwork(artworkCollection),
                targets: [...targetPaintings]
            }
        })
    );


    // Begin countdown

    timerInterval = setInterval(function() {

        if (!gameActive) {
            return;
        }

        if (!syncTimer()) {

            endGame(false);

            return;
        }

        updateHUD();

    }, 100);
}


/* =====================================
   SYNCHRONIZE COUNTDOWN
===================================== */

function syncTimer() {

    const remainingMilliseconds =
        gameDeadline - performance.now();

    timeRemaining = Math.max(
        0,
        Math.ceil(remainingMilliseconds / 1000)
    );

    return remainingMilliseconds > 0;
}


/* =====================================
   UPDATE HEADS-UP DISPLAY
===================================== */

function updateHUD() {

    const minutes = Math.floor(
        timeRemaining / 60
    );

    const seconds = timeRemaining % 60;


    // Update countdown

    document.getElementById("timer").textContent =
        minutes + ":" +
        String(seconds).padStart(2, "0");


    // Update collection progress

    document.getElementById("progress").textContent =
        collectedPaintings.length + "/3";


    // Change timer color

    if (timeRemaining <= 30) {

        document.getElementById("timer")
            .style.color = "#e65c5c";

    } else {

        document.getElementById("timer")
            .style.color = "#e9d6ad";
    }

    updateTimerBar();

    updateDarkness();
}


/* =====================================
   COUNTDOWN PROGRESS BAR
===================================== */

function updateTimerBar() {

    const percentage =
        (timeRemaining / gameDuration) * 100;

    const bar =
        document.getElementById("timer-fill");

    bar.style.width = percentage + "%";


    if (timeRemaining <= 30) {

        bar.style.background = "#e65c5c";

    } else if (timeRemaining <= 60) {

        bar.style.background = "#d78a45";

    } else {

        bar.style.background = "#c5a776";
    }
}


/* =====================================
   GRADUAL DARKNESS
===================================== */

function updateDarkness() {

    const remainingRatio =
        timeRemaining / gameDuration;

    const darknessLevel =
        1 - Math.pow(remainingRatio, 0.7);

    document.getElementById("darkness")
        .style.opacity = darknessLevel;
}


/* =====================================
   COLLECT PAINTING
===================================== */

function collectPainting(paintingID) {

    if (!gameActive) {
        return false;
    }


    // Prevent collection after time expires

    if (!syncTimer()) {

        endGame(false);

        return false;
    }


    // Check whether this is a target

    if (!targetPaintings.includes(paintingID)) {

        showMessage(
            "This is not an assigned painting."
        );

        return false;
    }


    // Prevent duplicate collection

    if (collectedPaintings.includes(paintingID)) {

        showMessage(
            "You already collected this painting."
        );

        return false;
    }


    // Register painting

    collectedPaintings.push(paintingID);

    const art = getArtwork(paintingID);

    showMessage(
        "Painting collected: " + art.title
    );

    updateChecklist();

    updateHUD();


    // Notify the 3D environment

    document.dispatchEvent(
        new CustomEvent("game:collect", {
            detail: {
                id: paintingID,
                count: collectedPaintings.length
            }
        })
    );


    // Check victory condition

    if (collectedPaintings.length === 3) {

        endGame(true);
    }

    return true;
}


/* =====================================
   SECURITY GUARD PENALTY
===================================== */

function guardPenalty() {

    if (!gameActive) {
        return false;
    }

    if (!syncTimer()) {

        endGame(false);

        return false;
    }

    const now = performance.now();


    // Prevent repeated penalties every frame

    if (now - lastGuardPenalty < 5000) {
        return false;
    }

    lastGuardPenalty = now;


    // Deduct ten seconds

    gameDeadline -= 10000;

    const timeLeft = syncTimer();

    flashGuardWarning();

    showMessage("Guard spotted you! -10 seconds");

    updateHUD();


    // Check whether penalty caused defeat

    if (!timeLeft) {

        endGame(false);
    }

    return true;
}


/* =====================================
   SECURITY GUARD WARNING ANIMATION
===================================== */

function flashGuardWarning() {

    const warning =
        document.getElementById("guard-warning");

    warning.classList.remove("active");

    // Restart the CSS animation

    void warning.offsetWidth;

    warning.classList.add("active");
}


/* =====================================
   TEMPORARY GAME NOTIFICATIONS
===================================== */

function showMessage(text) {

    clearTimeout(messageTimeout);

    document.getElementById("message")
        .textContent = text;

    messageTimeout = setTimeout(function() {

        document.getElementById("message")
            .textContent = "";

    }, 2500);
}


/* =====================================
   END GAME
===================================== */

function endGame(victory) {

    if (!gameActive) {
        return;
    }

    gameActive = false;

    clearInterval(timerInterval);

    clearTimeout(messageTimeout);

    if (!victory) {
        timeRemaining = 0;
    }

    updateHUD();


    // Hide gameplay interface

    document.getElementById("hud")
        .classList.add("hidden");

    document.getElementById("test-controls")
        .classList.add("hidden");

    document.getElementById("crosshair")
        .classList.add("hidden");

    document.getElementById("target-checklist")
        .classList.add("hidden");

    document.getElementById("guard-warning")
        .classList.remove("active");

    document.getElementById("message")
        .textContent = "";


    // Release mouse pointer

    if (document.pointerLockElement) {

        document.exitPointerLock();
    }


    // Victory

    if (victory) {

        renderPaintings("victory-paintings");

        document.getElementById("victory-stats")
            .textContent =
                timeRemaining + " seconds remaining";

        document.getElementById("victory-screen")
            .classList.remove("hidden");


    // Defeat

    } else {

        document.getElementById("darkness")
            .style.opacity = 1;

        document.getElementById("defeat-stats")
            .textContent =
                collectedPaintings.length +
                " of 3 paintings collected";

        document.getElementById("defeat-screen")
            .classList.remove("hidden");
    }


    // Notify other game components

    document.dispatchEvent(
        new CustomEvent("game:end", {
            detail: {
                victory: victory,
                timeRemaining: timeRemaining,
                collected: [...collectedPaintings]
            }
        })
    );

    showInteractionPrompt(false);
}


/* =====================================
   RESTART GAME
===================================== */

function restartGame() {

    clearInterval(timerInterval);

    clearTimeout(messageTimeout);

    gameActive = false;

    timeRemaining = gameDuration;

    gameDeadline = 0;

    collectedPaintings = [];

    lastGuardPenalty = -Infinity;


    // Hide gameplay and end screens

    const elementsToHide = [
        "victory-screen",
        "defeat-screen",
        "hud",
        "crosshair",
        "target-checklist",
        "test-controls"
    ];

    elementsToHide.forEach(id => {

        document.getElementById(id)
            .classList.add("hidden");
    });


    // Reset visual effects

    document.getElementById("guard-warning")
        .classList.remove("active");

    document.getElementById("message")
        .textContent = "";


    // Select new target paintings

    selectTargets();

    updateHUD();

    updateChecklist();


    // Return to start screen

    document.getElementById("start-screen")
        .classList.remove("hidden");


    // Notify the 3D environment to reset

    document.dispatchEvent(
        new CustomEvent("game:restart")
    );

    showInteractionPrompt(false);
}

function showInteractionPrompt(visible) {

    const prompt = document.getElementById(
        "interaction-prompt"
    );

    prompt.classList.toggle(
        "hidden",
        !visible || !gameActive
    );
}


/* =====================================
   INITIALIZE GAME
===================================== */

loadArtwork().catch(error => {

    console.error(error);

    document.getElementById("start-paintings")
        .textContent =
            "Unable to load artwork. Please refresh the page.";

    document.getElementById("start-button")
        .disabled = true;
});
