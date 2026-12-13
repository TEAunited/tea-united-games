
document.addEventListener("DOMContentLoaded", () => {
  console.log("TEA United Games iniciado correctamente.");

  const games = {
    penalties: {
      name: "Penales TEA",
      status: "coming-soon"
    }
  };

  // Preparación de los minijuegos
  window.TEAGames = {
    games,

    showMessage(message) {
      console.log("[TEA GAMES]", message);
    }
  };

  window.TEAGames.showMessage("Portal listo para jugar.");
});
