
    (function () {
      const SUPABASE_URL = 'https://dtwciuhwwanwlwpydeko.supabase.co';
      const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR0d2NpdWh3d2Fud2x3cHlkZWtvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI5ODg4MTYsImV4cCI6MjA4ODU2NDgxNn0.hUPGHckNyOZuIlJZb8f-bGDup50C3kS_0zrfh4nzMAQ';
      // ── Abort wiring ─────────────────────────────────────────────────────
      // postgrest honours .abortSignal(signal), but storage-js 2.x silently
      // DROPS options.signal on upload() (verified against @supabase/supabase-js
      // 2.119.0). So the save's signal is injected here, at the client's fetch
      // layer, for Storage object requests: while a save is in flight every
      // upload carries that save's AbortSignal and is genuinely cancelled when
      // the ceiling fires — not merely abandoned client-side.
      let saveAbortSignal = null;
      const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
        global: {
          fetch: (input, init) => {
            init = init || {};
            const url = typeof input === 'string' ? input : (input && input.url) || '';
            if (saveAbortSignal && !init.signal && url.indexOf('/storage/v1/object/') !== -1) {
              init = Object.assign({}, init, { signal: saveAbortSignal });
            }
            return fetch(input, init);
          }
        }
      });
      window.__rosaSupabase = supabase; // shared with the variant image uploader

      let currentLanguage = localStorage.getItem('language') || 'fr';
      let saving = false; // re-entry guard: one add-product save in flight at a time

      const translations = {
        fr: {
          home: 'ACCUEIL', men: 'HOMME', women: 'FEMME', unisex: 'UNISEXE', kids: 'ENFANTS',
          existing: 'PARFUMS EXISTANTS', login: 'Se connecter', profile: 'Mon Profil',
          manageProducts: 'Gérer les produits', addPerfume: 'Ajouter un parfum',
          productName: 'Nom du produit', brand: 'Marque / Maison', price: 'Prix (TND)', oldPrice: 'Ancien prix — promo (optionnel)', oldPriceHint: "Si supérieur au prix actuel, le site affiche l'ancien prix barré.",
          promoPercent: 'Remise % (badge promo)', promoPercentHint: "Laissez vide : le % se calcule depuis l'ancien prix.", quantity: 'Quantité en stock', variants: 'Variantes (Nos Produits)', addVariant: '+ Ajouter une variante', variantsInfo: 'Optionnel. Laissez vide pour un produit à un seul format.',
          description: 'Description', productImages: 'Images du produit', addImages: 'Ajouter des images',
          imagesInfo: 'Vous pouvez ajouter plusieurs images. La première sera l\'image principale.',
          category: 'Catégorie', menCat: 'Homme', womenCat: 'Femme', unisexCat: 'Unisexe', kidsCat: 'Enfants', catVoiture: 'Voiture', catAmbiance: 'Ambiance', catMusc: 'Musc', catAccessoires: 'Accessoires', catInspires: 'Parfums inspirés',
          season: 'Saisons (plusieurs choix possibles)', summer: 'Été', winter: 'Hiver', spring: 'Printemps', autumn: 'Automne',
          seasonHint: 'Sélectionnez une ou plusieurs saisons (cliquez pour sélectionner/désélectionner)',
          saveProduct: 'Enregistrer le produit', savingProduct: 'Ajout en cours...', timeoutError: "❌ Délai dépassé - réessayez (connexion lente)", saveSlow: '⚠️ Connexion lente - vérifiez la liste avant de réessayer', storageInfo: 'Les images sont optimisées (WebP) et stockées dans Supabase Storage',
          viewExisting: 'Voir les parfums existants', notAuthorized: 'Accès non autorisé',
          adminOnly: 'Cette page est réservée aux administrateurs. Veuillez vous connecter avec un compte administrateur.',
          productAdded: '✅ Produit ajouté', errorAdding: '❌ Erreur lors de l\'ajout',
          invalidFields: '❌ Nom, marque et prix valides requis', noImages: 'Aucune image',
          footerDescription: "Parfumerie d'exception depuis 1985. L'art de la parfumerie orientale réinventé pour les connaisseurs exigeants.",
          footerPerfumesTitle: "Parfums", footerMen: "Homme", footerWomen: "Femme", footerUnisex: "Unisexe", footerKids: "Enfants",
          footerContactTitle: "Contact", footerAddress: "Tunis, Tunisie", footerPhone: "+216 96 163 366",
          footerEmail: "contact@rosafragrances.tn", footerCopyright: "© 2026 Rosa Fragrances. Tous droits réservés."
        },
        en: {
          home: 'HOME', men: 'MEN', women: 'WOMEN', unisex: 'UNISEX', kids: 'KIDS',
          existing: 'EXISTING PERFUMES', login: 'Sign in', profile: 'My Profile',
          manageProducts: 'Manage Products', addPerfume: 'Add Perfume',
          productName: 'Product Name', brand: 'Brand / House', price: 'Price (TND)', oldPrice: 'Old price — promo (optional)', oldPriceHint: 'If higher than the current price, the site shows the old price struck through.',
          promoPercent: 'Discount % (promo badge)', promoPercentHint: 'Leave empty: the % is computed from the old price.', quantity: 'Quantity in stock', variants: 'Variants (Our Products)', addVariant: '+ Add variant', variantsInfo: 'Optional. Leave empty for a single-size product.',
          description: 'Description', productImages: 'Product Images', addImages: 'Add Images',
          imagesInfo: 'You can add multiple images. The first one will be the main image.',
          category: 'Category', menCat: 'Men', womenCat: 'Women', unisexCat: 'Unisex', kidsCat: 'Kids', catVoiture: 'Car', catAmbiance: 'Home', catMusc: 'Musk', catAccessoires: 'Accessories', catInspires: 'Inspired perfumes',
          season: 'Seasons (multiple choices possible)', summer: 'Summer', winter: 'Winter', spring: 'Spring', autumn: 'Autumn',
          seasonHint: 'Select one or more seasons (click to select/deselect)',
          saveProduct: 'Save Product', savingProduct: 'Saving...', timeoutError: '❌ Timed out - please retry (slow connection)', saveSlow: '⚠️ Slow connection - check the list before retrying', storageInfo: 'Images are optimized (WebP) and stored in Supabase Storage',
          viewExisting: 'View existing perfumes', notAuthorized: 'Access Denied',
          adminOnly: 'This page is for administrators only. Please log in with an admin account.',
          productAdded: '✅ Product added', errorAdding: '❌ Error adding product',
          invalidFields: '❌ Valid name, brand and price required', noImages: 'No images',
          footerDescription: "Exceptional perfumery since 1985. The art of oriental perfumery reinvented for discerning connoisseurs.",
          footerPerfumesTitle: "Perfumes", footerMen: "Men", footerWomen: "Women", footerUnisex: "Unisex", footerKids: "Kids",
          footerContactTitle: "Contact", footerAddress: "Tunis, Tunisia", footerPhone: "+216 96 163 366",
          footerEmail: "contact@rosafragrances.tn", footerCopyright: "© 2026 Rosa Fragrances. All rights reserved."
        },
        ar: {
          home: 'الرئيسية', men: 'رجالي', women: 'نسائي', unisex: 'للجنسين', kids: 'أطفال',
          existing: 'العطور الموجودة', login: 'تسجيل الدخول', profile: 'ملفي الشخصي',
          manageProducts: 'إدارة المنتجات', addPerfume: 'إضافة عطر',
          productName: 'اسم المنتج', brand: 'العلامة التجارية', price: 'السعر (دينار)', oldPrice: 'السعر القديم — عرض (اختياري)', oldPriceHint: 'إذا كان أعلى من السعر الحالي، يعرض الموقع السعر القديم مشطوبًا.',
          promoPercent: 'نسبة الخصم %', promoPercentHint: 'اتركه فارغاً ليُحسب من السعر القديم.', quantity: 'الكمية في المخزون', variants: 'الأنواع (منتجاتنا)', addVariant: '+ إضافة نوع', variantsInfo: 'اختياري. اتركه فارغاً لمنتج بحجم واحد.',
          description: 'الوصف', productImages: 'صور المنتج', addImages: 'إضافة صور',
          imagesInfo: 'يمكنك إضافة عدة صور. الصورة الأولى ستكون الصورة الرئيسية.',
          category: 'الفئة', menCat: 'رجالي', womenCat: 'نسائي', unisexCat: 'للجنسين', kidsCat: 'أطفال', catVoiture: 'سيارة', catAmbiance: 'جو', catMusc: 'مسك', catAccessoires: 'إكسسوارات', catInspires: 'عطور مستوحاة',
          season: 'المواسم (اختيارات متعددة ممكنة)', summer: 'صيف', winter: 'شتاء', spring: 'ربيع', autumn: 'خريف',
          seasonHint: 'اختر موسماً واحداً أو أكثر (انقر للتحديد/إلغاء التحديد)',
          saveProduct: 'حفظ المنتج', savingProduct: 'جارٍ الإضافة...', timeoutError: '❌ انتهت المهلة - أعد المحاولة (اتصال بطيء)', saveSlow: '⚠️ اتصال بطيء - تحقق من القائمة قبل إعادة المحاولة', storageInfo: 'تتم تحسين الصور (WebP) وتخزينها في Supabase Storage',
          viewExisting: 'عرض العطور الموجودة', notAuthorized: 'وصول غير مصرح به',
          adminOnly: 'هذه الصفحة مخصصة للمشرفين فقط. الرجاء تسجيل الدخول بحساب مشرف.',
          productAdded: '✅ تمت إضافة المنتج', errorAdding: '❌ خطأ في إضافة المنتج',
          invalidFields: '❌ الاسم والعلامة التجارية والسعر مطلوبة', noImages: 'لا توجد صور',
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
        (document.getElementById('dash-add') || document).querySelectorAll('[data-translate]').forEach(el => {
          const key = el.getAttribute('data-translate');
          if (translations[lang] && translations[lang][key]) {
            if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') el.placeholder = translations[lang][key];
            else el.textContent = translations[lang][key];
          }
        });
        updateImagePreview();
        if (saving) setAddBtnBusy(true); // an i18n re-render must not restore the idle label mid-save
      }

      function showAdminToast(msgKey) {
        const toast = document.getElementById('adminToast');
        toast.textContent = translations[currentLanguage][msgKey] || msgKey;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 2500);
      }

      // ── Save-in-flight UX ────────────────────────────────────────────────
      // A slow phone upload must FAIL with a toast, never look like a dead page.
      // ONE ceiling governs the WHOLE save (no fresh timer per request): the old
      // per-attempt timeout only *looked* like a failure — the request stayed on
      // the wire and could still commit server-side, and each fallback insert
      // re-armed another 30s. 70s comfortably covers a slow mobile upload of a
      // couple of WebP images plus the row insert on a phone link, yet still
      // fails before the owner would give up and hammer the button again.
      const SAVE_TIMEOUT_MS = 70000;

      // fetch() rejects with a DOMException named AbortError; storage-js wraps it.
      function isAbortError(err) {
        return !!err && (err.name === 'AbortError' || err.isAbort === true);
      }

      // The button label lives in a [data-translate="saveProduct"] span, so a
      // translatePage() re-render would wipe a hard-coded busy label. Busy and
      // idle text are therefore both driven through the translation map, and
      // translatePage() re-applies whichever state is current.
      function setAddBtnBusy(busy) {
        const btn = document.getElementById('addProductBtn');
        if (!btn) return;
        const labelEl = btn.querySelector('[data-translate="saveProduct"]') || btn;
        const t = translations[currentLanguage] || translations.fr;
        if (busy) {
          if (!btn.dataset.idleLabel) btn.dataset.idleLabel = labelEl.textContent;
          btn.disabled = true;
          btn.setAttribute('aria-busy', 'true');
          btn.classList.add('is-saving');
          labelEl.textContent = t.savingProduct || 'Ajout en cours...';
        } else {
          btn.disabled = false;
          btn.removeAttribute('aria-busy');
          btn.classList.remove('is-saving');
          labelEl.textContent = t.saveProduct || 'Enregistrer le produit';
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
              if (Math.max(w, h) > 1000) {
                const k = 1000 / Math.max(w, h);
                w = Math.round(w * k); h = Math.round(h * k);
              }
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
      function extOf(mime, fallback) {
        if (mime === 'image/webp') return 'webp';
        if (mime === 'image/png') return 'png';
        if (mime === 'image/gif') return 'gif';
        return fallback;
      }

      // Image Upload
      let uploadedImages = []; // { blob, ext, preview }
      const imagePreviewGrid = document.getElementById('imagePreviewGrid');
      const imageUpload = document.getElementById('imageUpload');
      const addMoreImagesBtn = document.getElementById('addMoreImagesBtn');

      function updateImagePreview() {
        if (!imagePreviewGrid) return;
        imagePreviewGrid.innerHTML = '';
        if (uploadedImages.length === 0) {
          const emptyDiv = document.createElement('div');
          emptyDiv.style.cssText = 'grid-column:1/-1; text-align:center; padding:1rem; color:var(--text-mid);';
          emptyDiv.innerHTML = `<i class="fas fa-images"></i> ${translations[currentLanguage].noImages}`;
          imagePreviewGrid.appendChild(emptyDiv);
        } else {
          uploadedImages.forEach((item, index) => {
            const div = document.createElement('div');
            div.className = 'preview-item';
            div.innerHTML = `
              <img src="${item.preview}" alt="image ${index + 1}" loading="lazy">
              <button class="remove-image-btn" data-index="${index}"><i class="fas fa-times"></i></button>
            `;
            imagePreviewGrid.appendChild(div);
          });
        }

        document.querySelectorAll('.remove-image-btn').forEach(btn => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const index = parseInt(btn.dataset.index);
            try { URL.revokeObjectURL(uploadedImages[index].preview); } catch (e) {}
            uploadedImages.splice(index, 1);
            updateImagePreview();
          });
        });
      }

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

      // Category selection
      let selectedCategory = 'women';
      try { const _scSaved = sessionStorage.getItem('adminCat'); if (_scSaved) selectedCategory = _scSaved; } catch (e) {}

      document.querySelectorAll('.category-option').forEach(opt => {
        opt.addEventListener('click', () => {
          document.querySelectorAll('.category-option').forEach(o => o.classList.remove('selected'));
          opt.classList.add('selected');
          selectedCategory = opt.dataset.category;
        });
      });

      // Restore the highlight onto the category the owner was last viewing
      (function () {
        const chip = document.querySelector('.category-option[data-category="' + selectedCategory + '"]');
        if (chip) {
          document.querySelectorAll('.category-option').forEach(o => o.classList.remove('selected'));
          chip.classList.add('selected');
        } else {
          selectedCategory = 'man';
        }
      })();

      // Multi-season selection
      let selectedSeasons = [];

      document.querySelectorAll('.season-option').forEach(opt => {
        opt.addEventListener('click', () => {
          const season = opt.dataset.season;
          if (selectedSeasons.includes(season)) {
            selectedSeasons = selectedSeasons.filter(s => s !== season);
            opt.classList.remove('selected');
          } else {
            selectedSeasons.push(season);
            opt.classList.add('selected');
          }
        });
      });

      // Add Product
      async function addProduct() {
        if (saving) return; // re-entry guard: a second tap must not start a second save
        const name = document.getElementById('productName')?.value.trim();
        const brand = document.getElementById('productBrand')?.value.trim();
        const price = parseFloat((document.getElementById('productPrice') || document.getElementById('eProductPrice'))?.value);
        const oldPriceRaw = (document.getElementById('productOldPrice') || document.getElementById('eProductOldPrice'))?.value;
        const oldPrice = (oldPriceRaw === '' || oldPriceRaw == null) ? null : parseFloat(oldPriceRaw);
        const quantityRaw = (document.getElementById('productQuantity') || document.getElementById('eProductQuantity'))?.value;
        // Blank stock = NULL = unlimited. 0 stays "explicitly out of stock".
        const quantity = (quantityRaw === '' || quantityRaw == null) ? null : (parseInt(quantityRaw, 10) || 0);
        const promoRaw = (document.getElementById('productPromoPercent') || document.getElementById('eProductPromoPercent'))?.value;
        const promoPercent = (promoRaw === '' || promoRaw == null) ? null : parseFloat(promoRaw);
        const description = document.getElementById('productDescription')?.value.trim();

        if (!name || !brand || isNaN(price) || price <= 0) {
          // The brand box lives behind the "Plus d'options" fold: open it and put the cursor
          // there instead of leaving him with a bare "invalid fields" toast.
          if (!brand) {
            const bEl = document.getElementById('productBrand');
            const bFold = bEl && bEl.closest('details');
            if (bFold) bFold.open = true;
            if (bEl) { try { bEl.focus(); } catch (e) {} }
          }
          showAdminToast('invalidFields');
          return;
        }

        // If no seasons selected, default to all
        const seasonsToSave = selectedSeasons.length > 0 ? selectedSeasons : ['all'];

        saving = true;
        setAddBtnBusy(true);

        // ONE ceiling for the entire save + a real abort. The controller's signal
        // is handed to the storage uploads (through the client fetch wrapper) and
        // to every insert attempt, so firing the ceiling actually cancels the
        // in-flight request instead of abandoning the promise while it commits.
        const controller = new AbortController();
        let timedOut = false;
        saveAbortSignal = controller.signal;
        const ceiling = setTimeout(() => {
          timedOut = true;
          try { controller.abort(); } catch (e) {}
        }, SAVE_TIMEOUT_MS);

        try {
          // Upload images to Supabase Storage -> public webp/CDN URLs
          const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30) || 'prod';
          const ts = Date.now();
          const urls = [];
          for (let i = 0; i < uploadedImages.length; i++) {
            const item = uploadedImages[i];
            const path = `admin/${slug}-${ts}/${i}.${item.ext}`;
            // signal is listed here for intent; storage-js 2.x ignores it, so the
            // client fetch wrapper above is what actually aborts this upload.
            const { data: up, error: upErr } = await supabase.storage.from('product-images')
              .upload(path, item.blob, { contentType: `image/${item.ext}`, upsert: true, signal: controller.signal });
            if (upErr) throw upErr;
            const { data: pub } = supabase.storage.from('product-images').getPublicUrl(path);
            urls.push(pub.publicUrl);
          }

          const __vList = document.getElementById('variantsList');
          const __vRows = (window.RosaAdminVariants && __vList && window.RosaAdminVariants.readRows(__vList)) || [];
          // Images come from the FIRST variant (product-images UI is hidden);
          // product.images stays in sync so category cards / cart / search keep working.
          const __vImages = (__vRows.length && __vRows[0].images && __vRows[0].images.length) ? __vRows[0].images.slice() : null;
          if (__vImages) { urls.length = 0; __vImages.forEach(u => urls.push(u)); }
          const newProduct = {
            name, brand, price, quantity,
            promo_percent: (promoPercent != null && isFinite(promoPercent) && promoPercent > 0) ? promoPercent : null,
            variants: __vRows.length ? JSON.stringify(__vRows) : null,
            old_price: (oldPrice != null && isFinite(oldPrice) && oldPrice > price) ? oldPrice : null,
            description: description || null,
            images: JSON.stringify(urls),
            icon: 'fa-crown',
            category: selectedCategory,
            season: seasonsToSave.join(',') // Store as comma-separated string
          };

          // Every attempt shares the ONE save signal: once the ceiling has fired
          // the signal is already aborted, so a fallback insert cannot re-arm a
          // fresh window — it rejects immediately instead of racing a 2nd write.
          let { error } = await supabase.from('products').insert([newProduct]).abortSignal(controller.signal);
          if (error && /old_price/.test(String(error.message || ''))) {
            delete newProduct.old_price; // DB not migrated yet: save without promo price
            error = (await supabase.from('products').insert([newProduct]).abortSignal(controller.signal)).error;
          }
          if (error && /variants/.test(String(error.message || ''))) {
            delete newProduct.variants; // column not migrated yet
            error = (await supabase.from('products').insert([newProduct]).abortSignal(controller.signal)).error;
          }
          if (error && /promo_percent/.test(String(error.message || ''))) {
            delete newProduct.promo_percent; // column not migrated yet
            error = (await supabase.from('products').insert([newProduct]).abortSignal(controller.signal)).error;
          }
          if (error) throw error;
          const savedCat = selectedCategory;

          // Reset form
          document.getElementById('productName').value = '';
          document.getElementById('productBrand').value = '';
          document.getElementById('productPrice').value = '';
          document.getElementById('productOldPrice').value = '';
          document.getElementById('productQuantity').value = '';
          const pp = document.getElementById('productPromoPercent') || document.getElementById('eProductPromoPercent');
          if (pp) pp.value = '';
          document.getElementById('productDescription').value = '';
          uploadedImages.forEach(item => { try { URL.revokeObjectURL(item.preview); } catch (e) {} });
          uploadedImages = [];
          updateImagePreview();
          if (window.RosaAdminVariants) window.RosaAdminVariants.setRows(document.getElementById('variantsList'), []);

          // Reset category
          document.querySelectorAll('.category-option').forEach(o => o.classList.remove('selected'));
          const _savedCatChip = document.querySelector('.category-option[data-category="' + savedCat + '"]');
          if (_savedCatChip) _savedCatChip.classList.add('selected');
          selectedCategory = savedCat;

          // Reset seasons
          selectedSeasons = [];
          document.querySelectorAll('.season-option').forEach(o => o.classList.remove('selected'));

          showAdminToast('productAdded');
          if (window.rosaFocusCat) window.rosaFocusCat(savedCat); else if (window.rosaAfterSave) window.rosaAfterSave();
        } catch (error) {
          console.error('Error adding product:', error);
          if (timedOut || isAbortError(error)) {
            // We cancelled the request — which does NOT prove it failed to land
            // (the server may have committed before the abort reached it). So
            // refresh THIS category's list so the owner can SEE whether the
            // product is already there before retrying, and say so honestly.
            showAdminToast('saveSlow');
            try {
              if (window.rosaFocusCat) window.rosaFocusCat(selectedCategory);
              else if (window.rosaReloadCat) window.rosaReloadCat();
            } catch (e) {}
          } else {
            showAdminToast('errorAdding');
          }
        } finally {
          clearTimeout(ceiling);
          saveAbortSignal = null;
          saving = false; // released only now: the request has genuinely settled
          setAddBtnBusy(false);
        }
      }

      document.getElementById('addProductBtn')?.addEventListener('click', addProduct);

      // Auth Check
      let isUpdatingUser = false, updateUserTimeout;

      async function checkAdminAccess() {
        const adminContent = document.getElementById('adminContent');
        const notAuthorized = document.getElementById('notAuthorized');
        const loggedInAs = document.getElementById('loggedInAs');

        try {
          const { data: { user } } = await supabase.auth.getUser();

          if (!user) {
            if (adminContent) adminContent.style.display = 'none';
            if (notAuthorized) notAuthorized.style.display = 'block';
            return;
          }

          // Check if user is admin (azmmeli146@gmail.com)
          if (user.email !== 'azmmeli146@gmail.com') {
            if (adminContent) adminContent.style.display = 'none';
            if (notAuthorized) notAuthorized.style.display = 'block';
            return;
          }

          // User is admin - show content
          if (adminContent) adminContent.style.display = 'block';
          if (notAuthorized) notAuthorized.style.display = 'none';
          if (loggedInAs) loggedInAs.textContent = `⚡ ${user.email} · ${new Date().toLocaleDateString('fr-FR')}`;

        } catch (error) {
          console.error('Auth check error:', error);
          if (adminContent) adminContent.style.display = 'none';
          if (notAuthorized) notAuthorized.style.display = 'block';
        }
      }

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

      checkAdminAccess();
      updateUserDisplay();

      supabase.auth.onAuthStateChange((event, session) => {
        if (['SIGNED_IN', 'SIGNED_OUT', 'INITIAL_SESSION'].includes(event)) {
          if (updateUserTimeout) clearTimeout(updateUserTimeout);
          updateUserTimeout = setTimeout(() => {
            checkAdminAccess();
            updateUserDisplay();
          }, 100);
        }
      });

      translatePage(currentLanguage);
      updateImagePreview();
    })();
  