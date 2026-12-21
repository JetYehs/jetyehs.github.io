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

   // This sets up one row's arrows: each shows only while there are more games on its side, and fades in and out
   const setupLine = (track, leftArrow, rightArrow) => {
      // This is where the row is heading while it scrolls, so quick clicks add up instead of being lost
      let target = null;
      const updateArrows = () => {
         const { scrollLeft, clientWidth, scrollWidth } = track;
         leftArrow.hidden = scrollLeft <= 1;
         rightArrow.hidden = scrollLeft + clientWidth >= scrollWidth - 1;
         if (target !== null && Math.abs(scrollLeft - target) <= 1) target = null;
      };
      // This scrolls by as many whole games as fit in the part of the row that isn't under the sidebar
      const scrollGames = (direction) => {
         if (track.children.length < 2) return;
         const step = track.children[1].offsetLeft - track.children[0].offsetLeft;
         const distance = step * Math.max(1, Math.floor(track.parentElement.clientWidth / step));
         const end = track.scrollWidth - track.clientWidth;
         target = Math.min(end, Math.max(0, (target ?? track.scrollLeft) + direction * distance));
         track.scrollTo({ left: target, behavior: "smooth" });
      };
      // This forgets the target when the row is scrolled by hand
      ["wheel", "touchstart"].forEach((type) => track.addEventListener(type, () => (target = null), { passive: true }));
      leftArrow.addEventListener("click", () => scrollGames(-1));
      rightArrow.addEventListener("click", () => scrollGames(1));
      track.addEventListener("scroll", updateArrows, { passive: true });
      window.addEventListener("resize", updateArrows, { passive: true });
      updateArrows();
   };

   // This builds every row from the template
   const gameLines = getById("game-lines");
   const lineTemplate = getById("game-line-template");
   if (gameLines && lineTemplate) {
      gamesLoaded
         .catch(() => {})
         .then(() => {
            gameRows.forEach((row) => {
               const list = games.filter(row.has);
               if (!list.length) return;
               const section = lineTemplate.content.firstElementChild.cloneNode(true);
               section.querySelector("h2").textContent = row.title;
               const track = section.querySelector(".game-line-track");
               renderLine(track, list);
               gameLines.appendChild(section);
               setupLine(track, ...section.querySelectorAll(".line-arrow"));
            });
         });
   }

   // This is the search: clicking the bar spreads the games across the blurred page, and typing filters them
   const searchInput = getById("search-input");
   const mainContent = document.querySelector(".main_content");
   const searchResults = document.querySelector(".search-results");
   const gameContainer = getById("game-container");
   const noResults = getById("no-results");
   const searchOverlay = document.querySelector(".search-overlay");
   const gameElements = () => querySelectorAll(".gameDiv");
   const searchGames = () => {
      const searchFilter = searchInput.value.trim().toUpperCase();
      let matches = 0;
      gameElements().forEach((game) => {
         const isMatch = (game.getAttribute("name") || "").toUpperCase().includes(searchFilter);
         game.style.display = isMatch ? "" : "none";
         if (isMatch) matches++;
      });
      noResults.hidden = !gameElements().length || matches > 0;
   };
   // This is how far down the home page was when the search opened, so closing it goes back to the same spot
   let homeScroll = 0;
   const setSearchOpen = (open) => {
      if (open === document.body.classList.contains("search-open")) return;
      if (open) {
         homeScroll = window.scrollY;
         // This keeps the scrollbar's space even if the results are too few to scroll, so nothing shifts
         const hasScrollbar = window.innerWidth > document.documentElement.clientWidth;
         document.documentElement.style.scrollbarGutter = hasScrollbar ? "stable" : "";
         mainContent.style.setProperty("--frozen-top", `${-homeScroll}px`);
         document.body.classList.add("search-open");
         window.scrollTo({ top: 0, behavior: "instant" });
         searchInput.focus();
      } else {
         document.body.classList.remove("search-open");
         mainContent.style.removeProperty("--frozen-top");
         window.scrollTo({ top: homeScroll, behavior: "instant" });
         document.documentElement.style.scrollbarGutter = "";
         searchInput.blur();
      }
   };
   if (searchInput && gameContainer) {
      renderGames(gameContainer).then(searchGames);
      searchInput.addEventListener("focus", () => setSearchOpen(true));
      // This filters the grid as the user types, starting again from the top of the results
      searchInput.addEventListener("input", () => {
         searchGames();
         window.scrollTo({ top: 0, behavior: "instant" });
      });
      document.querySelector(".search-close").addEventListener("click", () => setSearchOpen(false));
      // This closes the search when the blurred page around the games is clicked
      searchOverlay.addEventListener("click", () => setSearchOpen(false));
      searchResults.addEventListener("click", (event) => !event.target.closest(".gameDiv") && setSearchOpen(false));
      document.addEventListener("keydown", (event) => event.key === "Escape" && setSearchOpen(false));
   }

   // This opens a random game from the dice button next to the search bar
   const randomGameButton = getById("random-game-button");
   randomGameButton?.addEventListener("click", async () => {
      await gamesLoaded;
      location.href = randomGame().link;
   });
   // This hides the button while there are no games to pick from
   if (randomGameButton) gamesLoaded.then(() => (randomGameButton.hidden = !playableGames().length)).catch(() => (randomGameButton.hidden = true));
});
