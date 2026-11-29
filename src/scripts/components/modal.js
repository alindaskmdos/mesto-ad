const handleEscape = (event) => {
  if (event.key !== "Escape") {
    return;
  }

  const openedModal = document.querySelector(".popup_is-opened");

  if (openedModal) {
    closeModalWindow(openedModal);
  }
};

export const openModalWindow = (modal) => {
  modal.classList.add("popup_is-opened");
  document.addEventListener("keyup", handleEscape);
};

export const closeModalWindow = (modal) => {
  modal.classList.remove("popup_is-opened");

  if (!document.querySelector(".popup_is-opened")) {
    document.removeEventListener("keyup", handleEscape);
  }
};

export const setCloseModalWindowEventListeners = (modal) => {
  const closeButton = modal.querySelector(".popup__close");

  closeButton.addEventListener("click", () => closeModalWindow(modal));
  modal.addEventListener("mousedown", (event) => {
    if (event.target === modal) {
      closeModalWindow(modal);
    }
  });
};
