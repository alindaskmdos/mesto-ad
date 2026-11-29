const definitionTemplate = document.getElementById(
  "popup-info-definition-template",
);
const userTemplate = document.getElementById(
  "popup-info-user-preview-template",
);

const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString("ru-RU", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const createDefinition = (term, description) => {
  const fragment = definitionTemplate.content.cloneNode(true);

  fragment.querySelector(".popup__info-term").textContent = term;
  fragment.querySelector(".popup__info-description").textContent = description;

  return fragment;
};

const createUserItem = (name) => {
  const fragment = userTemplate.content.cloneNode(true);

  fragment.querySelector(".popup__list-item").textContent = name;

  return fragment;
};

export const renderCardInfo = (modal, card) => {
  const infoList = modal.querySelector(".popup__info");
  const userList = modal.querySelector(".popup__list");
  const createdAt = formatDate(card.createdAt);

  infoList.replaceChildren(
    createDefinition("Описание:", card.name),
    createDefinition("Дата создания:", createdAt),
    createDefinition("Владелец:", card.owner.name),
    createDefinition("Количество лайков:", String(card.likes.length)),
  );

  const userNames =
    card.likes.length > 0
      ? card.likes.map((user) => user.name)
      : ["Нет лайков"];

  userList.replaceChildren(...userNames.map(createUserItem));
};
