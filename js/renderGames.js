const container = document.getElementById("game-container");

if (container && Array.isArray(games)) {
   games.forEach((game) => {
      const div = document.createElement("div");
      div.className = `column gameDiv ${game.classes}`;
      div.setAttribute("name", game.name);
      div.innerHTML = `<a href="${game.link}"><div class="content"><img loading="lazy" src="${game.img}" alt="${game.name}"><h4>${game.name}</h4></div></a>`;
      container.appendChild(div);
   });
}
