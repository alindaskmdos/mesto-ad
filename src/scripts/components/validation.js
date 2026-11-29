const showInputError = (form, input, message, settings) => {
  const errorElement = form.querySelector(`#${input.id}-error`);

  input.classList.add(settings.inputErrorClass);
  errorElement.textContent = message;
  errorElement.classList.add(settings.errorClass);
};

const hideInputError = (form, input, settings) => {
  const errorElement = form.querySelector(`#${input.id}-error`);

  input.classList.remove(settings.inputErrorClass);
  errorElement.textContent = "";
  errorElement.classList.remove(settings.errorClass);
};

const checkInputValidity = (form, input, settings) => {
  if (input.validity.valid) {
    hideInputError(form, input, settings);
    return;
  }

  const hasCustomError =
    input.validity.patternMismatch || input.validity.valueMissing;
  const message =
    hasCustomError && input.dataset.errorMessage
      ? input.dataset.errorMessage
      : input.validationMessage;

  showInputError(form, input, message, settings);
};

const updateSubmitButton = (form, settings) => {
  const inputs = Array.from(form.querySelectorAll(settings.inputSelector));
  const submitButton = form.querySelector(settings.submitButtonSelector);
  const isInvalid = inputs.some((input) => !input.validity.valid);
  const isLoading = submitButton.getAttribute("aria-busy") === "true";

  submitButton.classList.toggle(settings.inactiveButtonClass, isInvalid);
  submitButton.disabled = isInvalid || isLoading;
};

export const clearValidation = (form, settings) => {
  form.querySelectorAll(settings.inputSelector).forEach((input) => {
    hideInputError(form, input, settings);
  });

  updateSubmitButton(form, settings);
};

export const enableValidation = (settings) => {
  document.querySelectorAll(settings.formSelector).forEach((form) => {
    form.setAttribute("novalidate", "");
    updateSubmitButton(form, settings);

    form.querySelectorAll(settings.inputSelector).forEach((input) => {
      input.addEventListener("input", () => {
        checkInputValidity(form, input, settings);
        updateSubmitButton(form, settings);
      });
    });
  });
};
