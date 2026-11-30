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

const hasInvalidInput = (inputs) => {
  return inputs.some((input) => !input.validity.valid);
};

const disableSubmitButton = (submitButton, settings) => {
  submitButton.classList.add(settings.inactiveButtonClass);
  submitButton.disabled = true;
};

const enableSubmitButton = (submitButton, settings) => {
  submitButton.classList.remove(settings.inactiveButtonClass);
  submitButton.disabled = false;
};

export const toggleButtonState = (inputs, submitButton, settings) => {
  if (hasInvalidInput(inputs)) {
    disableSubmitButton(submitButton, settings);
  } else {
    enableSubmitButton(submitButton, settings);
  }
};

const setEventListeners = (form, settings) => {
  const inputs = Array.from(form.querySelectorAll(settings.inputSelector));
  const submitButton = form.querySelector(settings.submitButtonSelector);

  toggleButtonState(inputs, submitButton, settings);

  inputs.forEach((input) => {
    input.addEventListener("input", () => {
      checkInputValidity(form, input, settings);
      toggleButtonState(inputs, submitButton, settings);
    });
  });
};

export const clearValidation = (form, settings) => {
  form.querySelectorAll(settings.inputSelector).forEach((input) => {
    hideInputError(form, input, settings);
  });

  const submitButton = form.querySelector(settings.submitButtonSelector);

  disableSubmitButton(submitButton, settings);
};

export const enableValidation = (settings) => {
  document.querySelectorAll(settings.formSelector).forEach((form) => {
    form.setAttribute("novalidate", "");
    setEventListeners(form, settings);
  });
};
