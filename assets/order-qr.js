(function () {
  var root = document.querySelector('[data-qr-order]');
  if (!root) return;

  var lines = root.querySelector('[data-qr-lines]');
  var total = root.querySelector('[data-qr-total]');
  var checkout = root.querySelector('[data-qr-checkout]');
  var note = root.querySelector('[data-qr-note]');
  var items = {};

  function rupiah(value) {
    return 'Rp' + value.toLocaleString('id-ID');
  }

  function render() {
    var keys = Object.keys(items);
    var sum = 0;
    lines.innerHTML = '';

    if (!keys.length) {
      var empty = document.createElement('div');
      empty.className = 'qr-empty';
      empty.textContent = 'Belum ada item dipilih.';
      lines.appendChild(empty);
    }

    keys.forEach(function (name) {
      var item = items[name];
      var subtotal = item.qty * item.price;
      sum += subtotal;
      var row = document.createElement('div');
      row.className = 'qr-cart-line';
      var label = document.createElement('span');
      label.textContent = item.qty + 'x ' + name;
      var value = document.createElement('span');
      value.textContent = rupiah(subtotal);
      row.appendChild(label);
      row.appendChild(value);
      lines.appendChild(row);
    });

    total.textContent = rupiah(sum);

    var message = 'Pesanan baru - ' + root.getAttribute('data-context') + '\n';
    keys.forEach(function (name) {
      var item = items[name];
      message += item.qty + 'x ' + name + ' - ' + rupiah(item.qty * item.price) + '\n';
    });
    message += '\nTotal: ' + rupiah(sum);
    if (note && note.value.trim()) message += '\nCatatan: ' + note.value.trim();
    checkout.href = 'https://wa.me/6289687163314?text=' + encodeURIComponent(message);
    checkout.setAttribute('aria-disabled', keys.length ? 'false' : 'true');
  }

  root.querySelectorAll('[data-qr-add]').forEach(function (button) {
    button.addEventListener('click', function () {
      var name = button.getAttribute('data-name');
      var price = parseInt(button.getAttribute('data-price'), 10);
      if (!items[name]) items[name] = { qty: 0, price: price };
      items[name].qty += 1;
      render();
    });
  });

  if (note) note.addEventListener('input', render);
  render();
})();
