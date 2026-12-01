(() => {
  const teaMenu = document.querySelector("#tea-menu");
  const openTeaMenu = document.querySelector("[data-open-tea-menu]");
  if (typeof teaMenu?.showModal === "function" && openTeaMenu) {
    openTeaMenu.addEventListener("click", () => {
      teaMenu.showModal();
      teaMenu.querySelector(".tea-menu-items").scrollTop = 0;
    });
    teaMenu.querySelector(".anniversary-program__close").addEventListener("click", () => teaMenu.close());
    teaMenu.addEventListener("click", (event) => {
      if (event.target === teaMenu) teaMenu.close();
    });
    openTeaMenu.hidden = false;
  }
})();
