import { GameRegistry } from "../../../shared/src";
import type { GameContext, GameSession } from "../../../shared/src";
import { gameDefinitions } from "../../../games/catalog";

import "./styles.css";

const app = document.querySelector<HTMLDivElement>("#app");
if (!app) throw new Error("Point de montage #app introuvable.");
const appRoot: HTMLDivElement = app;

const registry = new GameRegistry();
for (const definition of gameDefinitions) registry.register(definition);

const context: GameContext = {
  platform: "web",
  reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  locale: navigator.language || "fr-FR",
};

let activeSession: GameSession | null = null;

window.addEventListener("game-exit", () => {
  activeSession?.dispose();
  activeSession = null;
  render();
});

function render(): void {
  const games = registry.list();
  appRoot.innerHTML = `
    <main class="studio">
      <header class="topbar">
        <span class="brand-mark" aria-hidden="true">✦</span>
        <div><p class="eyebrow">ATELIER MOBILE</p><h1>Mon studio de jeux</h1></div>
      </header>
      <section class="intro">
        <p class="eyebrow">BIBLIOTHÈQUE</p>
        <h2>Vos jeux, au même endroit.</h2>
        <p class="muted">Un espace commun, des expériences indépendantes.</p>
      </section>
      <section class="library" aria-labelledby="library-title">
        <div class="section-heading"><h2 id="library-title">Mes jeux</h2><span class="count">${games.length}</span></div>
        ${games.length === 0
          ? '<div class="empty-state"><div class="empty-icon" aria-hidden="true">＋</div><h3>Le studio est prêt</h3><p>Le premier jeu apparaîtra ici dès qu’il sera ajouté au catalogue.</p></div>'
          : `<div class="game-grid">${games.map(({ manifest }) => `
              <article class="game-card">
                <p class="eyebrow">${manifest.orientation.toUpperCase()} · ${manifest.supportsOffline ? "HORS LIGNE" : "EN LIGNE"}</p>
                <h3>${escapeHtml(manifest.title)}</h3>
                <p class="muted">Version ${escapeHtml(manifest.version)} · ${manifest.minPlayers}–${manifest.maxPlayers} joueur(s)</p>
                <button type="button" data-game="${escapeHtml(manifest.id)}">Jouer</button>
              </article>`).join("")}</div>`}
      </section>
      <footer>Hors ligne par conception · Sauvegardes locales sur cet appareil</footer>
    </main>`;

  appRoot.querySelectorAll<HTMLButtonElement>("[data-game]").forEach((button) => {
    button.addEventListener("click", () => {
      const game = registry.get(button.dataset.game ?? "");
      if (!game) return;
      button.disabled = true;
      void game.createSession(appRoot, context).then((session) => {
        activeSession = session;
      }).catch((error: unknown) => {
        console.error("Impossible de démarrer le jeu.", error);
        appRoot.classList.remove("coastal-root");
        render();
        renderError("Ce jeu n'a pas pu démarrer. Vérifie que ton appareil prend en charge WebGL.");
      });
    });
  });
}

function renderError(message: string): void {
  const notice = document.createElement("p");
  notice.className = "error-notice";
  notice.setAttribute("role", "alert");
  notice.textContent = message;
  appRoot.append(notice);
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character] ?? character);
}

render();
