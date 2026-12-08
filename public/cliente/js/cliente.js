// Configuración de SheetDB (Google Sheets)
const SHEETDB_URL = 'https://sheetdb.io/api/v1/xqcm1sjvwwpno';

let productos = [];
let carrito = [];
let categoriaActual = 'todos';
let toastTimeout;

// Elementos del DOM
const productsGrid = document.getElementById('productsGrid');
const searchInput = document.getElementById('searchInput');
const categoryFilters = document.getElementById('categoryFilters');
const cartModal = document.getElementById('cartModal');
const openCartBtn = document.getElementById('openCartBtn');
const closeCartModal = document.getElementById('closeCartModal');
const cartBadge = document.getElementById('cartBadge');
const cartItemsList = document.getElementById('cartItemsList');
const cartTotalText = document.getElementById('cartTotalText');
const checkoutForm = document.getElementById('checkoutForm');
const clientNameInput = document.getElementById('clientName');
const toastNotification = document.getElementById('toastNotification');
const toastMessage = document.getElementById('toastMessage');
const productModal = document.getElementById('productModal');
const closeProductModal = document.getElementById('closeProductModal');
const modalProductImg = document.getElementById('modalProductImg');
const modalProductTitle = document.getElementById('modalProductTitle');
const modalProductCategory = document.getElementById('modalProductCategory');
const modalProductPrice = document.getElementById('modalProductPrice');
const modalProductDesc = document.getElementById('modalProductDesc');

document.addEventListener('DOMContentLoaded', () => {
    cargarProductos();
    configurarEventos();
});

// Función auxiliar para limpiar precios (Evita el $NaN)
function obtenerPrecioValido(precioStr) {
    if (!precioStr) return 0;
    const limpio = String(precioStr).replace(/[^0-9.-]+/g, "");
    const numero = parseFloat(limpio);
    return isNaN(numero) ? 0 : numero;
}

async function cargarProductos() {
    try {
        productsGrid.innerHTML = `
            <div class="col-span-full flex justify-center items-center py-20">
                <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-blue"></div>
            </div>
        `;

        // Conexión real a SheetDB
        const [resProd] = await Promise.all([
            fetch(`${SHEETDB_URL}?sheet=productos`)
        ]);

        if (!resProd.ok) throw new Error('Error al obtener datos de Google Sheets');

        const productosData = await resProd.json();
        productos = Array.isArray(productosData) ? productosData : [];
        
        renderizarCategorias();
        filtrarYMostrarProductos();
    } catch (e) {
        console.error(e);
        productsGrid.innerHTML = `<div class="col-span-full text-center py-10"><p class="text-red-500 font-medium bg-red-50 p-4 rounded-xl inline-block">No se pudieron cargar los productos. Revisa tu conexión.</p></div>`;
    }
}

function renderizarCategorias() {
    const categorias = ['todos', ...new Set(productos.map(p => p.categoria || 'Sin categoría'))];
    categoryFilters.innerHTML = '';
    
    categorias.forEach(cat => {
        const btn = document.createElement('button');
        
        if (cat === categoriaActual) {
            btn.className = `shrink-0 px-6 py-2.5 rounded-full text-sm font-semibold whitespace-nowrap transition-all bg-brand-blueDark text-white shadow-md`;
        } else {
            btn.className = `shrink-0 px-6 py-2.5 rounded-full text-sm font-medium whitespace-nowrap transition-all bg-white text-slate-500 border border-slate-200 hover:border-brand-blue hover:text-brand-blue shadow-sm`;
        }
        
        btn.textContent = cat.charAt(0).toUpperCase() + cat.slice(1);
        
        btn.addEventListener('click', () => {
            categoriaActual = cat;
            const allBtns = document.querySelectorAll('#categoryFilters button');
            allBtns.forEach(b => {
                b.className = `shrink-0 px-6 py-2.5 rounded-full text-sm font-medium whitespace-nowrap transition-all bg-white text-slate-500 border border-slate-200 hover:border-brand-blue hover:text-brand-blue shadow-sm`;
            });
            btn.className = `shrink-0 px-6 py-2.5 rounded-full text-sm font-semibold whitespace-nowrap transition-all bg-brand-blueDark text-white shadow-md`;
            filtrarYMostrarProductos();
        });
        categoryFilters.appendChild(btn);
    });
}

function filtrarYMostrarProductos() {
    const textoBusqueda = searchInput ? searchInput.value.toLowerCase().trim() : '';
    
    const filtrados = productos.filter(p => {
        const catProducto = p.categoria || 'Sin categoría';
        const coincideCategoria = categoriaActual === 'todos' || catProducto.toLowerCase() === categoriaActual.toLowerCase();
        const nombreProducto = p.nombre || ''; 
        const coincideTexto = nombreProducto.toLowerCase().includes(textoBusqueda);
        return coincideCategoria && coincideTexto;
    });

    renderizarProductos(filtrados);
}

function renderizarProductos(lista) {
    productsGrid.innerHTML = '';
    if (lista.length === 0) {
        productsGrid.innerHTML = `
            <div class="col-span-full flex flex-col justify-center items-center py-20">
                <span class="text-5xl mb-4">🔍</span>
                <p class="text-slate-500 font-medium text-lg">No encontramos productos disponibles.</p>
            </div>
        `;
        return;
    }

    lista.forEach((producto, index) => {
        const precioReal = obtenerPrecioValido(producto.precio);
        const badge = index === 0 ? `<span class="absolute top-3 left-3 bg-brand-green text-white text-xs font-bold px-2.5 py-1 rounded-lg shadow-sm z-10">⭐ Recomendado</span>` : '';

        const card = document.createElement('div');
        card.className = 'bg-white rounded-3xl border border-slate-100 overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-blue-900/10 group relative';
        
        card.innerHTML = `
            ${badge}
            <div class="product-img-container h-52 w-full overflow-hidden cursor-pointer bg-slate-50 relative" data-id="${producto.id}">
                <img src="${producto.imagen || 'https://via.placeholder.com/240x170'}" alt="${producto.nombre}" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110">
            </div>
            <div class="p-5 flex flex-col flex-1">
                <p class="text-[11px] font-bold tracking-wider text-slate-400 uppercase mb-1">${producto.categoria || 'General'}</p>
                <h3 class="product-title text-lg font-display font-bold text-slate-800 mb-2 cursor-pointer hover:text-brand-blue transition-colors line-clamp-2 leading-tight" data-id="${producto.id}">${producto.nombre}</h3>
                <div class="text-2xl font-extrabold text-brand-blueDark mb-5 mt-auto">$${precioReal.toFixed(2)}</div>
                
                <div class="flex items-center gap-2">
                    <div class="flex items-center justify-between border border-slate-200 rounded-xl overflow-hidden bg-slate-50 h-11 w-28 shrink-0">
                        <button type="button" class="btn-qty minus w-8 h-full flex items-center justify-center text-slate-500 hover:bg-slate-200 transition-colors" data-id="${producto.id}">-</button>
                        <input type="number" id="qty-${producto.id}" class="input-qty w-full text-center bg-transparent font-semibold text-slate-700 outline-none" value="1" min="1" max="99">
                        <button type="button" class="btn-qty plus w-8 h-full flex items-center justify-center text-slate-500 hover:bg-slate-200 transition-colors" data-id="${producto.id}">+</button>
                    </div>
                    <button class="btn-add-cart bg-brand-green hover:bg-brand-greenHover text-white h-11 rounded-xl font-semibold transition-all shadow-sm w-full flex items-center justify-center gap-2 group-hover:shadow-md" data-id="${producto.id}">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                        Agregar
                    </button>
                </div>
            </div>
        `;
        productsGrid.appendChild(card);
    });

    productsGrid.querySelectorAll('.product-img-container, .product-title').forEach(el => {
        el.addEventListener('click', (e) => {
            const id = e.currentTarget.dataset.id;
            abrirDetalleProducto(id);
        });
    });

    productsGrid.querySelectorAll('.btn-qty').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = e.target.dataset.id;
            const input = document.getElementById(`qty-${id}`);
            let val = parseInt(input.value) || 1;
            if (e.target.classList.contains('plus')) val++;
            else if (e.target.classList.contains('minus') && val > 1) val--;
            input.value = val;
        });
    });

    productsGrid.querySelectorAll('.btn-add-cart').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const button = e.currentTarget;
            const id = button.dataset.id;
            const input = document.getElementById(`qty-${id}`);
            const cantidad = parseInt(input.value) || 1;
            agregarAlCarrito(id, cantidad);
        });
    });
}

function abrirDetalleProducto(id) {
    const producto = productos.find(p => String(p.id) === String(id));
    if (!producto) return;

    const precioReal = obtenerPrecioValido(producto.precio);

    modalProductImg.src = producto.imagen || 'https://via.placeholder.com/400x300';
    modalProductTitle.textContent = producto.nombre;
    modalProductCategory.textContent = producto.categoria || 'General';
    modalProductPrice.textContent = `$${precioReal.toFixed(2)}`;
    modalProductDesc.textContent = producto.descripcion || "Este producto no cuenta con una descripción detallada.";

    productModal.classList.add('active');
}

function agregarAlCarrito(id, cantidad) {
    const productoEncontrado = productos.find(p => String(p.id) === String(id));
    if (!productoEncontrado) return;

    const precioReal = obtenerPrecioValido(productoEncontrado.precio);
    const index = carrito.findIndex(item => String(item.id) === String(id));
    
    if (index > -1) {
        carrito[index].cantidad += cantidad;
    } else {
        carrito.push({
            id: productoEncontrado.id,
            nombre: productoEncontrado.nombre,
            precio: precioReal,
            cantidad: cantidad
        });
    }

    actualizarCarritoUI();
    mostrarNotificacion(`${cantidad}x "${productoEncontrado.nombre}" agregado`);
    
    const input = document.getElementById(`qty-${id}`);
    if (input) input.value = 1;
}

function mostrarNotificacion(mensaje) {
    if (!toastNotification || !toastMessage) return;
    if (toastTimeout) clearTimeout(toastTimeout);
    
    toastMessage.textContent = mensaje;
    
    toastNotification.classList.remove('opacity-0', 'translate-y-[-20px]');
    toastNotification.classList.add('opacity-100', 'translate-y-0');

    toastTimeout = setTimeout(() => {
        toastNotification.classList.add('opacity-0', 'translate-y-[-20px]');
        toastNotification.classList.remove('opacity-100', 'translate-y-0');
    }, 2500);
}

function actualizarCarritoUI() {
    const totalItems = carrito.reduce((sum, item) => sum + item.cantidad, 0);
    if (cartBadge) cartBadge.textContent = totalItems;

    if (!cartItemsList) return;
    cartItemsList.innerHTML = '';
    if (carrito.length === 0) {
        cartItemsList.innerHTML = `
            <div class="text-center py-10">
                <span class="text-4xl mb-3 block">🛒</span>
                <p class="text-slate-500 font-medium">Tu carrito está vacío.</p>
            </div>`;
        if (cartTotalText) cartTotalText.textContent = `$0.00`;
        return;
    }

    carrito.forEach((item, index) => {
        const div = document.createElement('div');
        div.className = 'flex justify-between items-center py-4 border-b border-slate-100 last:border-0';
        div.innerHTML = `
            <div class="flex-1 pr-4">
                <p class="font-bold text-slate-800 text-sm line-clamp-2">${item.nombre}</p>
                <p class="text-xs text-slate-500 font-medium mt-1">$${item.precio.toFixed(2)} c/u</p>
            </div>
            <div class="flex items-center gap-4">
                <span class="text-xs font-bold text-slate-400 bg-slate-100 px-2 py-1 rounded-md">Cant: ${item.cantidad}</span>
                <span class="font-extrabold text-slate-700">$${(item.precio * item.cantidad).toFixed(2)}</span>
                <button type="button" onclick="eliminarDelCarrito(${index})" class="text-slate-300 hover:text-red-500 transition-colors">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                </button>
            </div>
        `;
        cartItemsList.appendChild(div);
    });

    const total = carrito.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
    if (cartTotalText) cartTotalText.textContent = `$${total.toFixed(2)}`;
}

window.eliminarDelCarrito = function(index) {
    carrito.splice(index, 1);
    actualizarCarritoUI();
};

function configurarEventos() {
    if (searchInput) searchInput.addEventListener('input', filtrarYMostrarProductos);

    if (openCartBtn) openCartBtn.addEventListener('click', () => cartModal.classList.add('active'));
    if (closeCartModal) closeCartModal.addEventListener('click', () => cartModal.classList.remove('active'));

    if (cartModal) {
        cartModal.addEventListener('click', (e) => {
            if (e.target === cartModal) cartModal.classList.remove('active');
        });
    }

    if (closeProductModal) closeProductModal.addEventListener('click', () => productModal.classList.remove('active'));
    if (productModal) {
        productModal.addEventListener('click', (e) => {
            if (e.target === productModal) productModal.classList.remove('active');
        });
    }

    if (clientNameInput) {
        clientNameInput.addEventListener('input', (e) => {
            e.target.value = e.target.value.replace(/[0-9]/g, '');
        });
    }

    if (checkoutForm) {
        checkoutForm.addEventListener('submit', (e) => {
            e.preventDefault();
            if (carrito.length === 0) {
                alert("El carrito está vacío.");
                return;
            }

            const nombre = clientNameInput ? clientNameInput.value.trim() : '';
            const soloLetrasRegex = /^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]+$/;
            if (!soloLetrasRegex.test(nombre)) {
                alert("Por favor, ingresa un nombre válido.");
                return;
            }

            const telefonoTienda = "584244225724";
            let mensaje = `*NUEVO PEDIDO - PET360*\n\n*Cliente:* ${nombre}\n\n*Productos:* \n`;

            carrito.forEach(item => {
                mensaje += `- ${item.cantidad}x ${item.nombre} ($${(item.precio * item.cantidad).toFixed(2)})\n`;
            });

            const total = carrito.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
            mensaje += `\n*Total a pagar: $${total.toFixed(2)}*`;

            const url = `https://wa.me/${telefonoTienda}?text=${encodeURIComponent(mensaje)}`;
            window.open(url, '_blank');
        });
    }
}