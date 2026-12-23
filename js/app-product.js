
    (function() {
      // Supabase config
      const SUPABASE_URL = 'https://dtwciuhwwanwlwpydeko.supabase.co';
      const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR0d2NpdWh3d2Fud2x3cHlkZWtvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI5ODg4MTYsImV4cCI6MjA4ODU2NDgxNn0.hUPGHckNyOZuIlJZb8f-bGDup50C3kS_0zrfh4nzMAQ';
      const supabase = window.__rosaSupabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

      const RP = window.RosaPromo || { setSettings: function(){}, settings: function(){return {};}, percent: function(){return null;}, isPromo: function(){return false;}, badge: function(){return '';}, badgeHtml: function(){return '';}, priceHtml: function(r,f){return f ? f(r.price) : r.price;}, buyIcon: function(){return '';}, bg: function(){return '#1E9E57';}, priceColor: function(){return '#D62828';}, injectCss: function(){} };
      const VR = window.RosaVariants || { parse: function () { return []; }, priceFor: function (p) { return parseFloat(p && p.price) || 0; }, inStock: function (p) { return !p || p.quantity == null || Number(p.quantity) > 0; }, stockOf: function (p) { return p && p.quantity != null ? Number(p.quantity) : null; }, esc: escapeHtmlRaw };
      function escapeHtmlRaw(s) { return s == null ? '' : String(s).replace(/[&<>"]/g, function (m) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[m]; }); }
      let currentLanguage = localStorage.getItem('language') || 'fr';
      let allProducts = [];
      let currentProduct = null;
      let cart = JSON.parse(localStorage.getItem('RosaFragrances_cart')) || [];
      let currentImageIndex = 0;
      let productImages = [];

      // Translations (same as before, keep all)
      const translations = {
        fr: {
          home: 'ACCUEIL', men: 'HOMME', women: 'FEMME', unisex: 'UNISEXE', kids: 'ENFANTS',
          login: 'Se connecter', profile: 'Mon Profil', notreCollection: 'Notre Collection', back: 'Retour',
          cart: 'Panier', emptyCart: 'Votre panier est vide.', total: 'Total', payment: 'PAIEMENT', delivery: 'Livraison',
          buyNow: 'Acheter', buyNowNote: 'Remplissez le formulaire, on vous appelle!',
          addToCart: 'Ajouter au panier', addedToCart: '✨ Article ajouté', removed: '🗑️ Retiré',
          loading: 'Chargement...', errorLoading: '❌ Erreur de chargement', productNotFound: '❌ Produit non trouvé',
          youMayLike: 'Vous aimerez aussi', discover: 'Découvrez ce parfum d\'exception, une fragrance unique qui révèle votre personnalité.',
          inStock: 'En stock', lowStock: 'Stock faible', outOfStock: 'Rupture de stock',
          quantityLeft: 'pièces restantes', seasons: 'Saisons',
          footerDescription: "Nous vous proposons un univers de parfums luxueux, aux senteurs élégantes et spontanées, qui touchent les émotions et laissent une impression durable.",
          footerPerfumesTitle: "Parfums", footerMen: "Homme", footerWomen: "Femme", footerUnisex: "Unisexe", footerKids: "Enfants",
          footerContactTitle: "Contact", footerAddress: "Tunis, Tunisie", footerPhone: "+216 96 163 366",
          footerEmail: "contact@rosafragrances.tn", footerCopyright: "© 2026 Rosa Fragrances. Tous droits réservés.",
          orderConfirmed: '✅ Commande confirmée!', cartEmptyWarning: '🛒 Panier vide', error: '❌ Erreur',
          confirm: 'Confirmer', cancel: 'Annuler', yourOrder: 'Votre commande',
          fullName: 'Nom complet *', phone: 'Téléphone *', email: 'Email *',
          address: 'Adresse *', delivery: 'Livraison',
          ourProducts: 'Nos Produits'
        },
        en: {
          home: 'HOME', men: 'MEN', women: 'WOMEN', unisex: 'UNISEX', kids: 'KIDS',
          login: 'Sign in', profile: 'My Profile', notreCollection: 'Our Collection', back: 'Back',
          cart: 'Cart', emptyCart: 'Your cart is empty.', total: 'Total', payment: 'PAYMENT', delivery: 'Delivery',
          buyNow: 'Buy', buyNowNote: 'Fill in the form, we will call you shortly!',
          addToCart: 'Add to cart', addedToCart: '✨ Added to cart', removed: '🗑️ Removed',
          loading: 'Loading...', errorLoading: '❌ Error loading', productNotFound: '❌ Product not found',
          youMayLike: 'You may also like', discover: 'Discover this exceptional perfume, a unique fragrance that reveals your personality.',
          inStock: 'In stock', lowStock: 'Low stock', outOfStock: 'Out of stock',
          quantityLeft: 'pieces left', seasons: 'Seasons',
          footerDescription: "We offer you a world of luxurious perfumes, with elegant and spontaneous scents, that touch the emotions and leave a lasting impression.",
          footerPerfumesTitle: "Perfumes", footerMen: "Men", footerWomen: "Women", footerUnisex: "Unisex", footerKids: "Kids",
          footerContactTitle: "Contact", footerAddress: "Tunis, Tunisia", footerPhone: "+216 96 163 366",
          footerEmail: "contact@rosafragrances.tn", footerCopyright: "© 2026 Rosa Fragrances. All rights reserved.",
          orderConfirmed: '✅ Order confirmed!', cartEmptyWarning: '🛒 Cart is empty', error: '❌ Error',
          confirm: 'Confirm', cancel: 'Cancel', yourOrder: 'Your order',
          fullName: 'Full name *', phone: 'Phone *', email: 'Email *',
          address: 'Address *', delivery: 'Delivery',
          ourProducts: 'Our Products'
        },
        ar: {
          home: 'الرئيسية', men: 'رجالي', women: 'نسائي', unisex: 'للجنسين', kids: 'أطفال',
          login: 'تسجيل الدخول', profile: 'ملفي الشخصي', notreCollection: 'مجموعتنا', back: 'رجوع',
          cart: 'سلة التسوق', emptyCart: 'سلة التسوق فارغة.', total: 'المجموع', payment: 'الدفع', delivery: 'التوصيل',
          buyNow: 'اشتري الآن', buyNowNote: 'املأ النموذج وسنتصل بك في أقرب وقت!',
          addToCart: 'أضف إلى السلة', addedToCart: '✨ تمت الإضافة', removed: '🗑️ تمت الإزالة',
          loading: 'جاري التحميل...', errorLoading: '❌ خطأ في التحميل', productNotFound: '❌ المنتج غير موجود',
          youMayLike: 'قد يعجبك أيضاً', discover: 'اكتشف هذا العطر الاستثنائي، رائحة فريدة تكشف عن شخصيتك.',
          inStock: 'متوفر', lowStock: 'مخزون منخفض', outOfStock: 'غير متوفر',
          quantityLeft: 'قطعة متبقية', seasons: 'المواسم',
          footerDescription: "نقدم لكم عالماً من العطور الفاخرة، بروائح أنيقة وعفوية، تلامس المشاعر وتترك انطباعاً دائماً.",
          footerPerfumesTitle: "العطور", footerMen: "رجالي", footerWomen: "نسائي", footerUnisex: "للجنسين", footerKids: "أطفال",
          footerContactTitle: "اتصل بنا", footerAddress: "تونس، تونس", footerPhone: "366 163 96 216+",
          footerEmail: "contact@rosafragrances.tn", footerCopyright: "© 2026 روزا للعطور. جميع الحقوق محفوظة.",
          orderConfirmed: '✅ تم تأكيد الطلب!', cartEmptyWarning: '🛒 السلة فارغة', error: '❌ خطأ',
          confirm: 'تأكيد', cancel: 'إلغاء', yourOrder: 'طلبك',
          fullName: 'الاسم الكامل *', phone: 'الهاتف *', email: 'البريد الإلكتروني *',
          address: 'العنوان *', delivery: 'التوصيل',
          ourProducts: 'منتجاتنا'
        }
      };

      // DOM elements
      const productDetailContainer = document.getElementById('productDetailContainer');
      const suggestionsContainer = document.getElementById('suggestionsContainer');
      const suggestionsGrid = document.getElementById('suggestionsGrid');
      const cartSidebar = document.getElementById('cartSidebar');
      const cartOverlay = document.getElementById('cartOverlay');
      const cartToggle = document.getElementById('cartToggle');
      const closeCartBtn = document.getElementById('closeCartBtn');
      const cartCountSpan = document.getElementById('cartCount');
      const cartItemsContainer = document.getElementById('cartItemsContainer');
      const cartTotalSpan = document.getElementById('cartTotalPrice');
      const toast = document.getElementById('toast');
      const menuToggle = document.getElementById('menuToggle');
      const navLinks = document.getElementById('navLinks');
      const menuOverlay = document.getElementById('menuOverlay');
      const checkoutBtn = document.getElementById('checkoutBtn');

      // Helper functions
      function formatPrice(p) { var n = parseFloat(p); if (!isFinite(n)) return ''; return n.toFixed(3).replace('.', ',') + ' TND'; }
      function rosaSaveCache(key, data) { try { localStorage.setItem(key, JSON.stringify({ ts: Date.now(), data: data })); } catch (e) {} }
      function normalizeProduct(p) {
        if (!p || typeof p !== 'object') return null;
        var firstImage = '';
        if (Array.isArray(p.images)) firstImage = p.images[0] || '';
        else if (typeof p.images === 'string' && p.images) {
          try { var arr = JSON.parse(p.images); if (Array.isArray(arr)) firstImage = arr[0] || ''; } catch (e) {}
        }
        if (!firstImage && typeof p.image === 'string') firstImage = p.image;
        if (!firstImage && typeof p.image_url === 'string') firstImage = p.image_url;
        var nm = (p.name == null) ? '' : String(p.name);
        if (nm === 'NaN' || nm === 'undefined' || nm === 'null') nm = '';
        var pr = parseFloat(p.price);
        return Object.assign({}, p, { name: nm, price: isFinite(pr) ? pr : null, image: firstImage });
      }
      function normalizeList(list) { return (Array.isArray(list) ? list : []).map(normalizeProduct).filter(Boolean); }
      function promoPriceHtml(row) {
        // STE-style promo: struck old price before current price
        try { return RP.priceHtml(row, formatPrice); } catch (e) {}
        try {
          var op = row.old_price != null ? parseFloat(row.old_price) : NaN;
          var cp = parseFloat(row.price);
          if (isFinite(op) && isFinite(cp) && op > cp) {
            return '<s style="opacity:.5;font-weight:300;font-size:.8em;margin-inline-end:7px;">' + formatPrice(op) + '</s>' + formatPrice(cp);
          }
        } catch (e) {}
        return formatPrice(row.price);
      }

      function escapeHtml(str) { if (!str) return ''; return str.replace(/[&<>]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m])); }
      function showToast(msgKey, productName = '') {
        if (!toast) return;
        let msg = translations[currentLanguage][msgKey] || msgKey;
        if (productName) msg = msg.replace('✨', '✨ ') + ' ' + productName;
        toast.textContent = msg;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 2000);
      }
      function calculateTotal() { return cart.reduce((sum, i) => sum + (i.price * i.quantity), 0); }
      function deliveryFee() {
        return (window.RosaShop && typeof window.RosaShop.deliveryFee === 'function')
          ? window.RosaShop.deliveryFee() : 0;
      }
      /* what the customer actually pays: goods + delivery (delivery is 0 by default) */
      function orderTotal() { return calculateTotal() + (cart.length ? deliveryFee() : 0); }
      window.addEventListener('rosa-shop-ready', function () { try { renderCart(); } catch (e) {} });
      function updateCartCount() { const total = cart.reduce((acc, i) => acc + (i.quantity || 1), 0); if (cartCountSpan) cartCountSpan.textContent = total; }
      function saveCart() { localStorage.setItem('RosaFragrances_cart', JSON.stringify(cart)); updateCartCount(); renderCart(); }
      
      function renderCart() {
        if (!cartItemsContainer) return;
        if (cart.length === 0) {
          cartItemsContainer.innerHTML = `<div class="empty-cart-message">${translations[currentLanguage].emptyCart}</div>`;
          if (cartTotalSpan) cartTotalSpan.textContent = '0,000 TND';
          return;
        }
        let html = '', total = 0;
        cart.forEach(item => {
          const sub = item.price * (item.quantity || 1); total += sub;
          const imageHtml = item.image ? `<img src="${item.image}" alt="${escapeHtml(item.name)}" onerror="this.onerror=null;this.style.display='none';this.parentElement.innerHTML='<i class=\'fas fa-crown\'></i>';">` : `<i class="fas ${item.icon || 'fa-crown'}"></i>`;
          html += `<div class="cart-item" data-id="${item.id}">
            <div class="cart-item-icon">${imageHtml}</div>
            <div class="cart-item-info">
              <div class="cart-item-title">${escapeHtml(item.name)}</div>
              ${item.variant ? `<div class="cart-item-sub">${escapeHtml(item.variant)}</div>` : ''}
              <div class="cart-item-price">${formatPrice(item.price)}</div>
              <div class="cart-item-quantity">
                <button class="quantity-btn" data-id="${item.id}" data-action="decrease">-</button>
                <span>${item.quantity || 1}</span>
                <button class="quantity-btn" data-id="${item.id}" data-action="increase">+</button>
              </div>
            </div>
            <button class="cart-item-remove" data-id="${item.id}"><i class="fas fa-trash-alt"></i></button>
          </div>`;
        });
        if (deliveryFee() > 0) {
          html += '<div style="display:flex;justify-content:space-between;padding:6px 2px;font-size:0.85rem"><span>' + translations[currentLanguage].delivery + '</span><span>' + formatPrice(deliveryFee()) + '</span></div>';
        }
        cartItemsContainer.innerHTML = html;
        if (cartTotalSpan) cartTotalSpan.textContent = formatPrice(total + deliveryFee());
      }

      // Fixed addToCart with proper stock check using allProducts
      function addToCart(id, name, price, icon, image, variantLabel) {
        const product = allProducts.find(p => p.id == id);
        if (!product) return;
        const variantLabelStr = variantLabel || '';
        const variant = variantLabelStr ? (VR.parse(product.variants).find(v => v.label === variantLabelStr) || null) : null;
        const stock = VR.stockOf(product, variant);
        const lineId = variantLabelStr ? (id + '::' + variantLabelStr) : id;
        const existing = cart.find(i => i.id === lineId);
        const currentQty = existing ? (existing.quantity || 1) : 0;
        if (stock != null && currentQty >= stock) {
          showToast('outOfStock');
          return;
        }
        if (existing) {
          existing.quantity = currentQty + 1;
        } else {
          cart.push({ id: lineId, productId: id, variant: variantLabelStr, name, price, icon: icon || 'fa-crown', image, quantity: 1 });
        }
        saveCart();
        showToast('addedToCart', name);
        if (window.RosaPixel) window.RosaPixel.addToCart({ productId: id, name: name, price: price, variant: variantLabel, quantity: 1 });
      }

      function removeFromCart(id) { cart = cart.filter(i => i.id !== id); saveCart(); showToast('removed'); }
      function updateQuantity(id, action) {
        const item = cart.find(i => i.id === id);
        if (!item) return;
        const pid = item.productId || String(id).split('::')[0];
        const product = allProducts.find(p => p.id == pid);
        const variant = (item.variant && product) ? (VR.parse(product.variants).find(v => v.label === item.variant) || null) : null;
        const stock = product ? VR.stockOf(product, variant) : 0;
        if (action === 'increase') {
          if (stock != null && (item.quantity || 1) + 1 > stock) { showToast('outOfStock'); return; }
          item.quantity = (item.quantity || 1) + 1;
        } else if (action === 'decrease') {
          if (item.quantity > 1) item.quantity -= 1;
          else { removeFromCart(id); return; }
        }
        saveCart();
      }

      function openCart() { cartSidebar?.classList.add('open'); cartOverlay?.classList.add('active'); document.body.style.overflow = 'hidden'; }
      function closeCart() { cartSidebar?.classList.remove('open'); cartOverlay?.classList.remove('active'); document.body.style.overflow = ''; }
      function toggleMenu() { navLinks.classList.toggle('active'); menuOverlay.classList.toggle('active'); document.body.style.overflow = navLinks.classList.contains('active') ? 'hidden' : ''; if (navLinks.classList.contains('active')) closeCart(); }

      function getSeasonNames(seasonStr) {
        if (!seasonStr) return [];
        const seasonMap = { summer: { icon: 'fas fa-sun', name: 'Été' }, winter: { icon: 'fas fa-snowflake', name: 'Hiver' }, spring: { icon: 'fas fa-seedling', name: 'Printemps' }, autumn: { icon: 'fas fa-leaf', name: 'Automne' } };
        if (seasonStr === 'all') return [{ icon: 'fas fa-calendar-check', name: 'Toutes saisons' }];
        return seasonStr.split(',').map(s => seasonMap[s]).filter(s => s);
      }

      function getStockStatusHTML(quantity) {
        // null/undefined = no stock tracking = unlimited -> in stock, no "Rupture".
        // The null test MUST come first: null < 5 is true in JS.
        if (quantity == null) return `<div class="stock-status stock-available"><i class="fas fa-check-circle"></i> <span>${translations[currentLanguage].inStock}</span></div>`;
        else if (Number(quantity) === 0) return `<div class="stock-status stock-out"><i class="fas fa-times-circle"></i> <span>${translations[currentLanguage].outOfStock}</span></div>`;
        else if (Number(quantity) < 5) return `<div class="stock-status stock-low"><i class="fas fa-exclamation-triangle"></i> <span>${translations[currentLanguage].lowStock}</span> <span class="quantity-info">(${quantity} ${translations[currentLanguage].quantityLeft})</span></div>`;
        else return `<div class="stock-status stock-available"><i class="fas fa-check-circle"></i> <span>${translations[currentLanguage].inStock}</span> <span class="quantity-info">(${quantity} ${translations[currentLanguage].quantityLeft})</span></div>`;
      }

      function setupSwipeAndNavigation(images) {
        if (!images || images.length <= 1) return;
        let touchStartX = 0, touchEndX = 0;
        const container = document.querySelector('.main-image-container');
        if (!container) return;
        container.addEventListener('touchstart', (e) => { touchStartX = e.changedTouches[0].screenX; });
        container.addEventListener('touchend', (e) => {
          touchEndX = e.changedTouches[0].screenX;
          const diff = touchEndX - touchStartX;
          if (Math.abs(diff) < 50) return;
          if (diff > 0) changeImage(currentImageIndex - 1);
          else changeImage(currentImageIndex + 1);
        });
        const prevArrow = document.querySelector('.nav-arrow.prev');
        const nextArrow = document.querySelector('.nav-arrow.next');
        if (prevArrow) prevArrow.addEventListener('click', () => changeImage(currentImageIndex - 1));
        if (nextArrow) nextArrow.addEventListener('click', () => changeImage(currentImageIndex + 1));
        const changeImage = (newIndex) => {
          if (newIndex < 0 || newIndex >= images.length || newIndex === currentImageIndex) return;
          currentImageIndex = newIndex;
          const mainImg = document.getElementById('mainImage');
          if (mainImg) mainImg.src = images[currentImageIndex];
          document.querySelectorAll('.thumbnail').forEach((thumb, idx) => { thumb.classList.toggle('active', idx === currentImageIndex); });
          document.querySelectorAll('.swipe-dot').forEach((dot, idx) => { dot.classList.toggle('active', idx === currentImageIndex); });
        };
      }

      function injectProductSchema(product, images) {
        try {
          var old = document.getElementById('rosaProductSchema');
          if (old) old.remove();
          var price = parseFloat(product.price);
          var avail = (product.quantity != null && Number(product.quantity) === 0) ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock';
          var schema = {
            "@context": "https://schema.org",
            "@type": "Product",
            "name": product.name || '',
            "brand": { "@type": "Brand", "name": (product.brand || 'Rosa Fragrances') },
            "image": (images && images.length) ? images : [],
            "description": (product.description || product.name || '').toString().slice(0, 5000),
            "offers": {
              "@type": "Offer",
              "price": isFinite(price) ? price : 0,
              "priceCurrency": "TND",
              "availability": avail,
              "url": window.location.href
            }
          };
          var tag = document.createElement('script');
          tag.type = 'application/ld+json';
          tag.id = 'rosaProductSchema';
          tag.textContent = JSON.stringify(schema);
          (document.head || document.documentElement).appendChild(tag);
        } catch (e) {}
      }

      function displayProduct(product) {
        if (window.RosaPixel && product) {
          var __vp = product.price;
          try {
            var __VR = (typeof VR !== 'undefined' && VR) ? VR : window.RosaVariants;
            if (__VR && product.variants) {
              var __vs = __VR.parse(product.variants);
              if (__vs && __vs.length) {
                var __pick = __vs.filter(function (v) { return __VR.inStock(product, v); })[0] || __vs[0];
                __vp = __VR.priceFor(product, __pick);
              }
            }
          } catch (e) {}
          window.RosaPixel.viewContent({ id: product.id, name: product.name, price: __vp });
        }
        // Parse images
        try {
          if (product.images && typeof product.images === 'string') productImages = JSON.parse(product.images);
          else if (product.images && Array.isArray(product.images)) productImages = product.images;
          else if (product.image) productImages = [product.image];
          else productImages = [];
        } catch(e) { productImages = []; }

        injectProductSchema(product, productImages);
        
        const categoryNames = { man: 'Homme', women: 'Femme', unisexe: 'Unisexe', kids: 'Enfants', inspires: 'Inspires', voiture: 'Voiture', ambiance: 'Ambiance', musc: 'Musc', accessoires: 'Accessoires' };
        const categoryName = categoryNames[product.category] || product.category;
        const seasons = getSeasonNames(product.season);
        const seasonsHtml = seasons.length ? `<span class="meta-badge"><i class="fas fa-calendar-alt"></i> ${translations[currentLanguage].seasons}: ${seasons.map(s => `<i class="${s.icon}" style="margin-left: 5px;"></i> ${s.name}`).join(', ')}</span>` : '';
        // ── Variants ("Nos Produits") — parsed first so the gallery + prices can use them ──
        const variants = VR.parse(product.variants);
        const hasVariants = variants.length > 0;
        const activeVariant = hasVariants ? (variants.find(v => VR.inStock(product, v)) || variants[0]) : null;
        const showOptPrices = hasVariants && variants.some(v => VR.priceFor(product, v) !== VR.priceFor(product, variants[0]));
        const activeQty = hasVariants ? (VR.stockOf(product, activeVariant) == null ? product.quantity : VR.stockOf(product, activeVariant)) : product.quantity;
        const stockStatusHTML = getStockStatusHTML(activeQty);
        const isOutOfStock = hasVariants ? !VR.inStock(product, activeVariant) : (product.quantity === 0);
        const addToCartDisabled = isOutOfStock ? 'disabled' : '';
        let thumbnailsHtml = '', mainImageHtml = '', swipeIndicatorsHtml = '', arrowsHtml = '';
        const activeVariantImg = VR.variantImage(activeVariant);
        const gallerySrc = activeVariantImg || (productImages[0] || '');
        if (gallerySrc) {
          mainImageHtml = `<img src="${gallerySrc}" alt="${escapeHtml(product.name)}" id="mainImage" onerror="this.onerror=null;this.style.display='none';this.parentElement.innerHTML='<i class=\'fas fa-crown\'></i>';">`;
          thumbnailsHtml = productImages.map((img, idx) => `<div class="thumbnail ${img === gallerySrc || (idx === 0 && !activeVariantImg) ? 'active' : ''}" data-img="${img}"><img src="${img}" alt="thumbnail ${idx+1}" loading="lazy" decoding="async" onerror="this.onerror=null;this.style.display='none';this.parentElement.innerHTML='<i class=\'fas fa-crown\'></i>';"></div>`).join('');
          swipeIndicatorsHtml = productImages.map((_, idx) => `<div class="swipe-dot ${idx === 0 ? 'active' : ''}"></div>`).join('');
          if (productImages.length > 1) arrowsHtml = `<div class="nav-arrow prev"><i class="fas fa-chevron-left"></i></div><div class="nav-arrow next"><i class="fas fa-chevron-right"></i></div>`;
        } else {
          mainImageHtml = `<i class="fas fa-crown"></i>`;
        }
        const variantsHtml = hasVariants ? `
              <div class="variant-block">
                <div class="variant-title"><i class="fas fa-layer-group" style="margin-inline-end:5px;"></i>${translations[currentLanguage].ourProducts}</div>
                <div class="variant-options" id="variantOptions">${variants.map(v => {
                  const out = !VR.inStock(product, v);
                  return `<button type="button" class="variant-opt${v.label === activeVariant.label ? ' is-active' : ''}${out ? ' is-out' : ''}" data-variant="${VR.esc(v.label)}" data-price="${v.price != null ? v.price : ''}"${out ? ' disabled' : ''}>
                    <span class="variant-radio"></span>
                    <span class="variant-opt-txt"><span class="variant-label">${VR.esc(v.label)}</span>${showOptPrices && v.price != null ? `<span class="variant-price">${formatPrice(v.price)}</span>` : ''}</span>
                  </button>`;
                }).join('')}</div>
              </div>` : '';
        productDetailContainer.innerHTML = `
          <div class="product-detail">
            <div class="product-gallery">
              <div class="main-image-container">
                <div class="image-container">${mainImageHtml}</div>
                ${RP.badge(product)}
                ${arrowsHtml}
                <div class="swipe-indicators">${swipeIndicatorsHtml}</div>
              </div>
              ${productImages.length > 1 ? `<div class="thumbnail-grid">${thumbnailsHtml}</div>` : ''}
            </div>
            <div class="product-info">
              <h1>${escapeHtml(product.name)}</h1>
              <div class="product-brand">${escapeHtml(product.brand)}</div>
              <div class="product-meta"><span class="meta-badge"><i class="fas fa-tag"></i> ${categoryName}</span>${seasonsHtml}</div>
              ${stockStatusHTML}
              <div class="product-price" id="productPriceLine">${promoPriceHtml(product)}</div>
              ${variantsHtml}
              <div class="product-description">${escapeHtml(product.description || translations[currentLanguage].discover)}</div>
<div class="rp-buy-row product-actions">
                <button class="buy-now-btn rp-buy-btn ${isOutOfStock ? 'disabled' : ''}" data-id="${product.id}" data-name="${escapeHtml(product.name)}" data-price="${hasVariants ? VR.priceFor(product, activeVariant) : product.price}" data-variant="${activeVariant ? VR.esc(activeVariant.label) : ''}" data-stock="${hasVariants ? (VR.stockOf(product, activeVariant) == null ? '' : VR.stockOf(product, activeVariant)) : ''}" data-image="${productImages[0] || ''}" ${isOutOfStock ? 'disabled' : ''}>
                  ${translations[currentLanguage].buyNow}
                </button>
                <button type="button" class="add-to-cart-btn rp-cart-btn rp-add-btn ${addToCartDisabled}" title="${translations[currentLanguage].addToCart}" aria-label="${translations[currentLanguage].addToCart}" data-id="${product.id}" data-name="${escapeHtml(product.name)}" data-price="${hasVariants ? VR.priceFor(product, activeVariant) : product.price}" data-variant="${activeVariant ? VR.esc(activeVariant.label) : ''}" data-stock="${hasVariants ? (VR.stockOf(product, activeVariant) == null ? '' : VR.stockOf(product, activeVariant)) : ''}" data-icon="fa-crown" data-image="${productImages[0] || ''}" ${isOutOfStock ? 'disabled' : ''}>
                  ${RP.buyIcon()}
                </button>
              </div>
          </div>
        `;
        /* the icon button reports a fresh stock limit on each click */
        document.querySelectorAll('.rp-add-btn').forEach(b => b.addEventListener('click', () => {
          if (b.disabled) return;
          const __arr = (typeof allProducts !== 'undefined' && allProducts) || (typeof products !== 'undefined' && products) || (typeof allProductsData !== 'undefined' && allProductsData) || [];
          const prod = __arr.find(x => x.id == b.dataset.id);
          if (!prod) return;
          /* the variant-opt buttons carry data-variant but no data-price, so the
             price must come from paintVariant()'s synced addBtn dataset */
          const activeOpt = document.querySelector('.variant-opt.is-active');
          const activeLabel = activeOpt ? (activeOpt.dataset.variant || '') : '';
          const linePrice = parseFloat(b.dataset.price) || 0;
          const lineId = activeLabel ? (b.dataset.id + '::' + activeLabel) : b.dataset.id;
          const left = b.dataset.stock != null && b.dataset.stock !== '' ? parseInt(b.dataset.stock) : null;
          const inCart = (cart.find(i => i.id === lineId) || {}).quantity || 0;
          if (left != null && inCart >= left) { showToast('outOfStock'); return; }
          addToCart(b.dataset.id, b.dataset.name, linePrice, b.dataset.icon, b.dataset.image, activeLabel);
        }));
        const buyBtn = document.querySelector('.buy-now-btn');
        const cartBtn = document.querySelector('.rp-add-btn');
        if (buyBtn) {
          buyBtn.addEventListener('click', () => {
            if (buyBtn.disabled) return;
            /* each variant-opt carries data-price, so the buy-btn click just reads the live active one */
            const activeOpt = document.querySelector('.variant-opt.is-active');
            const liveVariant = activeOpt ? activeOpt.dataset.variant : buyBtn.dataset.variant;
            const livePrice = parseFloat(activeOpt?.dataset.price ?? buyBtn.dataset.price) || 0;
            openBuyNow(buyBtn.dataset.id, buyBtn.dataset.name, livePrice, buyBtn.dataset.image, liveVariant);
          });
        }
        // Variant picker: swap price line, stock badge and button payloads.
        if (hasVariants) {
          const priceLine = document.getElementById('productPriceLine');
          const stockSlot = document.querySelector('.product-info .stock-status');
          const qtyInfo = document.querySelector('.product-info .quantity-info');
          function paintVariant(label) {
            const v = variants.find(x => x.label === label);
            if (!v) return;
            document.querySelectorAll('.variant-opt').forEach(b => b.classList.toggle('is-active', b.dataset.variant === label));
            const out = !VR.inStock(product, v);
            const linePrice = VR.priceFor(product, v);
            // per-variant discount: variant old_price wins, else the product's
            const vOld = (v.old_price != null && v.old_price > linePrice) ? v.old_price
                       : (product.old_price != null && parseFloat(product.old_price) > linePrice ? parseFloat(product.old_price) : NaN);
            const vPct = (isFinite(vOld) && vOld > linePrice) ? Math.round(((vOld - linePrice) / vOld) * 100) : null;
            if (priceLine) {
              const sale = (isFinite(vOld) && vOld > linePrice)
                ? '<s style="opacity:.5;font-weight:300;font-size:.8em;margin-inline-end:7px;">' + formatPrice(vOld) + '</s><span class="rp-price--promo">' + formatPrice(linePrice) + '</span>'
                : (vPct != null ? '<span class="rp-price--promo">' + formatPrice(linePrice) + '</span>' : formatPrice(linePrice));
              priceLine.innerHTML = sale;
            }
            // swap the gallery image when this variant has its own picture
            const vImg = VR.variantImage(v);
            if (vImg) showVariantImage(vImg, vPct);
            else showProductImage(productImages[0] || '', RP.percent(product));
            const qty = VR.stockOf(product, v) == null ? product.quantity : VR.stockOf(product, v);
            const fresh = getStockStatusHTML(qty);
            // re-query every time: the previous badge node is replaced (detached)
            const cur = document.querySelector('.product-info .stock-status');
            const holder = cur ? cur.parentNode : document.querySelector('.product-info');
            if (cur && holder) {
              const tmp = document.createElement('div');
              tmp.innerHTML = fresh;
              holder.replaceChild(tmp.firstElementChild, cur);
            }
            if (cartBtn) {
              cartBtn.setAttribute('data-price', linePrice);
              cartBtn.setAttribute('data-variant', label);
              cartBtn.dataset.stock = qty == null ? '' : qty;
              cartBtn.disabled = out;
              cartBtn.classList.toggle('disabled', out);
            }
            if (buyBtn) {
              buyBtn.setAttribute('data-price', linePrice);
              buyBtn.setAttribute('data-variant', label);
              buyBtn.dataset.stock = qty == null ? '' : qty;
              buyBtn.disabled = out;
              buyBtn.classList.toggle('disabled', out);
            }
          }

          /* Set the main gallery image + its % badge (variant-specific or product). */
          function showVariantImage(src, pct) {
            const main = document.getElementById('mainImage');
            if (main && src) main.src = src;
            paintBadge(pct);
          }
          function showProductImage(src, pct) {
            const main = document.getElementById('mainImage');
            if (main && src) main.src = src;
            paintBadge(pct);
          }
          function paintBadge(pct) {
            const badgeHost = document.querySelector('.main-image-container');
            if (!badgeHost) return;
            badgeHost.querySelectorAll('.rp-badge').forEach(b => b.remove());
            if (pct != null) {
              const shape = (window.RosaPromo && RP.shape) ? RP.shape() : 'pill';
              const bg = RP.bg ? RP.bg() : '';
              const b = document.createElement('span');
              b.className = 'rp-badge rp-badge--' + shape;
              if (bg) b.style.background = bg;
              b.textContent = '-' + pct + '%';
              badgeHost.appendChild(b);
            }
          }
          document.querySelectorAll('.variant-opt').forEach(btn => btn.addEventListener('click', () => {
            if (btn.disabled || btn.classList.contains('is-out')) return;
            paintVariant(btn.dataset.variant);
          }));
          paintVariant(activeVariant.label);
        }
        if (productImages.length > 1) setupSwipeAndNavigation(productImages);
      }

      function loadSuggestions() {
        if (!currentProduct || !allProducts.length) return;
        /* "You may also like" — same gender (category), same season universe:
           a summer product only suggests summer or all-seasons products, and
           all-season products suggest anything. Same brand ranked above others.
           6 picks, shuffled on every load so the order is never the same. */
        const SEASONS = ['summer', 'winter', 'spring', 'autumn'];
        const parseSeasons = (s) => (!s || s === 'all') ? SEASONS : String(s).split(',').map(x => x.trim()).filter(Boolean);
        const mine = parseSeasons(currentProduct.season);
        const sameSeason = (p) => parseSeasons(p.season).some(s => mine.includes(s));
        const pool = allProducts.filter(p =>
          p.id !== currentProduct.id &&
          p.category === currentProduct.category &&
          sameSeason(p)
        );
        // shuffle so refresh order changes every time
        for (let i = pool.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [pool[i], pool[j]] = [pool[j], pool[i]];
        }
        // same manufacturer first within the shuffled set (stable-ish preference)
        pool.sort((a, b) => (b.brand === currentProduct.brand ? 1 : 0) - (a.brand === currentProduct.brand ? 1 : 0));
        const suggestions = pool.slice(0, 6);
        if (suggestions.length === 0) { suggestionsContainer.style.display = 'none'; return; }
        suggestionsContainer.style.display = 'block';
        let html = '';
        suggestions.forEach(product => {
          let firstImage = '';
          try { const prodImages = (typeof product.images === 'string' ? JSON.parse(product.images) : (Array.isArray(product.images) ? product.images : [])); firstImage = prodImages[0] || ''; } catch(e) {}
          const imgHtml = firstImage ? `<img src="${firstImage}" alt="${escapeHtml(product.name)}" onerror="this.onerror=null;this.style.display='none';this.parentElement.innerHTML='<i class=\'fas fa-crown\'></i>';">` : `<i class="fas fa-crown"></i>`;
          html += `<div class="suggestion-card" onclick="window.location.href='product.html?id=${product.id}'"><div class="suggestion-img">${imgHtml}</div><div class="suggestion-name">${escapeHtml(product.name)}</div><div class="suggestion-brand">${escapeHtml(product.brand)}</div><div class="suggestion-price">${formatPrice(product.price)}</div></div>`;
        });
        suggestionsGrid.innerHTML = html;
      }

      // Main initialization with DOMContentLoaded and skeleton
      document.addEventListener('DOMContentLoaded', async () => {
        // Show skeleton immediately
        productDetailContainer.innerHTML = `
          <div class="product-detail skeleton">
            <div class="product-gallery">
              <div class="main-image-container skeleton-img"></div>
              <div class="thumbnail-grid skeleton-thumbs" style="display: flex; gap: 0.8rem;"><div class="skeleton-img" style="width:70px; height:70px; border-radius:12px;"></div><div class="skeleton-img" style="width:70px; height:70px; border-radius:12px;"></div></div>
            </div>
            <div class="product-info">
              <div class="skeleton-title"></div>
              <div class="skeleton-brand"></div>
              <div class="skeleton-price"></div>
              <div class="skeleton-description"></div>
              <div class="skeleton-button"></div>
            </div>
          </div>
        `;
        
        const urlParams = new URLSearchParams(window.location.search);
        const productId = urlParams.get('id');
        if (!productId) {
          productDetailContainer.innerHTML = `<div class="error-message">${translations[currentLanguage].productNotFound}</div>`;
          return;
        }
        
 let cachedPainted = false;
 try {
   const raw = localStorage.getItem('rosa_cache_all');
   if (raw) {
     const obj = JSON.parse(raw);
     if (obj && Array.isArray(obj.data) && obj.data.length && Date.now() - (obj.ts || 0) < 86400000) {
       allProducts = obj.data;
       currentProduct = allProducts.find(p => p.id == productId);
       if (currentProduct) { displayProduct(currentProduct); loadSuggestions(); renderCart(); updateUserDisplay(); cachedPainted = true; }
     }
   }
 } catch (e) {}

 try {
 // Load all products once
          const { data: allData, error: allError } = await supabase.from('products').select('*');
          if (allError) throw allError;
          allProducts = allData || [];
 rosaSaveCache('rosa_cache_all', normalizeList(allProducts));
          // Find current product
          currentProduct = allProducts.find(p => p.id == productId);
          if (!currentProduct) throw new Error('Not found');
          // Display product (replaces skeleton)
          displayProduct(currentProduct);
          // Load suggestions
          loadSuggestions();
          // Render cart (if any)
          renderCart();
          // Update user display for admin etc.
          updateUserDisplay();
        } catch (err) {
          console.error(err);
          if (!currentProduct) productDetailContainer.innerHTML = `<div class="error-message">${translations[currentLanguage].errorLoading}</div>`;
        }
      });

      // Cart event listeners
      if (cartItemsContainer) {
        cartItemsContainer.addEventListener('click', (e) => {
          const rm = e.target.closest('.cart-item-remove');
          if (rm) { removeFromCart(rm.dataset.id); return; }
          const qtyBtn = e.target.closest('.quantity-btn');
          if (qtyBtn) updateQuantity(qtyBtn.dataset.id, qtyBtn.dataset.action);
        });
      }
      if (cartToggle) cartToggle.addEventListener('click', openCart);
      if (closeCartBtn) closeCartBtn.addEventListener('click', closeCart);
      if (cartOverlay) cartOverlay.addEventListener('click', closeCart);
      if (menuToggle) menuToggle.addEventListener('click', toggleMenu);
      if (menuOverlay) menuOverlay.addEventListener('click', toggleMenu);

      // Checkout modal
      if (checkoutBtn) {
        checkoutBtn.addEventListener('click', async () => {
          if (cart.length === 0) { showToast('cartEmptyWarning'); return; }
          if (window.RosaPixel) window.RosaPixel.initiateCheckout(cart);
          const { data: { user } } = await supabase.auth.getUser();
          const loggedDiv = document.getElementById('loggedInEmailDisplay');
          if (user) {
            loggedDiv.style.display = 'block';
            document.getElementById('displayEmail').textContent = user.email;
          } else {
            loggedDiv.style.display = 'none';
          }
          document.getElementById('modalCartItems').innerHTML = cart.map(i => `<div style="display:flex;justify-content:space-between;padding:5px 0;"><span>${escapeHtml(i.name)}${i.variant ? ' <span class="cart-item-sub">(' + escapeHtml(i.variant) + ')</span>' : ''} x${i.quantity}</span><span>${(i.price * i.quantity).toFixed(3).replace('.', ',')} TND</span></div>`).join('');
          if (deliveryFee() > 0) {
          var dBox = document.getElementById('modalCartItems');
          if (dBox) dBox.innerHTML += '<div style="display:flex;justify-content:space-between;padding:5px 0"><span>' + translations[currentLanguage].delivery + '</span><span>' + deliveryFee().toFixed(3).replace('.', ',') + ' TND</span></div>';
        }
        document.getElementById('modalTotal').textContent = orderTotal().toFixed(3).replace('.', ',') + ' TND';
          document.getElementById('checkoutModal').style.display = 'flex';
        });
      }
      window.closeCheckoutModal = () => { document.getElementById('checkoutModal').style.display = 'none'; };

      /* === BUY NOW === */
      let buyNowItem = null;
      window.openBuyNow = function (id, name, price, image, variant) {
        if (window.RosaPixel) window.RosaPixel.initiateCheckout([{ productId: id, name: name, price: price, variant: variant, quantity: 1 }]);
        buyNowItem = { id, name, price, quantity: 1, image: image || '', variant: variant || '' };
        const noteEl = document.getElementById('buyNowNote');
        if (noteEl) { noteEl.textContent = translations[currentLanguage].buyNowNote; noteEl.style.display = 'block'; }
        const badgeEl = document.getElementById('buyNowBadge');
        if (badgeEl) { badgeEl.textContent = translations[currentLanguage].buyNow; badgeEl.style.display = 'inline'; }
        const cartTitle = document.getElementById('cartModeTitle');
        if (cartTitle) cartTitle.style.display = 'none';
        document.getElementById('modalCartItems').innerHTML = '<div style="display:flex;justify-content:space-between;padding:5px 0;"><span>' + escapeHtml(name) + (variant ? ' <span class="cart-item-sub">(' + escapeHtml(variant) + ')</span>' : '') + ' x1</span><span>' + price.toFixed(3).replace('.', ',') + ' TND</span></div>';
        if (deliveryFee() > 0) {
          var dBox = document.getElementById('modalCartItems');
          if (dBox) dBox.innerHTML += '<div style="display:flex;justify-content:space-between;padding:5px 0"><span>' + translations[currentLanguage].delivery + '</span><span>' + deliveryFee().toFixed(3).replace('.', ',') + ' TND</span></div>';
        }
        document.getElementById('modalTotal').textContent = (price + deliveryFee()).toFixed(3).replace('.', ',') + ' TND';
        document.getElementById('checkoutModal').style.display = 'flex';
      };
      window.closeCheckoutModal = () => {
        buyNowItem = null;
        const noteEl = document.getElementById('buyNowNote'); if (noteEl) noteEl.style.display = 'none';
        const badgeEl = document.getElementById('buyNowBadge'); if (badgeEl) badgeEl.style.display = 'none';
        const cartTitle = document.getElementById('cartModeTitle'); if (cartTitle) cartTitle.style.display = 'inline';
        document.getElementById('checkoutModal').style.display = 'none';
      };

      window.processOrder = async (event) => {
        event.preventDefault();
        const btn = document.getElementById('submitOrderBtn');
        btn.disabled = true;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
        try {
          const { data: { user } } = await supabase.auth.getUser();
          const email = user ? user.email : null;
          const orderData = {
            items: buyNowItem ? [{ name: buyNowItem.name, quantity: 1, price: buyNowItem.price, id: buyNowItem.id, variant: buyNowItem.variant || null }] : cart.map(item => ({ name: item.name, quantity: item.quantity, price: item.price, id: item.productId || item.id, variant: item.variant || null })),
            total: buyNowItem ? (buyNowItem.price + deliveryFee()) : orderTotal(),
            customer_name: document.getElementById('customerName').value,
            customer_phone: document.getElementById('customerPhone').value,
            customer_email: email,
            shipping_address: document.getElementById('shippingAddress').value,
            status: 'pending',
            user_id: user ? user.id : null
          };
          const { data: inserted, error: orderError } = await supabase.from('orders').insert([orderData]);
          if (orderError) throw orderError;
          if (window.RosaPixel) window.RosaPixel.purchase(orderData.items, orderData.total);
          const orderId = inserted?.[0]?.id || null;
          try {
            await supabase.functions.invoke('send-order-email', { body: { order: { ...orderData, id: orderId } } });
          } catch (emailErr) { console.error('Email not sent:', emailErr); }
          if (buyNowItem) {
            buyNowItem = null;
            closeCheckoutModal();
          } else {
            cart = [];
            localStorage.removeItem('RosaFragrances_cart');
            saveCart();
            closeCheckoutModal();
            closeCart();
          }
          showToast('orderConfirmed');
        } catch (error) { console.error(error); showToast('error'); }
        finally { btn.disabled = false; btn.innerHTML = translations[currentLanguage].confirm; }
      };
      document.getElementById('checkoutForm')?.addEventListener('submit', window.processOrder);

      // User auth state
      let updateUserTimeout, isUpdatingUser = false;
      async function updateUserDisplay() {
        if (isUpdatingUser) return;
        isUpdatingUser = true;
        try {
          const { data: { user } } = await supabase.auth.getUser();
          const authLink = document.getElementById('authLink'), profileLink = document.getElementById('profileLink'), adminLink = document.getElementById('adminLink');
          if (user) {
            if (authLink) authLink.style.display = 'none';
            if (profileLink) profileLink.style.display = 'block';
            if (user.email === 'azmmeli146@gmail.com') { if (adminLink) adminLink.style.display = 'block'; }
            else { if (adminLink) adminLink.style.display = 'none'; }
          } else {
            if (authLink) authLink.style.display = 'block';
            if (profileLink) profileLink.style.display = 'none';
            if (adminLink) adminLink.style.display = 'none';
          }
        } catch (error) { console.error(error); }
        finally { isUpdatingUser = false; }
      }
      supabase.auth.onAuthStateChange((event, session) => {
        if (['SIGNED_IN', 'SIGNED_OUT', 'INITIAL_SESSION'].includes(event)) {
          if (updateUserTimeout) clearTimeout(updateUserTimeout);
          updateUserTimeout = setTimeout(() => updateUserDisplay(), 100);
        }
      });

      // Language menu
      function translatePage(lang) {
        currentLanguage = lang;
        localStorage.setItem('language', lang);
        document.body.style.direction = lang === 'ar' ? 'rtl' : 'ltr';
        document.body.style.textAlign = lang === 'ar' ? 'right' : 'left';
        const names = { fr: 'FRANÇAIS', en: 'ENGLISH', ar: 'العربية' };
        const langSpan = document.getElementById('currentLangText');
        if (langSpan) langSpan.textContent = names[lang];
        if (window.RosaCollections) window.RosaCollections.setLang(lang);
        document.querySelectorAll('[data-translate]').forEach(el => {
          const key = el.getAttribute('data-translate');
          if (translations[lang] && translations[lang][key]) {
            if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') el.placeholder = translations[lang][key];
            else el.textContent = translations[lang][key];
          }
        });
        if (currentProduct) displayProduct(currentProduct);
        renderCart();
      }
      const langMenu = document.getElementById('langMenu');
      const langCurrentBtn = document.getElementById('langCurrentBtn');
      if (langCurrentBtn) langCurrentBtn.addEventListener('click', (e) => { e.stopPropagation(); langMenu.classList.toggle('active'); });
      document.querySelectorAll('.lang-option').forEach(opt => { opt.addEventListener('click', () => { translatePage(opt.dataset.lang); langMenu.classList.remove('active'); }); });
      document.addEventListener('click', (e) => { if (langMenu && !langMenu.contains(e.target)) langMenu.classList.remove('active'); });
      translatePage(currentLanguage);

      // Theme toggle (persist in localStorage as requested)
      function initTheme() {
        const saved = localStorage.getItem('theme') || 'light';
        if (saved === 'dark') {
          document.body.classList.add('dark');
          const sun = document.querySelector('#themeToggle .fa-sun');
          const moon = document.querySelector('#themeToggle .fa-moon');
          if (sun) sun.style.display = 'none';
          if (moon) moon.style.display = 'inline-block';
        }
      }
      function toggleTheme() {
        if (document.body.classList.contains('dark')) {
          document.body.classList.remove('dark');
          localStorage.setItem('theme', 'light');
          const sun = document.querySelector('#themeToggle .fa-sun');
          const moon = document.querySelector('#themeToggle .fa-moon');
          if (sun) sun.style.display = 'inline-block';
          if (moon) moon.style.display = 'none';
        } else {
          document.body.classList.add('dark');
          localStorage.setItem('theme', 'dark');
          const sun = document.querySelector('#themeToggle .fa-sun');
          const moon = document.querySelector('#themeToggle .fa-moon');
          if (sun) sun.style.display = 'none';
          if (moon) moon.style.display = 'inline-block';
        }
      }
      const themeToggleBtn = document.getElementById('themeToggle');
      if (themeToggleBtn) themeToggleBtn.addEventListener('click', toggleTheme);
      initTheme();

      // Scroll reveal observer
      const revealElements = document.querySelectorAll('.reveal-on-scroll');
      // threshold:0 — 0.1 can never fire on tall mobile grids (10% of 7700px > viewport)
      const observer = new IntersectionObserver((entries) => { entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('revealed'); observer.unobserve(entry.target); } }); }, { threshold: 0 });
      revealElements.forEach(el => observer.observe(el));
    })();
  