// ===== المتغيرات العامة =====
let appState = {
    user: null,
    products: [],
    cart: [],
    favorites: [],
    messages: [],
    notifications: [],
    currentCategory: 'all',
    currentSort: 'recommended',
    searchQuery: '',
    isLoading: false,
    currentPage: 1,
    productsPerPage: 10,
    currentProduct: null,
    selectedCurrency: 'SAR',
    merchantRequests: [],
    ownerProducts: [],
    selectedColors: [],
    selectedImages: [],
    merchantSelectedColors: [],
    merchantSelectedImages: [],
    exchangeRates: {
        SAR: 1,
        EGP: 8.08,
        AED: 0.98,
        JOD: 0.19,
        KWD: 0.082,
        QAR: 0.98,
        BHD: 0.10,
        OMR: 0.10,
        IQD: 1312.50,
        LBP: 1507.50,
        LYD: 0.52,
        ILS: 1.01,
        SYP: 1312.50,
        TND: 0.82,
        DZD: 36.75,
        MAD: 2.68,
        SDG: 61.25,
        YER: 67.38,
        SOS: 571.88,
        DJF: 177.75,
        KMF: 49.38,
        MRU: 3.75
    }
};

// ===== تهيئة التطبيق =====
document.addEventListener('DOMContentLoaded', function() {
    // إظهار شاشة التحميل
    showLoadingScreen();
    
    // محاكاة تحميل البيانات
    setTimeout(() => {
        hideLoadingScreen();
        showWelcomeScreen();
        initializeApp();
    }, 2000);
});

function showLoadingScreen() {
    document.getElementById('loadingScreen').classList.remove('hidden');
}

function hideLoadingScreen() {
    document.getElementById('loadingScreen').classList.add('hidden');
}

function showWelcomeScreen() {
    document.getElementById('welcomeScreen').classList.remove('hidden');
}

function hideWelcomeScreen() {
    document.getElementById('welcomeScreen').classList.add('hidden');
}

function showAuthScreen() {
    document.getElementById('authScreen').classList.remove('hidden');
}

function hideAuthScreen() {
    document.getElementById('authScreen').classList.add('hidden');
}

function showApp() {
    document.getElementById('appContainer').classList.add('active');
}

function initializeApp() {
    // إعداد مستمعي الأحداث
    setupEventListeners();
    
    // تحميل البيانات من التخزين المحلي
    loadFromLocalStorage();
    
    // تحميل المنتجات
    loadProducts();
    
    // تحديث واجهة المستخدم
    updateUI();
}

// ===== إعداد مستمعي الأحداث =====
function setupEventListeners() {
    // أزرار شاشة الترحيب
    document.getElementById('getStartedBtn').addEventListener('click', () => {
        hideWelcomeScreen();
        showAuthScreen();
    });
    
    // أزرار شاشة المصادقة
    document.getElementById('backToWelcome').addEventListener('click', () => {
        hideAuthScreen();
        showWelcomeScreen();
    });
    
    // تبويبات المصادقة
    document.querySelectorAll('.auth-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            switchAuthTab(tab.dataset.tab);
        });
    });
    
    // نماذج المصادقة
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    document.getElementById('registerForm').addEventListener('submit', handleRegister);
    
    // اختيار الدولة
    document.getElementById('countrySelect').addEventListener('change', updateCountryCode);
    document.getElementById('countrySelectRegister').addEventListener('change', updateCountryCodeRegister);
    
    // أزرار إظهار/إخفاء كلمة المرور
    document.querySelectorAll('.toggle-password').forEach(btn => {
        btn.addEventListener('click', togglePasswordVisibility);
    });
    
    // زر الإعدادات الجديد
    document.getElementById('settingsBtn').addEventListener('click', showSettingsModal);
    
    // أزرار الشريط العلوي
    document.getElementById('searchBtn').addEventListener('click', toggleSearchBar);
    document.getElementById('notificationBtn').addEventListener('click', showNotificationsModal);
    document.getElementById('cartBtn').addEventListener('click', showCartModal);
    
    // شريط البحث
    document.getElementById('searchInput').addEventListener('input', handleSearch);
    
    // الفئات
    document.querySelectorAll('.category-card').forEach(card => {
        card.addEventListener('click', () => {
            filterByCategory(card.dataset.category);
        });
    });
    
    // الترتيب
    document.getElementById('sortSelect').addEventListener('change', handleSort);
    
    // زر الفلتر
    document.getElementById('filterBtn').addEventListener('click', showFilterModal);
    
    // زر تحميل المزيد
    document.getElementById('loadMoreBtn').addEventListener('click', loadMoreProducts);
    
    // أزرار عرض الكل
    document.getElementById('allCategoriesBtn').addEventListener('click', showAllCategories);
    document.getElementById('allOffersBtn').addEventListener('click', showAllOffers);
    document.getElementById('allSellersBtn').addEventListener('click', showAllSellers);
    
    // الشريط السفلي
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', () => {
            navigateToPage(item.dataset.page);
        });
    });
    
    // أزرار إغلاق النوافذ المنبثقة
    document.querySelectorAll('.close-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const modal = e.target.closest('.modal-content')?.parentElement;
            if (modal) {
                modal.style.display = 'none';
            }
        });
    });

    // فتح نافذة الشروط والأحكام (Register)
    const termsModal = document.getElementById('termsModal');
    const viewTerms = document.getElementById('viewTermsLink');
    if (viewTerms && termsModal) {
        viewTerms.addEventListener('click', (e) => {
            e.preventDefault();
            termsModal.dataset.target = 'register';
            termsModal.style.display = 'flex';
        });
    }

    // فتح نافذة الشروط والأحكام (Login)
    const viewTermsLogin = document.getElementById('viewTermsLinkLogin');
    if (viewTermsLogin && termsModal) {
        viewTermsLogin.addEventListener('click', (e) => {
            e.preventDefault();
            termsModal.dataset.target = 'login';
            termsModal.style.display = 'flex';
        });
    }

    // زر إغلاق داخل مودال الشروط
    const closeTermsBtn = document.getElementById('closeTermsModal');
    if (closeTermsBtn) closeTermsBtn.addEventListener('click', closeTermsModal);

    // زر الموافقة على الشروط
    const acceptTermsBtn = document.getElementById('acceptTermsBtn');
    if (acceptTermsBtn) acceptTermsBtn.addEventListener('click', closeTermsModal);

    // نافذة الإعدادات
    document.getElementById('closeSettingsModal').addEventListener('click', closeSettingsModal);
    
    // تبويبات الإعدادات
    document.querySelectorAll('.settings-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            switchSettingsTab(tab.dataset.tab);
        });
    });
    
    // نموذج الملف الشخصي
    document.getElementById('saveProfileBtn').addEventListener('click', saveProfileInfo);
    
    // نموذج التاجر
    document.getElementById('submitMerchantBtn').addEventListener('click', submitMerchantRequest);
    
    // دخول لوحة المالك
    document.getElementById('loginOwnerBtn').addEventListener('click', loginAsOwner);
    
    // أزرار إدارة طلبات التجار
    document.addEventListener('click', (e) => {
        if (e.target.closest('[data-action="accept"]')) {
            handleMerchantRequest(e.target.closest('[data-action="accept"]'), 'accept');
        }
        if (e.target.closest('[data-action="reject"]')) {
            handleMerchantRequest(e.target.closest('[data-action="reject"]'), 'reject');
        }
    });
    
    // زر إضافة منتج جديد
    document.getElementById('addProductBtn').addEventListener('click', showAddProductModal);
    document.getElementById('closeAddProductModal').addEventListener('click', closeAddProductModal);

    // نموذج إضافة المنتج
    document.getElementById('addProductForm').addEventListener('submit', handleAddProduct);

    // أزرار الألوان
    document.getElementById('addColorBtn').addEventListener('click', addProductColor);

    // رفع الصور
    document.getElementById('productImages').addEventListener('change', handleProductImages);

    // زر إضافة منتج تاجر
    const merchantAddProductBtn = document.getElementById('merchantAddProductBtn');
    if (merchantAddProductBtn) {
        merchantAddProductBtn.addEventListener('click', showMerchantAddProductModal);
    }
    document.getElementById('closeMerchantAddProductModal').addEventListener('click', closeMerchantAddProductModal);

    // نموذج إضافة منتج التاجر
    document.getElementById('merchantAddProductForm').addEventListener('submit', handleMerchantAddProduct);

    // أزرار ألوان التاجر
    document.getElementById('merchantAddColorBtn').addEventListener('click', addMerchantProductColor);

    // رفع صور التاجر
    document.getElementById('merchantProductImages').addEventListener('change', handleMerchantProductImages);
    
    // نافذة تفاصيل المنتج
    document.getElementById('closeProductModal').addEventListener('click', closeProductModal);
    document.getElementById('addToFavoritesBtn').addEventListener('click', toggleFavoriteFromModal);
    document.getElementById('addToCartBtn').addEventListener('click', addToCartFromModal);
    document.getElementById('contactSellerBtn').addEventListener('click', openMessagesModal);
    
    // معرض الصور
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('thumbnail')) {
            changeMainImage(e.target);
        }
    });
    
    // خيارات المنتج
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('color-option')) {
            selectColor(e.target);
        }
        if (e.target.classList.contains('size-option')) {
            selectSize(e.target);
        }
    });
    
    // أزرار الكمية
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('quantity-btn')) {
            if (e.target.classList.contains('minus')) {
                decreaseQuantity();
            } else if (e.target.classList.contains('plus')) {
                increaseQuantity();
            }
        }
    });
    
    // نافذة الرسائل
    document.getElementById('closeMessagesModal').addEventListener('click', closeMessagesModal);
    document.querySelectorAll('.message-item').forEach(item => {
        item.addEventListener('click', () => {
            openChat(item);
        });
    });
    
    // نافذة السلة
    document.getElementById('closeCartModal').addEventListener('click', closeCartModal);
    document.getElementById('checkoutBtn').addEventListener('click', checkout);
    document.getElementById('currencySelect').addEventListener('change', handleCurrencyChange);
    
    // نافذة الإشعارات
    document.getElementById('closeNotificationsModal').addEventListener('click', closeNotificationsModal);
    
    // نافذة الملف الشخصي
    document.getElementById('closeProfileModal').addEventListener('click', closeProfileModal);
    
    // أزرار الملف الشخصي
    document.getElementById('personalInfoBtn').addEventListener('click', showPersonalInfo);
    document.getElementById('addressesBtn').addEventListener('click', showAddresses);
    document.getElementById('paymentMethodsBtn').addEventListener('click', showPaymentMethods);
    document.getElementById('ordersBtn').addEventListener('click', showOrders);
    document.getElementById('favoritesBtn').addEventListener('click', showFavorites);
    document.getElementById('settingsBtn').addEventListener('click', showSettings);
    document.getElementById('helpBtn').addEventListener('click', showHelp);
    document.getElementById('logoutBtn').addEventListener('click', handleLogout);
    document.getElementById('editProfileBtn').addEventListener('click', editProfile);
    document.getElementById('changeAvatarBtn').addEventListener('click', changeAvatar);
    
    // نافذة الفلاتر
    document.getElementById('closeFilterModal').addEventListener('click', closeFilterModal);
    document.getElementById('resetFiltersBtn').addEventListener('click', resetFilters);
    document.getElementById('applyFiltersBtn').addEventListener('click', applyFilters);
    
    // النقر خارج النوافذ المنبثقة (overlay) — الآن يتعامل مع مودال الشروط بطريقة آمنة
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                const parent = overlay.parentElement;
                if (!parent) return;
                if (parent.id === 'termsModal') {
                    closeTermsModal();
                } else {
                    parent.style.display = 'none';
                }
            }
        });
    });
    
    // النقر على المنتجات لإظهار التفاصيل
    document.addEventListener('click', (e) => {
        if (e.target.closest('.product-card') && !e.target.closest('.favorite-btn') && !e.target.closest('.add-to-cart-btn')) {
            const productCard = e.target.closest('.product-card');
            const productId = productCard.querySelector('.favorite-btn')?.dataset.id;
            if (productId) {
                showProductDetails(parseInt(productId));
            }
        }
    });
    
    // إدارة ألوان المنتج
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('selected-color')) {
            removeProductColor(e.target);
        }
    });

    // إضافة مستمع أحداث النقر المزدوج على أيقونات التواصل الاجتماعي
    setupSocialIconListeners();
}

// ===== نظام الأيقونات الاجتماعية للبائعين =====
function setupSocialIconListeners() {
    const socialIcons = document.querySelectorAll('.social-icon');
    const clickCounts = new Map();
    const clickTimers = new Map();

    socialIcons.forEach(icon => {
        const container = icon.closest('.social-icons');
        const tooltipContainer = icon.closest('.tooltip-container');
        const platformsData = container ? JSON.parse(container.dataset.sellerPlatforms || '{}') : {};
        
        // تحديث Tooltip عند التمرير فوق الأيقونة مباشرة
        icon.addEventListener('mouseenter', (e) => {
            e.preventDefault();
            e.stopPropagation();

            const platform = icon.dataset.platform;
            const platformInfo = platformsData[platform];

            if (platformInfo && tooltipContainer) {
                // إظهار الـ tooltip
                const tooltip = tooltipContainer.querySelector('.tooltip');
                if (tooltip) {
                    tooltip.style.opacity = '1';
                    tooltip.style.visibility = 'visible';
                    tooltip.style.top = '-160px';
                    tooltip.style.pointerEvents = 'auto';
                }
                updateTooltipInfo(tooltipContainer, platformInfo);
            }
        });

        // إخفاء Tooltip عند إزالة الماوس من الأيقونة
        icon.addEventListener('mouseleave', (e) => {
            e.preventDefault();
            e.stopPropagation();

            const tooltip = tooltipContainer.querySelector('.tooltip');
            if (tooltip) {
                tooltip.style.opacity = '0';
                tooltip.style.visibility = 'hidden';
                tooltip.style.pointerEvents = 'none';
            }
        });

        // معالجة النقر المزدوج
        icon.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();

            const platform = icon.dataset.platform;
            const url = icon.dataset.url;
            const key = `${tooltipContainer.dataset.sellerId}-${platform}`;

            // التحقق من وجود حساب على المنصة
            if (!url || url.trim() === '') {
                showToast(`هذا المتجر لا يملك حساب على ${getPlatformName(platform)}`, 'warning');
                return;
            }

            // زيادة عداد النقرات
            if (!clickCounts.has(key)) {
                clickCounts.set(key, 0);
            }

            clickCounts.set(key, clickCounts.get(key) + 1);

            // إلغاء المؤقت السابق إن وجد
            if (clickTimers.has(key)) {
                clearTimeout(clickTimers.get(key));
            }

            // إذا تم النقر مرتين في خلال 300ms
            if (clickCounts.get(key) === 2) {
                // فتح الرابط في نافذة جديدة
                window.open(url, '_blank');
                clickCounts.set(key, 0);
            } else {
                // إعادة تعيين العداد بعد 300ms إذا لم يكن هناك نقرة ثانية
                const timer = setTimeout(() => {
                    clickCounts.set(key, 0);
                }, 300);
                clickTimers.set(key, timer);
            }
        });
    });
}

function updateTooltipInfo(tooltipContainer, platformInfo) {
    const tooltip = tooltipContainer.querySelector('.tooltip');
    
    if (!tooltip) return;

    const nameElement = tooltip.querySelector('.platform-name');
    const usernameElement = tooltip.querySelector('.platform-username');
    const statsElement = tooltip.querySelector('.platform-stats');
    const imgElement = tooltip.querySelector('.platform-img');

    // إضافة تأثير الفيد
    if (nameElement) {
        nameElement.classList.add('updating');
        nameElement.textContent = platformInfo.name;
        setTimeout(() => nameElement.classList.remove('updating'), 300);
    }
    
    if (usernameElement) {
        usernameElement.classList.add('updating');
        usernameElement.textContent = platformInfo.username;
        setTimeout(() => usernameElement.classList.remove('updating'), 300);
    }
    
    if (statsElement) {
        statsElement.classList.add('updating');
        statsElement.textContent = `${platformInfo.rating} ⭐ | ${platformInfo.followers} متابع`;
        setTimeout(() => statsElement.classList.remove('updating'), 300);
    }
    
    if (imgElement) {
        // استخدام الصورة كخلفية وإخفاء النص
        imgElement.classList.add('updating');
        imgElement.style.backgroundImage = `url('${platformInfo.avatar}')`;
        imgElement.style.fontSize = '0';
        setTimeout(() => imgElement.classList.remove('updating'), 400);
    }
}

function getPlatformName(platform) {
    const platforms = {
        instagram: 'إنستغرام',
        facebook: 'فيسبوك',
        youtube: 'يوتيوب'
    };
    return platforms[platform] || platform;
}

// ===== نظام الإعدادات =====
function showSettingsModal() {
    document.getElementById('settingsModal').style.display = 'flex';
    loadUserProfile();
    loadMerchantRequests();
}

function closeSettingsModal() {
    document.getElementById('settingsModal').style.display = 'none';
}

function switchSettingsTab(tab) {
    document.querySelectorAll('.settings-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.settings-panel').forEach(p => p.classList.remove('active'));
    
    document.querySelector(`[data-tab="${tab}"]`).classList.add('active');
    document.getElementById(`${tab}Panel`).classList.add('active');
}

function loadUserProfile() {
    if (appState.user) {
        document.getElementById('profilePhone').value = appState.user.phone || '';
        document.getElementById('profileFullName').value = appState.user.name || '';
        document.getElementById('profileEmailInput').value = appState.user.email || '';
    }
}

function saveProfileInfo() {
    const phone = document.getElementById('profilePhone').value;
    const fullName = document.getElementById('profileFullName').value;
    const email = document.getElementById('profileEmailInput').value;
    
    if (!phone || !fullName || !email) {
        showToast('يرجى ملء جميع الحقول المطلوبة', 'error');
        return;
    }
    
    if (!validatePhone(phone)) {
        showToast('رقم الهاتف غير صحيح', 'error');
        return;
    }
    
    if (!validateEmail(email)) {
        showToast('البريد الإلكتروني غير صحيح', 'error');
        return;
    }
    
    // تحديث معلومات المستخدم
    if (!appState.user) {
        appState.user = {};
    }
    
    appState.user.phone = phone;
    appState.user.name = fullName;
    appState.user.email = email;
    
    saveToLocalStorage();
    showToast('تم حفظ المعلومات بنجاح', 'success');
}

function submitMerchantRequest() {
    const phone = document.getElementById('merchantPhone').value;
    const storeName = document.getElementById('storeName').value;
    const storeEmail = document.getElementById('storeEmail').value;
    const businessField = document.getElementById('businessField').value;
    
    if (!phone || !storeName || !storeEmail || !businessField) {
        showToast('يرجى ملء جميع الحقول المطلوبة', 'error');
        return;
    }
    
    if (!validatePhone(phone)) {
        showToast('رقم الهاتف غير صحيح', 'error');
        return;
    }
    
    if (!validateEmail(storeEmail)) {
        showToast('البريد الإلكتروني غير صحيح', 'error');
        return;
    }
    
    // إنشاء طلب جديد
    const request = {
        id: Date.now(),
        merchantPhone: phone,
        storeName: storeName,
        storeEmail: storeEmail,
        businessField: businessField,
        status: 'pending',
        submittedAt: new Date().toISOString()
    };
    
    appState.merchantRequests.push(request);
    saveToLocalStorage();
    
    showToast('تم تقديم طلبك بنجاح، سيتم مراجعته قريباً', 'success');
    
    // إعادة تعيين النموذج
    document.getElementById('merchantPhone').value = '';
    document.getElementById('storeName').value = '';
    document.getElementById('storeEmail').value = '';
    document.getElementById('businessField').value = '';
}

function loginAsOwner() {
    const password = document.getElementById('ownerPassword').value;
    
    if (password === 'zerox08112007') {
        document.querySelector('.owner-login').style.display = 'none';
        document.querySelector('.owner-panels').style.display = 'block';
        showToast('تم الدخول إلى لوحة المالك بنجاح', 'success');
        loadOwnerData();
    } else {
        showToast('كلمة المرور غير صحيحة', 'error');
    }
}

function handleMerchantRequest(button, action) {
    const requestItem = button.closest('.request-item');
    const requestId = requestItem.dataset.id;
    
    if (action === 'accept') {
        // قبول الطلب
        button.disabled = true;
        button.nextElementSibling.disabled = true;
        button.innerHTML = '<i class="fas fa-check"></i> تم القبول';
        button.classList.remove('btn-success');
        button.classList.add('btn-secondary');
        
        // تحديث الحالة
        const request = appState.merchantRequests.find(r => r.id == requestId);
        if (request) {
            request.status = 'accepted';
            saveToLocalStorage();
        }
        
        showToast('تم قبول طلب التاجر بنجاح', 'success');
    } else if (action === 'reject') {
        // رفض الطلب
        button.disabled = true;
        button.previousElementSibling.disabled = true;
        button.innerHTML = '<i class="fas fa-times"></i> تم الرفض';
        button.classList.remove('btn-danger');
        button.classList.add('btn-secondary');
        
        // تحديث الحالة
        const request = appState.merchantRequests.find(r => r.id == requestId);
        if (request) {
            request.status = 'rejected';
            saveToLocalStorage();
        }
        
        showToast('تم رفض طلب التاجر', 'warning');
    }
}

function showAddProductModal() {
    document.getElementById('addProductModal').style.display = 'flex';
}

function closeAddProductModal() {
    document.getElementById('addProductModal').style.display = 'none';
    // إعادة تعيين النموذج
    document.getElementById('addProductForm').reset();
    appState.selectedColors = [];
    appState.selectedImages = [];
    updateSelectedColors();
    updateImagePreview();
}

function handleAddProduct(e) {
    e.preventDefault();
    
    const name = document.getElementById('productName').value;
    const category = document.getElementById('productCategory').value;
    const description = document.getElementById('productDescription').value;
    const quantity = parseInt(document.getElementById('productQuantity').value);
    const price = parseFloat(document.getElementById('productPrice').value);
    const discount = parseFloat(document.getElementById('productDiscount').value) || 0;
    
    if (!name || !category || !description || !quantity || !price) {
        showToast('يرجى ملء جميع الحقول المطلوبة', 'error');
        return;
    }
    
    if (appState.selectedColors.length === 0) {
        showToast('يرجى إضافة لون واحد على الأقل', 'error');
        return;
    }
    
    if (appState.selectedImages.length === 0) {
        showToast('يرجى رفع صورة واحدة على الأقل', 'error');
        return;
    }
    
    // إنشاء منتج جديد
    const newProduct = {
        id: Date.now(),
        title: name,
        description: description,
        price: price,
        originalPrice: discount > 0 ? price + (price * discount / 100) : null,
        discount: discount,
        rating: 0,
        reviews: 0,
        image: appState.selectedImages[0],
        images: appState.selectedImages,
        category: category,
        seller: {
            id: 999,
            name: 'المتجر الرئيسي',
            avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=50&h=50&fit=crop&crop=face',
            rating: 5.0
        },
        colors: appState.selectedColors,
        sizes: ['S', 'M', 'L', 'XL'],
        inStock: true,
        quantity: quantity,
        isFavorite: false
    };
    
    appState.ownerProducts.push(newProduct);
    appState.products.unshift(newProduct);
    saveToLocalStorage();
    
    showToast('تم إضافة المنتج بنجاح', 'success');
    closeAddProductModal();
    renderProducts();
}

function addProductColor() {
    const colorPicker = document.getElementById('productColorPicker');
    const color = colorPicker.value;
    
    if (!appState.selectedColors.includes(color)) {
        appState.selectedColors.push(color);
        updateSelectedColors();
    }
}

function removeProductColor(colorElement) {
    const color = colorElement.style.backgroundColor;
    const hexColor = rgbToHex(color);
    
    appState.selectedColors = appState.selectedColors.filter(c => c !== hexColor);
    updateSelectedColors();
}

function updateSelectedColors() {
    const container = document.getElementById('selectedColors');
    container.innerHTML = '';
    
    appState.selectedColors.forEach(color => {
        const colorDiv = document.createElement('div');
        colorDiv.className = 'selected-color';
        colorDiv.style.backgroundColor = color;
        colorDiv.title = 'انقر لإزالة';
        container.appendChild(colorDiv);
    });
}

function handleProductImages(e) {
    const files = Array.from(e.target.files);
    
    if (files.length > 8) {
        showToast('يمكنك رفع 8 صور كحد أقصى', 'error');
        return;
    }
    
    files.forEach(file => {
        if (file.type && file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = function(evt) {
                appState.selectedImages.push(evt.target.result);
                updateImagePreview();
            };
            reader.readAsDataURL(file);
        }
    });
}

function updateImagePreview() {
    const container = document.getElementById('imagePreview');
    container.innerHTML = '';

    appState.selectedImages.forEach((image, index) => {
        const previewDiv = document.createElement('div');
        previewDiv.className = 'preview-image';

        const img = document.createElement('img');
        img.src = image;
        img.alt = `صورة ${index + 1}`;

        const removeBtn = document.createElement('button');
        removeBtn.className = 'remove-image';
        removeBtn.innerHTML = '×';
        removeBtn.onclick = () => {
            appState.selectedImages.splice(index, 1);
            updateImagePreview();
        };

        previewDiv.appendChild(img);
        previewDiv.appendChild(removeBtn);
        container.appendChild(previewDiv);
    });
}

// ===== دوال إضافة منتج التاجر =====
function showMerchantAddProductModal() {
    document.getElementById('merchantAddProductModal').style.display = 'flex';
}

function closeMerchantAddProductModal() {
    document.getElementById('merchantAddProductModal').style.display = 'none';
    // إعادة تعيين النموذج
    document.getElementById('merchantAddProductForm').reset();
    appState.merchantSelectedColors = [];
    appState.merchantSelectedImages = [];
    updateMerchantSelectedColors();
    updateMerchantImagePreview();
}

function handleMerchantAddProduct(e) {
    e.preventDefault();

    const name = document.getElementById('merchantProductName').value;
    const category = document.getElementById('merchantProductCategory').value;
    const description = document.getElementById('merchantProductDescription').value;
    const quantity = parseInt(document.getElementById('merchantProductQuantity').value);
    const price = parseFloat(document.getElementById('merchantProductPrice').value);
    const discount = parseFloat(document.getElementById('merchantProductDiscount').value) || 0;

    if (!name || !category || !description || !quantity || !price) {
        showToast('يرجى ملء جميع الحقول المطلوبة', 'error');
        return;
    }

    if (appState.merchantSelectedColors.length === 0) {
        showToast('يرجى إضافة لون واحد على الأقل', 'error');
        return;
    }

    if (appState.merchantSelectedImages.length === 0) {
        showToast('يرجى رفع صورة واحدة على الأقل', 'error');
        return;
    }

    // إنشاء منتج جديد للتاجر
    const newProduct = {
        id: Date.now(),
        title: name,
        description: description,
        price: price,
        originalPrice: discount > 0 ? price + (price * discount / 100) : null,
        discount: discount,
        rating: 0,
        reviews: 0,
        image: appState.merchantSelectedImages[0],
        images: appState.merchantSelectedImages,
        category: category,
        seller: {
            id: 999,
            name: 'متجر التاجر',
            avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=50&h=50&fit=crop&crop=face',
            rating: 4.5
        },
        colors: appState.merchantSelectedColors,
        sizes: ['S', 'M', 'L', 'XL'],
        inStock: true,
        quantity: quantity,
        isFavorite: false
    };

    appState.products.unshift(newProduct);
    saveToLocalStorage();

    showToast('تم إضافة المنتج بنجاح', 'success');
    closeMerchantAddProductModal();
    renderProducts();
}

function addMerchantProductColor() {
    const colorPicker = document.getElementById('merchantProductColorPicker');
    const color = colorPicker.value;

    if (!appState.merchantSelectedColors.includes(color)) {
        appState.merchantSelectedColors.push(color);
        updateMerchantSelectedColors();
    }
}

function removeMerchantProductColor(colorElement) {
    const color = colorElement.style.backgroundColor;
    const hexColor = rgbToHex(color);

    appState.merchantSelectedColors = appState.merchantSelectedColors.filter(c => c !== hexColor);
    updateMerchantSelectedColors();
}

function updateMerchantSelectedColors() {
    const container = document.getElementById('merchantSelectedColors');
    container.innerHTML = '';

    appState.merchantSelectedColors.forEach(color => {
        const colorDiv = document.createElement('div');
        colorDiv.className = 'selected-color';
        colorDiv.style.backgroundColor = color;
        colorDiv.title = 'انقر لإزالة';
        container.appendChild(colorDiv);
    });
}

function handleMerchantProductImages(e) {
    const files = Array.from(e.target.files);

    if (files.length > 8) {
        showToast('يمكنك رفع 8 صور كحد أقصى', 'error');
        return;
    }

    files.forEach(file => {
        if (file.type && file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = function(evt) {
                appState.merchantSelectedImages.push(evt.target.result);
                updateMerchantImagePreview();
            };
            reader.readAsDataURL(file);
        }
    });
}

function updateMerchantImagePreview() {
    const container = document.getElementById('merchantImagePreview');
    container.innerHTML = '';

    appState.merchantSelectedImages.forEach((image, index) => {
        const previewDiv = document.createElement('div');
        previewDiv.className = 'preview-image';

        const img = document.createElement('img');
        img.src = image;
        img.alt = `صورة ${index + 1}`;

        const removeBtn = document.createElement('button');
        removeBtn.className = 'remove-image';
        removeBtn.innerHTML = '×';
        removeBtn.onclick = () => {
            appState.merchantSelectedImages.splice(index, 1);
            updateMerchantImagePreview();
        };

        previewDiv.appendChild(img);
        previewDiv.appendChild(removeBtn);
        container.appendChild(previewDiv);
    });
}

function loadOwnerData() {
    // تحميل طلبات التجار
    const requestsContainer = document.querySelector('.merchant-requests');
    requestsContainer.innerHTML = '';
    
    appState.merchantRequests.forEach(request => {
        const requestDiv = document.createElement('div');
        requestDiv.className = 'request-item';
        requestDiv.dataset.id = request.id;
        
        const statusClass = request.status === 'accepted' ? 'accepted' : 
                           request.status === 'rejected' ? 'rejected' : 'pending';
        const statusText = request.status === 'accepted' ? 'مقبول' : 
                          request.status === 'rejected' ? 'مرفوض' : 'قيد الانتظار';
        
        requestDiv.innerHTML = `
            <div class="request-info">
                <h6>${request.storeName}</h6>
                <p>مجال: ${getBusinessFieldName(request.businessField)}</p>
                <p>تاريخ: ${new Date(request.submittedAt).toLocaleDateString('ar-SA')}</p>
                <p>الحالة: <span class="status-badge ${statusClass}">${statusText}</span></p>
            </div>
            <div class="request-actions">
                <button class="btn-success btn-small" data-action="accept" ${request.status !== 'pending' ? 'disabled' : ''}>
                    <i class="fas fa-check"></i> قبول
                </button>
                <button class="btn-danger btn-small" data-action="reject" ${request.status !== 'pending' ? 'disabled' : ''}>
                    <i class="fas fa-times"></i> رفض
                </button>
            </div>
        `;
        
        requestsContainer.appendChild(requestDiv);
    });
    
    // تحميل منتجات المالك
    updateOwnerProductsList();
}

function updateOwnerProductsList() {
    const container = document.querySelector('.product-management');
    container.innerHTML = '';
    
    appState.ownerProducts.forEach(product => {
        const productDiv = document.createElement('div');
        productDiv.className = 'product-item';
        
        productDiv.innerHTML = `
            <img src="${product.image}" alt="${product.title}">
            <div class="product-details">
                <h6>${product.title}</h6>
                <p>السعر: ${product.price} ريال</p>
                <p>الكمية: ${product.quantity}</p>
            </div>
            <div class="product-actions">
                <button class="btn-small" data-action="edit" data-id="${product.id}">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn-small btn-danger" data-action="delete" data-id="${product.id}">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        
        container.appendChild(productDiv);
    });
}

function getBusinessFieldName(field) {
    const names = {
        electronics: 'إلكترونيات',
        fashion: 'ملابس وأزياء',
        home: 'منزل وأثاث',
        beauty: 'جمال ومستحضرات',
        sports: 'رياضة ولياقة',
        food: 'طعام ومشروبات',
        toys: 'ألعاب وهدايا',
        // الفئات الجديدة
        pets: 'حيوانات',
        shops: 'محلات',
        books: 'كتب',
        cars: 'سيارات',
        motorcycles: 'دراجات نارية',
        apps: 'تطبيقات',
        other: 'أخرى'
    };
    return names[field] || field;
}

// ===== التعامل مع المصادقة =====
function switchAuthTab(tab) {
    document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
    
    document.querySelector(`[data-tab="${tab}"]`).classList.add('active');
    document.getElementById(`${tab}Form`).classList.add('active');
}

function handleLogin(e) {
    e.preventDefault();

    const acceptTerms = document.getElementById('acceptTermsLogin').checked;
    if (!acceptTerms) {
        showToast('يرجى الموافقة على الشروط والأحكام', 'error');
        indicateTermsNotAccepted('login');
        return;
    }

    const countrySelect = document.getElementById('countrySelect');
    const selectedOption = countrySelect.options[countrySelect.selectedIndex];
    const countryCode = document.getElementById('countryCode').textContent;
    const phoneNumber = document.getElementById('phoneNumber').value;
    const password = document.getElementById('password').value;
    const rememberMe = document.getElementById('rememberMe').checked;

    // التحقق من صحة البيانات
    if (!phoneNumber || !password) {
        showToast('يرجى إدخال جميع الحقول المطلوبة', 'error');
        return;
    }

    if (phoneNumber.length < 10) {
        showToast('رقم الهاتف يجب أن يكون 10 أرقام على الأقل', 'error');
        return;
    }
    
    // محاكاة تسجيل الدخول
    const user = {
        id: Date.now(),
        name: 'مستخدم جديد',
        phone: `${countryCode}${phoneNumber}`,
        email: 'user@example.com',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop&crop=face',
        country: selectedOption.text,
        currency: selectedOption.getAttribute('data-currency') || 'SAR'
    };
    
    appState.user = user;
    appState.selectedCurrency = user.currency;
    
    if (rememberMe) {
        localStorage.setItem('user', JSON.stringify(user));
        localStorage.setItem('selectedCurrency', user.currency);
    }
    
    showToast('تم تسجيل الدخول بنجاح', 'success');
    hideAuthScreen();
    showApp();
    updateUI();
}

function handleRegister(e) {
    e.preventDefault();

    const acceptTerms = document.getElementById('acceptTermsRegister').checked;
    if (!acceptTerms) {
        showToast('يرجى الموافقة على الشروط والأحكام', 'error');
        indicateTermsNotAccepted('register');
        return;
    }

    const name = document.getElementById('fullName').value;
    const email = document.getElementById('email').value;
    const countrySelect = document.getElementById('countrySelectRegister');
    const selectedOption = countrySelect.options[countrySelect.selectedIndex];
    const countryCode = document.getElementById('countryCodeRegister').textContent;
    const phoneNumber = document.getElementById('phoneNumberRegister').value;
    const password = document.getElementById('passwordRegister').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    // التحقق من صحة البيانات
    if (!name || !email || !phoneNumber || !password || !confirmPassword) {
        showToast('يرجى إدخال جميع الحقول المطلوبة', 'error');
        return;
    }

    if (password !== confirmPassword) {
        showToast('كلمتا المرور غير متطابقتين', 'error');
        return;
    }

    if (password.length < 6) {
        showToast('كلمة المرور يجب أن تكون 6 أحرف على الأقل', 'error');
        return;
    }

    if (phoneNumber.length < 10) {
        showToast('رقم الهاتف يجب أن يكون 10 أرقام على الأقل', 'error');
        return;
    }
    
    // محاكاة إنشاء الحساب
    const user = {
        id: Date.now(),
        name,
        phone: `${countryCode}${phoneNumber}`,
        email,
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop&crop=face',
        country: selectedOption.text,
        currency: selectedOption.getAttribute('data-currency') || 'SAR'
    };
    
    appState.user = user;
    appState.selectedCurrency = user.currency;
    
    localStorage.setItem('user', JSON.stringify(user));
    localStorage.setItem('selectedCurrency', user.currency);
    
    showToast('تم إنشاء الحساب بنجاح', 'success');
    hideAuthScreen();
    showApp();
    updateUI();
}

function updateCountryCode() {
    const select = document.getElementById('countrySelect');
    const selectedOption = select.options[select.selectedIndex];
    const countryCode = selectedOption.getAttribute('data-code');
    document.getElementById('countryCode').textContent = countryCode;
}

function updateCountryCodeRegister() {
    const select = document.getElementById('countrySelectRegister');
    const selectedOption = select.options[select.selectedIndex];
    const countryCode = selectedOption.getAttribute('data-code');
    document.getElementById('countryCodeRegister').textContent = countryCode;
}

function togglePasswordVisibility(e) {
    const button = e.currentTarget;
    const input = button.parentElement.querySelector('input');
    const icon = button.querySelector('i');
    
    if (input.type === 'password') {
        input.type = 'text';
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    } else {
        input.type = 'password';
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    }
}

// دالة لتسليط الانتباه على عبارة الشروط عند عدم الموافقة
function indicateTermsNotAccepted(form) {
    const cbId = form === 'login' ? 'acceptTermsLogin' : 'acceptTermsRegister';
    const cb = document.getElementById(cbId);
    let label = cb ? cb.closest('.terms-agreement') : null;

    // fallback: العثور على الرابط ثم العنصر الحاوي
    if (!label) {
        const link = form === 'login' ? document.getElementById('viewTermsLinkLogin') : document.getElementById('viewTermsLink');
        label = link ? link.closest('.terms-agreement') : null;
    }

    if (label) {
        // إضافة تأثير بصري مؤقت وهزة
        label.classList.add('highlight-terms', 'shake');
        setTimeout(() => label.classList.remove('shake'), 800);
        setTimeout(() => label.classList.remove('highlight-terms'), 1600);

        // عرض الشعار التحذيري المؤقت بجانب العبارة
        showTermsWarningBadge(label);
    }

    // نغمة اهتزاز خفيفة إن كانت API متاحة
    if (navigator.vibrate) navigator.vibrate(100);
}

// عرض شعار تحذيري صغير بجانب عبارة الشروط (يُزال تلقائياً)
function showTermsWarningBadge(label) {
    if (!label) return;
    // إذا الشعار موجود بالفعل فلا ننشئ آخر
    if (label.querySelector('.terms-warning')) {
        // إعادة تشغيل النبضة المرئية إن وُجدت
        const existing = label.querySelector('.terms-warning');
        existing.classList.remove('pulse');
        // force reflow
        void existing.offsetWidth;
        existing.classList.add('pulse');
        return;
    }

    const badge = document.createElement('span');
    badge.className = 'terms-warning';
    badge.innerHTML = '<i class="fas fa-exclamation-circle"></i>';
    // ضع الشعار داخل ال-label ليحترم الموضع RTL
    label.appendChild(badge);

    // ازل الشعار بعد مدة
    setTimeout(() => {
        badge.classList.add('fade-out');
        setTimeout(() => {
            if (badge.parentNode) badge.remove();
        }, 300);
    }, 2200);
}

// ===== التعامل مع المنتجات =====
function loadProducts() {
    // محاكاة تحميل المنتجات من API
    const sampleProducts = [
        {
            id: 1,
            title: 'هاتف ذكي متطور',
            description: 'هاتف ذكي بشاشة كبيرة 6.7 بوصة، كاميرا عالية الدقة 108 ميجابكسل، وبطارية تدوم طويلاً مع شحن سريع 67 واط. معالج سريع وأداء متميز.',
            price: 2500,
            originalPrice: 3000,
            discount: 17,
            rating: 4.5,
            reviews: 125,
            image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&h=400&fit=crop',
            images: [
                'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&h=400&fit=crop',
                'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=400&h=400&fit=crop',
                'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=400&h=400&fit=crop'
            ],
            category: 'electronics',
            seller: {
                id: 1,
                name: 'المتجر التقني',
                avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=50&h=50&fit=crop&crop=face',
                rating: 4.8
            },
            colors: ['#000000', '#FFFFFF', '#FF0000', '#0000FF'],
            sizes: ['S', 'M', 'L', 'XL'],
            inStock: true,
            quantity: 10,
            isFavorite: false
        },
        {
            id: 2,
            title: 'ساعة ذكية رياضية',
            description: 'ساعة ذكية بميزات تتبع اللياقة البدنية المتقدمة، مراقبة معدل ضربات القلب، إشعارات الهاتف، ومقاومة الماء حتى 50 متر.',
            price: 800,
            originalPrice: 1000,
            discount: 20,
            rating: 4.2,
            reviews: 89,
            image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop',
            images: [
                'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop',
                'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=400&h=400&fit=crop'
            ],
            category: 'electronics',
            seller: {
                id: 1,
                name: 'المتجر التقني',
                avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=50&h=50&fit=crop&crop=face',
                rating: 4.8
            },
            colors: ['#000000', '#FFFFFF', '#FF0000', '#00FF00'],
            sizes: ['S', 'M', 'L'],
            inStock: true,
            quantity: 15,
            isFavorite: false
        },
        {
            id: 3,
            title: 'حقيبة ظهر أنيقة',
            description: 'حقيبة ظهر مصنوعة من مواد عالية الجودة مع تصميم عصري، متعددة الجيوب، مناسبة للعمل والسفر والاستخدام اليومي.',
            price: 200,
            originalPrice: 250,
            discount: 20,
            rating: 4.7,
            reviews: 56,
            image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop',
            images: [
                'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop',
                'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=400&h=400&fit=crop'
            ],
            category: 'fashion',
            seller: {
                id: 2,
                name: 'متجر الأزياء',
                avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=50&h=50&fit=crop&crop=face',
                rating: 4.5
            },
            colors: ['#000000', '#8B4513', '#4B0082', '#2F4F4F'],
            sizes: ['S', 'M', 'L', 'XL'],
            inStock: true,
            quantity: 20,
            isFavorite: false
        },
        {
            id: 4,
            title: 'سماعات لاسلكية',
            description: 'سماعات لاسلكية عالية الجودة مع إلغاء الضوضاء النشط، بطارية تدوم 30 ساعة، ومقاومة للعرق والماء.',
            price: 300,
            originalPrice: 400,
            discount: 25,
            rating: 4.6,
            reviews: 203,
            image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop',
            images: [
                'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop',
                'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=400&h=400&fit=crop'
            ],
            category: 'electronics',
            seller: {
                id: 1,
                name: 'المتجر التقني',
                avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=50&h=50&fit=crop&crop=face',
                rating: 4.8
            },
            colors: ['#000000', '#FFFFFF'],
            sizes: ['S', 'M', 'L'],
            inStock: true,
            quantity: 25,
            isFavorite: false
        },
        {
            id: 5,
            title: 'قميص رجالي كلاسيكي',
            description: 'قميص رجالي مصنوع من القطن العالي الجودة بتصميم كلاسيكي، مناسب للمناسبات الرسمية والعمل.',
            price: 150,
            originalPrice: 200,
            discount: 25,
            rating: 4.3,
            reviews: 78,
            image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=400&h=400&fit=crop',
            images: [
                'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=400&h=400&fit=crop',
                'https://images.unsplash.com/photo-1621072156002-e2fccdc0b176?w=400&h=400&fit=crop'
            ],
            category: 'fashion',
            seller: {
                id: 2,
                name: 'متجر الأزياء',
                avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=50&h=50&fit=crop&crop=face',
                rating: 4.5
            },
            colors: ['#FFFFFF', '#0000FF', '#808080', '#000000'],
            sizes: ['S', 'M', 'L', 'XL', 'XXL'],
            inStock: true,
            quantity: 30,
            isFavorite: false
        },
        {
            id: 6,
            title: 'طقم أواني الطبخ',
            description: 'طقم أواني طبخ متكامل من مواد غير لاصقة وعالية الجودة، مناسب لجميع أنواع المواقد بما في ذلك الحث.',
            price: 500,
            originalPrice: 600,
            discount: 17,
            rating: 4.4,
            reviews: 92,
            image: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400&h=400&fit=crop',
            images: [
                'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400&h=400&fit=crop',
                'https://images.unsplash.com/photo-1583778176476-4a8b9f8d82e7?w=400&h=400&fit=crop'
            ],
            category: 'home',
            seller: {
                id: 3,
                name: 'متجر المنزل',
                avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=50&h=50&fit=crop&crop=face',
                rating: 4.6
            },
            colors: ['#000000', '#C0C0C0'],
            sizes: ['S', 'M', 'L'],
            inStock: true,
            quantity: 12,
            isFavorite: false
        }
    ];
    
    appState.products = sampleProducts;
    renderProducts();
}

function renderProducts() {
    const productsGrid = document.getElementById('productsGrid');
    productsGrid.innerHTML = '';
    
    let filteredProducts = filterProducts();
    
    const startIndex = 0;
    const endIndex = appState.currentPage * appState.productsPerPage;
    const productsToShow = filteredProducts.slice(startIndex, endIndex);
    
    if (productsToShow.length === 0) {
        productsGrid.innerHTML = '<p class="empty-message">لا توجد منتجات متاحة</p>';
        return;
    }
    
    productsToShow.forEach(product => {
        const productCard = createProductCard(product);
        productsGrid.appendChild(productCard);
    });
    
    // إظهار/إخفاء زر تحميل المزيد
    const loadMoreBtn = document.getElementById('loadMoreBtn');
    if (endIndex >= filteredProducts.length) {
        loadMoreBtn.style.display = 'none';
    } else {
        loadMoreBtn.style.display = 'block';
    }
}

function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    
    const discountBadge = product.discount > 0 ? 
        `<div class="product-badge">خصم ${product.discount}%</div>` : '';
    
    const favoriteClass = product.isFavorite ? 'active' : '';
    const convertedPrice = convertCurrency(product.price, appState.selectedCurrency);
    const convertedOriginalPrice = product.originalPrice ? convertCurrency(product.originalPrice, appState.selectedCurrency) : null;
    
    card.innerHTML = `
        <div class="product-image">
            <img src="${product.image}" alt="${product.title}" loading="lazy">
            ${discountBadge}
            <button class="favorite-btn ${favoriteClass}" data-id="${product.id}">
                <i class="fas fa-heart"></i>
            </button>
        </div>
        <div class="product-info">
            <h3 class="product-title">${product.title}</h3>
            <div class="product-rating">
                <div class="stars">
                    ${generateStars(product.rating)}
                </div>
                <span>${product.rating}</span>
                <span>(${product.reviews})</span>
            </div>
            <div class="product-price">
                <span class="current-price">${formatPrice(convertedPrice, appState.selectedCurrency)}</span>
                ${convertedOriginalPrice ? `<span class="original-price">${formatPrice(convertedOriginalPrice, appState.selectedCurrency)}</span>` : ''}
            </div>
            <button class="add-to-cart-btn" data-id="${product.id}">
                <i class="fas fa-shopping-cart"></i>
                إضافة للسلة
            </button>
        </div>
    `;
    
    // إضافة مستمعي الأحداث
    const favoriteBtn = card.querySelector('.favorite-btn');
    favoriteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleFavorite(product.id);
    });
    
    const addToCartBtn = card.querySelector('.add-to-cart-btn');
    addToCartBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        addToCart(product.id);
    });
    
    return card;
}

function generateStars(rating) {
    const fullStars = Math.floor(rating);
    const halfStar = rating % 1 >= 0.5 ? 1 : 0;
    const emptyStars = 5 - fullStars - halfStar;
    
    let stars = '';
    
    for (let i = 0; i < fullStars; i++) {
        stars += '<i class="fas fa-star"></i>';
    }
    
    if (halfStar) {
        stars += '<i class="fas fa-star-half-alt"></i>';
    }
    
    for (let i = 0; i < emptyStars; i++) {
        stars += '<i class="far fa-star"></i>';
    }
    
    return stars;
}

function filterProducts() {
    let filtered = [...appState.products];
    
    // تصفية حسب الفئة
    if (appState.currentCategory !== 'all') {
        filtered = filtered.filter(product => product.category === appState.currentCategory);
    }
    
    // تصفية حسب البحث
    if (appState.searchQuery) {
        const query = appState.searchQuery.toLowerCase();
        filtered = filtered.filter(product => 
            product.title.toLowerCase().includes(query) ||
            product.description.toLowerCase().includes(query)
        );
    }
    
    // ترتيب المنتجات
    switch (appState.currentSort) {
        case 'price-low':
            filtered.sort((a, b) => a.price - b.price);
            break;
        case 'price-high':
            filtered.sort((a, b) => b.price - a.price);
            break;
        case 'rating':
            filtered.sort((a, b) => b.rating - a.rating);
            break;
        case 'newest':
            filtered.sort((a, b) => b.id - a.id);
            break;
        default:
            // موصى به (الترتيب الافتراضي)
            break;
    }
    
    return filtered;
}

function loadMoreProducts() {
    appState.currentPage++;
    renderProducts();
}

// ===== التعامل مع تفاصيل المنتج =====
function showProductDetails(productId) {
    const product = appState.products.find(p => p.id === productId);
    if (!product) return;
    
    // تحديث بيانات المنتج في النافذة
    document.getElementById('productTitle').textContent = product.title;
    
    const convertedPrice = convertCurrency(product.price, appState.selectedCurrency);
    const convertedOriginalPrice = convertCurrency(product.originalPrice, appState.selectedCurrency);
    
    document.getElementById('productPrice').textContent = formatPrice(convertedPrice, appState.selectedCurrency);
    document.getElementById('productOriginalPrice').textContent = formatPrice(convertedOriginalPrice, appState.selectedCurrency);
    document.getElementById('productDiscount').textContent = `خصم ${product.discount}%`;
    document.getElementById('productDescription').textContent = product.description;
    
    // تحديث التقييم
    document.getElementById('productRating').textContent = product.rating;
    document.getElementById('productReviews').textContent = `(${product.reviews} تقييم)`;
    document.getElementById('productStars').innerHTML = generateStars(product.rating);
    
    // تحديث الصورة الرئيسية
    document.getElementById('mainProductImage').src = product.image;
    
    // تحديث الصور المصغرة
    const thumbnailList = document.getElementById('thumbnailList');
    thumbnailList.innerHTML = '';
    
    product.images.forEach((image, index) => {
        const thumbnail = document.createElement('img');
        thumbnail.src = image;
        thumbnail.alt = `صورة ${index + 1}`;
        thumbnail.className = 'thumbnail';
        if (index === 0) thumbnail.classList.add('active');
        
        thumbnailList.appendChild(thumbnail);
    });
    
    // تحديث خيارات الألوان
    const colorOptions = document.getElementById('colorOptions');
    colorOptions.innerHTML = '';
    
    product.colors.forEach((color, index) => {
        const colorOption = document.createElement('button');
        colorOption.className = 'color-option';
        if (index === 0) colorOption.classList.add('active');
        colorOption.style.backgroundColor = color;
        colorOption.setAttribute('data-color', color);
        
        colorOptions.appendChild(colorOption);
    });
    
    // تحديث خيارات المقاسات
    const sizeOptions = document.getElementById('sizeOptions');
    sizeOptions.innerHTML = '';
    
    product.sizes.forEach((size, index) => {
        const sizeOption = document.createElement('button');
        sizeOption.className = 'size-option';
        sizeOption.textContent = size;
        if (index === 0) sizeOption.classList.add('active');
        sizeOption.setAttribute('data-size', size);
        
        sizeOptions.appendChild(sizeOption);
    });
    
    // تحديث معلومات البائع
    document.getElementById('sellerImage').src = product.seller.avatar;
    document.getElementById('sellerName').textContent = product.seller.name;
    document.getElementById('sellerRating').textContent = product.seller.rating;
    document.getElementById('sellerStars').innerHTML = generateStars(product.seller.rating);
    
    // تحديث حالة زر المفضلة
    const favoriteBtn = document.getElementById('addToFavoritesBtn');
    if (product.isFavorite) {
        favoriteBtn.classList.add('active');
        favoriteBtn.innerHTML = '<i class="fas fa-heart"></i> إزالة من المفضلة';
    } else {
        favoriteBtn.classList.remove('active');
        favoriteBtn.innerHTML = '<i class="fas fa-heart"></i> إضافة للمفضلة';
    }
    
    // إعادة تعيين الكمية
    document.getElementById('productQuantity').value = 1;
    
    // إظهار النافذة
    document.getElementById('productModal').style.display = 'flex';
    
    // حفظ معرف المنتج الحالي للاستخدام لاحقًا
    appState.currentProduct = product;
}

function closeProductModal() {
    document.getElementById('productModal').style.display = 'none';
}

function changeMainImage(thumbnail) {
    // تحديث الصورة الرئيسية
    const mainImage = document.getElementById('mainProductImage');
    mainImage.src = thumbnail.src;
    
    // تحديث الحالة النشطة
    document.querySelectorAll('.thumbnail').forEach(t => t.classList.remove('active'));
    thumbnail.classList.add('active');
}

function selectColor(colorOption) {
    document.querySelectorAll('.color-option').forEach(c => c.classList.remove('active'));
    colorOption.classList.add('active');
}

function selectSize(sizeOption) {
    document.querySelectorAll('.size-option').forEach(s => s.classList.remove('active'));
    sizeOption.classList.add('active');
}

function decreaseQuantity() {
    const input = document.getElementById('productQuantity');
    const currentValue = parseInt(input.value);
    if (currentValue > 1) {
        input.value = currentValue - 1;
    }
}

function increaseQuantity() {
    const input = document.getElementById('productQuantity');
    const currentValue = parseInt(input.value);
    input.value = currentValue + 1;
}

// ===== التعامل مع السلة =====
function addToCart(productId) {
    const product = appState.products.find(p => p.id === productId);
    if (!product) return;
    
    // التحقق مما إذا كان المنتج موجودًا بالفعل في السلة
    const existingItem = appState.cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
        showToast('تم تحديث كمية المنتج في السلة', 'success');
    } else {
        appState.cart.push({
            ...product,
            quantity: 1,
            selectedColor: product.colors[0],
            selectedSize: product.sizes[0]
        });
        showToast('تمت إضافة المنتج إلى السلة', 'success');
    }
    
    // تحديث واجهة المستخدم
    updateCartUI();
    saveToLocalStorage();
}

function addToCartFromModal() {
    if (!appState.currentProduct) return;
    
    const quantity = parseInt(document.getElementById('productQuantity').value);
    const selectedColor = document.querySelector('.color-option.active')?.getAttribute('data-color') || appState.currentProduct.colors[0];
    const selectedSize = document.querySelector('.size-option.active')?.getAttribute('data-size') || appState.currentProduct.sizes[0];
    const productId = appState.currentProduct.id;
    
    const existingItem = appState.cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        appState.cart.push({
            ...appState.currentProduct,
            quantity: quantity,
            selectedColor: selectedColor,
            selectedSize: selectedSize
        });
    }
    
    updateCartUI();
    saveToLocalStorage();
    showToast('تمت إضافة المنتج إلى السلة', 'success');
    closeProductModal();
}

function removeFromCart(productId) {
    appState.cart = appState.cart.filter(item => item.id !== productId);
    updateCartUI();
    saveToLocalStorage();
    showToast('تمت إزالة المنتج من السلة', 'success');
}

function updateCartItemQuantity(productId, change) {
    const item = appState.cart.find(item => item.id === productId);
    if (!item) return;
    
    item.quantity += change;
    
    if (item.quantity <= 0) {
        removeFromCart(productId);
    } else {
        updateCartUI();
        saveToLocalStorage();
    }
}

function updateCartUI() {
    // تحديث عداد السلة
    const cartCount = document.getElementById('cartCount');
    const totalItems = appState.cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
    
    // تحديث محتويات السلة
    const cartItems = document.getElementById('cartItems');
    cartItems.innerHTML = '';
    
    if (appState.cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-message">السلة فارغة</p>';
    } else {
        appState.cart.forEach(item => {
            const cartItem = createCartItem(item);
            cartItems.appendChild(cartItem);
        });
    }
    
    // تحديث ملخص السلة
    updateCartSummary();
}

function createCartItem(item) {
    const cartItem = document.createElement('div');
    cartItem.className = 'cart-item';
    
    const convertedPrice = convertCurrency(item.price, appState.selectedCurrency);
    
    cartItem.innerHTML = `
        <div class="cart-item-image">
            <img src="${item.image}" alt="${item.title}">
        </div>
        <div class="cart-item-details">
            <h4 class="cart-item-title">${item.title}</h4>
            <div class="cart-item-options">
                <span class="color-indicator" style="background-color: ${item.selectedColor}"></span>
                <span class="size-indicator">${item.selectedSize}</span>
            </div>
            <div class="cart-item-price">${formatPrice(convertedPrice, appState.selectedCurrency)}</div>
            <div class="cart-item-quantity">
                <button class="quantity-btn minus" data-id="${item.id}">-</button>
                <span>${item.quantity}</span>
                <button class="quantity-btn plus" data-id="${item.id}">+</button>
                <button class="remove-item-btn" data-id="${item.id}">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `;
    
    // إضافة مستمعي الأحداث
    const minusBtn = cartItem.querySelector('.quantity-btn.minus');
    minusBtn.addEventListener('click', () => updateCartItemQuantity(item.id, -1));
    
    const plusBtn = cartItem.querySelector('.quantity-btn.plus');
    plusBtn.addEventListener('click', () => updateCartItemQuantity(item.id, 1));
    
    const removeBtn = cartItem.querySelector('.remove-item-btn');
    removeBtn.addEventListener('click', () => removeFromCart(item.id));
    
    return cartItem;
}

function updateCartSummary() {
    const subtotal = appState.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = subtotal > 200 ? 0 : 20; // توصيل مجاني فوق 200 ريال
    const total = subtotal + shipping;
    
    const convertedSubtotal = convertCurrency(subtotal, appState.selectedCurrency);
    const convertedShipping = convertCurrency(shipping, appState.selectedCurrency);
    const convertedTotal = convertCurrency(total, appState.selectedCurrency);
    
    document.getElementById('cartSubtotal').textContent = formatPrice(convertedSubtotal, appState.selectedCurrency);
    document.getElementById('cartShipping').textContent = shipping === 0 ? 'مجاني' : formatPrice(convertedShipping, appState.selectedCurrency);
    document.getElementById('cartTotal').textContent = formatPrice(convertedTotal, appState.selectedCurrency);
}

function showCartModal() {
    document.getElementById('cartModal').style.display = 'flex';
    updateCartUI();
}

function closeCartModal() {
    document.getElementById('cartModal').style.display = 'none';
}

function handleCurrencyChange(e) {
    appState.selectedCurrency = e.target.value;
    localStorage.setItem('selectedCurrency', appState.selectedCurrency);
    updateCartUI();
    renderProducts();
    showToast(`تم تغيير العملة إلى ${getCurrencyName(appState.selectedCurrency)}`, 'success');
}

function convertCurrency(amount, targetCurrency) {
    if (amount == null || isNaN(Number(amount))) return 0;
    const rate = appState.exchangeRates[targetCurrency] || 1;
    return Math.round(Number(amount) * rate * 100) / 100;
}

function formatPrice(amount, currency) {
    const currencySymbols = {
        SAR: 'ريال',
        EGP: 'ج.م',
        AED: 'درهم',
        JOD: 'دينار',
        KWD: 'دينار',
        QAR: 'ريال',
        BHD: 'دينار',
        OMR: 'ريال'
    };
    
    return `${amount} ${currencySymbols[currency] || currency}`;
}

function getCurrencyName(currency) {
    const currencyNames = {
        SAR: 'الريال السعودي',
        EGP: 'الجنية المصري',
        AED: 'الدرهم الإماراتي',
        JOD: 'الدينار الأردني',
        KWD: 'الدينار الكويتي',
        QAR: 'الريال القطري',
        BHD: 'الدينار البحريني',
        OMR: 'الريال العماني'
    };
    
    return currencyNames[currency] || currency;
}

function checkout() {
    if (appState.cart.length === 0) {
        showToast('السلة فارغة', 'error');
        return;
    }
    
    // محاكاة إتمام الطلب
    showToast('جاري إتمام الطلب...', 'info');
    
    setTimeout(() => {
        // إرسال رسالة واتساب
        sendWhatsAppOrder();
        
        // إفراغ السلة
        appState.cart = [];
        updateCartUI();
        saveToLocalStorage();
        
        // إغلاق النافذة
        closeCartModal();
        
        // إشعار النجاح
        showToast('تم إتمام الطلب بنجاح', 'success');
    }, 2000);
}

function sendWhatsAppOrder() {
    const whatsappRecipient = '212770247882';
    const displayRecipient = '+212770247882';

    const subtotal = appState.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = subtotal > 200 ? 0 : 20;
    const total = subtotal + shipping;

    // بيانات العميل (استخدم القيم الافتراضية إن لم تكن موجودة)
    const customerName = appState.user?.name || 'Ali Benmbarek';
    const customerPhone = appState.user?.phone || displayRecipient;
    const customerEmail = appState.user?.email || 'ttff00086@gmail.com';
    const customerCountry = appState.user?.country || 'السعودية';

    // بناء الرسالة بتنسيق مشابه للمثال مع إيموجي
    let message = '📦 تم استلام طلب جديد من متجرنا\n';
    message += '🛍 تفاصيل المنتجات:\n';

    appState.cart.forEach((item, index) => {
        const itemTotal = item.price * item.quantity;
        message += `\n${index + 1}. ${item.title}\n`;
        message += `الكمية: ${item.quantity}\n`;
        message += `اللون: ${getColorName(item.selectedColor)}\n`;
        message += `المقاس: ${item.selectedSize}\n`;
        message += `السعر: ${itemTotal.toLocaleString('en-US')} ريال\n`;
    });

    message += '\n💰 الملخص:\n';
    message += `المجموع: ${subtotal.toLocaleString('en-US')} ريال\n`;
    message += `التوصيل: ${shipping === 0 ? 'مجاني' : shipping.toLocaleString('en-US') + ' ريال'}\n`;
    message += `الإجمالي الكلي: ${total.toLocaleString('en-US')} ريال\n\n`;

    message += '👤 معلومات العميل:\n';
    message += `الاسم: ${customerName}\n`;
    message += `الهاتف: ${customerPhone}\n`;
    message += `البريد: ${customerEmail}\n`;
    message += `الدولة: ${customerCountry}\n\n`;

    // تاريخ ووقت الطلب بصيغة month/day/year – hh:mm:ss AM/PM
    const now = new Date();
    const month = now.getMonth() + 1;
    const day = now.getDate();
    const year = now.getFullYear();
    let hours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    message += `⏱ وقت الطلب: ${month}/${day}/${year} – ${hours}:${minutes}:${seconds} ${ampm}\n`;

    // رقم الطلب (ستة أرقام من الطابع الزمني)
    message += `🔢 رقم الطلب: #${Date.now().toString().slice(-6)}`;

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${whatsappRecipient}?text=${encodedMessage}`;
    
    window.open(whatsappUrl, '_blank');
}

function getColorName(color) {
    const colorNames = {
        '#000000': 'أسود',
        '#FFFFFF': 'أبيض',
        '#FF0000': 'أحمر',
        '#0000FF': 'أزرق',
        '#00FF00': 'أخضر',
        '#8B4513': 'بني',
        '#4B0082': 'بنفسجي',
        '#2F4F4F': 'رمادي غامق',
        '#C0C0C0': 'فضي',
        '#808080': 'رمادي'
    };
    
    return colorNames[color] || color;
}

// ===== التعامل مع المفضلة =====
function toggleFavorite(productId) {
    const product = appState.products.find(p => p.id === productId);
    if (!product) return;
    
    product.isFavorite = !product.isFavorite;
    
    if (product.isFavorite) {
        if (!appState.favorites.find(p => p.id === productId)) {
            appState.favorites.push(product);
        }
        showToast('تمت إضافة المنتج إلى المفضلة', 'success');
    } else {
        appState.favorites = appState.favorites.filter(p => p.id !== productId);
        showToast('تمت إزالة المنتج من المفضلة', 'success');
    }
    
    // تحديث واجهة المستخدم
    renderProducts();
    saveToLocalStorage();
}

function toggleFavoriteFromModal() {
    if (!appState.currentProduct) return;
    toggleFavorite(appState.currentProduct.id);
    
    // تحديث زر المفضلة في النافذة
    const favoriteBtn = document.getElementById('addToFavoritesBtn');
    if (appState.currentProduct.isFavorite) {
        favoriteBtn.classList.add('active');
        favoriteBtn.innerHTML = '<i class="fas fa-heart"></i> إزالة من المفضلة';
    } else {
        favoriteBtn.classList.remove('active');
        favoriteBtn.innerHTML = '<i class="fas fa-heart"></i> إضافة للمفضلة';
    }
}

// ===== التعامل مع الرسائل =====
function openMessagesModal() {
    document.getElementById('messagesModal').style.display = 'flex';
}

function closeMessagesModal() {
    document.getElementById('messagesModal').style.display = 'none';
}

function openChat(messageItem) {
    // تحديث الحالة النشطة
    document.querySelectorAll('.message-item').forEach(item => {
        item.classList.remove('active');
    });
    messageItem.classList.add('active');
    
    // إظهار نافذة الدردشة
    document.querySelector('.chat-container').classList.add('active');
}

// ===== التعامل مع الإشعارات =====
function showNotificationsModal() {
    document.getElementById('notificationsModal').style.display = 'flex';
    
    // تحديث حالة الإشعارات كمقروءة
    document.querySelectorAll('.notification-item.unread').forEach(item => {
               item.classList.remove('unread');
    });
    
    // إزالة شارة الإشعارات

    const notificationBadge = document.querySelector('#notificationBtn .badge');
    if (notificationBadge) {
        notificationBadge.style.display = 'none';
    }
}

function closeNotificationsModal() {
    document.getElementById('notificationsModal').style.display = 'none';
}

// ===== التعامل مع الملف الشخصي =====
function showProfileModal() {
    if (appState.user) {
        document.getElementById('profileName').textContent = appState.user.name;
        document.getElementById('profileEmail').textContent = appState.user.email;
        document.getElementById('profileAvatar').src = appState.user.avatar;
    }
    document.getElementById('profileModal').style.display = 'flex';
}

function closeProfileModal() {
    document.getElementById('profileModal').style.display = 'none';
}

// وظائف أزرار الملف الشخصي
function showPersonalInfo() {
    showToast('عرض معلوماتي الشخصية', 'info');
    // يمكن إضافة نافذة منبثقة لعرض وتعديل المعلومات الشخصية
}

function showAddresses() {
    showToast('عرض عناويني', 'info');
    // يمكن إضافة نافذة منبثقة لإدارة العناوين
}

function showPaymentMethods() {
    showToast('عرض طرق الدفع', 'info');
    // يمكن إضافة نافذة منبثقة لإدارة طرق الدفع
}

function showOrders() {
    showToast('عرض طلباتي', 'info');
    // يمكن إضافة نافذة منبثقة لعرض تاريخ الطلبات
}

function showFavorites() {
    showToast('عرض المفضلة', 'info');
    // يمكن إضافة نافذة منبثقة لعرض المنتجات المفضلة
}

function showSettings() {
    showSettingsModal();
}

function showHelp() {
    showToast('عرض المساعدة والدعم', 'info');
    // يمكن إضافة نافذة منبثقة للمساعدة
}

function handleLogout() {
    appState.user = null;
    appState.cart = [];
    appState.favorites = [];
    localStorage.removeItem('user');
    localStorage.removeItem('appState');
    showToast('تم تسجيل الخروج بنجاح', 'success');
    closeProfileModal();
    hideApp();
    showWelcomeScreen();
}

function editProfile() {
    showToast('فتح نافذة تعديل الملف الشخصي', 'info');
    // يمكن إضافة نافذة منبثقة لتعديل الملف الشخصي
}

function changeAvatar() {
    showToast('فتح نافذة تغيير الصورة', 'info');
    // يمكن إضافة نافذة منبثقة لتغيير صورة الملف الشخصي
}

function hideApp() {
    document.getElementById('appContainer').classList.remove('active');
}

// ===== التعامل مع الفلاتر =====
function showFilterModal() {
    document.getElementById('filterModal').style.display = 'flex';
}

function closeFilterModal() {
    document.getElementById('filterModal').style.display = 'none';
}

function resetFilters() {
    // إعادة تعيين الفلاتر إلى القيم الافتراضية
    document.querySelectorAll('.filter-option input').forEach(checkbox => {
        checkbox.checked = false;
    });
    
    document.querySelectorAll('.rating-option input').forEach(radio => {
        radio.checked = false;
    });
    
    document.querySelectorAll('.range-inputs input').forEach(input => {
        if (input.placeholder.includes('الأدنى')) input.value = 0;
        if (input.placeholder.includes('الأعلى')) input.value = 1000;
    });
    
    showToast('تم إعادة تعيين الفلاتر', 'success');
}

function applyFilters() {
    // تطبيق الفلاتر المحددة
    showToast('تم تطبيق الفلاتر', 'success');
    closeFilterModal();
    renderProducts();
}

// ===== التعامل مع البحث =====
function toggleSearchBar() {
    const searchBar = document.getElementById('searchBar');
    const searchBanner = document.getElementById('searchBanner');
    
    searchBar.classList.toggle('active');
    searchBanner.classList.toggle('active');
    
    if (searchBar.classList.contains('active')) {
        document.getElementById('searchInput').focus();
    }
}

function handleSearch(e) {
    appState.searchQuery = e.target.value;
    appState.currentPage = 1;
    renderProducts();
}

// ===== التعامل مع الفئات =====
function filterByCategory(category) {
    appState.currentCategory = category;
    appState.currentPage = 1;
    
    // تحديث الحالة النشطة
    document.querySelectorAll('.category-card').forEach(card => {
        card.classList.remove('active');
    });
    document.querySelector(`[data-category="${category}"]`).classList.add('active');
    
    renderProducts();
}

// ===== أزرار عرض الكل =====
function showAllCategories() {
    showToast('عرض جميع الفئات', 'info');
    // يمكن إضافة نافذة منبثقة لعرض جميع الفئات
    filterByCategory('all');
}

function showAllOffers() {
    showToast('عرض جميع العروض', 'info');
    // يمكن إضافة نافذة منبثقة لعرض جميع العروض
}

function showAllSellers() {
    showToast('عرض جميع التجار', 'info');
    // يمكن إضافة نافذة منبثقة لعرض جميع التجار
}

// ===== التعامل مع الترتيب =====
function handleSort(e) {
    appState.currentSort = e.target.value;
    appState.currentPage = 1;
    renderProducts();
}

// ===== التعامل مع التنقل =====
function navigateToPage(page) {
    // تحديث الحالة النشطة
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    document.querySelector(`[data-page="${page}"]`).classList.add('active');
    
    // تنفيذ الإجراء المناسب بناءً على الصفحة
    switch (page) {
        case 'home':
            // الصفحة الرئيسية (لا حاجة لفعل شيء)
            break;
        case 'categories':
            showAllCategories();
            break;
        case 'messages':
            openMessagesModal();
            break;
        case 'favorites':
            showFavorites();
            break;
        case 'profile':
            showProfileModal();
            break;
    }
}

// ===== التعامل مع التخزين المحلي =====
function saveToLocalStorage() {
    const stateToSave = {
        user: appState.user,
        cart: appState.cart,
        favorites: appState.favorites,
        merchantRequests: appState.merchantRequests,
        ownerProducts: appState.ownerProducts,
        selectedCurrency: appState.selectedCurrency,
        selectedColors: appState.selectedColors,
        selectedImages: appState.selectedImages
    };
    localStorage.setItem('appState', JSON.stringify(stateToSave));
}

function loadFromLocalStorage() {
    const savedState = localStorage.getItem('appState');
    const savedUser = localStorage.getItem('user');
    const savedCurrency = localStorage.getItem('selectedCurrency');
    
    if (savedState) {
        const parsedState = JSON.parse(savedState);
        
        // استعادة البيانات الأساسية
        if (parsedState.user) {
            appState.user = parsedState.user;
        }
        
        if (parsedState.cart) {
            appState.cart = parsedState.cart;
        }
        
        if (parsedState.favorites) {
            appState.favorites = parsedState.favorites;
            // تحديث حالة المفضلة في المنتجات
            appState.favorites.forEach(fav => {
                const product = appState.products.find(p => p.id === fav.id);
                if (product) {
                    product.isFavorite = true;
                }
            });
        }
        
        if (parsedState.merchantRequests) {
            appState.merchantRequests = parsedState.merchantRequests;
        }
        
        if (parsedState.ownerProducts) {
            appState.ownerProducts = parsedState.ownerProducts;
        }
        
        if (parsedState.selectedCurrency) {
            appState.selectedCurrency = parsedState.selectedCurrency;
        }
        
        if (parsedState.selectedColors) {
            appState.selectedColors = parsedState.selectedColors;
        }
        
        if (parsedState.selectedImages) {
            appState.selectedImages = parsedState.selectedImages;
        }
    }
    
    // دعم الإصدارات القديمة
    if (savedUser && !appState.user) {
        appState.user = JSON.parse(savedUser);
    }
    
    if (savedCurrency && !appState.selectedCurrency) {
        appState.selectedCurrency = savedCurrency;
    }
}

// ===== تحديث واجهة المستخدم =====
function updateUI() {
    // تحديث معلومات المستخدم
    if (appState.user) {
        document.getElementById('userLocation').textContent = appState.user.country || 'الرياض، السعودية';
        // تحديث اختيار العملة
        document.getElementById('currencySelect').value = appState.selectedCurrency;
    }
    
    // تحديث السلة
    updateCartUI();
    
    // تحديث المنتجات
    renderProducts();
}

// ===== الإشعارات العائمة =====
function showToast(message, type = 'info') {
    const toastContainer = document.getElementById('toastContainer');
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    let icon = '';
    switch (type) {
        case 'success':
            icon = 'fas fa-check-circle';
            break;
        case 'error':
            icon = 'fas fa-exclamation-circle';
            break;
        case 'warning':
            icon = 'fas fa-exclamation-triangle';
            break;
        default:
            icon = 'fas fa-info-circle';
    }
    
    toast.innerHTML = `
        <i class="${icon}"></i>
        <span>${message}</span>
    `;
    
    toastContainer.appendChild(toast);
    
    // إزالة الإشعار بعد 3 ثوانٍ
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => {
            if (toast.parentNode) {
                toast.remove();
            }
        }, 300);
    }, 3000);
}

// ===== التحقق من تسجيل الدخول عند تحميل الصفحة =====
window.addEventListener('load', () => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
        appState.user = JSON.parse(savedUser);
        showApp();
        updateUI();
    }
});

// ===== تحسينات الأداء =====
// تحميل الصور بكسلاسة
function preloadImages(urls) {
    urls.forEach(url => {
        const img = new Image();
        img.src = url;
    });
}

// تحسين scroll
let isScrolling;
window.addEventListener('scroll', () => {
    window.clearTimeout(isScrolling);
    isScrolling = setTimeout(() => {
        // إجراءات عند توقف التمرير
    }, 66);
}, false);

// ===== دوال مساعدة =====
function validatePhone(phone) {
    const phoneRegex = /^[0-9]{10,}$/;
    return phoneRegex.test(phone.replace(/\D/g, ''));
}

function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function rgbToHex(rgb) {
    if (rgb.startsWith('#')) return rgb;
    
    const result = rgb.match(/\d+/g);
    if (!result) return '#000000';
    
    const r = parseInt(result[0]);
    const g = parseInt(result[1]);
    const b = parseInt(result[2]);
    
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

// إغلاق مودال الشروط وتمكين خانة الموافقة المناسبة
function closeTermsModal() {
	const modal = document.getElementById('termsModal');
	if (!modal) return;
	modal.style.display = 'none';

	const target = modal.dataset.target;
	if (target === 'login') {
		const cb = document.getElementById('acceptTermsLogin');
		if (cb) { cb.disabled = false; cb.checked = true; }
	} else if (target === 'register') {
		const cb = document.getElementById('acceptTermsRegister');
		if (cb) { cb.disabled = false; cb.checked = true; }
	}
	// نظف العلم
	delete modal.dataset.target;
}
