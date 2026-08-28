/**
 * CampusMart - Xử lý Logic Ứng Dụng Quản Lý Bán Hàng
 * Sinh viên: PHAM KIEN CUONG - MSSV: 23689541
 */

// Key lưu trữ LocalStorage
const STORAGE_KEYS = {
  PRODUCTS: 'campusmart_products_23689541',
  CART: 'campusmart_cart_23689541',
  THEME: 'campusmart_theme_23689541'
};

// State toàn cục của ứng dụng
const AppState = {
  products: [],
  cart: [],
  selectedCategory: 'hoc_tap', // Mặc định 'hoc_tap' theo thứ tự chip
  searchQuery: '',
  sortBy: 'default',
  filterStock: 'all',
  isDarkMode: false,
  isLoading: false,
  isNetworkError: false,
  flashTimeLeft: STUDENT_CONFIG.flashSeconds,
  currentEditingId: null
};

// ==========================================================
// Khởi tạo ứng dụng & LocalStorage
// ==========================================================
function initData() {
  // Lấy danh sách sản phẩm từ LocalStorage hoặc dữ liệu mẫu
  const savedProducts = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
  if (savedProducts) {
    try {
      AppState.products = JSON.parse(savedProducts);
    } catch (e) {
      AppState.products = [...INITIAL_PRODUCTS];
    }
  } else {
    AppState.products = [...INITIAL_PRODUCTS];
    saveProductsToStorage();
  }

  // Lấy giỏ hàng
  const savedCart = localStorage.getItem(STORAGE_KEYS.CART);
  if (savedCart) {
    try {
      AppState.cart = JSON.parse(savedCart);
    } catch (e) {
      AppState.cart = [];
    }
  }

  // Lấy theme
  const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME);
  AppState.isDarkMode = savedTheme === 'dark';
  applyTheme();
}

function saveProductsToStorage() {
  localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(AppState.products));
}

function saveCartToStorage() {
  localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(AppState.cart));
  updateCartUI();
}

// ==========================================================
// Theme Sáng / Tối (Dark Mode Toggle)
// ==========================================================
function toggleTheme() {
  AppState.isDarkMode = !AppState.isDarkMode;
  localStorage.setItem(STORAGE_KEYS.THEME, AppState.isDarkMode ? 'dark' : 'light');
  applyTheme();
}

function applyTheme() {
  const root = document.documentElement;
  const themeText = document.getElementById('themeBtnText');
  const themeIcon = document.getElementById('themeBtnIcon');

  if (AppState.isDarkMode) {
    root.setAttribute('data-theme', 'dark');
    if (themeText) themeText.textContent = 'Tối';
    if (themeIcon) themeIcon.className = 'fas fa-moon';
  } else {
    root.removeAttribute('data-theme');
    if (themeText) themeText.textContent = 'Sáng / Tối';
    if (themeIcon) themeIcon.className = 'fas fa-sun';
  }
}

// ==========================================================
// Đếm ngược Flash Sale & Thông tin Sinh viên
// ==========================================================
function startFlashCountdown() {
  const timerElement = document.getElementById('flashCountdown');
  if (!timerElement) return;

  function updateDisplay() {
    if (AppState.flashTimeLeft <= 0) {
      timerElement.textContent = '00:00';
      return;
    }
    const minutes = Math.floor(AppState.flashTimeLeft / 60);
    const seconds = AppState.flashTimeLeft % 60;
    timerElement.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    AppState.flashTimeLeft--;
  }

  updateDisplay();
  setInterval(updateDisplay, 1000);
}

function renderWatermarkAndStudentInfo() {
  const stamp = STUDENT_CONFIG.examStamp();
  const watermarkEls = document.querySelectorAll('.exam-watermark-text');
  watermarkEls.forEach(el => {
    el.innerHTML = `TH1 · <strong>${STUDENT_CONFIG.mssv}</strong> · <strong>${STUDENT_CONFIG.hoTen}</strong> · <span class="watermark-code">#${stamp}</span>`;
  });

  const banner = document.getElementById('heroBanner');
  if (banner) {
    banner.style.backgroundImage = `url('https://picsum.photos/id/${STUDENT_CONFIG.bannerImageId}/1200/400')`;
  }
}

// ==========================================================
// Tính toán giá tiền chuẩn VNĐ theo công thức sinh viên
// ==========================================================
function formatCurrency(basePrice) {
  const finalPrice = Math.round(basePrice * STUDENT_CONFIG.priceMultiplier);
  return finalPrice.toLocaleString('vi-VN') + ' đ';
}

function getCategoryName(catKey) {
  const cat = CATEGORIES.find(c => c.key === catKey);
  return cat ? cat.label : catKey;
}

// ==========================================================
// Render Trang Chủ (index.html)
// ==========================================================
function renderHomePage() {
  const gridContainer = document.getElementById('productsGrid');
  const countBadge = document.getElementById('productCountBadge');
  const stateContainer = document.getElementById('uiStateContainer');
  if (!gridContainer) return;

  // Xử lý trạng thái Loading
  if (AppState.isLoading) {
    if (stateContainer) {
      stateContainer.innerHTML = `
        <div class="state-container">
          <div class="spinner"></div>
          <h3 class="state-title">Đang tải danh sách món ăn & đồ dùng KTX...</h3>
          <p class="state-desc">Vui lòng chờ trong giây lát</p>
        </div>
      `;
      stateContainer.style.display = 'block';
    }
    gridContainer.style.display = 'none';
    return;
  }

  // Xử lý trạng thái Lỗi mạng giả lập
  if (AppState.isNetworkError) {
    if (stateContainer) {
      stateContainer.innerHTML = `
        <div class="state-container">
          <div class="error-mssv-badge">${STUDENT_CONFIG.mssv}</div>
          <h3 class="state-title" style="color: var(--error);">Không tải được dữ liệu món</h3>
          <p class="state-desc">Đã xảy ra sự cố kết nối tới máy chủ CampusMart KTX.</p>
          <button class="btn-retry" onclick="reloadWithSimulation(false)">
            <i class="fas fa-rotate-right"></i> Thử lại
          </button>
        </div>
      `;
      stateContainer.style.display = 'block';
    }
    gridContainer.style.display = 'none';
    return;
  }

  // Ẩn stateContainer khi có dữ liệu
  if (stateContainer) stateContainer.style.display = 'none';
  gridContainer.style.display = 'grid';

  // Lọc sản phẩm
  let filtered = AppState.products.filter(item => {
    const matchCategory = AppState.selectedCategory === 'all' || item.category === AppState.selectedCategory;
    const matchSearch = item.name.toLowerCase().includes(AppState.searchQuery.toLowerCase()) ||
                        item.description.toLowerCase().includes(AppState.searchQuery.toLowerCase());
    return matchCategory && matchSearch;
  });

  // Sắp xếp
  if (AppState.sortBy === 'price-asc') {
    filtered.sort((a, b) => a.basePrice - b.basePrice);
  } else if (AppState.sortBy === 'price-desc') {
    filtered.sort((a, b) => b.basePrice - a.basePrice);
  } else if (AppState.sortBy === 'name') {
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  }

  if (countBadge) {
    countBadge.textContent = `${filtered.length} sản phẩm`;
  }

  // Danh sách rỗng
  if (filtered.length === 0) {
    gridContainer.innerHTML = `
      <div class="state-container" style="grid-column: 1 / -1;">
        <i class="fas fa-box-open" style="font-size: 3rem; color: var(--text-muted); margin-bottom: 1rem;"></i>
        <h3 class="state-title">Không tìm thấy sản phẩm phù hợp</h3>
        <p class="state-desc">Thử tìm kiếm với từ khóa khác hoặc chọn danh mục "Tất cả".</p>
        <button class="btn-primary" onclick="resetFilters()">
          <i class="fas fa-redo"></i> Xem tất cả sản phẩm
        </button>
      </div>
    `;
    return;
  }

  // Render thẻ sản phẩm
  gridContainer.innerHTML = filtered.map(item => {
    const isOutOfStock = item.stock <= 0;
    const isLowStock = item.stock > 0 && item.stock <= 15;

    let stockBadge = `<span class="stock-tag" style="color: var(--success);"><i class="fas fa-check-circle"></i> Còn ${item.stock}</span>`;
    if (isOutOfStock) {
      stockBadge = `<span class="stock-tag" style="color: var(--error);"><i class="fas fa-times-circle"></i> Hết hàng</span>`;
    } else if (isLowStock) {
      stockBadge = `<span class="stock-tag" style="color: var(--warning);"><i class="fas fa-bolt"></i> Còn ít: ${item.stock}</span>`;
    }

    return `
      <div class="product-card">
        <div class="product-img-wrap">
          <img src="${item.image}" alt="${item.name}" class="product-img" onerror="this.src='https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500&auto=format&fit=crop&q=60'">
          <span class="category-tag">${getCategoryName(item.category)}</span>
          ${stockBadge}
        </div>
        <div class="product-body">
          <h4 class="product-title" title="${item.name}">${item.name}</h4>
          <p class="product-desc" title="${item.description}">${item.description}</p>
          <div class="product-footer">
            <div class="product-price">
              <span class="price-unit">Đơn vị: ${item.unit || 'Món'}</span>
              <span class="price-val">${formatCurrency(item.basePrice)}</span>
            </div>
            <button class="btn-order-card" onclick="openOrderModal('${item.id}')" ${isOutOfStock ? 'disabled style="opacity: 0.5;"' : ''}>
              <i class="fas fa-cart-plus"></i> Đặt
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

// ==========================================================
// Quản lý Bảng Sản Phẩm (products.html)
// ==========================================================
function renderProductTable() {
  const tableBody = document.getElementById('productTableBody');
  const countBadge = document.getElementById('tableTotalBadge');
  if (!tableBody) return;

  let filtered = AppState.products.filter(item => {
    const matchCategory = AppState.selectedCategory === 'all' || item.category === AppState.selectedCategory;
    const matchSearch = item.name.toLowerCase().includes(AppState.searchQuery.toLowerCase()) ||
                        item.id.includes(AppState.searchQuery);
    
    let matchStock = true;
    if (AppState.filterStock === 'in-stock') matchStock = item.stock > 15;
    else if (AppState.filterStock === 'low-stock') matchStock = item.stock > 0 && item.stock <= 15;
    else if (AppState.filterStock === 'out-stock') matchStock = item.stock <= 0;

    return matchCategory && matchSearch && matchStock;
  });

  if (countBadge) countBadge.textContent = `${filtered.length} mặt hàng`;

  if (filtered.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="7" style="text-align: center; padding: 2.5rem 1rem;">
          <i class="fas fa-folder-open" style="font-size: 2.5rem; color: var(--text-muted); margin-bottom: 0.5rem; display: block;"></i>
          <p style="font-weight: 700; color: var(--text-dark);">Không có sản phẩm nào thỏa mãn điều kiện lọc</p>
        </td>
      </tr>
    `;
    return;
  }

  tableBody.innerHTML = filtered.map(item => {
    let statusBadge = `<span class="status-badge in-stock"><i class="fas fa-check-circle"></i> Còn hàng</span>`;
    if (item.stock <= 0) {
      statusBadge = `<span class="status-badge out-stock"><i class="fas fa-times-circle"></i> Hết hàng</span>`;
    } else if (item.stock <= 15) {
      statusBadge = `<span class="status-badge low-stock"><i class="fas fa-exclamation-triangle"></i> Sắp hết</span>`;
    }

    return `
      <tr>
        <td><strong>#${STUDENT_CONFIG.mssv.slice(-3)}-${item.id}</strong></td>
        <td>
          <div class="table-product-cell">
            <img src="${item.image}" alt="${item.name}" class="table-product-thumb" onerror="this.src='https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500&auto=format&fit=crop&q=60'">
            <div class="table-product-info">
              <strong>${item.name}</strong>
              <span>${item.unit || 'Đơn vị'}</span>
            </div>
          </div>
        </td>
        <td><span class="product-count-badge">${getCategoryName(item.category)}</span></td>
        <td><strong>${formatCurrency(item.basePrice)}</strong></td>
        <td><strong>${item.stock}</strong></td>
        <td>${statusBadge}</td>
        <td>
          <div class="table-actions">
            <button class="btn-icon-action edit" title="Sửa sản phẩm" onclick="openEditProductModal('${item.id}')">
              <i class="fas fa-pen-to-square"></i>
            </button>
            <button class="btn-icon-action delete" title="Xóa sản phẩm" onclick="deleteProduct('${item.id}')">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

// ==========================================================
// CRUD Sản Phẩm (Thêm / Sửa / Xóa)
// ==========================================================
function openAddProductModal() {
  AppState.currentEditingId = null;
  const form = document.getElementById('productForm');
  if (form) form.reset();

  const title = document.getElementById('productModalTitle');
  if (title) title.textContent = 'Thêm sản phẩm mới';

  const modal = document.getElementById('productFormModal');
  if (modal) modal.classList.add('active');
}

function openEditProductModal(id) {
  const item = AppState.products.find(p => p.id === id);
  if (!item) return;

  AppState.currentEditingId = id;
  const title = document.getElementById('productModalTitle');
  if (title) title.textContent = 'Chỉnh sửa sản phẩm';

  document.getElementById('prodName').value = item.name;
  document.getElementById('prodCategory').value = item.category;
  document.getElementById('prodBasePrice').value = item.basePrice;
  document.getElementById('prodStock').value = item.stock;
  document.getElementById('prodUnit').value = item.unit || 'Cái';
  document.getElementById('prodImage').value = item.image;
  document.getElementById('prodDescription').value = item.description;

  const modal = document.getElementById('productFormModal');
  if (modal) modal.classList.add('active');
}

function handleSaveProduct(event) {
  event.preventDefault();

  const name = document.getElementById('prodName').value.trim();
  const category = document.getElementById('prodCategory').value;
  const basePrice = parseFloat(document.getElementById('prodBasePrice').value) || 1.0;
  const stock = parseInt(document.getElementById('prodStock').value, 10) || 0;
  const unit = document.getElementById('prodUnit').value.trim() || 'Món';
  const image = document.getElementById('prodImage').value.trim() || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500&auto=format&fit=crop&q=60';
  const description = document.getElementById('prodDescription').value.trim();

  if (!name) {
    showToast('Vui lòng nhập tên sản phẩm!', 'error');
    return;
  }

  if (AppState.currentEditingId) {
    // Sửa sản phẩm
    const index = AppState.products.findIndex(p => p.id === AppState.currentEditingId);
    if (index !== -1) {
      AppState.products[index] = {
        ...AppState.products[index],
        name, category, basePrice, stock, unit, image, description
      };
      showToast('Đã cập nhật sản phẩm thành công!', 'success');
    }
  } else {
    // Thêm mới sản phẩm
    const newId = (Date.now() % 100000).toString();
    const newProduct = {
      id: newId,
      name, category, basePrice, stock, unit, image, description,
      featured: false,
      salesCount: 0
    };
    AppState.products.unshift(newProduct);
    showToast('Đã thêm sản phẩm mới thành công!', 'success');
  }

  saveProductsToStorage();
  closeModals();
  renderHomePage();
  renderProductTable();
  updateKPIStats();
}

function deleteProduct(id) {
  const item = AppState.products.find(p => p.id === id);
  if (!item) return;

  if (confirm(`Bạn có chắc chắn muốn xóa sản phẩm "${item.name}"?`)) {
    AppState.products = AppState.products.filter(p => p.id !== id);
    saveProductsToStorage();
    showToast('Đã xóa sản phẩm khỏi danh sách!', 'success');
    renderHomePage();
    renderProductTable();
    updateKPIStats();
  }
}

// ==========================================================
// Giỏ hàng & Modal Đặt Món
// ==========================================================
function openOrderModal(productId) {
  const item = AppState.products.find(p => p.id === productId);
  if (!item) return;

  const modal = document.getElementById('orderModal');
  const body = document.getElementById('orderModalBody');
  if (!modal || !body) return;

  body.innerHTML = `
    <div style="display: flex; gap: 1rem; align-items: center; margin-bottom: 1.25rem;">
      <img src="${item.image}" style="width: 80px; height: 80px; border-radius: var(--radius-md); object-fit: cover;">
      <div>
        <h4 style="font-size: 1.1rem; color: var(--text-dark); margin-bottom: 0.25rem;">${item.name}</h4>
        <div style="font-size: 1.2rem; font-weight: 800; color: var(--primary);">${formatCurrency(item.basePrice)}</div>
        <div style="font-size: 0.8rem; color: var(--text-muted);">Còn lại trong kho: ${item.stock} ${item.unit || 'món'}</div>
      </div>
    </div>
    <div class="form-group">
      <label class="form-label">Số lượng đặt mua:</label>
      <div style="display: flex; align-items: center; gap: 0.75rem;">
        <button type="button" class="btn-primary" style="padding: 0.4rem 0.8rem;" onclick="changeOrderModalQty(-1, ${item.stock})">-</button>
        <input type="number" id="orderModalQty" value="1" min="1" max="${item.stock}" style="width: 70px; text-align: center; font-size: 1rem; font-weight: bold; padding: 0.4rem; border-radius: var(--radius-sm); border: 1px solid var(--border);" readonly>
        <button type="button" class="btn-primary" style="padding: 0.4rem 0.8rem;" onclick="changeOrderModalQty(1, ${item.stock})">+</button>
      </div>
    </div>
    <div class="form-group">
      <label class="form-label">Ghi chú phòng KTX / Yêu cầu đặc biệt:</label>
      <input type="text" id="orderModalNote" class="form-control" placeholder="Ví dụ: Phòng 402 Nhà A, giao trước 21h">
    </div>
    <div style="margin-top: 1.5rem; display: flex; gap: 0.75rem;">
      <button class="btn-primary" style="flex: 1; justify-content: center;" onclick="confirmFastOrder('${item.id}')">
        <i class="fas fa-bolt"></i> Đặt món ngay
      </button>
      <button class="btn-secondary" style="flex: 1; justify-content: center; background: var(--primary); color: #FFF;" onclick="addToCartFromModal('${item.id}')">
        <i class="fas fa-cart-plus"></i> Thêm vào giỏ
      </button>
    </div>
  `;

  modal.classList.add('active');
}

function changeOrderModalQty(delta, maxStock) {
  const input = document.getElementById('orderModalQty');
  if (!input) return;
  let val = parseInt(input.value, 10) + delta;
  if (val < 1) val = 1;
  if (val > maxStock) val = maxStock;
  input.value = val;
}

function addToCartFromModal(productId) {
  const qty = parseInt(document.getElementById('orderModalQty').value, 10) || 1;
  addToCart(productId, qty);
  closeModals();
}

function confirmFastOrder(productId) {
  const item = AppState.products.find(p => p.id === productId);
  if (!item) return;
  const qty = parseInt(document.getElementById('orderModalQty').value, 10) || 1;
  const note = document.getElementById('orderModalNote').value.trim();

  // Giảm kho
  item.stock = Math.max(0, item.stock - qty);
  saveProductsToStorage();

  closeModals();
  renderHomePage();
  renderProductTable();
  updateKPIStats();

  showToast(`🎉 Đặt thành công ${qty}x "${item.name}"! Giao tới KTX sớm nhất!`, 'success');
}

function addToCart(productId, qty = 1) {
  const item = AppState.products.find(p => p.id === productId);
  if (!item) return;

  const existing = AppState.cart.find(c => c.id === productId);
  if (existing) {
    existing.qty += qty;
  } else {
    AppState.cart.push({
      id: item.id,
      name: item.name,
      basePrice: item.basePrice,
      image: item.image,
      qty: qty
    });
  }

  saveCartToStorage();
  showToast(`Đã thêm "${item.name}" vào giỏ hàng!`, 'success');
}

function updateCartUI() {
  const countBadge = document.getElementById('cartBadgeCount');
  const cartList = document.getElementById('cartItemsList');
  const totalPriceEl = document.getElementById('cartTotalPrice');

  const totalItems = AppState.cart.reduce((sum, i) => sum + i.qty, 0);
  if (countBadge) countBadge.textContent = totalItems;

  if (!cartList) return;

  if (AppState.cart.length === 0) {
    cartList.innerHTML = `
      <div style="text-align: center; padding: 3rem 1rem;">
        <i class="fas fa-shopping-cart" style="font-size: 3rem; color: var(--text-muted); margin-bottom: 0.75rem; display: block;"></i>
        <p style="font-weight: 700; color: var(--text-dark);">Giỏ hàng KTX của bạn đang trống</p>
        <p style="font-size: 0.8rem; color: var(--text-muted);">Hãy chọn các món nước, đồ ăn hoặc dụng cụ học tập nhé!</p>
      </div>
    `;
    if (totalPriceEl) totalPriceEl.textContent = '0 đ';
    return;
  }

  let totalMoney = 0;

  cartList.innerHTML = AppState.cart.map(item => {
    const itemTotal = Math.round(item.basePrice * STUDENT_CONFIG.priceMultiplier) * item.qty;
    totalMoney += itemTotal;

    return `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.name}" class="cart-item-img">
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-price">${formatCurrency(item.basePrice)}</div>
          <div class="qty-control">
            <button class="qty-btn" onclick="updateCartQty('${item.id}', -1)">-</button>
            <span class="qty-val">${item.qty}</span>
            <button class="qty-btn" onclick="updateCartQty('${item.id}', 1)">+</button>
            <button class="btn-icon-action delete" style="width: 24px; height: 24px; margin-left: auto;" onclick="removeFromCart('${item.id}')">
              <i class="fas fa-trash-alt" style="font-size: 0.75rem;"></i>
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');

  if (totalPriceEl) totalPriceEl.textContent = totalMoney.toLocaleString('vi-VN') + ' đ';
}

function updateCartQty(id, delta) {
  const item = AppState.cart.find(c => c.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    AppState.cart = AppState.cart.filter(c => c.id !== id);
  }
  saveCartToStorage();
}

function removeFromCart(id) {
  AppState.cart = AppState.cart.filter(c => c.id !== id);
  saveCartToStorage();
}

function toggleCartDrawer(open) {
  const drawer = document.getElementById('cartDrawerOverlay');
  if (drawer) {
    if (open) drawer.classList.add('active');
    else drawer.classList.remove('active');
  }
}

function checkoutCart() {
  if (AppState.cart.length === 0) {
    showToast('Giỏ hàng đang trống!', 'error');
    return;
  }

  showToast('🎉 Đặt hàng KTX thành công! Đơn hàng đang được chuẩn bị.', 'success');
  AppState.cart = [];
  saveCartToStorage();
  toggleCartDrawer(false);
}

// ==========================================================
// Thống kê KPIs Dashboard
// ==========================================================
function updateKPIStats() {
  const kpiRevenue = document.getElementById('kpiRevenue');
  const kpiOrders = document.getElementById('kpiOrders');
  const kpiProducts = document.getElementById('kpiProducts');
  const kpiStudents = document.getElementById('kpiStudents');

  if (kpiProducts) kpiProducts.textContent = AppState.products.length;
  if (kpiRevenue) {
    const totalEst = AppState.products.reduce((acc, p) => acc + (p.salesCount || 0) * Math.round(p.basePrice * STUDENT_CONFIG.priceMultiplier), 0);
    kpiRevenue.textContent = (totalEst > 0 ? totalEst.toLocaleString('vi-VN') : '1.450.000') + ' đ';
  }
  if (kpiOrders) kpiOrders.textContent = '38';
  if (kpiStudents) kpiStudents.textContent = '142';
}

// ==========================================================
// Tìm kiếm, Bộ lọc & Điều khiển
// ==========================================================
function setCategory(categoryKey) {
  AppState.selectedCategory = categoryKey;

  // Cập nhật active class cho chips
  document.querySelectorAll('.chip-btn').forEach(btn => {
    if (btn.getAttribute('data-category') === categoryKey) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  renderHomePage();
  renderProductTable();
}

function handleSearch(query) {
  AppState.searchQuery = query;
  renderHomePage();
  renderProductTable();
}

function handleSort(value) {
  AppState.sortBy = value;
  renderHomePage();
}

function handleStockFilter(value) {
  AppState.filterStock = value;
  renderProductTable();
}

function resetFilters() {
  AppState.selectedCategory = 'all';
  AppState.searchQuery = '';
  AppState.sortBy = 'default';
  AppState.filterStock = 'all';

  const searchInput = document.getElementById('mainSearchInput');
  if (searchInput) searchInput.value = '';

  document.querySelectorAll('.chip-btn').forEach(btn => {
    if (btn.getAttribute('data-category') === 'all') btn.classList.add('active');
    else btn.classList.remove('active');
  });

  renderHomePage();
  renderProductTable();
}

// Giả lập trạng thái tải dữ liệu và lỗi mạng
function reloadWithSimulation(simulateError = false) {
  AppState.isLoading = true;
  AppState.isNetworkError = false;
  renderHomePage();

  setTimeout(() => {
    AppState.isLoading = false;
    AppState.isNetworkError = simulateError;
    renderHomePage();
  }, 900);
}

// ==========================================================
// Toast Notifications
// ==========================================================
function showToast(message, type = 'success') {
  let container = document.getElementById('toastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toastContainer';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}" style="color: ${type === 'success' ? 'var(--success)' : 'var(--error)'};"></i>
    <span>${message}</span>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

function closeModals() {
  document.querySelectorAll('.modal-overlay').forEach(modal => modal.classList.remove('active'));
}

// ==========================================================
// Lắng nghe sự kiện khi tài liệu đã tải xong (DOM Ready)
// ==========================================================
document.addEventListener('DOMContentLoaded', () => {
  initData();
  renderWatermarkAndStudentInfo();
  startFlashCountdown();
  updateCartUI();
  updateKPIStats();

  // Render trang tương ứng
  renderHomePage();
  renderProductTable();

  // Gắn sự kiện tìm kiếm
  const searchInput = document.getElementById('mainSearchInput');
  if (searchInput) {
    searchInput.placeholder = `Tìm món, nước, đồ dùng — ${STUDENT_CONFIG.mssv}`;
    searchInput.addEventListener('input', (e) => handleSearch(e.target.value));
  }

  // Đóng modal khi click ra ngoài
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeModals();
    });
  });
});
