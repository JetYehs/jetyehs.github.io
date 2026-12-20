const getById = (id) => document.getElementById(id);
const querySelectorAll = (selector) => document.querySelectorAll(selector);

document.addEventListener("DOMContentLoaded", () => {
   const loadingBar = getById("loading-bar");
   if (loadingBar) {
      loadingBar.style.width = "100%";
      setTimeout(() => {
         loadingBar.style.opacity = 0;
         setTimeout(() => (loadingBar.style.display = "none"), 500);
      }, 500);
   }

   getById("go-to-top-button")?.addEventListener("click", () => window.scroll({ top: 0, behavior: "smooth" }));

   // This shortens the heading to "Jet Yeh's" whenever the full title would wrap onto a second line
   const title = document.querySelector(".info .title");
   if (title) {
      const fullTitle = title.textContent;
      const fitTitle = () => {
         title.textContent = fullTitle;
         const wraps = title.getBoundingClientRect().height > parseFloat(getComputedStyle(title).lineHeight) * 1.5;
         title.textContent = wraps ? "Jet Yeh's" : fullTitle;
      };
      window.addEventListener("resize", fitTitle, { passive: true });
      document.fonts?.ready.then(fitTitle);
      fitTitle();
   }

   const progressIndicator = getById("progress");
   const updateProgress = () => {
      if (!progressIndicator) return;
      const { scrollTop, scrollHeight, clientHeight } = document.scrollingElement || document.documentElement;
      const scrollableHeight = scrollHeight - clientHeight;
      const scrollPercentage = scrollableHeight > 0 ? Math.round((scrollTop * 100) / scrollableHeight) : 0;
      progressIndicator.style.setProperty("--scroll-progress", `${scrollPercentage}%`);
   };
   window.addEventListener("scroll", updateProgress, { passive: true });
   window.addEventListener("resize", updateProgress, { passive: true });
   updateProgress();

   const categoryButtons = querySelectorAll(".selectable");
   // This looks the tiles up on each use, since the grid is built after the game list loads
   const gameElements = () => querySelectorAll(".gameDiv");
   let selectedCategory = "all";

   window.switchGame = (category) => {
      selectedCategory = category;
      categoryButtons.forEach((button) => {
         const isMatch = button.getAttribute("name") === selectedCategory;
         button.classList.toggle("selectedButton", isMatch);
         button.classList.toggle("selectButton", !isMatch);
      });
      gameElements().forEach((game) => (game.style.display = selectedCategory === "all" || game.classList.contains(selectedCategory) ? "" : "none"));
   };

   window.searchFunction = () => {
      const searchFilter = (getById("myinput")?.value || "").trim().toUpperCase();
      gameElements().forEach((game) => {
         const gameName = (game.getAttribute("name") || "").toUpperCase();
         game.style.display = gameName.includes(searchFilter) && (selectedCategory === "all" || game.classList.contains(selectedCategory)) ? "" : "none";
      });
   };

   // This builds the game grid, then applies any search or filter chosen while the list was loading
   const gameContainer = getById("game-container");
   if (gameContainer) renderGames(gameContainer).then(window.searchFunction);

   // This opens a random game from the Random Game button under the title
   const randomGameButton = getById("random-game-button");
   randomGameButton?.addEventListener("click", async () => {
      await gamesLoaded;
      location.href = randomGame().link;
   });
   // This hides the button while there are no games to pick from
   if (randomGameButton) gamesLoaded.then(() => (randomGameButton.hidden = !games.length)).catch(() => (randomGameButton.hidden = true));

   const [audioPlayer, playPauseIcon] = [getById("mySong"), getById("icon")];
   if (audioPlayer && playPauseIcon) {
      playPauseIcon.addEventListener("click", () => {
         audioPlayer.paused ? audioPlayer.play() : audioPlayer.pause();
         playPauseIcon.src = `assets/${audioPlayer.paused ? "play" : "pause"}.png`;
      });
   }

   window.switchGame("all");
});

async function fetchQuotes() {
   const quoteElement = getById("random-quote");
   if (!quoteElement) return;
   try {
      const quotes = await (await fetch("../assets/media/quotes.json")).json();
      const { quote, author } = quotes[Math.floor(Math.random() * quotes.length)] || {};
      const quoteText = quote ? `"${quote}" - ${author || "Unknown"}` : "No quotes found.";
      quoteElement.textContent = "";
      let charIndex = 0;
      const typewriterTimer = setInterval(() => {
         quoteElement.textContent += quoteText[charIndex++];
         if (charIndex >= quoteText.length) clearInterval(typewriterTimer);
      }, 50);
   } catch {
      quoteElement.textContent = "Error loading quote.";
   }
}

fetchQuotes();
