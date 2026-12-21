/*
 * games.js
 *
 * This loads the game list from data/games.json and holds the functions that work with it.
 * Each game has:
 * name = the title shown under the tile, also used by search
 * link = the page the tile opens; games without one are placeholders that can't be clicked
 * categories = the rows a game appears in on the home page; see gameRows below
 * img = optional cover art; games without one show the placeholder image
 * featured = optional; games with this set to true are shown in the Featured row
 */

// These are the rows on the home page, in order. A row with no games in it isn't shown
const gameRows = [
   { title: "Featured", has: (game) => game.featured },
   { title: "New", has: (game) => game.categories?.includes("new") },
   { title: "Action", has: (game) => game.categories?.includes("action") },
   { title: "Shooter", has: (game) => game.categories?.includes("shooter") },
   { title: "Adventure", has: (game) => game.categories?.includes("adventure") },
   { title: "Platformer", has: (game) => game.categories?.includes("platformer") },
   { title: "Puzzle", has: (game) => game.categories?.includes("puzzle") },
   { title: "Sports", has: (game) => game.categories?.includes("sports") },
   { title: "Multiplayer", has: (game) => game.categories?.includes("multiplayer") },
];

// This holds every game once data/games.json has loaded
let games = [];
// This finishes once the list has loaded, so code can wait on it before using games
const gamesLoaded = fetch("/data/games.json")
   .then((response) => response.json())
   .then((list) => (games = list));

// This is shown for games without cover art, and for any cover that fails to load
const placeholderImg = "assets/place-holder.jpg";

// This leaves out placeholders, which have no page to open yet
const playableGames = () => games.filter((game) => game.link);

const setCover = (img, game) => {
   img.addEventListener("error", () => (img.src = placeholderImg), { once: true });
   img.src = game.img || placeholderImg;
};

// This fills a row with the given games as covers; games without a link only show their cover
const renderLine = (container, list) => {
   list.forEach((game) => {
      const card = document.createElement(game.link ? "a" : "div");
      card.className = "line-game";
      if (game.link) card.href = game.link;
      card.innerHTML = `<img alt="${game.name}">`;
      setCover(card.querySelector("img"), game);
      container.appendChild(card);
   });
};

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
      div.className = "column gameDiv";
      div.setAttribute("name", game.name);
      div.innerHTML = `<a${game.link ? ` href="${game.link}"` : ""}><div class="content"><img loading="lazy" alt="${game.name}"><h4>${game.name}</h4></div></a>`;

      setCover(div.querySelector("img"), game);

      container.appendChild(div);
   });
};

// This picks a random game for the Random Game button
const randomGame = () => {
   const playable = playableGames();
   return playable[Math.floor(Math.random() * playable.length)];
};

