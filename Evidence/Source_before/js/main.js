'use strict';
const menu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
if (menu && navigation) {
  const closeMenu = () => { navigation.classList.remove('is-open'); menu.setAttribute('aria-expanded', 'false'); };
  menu.addEventListener('click', () => { const open = navigation.classList.toggle('is-open'); menu.setAttribute('aria-expanded', String(open)); });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeMenu(); });
  navigation.addEventListener('click', (event) => { if (event.target.closest('a')) closeMenu(); });
}
const params = new URLSearchParams(location.search);
const filter = document.querySelector('#direction-filter');
if (filter) {
  const selected = params.get('direction');
  if ([...filter.options].some(option => option.value === selected)) filter.value = selected;
  const applyFilter = () => {
    let count = 0;
    document.querySelectorAll('.schedule-table tbody tr').forEach(row => {
      const show = !filter.value || [row.dataset.group, row.dataset.direction].includes(filter.value);
      row.hidden = !show;
      if (show) count++;
    });
    document.querySelector('#filter-status').textContent = `Найдено занятий: ${count}`;
  };
  filter.addEventListener('change', applyFilter);
  applyFilter();
}
const booking = document.querySelector('#bookingForm');
if (booking) {
  booking.querySelector('button[type="submit"]').disabled = false;
  const direction = booking.elements.direction;
  const value = params.get('direction');
  if ([...direction.options].some(option => option.value === value)) direction.value = value;
  const slot = params.get('time');
  if (slot && slot.length <= 80) booking.elements.time.value = slot;
  const phone = booking.elements.phone;
  phone.addEventListener('input', () => phone.setCustomValidity(''));
  booking.addEventListener('submit', event => {
    event.preventDefault();
    if (phone.value.replace(/\D/g,'').length < 7) { phone.setCustomValidity('Введите не менее семи цифр.'); phone.reportValidity(); return; }
    if (!booking.reportValidity()) return;
    // Store only a non-personal success flag; no network submission.
    try { sessionStorage.setItem('classic-demo-confirmed','yes'); location.href = 'confirmation.html'; }
    catch (_) { location.href = 'confirmation.html?demo=1'; }
  });
}
const confirmation = document.querySelector('#confirm-title');
if (confirmation) {
  let confirmed = params.get('demo') === '1';
  try { confirmed ||= sessionStorage.getItem('classic-demo-confirmed') === 'yes'; sessionStorage.removeItem('classic-demo-confirmed'); } catch (_) {}
  document.querySelector('.success-mark').hidden = !confirmed;
  if (confirmed) {
    confirmation.textContent = 'Пробное занятие подтверждено';
    document.querySelector('#confirm-message').textContent = 'Спасибо! Вы завершили демонстрационный сценарий записи.';
    document.querySelector('#confirm-detail').textContent = 'Тестовая запись оформлена. Контактные данные не отправлялись.';
  }
}
const contactForm = document.querySelector('#contactForm');
if (contactForm) {
  contactForm.querySelector('button[type="submit"]').disabled = false;
  contactForm.addEventListener('submit', event => {
  event.preventDefault();
  if (!contactForm.reportValidity()) return;
  contactForm.reset();
  document.querySelector('#contact-status').textContent = 'Тестовое сообщение обработано. Данные не отправлялись.';
  });
}
