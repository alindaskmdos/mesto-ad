const cardTemplate = document.getElementById("card-template");

export const updateCardLikes = (cardElement, likes, currentUserId) => {
  const likeButton = cardElement.querySelector(".card__like-button");
  const likeCount = cardElement.querySelector(".card__like-count");
  const isLiked = likes.some((user) => user._id === currentUserId);

  likeButton.classList.toggle("card__like-button_is-active", isLiked);
  likeButton.setAttribute("aria-pressed", String(isLiked));
  likeCount.textContent = likes.length;
};

export const setCardLikeLoading = (cardElement, isLoading) => {
  const likeButton = cardElement.querySelector(".card__like-button");

  likeButton.disabled = isLoading;
  likeButton.setAttribute("aria-busy", String(isLoading));
};

export const removeCard = (cardElement) => {
  cardElement.remove();
};

export const createCardElement = (
  card,
  { currentUserId, onImageClick, onLikeClick, onDeleteClick, onInfoClick },
) => {
  const cardElement = cardTemplate.content
    .querySelector(".card")
    .cloneNode(true);
  const cardImage = cardElement.querySelector(".card__image");
  const cardTitle = cardElement.querySelector(".card__title");
  const likeButton = cardElement.querySelector(".card__like-button");
  const deleteButton = cardElement.querySelector(
    ".card__control-button_type_delete",
  );
  const infoButton = cardElement.querySelector(
    ".card__control-button_type_info",
  );

  cardImage.src = card.link;
  cardImage.alt = card.name;
  cardTitle.textContent = card.name;
  updateCardLikes(cardElement, card.likes, currentUserId);

  cardImage.addEventListener("click", () => onImageClick(card));
  infoButton.addEventListener("click", () => onInfoClick(card._id));
  likeButton.addEventListener("click", () => {
    const isLiked = likeButton.classList.contains(
      "card__like-button_is-active",
    );

    onLikeClick(card._id, cardElement, isLiked);
  });

  if (card.owner._id === currentUserId) {
    deleteButton.addEventListener("click", () => {
      onDeleteClick(card._id, cardElement);
    });
  } else {
    deleteButton.remove();
  }

  return cardElement;
};
