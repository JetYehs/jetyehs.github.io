/*
 * sidebar.js
 *
 * This adds the sidebar to a page. The script tag goes where the sidebar should appear, inside .wrapper:
 * <script src="/js/sidebar.js"></script>
 */

// In December the mascot wears a Christmas hat and the buttons get a little snow on top
const isChristmas = new Date().getMonth() === 11;
const mascot = isChristmas ? "/assets/icon-christmas.png" : "/assets/icon.png";
document.documentElement.classList.toggle("christmas", isChristmas);
if (isChristmas) document.head.append(Object.assign(document.createElement("script"), { src: "/js/snow.js" }));

document.currentScript.insertAdjacentHTML(
   "beforebegin",
   `<div class="sidebar">
      <h2>Jet Yeh's</h2>
      <ul>
         <li onclick="location.href = '/index.html'"><i class="fa-solid fa-house"></i> Home</li>
         <li onclick="location.href = '//github.com/JetYehs/jetyehs.github.io/issues/new?labels=bug&title=Bug%20Report&body=-%20**Describe%20the%20bug**%20A%20clear%20and%20concise%20description%20of%20what%20the%20bug%20is.%0A-%20**To%20Reproduce**%20Steps%20to%20reproduce%20the%20behavior%3A%0A%20%20%201.%20Go%20to%20...%0A%20%20%202.%20Click%20on%20...%0A%20%20%203.%20Scroll%20down%20to%20...%0A%20%20%204.%20See%20error%0A-%20**Expected%20behavior**%20A%20clear%20and%20concise%20description%20of%20what%20you%20expected%20to%20happen.%0A-%20**Screenshots**%20If%20applicable%2C%20add%20screenshots%20to%20help%20explain%20your%20problem.%0A-%20**Environment**%20(please%20complete%20the%20following%20information)%3A%0A%20%20%20-%20OS%3A%20%0A%20%20%20-%20Browser%3A%20%0A%20%20%20-%20Version%3A%20%0A-%20**Additional%20context**%20Add%20any%20other%20context%20about%20the%20problem%20here.'"><i class="fa-solid fa-bug"></i> Bug Report</li>
         <li onclick="location.href = '//github.com/JetYehs/jetyehs.github.io/issues/new?labels=game%20request&title=Game%20Request&body=-%20**Game%20Title**%3A%20The%20name%20of%20the%20game%20you%20would%20like%20to%20request.%0A-%20**Description**%3A%20Why%20do%20you%20want%20this%20game%3F%20What%20features%20or%20gameplay%20elements%20are%20important%3F%0A-%20**Source%20Code**%3A%20If%20available%2C%20please%20provide%20a%20link%20to%20the%20original%20game%20source%20code.%0A-%20**Additional%20Notes**%3A%20Any%20extra%20details%20or%20context%20about%20the%20request.'"><i class="fa-solid fa-ghost"></i> Game Request</li>
         <li onclick="location.href = '/pages/settings.html'"><i class="fa-solid fa-gear"></i> Settings</li>
      </ul>

      <div class="left-col">
         <img title="icon" src="${mascot}" width="199px" alt="Jet Yeh's mascot" />
      </div>
   </div>`,
);

// This highlights Settings on the settings page and Home everywhere else
document.querySelector(`.sidebar li[onclick*="${location.pathname.startsWith("/pages/settings") ? "settings" : "index"}.html"]`).classList.add("selectedButton");

document.addEventListener("DOMContentLoaded", () => {
   const sidebar = document.querySelector(".sidebar");
   sidebar.id ||= "sidebar";

   const toggle = document.createElement("button");
   Object.assign(toggle, { className: "sidebar-toggle", type: "button", innerHTML: '<i class="fa-solid fa-bars"></i>' });
   toggle.setAttribute("aria-controls", sidebar.id);

   const backdrop = document.createElement("div");
   backdrop.className = "sidebar-backdrop";

   document.body.append(toggle, backdrop);

   // This stops the page scrolling behind the open menu, and keeps the scrollbar's space so the page doesn't shift
   const lockScroll = (lock) => {
      const hasScrollbar = window.innerWidth > document.documentElement.clientWidth;
      document.documentElement.style.scrollbarGutter = lock && hasScrollbar ? "stable" : "";
      document.documentElement.classList.toggle("sidebar-open", lock);
   };

   // Unlocking while the menu slides shut cuts the slide off in Safari, so the page unlocks once the slide ends
   sidebar.addEventListener("transitionend", (event) => {
      if (event.propertyName === "transform" && !document.body.classList.contains("sidebar-open")) lockScroll(false);
   });

   const setOpen = (open) => {
      if (open) lockScroll(true);
      else if (getComputedStyle(sidebar).visibility === "hidden") lockScroll(false);
      document.body.classList.toggle("sidebar-open", open);
      toggle.setAttribute("aria-expanded", open);
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      toggle.querySelector("i").className = `fa-solid fa-${open ? "xmark" : "bars"}`;
   };

   toggle.addEventListener("click", () => setOpen(!document.body.classList.contains("sidebar-open")));
   backdrop.addEventListener("click", () => setOpen(false));
   sidebar.querySelectorAll("li").forEach((item) => item.addEventListener("click", () => setOpen(false)));
   document.addEventListener("keydown", (event) => event.key === "Escape" && setOpen(false));
   window.matchMedia("(min-width: 769px)").addEventListener("change", (event) => event.matches && setOpen(false));

   setOpen(false);
});
