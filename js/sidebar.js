document.addEventListener("DOMContentLoaded", () => {
   const sidebar = document.querySelector(".sidebar");
   if (!sidebar) return;
   sidebar.id ||= "sidebar";

   const toggle = document.createElement("button");
   Object.assign(toggle, { className: "sidebar-toggle", type: "button", innerHTML: '<i class="fa-solid fa-bars"></i>' });
   toggle.setAttribute("aria-controls", sidebar.id);

   const backdrop = document.createElement("div");
   backdrop.className = "sidebar-backdrop";

   document.body.append(toggle, backdrop);

   const setOpen = (open) => {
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
