/* Sharee Niketan - storefront
   সব প্রোডাক্ট, অফার ও সেটিংস products.json থেকে লোড হয়। বদলাতে admin.html ব্যবহার করুন। */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  function load(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  let lang = load('sn_language', 'bn') === 'en' ? 'en' : 'bn';
  const I18N = {
    bn: {
      'nav.home':'হোম','nav.showcase':'শোকেস','nav.offer':'অফার','nav.collection':'কালেকশন','nav.how':'কিভাবে অর্ডার','nav.contact':'যোগাযোগ',
      wish:'পছন্দের তালিকা',cart:'কার্ট',menu:'মেনু','hero.eyebrow':'ঋতুর শেষ কালেকশন','hero.title':'ঋতুর শেষ সেল','hero.shop':'এখনই কিনুন','hero.offer':'অফার দেখুন',
      'stats.products':'পণ্য','stats.discount':'পর্যন্ত ছাড়','stats.delivery':'জেলায় ডেলিভারি',
      'features.delivery':'সারাদেশে ডেলিভারি','features.payment':'COD / বিকাশ / নগদ','features.secure':'নগদ বা মোবাইল ট্রান্সফার','features.handmade':'হাতে তৈরি','features.unique':'ইউনিক ডিজাইন','features.quality':'কোয়ালিটি গ্যারান্টি','features.promise':'ভালো মানের নিশ্চয়তা',
      'collection.heading':'THE COLLECTION','collection.all':'সব দেখুন','collection.sareeSub':'অরগানজা ও এমব্রয়ডারি শাড়ি','collection.bangleSub':'হাতে তৈরি সিল্ক থ্রেড চুড়ি','collection.saleTitle':'অফার','collection.saleSub':'সর্বোচ্চ {percent}% পর্যন্ত ছাড়','collection.items':'টি',
      'showcase.eyebrow':'Saree Showcase','showcase.heading':'শাড়ির শোকেস','showcase.hint':'ড্র্যাগ বা সোয়াইপ করে ঘুরিয়ে দেখুন, কার্ডে ক্লিক করে বিস্তারিত দেখুন',
      'sale.upto':'UP TO','sale.off':'OFF','sale.button':'অফারের পণ্য দেখুন','time.days':'দিন','time.hours':'ঘণ্টা','time.minutes':'মিনিট','time.seconds':'সেকেন্ড',
      'shop.heading':'আমাদের কালেকশন','tabs.all':'সব','tabs.new':'নতুন','tabs.sale':'অফার','tabs.trending':'ট্রেন্ডিং','tabs.wish':'পছন্দ',
      'categories.all':'সব ধরন','categories.saree':'শাড়ি','categories.bangle':'চুড়ি','search':'খুঁজুন...',
      'sort.default':'সাজানো: ডিফল্ট','sort.low':'দাম: কম থেকে বেশি','sort.high':'দাম: বেশি থেকে কম','sort.discount':'বেশি ছাড়',
      'detail.heading':'কাজের ডিটেইল','detail.one':'ডিটেইল ১','detail.two':'ডিটেইল ২','detail.three':'ডিটেইল ৩','detail.button':'এই শাড়িটি দেখুন','detail.view':'বিস্তারিত দেখুন',
      'how.heading':'অর্ডার করবেন যেভাবে','steps.one':'১','steps.two':'২','steps.three':'৩','steps.four':'৪','steps.choose':'পছন্দ করুন','steps.chooseText':'প্রোডাক্ট কার্টে যোগ করুন।',
      'steps.address':'লগইন করুন','steps.addressText':'কাস্টমার প্রোফাইল খুলে ঠিকানা সংরক্ষণ করুন।','steps.payment':'ঠিকানা ও পেমেন্ট','steps.paymentText':'COD অথবা bKash/Nagad বেছে নিন।',
      'steps.confirm':'অর্ডার ট্র্যাক করুন','steps.confirmText':'প্রোফাইলে অর্ডারের অবস্থা দেখুন।',
      'footer.facebook':'Facebook পেজ','footer.whatsapp':'WhatsApp','footer.admin':'অ্যাডমিন লগইন','footer.rights':'সর্বস্বত্ব সংরক্ষিত।',
      'footer.follow':'আমাদের অনুসরণ করুন','footer.updatesKicker':'নতুন আপডেট আগে পান','footer.style':'Wear Your Elegance, Own Your Style','footer.updatesCopy':'নতুন কালেকশন ও বিশেষ অফার সম্পর্কে আপডেট পেতে ইমেইল দিন।',
      'footer.email':'ইমেইল ঠিকানা','footer.emailPlaceholder':'আপনার ইমেইল লিখুন','footer.subscribe':'Subscribe','footer.updateNote':'WhatsApp খুলবে; আপডেটের অনুরোধ পাঠাতে সেখানে Send চাপুন।',
      'footer.slogan':'Elegance in Every Drape','footer.story':'Where Every Saree Tells A Story','footer.shop':'শপ','footer.allProducts':'সব পণ্য','footer.customerCare':'কাস্টমার কেয়ার','footer.about':'আমাদের সম্পর্কে','footer.ourStory':'আমাদের গল্প','footer.contact':'যোগাযোগ','footer.location':'উত্তরা, ঢাকা, বাংলাদেশ ১২৩০',
      'footer.updateRequest':'আসসালামু আলাইকুম, আমি Sharee Niketan-এর নতুন কালেকশন ও অফার সম্পর্কে আপডেট পেতে চাই। আমার ইমেইল: {email}','footer.whatsappUnavailable':'WhatsApp নম্বর সেট করা নেই।',
      'cart.title':'আপনার কার্ট','coupon.placeholder':'কুপন কোড','coupon.apply':'প্রয়োগ','summary.subtotal':'সাবটোটাল','summary.coupon':'কুপন ছাড়','cart.checkout':'চেকআউট করুন','checkout.summary':'অর্ডারের সারাংশ','checkout.manualNote':'অর্ডার জমা হলে আমরা TrxID যাচাই করে কনফার্ম করব।','checkout.codNote':'পণ্য পৌঁছালে ডেলিভারির সময় নগদে পরিশোধ করুন। অর্ডার নিশ্চিত করতে আমরা যোগাযোগ করব।','checkout.loginRequired':'চেকআউটের আগে customer profile খুলুন।',
      'account.login':'লগইন','account.profile':'প্রোফাইল','account.kicker':'কাস্টমার অ্যাকাউন্ট','account.title':'লগইন / প্রোফাইল তৈরি','account.intro':'অর্ডার করতে এবং অর্ডার ট্র্যাক করতে আপনার তথ্য দিন।','account.demo':'ডেমো: নিরাপদ লগইন/OTP এখনো যুক্ত নয়। তথ্য শুধু এই ব্রাউজারে থাকবে।','account.continue':'কাস্টমার হিসেবে চালিয়ে যান','account.orders':'আপনার অর্ডার','account.deviceOnly':'এই ডিভাইস','account.edit':'তথ্য পরিবর্তন','account.logout':'লগআউট','account.noOrders':'এখনো কোনো অর্ডার নেই।','account.addressMissing':'ঠিকানা যোগ করা হয়নি','account.orderStatusCod':'অর্ডার গৃহীত · দোকানের নিশ্চিতকরণের অপেক্ষায়','account.orderStatusManual':'পেমেন্ট যাচাইয়ের অপেক্ষায়','account.saved':'প্রোফাইল খোলা হয়েছে','account.loggedOut':'লগআউট হয়েছে','account.storageError':'এই ব্রাউজারে তথ্য সংরক্ষণ করা যায়নি।',
      'checkout.delivery':'ডেলিভারি তথ্য','checkout.payment':'পেমেন্ট মেথড','form.name':'আপনার নাম','form.phone':'মোবাইল নম্বর (01XXXXXXXXX)','form.address':'সম্পূর্ণ ঠিকানা','form.addressOptional':'সম্পূর্ণ ঠিকানা (ঐচ্ছিক)',
      'area.inside':'ঢাকার ভিতরে','area.outside':'ঢাকার বাইরে','form.sender':'যে নম্বর থেকে টাকা পাঠিয়েছেন','form.trx':'Transaction ID (TrxID)','form.submit':'অর্ডার সাবমিট করুন',
      'done.title':'অর্ডার গ্রহণ করা হয়েছে','done.id':'অর্ডার আইডি:','done.wait':'আপনার পেমেন্ট যাচাই চলছে। কনফার্ম হলে আপনাকে জানানো হবে।','done.waitCod':'অর্ডারটি জমা হয়েছে। দোকান থেকে নিশ্চিতকরণের পর ডেলিভারি আপডেট পাবেন।','done.whatsapp':'WhatsApp-এ যোগাযোগ করুন',
      'products.none':'এই বিভাগে কোনো পণ্য নেই।','products.searchNone':'কোনো প্রোডাক্ট পাওয়া যায়নি','product.out':'স্টক শেষ','product.lowStock':'মাত্র {count} টি বাকি!','product.inStock':'স্টকে আছে ({count} টি)',
      'product.add':'কার্টে যোগ করুন','product.saved':'পছন্দের তালিকায় আছে','product.save':'পছন্দ করুন','product.new':'নতুন','product.trending':'ট্রেন্ডিং','product.discount':'ছাড়',
      'cart.empty':'কার্ট খালি','cart.emptyToast':'কার্ট খালি!','cart.stockLimit':'স্টকে আর নেই','cart.added':'কার্টে যোগ হয়েছে','cart.removed':'পণ্য সরানো হয়েছে',
      'wish.added':'পছন্দের তালিকায় যোগ হয়েছে','wish.removed':'পছন্দের তালিকা থেকে সরানো হয়েছে','coupon.applied':'কুপন প্রয়োগ হয়েছে','coupon.invalid':'কুপন কোড সঠিক নয়','coupon.copied':'কুপন কোড কপি হয়েছে',
      'shipping.freeOffer':'আর {amount} কিনলে ফ্রি ডেলিভারি!','shipping.free':'আপনি ফ্রি ডেলিভারি পাচ্ছেন!',
      'pay.send':'Send Money করুন','pay.amount':'পরিশোধের পরিমাণ','pay.hint':'Send Money শেষে নিচে আপনার নম্বর ও TrxID লিখুন।','pay.copy':'কপি','pay.copied':'নম্বর কপি হয়েছে','pay.manual':'ম্যানুয়াল ট্রান্সফার','pay.personal':'পার্সোনাল অ্যাকাউন্ট','pay.cod':'ক্যাশ অন ডেলিভারি','pay.arrives':'পণ্য হাতে পেয়ে পরিশোধ করুন',
      'summary.delivery':'ডেলিভারি চার্জ','summary.total':'সর্বমোট','summary.free':'ফ্রি','checkout.empty':'কার্ট খালি!',
      'order.new':'নতুন অর্ডার','order.name':'নাম','order.phone':'ফোন','order.address':'ঠিকানা','order.coupon':'কুপন','order.delivery':'ডেলিভারি','order.total':'সর্বমোট','order.payment':'পেমেন্ট','order.sender':'সেন্ডার','order.trx':'TrxID',
      'order.question':'আসসালামু আলাইকুম, এই প্রোডাক্টটি সম্পর্কে জানতে চাই:','toast.dataError':'ডেটা লোড করা যায়নি','sale.coupon':'কুপন: {code} — {percent}% ছাড়',
      'offer.ticker':'অফার','carousel.previous':'আগের স্লাইড','carousel.next':'পরের স্লাইড','carousel.slide':'স্লাইড {number}','language.toggle':'English',
      'cart.remove':'সরান','order.area':'এলাকা','order.areaInside':'ঢাকার ভিতরে','order.areaOutside':'ঢাকার বাইরে','detail.askWhatsApp':'WhatsApp-এ জিজ্ঞেস করুন',
      'detail.made':'ভালোবাসা দিয়ে তৈরি','scroll.top':'উপরে যান','close':'বন্ধ করুন','loader.tagline':'আপনার সৌন্দর্যের ঠিকানা'
    },
    en: {
      'nav.home':'Home','nav.showcase':'Showcase','nav.offer':'Offers','nav.collection':'Collection','nav.how':'How to order','nav.contact':'Contact',
      wish:'Wishlist',cart:'Cart',menu:'Menu','hero.eyebrow':'END OF SEASON COLLECTION','hero.title':'END OF SEASON SALE','hero.shop':'Shop now','hero.offer':'View offers',
      'stats.products':'Products','stats.discount':'Maximum discount','stats.delivery':'Districts served',
      'features.delivery':'Nationwide delivery','features.payment':'COD / bKash / Nagad','features.secure':'Cash or mobile transfer','features.handmade':'Handcrafted','features.unique':'Unique designs','features.quality':'Quality assured','features.promise':'Made with care',
      'collection.heading':'THE COLLECTION','collection.all':'View all','collection.sareeSub':'Organza and embroidered sarees','collection.bangleSub':'Handmade silk-thread bangles','collection.saleTitle':'SALE','collection.saleSub':'Up to {percent}% off','collection.items':'items',
      'showcase.eyebrow':'Saree Showcase','showcase.heading':'Saree Showcase','showcase.hint':'Swipe or drag to explore. Select a card for details.',
      'sale.upto':'UP TO','sale.off':'OFF','sale.button':'Shop sale items','time.days':'Days','time.hours':'Hours','time.minutes':'Minutes','time.seconds':'Seconds',
      'shop.heading':'Shop the collection','tabs.all':'All','tabs.new':'New','tabs.sale':'Sale','tabs.trending':'Trending','tabs.wish':'Wishlist',
      'categories.all':'All categories','categories.saree':'Sarees','categories.bangle':'Bangles','search':'Search products...',
      'sort.default':'Sort: Default','sort.low':'Price: Low to high','sort.high':'Price: High to low','sort.discount':'Biggest discount',
      'detail.heading':'Craft details','detail.one':'Detail 1','detail.two':'Detail 2','detail.three':'Detail 3','detail.button':'View this saree','detail.view':'View details',
      'how.heading':'How to order','steps.one':'1','steps.two':'2','steps.three':'3','steps.four':'4','steps.choose':'Choose your item','steps.chooseText':'Add your favourite product to the cart.',
      'steps.address':'Sign in','steps.addressText':'Create a customer profile and save your delivery address.','steps.payment':'Address and payment','steps.paymentText':'Choose COD or manual bKash/Nagad transfer.',
      'steps.confirm':'Track your order','steps.confirmText':'View the current order status in your profile.',
      'footer.facebook':'Facebook page','footer.whatsapp':'WhatsApp','footer.admin':'Admin Login','footer.rights':'All rights reserved.',
      'footer.follow':'Follow us','footer.updatesKicker':'Be the first to know','footer.style':'Wear Your Elegance, Own Your Style','footer.updatesCopy':'Enter your email to request updates about new collections and exclusive offers.',
      'footer.email':'Email address','footer.emailPlaceholder':'Enter your email','footer.subscribe':'Subscribe','footer.updateNote':'WhatsApp will open. Send the message there to request updates.',
      'footer.slogan':'Elegance in Every Drape','footer.story':'Where Every Saree Tells A Story','footer.shop':'Shop','footer.allProducts':'All products','footer.customerCare':'Customer care','footer.about':'About us','footer.ourStory':'Our story','footer.contact':'Contact us','footer.location':'Uttara, Dhaka, Bangladesh 1230',
      'footer.updateRequest':'Hello, I would like to receive Sharee Niketan updates about new collections and offers. My email: {email}','footer.whatsappUnavailable':'A WhatsApp number is not configured.',
      'cart.title':'Your cart','coupon.placeholder':'Coupon code','coupon.apply':'Apply','summary.subtotal':'Subtotal','summary.coupon':'Coupon discount','cart.checkout':'Checkout','checkout.summary':'Order summary','checkout.manualNote':'We will verify the transaction ID and confirm your order. Payment is not confirmed automatically.','checkout.codNote':'Pay cash to the delivery person when your order arrives. We will contact you to confirm the order.','checkout.loginRequired':'Open your customer profile before checkout.',
      'account.login':'Login','account.profile':'Profile','account.kicker':'CUSTOMER ACCOUNT','account.title':'Sign in / create a profile','account.intro':'Enter your details to place and track orders.','account.demo':'Demo only: secure login/OTP is not connected. Details are saved in this browser only.','account.continue':'Continue as customer','account.orders':'Your orders','account.deviceOnly':'This device','account.edit':'Edit details','account.logout':'Log out','account.noOrders':'No orders yet.','account.addressMissing':'No address saved','account.orderStatusCod':'Order received · awaiting store confirmation','account.orderStatusManual':'Awaiting payment verification','account.saved':'Customer profile opened','account.loggedOut':'Logged out','account.storageError':'Could not save data in this browser.',
      'checkout.delivery':'Delivery details','checkout.payment':'Payment method','form.name':'Your name','form.phone':'Mobile number (01XXXXXXXXX)','form.address':'Full delivery address','form.addressOptional':'Full delivery address (optional)',
      'area.inside':'Inside Dhaka','area.outside':'Outside Dhaka','form.sender':'Number used to send payment','form.trx':'Transaction ID (TrxID)','form.submit':'Place order',
      'done.title':'Order received','done.id':'Order ID:','done.wait':'Your payment is being verified. We will contact you once confirmed.','done.waitCod':'Your order has been placed. We will confirm it and share delivery updates.','done.whatsapp':'Contact us on WhatsApp',
      'products.none':'No products in this category yet.','products.searchNone':'No products found','product.out':'Out of stock','product.lowStock':'Only {count} left!','product.inStock':'In stock ({count})',
      'product.add':'Add to cart','product.saved':'Saved to wishlist','product.save':'Add to wishlist','product.new':'New','product.trending':'Trending','product.discount':'off',
      'cart.empty':'Your cart is empty','cart.emptyToast':'Your cart is empty','cart.stockLimit':'No more stock available','cart.added':'Added to cart','cart.removed':'Item removed',
      'wish.added':'Added to your wishlist','wish.removed':'Removed from your wishlist','coupon.applied':'Coupon applied','coupon.invalid':'Invalid coupon code','coupon.copied':'Coupon copied',
      'shipping.freeOffer':'Add {amount} more for free delivery!','shipping.free':'You qualify for free delivery!',
      'pay.send':'Send Money to','pay.amount':'Amount to pay','pay.hint':'After sending, enter your number and transaction ID below.','pay.copy':'Copy','pay.copied':'Number copied','pay.manual':'Manual transfer','pay.personal':'Personal account','pay.cod':'Cash on delivery','pay.arrives':'Pay when it arrives',
      'summary.delivery':'Delivery charge','summary.total':'Total','summary.free':'Free','checkout.empty':'Your cart is empty.',
      'order.new':'New order','order.name':'Name','order.phone':'Phone','order.address':'Address','order.coupon':'Coupon','order.delivery':'Delivery','order.total':'Total','order.payment':'Payment','order.sender':'Sender','order.trx':'TrxID',
      'order.question':'Hello, I would like to know more about this product:','toast.dataError':'Could not load product data','sale.coupon':'Coupon: {code} — {percent}% off',
      'offer.ticker':'Offer','carousel.previous':'Previous slide','carousel.next':'Next slide','carousel.slide':'Slide {number}','language.toggle':'বাংলা',
      'cart.remove':'Remove','order.area':'Area','order.areaInside':'Inside Dhaka','order.areaOutside':'Outside Dhaka','detail.askWhatsApp':'Ask on WhatsApp',
      'detail.made':'Made with love','scroll.top':'Back to top','close':'Close','loader.tagline':'Your destination for timeless style'
    }
  };
  const t = (key, values = {}) => {
    let value = I18N[lang][key] || key;
    for (const [name, replacement] of Object.entries(values)) value = value.replace(`{${name}}`, replacement);
    return value;
  };
  const bn = n => '৳' + Number(n).toLocaleString(lang === 'en' ? 'en-BD' : 'bn-BD');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const productName = product => lang === 'en' && product.nameEn ? product.nameEn : product.name;
  const productDescription = product => lang === 'en' && product.descEn ? product.descEn : product.desc || '';
  const FALLBACK = "data:image/svg+xml;utf8," + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="500"><rect width="400" height="500" fill="#f3e2cf"/><text x="200" y="260" text-anchor="middle" font-size="26" fill="#6d0f2b" font-family="serif">Sharee Niketan</text></svg>');
  const imgErr = `onerror="this.onerror=null;this.src='${FALLBACK}'"`;
  const hover = matchMedia('(hover:hover)').matches;
  const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;

  let DATA = { settings: {}, offer: {}, products: [] };
  let cart = load('sn_cart', []);
  let wish = load('sn_wish', []);
  let coupon = load('sn_coupon', null);
  let customer = load('sn_demo_customer', null);
  let orders = load('sn_demo_orders', []);
  let S = { tab: 'all', cat: 'all', q: '', sort: 'def' };
  let promoCarouselRefresh = () => {};
  let arcRefresh = () => {};
  let checkoutAfterSignIn = false;

  const toast = msg => { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2200); };
  const saveDemoData = (key, value) => {
    try { localStorage.setItem(key, JSON.stringify(value)); }
    catch (error) { console.error('Could not save customer demo data', error); toast(t('account.storageError')); }
  };

  const pct = p => p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
  const has = (p, t) => (p.tags || []).includes(t);
  const pics = p => (p.images && p.images.length ? p.images : [p.image]).filter(Boolean);
  const byId = id => DATA.products.find(x => x.id === id);

  /* ---------- Load ---------- */
  async function init() {
    try {
      const r = await fetch('products.json?v=' + Date.now(), { cache: 'no-store' });
      DATA = await r.json();
      DATA.products = (DATA.products || []).filter(p => p && p.id);
    } catch (e) { console.error(e); toast(t('toast.dataError')); }
    customer = customer && typeof customer.name === 'string' && typeof customer.phone === 'string'
      ? { name: customer.name.slice(0, 80), phone: customer.phone, address: typeof customer.address === 'string' ? customer.address : '' }
      : null;
    orders = Array.isArray(orders) ? orders.filter(order => order && typeof order.orderId === 'string' && typeof order.phone === 'string').slice(0, 50) : [];
    // কার্টে থাকা মুছে ফেলা প্রোডাক্ট সাফ
    cart = cart.filter(c => byId(c.id)); save('sn_cart', cart);
    wish = wish.filter(id => byId(id)); save('sn_wish', wish);
    applyLanguageText();
    applySettings(); renderGrid(); renderCart(); renderWishCount();
    buildCollection(); buildArc(); buildSale(); setupPromoCarousel(); buildDetail(); buildPetals();
    observeReveal();
    setTimeout(() => $('#loader').classList.add('hide'), 1300);
  }

  function applyLanguageText() {
    document.documentElement.lang = lang;
    document.body.classList.toggle('lang-en', lang === 'en');
    $$('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    $$('[data-i18n-placeholder]').forEach(el => { el.placeholder = t(el.dataset.i18nPlaceholder); });
    $$('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
    $('#languageToggle').textContent = t('language.toggle');
    $('#languageToggle').setAttribute('aria-label', lang === 'bn' ? 'Switch to English' : 'Switch to Bengali');
    renderAccountButton();
    document.title = lang === 'en'
      ? 'Sharee Niketan | Sarees and Silk-Thread Bangles'
      : 'Sharee Niketan | শাড়ি ও সিল্ক থ্রেড চুড়ি';
    $('meta[name="description"]').content = lang === 'en'
      ? 'Discover sarees and handmade silk-thread bangles at Sharee Niketan. Order online with delivery across Bangladesh.'
      : 'Sharee Niketan - অরগানজা শাড়ি ও হাতে তৈরি সিল্ক থ্রেড চুড়ির কালেকশন। অনলাইনে অর্ডার করুন, সারাদেশে ডেলিভারি।';
    $('meta[property="og:description"]').content = lang === 'en'
      ? 'Discover sarees and handmade silk-thread bangles at Sharee Niketan.'
      : 'শাড়ি ও হাতে তৈরি সিল্ক থ্রেড চুড়ির কালেকশন';
  }

  function setLanguage(next) {
    lang = next === 'en' ? 'en' : 'bn';
    save('sn_language', lang);
    applyLanguageText();
    applySettings();
    renderGrid(); renderCart(); buildCollection(); buildSale(); buildDetail(); arcRefresh();
    promoCarouselRefresh();
    if ($('#modal').classList.contains('show') && !$('#stepForm').hidden) renderPay();
    if ($('#accountModal').classList.contains('show')) renderAccount();
    if ($('#qv').classList.contains('show') && $('#qv').dataset.productId) openQV($('#qv').dataset.productId);
  }

  function applySettings() {
    const s = DATA.settings || {};
    const name = s.shopName || 'Sharee Niketan';
    $('#brandName').textContent = name;
    $('#footBrandName').textContent = name;
    document.title = lang === 'en' ? `${name} | Sarees and Silk-Thread Bangles` : `${name} | শাড়ি ও সিল্ক থ্রেড চুড়ি`;
    $('#tagline').textContent = lang === 'en' ? (s.taglineEn || s.tagline || '') : (s.tagline || '');
    $('#footTag').textContent = lang === 'en' ? (s.taglineEn || s.tagline || '') : (s.tagline || '');
    $('#fbLink').href = s.facebook || '#';
    const wa = 'https://wa.me/' + (s.whatsapp || '');
    $('#waLink').href = $('#waFloat').href = wa;
    $('#year').textContent = new Date().getFullYear();
    $('#featDel').textContent = s.freeDeliveryAbove > 0
      ? (lang === 'en' ? `Free over ${bn(s.freeDeliveryAbove)}` : `${bn(s.freeDeliveryAbove)}+ অর্ডারে ফ্রি`)
      : (lang === 'en' ? '2–3 days in Dhaka' : 'ঢাকায় ২-৩ দিন');

    const maxOff = Math.max(0, ...DATA.products.map(pct));
    $('#statCount').textContent = DATA.products.length;
    $('#statOff').textContent = maxOff + '%';

    // ticker
    const ticker = lang === 'en' ? DATA.offer?.tickerEn : DATA.offer?.ticker;
    const announcement = lang === 'en' ? (s.announcementEn || s.announcement) : s.announcement;
    const lines = (ticker?.length ? ticker : [announcement]).filter(Boolean);
    if (lines.length) {
      const html = lines.map(l => `<span>${esc(l)}</span>`).join('');
      $('#tickerTrack').innerHTML = html + html + html + html;
      $('#ticker').hidden = false;
    } else $('#ticker').hidden = true;

    const campaignPhotos = [
      ['#heroImg1', 'images/campaign-black-saree.jpg', 'কালো শাড়িতে মডেল', 'Model wearing a black saree'],
      ['#heroImg2', 'images/campaign-green-saree.jpg', 'সবুজ এমব্রয়ডারি শাড়িতে মডেল', 'Model wearing a green embroidered saree'],
      ['#heroImg3', 'images/campaign-red-saree.jpg', 'লাল শাড়িতে মডেল', 'Model wearing a red saree']
    ];
    campaignPhotos.forEach(([selector, src, altBn, altEn]) => {
      const image = $(selector);
      image.src = src;
      image.alt = lang === 'en' ? altEn : altBn;
    });
  }


  /* ---------- Collection cards ---------- */
  function buildCollection() {
    const cats = [
      { key: 'saree', title: t('categories.saree'), sub: t('collection.sareeSub') },
      { key: 'bangle', title: t('categories.bangle'), sub: t('collection.bangleSub') }
    ].map(c => ({ ...c, list: DATA.products.filter(p => p.category === c.key) })).filter(c => c.list.length);
    const onSale = DATA.products.filter(p => pct(p) > 0);
    if (onSale.length) cats.push({
      key: 'sale', title: t('collection.saleTitle'),
      sub: t('collection.saleSub', { percent: Math.max(...onSale.map(pct)) }), list: onSale, tag: true
    });
    $('#colGrid').innerHTML = cats.map(c => `<div class="col-card reveal" data-col="${c.key}">
      <img src="${esc(pics(c.list[0])[0])}" alt="${esc(c.title)}" loading="lazy" ${imgErr}>
      ${c.tag ? `<span class="tagc">${t('tabs.sale')}</span>` : ''}
      <div class="txt"><h4>${esc(c.title)}</h4><p>${esc(c.sub)} · ${c.list.length} ${t('collection.items')}</p></div><span class="go" aria-hidden="true">→</span></div>`).join('');
    $('#collection').hidden = !cats.length;
    $('#colGrid').onclick = e => {
      const c = e.target.closest('[data-col]'); if (!c) return;
      const k = c.dataset.col;
      if (k === 'sale') { S.cat = 'all'; setCatChip('all'); setTab('sale'); }
      else { setCatChip(k); S.cat = k; setTab('all'); }
      $('#shop').scrollIntoView({ behavior: 'smooth' });
    };
  }
  function setCatChip(k) { $$('.chip').forEach(c => c.classList.toggle('active', c.dataset.cat === k)); }

  /* ---------- Swipeable hero and offer slides ---------- */
  function setupPromoCarousel() {
    const track = $('#topTrack');
    const controls = $('#carouselControls');
    const dots = $('#carouselDots');
    const slides = () => $$('.top-slide', track).filter(slide => !slide.hidden);
    const index = () => {
      const active = slides();
      return active.reduce((best, slide, i) =>
        Math.abs(slide.offsetLeft - track.scrollLeft) < Math.abs(active[best].offsetLeft - track.scrollLeft) ? i : best, 0);
    };
    const updateDots = () => {
      const active = slides();
      if (active.length < 2) { controls.hidden = true; dots.replaceChildren(); return; }
      controls.hidden = false;
      dots.innerHTML = active.map((_, i) => `<button type="button" aria-label="${t('carousel.slide', { number: i + 1 })}" aria-current="${i === index() ? 'true' : 'false'}"></button>`).join('');
      $$('#carouselDots button').forEach((button, i) => {
        button.classList.toggle('active', i === index());
        button.onclick = () => track.scrollTo({ left: active[i].offsetLeft, behavior: 'smooth' });
      });
    };
    const go = delta => {
      const active = slides();
      if (active.length < 2) return;
      const next = Math.max(0, Math.min(active.length - 1, index() + delta));
      track.scrollTo({ left: active[next].offsetLeft, behavior: 'smooth' });
    };
    $('#carouselPrev').onclick = () => go(-1);
    $('#carouselNext').onclick = () => go(1);
    track.addEventListener('scroll', () => {
      const active = slides();
      const current = index();
      $$('#carouselDots button').forEach((button, i) => {
        button.classList.toggle('active', i === current);
        button.setAttribute('aria-current', i === current ? 'true' : 'false');
      });
    }, { passive: true });
    promoCarouselRefresh = updateDots;
    updateDots();
  }

  /* ---------- Sale poster + countdown ---------- */
  let cdTimer;
  function buildSale() {
    const o = DATA.offer || {};
    const enabled = o.enabled !== false && (o.enabled === true || DATA.products.some(p => pct(p) > 0));
    const sec = $('#offer');
    const end = o.endDate ? new Date(o.endDate).getTime() : 0;
    const expired = end && end < Date.now();
    if (!enabled || expired) { sec.hidden = true; $('#menuOffer').hidden = true; $('#heroOfferLink').hidden = true; return; }
    sec.hidden = false;
    $('#menuOffer').hidden = false; $('#heroOfferLink').hidden = false;
    const best = [...DATA.products].sort((a, b) => pct(b) - pct(a))[0];
    const maxOff = Math.max(o.headlinePercent || 0, ...DATA.products.map(pct));
    $('#saleNum').textContent = maxOff || o.couponPercent || 10;
    $('#saleTitle').textContent = lang === 'en' ? (o.titleEn || o.title || 'Mega Sale') : (o.title || 'মেগা সেল');
    $('#saleSub').textContent = lang === 'en' ? (o.subtitleEn || o.subtitle || '') : (o.subtitle || '');
    $('#couponChip').hidden = true;
    $('#cd').hidden = true;
    if (best) { $('#saleImg').src = pics(best)[0]; $('#saleImg').setAttribute('onerror', `this.onerror=null;this.src='${FALLBACK}'`); }
    if (o.couponCode) {
      const c = $('#couponChip'); c.hidden = false;
      c.textContent = t('sale.coupon', { code: o.couponCode, percent: o.couponPercent });
      c.onclick = () => { navigator.clipboard?.writeText(o.couponCode); toast(t('coupon.copied')); };
    }
    $('#saleBtn').onclick = e => { e.preventDefault(); setTab('sale'); $('#shop').scrollIntoView({ behavior: 'smooth' }); };
    if (end) {
      $('#cd').hidden = false;
      const tick = () => {
        let d = Math.max(0, end - Date.now());
        if (d === 0) { clearInterval(cdTimer); sec.hidden = true; return; }
        const p = n => String(n).padStart(2, '0');
        $('#cdD').textContent = p(Math.floor(d / 864e5));
        $('#cdH').textContent = p(Math.floor(d % 864e5 / 36e5));
        $('#cdM').textContent = p(Math.floor(d % 36e5 / 6e4));
        $('#cdS').textContent = p(Math.floor(d % 6e4 / 1e3));
      };
      tick(); clearInterval(cdTimer); cdTimer = setInterval(tick, 1000);
    }
  }

  /* ---------- Products grid ---------- */
  function filtered(category) {
    let l = DATA.products.filter(p => {
      if (p.category !== category) return false;
      if (S.tab === 'new' && !has(p, 'new')) return false;
      if (S.tab === 'sale' && !pct(p)) return false;
      if (S.tab === 'trending' && !has(p, 'trending')) return false;
      if (S.tab === 'wish' && !wish.includes(p.id)) return false;
      if (S.q && !`${p.name || ''} ${p.desc || ''} ${productName(p)} ${productDescription(p)}`.toLowerCase().includes(S.q)) return false;
      return true;
    });
    if (S.sort === 'low') l.sort((a, b) => a.price - b.price);
    if (S.sort === 'high') l.sort((a, b) => b.price - a.price);
    if (S.sort === 'off') l.sort((a, b) => pct(b) - pct(a));
    return l;
  }

  function cardHTML(p) {
    const off = pct(p), out = p.stock <= 0;
    return `<article class="card reveal" data-id="${esc(p.id)}">
      <div class="thumb" data-qv="${esc(p.id)}">
        <img src="${esc(pics(p)[0])}" alt="${esc(productName(p))}" loading="lazy" ${imgErr}>
        <div class="badges">${out ? `<span class="badge out">${t('product.out')}</span>` : ''}${off ? `<span class="badge off">${off}% ${t('product.discount')}</span>` : ''}${has(p, 'new') ? `<span class="badge new">${t('product.new')}</span>` : ''}${has(p, 'trending') ? `<span class="badge">${t('product.trending')}</span>` : ''}</div>
        <button class="wish ${wish.includes(p.id) ? 'on' : ''}" data-wish="${esc(p.id)}" aria-label="${t('wish')}">${wish.includes(p.id) ? t('product.saved') : t('product.save')}</button>
        <button class="qv-btn" data-qv="${esc(p.id)}">${t('detail.view')}</button>
      </div>
      <div class="info">
        <h5>${esc(productName(p))}</h5><p>${esc(productDescription(p))}</p>
        ${!out && p.stock <= 3 ? `<span class="stock-low">${t('product.lowStock', { count: p.stock })}</span>` : ''}
        <div class="price"><b>${bn(p.price)}</b>${off ? `<s>${bn(p.oldPrice)}</s>` : ''}</div>
        <button class="add" data-add="${esc(p.id)}" ${out ? 'disabled' : ''}>${out ? t('product.out') : t('product.add')}</button>
      </div></article>`;
  }

  function renderGrid() {
    for (const [category, section, grid] of [
      ['saree', '#sareeSection', '#sareeGrid'],
      ['bangle', '#bangleSection', '#bangleGrid'],
    ]) {
      const products = filtered(category);
      $(section).hidden = (S.cat !== 'all' && S.cat !== category) || !DATA.products.some(p => p.category === category);
      $(grid).innerHTML = products.map(cardHTML).join('') || `<p class="empty">${t('products.searchNone')}</p>`;
    }
    observeReveal();
  }

  function setTab(t) {
    S.tab = t;
    $$('.tab').forEach(b => b.classList.toggle('active', b.dataset.tab === t));
    renderGrid();
  }

  $('#tabs').addEventListener('click', e => { const b = e.target.closest('.tab'); if (b) setTab(b.dataset.tab); });
  $('#filters').addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return;
    $$('.chip').forEach(c => c.classList.remove('active')); b.classList.add('active');
    S.cat = b.dataset.cat; renderGrid();
  });
  $('#search').addEventListener('input', e => { S.q = e.target.value.trim().toLowerCase(); renderGrid(); });
  $('#sort').addEventListener('change', e => { S.sort = e.target.value; renderGrid(); });

  ['#sareeGrid', '#bangleGrid'].forEach(selector => {
    $(selector).addEventListener('click', e => {
      const w = e.target.closest('[data-wish]');
      if (w) { toggleWish(w.dataset.wish); return; }
      const a = e.target.closest('[data-add]');
      if (a) { addToCart(a.dataset.add); return; }
      const q = e.target.closest('[data-qv]');
      if (q) openQV(q.dataset.qv);
    });
    if (hover && !reduced) {
      $(selector).addEventListener('pointermove', e => {
        const c = e.target.closest('.card'); if (!c) return;
        const r = c.getBoundingClientRect();
        c.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 6 + 'deg');
        c.style.setProperty('--rx', (.5 - (e.clientY - r.top) / r.height) * 6 + 'deg');
      });
      $(selector).addEventListener('pointerout', e => { const c = e.target.closest('.card'); if (c) { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); } });
    }
  });

  /* ---------- Wishlist ---------- */
  function toggleWish(id) {
    wish = wish.includes(id) ? wish.filter(x => x !== id) : [...wish, id];
    save('sn_wish', wish); renderWishCount();
    $$(`[data-wish="${CSS.escape(id)}"]`).forEach(b => {
      const on = wish.includes(id);
      b.classList.toggle('on', on);
      b.textContent = on ? t('product.saved') : t('product.save');
      b.setAttribute('aria-label', on ? t('product.saved') : t('product.save'));
    });
    if (S.tab === 'wish') renderGrid();
    toast(wish.includes(id) ? t('wish.added') : t('wish.removed'));
  }
  const renderWishCount = () => $('#wishCount').textContent = wish.length;
  $('#openWish').onclick = () => { setTab('wish'); $('#shop').scrollIntoView({ behavior: 'smooth' }); };

  /* ---------- Cart ---------- */
  const cartLines = () => cart.map(c => ({ ...c, p: byId(c.id) })).filter(l => l.p);
  const subtotal = () => cartLines().reduce((s, l) => s + l.p.price * l.qty, 0);
  const couponOff = () => {
    const o = DATA.offer || {};
    if (!coupon || !o.couponCode || coupon !== o.couponCode.toUpperCase()) return 0;
    return Math.round(subtotal() * (o.couponPercent || 0) / 100);
  };

  function addToCart(id, qty = 1) {
    const p = byId(id); if (!p || p.stock <= 0) return;
    const it = cart.find(c => c.id === id);
    const have = it ? it.qty : 0;
    if (have + qty > p.stock) return toast(t('cart.stockLimit'));
    if (it) it.qty += qty; else cart.push({ id, qty });
    save('sn_cart', cart); renderCart(); toast(t('cart.added'));
    const b = $('#openCart'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
  }

  function renderCart() {
    const lines = cartLines();
    const itemCount = lines.reduce((s, l) => s + l.qty, 0);
    $('#cartCount').textContent = itemCount;
    $('#mobileCartCount').textContent = itemCount;
    const sub = subtotal(), off = couponOff();
    $('#subtotal').textContent = bn(sub);
    $('#discRow').hidden = !off; $('#discount').textContent = '−' + bn(off);
    $('#cartItems').innerHTML = lines.length ? lines.map(l => `
      <div class="ci">
        <img src="${esc(pics(l.p)[0])}" ${imgErr} alt="">
        <div><h6>${esc(productName(l.p))}</h6><b>${bn(l.p.price)}</b>
          <div class="qty"><button data-a="dec" data-id="${esc(l.id)}">−</button><span>${l.qty}</span><button data-a="inc" data-id="${esc(l.id)}">+</button></div>
        </div>
        <button class="rm" data-a="rm" data-id="${esc(l.id)}">${t('cart.remove')}</button>
      </div>`).join('') : `<p class="empty">${t('cart.empty')}</p>`;
    const fa = +DATA.settings.freeDeliveryAbove || 0;
    const fs = $('#freeShip');
    if (fa && lines.length) {
      const left = fa - (sub - off);
      fs.innerHTML = left > 0
        ? `${t('shipping.freeOffer', { amount: `<b>${bn(left)}</b>` })}<div class="bar"><i style="width:${Math.min(100, (sub - off) / fa * 100)}%"></i></div>`
        : t('shipping.free');
    } else fs.innerHTML = '';
  }

  $('#cartItems').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const it = cart.find(c => c.id === b.dataset.id); if (!it) return;
    const p = byId(it.id);
    if (b.dataset.a === 'inc') { if (it.qty < p.stock) it.qty++; else toast(t('cart.stockLimit')); }
    if (b.dataset.a === 'dec') it.qty = Math.max(1, it.qty - 1);
    if (b.dataset.a === 'rm') cart = cart.filter(c => c.id !== it.id);
    save('sn_cart', cart); renderCart();
  });

  $('#couponBtn').onclick = () => {
    const v = $('#couponIn').value.trim().toUpperCase();
    const code = (DATA.offer?.couponCode || '').toUpperCase();
    if (v && code && v === code) { coupon = v; save('sn_coupon', coupon); renderCart(); toast(t('coupon.applied')); }
    else toast(t('coupon.invalid'));
  };

  const openDrawer = v => { $('#drawer').classList.toggle('open', v); $('#backdrop').classList.toggle('show', v); };
  $('#openCart').onclick = () => openDrawer(true);
  $('#mobileCart').onclick = () => openDrawer(true);
  $('#closeCart').onclick = $('#backdrop').onclick = () => openDrawer(false);
  $('#burger').onclick = () => $('#menu').classList.toggle('open');

  /* ---------- Customer account prototype ---------- */
  function renderAccountButton() {
    const label = $('#accountBtnLabel');
    if (!label) return;
    label.textContent = customer && customer.name ? customer.name.split(/\s+/)[0] : t('account.login');
    $('#openAccount').setAttribute('aria-label', customer ? t('account.profile') : t('account.login'));
  }

  function renderAccount() {
    const signedIn = Boolean(customer && customer.phone);
    $('#accountGuest').hidden = signedIn;
    $('#accountProfile').hidden = !signedIn;
    renderAccountButton();
    if (!signedIn) return;

    $('#profileName').textContent = customer.name;
    $('#profilePhone').textContent = customer.phone;
    $('#profileAddress').textContent = customer.address || t('account.addressMissing');
    const recent = orders.filter(order => order.phone === customer.phone).slice(0, 20);
    $('#accountOrders').innerHTML = recent.length ? recent.map(order => {
      const items = (order.lines || []).map(line => `${esc(line.name)} × ${line.qty}`).join(', ');
      const status = order.method === 'cod' ? t('account.orderStatusCod') : t('account.orderStatusManual');
      return `<article class="account-order">
        <div class="account-order-head"><b>${esc(order.orderId)}</b><small>${esc(order.time)}</small></div>
        <p>${items}</p>
        <div class="account-order-foot"><span>${status}</span><b>${bn(order.total)}</b></div>
      </article>`;
    }).join('') : `<p class="account-empty">${t('account.noOrders')}</p>`;
  }

  function openAccount() {
    renderAccount();
    $('#accountModal').classList.add('show');
  }
  $('#openAccount').onclick = $('#mobileAccount').onclick = openAccount;
  $('#closeAccount').onclick = () => {
    $('#accountModal').classList.remove('show');
    checkoutAfterSignIn = false;
  };
  $('#accountModal').onclick = e => {
    if (e.target.id === 'accountModal') {
      $('#accountModal').classList.remove('show');
      checkoutAfterSignIn = false;
    }
  };
  $('#editAccount').onclick = () => {
    const form = $('#accountForm');
    form.elements.name.value = customer.name;
    form.elements.phone.value = customer.phone;
    form.elements.address.value = customer.address || '';
    $('#accountGuest').hidden = false;
    $('#accountProfile').hidden = true;
  };
  $('#logoutAccount').onclick = () => {
    customer = null;
    saveDemoData('sn_demo_customer', null);
    $('#accountForm').reset();
    renderAccount();
    toast(t('account.loggedOut'));
  };
  $('#accountForm').addEventListener('submit', e => {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.target));
    customer = {
      name: String(form.name).trim(),
      phone: String(form.phone).trim(),
      address: String(form.address || '').trim()
    };
    saveDemoData('sn_demo_customer', customer);
    renderAccount();
    toast(t('account.saved'));
    if (checkoutAfterSignIn) {
      checkoutAfterSignIn = false;
      $('#accountModal').classList.remove('show');
      startCheckout();
    }
  });
  $('#footerUpdatesForm').addEventListener('submit', e => {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get('email') || '').trim();
    const phone = String(DATA.settings.whatsapp || '').replace(/\D/g, '');
    if (!/^\d{11,15}$/.test(phone)) return toast(t('footer.whatsappUnavailable'));
    const message = t('footer.updateRequest', { email });
    location.href = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  });
  $('#menu').onclick = () => $('#menu').classList.remove('open');
  $('#languageToggle').onclick = () => setLanguage(lang === 'bn' ? 'en' : 'bn');
  $('#navSearch').onclick = () => {
    $('#shop').scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => $('#search').focus({ preventScroll: true }), 450);
  };

  /* ---------- Quick view ---------- */
  function openQV(id) {
    const p = byId(id); if (!p) return;
    $('#qv').dataset.productId = id;
    const imgs = pics(p), off = pct(p), out = p.stock <= 0;
    const main = $('#qvMain');
    const setImg = i => {
      main.style.backgroundImage = `url('${imgs[i]}')`; main.dataset.src = imgs[i];
      $$('#qvThumbs button').forEach((b, k) => b.classList.toggle('on', k === i));
    };
    $('#qvThumbs').innerHTML = imgs.length > 1 ? imgs.map((u, i) => `<button data-i="${i}"><img src="${esc(u)}" alt="" ${imgErr}></button>`).join('') : '';
    $('#qvThumbs').onclick = e => { const b = e.target.closest('button'); if (b) setImg(+b.dataset.i); };
    setImg(0);
    // hover zoom
    main.style.backgroundSize = 'cover';
    main.onpointermove = e => {
      if (!hover) return;
      const r = main.getBoundingClientRect();
      main.style.backgroundSize = '220%';
      main.style.backgroundPosition = `${(e.clientX - r.left) / r.width * 100}% ${(e.clientY - r.top) / r.height * 100}%`;
    };
    main.onpointerleave = () => { main.style.backgroundSize = 'cover'; main.style.backgroundPosition = 'center'; };
    const wa = `https://wa.me/${DATA.settings.whatsapp}?text=${encodeURIComponent(t('order.question') + ' ' + productName(p))}`;
    $('#qvInfo').innerHTML = `
      <div class="badges" style="position:static;flex-direction:row;flex-wrap:wrap">${off ? `<span class="badge off">${off}% ${t('product.discount')}</span>` : ''}${has(p, 'new') ? `<span class="badge new">${t('product.new')}</span>` : ''}${has(p, 'trending') ? `<span class="badge">${t('product.trending')}</span>` : ''}</div>
      <h4>${esc(productName(p))}</h4>
      <div class="price"><b>${bn(p.price)}</b>${off ? `<s>${bn(p.oldPrice)}</s>` : ''}</div>
      <p class="muted">${esc(productDescription(p))}</p>
      <p>${out ? `<b class="stock-out">${t('product.out')}</b>` : p.stock <= 3 ? `<span class="stock-low">${t('product.lowStock', { count: p.stock })}</span>` : t('product.inStock', { count: p.stock })}</p>
      <div class="qv-row">
        <button class="btn primary" data-qadd="${esc(p.id)}" ${out ? 'disabled' : ''}>${t('product.add')}</button>
        <button class="btn ghost" data-qwish="${esc(p.id)}">${wish.includes(p.id) ? t('product.saved') : t('product.save')}</button>
      </div>
      <a class="btn wa" href="${wa}" target="_blank" rel="noopener" style="text-align:center">${t('detail.askWhatsApp')}</a>`;
    $('#qv').classList.add('show');
  }
  $('#qvInfo').addEventListener('click', e => {
    const a = e.target.closest('[data-qadd]'); if (a) { addToCart(a.dataset.qadd); $('#qv').classList.remove('show'); openDrawer(true); return; }
    const w = e.target.closest('[data-qwish]'); if (w) { toggleWish(w.dataset.qwish); w.textContent = wish.includes(w.dataset.qwish) ? t('product.saved') : t('product.save'); }
  });
  $('#closeQv').onclick = () => $('#qv').classList.remove('show');
  $('#qv').onclick = e => { if (e.target.id === 'qv') $('#qv').classList.remove('show'); };

  /* ---------- 3D arc showcase ---------- */
  function buildArc() {
    const arc = $('#arc');
    const list = DATA.products.filter(p => p.category === 'saree');
    if (!list.length) { $('#showcase').hidden = true; return; }
    $('#showcase').hidden = false;
    arc.innerHTML = list.map((p, i) => `<div class="arc-card" data-i="${i}"><img src="${esc(pics(p)[0])}" alt="${esc(productName(p))}" draggable="false" ${imgErr}></div>`).join('');
    const cards = $$('.arc-card', arc), n = list.length;
    const STEP = n > 6 ? 17 : 22;
    let pos = 0, target = 0, raf = 0, auto = null, moved = 0, sx = 0, sp = 0, down = false, lastIdx = -1;

    const meta = i => {
      const p = list[i];
      $('#arcMeta').innerHTML = `<h4>${esc(productName(p))}</h4><div class="price" style="justify-content:center"><b>${bn(p.price)}</b>${pct(p) ? `<s>${bn(p.oldPrice)}</s>` : ''}</div><button class="btn" data-qv="${esc(p.id)}">${t('detail.view')}</button>`;
    };
    const draw = () => {
      cards.forEach((card, i) => { const image = $('img', card); image.alt = productName(list[i]); });
      const W = arc.clientWidth, R = Math.min(W * .62, 560);
      cards.forEach((c, i) => {
        let d = i - pos; d = ((d + n / 2) % n + n) % n - n / 2;
        const th = d * STEP, rad = th * Math.PI / 180, a = Math.abs(d);
        const x = Math.sin(rad) * R, y = (1 - Math.cos(rad)) * R * .5;
        const s = 1 + Math.max(0, 1 - a) * .22;
        c.style.transform = `translate(${x}px,${y}px) rotate(${th * .9}deg) scale(${s})`;
        c.style.zIndex = 100 - Math.round(a * 10);
        c.style.opacity = a > 3.6 ? 0 : 1;
        c.style.pointerEvents = a > 3.6 ? 'none' : '';
        c.style.filter = a < .5 ? 'none' : `brightness(${Math.max(.45, 1 - a * .14)})`;
      });
      const idx = ((Math.round(pos) % n) + n) % n;
      if (idx !== lastIdx) { lastIdx = idx; meta(idx); }
    };
    arcRefresh = draw;
    const loop = () => {
      pos += (target - pos) * .12;
      if (Math.abs(target - pos) < .001) { pos = target; draw(); raf = 0; return; }
      draw(); raf = requestAnimationFrame(loop);
    };
    const go = t => { target = t; if (!raf) raf = requestAnimationFrame(loop); };
    const startAuto = () => { stopAuto(); if (!reduced) auto = setInterval(() => go(Math.round(target) + 1), 3200); };
    const stopAuto = () => clearInterval(auto);

    arc.onpointerdown = e => { down = true; moved = 0; sx = e.clientX; sp = target; stopAuto(); arc.classList.add('drag'); };
    window.addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx)); go(sp - dx / 150); });
    window.addEventListener('pointerup', () => { if (!down) return; down = false; arc.classList.remove('drag'); go(Math.round(target)); startAuto(); });
    arc.onclick = e => {
      if (moved > 8) return;
      const c = e.target.closest('.arc-card'); if (!c) return;
      const i = +c.dataset.i;
      let d = i - Math.round(target); d = ((d + n / 2) % n + n) % n - n / 2;
      if (d === 0) openQV(list[i].id); else go(Math.round(target) + d);
    };
    $('#arcPrev').onclick = () => { stopAuto(); go(Math.round(target) - 1); startAuto(); };
    $('#arcNext').onclick = () => { stopAuto(); go(Math.round(target) + 1); startAuto(); };
    $('#arcMeta').onclick = e => { const q = e.target.closest('[data-qv]'); if (q) openQV(q.dataset.qv); };
    arc.onmouseenter = stopAuto; arc.onmouseleave = () => { if (!down) startAuto(); };
    window.addEventListener('resize', draw);
    draw(); startAuto();
  }

  /* ---------- Detail zoom ---------- */
  function buildDetail() {
    const p = DATA.products.find(x => has(x, 'featured') && x.category === 'saree') || DATA.products.find(x => x.category === 'saree');
    const sec = $('#detail');
    if (!p) { sec.hidden = true; return; }
    sec.hidden = false;
    const src = pics(p)[0];
    $('#dMain').src = src; $('#dMain').alt = productName(p); $('#dName').textContent = productName(p);
    const pts = [{ x: 74, y: 44 }, { x: 52, y: 86 }, { x: 10, y: 74 }];
    pts.forEach((pt, i) => {
      const pin = $('#pin' + (i + 1)); pin.style.left = pt.x + '%'; pin.style.top = pt.y + '%';
      const z = $('#z' + (i + 1)); z.style.backgroundImage = `url('${src}')`; z.style.backgroundPosition = `${pt.x}% ${pt.y}%`;
    });
    $('#dBtn').onclick = () => openQV(p.id);
  }

  /* ---------- Petals ---------- */
  function buildPetals() {
    if (reduced) return;
    const box = $('#petals'); box.innerHTML = '';
    for (let i = 0; i < 14; i++) {
      const d = document.createElement('i'); d.className = 'petal';
      d.style.left = Math.random() * 100 + '%';
      d.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px');
      d.style.animationDuration = (9 + Math.random() * 9) + 's';
      d.style.animationDelay = (-Math.random() * 14) + 's';
      d.style.transform = `scale(${.6 + Math.random() * .8})`;
      box.appendChild(d);
    }
  }
  if (hover && !reduced) {
    const hero = $('#home');
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      hero.style.setProperty('--mx', ((e.clientX - r.left) / r.width - .5) * 2);
      hero.style.setProperty('--my', ((e.clientY - r.top) / r.height - .5) * 2);
    });
  }

  /* ---------- Checkout ---------- */
  function delivery() {
    const s = DATA.settings, fa = +s.freeDeliveryAbove || 0;
    if (fa && subtotal() - couponOff() >= fa) return 0;
    return $('#area').value === 'in' ? +s.deliveryInsideDhaka || 0 : +s.deliveryOutsideDhaka || 0;
  }
  const grand = () => subtotal() - couponOff() + delivery();

  function renderPay() {
    const m = document.querySelector('input[name=method]:checked').value;
    const manual = m !== 'cod';
    const senderInput = $('input[name=sender]');
    const trxInput = $('input[name=trx]');
    $('#manualPaymentFields').hidden = !manual;
    senderInput.required = manual;
    trxInput.required = manual;
    $('#paymentNote').textContent = t(manual ? 'checkout.manualNote' : 'checkout.codNote');
    if (!manual) {
    $('#payBox').innerHTML = `
      <div class="pay-instruction-head"><span class="pay-step">01</span><div><b>${t('pay.cod')}</b><small>${t('pay.arrives')}</small></div></div>
      <div class="pay-amount"><span>${t('pay.amount')}</span><b>${bn(grand())}</b></div>`;
    } else {
    const num = m === 'bkash' ? DATA.settings.bkash : DATA.settings.nagad;
    const methodName = m === 'bkash' ? 'bKash' : 'Nagad';
    $('#payBox').innerHTML = `
      <div class="pay-instruction-head"><span class="pay-step">01</span><div><b>${methodName}</b><small>${t('pay.personal')}</small></div></div>
      <p class="pay-label">${t('pay.send')}</p>
      <p class="num"><strong>${esc(num)}</strong><button type="button" id="copyNum">${t('pay.copy')}</button></p>
      <div class="pay-amount"><span>${t('pay.amount')}</span><b>${bn(grand())}</b></div>
      <p class="pay-hint">${t('pay.hint')}</p>`;
      $('#copyNum').onclick = () => { navigator.clipboard?.writeText(num); toast(t('pay.copied')); };
    }
    const off = couponOff();
    $('#summary').innerHTML = `
      <h5>${t('checkout.summary')}</h5>
      <div class="summary-items">${cartLines().map(l => `<div class="summary-item"><span>${esc(productName(l.p))} × ${l.qty}</span><b>${bn(l.p.price * l.qty)}</b></div>`).join('')}</div>
      <div class="row"><span>${t('summary.subtotal')}</span><span>${bn(subtotal())}</span></div>
      ${off ? `<div class="row"><span>${t('summary.coupon')}</span><span>−${bn(off)}</span></div>` : ''}
      <div class="row"><span>${t('summary.delivery')}</span><span>${delivery() ? bn(delivery()) : t('summary.free')}</span></div>
      <div class="row total"><span>${t('summary.total')}</span><span>${bn(grand())}</span></div>`;
  }

  function startCheckout() {
    if (!cartLines().length) return toast(t('checkout.empty'));
    openDrawer(false);
    $('#stepForm').hidden = false; $('#stepDone').hidden = true;
    const form = $('#orderForm');
    if (customer) {
      form.elements.name.value = customer.name;
      form.elements.phone.value = customer.phone;
      form.elements.address.value = customer.address || '';
    }
    renderPay(); $('#modal').classList.add('show');
  }

  $('#checkoutBtn').onclick = () => {
    if (!cartLines().length) return toast(t('checkout.empty'));
    openDrawer(false);
    if (!customer) {
      checkoutAfterSignIn = true;
      openAccount();
      return;
    }
    startCheckout();
  };
  $('#closeModal').onclick = () => $('#modal').classList.remove('show');
  $('#orderForm').addEventListener('change', renderPay);

  $('#orderForm').addEventListener('submit', async e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    const lines = cartLines();
    if (!lines.length) return toast(t('checkout.empty'));
    if (!customer) {
      $('#modal').classList.remove('show');
      checkoutAfterSignIn = true;
      openAccount();
      return;
    }
    const orderId = 'SN' + Date.now().toString().slice(-8);
    const total = grand();
    customer = {
      name: String(f.name).trim(),
      phone: String(f.phone).trim(),
      address: String(f.address).trim()
    };
    saveDemoData('sn_demo_customer', customer);
    const order = {
      orderId, time: new Date().toLocaleString('en-GB'),
      name: customer.name, phone: customer.phone, address: customer.address, area: f.area === 'in' ? 'Dhaka' : 'Outside Dhaka',
      method: f.method, sender: f.method === 'cod' ? '' : f.sender, trx: f.method === 'cod' ? '' : f.trx.toUpperCase().trim(),
      lines: lines.map(l => ({ name: productName(l.p), qty: l.qty, price: l.p.price })),
      items: lines.map(l => `${productName(l.p)} x${l.qty}`).join(' | '),
      subtotal: subtotal(), coupon: couponOff() ? coupon : '', couponOff: couponOff(), delivery: delivery(), total,
      status: f.method === 'cod' ? 'PENDING_CONFIRMATION' : 'PENDING_VERIFICATION'
    };
    orders = [order, ...orders.filter(existing => existing.orderId !== orderId)].slice(0, 50);
    saveDemoData('sn_demo_orders', orders);
    if (DATA.settings.orderWebhook) {
      try { await fetch(DATA.settings.orderWebhook, { method: 'POST', mode: 'no-cors', body: JSON.stringify(order) }); } catch (_) {}
    }
    const msg = [
      `${t('order.new')} ${orderId}`,
      `${t('order.name')}: ${order.name}`,
      `${t('order.phone')}: ${order.phone}`,
      `${t('order.address')}: ${order.address}`,
      `${t('order.area')}: ${f.area === 'in' ? t('order.areaInside') : t('order.areaOutside')}`,
      '',
      ...lines.map(l => `${productName(l.p)} x${l.qty} = ${bn(l.p.price * l.qty)}`),
      '',
      ...(order.couponOff ? [`${t('order.coupon')} (${coupon}): −${bn(order.couponOff)}`] : []),
      `${t('order.delivery')}: ${order.delivery ? bn(order.delivery) : t('summary.free')}`,
      `${t('order.total')}: ${bn(total)}`,
      `${t('order.payment')}: ${f.method === 'cod' ? t('pay.cod') : f.method.toUpperCase()}`,
      ...(f.method === 'cod' ? [] : [`${t('order.sender')}: ${order.sender}`, `${t('order.trx')}: ${order.trx}`])
    ].join('\n');
    $('#doneId').textContent = orderId;
    $('#doneWa').href = `https://wa.me/${DATA.settings.whatsapp}?text=${encodeURIComponent(msg)}`;
    $('[data-i18n="done.wait"]').textContent = t(f.method === 'cod' ? 'done.waitCod' : 'done.wait');
    $('#stepForm').hidden = true; $('#stepDone').hidden = false;
    cart = []; save('sn_cart', cart); renderCart(); e.target.reset();
    if (!reduced) buildPetals();
  });
  $('#modal').onclick = e => { if (e.target.id === 'modal') $('#modal').classList.remove('show'); };
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { $('#modal').classList.remove('show'); $('#qv').classList.remove('show'); openDrawer(false); } });

  /* ---------- Scroll effects ---------- */
  let io;
  function observeReveal() {
    if (!io) io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { threshold: .08, rootMargin: '0px 0px 60px 0px' });
    $$('.reveal:not(.in)').forEach(el => io.observe(el));
  }
  addEventListener('scroll', () => {
    const h = document.documentElement;
    $('#progress').style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight) * 100) + '%';
    $('#toTop').classList.toggle('show', h.scrollTop > 700);
  }, { passive: true });
  $('#toTop').onclick = () => scrollTo({ top: 0, behavior: 'smooth' });

  init();
})();
