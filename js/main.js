/* BLACK CUT — запись через WhatsApp.
   Всё остальное (меню, анимации, проверка формы, панель на телефоне) делают файлы из папки assets. */

/* ---------- НАСТРОЙКА: номер WhatsApp ----------
   Международный формат, только цифры, без «+». Например: 77011234567.
   Пока номер пустой, WhatsApp откроется с выбором, кому отправить сообщение. */
const WHATSAPP_NUMBER = '';

(function () {
  'use strict';
  const num = String(WHATSAPP_NUMBER).replace(/\D/g, '');
  const base = 'https://wa.me/' + num;

  // Ссылки с готовым текстом
  document.querySelectorAll('a[data-wa]').forEach((a) => {
    const text = a.getAttribute('data-wa');
    a.href = base + (text ? '?text=' + encodeURIComponent(text) : '');
  });

  // Форма записи: собираем сообщение в скрытое поле text, форма открывает wa.me
  const form = document.getElementById('bookingForm');
  if (!form) return;
  form.action = base;
  form.addEventListener('submit', () => {
    const v = (id) => (document.getElementById(id).value || '').trim();
    form.elements.text.value = [
      'Здравствуйте! Хочу записаться в BLACK CUT.',
      'Имя: ' + v('f-name'),
      'Услуга: ' + v('f-service'),
      'День: ' + v('f-date'),
      'Время: ' + v('f-time'),
    ].join('\n');
  });
})();
