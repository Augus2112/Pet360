// 🔐 TUS CREDENCIALES SEGURAS
const ADMIN_USER = "pet360admin";
const ADMIN_PASS = "admin123";

// 🔴 CONFIGURACIÓN DE SUPABASE (Pega aquí tu Publishable Key)
const SUPABASE_URL = 'https://lkinlpksjevafojghttx.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_nS9cyQyFWU7eA9u-DNdrSQ_yZRxdFSi'; 

const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Elementos del DOM
const loginContainer = document.getElementById('login-container');
const dashboard = document.getElementById('dashboard');
const loginForm = document.querySelector('#login-form');
const formMessage = document.querySelector('#form-message');
const dashboardMessage = document.querySelector('#dashboard-message');
const logoutButton = document.querySelector('#logout-button');
const categoryForm = document.querySelector('#category-form');
const categoryInput = document.querySelector('#category-name');
const categoryList = document.querySelector('#category-list');
const editCategoryDialog = document.querySelector('#edit-category-dialog');
const editCategoryForm = document.querySelector('#edit-category-form');
const editCategoryId = document.querySelector('#edit-category-id');
const editCategoryName = document.querySelector('#edit-category-name');
const productForm = document.querySelector('#product-form');
const productCategory = document.querySelector('#product-category');
const productList = document.querySelector('#product-list');
const emptyProducts = document.querySelector('#empty-products');
const editProductDialog = document.querySelector('#edit-product-dialog');
const editProductForm = document.querySelector('#edit-product-form');
const editProductCategory = document.querySelector('#edit-product-category');

const categoryPlaceholder = productCategory ? productCategory.querySelector('option').cloneNode(true) : null;
const editCategoryPlaceholder = editProductCategory ? editProductCategory.querySelector('option').cloneNode(true) : null;

let currentCatalog = { categorias: [], productos: [] };

document.addEventListener('DOMContentLoaded', () => {
  verificarSesion();
});

function verificarSesion() {
  const sesionActiva = sessionStorage.getItem('admin_logged_in');
  if (sesionActiva === 'true') {
    showDashboard();
    loadCatalog();
  } else {
    showLogin();
  }
}

function showDashboard() {
  if (loginContainer) loginContainer.classList.add('hidden');
  if (dashboard) dashboard.classList.remove('hidden');
}

function showLogin() {
  if (loginContainer) loginContainer.classList.remove('hidden');
  if (dashboard) dashboard.classList.add('hidden');
}

// Login Hardcodeado
if (loginForm) {
  loginForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (formMessage) formMessage.textContent = '';

    const formData = new FormData(loginForm);
    const user = formData.get('username');
    const pass = formData.get('password');

    if (user === ADMIN_USER && pass === ADMIN_PASS) {
      sessionStorage.setItem('admin_logged_in', 'true');
      loginForm.reset();
      showDashboard();
      loadCatalog();
    } else {
      if (formMessage) {
        formMessage.textContent = 'Usuario o contraseña incorrectos.';
        formMessage.style.color = '#ef4444';
      }
    }
  });
}

// Cargar catálogo desde Supabase
async function loadCatalog() {
  if (dashboardMessage) dashboardMessage.textContent = 'Cargando catálogo...';
  try {
    const { data: cats, error: errCat } = await supabaseClient.from('categorias').select('*');
    const { data: prods, error: errProd } = await supabaseClient.from('productos').select('*, categorias(nombre)');

    if (errCat) throw errCat;
    if (errProd) throw errProd;

    currentCatalog.categorias = cats || [];
    // Adaptamos el producto para que mantenga la propiedad 'categoria' como texto
    currentCatalog.productos = (prods || []).map(p => ({
      ...p,
      categoria: p.categorias ? p.categorias.nombre : 'Sin categoría'
    }));

    renderCategories(currentCatalog.categorias);
    renderProducts(currentCatalog.productos);
    if (dashboardMessage) dashboardMessage.textContent = 'Catálogo sincronizado.';
  } catch (e) {
    console.error(e);
    if (dashboardMessage) dashboardMessage.textContent = 'Error al cargar catálogo.';
  }
}

function renderCategories(categories) {
  if (!categoryList) return;
  categoryList.replaceChildren();
  if (productCategory && categoryPlaceholder) productCategory.replaceChildren(categoryPlaceholder.cloneNode(true));
  if (editProductCategory && editCategoryPlaceholder) editProductCategory.replaceChildren(editCategoryPlaceholder.cloneNode(true));

  for (const category of categories) {
    const item = document.createElement('li');
    item.className = 'flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-100';

    const name = document.createElement('span');
    name.className = 'font-medium text-slate-800';
    name.textContent = category.nombre;

    const actions = document.createElement('div');
    actions.className = 'flex gap-2';

    const editButton = document.createElement('button');
    editButton.type = 'button';
    editButton.dataset.action = 'edit-category';
    editButton.dataset.id = String(category.id);
    editButton.className = 'text-xs text-brand-600 hover:underline';
    editButton.textContent = 'Editar';

    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.dataset.action = 'delete-category';
    deleteButton.dataset.id = String(category.id);
    deleteButton.className = 'text-xs text-red-500 hover:underline';
    deleteButton.textContent = 'Eliminar';

    actions.append(editButton, deleteButton);
    item.append(name, actions);
    categoryList.append(item);

    // Llenar los selects de categorías
    if (productCategory) {
      const option = document.createElement('option');
      option.value = category.id; // Usamos el ID real de Supabase
      option.textContent = category.nombre;
      productCategory.append(option.cloneNode(true));
      if (editProductCategory) editProductCategory.append(option);
    }
  }
}

function renderProducts(products) {
  if (!productList) return;
  productList.replaceChildren();
  if (emptyProducts) emptyProducts.classList.toggle('hidden', products.length > 0);

  for (const product of products) {
    const item = document.createElement('li');
    item.className = 'flex items-start gap-4 p-3 bg-slate-50 rounded-xl border border-slate-100';

    const image = document.createElement('img');
    image.src = product.imagen_url || 'https://via.placeholder.com/80';
    image.className = 'w-16 h-16 object-cover rounded-lg bg-white';
    
    const info = document.createElement('div');
    info.className = 'flex-1';

    const name = document.createElement('h3');
    name.className = 'font-bold text-sm text-slate-800';
    name.textContent = product.nombre;

    const price = document.createElement('p');
    price.className = 'text-xs text-brand-blueDark font-bold mt-1';
    price.textContent = `$${Number(product.precio).toFixed(2)}`;

    const actions = document.createElement('div');
    actions.className = 'flex gap-3 mt-2';

    const editButton = document.createElement('button');
    editButton.type = 'button';
    editButton.dataset.action = 'edit-product';
    editButton.dataset.id = String(product.id);
    editButton.className = 'text-xs text-brand-600 hover:underline';
    editButton.textContent = 'Editar';

    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.dataset.action = 'delete-product';
    deleteButton.dataset.id = String(product.id);
    deleteButton.className = 'text-xs text-red-500 hover:underline';
    deleteButton.textContent = 'Eliminar';

    actions.append(editButton, deleteButton);
    info.append(name, price, actions);
    item.append(image, info);
    productList.append(item);
  }
}

// Agregar Categoría
if (categoryForm) {
  categoryForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const nombreCat = categoryInput.value.trim();
    if (!nombreCat) return;

    if (dashboardMessage) dashboardMessage.textContent = 'Guardando categoría...';
    const { error } = await supabaseClient.from('categorias').insert([{ nombre: nombreCat }]);
    
    if (error) {
      if (dashboardMessage) dashboardMessage.textContent = 'Error al guardar categoría.';
    } else {
      categoryForm.reset();
      loadCatalog(); // Recargar todo
      if (dashboardMessage) dashboardMessage.textContent = '¡Categoría guardada!';
    }
  });
}

// Editar/Eliminar Categoría
if (categoryList) {
  categoryList.addEventListener('click', async (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const catId = button.dataset.id;
    const category = currentCatalog.categorias.find(c => String(c.id) === catId);

    if (button.dataset.action === 'edit-category') {
      editCategoryId.value = catId;
      editCategoryName.value = category.nombre;
      editCategoryDialog.showModal();
    } else if (button.dataset.action === 'delete-category') {
      if (!window.confirm(`¿Eliminar la categoría "${category.nombre}"?`)) return;
      await supabaseClient.from('categorias').delete().eq('id', catId);
      loadCatalog();
    }
  });
}

if (editCategoryForm) {
  editCategoryForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const catId = editCategoryId.value;
    const nuevoNombre = editCategoryName.value.trim();
    await supabaseClient.from('categorias').update({ nombre: nuevoNombre }).eq('id', catId);
    editCategoryDialog.close();
    loadCatalog();
  });
}

// Función para Subir Imagen a Supabase Storage
async function subirImagen(file) {
  const fileExt = file.name.split('.').pop();
  const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
  
  const { error } = await supabaseClient.storage.from('imagenes-productos').upload(fileName, file);
  if (error) throw error;
  
  const { data } = supabaseClient.storage.from('imagenes-productos').getPublicUrl(fileName);
  return data.publicUrl;
}

// Agregar Producto
if (productForm) {
  productForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const submitButton = productForm.querySelector('button[type="submit"]');
    if (submitButton) submitButton.disabled = true;
    if (dashboardMessage) dashboardMessage.textContent = 'Subiendo producto e imagen...';

    const nombre = document.getElementById('product-name').value;
    const descripcion = document.getElementById('product-description').value;
    const precio = parseFloat(document.getElementById('product-price').value);
    const categoria_id = parseInt(productCategory.value);
    const imageFile = document.getElementById('product-image').files[0];

    try {
      // 1. Subir imagen
      let imagen_url = null;
      if (imageFile) {
        imagen_url = await subirImagen(imageFile);
      }

      // 2. Guardar en base de datos
      const { error } = await supabaseClient.from('productos').insert([{
        nombre, descripcion, precio, categoria_id, imagen_url
      }]);
      if (error) throw error;

      productForm.reset();
      loadCatalog();
      if (dashboardMessage) dashboardMessage.textContent = '¡Producto guardado exitosamente!';
    } catch (err) {
      console.error(err);
      if (dashboardMessage) dashboardMessage.textContent = 'Error al guardar el producto.';
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  });
}

// Editar/Eliminar Producto
if (productList) {
  productList.addEventListener('click', async (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const prodId = button.dataset.id;
    const product = currentCatalog.productos.find(p => String(p.id) === prodId);

    if (button.dataset.action === 'edit-product') {
      document.querySelector('#edit-product-id').value = prodId;
      document.querySelector('#edit-product-name').value = product.nombre;
      document.querySelector('#edit-product-description').value = product.descripcion || '';
      document.querySelector('#edit-product-price').value = product.precio;
      if (editProductCategory) editProductCategory.value = product.categoria_id;
      editProductDialog.showModal();
    } else if (button.dataset.action === 'delete-product') {
      if (!window.confirm(`¿Eliminar el producto "${product.nombre}"?`)) return;
      await supabaseClient.from('productos').delete().eq('id', prodId);
      loadCatalog();
    }
  });
}

if (editProductForm) {
  editProductForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const prodId = document.querySelector('#edit-product-id').value;
    const nombre = document.querySelector('#edit-product-name').value;
    const descripcion = document.querySelector('#edit-product-description').value;
    const precio = parseFloat(document.querySelector('#edit-product-price').value);
    const categoria_id = parseInt(editProductCategory.value);
    const imageFile = document.querySelector('#edit-product-image').files[0];

    if (dashboardMessage) dashboardMessage.textContent = 'Actualizando producto...';
    try {
      let updateData = { nombre, descripcion, precio, categoria_id };

      // Si subieron una nueva imagen, la subimos y actualizamos la URL
      if (imageFile) {
        updateData.imagen_url = await subirImagen(imageFile);
      }

      await supabaseClient.from('productos').update(updateData).eq('id', prodId);
      
      editProductDialog.close();
      loadCatalog();
      if (dashboardMessage) dashboardMessage.textContent = 'Producto actualizado.';
    } catch (error) {
      console.error(error);
      if (dashboardMessage) dashboardMessage.textContent = 'Error al actualizar.';
    }
  });
}

if (logoutButton) {
  logoutButton.addEventListener('click', () => {
    sessionStorage.removeItem('admin_logged_in');
    showLogin();
  });
}

document.querySelectorAll('[data-close-dialog]').forEach((button) => {
  button.addEventListener('click', () => {
    const dialog = document.querySelector(`#${button.dataset.closeDialog}`);
    if (dialog) dialog.close();
  });
});