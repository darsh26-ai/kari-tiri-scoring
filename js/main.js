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
       VOICE ANNOUNCEMENT CONTROLS
    ======================================== */

    const speakButton =
        document.getElementById("speakPartnerCards");

    const voiceToggle =
        document.getElementById("voiceToggle");

    const voiceStatus =
        document.getElementById("voiceStatus");


    // Update voice button based on toggle and active round
   function updateVoiceControls() {

    if (!speakButton || !voiceToggle) {
        return;
    }

    const voiceEnabled = voiceToggle.checked;

    if (voiceStatus) {
        voiceStatus.textContent =
            voiceEnabled ? "ON" : "OFF";
    }

    speakButton.disabled =
        !voiceEnabled || !currentRound;

    if (!voiceEnabled && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
    }
}
