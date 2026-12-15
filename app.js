// ==================== KONFIGURASI & STATE APLIKASI ====================
const CATEGORIES = [
    "Semua Kategori",
    "Pria",
    "Wanita"
];

const DEFAULT_STORE_LINKS = {
    shopee: "https://id.shp.ee/hMYjpb2Q",
    tiktok: "https://vt.tokopedia.com/t/ZS95v1Q11xTtk-53cqq/",
    blibli: "https://www.blibli.com"
};

let products = [];
let storeLinks = { ...DEFAULT_STORE_LINKS };
let currentPage = 'beranda';
let selectedCategory = 'Semua Kategori';
let isAdminLoggedIn = false;
let uploadedBase64Image = "";

// ==================== INISIALISASI ====================
window.onload = async function () {
    await Promise.all([
        loadProductsFromServer(),
        loadStoreLinksFromServer(),
        checkAdminSession()
    ]);

    renderStoreLinks();
    renderHomeCategoryCards();
    renderCategoryPills();
    renderProducts();
    updateProductCounters();
    navigateTo('beranda');
    lucide.createIcons();
};

function escapeHtml(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function normalizeCategory(cat) {
    if (cat === "Pria" || cat === "Wanita") return cat;
    if (cat === "Gamis" || cat === "Mukena") return "Wanita";
    return "Pria";
}

async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
        credentials: 'same-origin',
        headers: {
            'Content-Type': 'application/json',
            ...(options.headers || {})
        },
        ...options
    });

    const data = await response.json().catch(() => ({
        success: false,
        message: 'Respons server tidak valid. Pastikan dijalankan melalui server PHP (XAMPP/Laragon).'
    }));

    if (!response.ok || !data.success) {
        const err = new Error(data.message || 'Terjadi kesalahan pada server.');
        err.status = response.status;
        throw err;
    }

    return data;
}

async function loadProductsFromServer() {
    try {
        const data = await apiRequest('api/products.php');
        products = (data.products || []).map(p => ({
            ...p,
            id: String(p.id),
            category: normalizeCategory(p.category)
        }));
    } catch (e) {
        console.error("Gagal memuat produk dari MySQL:", e);
        products = [];
        showToast(e.message || "Gagal terhubung ke database MySQL.", "error");
    }
}

async function loadStoreLinksFromServer() {
    try {
        const data = await apiRequest('api/stores.php');
        if (data.stores) {
            storeLinks = data.stores;
        }
    } catch (e) {
        console.error("Gagal memuat pengaturan toko:", e);
        storeLinks = { ...DEFAULT_STORE_LINKS };
    }
}

function updateProductCounters() {
    const count = products.length;
    document.getElementById('header-product-count').textContent = count;
    document.getElementById('mobile-product-count').textContent = count;
    document.getElementById('mob-drawer-count').textContent = count;
    const adminCountEl = document.getElementById('admin-total-count');
    if (adminCountEl) adminCountEl.textContent = count;
}

// ==================== NAVIGASI HALAMAN ====================
function navigateTo(page) {
    currentPage = page;
    const pages = ['beranda', 'keranjang', 'admin'];
    pages.forEach(p => {
        const section = document.getElementById(`page-${p}`);
        const navBtn = document.getElementById(`nav-${p}`);
        const mobBtn = document.getElementById(`mob-nav-${p}`);

        if (p === page) {
            section.classList.remove('hidden');
            if (navBtn) {
                navBtn.classList.add('bg-[#232323]', 'text-[#FAF9F6]');
                navBtn.classList.remove('text-[#232323]', 'hover:bg-[#FAF9F6]');
            }
            if (mobBtn) {
                mobBtn.classList.add('bg-[#232323]', 'text-[#FAF9F6]');
            }
        } else {
            section.classList.add('hidden');
            if (navBtn) {
                navBtn.classList.remove('bg-[#232323]', 'text-[#FAF9F6]');
                navBtn.classList.add('text-[#232323]', 'hover:bg-[#FAF9F6]');
            }
            if (mobBtn) {
                mobBtn.classList.remove('bg-[#232323]', 'text-[#FAF9F6]');
            }
        }
    });

    if (page === 'keranjang') {
        renderProducts();
    } else if (page === 'admin' && isAdminLoggedIn) {
        renderAdminProductList();
        populateStoreSettingsForm();
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
    lucide.createIcons();
}

function toggleMobileMenu() {
    const menu = document.getElementById('mobile-menu');
    menu.classList.toggle('hidden');
}

// ==================== BERANDA LOGIC ====================
function renderStoreLinks() {
    const shopeeEl = document.getElementById('store-link-shopee');
    const tiktokEl = document.getElementById('store-link-tiktok');
    const blibliEl = document.getElementById('store-link-blibli');

    if (shopeeEl) shopeeEl.href = storeLinks.shopee || DEFAULT_STORE_LINKS.shopee;
    if (tiktokEl) tiktokEl.href = storeLinks.tiktok || DEFAULT_STORE_LINKS.tiktok;
    if (blibliEl) blibliEl.href = storeLinks.blibli || DEFAULT_STORE_LINKS.blibli;
}

function renderHomeCategoryCards() {
    const grid = document.getElementById('home-category-grid');
    const displayCategories = CATEGORIES.filter(c => c !== "Semua Kategori");

    grid.innerHTML = displayCategories.map(cat => {
        const count = products.filter(p => p.category === cat).length;
        return `
            <button onclick="goToCategory('${cat}')" class="bg-[#FAF9F6] hover:bg-[#FFFFFF] border border-[#D6D1C9] hover:border-[#232323] rounded-2xl p-5 text-left transition-all group flex flex-col justify-between min-h-[110px]">
                <span class="text-[10px] uppercase tracking-[0.2em] text-[#5C5852]">${count} Produk</span>
                <div class="flex items-center justify-between mt-3">
                    <span class="font-serif text-xl sm:text-2xl font-semibold text-[#232323]">${cat}</span>
                    <i data-lucide="arrow-up-right" class="w-4 h-4 text-[#5C5852] group-hover:text-[#232323] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"></i>
                </div>
            </button>
        `;
    }).join('');
    lucide.createIcons();
}

function goToCategory(category) {
    selectedCategory = category;
    const selectEl = document.getElementById('category-select');
    if (selectEl) selectEl.value = category;
    renderCategoryPills();
    navigateTo('keranjang');
}

// ==================== KERANJANG (KATALOG) LOGIC ====================
function renderCategoryPills() {
    const container = document.getElementById('category-pills');
    container.innerHTML = CATEGORIES.map(cat => {
        const isActive = selectedCategory === cat;
        return `
            <button onclick="handleCategoryChange('${cat}')" class="whitespace-nowrap px-4 py-1.5 rounded-full text-[11px] uppercase tracking-[0.15em] transition-all ${
                isActive
                ? 'bg-[#232323] text-[#FAF9F6] font-medium'
                : 'bg-[#FFFFFF] text-[#5C5852] border border-[#D6D1C9] hover:border-[#232323] hover:text-[#232323]'
            }">
                ${cat}
            </button>
        `;
    }).join('');
}

function handleCategoryChange(cat) {
    selectedCategory = cat;
    document.getElementById('category-select').value = cat;
    renderCategoryPills();
    renderProducts();
}

function resetFilters() {
    selectedCategory = "Semua Kategori";
    document.getElementById('category-select').value = "Semua Kategori";
    document.getElementById('search-input').value = "";
    renderCategoryPills();
    renderProducts();
}

function renderProducts() {
    const grid = document.getElementById('product-grid');
    const emptyState = document.getElementById('empty-products-state');
    const infoEl = document.getElementById('filter-result-info');
    const keyword = (document.getElementById('search-input')?.value || "").toLowerCase().trim();

    const filtered = products.filter(item => {
        const matchCategory = selectedCategory === "Semua Kategori" || item.category === selectedCategory;
        const matchKeyword = !keyword ||
            item.name.toLowerCase().includes(keyword) ||
            item.description.toLowerCase().includes(keyword) ||
            item.category.toLowerCase().includes(keyword);
        return matchCategory && matchKeyword;
    });

    infoEl.textContent = `Menampilkan ${filtered.length} produk`;

    if (filtered.length === 0) {
        grid.innerHTML = "";
        emptyState.classList.remove('hidden');
        lucide.createIcons();
        return;
    }

    emptyState.classList.add('hidden');
    grid.innerHTML = filtered.map(prod => {
        const fallbackImg = `https://placehold.co/600x800/DCD7CE/232323?text=${encodeURIComponent(prod.name)}`;
        const safeName = escapeHtml(prod.name);
        const safeCat = escapeHtml(prod.category);
        const safeDesc = escapeHtml(prod.description);
        const safeImg = escapeHtml(prod.image || fallbackImg);

        return `
        <article class="bg-[#FFFFFF] rounded-2xl border border-[#D6D1C9] overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-md hover:border-[#232323]/60 transition-all duration-300 group">
            <div>
                <!-- Foto Produk (Klik untuk Detail) -->
                <div onclick="openProductModal('${prod.id}')" class="relative aspect-[3/4] bg-[#E8E5E0] overflow-hidden cursor-pointer">
                    <img src="${safeImg}"
                         onerror="this.onerror=null;this.src='${fallbackImg}';"
                         alt="${safeName}"
                         class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500">
                    <span class="absolute top-3 left-3 bg-[#FAF9F6]/95 backdrop-blur-sm text-[#232323] text-[10px] uppercase tracking-[0.2em] px-3 py-1 rounded-full border border-[#D6D1C9] font-medium">
                        ${safeCat}
                    </span>
                    <div class="absolute bottom-3 right-3 bg-[#232323]/85 text-[#FAF9F6] text-[10px] uppercase tracking-[0.15em] px-3 py-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                        <i data-lucide="eye" class="w-3 h-3"></i> Detail
                    </div>
                </div>

                <!-- Informasi Baju & Ukuran -->
                <div class="p-5 pb-3">
                    <h3 onclick="openProductModal('${prod.id}')" class="font-serif text-xl sm:text-2xl font-semibold text-[#232323] mb-2 cursor-pointer hover:text-[#5C5852] transition-colors line-clamp-2">
                        ${safeName}
                    </h3>
                    <div class="bg-[#FAF9F6] rounded-xl p-3 border border-[#E8E5E0]">
                        <p class="text-[10px] uppercase tracking-[0.18em] text-[#5C5852] font-semibold mb-1">Keterangan &amp; Ukuran:</p>
                        <p class="text-xs text-[#232323] whitespace-pre-line line-clamp-4 leading-relaxed">${safeDesc}</p>
                    </div>
                </div>
            </div>

            <!-- 3 Menu Pilihan Toko Langsung -->
            <div class="p-5 pt-2">
                <p class="text-[10px] uppercase tracking-[0.2em] text-[#5C5852] mb-2.5 font-medium text-center">
                    Beli Langsung di Toko:
                </p>
                <div class="grid grid-cols-1 gap-2">
                    ${renderMarketplaceButton('tiktok', prod.linkTiktok)}
                    ${renderMarketplaceButton('shopee', prod.linkShopee)}
                    ${renderMarketplaceButton('blibli', prod.linkBlibli)}
                </div>
            </div>
        </article>
        `;
    }).join('');

    lucide.createIcons();
}

function renderMarketplaceButton(platform, url) {
    const hasUrl = url && url.trim().length > 0;

    const configs = {
        tiktok: {
            label: "TikTok / Tokopedia",
            activeClass: "bg-[#232323] text-[#FAF9F6] hover:bg-[#3A3733]",
            icon: "play-circle"
        },
        shopee: {
            label: "Shopee",
            activeClass: "bg-[#FAF9F6] text-[#232323] border border-[#232323] hover:bg-[#232323] hover:text-[#FAF9F6]",
            icon: "shopping-bag"
        },
        blibli: {
            label: "Blibli",
            activeClass: "bg-[#E8E5E0] text-[#232323] border border-[#D6D1C9] hover:border-[#232323]",
            icon: "store"
        }
    };

    const cfg = configs[platform];

    if (hasUrl) {
        return `
            <a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" class="w-full py-2.5 px-4 rounded-xl text-[11px] uppercase tracking-[0.16em] font-medium transition-all flex items-center justify-between ${cfg.activeClass}">
                <span class="flex items-center gap-2">
                    <i data-lucide="${cfg.icon}" class="w-3.5 h-3.5"></i>
                    <span>${cfg.label}</span>
                </span>
                <i data-lucide="external-link" class="w-3.5 h-3.5 opacity-80"></i>
            </a>
        `;
    } else {
        return `
            <div class="w-full py-2 px-4 rounded-xl text-[10px] uppercase tracking-[0.15em] bg-[#FAF9F6] text-[#5C5852]/50 border border-[#E8E5E0] flex items-center justify-between cursor-not-allowed select-none">
                <span class="flex items-center gap-2">
                    <i data-lucide="${cfg.icon}" class="w-3.5 h-3.5"></i>
                    <span>${cfg.label}</span>
                </span>
                <span>Belum Tersedia</span>
            </div>
        `;
    }
}

// ==================== MODAL DETAIL PRODUK ====================
function openProductModal(productId) {
    const prod = products.find(p => String(p.id) === String(productId));
    if (!prod) return;

    const fallbackImg = `https://placehold.co/600x800/DCD7CE/232323?text=${encodeURIComponent(prod.name)}`;
    document.getElementById('modal-category').textContent = prod.category;
    document.getElementById('modal-title').textContent = prod.name;
    document.getElementById('modal-desc').textContent = prod.description;

    const imgEl = document.getElementById('modal-image');
    imgEl.src = prod.image || fallbackImg;
    imgEl.onerror = function () { this.src = fallbackImg; };

    document.getElementById('modal-links').innerHTML = `
        ${renderMarketplaceButton('tiktok', prod.linkTiktok)}
        ${renderMarketplaceButton('shopee', prod.linkShopee)}
        ${renderMarketplaceButton('blibli', prod.linkBlibli)}
    `;

    document.getElementById('product-modal').classList.remove('hidden');
    lucide.createIcons();
}

function closeProductModal() {
    document.getElementById('product-modal').classList.add('hidden');
}

// ==================== ADMIN AUTH & DASHBOARD ====================
async function checkAdminSession() {
    try {
        const data = await apiRequest('api/auth.php');
        isAdminLoggedIn = Boolean(data.loggedIn);
    } catch (e) {
        isAdminLoggedIn = false;
    }
    updateAdminUIState();
}

function updateAdminUIState() {
    const loginView = document.getElementById('admin-login-view');
    const dashView = document.getElementById('admin-dashboard-view');
    const navLabel = document.getElementById('nav-admin-label');
    const mobLabel = document.getElementById('mob-admin-label');

    if (isAdminLoggedIn) {
        loginView.classList.add('hidden');
        dashView.classList.remove('hidden');
        navLabel.textContent = "Dashboard Admin";
        mobLabel.textContent = "Dashboard Admin";
        renderAdminProductList();
        populateStoreSettingsForm();
    } else {
        loginView.classList.remove('hidden');
        dashView.classList.add('hidden');
        navLabel.textContent = "Login Admin";
        mobLabel.textContent = "Login Admin";
    }
    lucide.createIcons();
}

async function handleAdminLogin(e) {
    e.preventDefault();
    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value;

    try {
        const data = await apiRequest('api/auth.php', {
            method: 'POST',
            body: JSON.stringify({ action: 'login', username, password })
        });
        isAdminLoggedIn = true;
        document.getElementById('login-username').value = '';
        document.getElementById('login-password').value = '';
        updateAdminUIState();
        showToast(data.message || "Berhasil masuk ke Dashboard Admin lazuwa.id", "success");
    } catch (err) {
        showToast(err.message || "Username atau password salah!", "error");
    }
}

async function handleAdminLogout() {
    try {
        await apiRequest('api/auth.php', {
            method: 'POST',
            body: JSON.stringify({ action: 'logout' })
        });
    } catch (e) {
        // Abaikan error network saat logout
    }
    isAdminLoggedIn = false;
    updateAdminUIState();
    showToast("Anda telah keluar dari mode Admin.", "info");
}

function switchAdminTab(tab) {
    const tabProd = document.getElementById('admin-tab-produk');
    const tabToko = document.getElementById('admin-tab-toko');
    const btnProd = document.getElementById('tab-btn-produk');
    const btnToko = document.getElementById('tab-btn-toko');

    if (tab === 'produk') {
        tabProd.classList.remove('hidden');
        tabToko.classList.add('hidden');
        btnProd.classList.add('border-[#232323]', 'text-[#232323]', 'font-semibold');
        btnProd.classList.remove('border-transparent', 'text-[#5C5852]');
        btnToko.classList.remove('border-[#232323]', 'text-[#232323]', 'font-semibold');
        btnToko.classList.add('border-transparent', 'text-[#5C5852]');
    } else {
        tabProd.classList.add('hidden');
        tabToko.classList.remove('hidden');
        btnToko.classList.add('border-[#232323]', 'text-[#232323]', 'font-semibold');
        btnToko.classList.remove('border-transparent', 'text-[#5C5852]');
        btnProd.classList.remove('border-[#232323]', 'text-[#232323]', 'font-semibold');
        btnProd.classList.add('border-transparent', 'text-[#5C5852]');
    }
}

// ==================== UPLOAD & PREVIEW FOTO PRODUK ====================
function handleImageUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    // Kompresi gambar menggunakan canvas sebelum disimpan ke MySQL
    const reader = new FileReader();
    reader.onload = function (e) {
        const img = new Image();
        img.onload = function () {
            const canvas = document.createElement('canvas');
            const MAX_WIDTH = 600;
            const scaleSize = MAX_WIDTH / img.width;
            canvas.width = img.width > MAX_WIDTH ? MAX_WIDTH : img.width;
            canvas.height = img.width > MAX_WIDTH ? img.height * scaleSize : img.height;

            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

            uploadedBase64Image = canvas.toDataURL('image/jpeg', 0.8);
            document.getElementById('prod-image-url').value = '';

            const previewBox = document.getElementById('prod-image-preview-box');
            const previewImg = document.getElementById('prod-image-preview');
            previewImg.src = uploadedBase64Image;
            previewBox.classList.remove('hidden');
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

function previewImageUrl(url) {
    const previewBox = document.getElementById('prod-image-preview-box');
    const previewImg = document.getElementById('prod-image-preview');
    if (url && url.trim() !== '') {
        uploadedBase64Image = '';
        document.getElementById('prod-image-file').value = '';
        previewImg.src = url;
        previewBox.classList.remove('hidden');
    } else if (!uploadedBase64Image) {
        previewBox.classList.add('hidden');
    }
}

// ==================== CRUD PRODUK ADMIN ====================
async function handleSaveProduct(e) {
    e.preventDefault();

    const id = document.getElementById('prod-id').value;
    const name = document.getElementById('prod-name').value.trim();
    const category = document.getElementById('prod-category').value;
    const urlInput = document.getElementById('prod-image-url').value.trim();
    const description = document.getElementById('prod-desc').value.trim();
    const linkTiktok = document.getElementById('prod-link-tiktok').value.trim();
    const linkShopee = document.getElementById('prod-link-shopee').value.trim();
    const linkBlibli = document.getElementById('prod-link-blibli').value.trim();

    let finalImage = uploadedBase64Image || urlInput;

    try {
        const data = await apiRequest('api/products.php', {
            method: 'POST',
            body: JSON.stringify({
                action: 'save',
                id,
                name,
                category,
                image: finalImage,
                description,
                linkTiktok,
                linkShopee,
                linkBlibli
            })
        });

        await loadProductsFromServer();
        updateProductCounters();
        cancelEditProduct();
        renderAdminProductList();
        renderProducts();
        renderHomeCategoryCards();
        showToast(data.message || "Produk berhasil disimpan!", "success");
    } catch (err) {
        if (err.status === 401) {
            isAdminLoggedIn = false;
            updateAdminUIState();
        }
        showToast(err.message || "Gagal menyimpan produk.", "error");
    }
}

function editProduct(id) {
    const prod = products.find(p => String(p.id) === String(id));
    if (!prod) return;

    document.getElementById('prod-id').value = prod.id;
    document.getElementById('prod-name').value = prod.name;
    document.getElementById('prod-category').value = prod.category;
    document.getElementById('prod-desc').value = prod.description;
    document.getElementById('prod-link-tiktok').value = prod.linkTiktok || '';
    document.getElementById('prod-link-shopee').value = prod.linkShopee || '';
    document.getElementById('prod-link-blibli').value = prod.linkBlibli || '';

    if (prod.image && prod.image.startsWith('data:image')) {
        uploadedBase64Image = prod.image;
        document.getElementById('prod-image-url').value = '';
    } else {
        uploadedBase64Image = '';
        document.getElementById('prod-image-url').value = prod.image || '';
    }

    if (prod.image) {
        document.getElementById('prod-image-preview').src = prod.image;
        document.getElementById('prod-image-preview-box').classList.remove('hidden');
    }

    document.getElementById('form-product-title').textContent = "Edit Produk";
    document.getElementById('submit-product-btn').textContent = "Simpan Perubahan";
    document.getElementById('cancel-edit-btn').classList.remove('hidden');

    document.getElementById('product-form').scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function cancelEditProduct() {
    document.getElementById('product-form').reset();
    document.getElementById('prod-id').value = '';
    uploadedBase64Image = '';
    document.getElementById('prod-image-preview-box').classList.add('hidden');
    document.getElementById('form-product-title').textContent = "Tambah Produk Baru";
    document.getElementById('submit-product-btn').textContent = "Simpan ke Keranjang Katalog";
    document.getElementById('cancel-edit-btn').classList.add('hidden');
}

function renderAdminProductList() {
    const listEl = document.getElementById('admin-product-list');
    updateProductCounters();

    if (products.length === 0) {
        listEl.innerHTML = `<p class="text-xs text-[#5C5852] text-center py-8">Belum ada produk. Silakan tambah produk di formulir samping.</p>`;
        return;
    }

    listEl.innerHTML = products.map(prod => {
        const fallbackImg = `https://placehold.co/200x260/DCD7CE/232323?text=${encodeURIComponent(prod.name)}`;
        const safeName = escapeHtml(prod.name);
        const safeCat = escapeHtml(prod.category);
        const safeDesc = escapeHtml(prod.description);
        const safeImg = escapeHtml(prod.image || fallbackImg);

        return `
            <div class="bg-[#FFFFFF] rounded-xl p-4 border border-[#D6D1C9] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div class="flex items-start gap-3.5">
                    <img src="${safeImg}" onerror="this.src='${fallbackImg}'" alt="${safeName}" class="w-16 h-20 rounded-lg object-cover border border-[#E8E5E0] flex-shrink-0">
                    <div>
                        <span class="text-[9px] uppercase tracking-[0.2em] px-2.5 py-0.5 rounded-full bg-[#E8E5E0] text-[#232323] font-medium">${safeCat}</span>
                        <h3 class="font-serif text-lg font-semibold text-[#232323] mt-1">${safeName}</h3>
                        <p class="text-[11px] text-[#5C5852] line-clamp-2 mt-0.5">${safeDesc}</p>
                        <div class="flex flex-wrap gap-1.5 mt-2">
                            ${prod.linkTiktok ? '<span class="text-[9px] px-2 py-0.5 rounded bg-[#232323] text-[#FAF9F6]">TikTok ✓</span>' : ''}
                            ${prod.linkShopee ? '<span class="text-[9px] px-2 py-0.5 rounded bg-[#EE4D2D]/15 text-[#EE4D2D] font-medium">Shopee ✓</span>' : ''}
                            ${prod.linkBlibli ? '<span class="text-[9px] px-2 py-0.5 rounded bg-[#0095DA]/15 text-[#0095DA] font-medium">Blibli ✓</span>' : ''}
                        </div>
                    </div>
                </div>

                <div class="flex items-center gap-2 self-end sm:self-center flex-shrink-0">
                    <button onclick="editProduct('${prod.id}')" class="px-3.5 py-2 rounded-lg bg-[#FAF9F6] border border-[#D6D1C9] hover:border-[#232323] text-[#232323] text-xs flex items-center gap-1 transition-colors">
                        <i data-lucide="edit-3" class="w-3.5 h-3.5"></i> Edit
                    </button>
                    <button onclick="confirmDeleteProduct('${prod.id}')" class="px-3.5 py-2 rounded-lg bg-red-50 border border-red-200 hover:bg-red-600 hover:text-white text-red-700 text-xs flex items-center gap-1 transition-colors">
                        <i data-lucide="trash-2" class="w-3.5 h-3.5"></i> Hapus
                    </button>
                </div>
            </div>
        `;
    }).join('');

    lucide.createIcons();
}

// ==================== KONFIRMASI HAPUS & RESET ====================
function confirmDeleteProduct(id) {
    const prod = products.find(p => String(p.id) === String(id));
    if (!prod) return;

    document.getElementById('confirm-modal-text').textContent = `Apakah Anda yakin ingin menghapus "${prod.name}" dari keranjang?`;
    const yesBtn = document.getElementById('confirm-modal-yes');
    yesBtn.onclick = async function () {
        try {
            await apiRequest('api/products.php', {
                method: 'POST',
                body: JSON.stringify({ action: 'delete', id: prod.id })
            });
            await loadProductsFromServer();
            updateProductCounters();
            renderAdminProductList();
            renderProducts();
            renderHomeCategoryCards();
            closeConfirmModal();
            showToast("Produk berhasil dihapus.", "info");
        } catch (err) {
            closeConfirmModal();
            if (err.status === 401) {
                isAdminLoggedIn = false;
                updateAdminUIState();
            }
            showToast(err.message || "Gagal menghapus produk.", "error");
        }
    };

    document.getElementById('confirm-modal').classList.remove('hidden');
}

function closeConfirmModal() {
    document.getElementById('confirm-modal').classList.add('hidden');
}

function resetToDefaultData() {
    document.getElementById('confirm-modal-text').textContent = "Kembalikan semua daftar produk dan link toko ke pengaturan awal lazuwa.id?";
    const yesBtn = document.getElementById('confirm-modal-yes');
    yesBtn.onclick = async function () {
        try {
            await apiRequest('api/products.php', {
                method: 'POST',
                body: JSON.stringify({ action: 'reset' })
            });
            await Promise.all([loadProductsFromServer(), loadStoreLinksFromServer()]);
            updateProductCounters();
            renderStoreLinks();
            renderAdminProductList();
            populateStoreSettingsForm();
            renderProducts();
            renderHomeCategoryCards();
            closeConfirmModal();
            showToast("Data berhasil dikembalikan ke bawaan awal.", "success");
        } catch (err) {
            closeConfirmModal();
            if (err.status === 401) {
                isAdminLoggedIn = false;
                updateAdminUIState();
            }
            showToast(err.message || "Gagal mereset data.", "error");
        }
    };
    document.getElementById('confirm-modal').classList.remove('hidden');
}

// ==================== PENGATURAN LINK TOKO BERANDA ====================
function populateStoreSettingsForm() {
    document.getElementById('setting-store-shopee').value = storeLinks.shopee || '';
    document.getElementById('setting-store-tiktok').value = storeLinks.tiktok || '';
    document.getElementById('setting-store-blibli').value = storeLinks.blibli || '';
}

async function handleSaveStoreLinks(e) {
    e.preventDefault();
    const payload = {
        shopee: document.getElementById('setting-store-shopee').value.trim(),
        tiktok: document.getElementById('setting-store-tiktok').value.trim(),
        blibli: document.getElementById('setting-store-blibli').value.trim()
    };

    try {
        const data = await apiRequest('api/stores.php', {
            method: 'POST',
            body: JSON.stringify(payload)
        });
        storeLinks = payload;
        renderStoreLinks();
        showToast(data.message || "Link toko di halaman Beranda berhasil diperbarui!", "success");
    } catch (err) {
        if (err.status === 401) {
            isAdminLoggedIn = false;
            updateAdminUIState();
        }
        showToast(err.message || "Gagal menyimpan pengaturan toko.", "error");
    }
}

// ==================== TOAST NOTIFICATION ====================
function showToast(message, type = "info") {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');

    const bgClass = type === 'error' ? 'bg-red-800 text-white' : 'bg-[#232323] text-[#FAF9F6]';
    toast.className = `${bgClass} px-4 py-3 rounded-xl shadow-lg border border-[#D6D1C9]/30 text-xs flex items-center justify-between gap-3 pointer-events-auto fade-in`;
    toast.innerHTML = `
        <span>${escapeHtml(message)}</span>
        <button onclick="this.parentElement.remove()" class="opacity-70 hover:opacity-100">&times;</button>
    `;
    container.appendChild(toast);

    setTimeout(() => {
        if (toast.parentElement) toast.remove();
    }, 3500);
}