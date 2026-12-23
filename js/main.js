/********************************************
 APP START - connects buttons to functions
********************************************/

document.addEventListener("DOMContentLoaded", function () {

    populateBidPoints();

    /* ========================================
       ADD PLAYER
    ======================================== */

    document.querySelector(".add")
        .addEventListener("click", addPlayer);


    /* ========================================
       ADD ROUND
    ======================================== */

    document.getElementById("addRoundBtn")
        .addEventListener("click", addRound);


    /* ========================================
       SPEAK PARTNER CARDS
    ======================================== */

    const speakButton =
        document.getElementById("speakPartnerCards");

    if (speakButton) {

        speakButton.addEventListener("click", function () {

            if (typeof speakPartnerCards === "function") {
                speakPartnerCards();
            } else {
                console.error("speakPartnerCards function not found");
            }

        });

    }


    /* ========================================
       BIDDER WON
    ======================================== */

    document.getElementById("bidWin")
        .addEventListener("click", function () {

            if (roundLocked) return;

            applyResult("WIN");

        });


    /* ========================================
       BIDDER LOST
    ======================================== */

    document.getElementById("bidLose")
        .addEventListener("click", function () {

            if (roundLocked) return;

            applyResult("LOSE");

        });


    /* ========================================
       UNDO LAST ROUND
    ======================================== */

    document.getElementById("undoRound")
        .addEventListener("click", undoLastRound);


    /* ========================================
       RESET GAME
    ======================================== */

    document.querySelector(".reset")
        .addEventListener("click", resetGame);


    /* ========================================
       EDIT / REMOVE PLAYER
    ======================================== */

    document.addEventListener("click", function (event) {

        if (event.target.classList.contains("edit-btn")) {

            editPlayerName(event.target.dataset.player);

        }

        if (event.target.classList.contains("remove-btn")) {

            removePlayer(event.target.dataset.player);

        }

    });


    /* ========================================
       AUTO SAVE
    ======================================== */

    document.addEventListener("input", saveGame);

    document.addEventListener("change", saveGame);


    /* ========================================
       CREATE PARTNER SELECTORS
    ======================================== */

    createPartnerCardSelectors();

    createPartnerNameSelectors();


    /* ========================================
       INITIAL BUTTON STATE
    ======================================== */

    setResultButtonsEnabled(false);

    setBidderEnabled(false);

    if (speakButton) {
        speakButton.disabled = true;
    }


    /* ========================================
       LOAD SAVED GAME
    ======================================== */

    setTimeout(loadGame, 300);

});
