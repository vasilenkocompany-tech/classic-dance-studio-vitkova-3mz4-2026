'use strict';

// Keyboard-accessible mobile navigation.
const menu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
if (menu && navigation) {
  const closeMenu = () => {
    navigation.classList.remove('is-open');
    menu.setAttribute('aria-expanded', 'false');
  };
  menu.addEventListener('click', () => {
    menu.setAttribute('aria-expanded', String(navigation.classList.toggle('is-open')));
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && navigation.classList.contains('is-open')) {
      closeMenu();
      menu.focus();
    }
  });
  navigation.addEventListener('click', event => {
    if (event.target.closest('a')) closeMenu();
  });
  document.addEventListener('click', event => {
    if (!navigation.contains(event.target) && !menu.contains(event.target)) closeMenu();
  });
  matchMedia('(min-width: 801px)').addEventListener('change', closeMenu);
}

const params = new URLSearchParams(location.search);
const filter = document.querySelector('#direction-filter');
if (filter) {
  const applyFilter = () => {
    let count = 0;
    document.querySelectorAll('.schedule-table tbody tr').forEach(row => {
      const show = !filter.value || [row.dataset.group, row.dataset.direction].includes(filter.value);
      row.hidden = !show;
      if (show) count++;
    });
    document.querySelector('#filter-status').textContent = 'Найдено занятий: ' + count;
  };
  const readFilter = () => {
    const selected = new URLSearchParams(location.search).get('direction');
    filter.value = [...filter.options].some(option => option.value === selected) ? selected : '';
    applyFilter();
  };
  filter.addEventListener('change', () => {
    const url = new URL(location.href);
    if (filter.value) url.searchParams.set('direction', filter.value);
    else url.searchParams.delete('direction');
    history.pushState(null, '', url);
    applyFilter();
  });
  window.addEventListener('popstate', readFilter);
  readFilter();
}

// Inline errors supplement HTML constraints; personal data never enters storage.
function prepareForm(form) {
  form.noValidate = true;
  form.querySelector('button[type="submit"]').disabled = false;
  const fields = [...form.elements].filter(field => field.matches('input,select,textarea'));
  const validate = field => {
    field.setCustomValidity('');
    if (field.type !== 'checkbox' && field.required && !field.value.trim()) {
      field.setCustomValidity('Заполните это поле. Одних пробелов недостаточно.');
    } else if (field.name === 'phone' && !/^[\s()+\d-]{7,25}$/.test(field.value)) {
      field.setCustomValidity('Укажите телефон цифрами; допустимы +, пробелы, скобки и дефис.');
    } else if (field.name === 'phone' && (field.value.replace(/\D/g, '').length < 7 || field.value.replace(/\D/g, '').length > 15)) {
      field.setCustomValidity('Укажите от 7 до 15 цифр номера телефона.');
    }
    return field.validity.valid;
  };
  const showError = field => {
    const error = document.getElementById(field.id + '-error');
    if (!error) return;
    let message = field.validationMessage;
    if (field.validity.valueMissing) message = field.type === 'checkbox' ? 'Подтвердите, что понимаете учебный характер записи.' : 'Заполните это поле.';
    if (field.validity.typeMismatch) message = 'Укажите электронную почту в формате name@example.com.';
    error.textContent = field.validity.valid ? '' : message;
    field.setAttribute('aria-invalid', String(!field.validity.valid));
  };
  fields.forEach(field => {
    const eventName = field.tagName === 'SELECT' || field.type === 'checkbox' ? 'change' : 'input';
    field.addEventListener(eventName, () => {
      validate(field);
      if (field.getAttribute('aria-invalid') === 'true') showError(field);
    });
    field.addEventListener('blur', () => { validate(field); showError(field); });
  });
  return () => {
    fields.forEach(field => { validate(field); showError(field); });
    const firstInvalid = fields.find(field => !field.validity.valid);
    if (firstInvalid) firstInvalid.focus();
    return !firstInvalid;
  };
}

const booking = document.querySelector('#bookingForm');
if (booking) {
  // New booking resets the demonstration; refreshing confirmation preserves it.
  try { sessionStorage.removeItem('classic-demo-confirmed'); } catch (_) {}
  const validateBooking = prepareForm(booking);
  const direction = params.get('direction');
  if ([...booking.elements.direction.options].some(option => option.value === direction)) booking.elements.direction.value = direction;
  const slot = params.get('time');
  if (slot && slot.length <= 80) booking.elements.time.value = slot;
  booking.addEventListener('submit', event => {
    event.preventDefault();
    if (!validateBooking()) return;
    try {
      sessionStorage.setItem('classic-demo-confirmed', 'yes');
      location.href = 'confirmation.html';
    } catch (_) {
      location.href = 'confirmation.html?demo=1';
    }
  });
}

const confirmation = document.querySelector('#confirm-title');
if (confirmation) {
  let confirmed = params.get('demo') === '1';
  try { confirmed ||= sessionStorage.getItem('classic-demo-confirmed') === 'yes'; } catch (_) {}
  document.querySelector('.success-mark').hidden = !confirmed;
  if (confirmed) {
    document.querySelector('.success-mark').setAttribute('aria-hidden', 'true');
    confirmation.textContent = 'Тестовая запись завершена';
    document.querySelector('#confirm-message').textContent = 'Спасибо! Вы завершили демонстрационный сценарий записи.';
    document.querySelector('#confirm-detail').textContent = 'Контактные данные не отправлялись. Реальное занятие не забронировано.';
  }
}

const contactForm = document.querySelector('#contactForm');
if (contactForm) {
  const validateContact = prepareForm(contactForm);
  contactForm.addEventListener('submit', event => {
    event.preventDefault();
    if (!validateContact()) return;
    contactForm.reset();
    contactForm.querySelectorAll('[aria-invalid]').forEach(field => field.removeAttribute('aria-invalid'));
    contactForm.querySelectorAll('.field-error').forEach(error => { error.textContent = ''; });
    document.querySelector('#contact-status').textContent = 'Тестовое сообщение обработано. Данные не отправлялись.';
  });
}
