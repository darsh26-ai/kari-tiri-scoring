/********************************************
 APP START - connects buttons to functions
********************************************/

document.addEventListener("DOMContentLoaded", function () {

    populateBidPoints();

   document.getElementById("speakPartnerCards")
    .addEventListener("click", speakPartnerCards);
 
    /* Buttons */
    document.querySelector(".add").addEventListener("click", addPlayer);
    document.querySelector(".round").addEventListener("click", addRound);

    document.getElementById("bidWin").addEventListener("click", function () {
        if (roundLocked) return;
        applyResult("WIN");
    });

    document.getElementById("bidLose").addEventListener("click", function () {
        if (roundLocked) return;
        applyResult("LOSE");
    });

    document.getElementById("undoRound").addEventListener("click", undoLastRound);
    document.querySelector(".reset").addEventListener("click", resetGame);

    /* Edit / Remove buttons inside the table header */
    document.addEventListener("click", function (event) {
        if (event.target.classList.contains("edit-btn")) {
            editPlayerName(event.target.dataset.player);
        }
        if (event.target.classList.contains("remove-btn")) {
            removePlayer(event.target.dataset.player);
        }
    });

    /* Auto save */
    document.addEventListener("input", saveGame);
    document.addEventListener("change", saveGame);

    createPartnerCardSelectors();
    createPartnerNameSelectors();

    /* No active round when application starts */
    setResultButtonsEnabled(false);
    setBidderEnabled(false);

    /* Load saved game */
    setTimeout(loadGame, 300);
});
