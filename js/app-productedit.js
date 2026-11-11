
        (function () {
            const SUPABASE_URL = 'https://dtwciuhwwanwlwpydeko.supabase.co';
            const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR0d2NpdWh3d2Fud2x3cHlkZWtvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI5ODg4MTYsImV4cCI6MjA4ODU2NDgxNn0.hUPGHckNyOZuIlJZb8f-bGDup50C3kS_0zrfh4nzMAQ';
            const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
            window.__rosaSupabase = supabase; // shared with the variant image uploader

            let currentLanguage = localStorage.getItem('language') || 'fr';
            let productId = null;
            let productLoadToken = 0; // guards against double-invocation races
            let currentProduct = null;
            let uploadedImages = [];

            const translations = {
                fr: {
                    home: 'ACCUEIL', men: 'HOMME', women: 'FEMME', unisex: 'UNISEXE', kids: 'ENFANTS',
                    existing: 'PARFUMS EXISTANTS', login: 'Se connecter', profile: 'Mon Profil',
                    back: 'Retour', editProduct: 'Modifier le produit', productInfo: 'Informations produit',
                    productName: 'Nom du produit', brand: 'Marque / Maison', price: 'Prix (TND)', oldPrice: 'Ancien prix — promo (optionnel)', oldPriceHint: "Si supérieur au prix actuel, le site affiche l'ancien prix barré.",
                    promoPercent: 'Remise % (badge promo)', promoPercentHint: "Laissez vide : le % se calcule depuis l'ancien prix.", quantity: 'Quantité en stock', variants: 'Variantes (Nos Produits)', addVariant: '+ Ajouter une variante', variantsInfo: 'Optionnel. Laissez vide pour un produit à un seul format.', description: 'Description', productImages: 'Images du produit',
                    addImages: 'Ajouter des images', imagesInfo: 'Vous pouvez ajouter plusieurs images. La première sera l\'image principale.',
                    category: 'Catégorie', menCat: 'Homme', womenCat: 'Femme', unisexCat: 'Unisexe', kidsCat: 'Enfants', catVoiture: 'Voiture', catAmbiance: 'Ambiance', catMusc: 'Musc', catAccessoires: 'Accessoires', catInspires: 'Parfums inspirés',
                    season: 'Saisons (plusieurs choix possibles)', summer: 'Été', winter: 'Hiver', spring: 'Printemps', autumn: 'Automne',
                    seasonHint: 'Sélectionnez une ou plusieurs saisons (cliquez pour sélectionner/désélectionner)',
                    saveChanges: 'Enregistrer les modifications', cancel: 'Annuler',
                    editHint: 'Choisissez un produit dans Collections → Modifier pour le charger ici.',
                    loading: 'Chargement...', productNotFound: '❌ Produit non trouvé',
                    productUpdated: '✅ Produit mis à jour', errorUpdating: '❌ Erreur lors de la mise à jour',
                    invalidFields: '❌ Nom, marque et prix valides requis',
                    footerDescription: "Parfumerie d'exception depuis 1985. L'art de la parfumerie orientale réinventé pour les connaisseurs exigeants.",
                    footerPerfumesTitle: "Parfums", footerMen: "Homme", footerWomen: "Femme", footerUnisex: "Unisexe", footerKids: "Enfants",
                    footerContactTitle: "Contact", footerAddress: "Tunis, Tunisie", footerPhone: "+216 96 163 366",
                    footerEmail: "contact@rosafragrances.tn", footerCopyright: "© 2026 Rosa Fragrances. Tous droits réservés."
                },
                en: {
                    home: 'HOME', men: 'MEN', women: 'WOMEN', unisex: 'UNISEX', kids: 'KIDS',
                    existing: 'EXISTING PERFUMES', login: 'Sign in', profile: 'My Profile',
                    back: 'Back', editProduct: 'Edit Product', productInfo: 'Product Information',
                    productName: 'Product Name', brand: 'Brand / House', price: 'Price (TND)', oldPrice: 'Old price — promo (optional)', oldPriceHint: 'If higher than the current price, the site shows the old price struck through.',
                    promoPercent: 'Discount % (promo badge)', promoPercentHint: 'Leave empty: the % is computed from the old price.', quantity: 'Quantity in stock', variants: 'Variants (Our Products)', addVariant: '+ Add variant', variantsInfo: 'Optional. Leave empty for a single-size product.', description: 'Description', productImages: 'Product Images',
                    addImages: 'Add Images', imagesInfo: 'You can add multiple images. The first one will be the main image.',
                    category: 'Category', menCat: 'Men', womenCat: 'Women', unisexCat: 'Unisex', kidsCat: 'Kids', catVoiture: 'Car', catAmbiance: 'Home', catMusc: 'Musk', catAccessoires: 'Accessories', catInspires: 'Inspired perfumes',
                    season: 'Seasons (multiple choices possible)', summer: 'Summer', winter: 'Winter', spring: 'Spring', autumn: 'Autumn',
                    seasonHint: 'Select one or more seasons (click to select/deselect)',
                    saveChanges: 'Save changes', cancel: 'Cancel',
                    editHint: 'Pick a product from Collections → Edit to load it here.',
                    loading: 'Loading...', productNotFound: '❌ Product not found',
                    productUpdated: '✅ Product updated', errorUpdating: '❌ Error updating product',
                    invalidFields: '❌ Valid name, brand and price required',
                    footerDescription: "Exceptional perfumery since 1985. The art of oriental perfumery reinvented for discerning connoisseurs.",
                    footerPerfumesTitle: "Perfumes", footerMen: "Men", footerWomen: "Women", footerUnisex: "Unisex", footerKids: "Kids",
                    footerContactTitle: "Contact", footerAddress: "Tunis, Tunisia", footerPhone: "+216 96 163 366",
                    footerEmail: "contact@rosafragrances.tn", footerCopyright: "© 2026 Rosa Fragrances. All rights reserved."
                },
                ar: {
                    home: 'الرئيسية', men: 'رجالي', women: 'نسائي', unisex: 'للجنسين', kids: 'أطفال',
                    existing: 'العطور الموجودة', login: 'تسجيل الدخول', profile: 'ملفي الشخصي',
                    back: 'رجوع', editProduct: 'تعديل المنتج', productInfo: 'معلومات المنتج',
                    productName: 'اسم المنتج', brand: 'العلامة التجارية', price: 'السعر (دينار)', oldPrice: 'السعر القديم — عرض (اختياري)', oldPriceHint: 'إذا كان أعلى من السعر الحالي، يعرض الموقع السعر القديم مشطوبًا.',
                    promoPercent: 'نسبة الخصم %', promoPercentHint: 'اتركه فارغاً ليُحسب من السعر القديم.', quantity: 'الكمية في المخزون', variants: 'الأنواع (منتجاتنا)', addVariant: '+ إضافة نوع', variantsInfo: 'اختياري. اتركه فارغاً لمنتج بحجم واحد.', description: 'الوصف', productImages: 'صور المنتج',
                    addImages: 'إضافة صور', imagesInfo: 'يمكنك إضافة عدة صور. الصورة الأولى ستكون الصورة الرئيسية.',
                    category: 'الفئة', menCat: 'رجالي', womenCat: 'نسائي', unisexCat: 'للجنسين', kidsCat: 'أطفال', catVoiture: 'سيارة', catAmbiance: 'جو', catMusc: 'مسك', catAccessoires: 'إكسسوارات', catInspires: 'عطور مستوحاة',
                    season: 'المواسم (اختيارات متعددة ممكنة)', summer: 'صيف', winter: 'شتاء', spring: 'ربيع', autumn: 'خريف',
                    seasonHint: 'اختر موسماً واحداً أو أكثر (انقر للتحديد/إلغاء التحديد)',
                    saveChanges: 'حفظ التغييرات', cancel: 'إلغاء',
                    editHint: 'اختر منتجًا من المجموعات ← تعديل لتحميله هنا.',
                    loading: 'جاري التحميل...', productNotFound: '❌ المنتج غير موجود',
                    productUpdated: '✅ تم تحديث المنتج', errorUpdating: '❌ خطأ في تحديث المنتج',
                    invalidFields: '❌ الاسم والعلامة التجارية والسعر مطلوبة',
                    footerDescription: "عطور استثنائية منذ 1985. فن العطور الشرقية المعاد ابتكاره للخبراء المميزين.",
                    footerPerfumesTitle: "العطور", footerMen: "رجالي", footerWomen: "نسائي", footerUnisex: "للجنسين", footerKids: "أطفال",
                    footerContactTitle: "اتصل بنا", footerAddress: "تونس، تونس", footerPhone: "366 163 96 216+",
                    footerEmail: "contact@rosafragrances.tn", footerCopyright: "© 2026 روزا للعطور. جميع الحقوق محفوظة."
                }
            };

            function translatePage(lang) {
                currentLanguage = lang;
                localStorage.setItem('language', lang);
                document.body.style.direction = lang === 'ar' ? 'rtl' : 'ltr';
                document.body.style.textAlign = lang === 'ar' ? 'right' : 'left';
                const names = { fr: 'FRANÇAIS', en: 'ENGLISH', ar: 'العربية' };
                const langSpan = document.getElementById('currentLangText');
                if (langSpan) langSpan.textContent = names[lang];
                (document.getElementById('dash-edit') || document).querySelectorAll('[data-translate]').forEach(el => {
                    const key = el.getAttribute('data-translate');
                    if (translations[lang] && translations[lang][key]) {
                        if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') el.placeholder = translations[lang][key];
                        else el.textContent = translations[lang][key];
                    }
                });
            }

            function showToast(msg) {
                const toast = document.getElementById('adminToast');
                toast.textContent = msg;
                toast.classList.add('show');
                setTimeout(() => toast.classList.remove('show'), 2500);
            }

            function parseImages(images) {
                if (!images) return [];
                try {
                    return typeof images === 'string' ? JSON.parse(images) : (images || []);
                } catch (e) {
                    return [];
                }
            }

            function parseSeasons(seasonStr) {
                if (!seasonStr) return [];
                if (seasonStr === 'all') return ['summer', 'winter', 'spring', 'autumn'];
                return seasonStr.split(',');
            }

            function updateImagePreview() {
                const grid = document.getElementById('eImagePreviewGrid');
                if (!grid) return;

                grid.innerHTML = '';
                if (uploadedImages.length === 0) {
                    const emptyDiv = document.createElement('div');
                    emptyDiv.style.cssText = 'grid-column:1/-1; text-align:center; padding:1rem; color:var(--text-mid);';
                    emptyDiv.innerHTML = `<i class="fas fa-images"></i> ${translations[currentLanguage].noImages || 'Aucune image'}`;
                    grid.appendChild(emptyDiv);
                } else {
                    uploadedImages.forEach((item, index) => {
                        const div = document.createElement('div');
                        div.className = 'preview-item';
                        div.innerHTML = `
              <img src="${previewSrc(item)}" alt="image ${index + 1}">
              <button class="remove-image-btn" data-index="${index}"><i class="fas fa-times"></i></button>
            `;
                        grid.appendChild(div);
                    });
                }

                document.querySelectorAll('.remove-image-btn').forEach(btn => {
                    btn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        const index = parseInt(btn.dataset.index);
                        if (typeof uploadedImages[index] !== 'string') { try { URL.revokeObjectURL(uploadedImages[index].preview); } catch (e) {} }
                        uploadedImages.splice(index, 1);
                        updateImagePreview();
                    });
                });
            }

            async function loadProduct(forcedId) {
                const urlParams = new URLSearchParams(window.location.search);
                // Survive refresh: the dashboard keeps the edit target only in window.rosaEditId
                // (lost on reload). sessionStorage persists across refreshes within the tab.
                var storedId = null;
                try { storedId = sessionStorage.getItem('rosaEditId'); } catch (e) {}
                productId = forcedId || window.rosaEditId || urlParams.get('id') || storedId;
                if (productId) { try { sessionStorage.setItem('rosaEditId', productId); } catch (e) {} }
                window.rosaEditId = null;

                if (!productId) {
                    document.getElementById('errorContent').style.display = 'block';
                    document.getElementById('errorContent').innerHTML = translations[currentLanguage].productNotFound;
                    document.getElementById('loadingContent').style.display = 'none';
                    return;
                }

                // Latest load wins: any earlier in-flight fetch is discarded when it resolves.
                const loadToken = ++productLoadToken;

                try {
                    const { data, error } = await supabase.from('products').select('*').eq('id', productId).single();
                    if (error) throw error;
                    // A newer loadProduct() (or a different product) started while we waited.
                    if (loadToken !== productLoadToken) return;
                    if (!data) {
                        document.getElementById('errorContent').style.display = 'block';
                        document.getElementById('errorContent').innerHTML = translations[currentLanguage].productNotFound;
                        document.getElementById('loadingContent').style.display = 'none';
                        return;
                    }

                    currentProduct = data;
                    populateForm(data);
                    document.getElementById('loadingContent').style.display = 'none';
                    document.getElementById('editFormContainer').style.display = 'block';
                } catch (error) {
                    console.error('Error loading product:', error);
                    document.getElementById('errorContent').style.display = 'block';
                    document.getElementById('errorContent').innerHTML = translations[currentLanguage].productNotFound;
                    document.getElementById('loadingContent').style.display = 'none';
                }
            }

            function populateForm(product) {
                document.getElementById('eProductName').value = product.name || '';
                document.getElementById('eProductBrand').value = product.brand || '';
                document.getElementById('eProductPrice').value = product.price || '';
                document.getElementById('eProductOldPrice') && (document.getElementById('eProductOldPrice').value = (product.old_price != null ? product.old_price : ''));
                document.getElementById('eProductPromoPercent') && (document.getElementById('eProductPromoPercent').value = (product.promo_percent != null ? product.promo_percent : ''));
                document.getElementById('eProductQuantity').value = product.quantity == null ? '' : product.quantity;
                document.getElementById('eProductDescription').value = product.description || '';

                try {
                    const listEl = document.getElementById('eVariantsList');
                    if (listEl && window.RosaAdminVariants) {
                        let varr = product.variants;
                        if (typeof varr === 'string') { try { varr = JSON.parse(varr); } catch (e) { varr = null; } }
                        window.RosaAdminVariants.setRows(listEl, Array.isArray(varr) ? varr : []);
                    }
                } catch (e) {}

                const existingImages = parseImages(product.images);
                uploadedImages = [...existingImages];
                updateImagePreview();

                // Set category
                const categoryOptions = document.querySelectorAll('.e-category-option');
                categoryOptions.forEach(opt => {
                    opt.classList.remove('selected');
                    if (opt.dataset.category === product.category) {
                        opt.classList.add('selected');
                    }
                });

                // Set seasons (multi-select)
                const seasonOptions = document.querySelectorAll('.e-season-option');
                seasonOptions.forEach(opt => opt.classList.remove('selected'));

                const selectedSeasons = parseSeasons(product.season);
                seasonOptions.forEach(opt => {
                    if (selectedSeasons.includes(opt.dataset.season)) {
                        opt.classList.add('selected');
                    }
                });
            }

            async function updateProduct() {
                const name = document.getElementById('eProductName').value.trim();
                const brand = document.getElementById('eProductBrand').value.trim();
                const price = parseFloat(document.getElementById('eProductPrice').value);
                const oldPriceRaw = document.getElementById('eProductOldPrice')?.value;
                const oldPrice = (oldPriceRaw === '' || oldPriceRaw == null) ? null : parseFloat(oldPriceRaw);
                const quantityRaw = document.getElementById('eProductQuantity').value;
                // Blank stock = NULL = unlimited. 0 stays "explicitly out of stock".
                const quantity = (quantityRaw === '' || quantityRaw == null) ? null : (parseInt(quantityRaw, 10) || 0);
                const promoPercentRaw = document.getElementById('eProductPromoPercent')?.value;
                const promoPercent = (promoPercentRaw === '' || promoPercentRaw == null) ? null : parseFloat(promoPercentRaw);
                const description = document.getElementById('eProductDescription').value.trim();

                if (!name || !brand || isNaN(price) || price <= 0) {
                    showToast(translations[currentLanguage].invalidFields);
                    return;
                }

                const selectedCategory = document.querySelector('.e-category-option.selected')?.dataset.category || 'man';
                const __vList = document.getElementById('eVariantsList');
                const __vRows = (window.RosaAdminVariants && __vList && window.RosaAdminVariants.readRows(__vList)) || null;

                // Get selected seasons (multi-select)
                const selectedSeasons = [];
                document.querySelectorAll('.e-season-option.selected').forEach(opt => {
                    selectedSeasons.push(opt.dataset.season);
                });

                // Store as comma-separated string, or 'all' if all four are selected
                let seasonValue = selectedSeasons.join(',');
                if (selectedSeasons.length === 4) {
                    seasonValue = 'all';
                }

                try {
                    const finalImages = [];
            for (let i = 0; i < uploadedImages.length; i++) {
                const item = uploadedImages[i];
                if (typeof item === 'string') { finalImages.push(item); continue; }
                const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30) || 'prod';
                const path = `admin/${slug}-${Date.now()}/${i}.${item.ext}`;
                const { error: upErr } = await supabase.storage.from('product-images').upload(path, item.blob, { contentType: 'image/' + item.ext, upsert: true });
                if (upErr) throw upErr;
                finalImages.push(supabase.storage.from('product-images').getPublicUrl(path).data.publicUrl);
            }
            // Images come from the FIRST variant. The product-images UI is hidden;
            // product.images stays in sync so category cards / cart / search keep working.
            // No variant images -> keep whatever images the product already has.
            const __vImages = (__vRows && __vRows.length && __vRows[0].images && __vRows[0].images.length)
                ? __vRows[0].images.slice() : null;
            if (__vImages) {
                finalImages.length = 0;
                __vImages.forEach(u => finalImages.push(u));
            } else if (finalImages.length === 0) {
                parseImages(currentProduct.images).forEach(u => finalImages.push(u));
            }
            const updateData = {
                        name,
                        brand,
                        price,
                        old_price: (oldPrice != null && isFinite(oldPrice) && oldPrice > price) ? oldPrice : null,
                        promo_percent: (promoPercent != null && isFinite(promoPercent) && promoPercent > 0) ? promoPercent : null,
                        quantity,
                        description: description || null,
                        images: JSON.stringify(finalImages),
                        category: selectedCategory,
                        season: seasonValue,
                        updated_at: new Date().toISOString()
                    };

                    if (__vRows) updateData.variants = __vRows.length ? JSON.stringify(__vRows) : null;

                    let error = null;
                    const first = await supabase.from('products').update(updateData).eq('id', productId);
                    error = first.error;
                    if (error && /old_price/.test(String(error.message || ''))) {
                        delete updateData.old_price; // DB not migrated yet
                        error = (await supabase.from('products').update(updateData).eq('id', productId)).error;
                    }
                    if (error && /variants/.test(String(error.message || ''))) {
                        delete updateData.variants; // column not migrated yet
                        error = (await supabase.from('products').update(updateData).eq('id', productId)).error;
                    }
                    if (error && /promo_percent/.test(String(error.message || ''))) {
                        delete updateData.promo_percent; // column not migrated yet
                        error = (await supabase.from('products').update(updateData).eq('id', productId)).error;
                    }
                    if (error) throw error;

                    showToast(translations[currentLanguage].productUpdated);
                    setTimeout(() => {
                        if (window.rosaAfterSave) window.rosaAfterSave();
                        else window.location.href = document.referrer || 'admin.html';
                    }, 1500);
                } catch (error) {
                    console.error('Error updating product:', error);
                    showToast(translations[currentLanguage].errorUpdating);
                }
            }

            // Image compression -> WebP (keeps DB + Storage lean)

            function compressToWebp(file) {

              return new Promise((resolve) => {

                const url = URL.createObjectURL(file);

                const img = new Image();

                img.onload = () => {

                  URL.revokeObjectURL(url);

                  try {

                    let { width: w, height: h } = img;

                    if (Math.max(w, h) > 1000) { const k = 1000 / Math.max(w, h); w = Math.round(w * k); h = Math.round(h * k); }

                    const canvas = document.createElement('canvas');

                    canvas.width = w; canvas.height = h;

                    canvas.getContext('2d').drawImage(img, 0, 0, w, h);

                    canvas.toBlob((blob) => {

                      if (blob && blob.type === 'image/webp') resolve({ blob, ext: 'webp' });

                      else resolve({ blob: file, ext: (file.name.split('.').pop() || 'jpg').toLowerCase() });

                    }, 'image/webp', 0.82);

                  } catch (e) {

                    resolve({ blob: file, ext: (file.name.split('.').pop() || 'jpg').toLowerCase() });

                  }

                };

                img.onerror = () => { URL.revokeObjectURL(url); resolve({ blob: file, ext: (file.name.split('.').pop() || 'jpg').toLowerCase() }); };

                img.src = url;

              });

            }

            // uploadedImages items: string (already-stored URL) | { blob, ext, preview } (new pick)

            function previewSrc(item) { return typeof item === 'string' ? item : item.preview; }

            const imageUpload = document.getElementById('eImageUpload');
            const addMoreImagesBtn = document.getElementById('eAddMoreImagesBtn');

            addMoreImagesBtn?.addEventListener('click', () => imageUpload.click());
            imageUpload?.addEventListener('change', function (e) {
                const files = Array.from(e.target.files);
                (async () => {
                    for (const file of files) {
                        if (!file.type.startsWith('image/')) continue;
                        const { blob, ext } = await compressToWebp(file);
                        uploadedImages.push({ blob, ext, preview: URL.createObjectURL(blob) });
                        updateImagePreview();
                    }
                })();
                imageUpload.value = '';
            });

            // Category selection (single)
            document.querySelectorAll('.e-category-option').forEach(opt => {
                opt.addEventListener('click', () => {
                    document.querySelectorAll('.e-category-option').forEach(o => o.classList.remove('selected'));
                    opt.classList.add('selected');
                });
            });

            // Season selection (multi-select)
            document.querySelectorAll('.e-season-option').forEach(opt => {
                opt.addEventListener('click', () => {
                    opt.classList.toggle('selected');
                });
            });

            document.getElementById('updateProductBtn')?.addEventListener('click', updateProduct);

            // Auth
            let updateUserTimeout, isUpdatingUser = false;

            async function updateUserDisplay() {
                if (isUpdatingUser) return;
                isUpdatingUser = true;
                try {
                    const { data: { user } } = await supabase.auth.getUser();
                    const authLink = document.getElementById('authLink');
                    const profileLink = document.getElementById('profileLink');
                    const adminLink = document.getElementById('adminLink');
                    const ordersLink = document.getElementById('ordersLink');

                    if (user) {
                        if (authLink) authLink.style.display = 'none';
                        if (profileLink) profileLink.style.display = 'block';
                        if (user.email === 'azmmeli146@gmail.com') {
                            if (adminLink) adminLink.style.display = 'block';
                            if (ordersLink) ordersLink.style.display = 'block';
                        } else {
                            if (adminLink) adminLink.style.display = 'none';
                            if (ordersLink) ordersLink.style.display = 'none';
                        }
                    } else {
                        if (authLink) authLink.style.display = 'block';
                        if (profileLink) profileLink.style.display = 'none';
                        if (adminLink) adminLink.style.display = 'none';
                        if (ordersLink) ordersLink.style.display = 'none';
                    }
                } catch (error) {
                    console.error('Error checking user:', error);
                } finally {
                    isUpdatingUser = false;
                }
            }

            updateUserDisplay();
            supabase.auth.onAuthStateChange((event, session) => {
                if (['SIGNED_IN', 'SIGNED_OUT', 'INITIAL_SESSION'].includes(event)) {
                    if (updateUserTimeout) clearTimeout(updateUserTimeout);
                    updateUserTimeout = setTimeout(() => updateUserDisplay(), 100);
                }
            });

            window.rosaLoadEdit = function (id) {
                document.getElementById('loadingContent').style.display = 'block';
                document.getElementById('editFormContainer').style.display = 'none';
                document.getElementById('errorContent').style.display = 'none';
                loadProduct(id);
            };

            // Initialize
            translatePage(currentLanguage);
            document.getElementById('loadingContent').style.display = 'block';
            loadProduct();
        })();
    