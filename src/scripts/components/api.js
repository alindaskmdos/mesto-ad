const cohort = "apf-cohort-203";
const token = "6496526c-783d-4912-95b8-6a36324fdaa1";

const config = {
  baseUrl: `https://mesto.nomoreparties.co/v1/${cohort}`,
  headers: {
    authorization: token,
    "Content-Type": "application/json",
  },
};

const getResponseData = (response) => {
  return response.ok
    ? response.json()
    : Promise.reject(new Error(`Ошибка сервера: ${response.status}`));
};

const request = (path, options = {}) => {
  return fetch(`${config.baseUrl}${path}`, {
    ...options,
    headers: config.headers,
  }).then(getResponseData);
};

export const getUserInfo = () => request("/users/me");

export const getCardList = () => request("/cards");

export const setUserInfo = ({ name, about }) => {
  return request("/users/me", {
    method: "PATCH",
    body: JSON.stringify({ name, about }),
  });
};

export const setUserAvatar = (avatar) => {
  return request("/users/me/avatar", {
    method: "PATCH",
    body: JSON.stringify({ avatar }),
  });
};

export const addCard = ({ name, link }) => {
  return request("/cards", {
    method: "POST",
    body: JSON.stringify({ name, link }),
  });
};

export const deleteCardFromServer = (cardId) => {
  return request(`/cards/${cardId}`, { method: "DELETE" });
};

export const changeLikeCardStatus = (cardId, isLiked) => {
  return request(`/cards/likes/${cardId}`, {
    method: isLiked ? "DELETE" : "PUT",
  });
};
