const MAX = 12; // personas máx. por grupo
const tours = {};
document.querySelectorAll('.tour-card').forEach(card => {
    const { id, nombre, precio } = card.dataset;
    tours[id] = { nombre, precio: Number(precio) };
    card.querySelector('.add').addEventListener('click', () => {
        cambiar(id, 1);
        dialogo.showModal();
    });
    card.querySelector('.remove').addEventListener('click', () => {
        delete carrito[id];
        render();
    });
});

const $ = id => document.getElementById(id);
const dialogo = $('carrito');
let carrito = {};

try {
    const guardado = JSON.parse(localStorage.getItem('carrito')) || {};
    for (const id in guardado) {
        if (tours[id]) carrito[id] = guardado[id];
    }
} catch (e) {}

function cambiar(id, delta) {
    carrito[id] = Math.min(MAX, (carrito[id] || 0) + delta);
    if (carrito[id] <= 0) delete carrito[id];
    render();
}

function render() {
    let total = 0, personas = 0;
    const lineas = [];
    $('cart-items').innerHTML = '';

    for (const [id, cant] of Object.entries(carrito)) {
        const { nombre, precio } = tours[id];
        total += precio * cant;
        personas += cant;
        lineas.push(`- ${nombre}: ${cant} persona(s), USD ${precio * cant}`);

        const li = document.createElement('li');
        li.innerHTML = `<span>${nombre}<br><small>USD ${precio} por persona</small></span>
            <span class="cart-qty">
                <button type="button" aria-label="Quitar una persona de ${nombre}">−</button>
                ${cant}
                <button type="button" aria-label="Sumar una persona a ${nombre}">+</button>
            </span>`;
        const [menos, mas] = li.querySelectorAll('button');
        menos.onclick = () => cambiar(id, -1);
        mas.onclick = () => cambiar(id, 1);
        $('cart-items').appendChild(li);
    }

    document.querySelectorAll('.tour-card').forEach(card => {
        card.querySelector('.remove').disabled = !carrito[card.dataset.id];
    });

    $('cart-count').textContent = personas;
    $('cart-total').textContent = `USD ${total}`;
    $('cart-empty').hidden = personas > 0;

    const link = $('cart-checkout');
    if (personas) {
        const msg = `Hola! Quiero reservar:\n${lineas.join('\n')}\nTotal: USD ${total}`;
        link.href = `https://wa.me/5491121662059?text=${encodeURIComponent(msg)}`;
    } else {
        link.removeAttribute('href');
    }
    link.setAttribute('aria-disabled', !personas);

    try { localStorage.setItem('carrito', JSON.stringify(carrito)); } catch (e) {}
}

$('abrir-carrito').onclick = () => dialogo.showModal();
$('cerrar-carrito').onclick = () => dialogo.close();
$('vaciar-carrito').onclick = () => { carrito = {}; render(); };

render();

$('form-contacto').addEventListener('submit', e => {
    e.preventDefault();
    const d = new FormData(e.target);
    const msg = `Hola! Soy ${d.get('nombre')} (${d.get('email')}).\n${d.get('mensaje')}`;
    window.open(`https://wa.me/5491121662059?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
});
