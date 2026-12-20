/*
 * games.js
 *
 * This loads the game list from data/games.json and holds the functions that work with it.
 * Each game has:
 * name = the title shown under the tile, also used by search
 * link = the page the tile opens
 * classes = the filter categories a game appears under: all, new, gba, flash, multi, sport
 * img = optional cover art; games without one show the placeholder image
 */

// This holds every game once data/games.json has loaded
let games = [];
// This finishes once the list has loaded, so code can wait on it before using games
const gamesLoaded = fetch("/data/games.json")
   .then((response) => response.json())
   .then((list) => (games = list));

// This is shown for games without cover art, and for any cover that fails to load
const placeholderImg = "assets/place-holder.jpg";

// This builds a tile for every game inside the given container, waiting for the list first if needed
const renderGames = async (container) => {
   try {
      await gamesLoaded;
   } catch {
      container.textContent = "Couldn't load the game list.";
      return;
   }

   if (!games.length) {
      container.innerHTML = `<p class="no-games">New games are coming soon.</p>`;
      return;
   }

   games.forEach((game) => {
      const div = document.createElement("div");
      div.className = `column gameDiv ${game.classes}`;
      div.setAttribute("name", game.name);
      div.innerHTML = `<a href="${game.link}"><div class="content"><img loading="lazy" alt="${game.name}"><h4>${game.name}</h4></div></a>`;

      const img = div.querySelector("img");
      img.addEventListener("error", () => (img.src = placeholderImg), { once: true });
      img.src = game.img || placeholderImg;

      container.appendChild(div);
   });
};

// Chooses a random game for the ranodm game button
const randomGame = () => games[Math.floor(Math.random() * games.length)];

