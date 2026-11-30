import {
  addCard,
  changeLikeCardStatus,
  deleteCardFromServer,
  getCardList,
  getUserInfo,
  setUserAvatar,
  setUserInfo,
} from "./components/api.js";
import {
  createCardElement,
  removeCard,
  setCardLikeLoading,
  updateCardLikes,
} from "./components/card.js";
import { renderCardInfo } from "./components/card-info.js";
import {
  closeModalWindow,
  openModalWindow,
  setCloseModalWindowEventListeners,
} from "./components/modal.js";
import {
  clearValidation,
  enableValidation,
  toggleButtonState,
} from "./components/validation.js";

const validationSettings = {
  formSelector: ".popup__form",
  inputSelector: ".popup__input",
  submitButtonSelector: ".popup__button",
  inactiveButtonClass: "popup__button_disabled",
  inputErrorClass: "popup__input_type_error",
  errorClass: "popup__error_visible",
};

const cardList = document.querySelector(".places__list");
const profileTitle = document.querySelector(".profile__title");
const profileDescription = document.querySelector(".profile__description");
const profileAvatar = document.querySelector(".profile__image");
const editProfileButton = document.querySelector(".profile__edit-button");
const addCardButton = document.querySelector(".profile__add-button");

const profileModal = document.querySelector(".popup_type_edit");
const profileForm = profileModal.querySelector(".popup__form");
const profileNameInput = profileForm.elements["user-name"];
const profileAboutInput = profileForm.elements["user-description"];

const cardModal = document.querySelector(".popup_type_new-card");
const cardForm = cardModal.querySelector(".popup__form");
const cardNameInput = cardForm.elements["place-name"];
const cardLinkInput = cardForm.elements["place-link"];

const avatarModal = document.querySelector(".popup_type_edit-avatar");
const avatarForm = avatarModal.querySelector(".popup__form");
const avatarInput = avatarForm.elements["user-avatar"];

const imageModal = document.querySelector(".popup_type_image");
const previewImage = imageModal.querySelector(".popup__image");
const previewCaption = imageModal.querySelector(".popup__caption");
const infoModal = document.querySelector(".popup_type_info");
const deleteModal = document.querySelector(".popup_type_remove-card");
const confirmDeleteButton = deleteModal.querySelector(".popup__button");

let currentUserId = null;
let selectedCard = null;

const setButtonLoading = (button, isLoading, defaultText, loadingText) => {
  button.setAttribute("aria-busy", String(isLoading));
  button.textContent = isLoading ? loadingText : defaultText;
  button.disabled = isLoading;
};

const renderProfile = ({ name, about, avatar }) => {
  profileTitle.textContent = name;
  profileDescription.textContent = about;
  profileAvatar.style.backgroundImage = `url("${avatar}")`;
};

const openFormModal = (modal, form, reset = true) => {
  if (!currentUserId) {
    return;
  }

  const submitButton = form.querySelector(
    validationSettings.submitButtonSelector,
  );

  if (submitButton.getAttribute("aria-busy") === "true") {
    openModalWindow(modal);
    return;
  }

  if (reset) {
    form.reset();
  }

  clearValidation(form, validationSettings);
  openModalWindow(modal);
};

const handleImageClick = ({ name, link }) => {
  previewImage.src = link;
  previewImage.alt = name;
  previewCaption.textContent = name;
  openModalWindow(imageModal);
};

const handleLikeClick = async (cardId, cardElement, isLiked) => {
  setCardLikeLoading(cardElement, true);

  try {
    const updatedCard = await changeLikeCardStatus(cardId, isLiked);

    updateCardLikes(cardElement, updatedCard.likes, currentUserId);
  } catch (error) {
    console.error("Не удалось изменить лайк:", error);
  } finally {
    setCardLikeLoading(cardElement, false);
  }
};

const handleDeleteClick = (cardId, cardElement) => {
  selectedCard = { id: cardId, element: cardElement };
  openModalWindow(deleteModal);
};

const handleInfoClick = async (cardId) => {
  try {
    const cards = await getCardList();
    const card = cards.find((item) => item._id === cardId);

    if (card) {
      renderCardInfo(infoModal, card);
      openModalWindow(infoModal);
    }
  } catch (error) {
    console.error("Не удалось загрузить информацию о карточке:", error);
  }
};

const createCard = (card) => {
  return createCardElement(card, {
    currentUserId,
    onImageClick: handleImageClick,
    onLikeClick: handleLikeClick,
    onDeleteClick: handleDeleteClick,
    onInfoClick: handleInfoClick,
  });
};

const handleFormSubmit = async (
  event,
  { modal, request, onSuccess, loadingText = "Сохранение..." },
) => {
  event.preventDefault();

  const form = event.currentTarget;
  const submitButton = form.querySelector(
    validationSettings.submitButtonSelector,
  );
  const defaultText = submitButton.textContent.trim();
  const inputs = Array.from(
    form.querySelectorAll(validationSettings.inputSelector),
  );
  const disabledStates = inputs.map((input) => input.disabled);

  if (
    !currentUserId ||
    submitButton.disabled ||
    submitButton.getAttribute("aria-busy") === "true" ||
    !form.checkValidity()
  ) {
    return;
  }

  setButtonLoading(submitButton, true, defaultText, loadingText);
  inputs.forEach((input) => {
    input.disabled = true;
  });

  try {
    const result = await request();

    onSuccess(result);
    closeModalWindow(modal);
  } catch (error) {
    console.error("Не удалось сохранить форму:", error);
  } finally {
    inputs.forEach((input, index) => {
      input.disabled = disabledStates[index];
    });
    setButtonLoading(submitButton, false, defaultText, loadingText);
    toggleButtonState(inputs, submitButton, validationSettings);
  }
};

const handleDeleteConfirm = async () => {
  if (!selectedCard || confirmDeleteButton.disabled) {
    return;
  }

  // Фиксируем выбор: пользователь может открыть другую карточку во время запроса.
  const card = selectedCard;
  const defaultText = confirmDeleteButton.textContent;

  setButtonLoading(confirmDeleteButton, true, defaultText, "Удаление...");

  try {
    await deleteCardFromServer(card.id);
    removeCard(card.element);

    if (selectedCard === card) {
      selectedCard = null;
      closeModalWindow(deleteModal);
    }
  } catch (error) {
    console.error("Не удалось удалить карточку:", error);
  } finally {
    setButtonLoading(confirmDeleteButton, false, defaultText, "Удаление...");
  }
};

profileForm.addEventListener("submit", (event) => {
  handleFormSubmit(event, {
    modal: profileModal,
    request: () =>
      setUserInfo({
        name: profileNameInput.value,
        about: profileAboutInput.value,
      }),
    onSuccess: renderProfile,
  });
});

avatarForm.addEventListener("submit", (event) => {
  handleFormSubmit(event, {
    modal: avatarModal,
    request: () => setUserAvatar(avatarInput.value),
    onSuccess: renderProfile,
  });
});

cardForm.addEventListener("submit", (event) => {
  handleFormSubmit(event, {
    modal: cardModal,
    request: () =>
      addCard({
        name: cardNameInput.value,
        link: cardLinkInput.value,
      }),
    onSuccess: (card) => cardList.prepend(createCard(card)),
    loadingText: "Создание...",
  });
});

editProfileButton.addEventListener("click", () => {
  const submitButton = profileForm.querySelector(
    validationSettings.submitButtonSelector,
  );

  if (submitButton.getAttribute("aria-busy") !== "true") {
    profileNameInput.value = profileTitle.textContent;
    profileAboutInput.value = profileDescription.textContent;
  }

  openFormModal(profileModal, profileForm, false);
});

addCardButton.addEventListener("click", () =>
  openFormModal(cardModal, cardForm),
);
profileAvatar.addEventListener("click", () =>
  openFormModal(avatarModal, avatarForm),
);
profileAvatar.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    openFormModal(avatarModal, avatarForm);
  }
});
confirmDeleteButton.addEventListener("click", handleDeleteConfirm);

enableValidation(validationSettings);
document.querySelectorAll(".popup").forEach(setCloseModalWindowEventListeners);

Promise.all([getCardList(), getUserInfo()])
  .then(([cards, user]) => {
    currentUserId = user._id;
    renderProfile(user);
    cardList.append(...cards.map(createCard));
  })
  .catch((error) => {
    console.error("Не удалось загрузить профиль и карточки:", error);
  });
