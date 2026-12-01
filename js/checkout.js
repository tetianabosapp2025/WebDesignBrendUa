/* БрендUa — перевірка й формування замовлення на стороні браузера. */
(function () {
  'use strict';
  Shop.ready.then(() => {
  const root = document.getElementById('checkout-root');
  if (!root || !window.Shop) return;
  const SHIP_FEE = 80; // Орієнтовна вартість; не тариф перевізника.
  const PROMO_KEY = 'brendua_checkout_promo';
  const PROMO = 'BREND10'; // Код знижки, узгоджений з кошиком.
  // Formspree → Forms → BrendUa Orders → копіюйте лише Form ID з адреси /f/xxxxxxxx.
  // Цей ID — публічний ідентифікатор форми, не пароль і не секретний API-ключ.
  const ORDER_FORM_ID = 'mgakgvvd';
  const money = (n) => Shop.price(n);
  const currentPromo = () => { try { return sessionStorage.getItem(PROMO_KEY) === PROMO; } catch (e) { return false; } };
  const items = () => Shop.cart();
  const product = (id) => Shop.product(id);
  const subtotal = () => Shop.total();
  const discount = () => currentPromo() ? Math.round(subtotal() * .1) : 0;
  const total = () => subtotal() - discount() + SHIP_FEE;
  // Як у формі «Контакти»: окрема підказка під кожним полем + aria-invalid.
  const formFields = (id, label, type, attrs) => '<label for="' + id + '" class="checkout-label">' + label + '<span aria-hidden="true"> *</span></label>' +
      '<input id="' + id + '" name="' + id + '" type="' + type + '" class="checkout-input" required aria-invalid="false" aria-describedby="' + id + '-error" ' + attrs + '>' +
      '<p id="' + id + '-error" class="checkout-field-error" aria-live="polite" hidden></p>';

  function draw() {
    const list = items();
    if (!list.length) {
      root.innerHTML = '<div class="checkout-card text-center"><h2 class="text-xl font-bold text-gray-900">Кошик порожній</h2><p class="mt-2 text-gray-600">Спочатку додайте товари до кошика.</p><a href="catalog.html" class="checkout-link-button">Перейти до каталогу</a></div>';
      return;
    }
    if (list.some(i => !i.size)) {
      root.innerHTML = '<div class="checkout-card text-center"><h2 class="text-xl font-bold text-gray-900">Оберіть розміри товарів</h2><p class="mt-2 text-gray-600">Перед оформленням замовлення необхідно вказати розмір для кожної речі.</p><a class="checkout-link-button" href="cart.html">Повернутися до кошика</a></div>';
      return;
    }
    // Імена, ціни та зображення беруться лише із фіксованого каталогу товарів.
    const lines = list.map(i => {
      const p = product(i.id);
      return '<li class="checkout-order-item">' +
        '<img src="' + p.image + '" alt="" class="checkout-order-photo" loading="lazy">' +
        '<div class="min-w-0 flex-1"><p class="font-semibold text-gray-900">' + p.name + '</p>' +
        '<p class="text-sm text-gray-500">Розмір: ' + i.size + ' · ' + i.qty + ' шт.</p></div>' +
        '<span class="font-semibold text-gray-900 whitespace-nowrap">' + money(p.price * i.qty) + '</span></li>';
    }).join('');
    root.innerHTML = `
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div class="lg:col-span-2">
          <form id="checkout-form" class="space-y-6" novalidate>
            <section class="checkout-card" aria-labelledby="contact-heading">
              <div class="checkout-step-heading"><span class="checkout-step-number" aria-hidden="true">1</span><h2 id="contact-heading" class="text-xl font-bold text-gray-900">Контактні дані</h2></div>
              <div class="checkout-fields">
                <div>${formFields('first-name', "Ім’я", 'text', 'autocomplete="given-name" maxlength="60" placeholder="Ваше ім’я"')}</div>
                <div>${formFields('last-name', 'Прізвище', 'text', 'autocomplete="family-name" maxlength="60" placeholder="Ваше прізвище"')}</div>
                <div>${formFields('phone', 'Номер телефону', 'tel', 'autocomplete="tel" inputmode="tel" maxlength="25" placeholder="+380 XX XXX XX XX"')}</div>
                <div>${formFields('email', 'Email', 'email', 'autocomplete="email" maxlength="120" placeholder="name@example.com"')}</div>
              </div>
            </section>
            <section class="checkout-card" aria-labelledby="shipping-heading">
              <div class="checkout-step-heading"><span class="checkout-step-number" aria-hidden="true">2</span><h2 id="shipping-heading" class="text-xl font-bold text-gray-900">Доставка</h2></div>
              <fieldset>
                <legend class="checkout-label mb-2">Спосіб доставки</legend>
                <div class="checkout-choices">
                  <label class="checkout-choice"><input type="radio" name="shipping" value="branch" checked><span><strong>Поштою</strong><small>До поштового відділення</small></span></label>
                  <label class="checkout-choice"><input type="radio" name="shipping" value="courier"><span><strong>Кур’єром за адресою</strong><small>За вказаною адресою</small></span></label>
                </div>
              </fieldset>
              <div class="mt-5"><label for="city" class="checkout-label">Місто <span aria-hidden="true">*</span></label><input id="city" name="city" class="checkout-input" autocomplete="address-level2" maxlength="100" placeholder="Наприклад, Львів" required aria-invalid="false" aria-describedby="city-error"><p id="city-error" class="checkout-field-error" aria-live="polite" hidden></p></div>
              <div id="branch-wrap" class="mt-4"><label for="branch" class="checkout-label">Номер поштового відділення <span aria-hidden="true">*</span></label><input id="branch" name="branch" class="checkout-input" maxlength="120" placeholder="Наприклад, відділення №5" required aria-invalid="false" aria-describedby="branch-error"><p id="branch-error" class="checkout-field-error" aria-live="polite" hidden></p></div>
              <div id="courier-wrap" class="mt-4" hidden><label for="address" class="checkout-label">Вулиця, будинок, квартира <span aria-hidden="true">*</span></label><input id="address" name="address" class="checkout-input" autocomplete="street-address" maxlength="180" placeholder="Вулиця, будинок, квартира" aria-invalid="false" aria-describedby="address-error"><p id="address-error" class="checkout-field-error" aria-live="polite" hidden></p></div>
              <p class="text-xs text-gray-500 mt-3">Орієнтовна доставка — 80 грн, незалежно від вибраного способу.</p>
            </section>
            <section class="checkout-card" aria-labelledby="payment-heading">
              <div class="checkout-step-heading"><span class="checkout-step-number" aria-hidden="true">3</span><h2 id="payment-heading" class="text-xl font-bold text-gray-900">Оплата</h2></div>
              <fieldset>
                <legend class="checkout-label mb-2">Спосіб оплати</legend>
                <div class="checkout-choices">
                  <label class="checkout-choice"><input type="radio" name="payment" value="on-delivery" checked><span><strong>При отриманні</strong><small>Оплата під час отримання</small></span></label>
                  <label class="checkout-choice"><input type="radio" name="payment" value="bank"><span><strong>За реквізитами</strong><small>Реквізити уточнюються окремо</small></span></label>
                </div>
              </fieldset>
              <div class="mt-5"><label for="comment" class="checkout-label">Коментар до замовлення (необов’язково)</label><textarea id="comment" name="comment" rows="3" maxlength="500" class="checkout-input" placeholder="Додаткова інформація"></textarea></div>
              <label class="checkout-confirm"><input type="checkbox" id="checkout-agree" required aria-invalid="false" aria-describedby="checkout-agree-error"><span>Підтверджую правильність даних і погоджуюся на їх передавання для обробки замовлення <span aria-hidden="true">*</span></span></label><p id="checkout-agree-error" class="checkout-field-error" aria-live="polite" hidden></p>
              <p id="checkout-error" class="checkout-error" role="alert" aria-live="assertive" hidden></p>
              <button type="submit" class="checkout-submit">Підтвердити замовлення</button>
              <p class="text-xs text-gray-500 mt-2">Після підтвердження контактні дані та склад замовлення надсилаються продавцю через сервіс обробки форм. Онлайн-оплата на сайті не проводиться.</p>
              <a class="checkout-back" href="cart.html">Повернутися до кошика</a>
            </section>
          </form>
        </div>
        <aside class="checkout-card lg:sticky lg:top-28" aria-labelledby="checkout-summary-title">
          <h2 id="checkout-summary-title" class="text-xl font-bold text-gray-900">Ваше замовлення</h2>
          <ul class="space-y-3 mt-5">${lines}</ul>
          <dl class="checkout-totals">
            <div><dt>Товарів</dt><dd>${Shop.count()}</dd></div>
            <div><dt>Сума товарів</dt><dd>${money(subtotal())}</dd></div>
            ${discount() ? `<div><dt>Знижка (BREND10)</dt><dd>−${money(discount())}</dd></div>` : ''}
            <div><dt>Доставка</dt><dd>${money(SHIP_FEE)}</dd></div>
            <div class="checkout-grand"><dt>Разом</dt><dd>${money(total())}</dd></div>
          </dl>
          <p class="text-xs text-gray-500 mt-3">Вартість доставки орієнтовна.</p>
        </aside>
      </div>`;
    bind();
  }

  function bind() {
    const form = document.getElementById('checkout-form');
    const shipping = form.elements.shipping;
    const branchWrap = document.getElementById('branch-wrap');
    const courierWrap = document.getElementById('courier-wrap');
    const branch = document.getElementById('branch');
    const address = document.getElementById('address');
    const agreement = document.getElementById('checkout-agree');
    const err = document.getElementById('checkout-error');
    const fields = ['first-name', 'last-name', 'phone', 'email', 'city', 'branch', 'address'].map(id => document.getElementById(id));

    // Ті самі принципи, що на сторінці «Контакти»: RegEx, підказки, aria-invalid.
    const namePattern = /^(?=.{2,60}$)\p{L}[\p{L}'’ -]*\p{L}$/u;
    const cityPattern = /^(?=.{2,100}$)\p{L}[\p{L}'’ .-]*\p{L}$/u;
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const deliveryPattern = /^(?=.*[\p{L}\p{N}])[\p{L}\p{N}№.,\/\-'’–\s]{2,180}$/u;

    function setMessage(control, message) {
      const messageNode = document.getElementById(control.id + '-error');
      const hasError = Boolean(message);
      control.setAttribute('aria-invalid', String(hasError));
      control.classList.toggle('is-invalid', hasError);
      control.classList.toggle('is-valid', !hasError && Boolean(control.value.trim()));
      if (messageNode) {
        messageNode.textContent = message;
        messageNode.hidden = !hasError;
      }
    }

    function validateField(control) {
      if (!control || control.disabled) return true;
      const value = control.value.trim();
      let message = '';
      if (!value) {
        message = 'Це поле обов’язкове для заповнення.';
      } else if (control.id === 'first-name' || control.id === 'last-name') {
        if (!namePattern.test(value)) message = 'Введіть коректне ім’я або прізвище (2–60 літер).';
      } else if (control.id === 'email') {
        if (!emailPattern.test(value)) message = 'Введіть коректний email, наприклад name@example.com.';
      } else if (control.id === 'phone') {
        const compact = value.replace(/[\s()\-]/g, '');
        if (!/^\+?[\d\s()\-]+$/.test(value) || !/^(?:\+380\d{9}|0\d{9})$/.test(compact)) {
          message = 'Вкажіть український номер: +380XXXXXXXXX або 0XXXXXXXXX.';
        }
      } else if (control.id === 'city') {
        if (!cityPattern.test(value)) message = 'Введіть назву міста (мінімум 2 літери).';
      } else if (control.id === 'branch' || control.id === 'address') {
        if (value.length < 2 || !deliveryPattern.test(value)) {
          message = 'Введіть коректну адресу або номер поштового відділення (мінімум 2 символи).';
        }
      }
      setMessage(control, message);
      return !message;
    }

    function validateAgreement() {
      const messageNode = document.getElementById('checkout-agree-error');
      const valid = agreement.checked;
      agreement.setAttribute('aria-invalid', String(!valid));
      messageNode.textContent = valid ? '' : 'Підтвердьте правильність введених даних.';
      messageNode.hidden = valid;
      return valid;
    }

    function shippingChanged() {
      const courier = shipping.value === 'courier';
      branchWrap.hidden = courier;
      courierWrap.hidden = !courier;
      branch.required = !courier;
      address.required = courier;
      branch.disabled = courier;
      address.disabled = !courier;
      // При зміні способу доставки приховуємо помилку неактивного поля.
      setMessage(courier ? branch : address, '');
      err.hidden = true;
    }
    form.querySelectorAll('[name="shipping"]').forEach(r => r.addEventListener('change', shippingChanged));
    shippingChanged();

    fields.forEach(field => {
      field.addEventListener('input', () => {
        validateField(field);
        err.hidden = true;
      });
      field.addEventListener('blur', () => validateField(field));
    });
    agreement.addEventListener('change', () => {
      validateAgreement();
      err.hidden = true;
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitButton = form.querySelector('button[type="submit"]');
      if (submitButton.disabled) return; // Захист від подвійного надсилання.
      err.hidden = true;
      const selectedDelivery = shipping.value === 'courier' ? address : branch;
      const controls = [...fields.slice(0, 5), selectedDelivery];
      const failed = controls.filter(field => !validateField(field));
      const agreeValid = validateAgreement();
      if (failed.length || !agreeValid) {
        err.textContent = 'Перевірте позначені поля та виправте помилки.';
        err.hidden = false;
        (failed[0] || agreement).focus();
        return;
      }
      const currentItems = items();
      if (!currentItems.length || currentItems.some(i => !i.size)) {
        root.innerHTML = '<div class="checkout-card text-center"><h2 class="text-xl font-bold text-gray-900">Перевірте кошик</h2><p class="mt-2 text-gray-600">Кошик порожній або товар не має обраного розміру.</p><a href="cart.html" class="checkout-link-button">Повернутися до кошика</a></div>';
        return;
      }
      if (!/^[a-z0-9]{7,30}$/i.test(ORDER_FORM_ID)) {
        err.textContent = 'Надсилання замовлень поки не налаштоване. Потрібно додати Form ID.';
        err.hidden = false;
        return;
      }

      const value = (id) => document.getElementById(id).value.trim();
      const courier = shipping.value === 'courier';
      const orderTotal = total();
      const orderCount = Shop.count();
      const orderDetails = currentItems.map((item) => {
        const entry = product(item.id);
        return `${entry.name} | розмір ${item.size} | ${item.qty} шт. × ${money(entry.price)} = ${money(entry.price * item.qty)}`;
      }).join('\n');
      const selectedPayment = form.querySelector('input[name="payment"]:checked');
      const payload = {
        _subject: 'Нове замовлення — БрендUa',
        name: value('first-name') + ' ' + value('last-name'),
        email: value('email'),
        phone: value('phone'),
        'Спосіб доставки': courier ? 'Кур’єром за адресою' : 'Поштою до відділення',
        'Місто': value('city'),
        'Адреса / відділення': courier ? value('address') : value('branch'),
        'Спосіб оплати': selectedPayment && selectedPayment.value === 'bank' ? 'За реквізитами' : 'При отриманні',
        'Коментар': value('comment') || 'Немає',
        'Товари та розміри': orderDetails,
        'Кількість одиниць': String(orderCount),
        'Вартість товарів': money(subtotal()),
        'Знижка': money(discount()),
        'Доставка': money(SHIP_FEE) + ' (орієнтовно)',
        'Підсумкова сума': money(orderTotal)
      };

      submitButton.disabled = true;
      submitButton.textContent = 'Надсилання…';
      submitButton.setAttribute('aria-busy', 'true');
      try {
        const response = await fetch('https://formspree.io/f/' + ORDER_FORM_ID, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload)
        });
        if (!response.ok) throw new Error('Помилка надсилання: HTTP ' + response.status);

        // Лише після підтвердження прийняття заявки очищаємо кошик.
        Shop.clear();
        try { sessionStorage.removeItem(PROMO_KEY); } catch (storageError) { /* без сховища */ }
        root.innerHTML = '<section class="checkout-card text-center checkout-success"><div class="checkout-success-icon" aria-hidden="true">✓</div>' +
          '<h2 class="text-2xl font-bold text-gray-900 mt-4">Замовлення надіслано</h2>' +
          '<p class="text-gray-600 mt-3">Товарів: <strong>' + orderCount + '</strong>.</p>' +
          '<p class="text-gray-600 mt-2">Сума: <strong>' + money(orderTotal) + '</strong>.</p>' +
          '<p class="text-sm text-gray-500 mt-4">Заявку прийнято. Оплату на сайті не здійснено.</p>' +
          '<a href="catalog.html" class="checkout-link-button">Повернутися до покупок</a></section>';
        window.scrollTo({ top: 0, behavior: 'auto' });
      } catch (sendError) {
        // Дані залишаються у формі, а товари — у кошику: можна спробувати ще раз.
        err.textContent = 'Не вдалося надіслати замовлення. Перевірте з’єднання або налаштування форми й повторіть спробу. Кошик збережено.';
        err.hidden = false;
        err.focus?.();
      } finally {
        if (document.getElementById('checkout-form') === form) {
          submitButton.disabled = false;
          submitButton.textContent = 'Підтвердити замовлення';
          submitButton.removeAttribute('aria-busy');
        }
      }
    });
  }
  draw();
  window.addEventListener('cart:change', () => { if (document.getElementById('checkout-form')) draw(); });
  }).catch(() => {});
})();
