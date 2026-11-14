
/* =========================================================
   SHEHSHAH MOTORS — single-file site (public + admin panel)
   Data persists via window.storage (shared across visitors).
   ========================================================= */

// SECURITY NOTE: Client-side admin password removed. Production authentication will be added with Supabase Auth.

const supabaseClient = window.supabaseClient;

const DEMO_ADMIN_EMAIL = "admin@shehshahmotors.com";
const DEMO_ADMIN_PASSWORD = "admin123";

const state = {
  route: "home",
  isAdmin: false,
  navOpen: false,
  searchQuery: "",
  // products page browsing state
  prodCar: null,        // null = all products view not entered yet
  prodCategory: null,   // 'Exterior' | 'Interior'
  prodViewAll: false,
  prodBrand: null,
  prodModel: null,
  productSearch: "",
  productCategoryFilter: "all",
  productSort: "featured",
  selectedProductId: null,
  cart: [],
  favorites: [],
  // services page state
  svcTab: null,          // 'ppf' | 'mods'
  svcModCategory: null,
  // admin state
  adminSection: "dashboard", // dashboard | products | services | messages | content | media | seo | settings
  contentTab: "global",
  mediaFilter: "all",
  mediaSearch: "",
  adminSvcTab: "ppf",        // ppf | mods
  editingProductId: null,
  editingModId: null,
  editingPpfId: null,
  newCarMode: false,
  newCatMode: false,
};

let DB = {
  media:[],
  meta:{cars:[],carBrands:[],modCategories:[]},
  products:[],
  modifications:[],
  ppfEntries:[],
  messages:[],
  siteContent:{
    backgrounds:{
      home:"",
      products:"",
      services:"",
      about:"",
      contact:""
    },
    global:{
      brand:"Shehshah Motors",
      navHome:"Home", navProducts:"Products", navServices:"Services", navAbout:"About Us", navContact:"Contact Us",
      footerCopyright:"Shehshah Motors. All rights reserved.",
      staffLogin:"Staff Login"
    },
    home:{
      eyebrow:"Genuine Parts · PPF · Custom Builds",
      title:"Built for the road. Finished with precision.",
      description:"Shehshah Motors is your one-stop shop for genuine auto parts, paint protection film and custom modifications — matched precisely to your car's make and model.",
      primaryCta:"Browse Products",
      secondaryCta:"Explore Services",
      whyTitle:"Why riders choose us",
      whatEyebrow:"What we do",
      whatTitle:"Three ways we take care of your car",
      genuineTitle:"Genuine Products",
      genuineText:"Exterior and interior parts sorted by exact car model, so you only see what actually fits.",
      ppfTitle:"Paint Protection Film",
      ppfText:"Shield your car's finish from stone chips, scratches and UV damage — done for your exact car.",
      modsTitle:"Modifications",
      modsText:"Body kits, lighting, audio and styling upgrades, organised by category so browsing is fast.",
      whyEyebrow:"Why Shehshah Motors",
      whyHeading:"Parts that fit. Work that lasts.",
      whyText:"We know how frustrating it is to shop for parts that don't fit your car. That's why every product in our catalog is tagged to the exact vehicle it's built for — or clearly marked when it fits all vehicles.",
      finalCtaTitle:"Ready to upgrade your car?",
      finalCtaDescription:"Get in touch and our team will help you find the right parts or book a service slot.",
      finalCtaButton:"Contact Us",
      heroImage:"",
      jobCardLabel:"JOB CARD / 001",
      specPartsLabel:"Parts catalog",
      specPartsValue:"By make & category",
      specPpfLabel:"PPF coverage",
      specPpfValue:"Full body & partial",
      specModsLabel:"Modifications",
      specModsValue:"Interior & exterior",
      specTurnaroundLabel:"Turnaround",
      specTurnaroundValue:"Workshop-graded",
      partsBadge:"01 / PARTS",
      ppfBadge:"02 / PPF",
      modsBadge:"03 / MODS",
      whyPoint1Label:"01.",
      whyPoint1:"Model-matched parts catalog, updated regularly.",
      whyPoint2Label:"02.",
      whyPoint2:"Certified PPF application for daily-driven and showroom cars.",
      whyPoint3Label:"03.",
      whyPoint3:"In-house modification and styling workshop.",
      whyPoint4Label:"04.",
      whyPoint4:"Straightforward pricing, no surprises."
    },
    products:{
      pageTitle:"Products",
      pageDescription:"Browse everything, or pick your car to see parts made for it.",
      allProducts:"All Products",
      carDescription:"Choose a category to view matching products.",
      exteriorTitle:"Exterior",
      exteriorText:"Body, lighting, trim & more.",
      interiorTitle:"Interior",
      interiorText:"Cabin, seats, electronics & more.",
      categoryExterior:"Exterior",
      categoryInterior:"Interior",
      categoryBoth:"Both",
      allProductsHeading:"All Products",
      breadcrumbProducts:"Products"
    },
    services:{
      pageTitle:"Services",
      pageDescription:"Choose a service to see more.",
      ppfTitle:"PPF",
      ppfCardText:"Paint Protection Film coverage and details.",
      ppfPageTitle:"Paint Protection Film",
      ppfPageDescription:"PPF coverage details for the cars we service.",
      modsTitle:"Modifications",
      modsCardText:"Exterior and interior modifications.",
      modsPageDescription:"Pick a category to see available modifications.",
      serviceA:"SERVICE / A",
      serviceB:"SERVICE / B"
    },
    about:{
      eyebrow:"About Us",
      title:"The workshop behind Shehshah Motors",
      intro:"Shehshah Motors was started to make finding the right parts and services for your car simple and reliable. From genuine replacement parts to full paint protection film and custom modifications, our team works on all makes and models with an eye for detail.",
      secondary:"This page will be updated soon with the full story, team and workshop photos.",
      mission:"Make quality car care accessible and transparent.",
      team:"Experienced technicians and parts specialists.",
      coverage:"Products and services organised by car and category.",
      promise:"Straightforward pricing and honest advice."
    },
    contact:{
      eyebrow:"Get in touch",
      title:"Contact Us",
      description:"Have a question about a part, PPF or a modification? Send us a message and we'll get back to you.",
      formName:"Your Name",
      formContact:"Phone or Email",
      formMessage:"Message",
      formButton:"Send Message",
      detailsTitle:"Contact Details",
      address:"Shehshah Motors, Lahore, Punjab, Pakistan",
      phone:"+92 300 0000000",
      email:"info@shehshahmotors.com",
      hours:"Mon – Sat, 10:00 AM – 8:00 PM",
      facebook:"",
      instagram:"",
      whatsapp:""
    }
  }
};

/* ---------------- storage helpers ---------------- */
async function dbGet(key) {
  try {
    const value = localStorage.getItem("sm_" + key);
    return value ? JSON.parse(value) : null;
  } catch (error) {
    console.error("Storage get failed:", error);
    return null;
  }
}

async function dbSet(key, value) {
  try {
    localStorage.setItem("sm_" + key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error("Storage set failed:", error);
    return false;
  }
}
async function loadAll() {

  /* Load local website data */
  const results = await Promise.allSettled([
    dbGet("meta"),
    dbGet("modifications"),
    dbGet("ppfEntries"),
    dbGet("messages"),
    dbGet("siteContent"),
    dbGet("media")
  ]);

  const [
    metaResult,
    modificationsResult,
    ppfResult,
    messagesResult,
    siteContentResult,
    mediaResult
  ] = results;

  const meta =
    metaResult.status === "fulfilled"
      ? metaResult.value
      : null;

  const modifications =
    modificationsResult.status === "fulfilled"
      ? modificationsResult.value
      : [];

  const ppfEntries =
    ppfResult.status === "fulfilled"
      ? ppfResult.value
      : [];

  const messages =
    messagesResult.status === "fulfilled"
      ? messagesResult.value
      : [];

  const siteContent =
    siteContentResult.status === "fulfilled"
      ? siteContentResult.value
      : null;

  const media =
    mediaResult.status === "fulfilled"
      ? mediaResult.value
      : [];

  DB.meta = meta || {
    cars: [],
    carBrands: [],
    modCategories: []
  };

  if (!Array.isArray(DB.meta.cars)) {
    DB.meta.cars = [];
  }

  if (!Array.isArray(DB.meta.carBrands)) {
    DB.meta.carBrands = [];
  }

  if (!Array.isArray(DB.meta.modCategories)) {
    DB.meta.modCategories = [];
  }


  /* Default values */
  DB.modifications = modifications || [];
  DB.ppfEntries = ppfEntries || [];
  DB.messages = messages || [];
  DB.media = media || [];


  /* Load products from Supabase */
  try {

    if (!supabaseClient) {
      throw new Error("Supabase client not available");
    }

    const [
  productsResult,
  brandsResult,
  modelsResult,
  fitmentsResult,
  categoriesResult
] = await Promise.all([

  supabaseClient
    .from("products")
    .select("*")
    .order("created_at", {
      ascending: false
    }),

  supabaseClient
    .from("vehicle_brands")
    .select("*")
    .order("name"),

  supabaseClient
    .from("vehicle_models")
    .select("*")
    .order("name"),

  supabaseClient
  .from("product_fitments")
  .select("*"),

supabaseClient
  .from("categories")
  .select("id, name")
]);

    if (productsResult.error) {
  console.error("Failed to load products:", productsResult.error);
  DB.products = [];
} else {

  const brands = brandsResult.data || [];
  const models = modelsResult.data || [];
  const fitments = fitmentsResult.data || [];
  const categories = categoriesResult.data || [];

  DB.vehicleBrands = brands;

DB.vehicleModels = models;

  DB.products = (productsResult.data || []).map(p => ({
        id: p.id,
        name: p.name || "",
        description: p.description || "",
        price: Number(p.price || 0),
        oldPrice: Number(p.old_price || 0),
        stock:
  p.stock === null ||
  p.stock === undefined ||
  p.stock === ""
    ? null
    : Number(p.stock),
        brand: p.brand || "",
        sku: p.sku || "",
        badge: p.badge || "",
        featured: p.is_featured === true,
        allVehicles: false,
        car: "",
        vehicleBrands: fitments
  .filter(f => f.product_id === p.id)
  .map(f => f.vehicle_brand_id),

vehicleModels: fitments
  .filter(f => f.product_id === p.id)
  .map(f => f.vehicle_model_id),

vehicleFitments: fitments
  .filter(f => f.product_id === p.id)
  .map(f => {

    const brand = brands.find(
      b => b.id === f.vehicle_brand_id
    );

    const model = models.find(
      m => m.id === f.vehicle_model_id
    );

    return {
      vehicle_brand_id: f.vehicle_brand_id,
      vehicle_model_id: f.vehicle_model_id,

      brand: brand ? brand.name : "",
      model: model ? model.name : ""
    };
  }),
        category: categories.find(c => c.id === p.category_id)?.name || "",
        image: p.image_url || ""
      }));

    }

  } catch (error) {

    console.error("Supabase product loading error:", error);

    DB.products = [];

  }


  /* Load website content */
  if (siteContent) {

    DB.siteContent = {
      backgrounds: {
        ...DB.siteContent.backgrounds,
        ...(siteContent.backgrounds || {})
      },

      global: {
        ...DB.siteContent.global,
        ...(siteContent.global || {})
      },

      home: {
        ...DB.siteContent.home,
        ...(siteContent.home || {})
      },

      products: {
        ...DB.siteContent.products,
        ...(siteContent.products || {})
      },

      services: {
        ...DB.siteContent.services,
        ...(siteContent.services || {})
      },

      about: {
        ...DB.siteContent.about,
        ...(siteContent.about || {})
      },

      contact: {
        ...DB.siteContent.contact,
        ...(siteContent.contact || {})
      }
    };

  }

}
async function saveMeta(){ await dbSet("meta", DB.meta); }
async function saveProducts(){
  for(const product of DB.products){

    if(!crypto.randomUUID) throw new Error("UUID support is required.");

    if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(product.id)){
      product.id = crypto.randomUUID();
    }

    const slug = String(product.name || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g,"-")
      .replace(/^-|-$/g,"");

    let categoryId = null;

if(product.category){
  const categoryName = String(product.category).trim();

  const { data: existingCategory, error: categoryLookupError } =
    await supabaseClient
      .from("categories")
      .select("id")
      .eq("name", categoryName)
      .maybeSingle();

  if(categoryLookupError) throw categoryLookupError;

  if(existingCategory){
    categoryId = existingCategory.id;
  }else{
    const categorySlug = categoryName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    const { data: newCategory, error: createCategoryError } =
      await supabaseClient
        .from("categories")
        .insert({
          name: categoryName,
          slug: categorySlug
        })
        .select("id")
        .single();

    if(createCategoryError) throw createCategoryError;

    categoryId = newCategory.id;
  }
}

    const productRow = {
      id: product.id,
      name: String(product.name || "").trim(),
      slug: slug
  ? `${slug}-${product.id.slice(0, 8)}`
  : `product-${product.id.slice(0, 8)}`,
      sku: String(product.sku || "").trim() || null,
      description: String(product.description || "").trim() || null,
      short_description: null,
      category_id: categoryId,
      brand: String(product.brand || "").trim() || null,
      price: Number(product.price || 0),
      old_price: Number(product.oldPrice || 0) || null,
      stock:
  product.stock === null ||
  product.stock === undefined ||
  product.stock === ""
    ? null
    : Number(product.stock),
      image_url: product.image || null,
      badge: String(product.badge || "").trim() || null,
      is_featured: product.featured === true,
      is_active: true,
      specifications: {}
    };

    const { error: productError } = await supabaseClient
      .from("products")
      .upsert(productRow);

    if(productError) throw productError;

    await supabaseClient
      .from("product_fitments")
      .delete()
      .eq("product_id", product.id);

    if (
  !product.allVehicles &&
  Array.isArray(product.vehicleFitments)
) {

  for (const fitment of product.vehicleFitments) {

    let brandId = fitment.vehicle_brand_id;
    let modelId = fitment.vehicle_model_id;

    /*
      If this is a newly selected vehicle and IDs
      are not available yet, find them by name.
    */

    if (!brandId && fitment.brand) {

      const { data: brand, error: brandError } =
        await supabaseClient
          .from("vehicle_brands")
          .select("id")
          .eq("name", fitment.brand)
          .maybeSingle();

      if (brandError) throw brandError;

      if (brand) {
        brandId = brand.id;
      }
    }


    if (!modelId && brandId && fitment.model) {

      const { data: model, error: modelError } =
        await supabaseClient
          .from("vehicle_models")
          .select("id")
          .eq("brand_id", brandId)
          .eq("name", fitment.model)
          .maybeSingle();

      if (modelError) throw modelError;

      if (model) {
        modelId = model.id;
      }
    }


    /* Don't save incomplete fitments */

    if (!brandId || !modelId) {
      console.error(
        "Could not save vehicle fitment:",
        fitment
      );

      continue;
    }


    /* Save directly using database IDs */

    const { error: fitmentError } =
      await supabaseClient
        .from("product_fitments")
        .insert({
          product_id: product.id,
          vehicle_brand_id: brandId,
          vehicle_model_id: modelId
        });

    if (fitmentError) throw fitmentError;
  }
}

    await supabaseClient
      .from("product_images")
      .delete()
      .eq("product_id", product.id);

    if(product.image){
      const { error: imageError } = await supabaseClient
        .from("product_images")
        .insert({
          product_id: product.id,
          image_url: product.image,
          is_primary: true,
          sort_order: 0,
          alt_text: product.name || null
        });

      if(imageError) throw imageError;
    }
  }
}
async function saveMods(){ await dbSet("modifications", DB.modifications); }
async function savePpf(){ await dbSet("ppfEntries", DB.ppfEntries); }
async function saveMessages(){ await dbSet("messages", DB.messages); }
async function saveSiteContent(){ await dbSet("siteContent", DB.siteContent); }
async function saveMedia(){ await dbSet("media", DB.media); }

function uid(){ return Date.now().toString(36) + Math.random().toString(36).slice(2,8); }

function generateSKU() {

  const timestamp =
    Date.now().toString().slice(-6);

  const random =
    Math.random()
      .toString(36)
      .substring(2, 6)
      .toUpperCase();

  return `SM-${timestamp}-${random}`;

}

function showToast(msg, isErr){
  const el = document.createElement("div");
  el.className = "toast" + (isErr ? " err" : "");
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(()=>el.remove(), 2600);
}

function fileToCompressedDataURL(file){
  return new Promise((resolve, reject)=>{
    if(!file){ resolve(""); return; }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 900;
        const scale = Math.min(1, maxW / img.width);
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement("canvas");
        canvas.width = w; canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.72));
      };
      img.onerror = () => resolve("");
      img.src = reader.result;
    };
    reader.onerror = () => resolve("");
    reader.readAsDataURL(file);
  });
}

async function uploadProductImage(file) {

  if (!file || !file.size) {
    return "";
  }

  const fileExt = file.name
    .split(".")
    .pop()
    .toLowerCase();

  const fileName =
    `product-${Date.now()}-${Math.random()
      .toString(36)
      .substring(2)}.${fileExt}`;

  const filePath = `products/${fileName}`;

  const { error: uploadError } =
    await supabaseClient
      .storage
      .from("product-images")
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false
      });

  if (uploadError) {
    console.error(
      "Product image upload error:",
      uploadError
    );

    throw uploadError;
  }


  const { data } =
    supabaseClient
      .storage
      .from("product-images")
      .getPublicUrl(filePath);

  return data.publicUrl;
}

async function deleteProductImage(imageUrl) {

  if (!imageUrl) return;

  const marker = "/product-images/";

  const markerIndex = imageUrl.indexOf(marker);

  if (markerIndex === -1) {
    console.log("Not a Supabase Storage product image:", imageUrl);
    return;
  }

  const filePath = decodeURIComponent(
    imageUrl
      .substring(markerIndex + marker.length)
      .split("?")[0]
  );

  const { error } = await supabaseClient
    .storage
    .from("product-images")
    .remove([filePath]);

  if (error) {
    console.error(
      "Product image Storage delete error:",
      error
    );

    throw error;
  }

  console.log(
    "Product image deleted from Storage:",
    filePath
  );
}

function money(v){ return "PKR " + Number(v||0).toLocaleString(); }

function loadShopState(){
  try{
    state.cart = JSON.parse(localStorage.getItem("sm_cart") || "[]");
    state.favorites = JSON.parse(localStorage.getItem("sm_favorites") || "[]");
  }catch(e){ state.cart=[]; state.favorites=[]; }
}
function saveShopState(){
  try{
    localStorage.setItem("sm_cart", JSON.stringify(state.cart));
    localStorage.setItem("sm_favorites", JSON.stringify(state.favorites));
  }catch(e){}
}
function cartCount(){ return state.cart.reduce((sum,item)=>sum + Number(item.qty||0),0); }
function favoriteCount(){ return state.favorites.length; }
function isFavorite(id){ return state.favorites.includes(id); }
function getCartItem(id){ return state.cart.find(item=>item.id===id); }
function addToCart(id, qty = 1) {

  const p = DB.products.find(
    x => x.id === id
  );

  if (!p) {
    showToast("Product not found.", true);
    return;
  }

  /* Only block when stock is explicitly 0 */
  if (
    p.stock !== null &&
    p.stock !== undefined &&
    p.stock !== "" &&
    Number(p.stock) === 0
  ) {
    showToast("Product is out of stock.", true);
    return;
  }

  const existing = getCartItem(id);

  if (existing) {

    existing.qty =
      Number(existing.qty || 1) + qty;

  } else {

    state.cart.push({
      id,
      qty
    });

  }

  saveShopState();

  showToast("Added to cart.");

  render();
}
function removeFromCart(id){
  state.cart=state.cart.filter(item=>item.id!==id);
  saveShopState();
  render();
}
function updateCartQty(id, qty){
  const item=getCartItem(id); if(!item) return;
  const p=DB.products.find(x=>x.id===id);
  const max=Number(p?.stock||0);
  item.qty=Math.max(1,Math.min(Number(qty)||1,max>0?max:999));
  saveShopState(); render();
}
function toggleFavorite(id){
  if(isFavorite(id)) state.favorites=state.favorites.filter(x=>x!==id);
  else state.favorites.push(id);
  saveShopState();
  showToast(isFavorite(id) ? "Added to favorites." : "Removed from favorites.");
  render();
}
function cartProducts(){
  return state.cart.map(item=>{
    const product=DB.products.find(p=>p.id===item.id);
    return product ? {product,qty:Number(item.qty||1)} : null;
  }).filter(Boolean);
}
function favoriteProducts(){
  return state.favorites.map(id=>DB.products.find(p=>p.id===id)).filter(Boolean);
}

/* ---------------- routing ---------------- */
function go(route, extra){
  state.route = route;
  state.navOpen = false;
  Object.assign(state, extra||{});
  const targetHash = route || "home";
  if (location.hash.replace("#", "") !== targetHash) {
    location.hash = targetHash;
  }
  window.scrollTo({top:0, behavior:"instant" in window ? "instant":"auto"});
  render();
}
window.addEventListener("hashchange", ()=>{
  const r = location.hash.replace("#","") || "home";
  state.route = r;
  render();
});

/* ---------------- nav / footer ---------------- */
function productVehicleBrands(p){
  const brands=Array.isArray(p?.vehicleBrands)?p.vehicleBrands.filter(Boolean):[];
  if(brands.length) return brands;
  const legacy=String(p?.vehicleBrand||p?.carBrand||'').trim();
  return legacy?[legacy]:[];
}
function productVehicleModels(p){
  const models=Array.isArray(p?.vehicleModels)?p.vehicleModels.filter(Boolean):[];
  if(models.length) return models;
  const legacy=String(p?.vehicleModel||p?.car||'').trim();
  return legacy&&legacy!=='ALL'?[legacy]:[];
}
function productVehicleFitments(p){
  if(Array.isArray(p?.vehicleFitments)&&p.vehicleFitments.length) return p.vehicleFitments.filter(x=>x&&x.brand&&x.model);
  const brands=productVehicleBrands(p),models=productVehicleModels(p);
  return brands.flatMap(brand=>models.map(model=>({brand,model})));
}
function vehicleBrandCatalog() {

  const brands = Array.isArray(DB.vehicleBrands)
    ? DB.vehicleBrands
    : [];

  const models = Array.isArray(DB.vehicleModels)
    ? DB.vehicleModels
    : [];

  return brands
    .map(brand => {

      const brandModels = models
        .filter(model =>
          model.brand_id === brand.id
        )
        .map(model => model.name);

      return {
        id: brand.id,
        name: brand.name,
        models: brandModels
      };

    })
    .sort((a, b) =>
      a.name.localeCompare(b.name)
    );
}
function vehicleModelOptionsForBrands(brands){
  const wanted=new Set(brands||[]);
  return vehicleBrandCatalog().filter(b=>wanted.has(b.name)).flatMap(b=>(b.models||[]).map(model=>({brand:b.name,model})));
}
function navShopMenuHtml(){
  const brands=vehicleBrandCatalog();
  return `<div class="nav-shop"><a href="javascript:void(0)" class="nav-shop__trigger" data-action="shop-menu-focus">Shop by Car <span class="nav-shop__chevron">⌄</span></a><div class="shop-menu"><a href="javascript:void(0)" class="shop-menu__all" data-action="prod-all">All Car Products <span>→</span></a><div class="shop-menu__list">${brands.length?brands.map(b=>`<div class="shop-menu__brand-wrap"><a href="javascript:void(0)" class="shop-menu__brand" data-action="shop-brand" data-brand="${escAttr(b.name)}">${esc(b.name)} <span>›</span></a><div class="shop-menu__models">${b.models.length?b.models.sort((x,y)=>x.localeCompare(y)).map(m=>`<a href="javascript:void(0)" class="shop-menu__model" data-action="prod-pick-model" data-brand="${escAttr(b.name)}" data-model="${escAttr(m)}">${esc(m)}</a>`).join(''):'<div class="shop-menu__empty">No models added yet.</div>'}</div></div>`).join(''):'<div class="shop-menu__empty">No vehicle brands have been added yet. Add them from Admin → Products.</div>'}</div></div></div>`;
}
function navHtml(){
  return `<header class="nav">

    <!-- TOP ROW -->
    <div class="nav__top">

      <a href="#home" class="nav__brand">

  <img 
    src="./images/logo.png" 
    class="nav__logo-img" 
    alt="Shehshah Motors Logo"
  >

  <span class="nav__brand-name">SHEHSHAH MOTORS</span>

</a>

      <!-- LONG SEARCH BAR -->
      <div class="nav__search">
        <input
          type="text"
          id="searchInput"
          placeholder="Search products, services and cars..."
        >
        <button type="button" aria-label="Search">⌕</button>
      </div>

      <!-- FAVORITES + CART -->
      <div class="nav__actions">

        <button class="nav__shop-action" id="favoritesBtn">
          ♡ FAVORITES
          <span class="badge" id="favoritesCount">0</span>
        </button>

        <button class="nav__shop-action" id="cartBtn">
          🛒 CART
          <span class="badge" id="cartCount">0</span>
        </button>

      </div>

    </div>

    <!-- BOTTOM ROW -->
    <div class="nav__bottom">

      <nav class="nav__links">

        <a href="#home" class="active">HOME</a>
        <a href="#services">SERVICES</a>
        <a href="#about">ABOUT US</a>
        ${navShopMenuHtml()}

      </nav>

      <!-- LIGHT / DARK -->
     <button
  class="theme-toggle"
  type="button"
  onclick="toggleTheme()"
>
  <span class="theme-icon">☀</span>
  <span class="theme-text">LIGHT</span>
</button>

    </div>

  </header>`;
}

function getSearchResults(query){
  const q = query.trim().toLowerCase();
  if(!q) return [];
  const results = [];
  const pages = [
    {route:"home", type:"Page", title:"Home", meta:"Genuine parts · PPF · Custom builds", text:"home genuine parts ppf custom builds road precision car care"},
    {route:"products", type:"Page", title:"Products", meta:"Browse vehicle parts and accessories", text:"products parts exterior interior car vehicle accessories"},
    {route:"services", type:"Page", title:"Services", meta:"PPF and modifications", text:"services ppf paint protection film modifications styling performance"},
    {route:"about", type:"Page", title:"About Us", meta:"The workshop behind Shehshah Motors", text:"about workshop team mission coverage promise"},
    {route:"contact", type:"Page", title:"Contact Us", meta:"Get in touch with Shehshah Motors", text:"contact phone email message location opening hours"}
  ];
  pages.forEach(x=>{ if((x.title+" "+x.meta+" "+x.text).toLowerCase().includes(q)) results.push({...x, action:"page"}); });

  DB.products.forEach(p=>{
    const hay = [p.name,p.description,p.car,p.category,"product","parts"].join(" ").toLowerCase();
    if(hay.includes(q)) results.push({type:"Product", title:p.name, meta:`${p.car==='ALL'?'All Vehicles':p.car} · ${p.category} · ${money(p.price)}`, action:"product", car:p.car, category:p.category});
  });
  DB.modifications.forEach(m=>{
    const hay = [m.name,m.category,"modification","service"].join(" ").toLowerCase();
    if(hay.includes(q)) results.push({type:"Modification", title:m.name, meta:`${m.category} · ${money(m.price)}`, action:"mod", category:m.category});
  });
  DB.ppfEntries.forEach(p=>{
    const hay = [p.car,p.details,"ppf","paint protection film","service"].join(" ").toLowerCase();
    if(hay.includes(q)) results.push({type:"PPF", title:`PPF — ${p.car}`, meta:p.details || "Paint protection film", action:"ppf"});
  });
  return results.slice(0,12);
}

function renderSearchResults(){
  const input=document.getElementById("siteSearch");
  const box=document.getElementById("searchResults");
  if(!input || !box) return;
  const q=input.value.trim();
  state.searchQuery=q;
  if(!q){ box.innerHTML=""; box.classList.remove("open"); return; }
  const results=getSearchResults(q);
  box.innerHTML=results.length ? results.map((r,i)=>`
    <div class="search-result" data-action="search-result" data-index="${i}">
      <div class="search-result__type">${esc(r.type)}</div>
      <div class="search-result__title">${esc(r.title)}</div>
      <div class="search-result__meta">${esc(r.meta||"")}</div>
    </div>`).join("") : `<div class="search-empty">No matching results found.</div>`;
  box.classList.add("open");
  box._results=results;
}

function footerHtml(){
  return `
  <div class="stripe stripe--thin"></div>
  <footer>
    <div class="wrap foot-row">
      <small>© ${new Date().getFullYear()} ${esc(DB.siteContent.global.footerCopyright)}</small>
      <a href="javascript:void(0)" data-action="go" data-route="${state.isAdmin?'admin':'admin-login'}" class="foot-admin-link">${esc(DB.siteContent.global.staffLogin)}</a>
    </div>
  </footer>`;
}

/* ================= HOME ================= */
function pageBgStyle(page, extra=""){
  const url = DB.siteContent.backgrounds?.[page] || "";
  if(!url) return extra ? `style="${extra}"` : "";
  // Put the image directly on the page section. This avoids relying on
  // pseudo-elements/z-index and works with both normal URLs and Media data URLs.
  const safeUrl = String(url).replace(/\\/g,"\\\\").replace(/'/g,"\\'");
  const bg = `background-image:linear-gradient(rgba(8,10,12,.84),rgba(8,10,12,.94)),url('${safeUrl}');background-size:cover;background-position:center;background-repeat:no-repeat;`;
  return `style="${extra}${extra ? ";" : ""}${bg}"`;
}

function homeHtml(){
  const cars = DB.meta.cars || [];
  const featured = DB.products.filter(p=>p.featured).slice(0,8);
  const productPool = featured.length ? featured : DB.products.slice(0,8);
  return `
  ${navHtml()}
  <main class="page-transition">
  <section class="hero page-with-bg page-bg-home" ${pageBgStyle("home")}>
    <div class="wrap hero__grid">
      <div>
        <span class="eyebrow">${esc(DB.siteContent.home.eyebrow)}</span>
        <h1>${esc(DB.siteContent.home.title).replace(/\n/g,"<br>")}</h1>
        <p style="max-width:650px;font-size:1.08rem;margin-top:22px;">${esc(DB.siteContent.home.description)}</p>
        <div class="hero__ctas">
          <a href="javascript:void(0)" data-action="go" data-route="products" class="btn btn--primary">Shop Products →</a>
          <a href="javascript:void(0)" data-action="go" data-route="services" class="btn btn--ghost">Book a Service</a>
        </div>
      </div>
      <div class="hero__panel">
        ${DB.siteContent.home.heroImage ? `<div class="hero__image"><img src="${escAttr(DB.siteContent.home.heroImage)}" alt="Shehshah Motors automotive workshop"></div>` : `<div class="hero__image hero__image--empty"><div><span class="eyebrow">Shehshah Motors</span><strong>PRECISION<br>IN EVERY DETAIL</strong></div></div>`}
        <span class="pn">${esc(DB.siteContent.home.jobCardLabel)}</span>
        <h3 style="margin-top:10px;">${esc(DB.siteContent.home.whyTitle)}</h3>
        <ul class="spec-list">
          <li><span>Parts catalog</span><span>${esc(DB.siteContent.home.specPartsValue)}</span></li>
          <li><span>PPF coverage</span><span>${esc(DB.siteContent.home.specPpfValue)}</span></li>
          <li><span>Modifications</span><span>${esc(DB.siteContent.home.specModsValue)}</span></li>
          <li><span>Turnaround</span><span>${esc(DB.siteContent.home.specTurnaroundValue)}</span></li>
        </ul>
      </div>
    </div>
  </section>
  <div class="stripe"></div>

  <section class="section reveal-section"><div class="wrap">
    <div class="section__head reveal"><div><span class="eyebrow">Shop by vehicle</span><h2>Find parts for your car</h2></div><a href="javascript:void(0)" data-action="prod-all" class="btn btn--ghost btn--sm">View All Products →</a></div>
    <div class="shop-cars-grid">
      ${cars.length ? cars.slice(0,8).map((c,i)=>`<div class="shop-car reveal reveal-delay-${Math.min(i%4+1,4)}" data-action="prod-pick-car" data-car="${escAttr(c)}"><span class="shop-car__num">${String(i+1).padStart(2,"0")}</span><strong>${esc(c)}</strong><span>Shop compatible parts →</span></div>`).join("") : `<div class="empty-state">Add vehicle models from the admin panel to show them here.</div>`}
    </div>
  </div></section>

  <section class="section section--alt reveal-section"><div class="wrap">
    <div class="section__head reveal"><div><span class="eyebrow">Featured collection</span><h2>Popular products</h2></div><a href="javascript:void(0)" data-action="prod-all" class="btn btn--ghost btn--sm">Shop All →</a></div>
    ${productPool.length ? `<div class="product-grid-pro">${productPool.map((p,i)=>renderProductCard(p,i)).join("")}</div>` : `<div class="empty-state">Your featured products will appear here after you add them in the admin panel.</div>`}
  </div></section>

  <section class="section reveal-section"><div class="wrap">
    <div class="section__head reveal"><div><span class="eyebrow">Complete car care</span><h2>Everything your car needs</h2></div></div>
    <div class="pillars">
      <div class="pillar reveal reveal-delay-1"><div class="service-icon">01 / PPF</div><h3>${esc(DB.siteContent.home.ppfTitle)}</h3><p>${esc(DB.siteContent.home.ppfText)}</p><a data-action="go" data-route="services">Explore PPF →</a></div>
      <div class="pillar reveal reveal-delay-2"><div class="service-icon">02 / MODS</div><h3>${esc(DB.siteContent.home.modsTitle)}</h3><p>${esc(DB.siteContent.home.modsText)}</p><a data-action="go" data-route="services">Explore modifications →</a></div>
      <div class="pillar reveal reveal-delay-3"><div class="service-icon">03 / PARTS</div><h3>${esc(DB.siteContent.home.genuineTitle)}</h3><p>${esc(DB.siteContent.home.genuineText)}</p><a data-action="go" data-route="products">Browse products →</a></div>
    </div>
  </div></section>

  <section class="section section--alt reveal-section"><div class="wrap about-grid"><div class="reveal"><span class="eyebrow">Why Shehshah Motors</span><h2>${esc(DB.siteContent.home.whyHeading)}</h2><p>${esc(DB.siteContent.home.whyText)}</p></div><ul class="about-list reveal reveal-delay-2"><li><span class="why-number">01</span> ${esc(DB.siteContent.home.whyPoint1)}</li><li><span class="why-number">02</span> ${esc(DB.siteContent.home.whyPoint2)}</li><li><span class="why-number">03</span> ${esc(DB.siteContent.home.whyPoint3)}</li><li><span class="why-number">04</span> ${esc(DB.siteContent.home.whyPoint4)}</li></ul></div></section>

  <section class="cta-band"><div class="wrap" style="position:relative;z-index:1;display:flex;justify-content:space-between;align-items:center;gap:28px;flex-wrap:wrap;"><div><span class="eyebrow" style="color:#fff;margin-bottom:8px;">Ready when you are</span><h2>${esc(DB.siteContent.home.finalCtaTitle)}</h2><p style="max-width:560px;color:#fff;">${esc(DB.siteContent.home.finalCtaDescription)}</p></div><a href="javascript:void(0)" data-action="go" data-route="contact" class="btn" style="background:#fff;color:#111;">${esc(DB.siteContent.home.finalCtaButton)} →</a></div></section>
  </main>
  ${footerHtml()}
  ${floatingWhatsappHtml()}`;
}
function floatingWhatsappHtml(){
  const w=DB.siteContent.contact.whatsapp||"";
  return w ? `<a class="floating-wa" href="${escAttr(w)}" target="_blank" rel="noopener" aria-label="WhatsApp">WA</a>` : "";
}
/* ================= PRODUCTS (user) ================= */
function productVehicleBrand(p){return productVehicleBrands(p)[0]||'';}
function productVehicleModel(p){return productVehicleModels(p)[0]||'';}
function productMatches(p, car, category, brand, model) {

  const all = p.allVehicles === true || p.car === "ALL";

  const fits = productVehicleFitments(p);

  /* Brand + Model selected */
  if (brand && model) {
    const vehicleMatch = all || fits.some(f =>
      f.brand === brand &&
      f.model === model
    );

    if (!vehicleMatch) return false;
  }

  /* Only Brand selected */
  else if (brand) {
    const brandMatch = all || fits.some(f =>
      f.brand === brand
    );

    if (!brandMatch) return false;
  }

  /* Legacy car filter, if your website uses it elsewhere */
  else if (car) {
    const carMatch =
      all ||
      p.car === car ||
      fits.some(f => f.model === car);

    if (!carMatch) return false;
  }

  /* Category filter */
  if (category && p.category !== category) {
    return false;
  }

  return true;
}
function productsHtml(){
  const brands=vehicleBrandCatalog(); let list=DB.products.slice();
  if(state.prodModel) list=list.filter(p=>productMatches(p,null,null,state.prodBrand,state.prodModel)); else if(state.prodBrand) list=list.filter(p=>productMatches(p,null,null,state.prodBrand)); else if(state.prodCar) list=list.filter(p=>p.car==="ALL"||productVehicleModel(p)===state.prodCar);
  if(state.productCategoryFilter!=="all") list=list.filter(p=>p.category===state.productCategoryFilter||p.category==="Both");
  if(state.productSearch.trim()){const q=state.productSearch.trim().toLowerCase();list=list.filter(p=>[p.name,p.description,p.car,p.vehicleBrand,p.vehicleModel,p.vehicleBrands,p.vehicleModels,p.category,p.brand,p.sku].join(" ").toLowerCase().includes(q));}
  if(state.productSort==="price-low") list.sort((a,b)=>Number(a.price)-Number(b.price)); else if(state.productSort==="price-high") list.sort((a,b)=>Number(b.price)-Number(a.price)); else if(state.productSort==="name") list.sort((a,b)=>String(a.name).localeCompare(String(b.name))); else list.sort((a,b)=>Number(!!b.featured)-Number(!!a.featured));
  const title=state.prodModel?`${state.prodBrand} ${state.prodModel}`:state.prodBrand?state.prodBrand:state.prodCar?state.prodCar:"All Car Products";
  return `${navHtml()}<main class="page-transition"><section class="section page-with-bg page-bg-products" style="padding-top:55px;${pageBgStyle("products").replace(/^style="|"$|/g,"")}"><div class="wrap"><div class="crumbs"><a data-action="prod-reset">Home</a> / ${esc(title)}</div><div class="section__head"><div><span class="eyebrow">Automotive marketplace</span><h1 style="font-size:clamp(2rem,4vw,3.4rem);">${esc(title)}</h1><p>${state.prodModel?"Products compatible with this exact vehicle.":esc(DB.siteContent.products.pageDescription)}</p></div></div><div class="product-toolbar"><div class="wide"><input id="productSearch" type="search" value="${escAttr(state.productSearch)}" placeholder="Search products, brands, SKUs…"></div><select id="productCategoryFilter"><option value="all">All Categories</option><option value="Exterior" ${state.productCategoryFilter==="Exterior"?"selected":""}>Exterior</option><option value="Interior" ${state.productCategoryFilter==="Interior"?"selected":""}>Interior</option></select><select id="productSort"><option value="featured" ${state.productSort==="featured"?"selected":""}>Featured</option><option value="price-low" ${state.productSort==="price-low"?"selected":""}>Price: Low to High</option><option value="price-high" ${state.productSort==="price-high"?"selected":""}>Price: High to Low</option><option value="name" ${state.productSort==="name"?"selected":""}>Name A–Z</option></select></div><div class="car-pill-row"><div class="car-pill ${!state.prodBrand&&!state.prodModel&&!state.prodCar?'active':''}" data-action="prod-reset">All Brands</div>${brands.map(b=>`<div class="car-pill ${state.prodBrand===b.name?'active':''}" data-action="prod-pick-brand" data-brand="${escAttr(b.name)}">${esc(b.name)}</div>`).join("")}</div><div class="product-results-meta"><span>${list.length} product${list.length===1?"":"s"} found</span><span>Click any product for full details</span></div>${list.length?`<div class="product-grid-pro">${list.map((p,i)=>renderProductCard(p,i)).join("")}</div>`:`<div class="empty-state">No products match this vehicle or your filters.</div>`}</div></section></main>${footerHtml()}${floatingWhatsappHtml()}`;
}
function renderProductCard(p, i = 0) {

  const old = Number(p.oldPrice || 0);
  const price = Number(p.price || 0);
  const sale = old > price && price > 0;

  const outOfStock =
    p.stock !== null &&
    p.stock !== undefined &&
    p.stock !== "" &&
    Number(p.stock) === 0;

  return `
    <article
      class="card product-card-pro compact-product-card reveal reveal-delay-${Math.min((i % 4) + 1, 4)}"
      data-action="product-detail"
      data-id="${escAttr(p.id)}"
    >

      <!-- PRODUCT IMAGE -->
      <div class="card__media compact-product-media">

        ${
          p.image
            ? `<img
                src="${escAttr(p.image)}"
                alt="${escAttr(p.name)}"
                loading="lazy"
              >`
            : `<div class="ph">No Image</div>`
        }

        ${
          p.badge
            ? `<span class="product-badge ${sale ? "sale" : ""}">
                ${esc(p.badge)}
              </span>`
            : sale
              ? `<span class="product-badge sale">Sale</span>`
              : ""
        }

        <!-- ADD TO CART ICON -->
        <button
          class="product-hover-cart"
          type="button"
          data-action="add-to-cart"
          data-id="${escAttr(p.id)}"
          ${outOfStock ? "disabled" : ""}
          aria-label="Add to Cart"
          title="${outOfStock ? "Out of stock" : "Add to Cart"}"
        >
          🛒
        </button>

      </div>


      <!-- PRODUCT DETAILS -->
      <div class="card__body compact-product-body">

        <h3>${esc(p.name)}</h3>

        <div class="compact-product-prices">

          <span class="price">
            ${money(price)}
          </span>

          ${
            sale
              ? `<span class="product-old-price">
                  ${money(old)}
                </span>`
              : ""
          }

        </div>

      </div>

    </article>
  `;
}

function productDetailsHtml(p){
  if(!p) {
    return `${navHtml()}<main class="page-transition"><section class="section page-with-bg"><div class="wrap"><div class="empty-state"><h3>Product not found.</h3><button class="btn btn--primary" data-action="prod-all">Browse Products →</button></div></div></section></main>${footerHtml()}${floatingWhatsappHtml()}`;
  }

  const old = Number(p.oldPrice || 0);
  const price = Number(p.price || 0);
  const sale = old > price && price > 0;

  const fitments = Array.isArray(p.vehicleFitments)
    ? p.vehicleFitments
    : [];

  const vehicles = fitments
    .map(f => {
      if(f.brand && f.model) return `${f.brand} ${f.model}`;
      if(f.brand) return f.brand;
      return "";
    })
    .filter(Boolean);

  const vehicleText = p.allVehicles
    ? "Fits All Vehicles"
    : vehicles.length
      ? vehicles.join(" • ")
      : "";

  const wa = DB.siteContent.contact.whatsapp || "";

  const waHref = wa
    ? `${wa}${wa.includes("?") ? "&" : "?"}text=${encodeURIComponent(
        `Hi Shehshah Motors, I'm interested in ${p.name}.`
      )}`
    : "";

  return `
    ${navHtml()}

    <main class="page-transition product-details-page">
      <section class="section page-with-bg">
        <div class="wrap">

          <button class="page-back" data-action="page-back">
            ← Back to Products
          </button>

          <div class="product-details">

            <!-- PRODUCT IMAGE -->
            <div class="product-details__image">
              ${
                p.image
                  ? `<img
                      src="${escAttr(p.image)}"
                      alt="${escAttr(p.name)}"
                    >`
                  : `<div class="ph">No Image</div>`
              }

              ${
                p.badge
                  ? `<span class="product-badge ${sale ? "sale" : ""}">
                      ${esc(p.badge)}
                    </span>`
                  : sale
                    ? `<span class="product-badge sale">Sale</span>`
                    : ""
              }
            </div>

            <!-- PRODUCT INFORMATION -->
            <div class="product-details__content">

              <span class="eyebrow">
                ${esc(p.brand || "Shehshah Motors")}
              </span>

              <h1>${esc(p.name)}</h1>

              <div class="product-details__price">
                <span class="price">
                  ${money(price)}
                </span>

                ${
                  sale
                    ? `<span class="product-old-price">
                        ${money(old)}
                      </span>`
                    : ""
                }
              </div>

              ${
                vehicleText
                  ? `
                    <div class="product-details__section">
                      <span class="product-details__label">
                        Compatible Vehicles
                      </span>
                      <p>${esc(vehicleText)}</p>
                    </div>
                  `
                  : ""
              }

              ${
                p.category
                  ? `
                    <div class="product-details__section">
                      <span class="product-details__label">
                        Category
                      </span>
                      <p>${esc(p.category)}</p>
                    </div>
                  `
                  : ""
              }

              <div class="product-details__section">
                <span class="product-details__label">
                  Description
                </span>
                <p>
                  ${esc(
                    p.description ||
                    "No additional description available."
                  )}
                </p>
              </div>

              ${
                p.sku
                  ? `
                    <div class="product-details__sku">
                      SKU: ${esc(p.sku)}
                    </div>
                  `
                  : ""
              }

              <div class="product-details__actions">

                <button
                  class="btn btn--primary"
                  data-action="add-to-cart"
                  data-id="${escAttr(p.id)}"
                  ${p.stock === 0 ? "disabled" : ""}
                >
                  Add to Cart
                </button>

                <button
                  class="btn btn--ghost"
                  data-action="toggle-favorite"
                  data-id="${escAttr(p.id)}"
                >
                  ${isFavorite(p.id) ? "♥ Saved" : "♡ Favorite"}
                </button>

                ${
                  waHref
                    ? `
                      <a
                        class="btn btn--ghost"
                        href="${escAttr(waHref)}"
                        target="_blank"
                        rel="noopener"
                      >
                        Order on WhatsApp
                      </a>
                    `
                    : `
                      <button
                        class="btn btn--ghost"
                        data-action="go"
                        data-route="contact"
                      >
                        Enquire Now
                      </button>
                    `
                }

              </div>

            </div>

          </div>

        </div>
      </section>
    </main>

    ${footerHtml()}
    ${floatingWhatsappHtml()}
  `;
}
function productModalHtml(p){
  if(!p) return "";
  const old=Number(p.oldPrice||0), price=Number(p.price||0), sale=old>price&&price>0;
  const wa=DB.siteContent.contact.whatsapp||"";
  const waHref=wa ? `${wa}${wa.includes("?")?"&":"?"}text=${encodeURIComponent(`Hi Shehshah Motors, I'm interested in ${p.name} (${p.car||"All Vehicles"}).`)}` : "";
  return `<div class="modal-backdrop" data-action="close-product-modal"><div class="product-modal" style="position:relative" onclick="event.stopPropagation()"><button class="product-modal__close" data-action="close-product-modal">×</button><div class="product-modal__grid"><div class="product-modal__image">${p.image?`<img src="${escAttr(p.image)}" alt="${escAttr(p.name)}">`:`<div class="ph">No Image</div>`}</div><div class="product-modal__body"><span class="eyebrow">${esc(p.brand||"Shehshah Motors")}</span><h2>${esc(p.name)}</h2><div class="product-modal__price">${money(price)}${sale?`<span class="product-modal__old">${money(old)}</span>`:""}</div><div class="product-results-meta" style="justify-content:flex-start"><span>${p.car==="ALL"?"Fits all vehicles":`Compatible with ${esc(p.car)}`}</span><span>${esc(p.category||"")}</span></div><p style="margin:20px 0;">${esc(p.description||"No additional description available.")}</p>${p.sku?`<p class="helptext">SKU: ${esc(p.sku)}</p>`:""}<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:24px"><button class="btn btn--primary" data-action="add-to-cart" data-id="${escAttr(p.id)}" ${p.stock===0?"disabled":""}>Add to Cart</button><button class="btn btn--ghost" data-action="toggle-favorite" data-id="${escAttr(p.id)}">${isFavorite(p.id)?"♥ Saved":"♡ Favorite"}</button>${waHref?`<a class="btn btn--ghost" href="${escAttr(waHref)}" target="_blank" rel="noopener">Order on WhatsApp</a>`:`<a class="btn btn--ghost" href="javascript:void(0)" data-action="go" data-route="contact">Enquire Now</a>`}<button class="btn btn--ghost" data-action="close-product-modal">Continue Shopping</button></div></div></div></div></div>`;
}
function favoritesHtml(){
  const products=favoriteProducts();
  return `${navHtml()}<main class="page-transition"><section class="section page-with-bg"><div class="wrap"><div class="favorite-page-head"><div><span class="eyebrow">Saved products</span><h1 style="font-size:clamp(2rem,4vw,3.4rem);">My Favorites</h1><p>Products you saved for later.</p></div><span class="badge">${products.length} saved</span></div>${products.length?`<div class="product-grid-pro">${products.map((p,i)=>renderProductCard(p,i)).join("")}</div>`:`<div class="empty-state"><h3>No favorites yet.</h3><p>Add products to your favorites and they will appear here.</p><button class="btn btn--primary" data-action="prod-all">Browse Products →</button></div>`}</div></section></main>${footerHtml()}${floatingWhatsappHtml()}`;
}
function cartHtml(){
  const items=cartProducts();
  const subtotal=items.reduce((sum,x)=>sum + Number(x.product.price||0)*x.qty,0);
  return `${navHtml()}<main class="page-transition"><section class="section page-with-bg"><div class="wrap"><div class="favorite-page-head"><div><span class="eyebrow">Online shopping</span><h1 style="font-size:clamp(2rem,4vw,3.4rem);">Shopping Cart</h1><p>Review your products before placing your order.</p></div><span class="badge">${cartCount()} item${cartCount()===1?"":"s"}</span></div>${items.length?`<div class="cart-layout"><div class="cart-list">${items.map(({product,qty})=>`
    <div class="cart-item">
      ${product.image?`<img class="cart-item__image" src="${escAttr(product.image)}" alt="${escAttr(product.name)}">`:`<div class="cart-item__image"></div>`}
      <div><div class="cart-item__name">${esc(product.name)}</div><div class="cart-item__meta">${esc(product.brand||product.category||"Automotive")} · ${product.car==="ALL"?"All Vehicles":esc(product.car||"")}</div><div class="cart-item__price">${money(Number(product.price||0)*qty)}</div><div class="qty-control"><button data-action="cart-qty" data-id="${escAttr(product.id)}" data-qty="${qty-1}" ${qty<=1?"disabled":""}>−</button><span>${qty}</span><button data-action="cart-qty" data-id="${escAttr(product.id)}" data-qty="${qty+1}">+</button></div></div>
      <div class="cart-item__controls"><button class="btn btn--danger btn--sm" data-action="remove-cart-item" data-id="${escAttr(product.id)}">Remove</button></div>
    </div>`).join("")}</div><aside class="cart-summary"><span class="eyebrow">Order Summary</span><h3>Cart Total</h3><div class="cart-summary__row"><span>Items</span><strong>${cartCount()}</strong></div><div class="cart-summary__row cart-summary__total"><span>Subtotal</span><strong>${money(subtotal)}</strong></div><p class="helptext" style="margin:18px 0;">Shipping and payment will be connected to the backend checkout in Phase 2.</p><button class="btn btn--primary btn--block" data-action="checkout">Proceed to Checkout</button><button class="btn btn--ghost btn--block" style="margin-top:10px;" data-action="clear-cart">Clear Cart</button></aside></div>`:`<div class="empty-state"><h3>Your cart is empty.</h3><p>Add products to your cart to start an order.</p><button class="btn btn--primary" data-action="prod-all">Start Shopping →</button></div>`}</div></section></main>${footerHtml()}${floatingWhatsappHtml()}`;
}

/* ================= SERVICES (user) ================= */
function servicesHtml(){
  let body = "";
  if(state.svcTab === "ppf"){
    body = `
      <button class="page-back" data-action="page-back">← Back</button>
      <div class="crumbs"><a data-action="svc-reset">Services</a> / PPF</div>
      <h2>${esc(DB.siteContent.services.ppfPageTitle)}</h2>
      <p>${esc(DB.siteContent.services.ppfPageDescription)}</p>
      ${DB.ppfEntries.length===0 ? `<div class="empty-state">No PPF details added yet.</div>` : `
      <div class="card-grid">${DB.ppfEntries.map(p=>`
        <div class="card">
          <div class="card__media">${p.image?`<img src="${p.image}" alt="${escAttr(p.car)}">`:`<div class="ph">No Image</div>`}</div>
          <div class="card__body">
            <h3>${esc(p.car)}</h3>
            <p class="card__desc">${esc(p.details||"")}</p>
          </div>
        </div>`).join("")}</div>`}
    `;
  } else if(state.svcTab === "mods"){
    const cats = DB.meta.modCategories || [];
    if(!state.svcModCategory){
      body = `
        <button class="page-back" data-action="page-back">← Back</button>
        <div class="crumbs"><a data-action="svc-reset">Services</a> / Modifications</div>
        <h2>${esc(DB.siteContent.services.modsTitle)}</h2>
        <p>${esc(DB.siteContent.services.modsPageDescription)}</p>
        <div class="car-pill-row">
          ${cats.map(c=>`<div class="car-pill" data-action="svc-pick-cat" data-cat="${escAttr(c)}">${esc(c)}</div>`).join("")}
        </div>
        ${cats.length===0 ? `<div class="empty-state" style="margin-top:20px;">No modification categories added yet.</div>` : ""}
      `;
    } else {
      const list = DB.modifications.filter(m=>m.category===state.svcModCategory);
      body = `
        <button class="page-back" data-action="page-back">← Back</button>
        <div class="crumbs"><a data-action="svc-reset">Services</a> / <a data-action="svc-tab" data-tab="mods">Modifications</a> / ${esc(state.svcModCategory)}</div>
        <h2>${esc(state.svcModCategory)}</h2>
        ${list.length===0 ? `<div class="empty-state">No modifications in this category yet.</div>` : `
        <div class="card-grid">${list.map(m=>`
          <div class="card">
            <div class="card__media">${m.image?`<img src="${m.image}" alt="${escAttr(m.name)}">`:`<div class="ph">No Image</div>`}</div>
            <div class="card__body">
              <h3>${esc(m.name)}</h3>
              <div class="card__foot"><span class="price">${money(m.price)}</span><span class="badge">${esc(m.category)}</span></div>
            </div>
          </div>`).join("")}</div>`}
      `;
    }
  } else {
    body = `
      <button class="page-back" data-action="page-back">← Back</button>
      <h2>${esc(DB.siteContent.services.pageTitle)}</h2>
      <p>${esc(DB.siteContent.services.pageDescription)}</p>
      <div class="cat-choice">
        <div class="cat-card" data-action="svc-tab" data-tab="ppf"><span class="num">${esc(DB.siteContent.services.serviceA)}</span><h3>${esc(DB.siteContent.services.ppfTitle)}</h3><p>${esc(DB.siteContent.services.ppfCardText)}</p></div>
        <div class="cat-card" data-action="svc-tab" data-tab="mods"><span class="num">${esc(DB.siteContent.services.serviceB)}</span><h3>${esc(DB.siteContent.services.modsTitle)}</h3><p>${esc(DB.siteContent.services.modsCardText)}</p></div>
      </div>
    `;
  }

  return `
  ${navHtml()}
  <section class="section page-with-bg page-bg-services" style="padding-top:50px;${pageBgStyle("services").replace(/^style="--page-bg-image:|";?$/g,"")}">
    <div class="wrap">${body}</div>
  </section>
  ${footerHtml()}
  `;
}
function aboutHtml(){
  return `
  ${navHtml()}
  <section class="section" style="padding-top:60px;">
    <div class="wrap about-grid">
      <div>
        <span class="eyebrow">${esc(DB.siteContent.about.eyebrow)}</span>
        <h1 style="font-size:clamp(2rem,4vw,3rem);">${esc(DB.siteContent.about.title)}</h1>
        <p style="margin-top:20px;">${esc(DB.siteContent.about.intro)}</p>
        <p>${esc(DB.siteContent.about.secondary)}</p>
      </div>
      <ul class="about-list">
        <li><b>Mission</b>&nbsp;— ${esc(DB.siteContent.about.mission)}</li>
        <li><b>Team</b>&nbsp;— ${esc(DB.siteContent.about.team)}</li>
        <li><b>Coverage</b>&nbsp;— ${esc(DB.siteContent.about.coverage)}</li>
        <li><b>Promise</b>&nbsp;— ${esc(DB.siteContent.about.promise)}</li>
      </ul>
    </div>
  </section>
  ${footerHtml()}
  `;
}

/* ================= CONTACT ================= */
function contactHtml(){
  return `
  ${navHtml()}
  <section class="section" style="padding-top:60px;">
    <div class="wrap contact-grid">
      <div>
        <span class="eyebrow">${esc(DB.siteContent.contact.eyebrow)}</span>
        <h2>${esc(DB.siteContent.contact.title)}</h2>
        <p>${esc(DB.siteContent.contact.description)}</p>
        <form data-form="contact">
          <div class="form-grid">
            <div class="field"><label>${esc(DB.siteContent.contact.formName)}</label><input type="text" name="name" required></div>
            <div class="field"><label>Phone / Email</label><input type="text" name="contact" required></div>
            <div class="field full"><label>${esc(DB.siteContent.contact.formMessage)}</label><textarea name="message" required></textarea></div>
          </div>
          <button class="btn btn--primary" type="submit">Send Message</button>
        </form>
      </div>
      <div class="contact-info-card">
        <h3>${esc(DB.siteContent.contact.detailsTitle)}</h3>
        <div class="row"><span>📍</span><span>${esc(DB.siteContent.contact.address)}</span></div>
        <div class="row"><span>📞</span><span>${esc(DB.siteContent.contact.phone)}</span></div>
        <div class="row"><span>✉️</span><span>${esc(DB.siteContent.contact.email)}</span></div>
        <div class="row"><span>🕒</span><span>${esc(DB.siteContent.contact.hours)}</span></div>
        <div class="social-row">
          ${DB.siteContent.contact.facebook ? `<a href="${escAttr(DB.siteContent.contact.facebook)}" target="_blank" rel="noopener" title="Facebook">FB</a>` : `<a href="javascript:void(0)" title="Facebook">FB</a>`}
          ${DB.siteContent.contact.instagram ? `<a href="${escAttr(DB.siteContent.contact.instagram)}" target="_blank" rel="noopener" title="Instagram">IG</a>` : `<a href="javascript:void(0)" title="Instagram">IG</a>`}
          ${DB.siteContent.contact.whatsapp ? `<a href="${escAttr(DB.siteContent.contact.whatsapp)}" target="_blank" rel="noopener" title="WhatsApp">WA</a>` : `<a href="javascript:void(0)" title="WhatsApp">WA</a>`}
        </div>
      </div>
    </div>
  </section>
  ${footerHtml()}
  `;
}

/* ================= ADMIN LOGIN ================= */
function loadAdminSession() {
  try {
    const raw = localStorage.getItem("sm_admin_session");
    if (!raw) return;
    const session = JSON.parse(raw);
    if (session?.email && session?.role === "admin") {
      state.isAdmin = true;
    }
  } catch (error) {
    console.error("Admin session restore failed:", error);
  }
}

function saveAdminSession(email) {
  localStorage.setItem(
    "sm_admin_session",
    JSON.stringify({
      email,
      role: "admin",
      savedAt: new Date().toISOString()
    })
  );
}

function clearAdminSession() {
  localStorage.removeItem("sm_admin_session");
}

function adminLoginHtml(){
  return `
  ${navHtml()}
  <div class="admin-login">
    <div class="login-card">
      <span class="eyebrow">Admin</span>
      <h2 style="margin-bottom:20px;">Sign in</h2>
      <form data-form="admin-login">
  <div class="field">
    <label>Email</label>
    <input type="email" name="email" value="${DEMO_ADMIN_EMAIL}" required autofocus>
  </div>

  <div class="field">
    <label>Password</label>
    <input type="password" name="password" value="${DEMO_ADMIN_PASSWORD}" required>
  </div>

  <button class="btn btn--primary btn--block" type="submit">
    Sign In
  </button>
</form>
      <p class="helptext" style="margin-top:16px;">Demo login: ${DEMO_ADMIN_EMAIL} / ${DEMO_ADMIN_PASSWORD}</p>
    </div>
  </div>
  ${footerHtml()}
  `;
}

/* ================= ADMIN SHELL ================= */
function adminHtml(){
  const sections = [["dashboard","Dashboard"],["products","Products"],["services","Services"],["messages","Messages"],["content","Website Content"],["media","Media"],["seo","SEO"],["settings","Settings"]];
  return `
  ${navHtml()}
  <div class="wrap" style="padding-top:24px;">
    <div class="admin-shell">
      <aside class="admin-side">
        ${sections.map(([k,l])=>`<a href="javascript:void(0)" data-action="admin-section" data-section="${k}" class="${state.adminSection===k?'active':''}">${l}</a>`).join("")}
        <a href="javascript:void(0)" data-action="admin-logout" style="color:var(--danger);margin-top:10px;">Log Out</a>
      </aside>
      <main class="admin-main">
        ${state.adminSection==="dashboard" ? adminDashboardHtml() : ""}
        ${state.adminSection==="products" ? adminProductsHtml() : ""}
        ${state.adminSection==="services" ? adminServicesHtml() : ""}
        ${state.adminSection==="messages" ? adminMessagesHtml() : ""}
        ${state.adminSection==="content" ? adminContentHtml() : ""}
        ${state.adminSection==="media" ? adminMediaHtml() : ""}
        ${state.adminSection==="seo" ? adminSeoHtml() : ""}
        ${state.adminSection==="settings" ? adminSettingsHtml() : ""}
      </main>
    </div>
  </div>
  ${footerHtml()}
  `;
}


/* ---- Admin: Dashboard ---- */
function adminDashboardHtml(){
  const unread = DB.messages.length;
  return `
    <div class="admin-head">
      <div>
        <span class="eyebrow">Control Center</span>
        <h2 style="margin:0;">Dashboard</h2>
      </div>
    </div>

    <div class="card-grid" style="margin-bottom:26px;">
      <div class="panel" style="margin:0;">
        <span class="eyebrow">Products</span>
        <h2 style="margin:0;">${DB.products.length}</h2>
        <p class="helptext">Products currently in the catalog.</p>
      </div>
      <div class="panel" style="margin:0;">
        <span class="eyebrow">Services</span>
        <h2 style="margin:0;">${DB.ppfEntries.length + DB.modifications.length}</h2>
        <p class="helptext">PPF entries and modifications.</p>
      </div>
      <div class="panel" style="margin:0;">
        <span class="eyebrow">Messages</span>
        <h2 style="margin:0;">${unread}</h2>
        <p class="helptext">Contact enquiries received.</p>
      </div>
    </div>

    <div class="panel">
      <h3>Quick Actions</h3>
      <div class="kicker-btn-row">
        <div class="kicker-btn" data-action="admin-section" data-section="products">
          <span class="num">01</span><h3>Add Product</h3><p>Manage products shown to customers.</p>
        </div>
        <div class="kicker-btn" data-action="admin-section" data-section="services">
          <span class="num">02</span><h3>Manage Services</h3><p>Manage PPF and modifications.</p>
        </div>
        <div class="kicker-btn" data-action="admin-section" data-section="messages">
          <span class="num">03</span><h3>View Messages</h3><p>Review customer enquiries.</p>
        </div>
      </div>
    </div>

    <div class="panel">
      <h3>Production Roadmap</h3>
      <p class="helptext" style="margin-top:6px;">
        The next implementation stage will replace the temporary browser storage and
        demo authentication with Supabase Auth, PostgreSQL and Storage. Until then,
        this dashboard is a frontend management shell only.
      </p>
    </div>
  `;
}

/* ---- Admin: Website Content ---- */
function adminContentHtml(){
  const c = DB.siteContent;
  return `
    <div class="admin-head">
      <div>
        <span class="eyebrow">CMS</span>
        <h2 style="margin:0;">Website Content</h2>
      </div>
      <span class="badge">Live content editor</span>
    </div>

    <div class="panel">
      <p class="helptext" style="margin-top:0;">
        Edit the text and business details shown on the public website. Changes are saved
        to the current site storage and appear on the customer pages after saving.
      </p>

      <div class="subtab-row">
        <button class="btn ${state.contentTab==="global"?"btn--primary":"btn--ghost"}" data-action="content-tab" data-tab="global">Global</button>
        <button class="btn ${state.contentTab==="home"?"btn--primary":"btn--ghost"}" data-action="content-tab" data-tab="home">Homepage</button>
        <button class="btn ${state.contentTab==="products"?"btn--primary":"btn--ghost"}" data-action="content-tab" data-tab="products">Products</button>
        <button class="btn ${state.contentTab==="services"?"btn--primary":"btn--ghost"}" data-action="content-tab" data-tab="services">Services</button>
        <button class="btn ${state.contentTab==="about"?"btn--primary":"btn--ghost"}" data-action="content-tab" data-tab="about">About Us</button>
        <button class="btn ${state.contentTab==="contact"?"btn--primary":"btn--ghost"}" data-action="content-tab" data-tab="contact">Contact</button>
      </div>

      ${state.contentTab==="global" ? `
      <form data-form="site-content-global">
        <div class="form-grid">
          <div class="field"><label>Brand Name</label><input type="text" name="brand" value="${escAttr(c.global.brand)}"></div>
          <div class="field"><label>Staff Login Label</label><input type="text" name="staffLogin" value="${escAttr(c.global.staffLogin)}"></div>
          <div class="field"><label>Home Navigation</label><input type="text" name="navHome" value="${escAttr(c.global.navHome)}"></div>
          <div class="field"><label>Products Navigation</label><input type="text" name="navProducts" value="${escAttr(c.global.navProducts)}"></div>
          <div class="field"><label>Services Navigation</label><input type="text" name="navServices" value="${escAttr(c.global.navServices)}"></div>
          <div class="field"><label>About Navigation</label><input type="text" name="navAbout" value="${escAttr(c.global.navAbout)}"></div>
          <div class="field"><label>Contact Navigation</label><input type="text" name="navContact" value="${escAttr(c.global.navContact)}"></div>
          <div class="field full"><label>Footer Copyright Text</label><input type="text" name="footerCopyright" value="${escAttr(c.global.footerCopyright)}"></div>
        </div>
        <div class="panel" style="margin-top:20px;">
          <h3>Page Background Images</h3>
          <p class="helptext" style="margin-top:6px;">
            Paste an image URL from the Media Library. Leave a field empty to remove that page background.
          </p>
          <div class="form-grid">
            <div class="field"><label>Homepage Background URL</label><input type="url" name="bgHome" value="${escAttr(c.backgrounds.home)}"></div>
            <div class="field"><label>Products Background URL</label><input type="url" name="bgProducts" value="${escAttr(c.backgrounds.products)}"></div>
            <div class="field"><label>Services Background URL</label><input type="url" name="bgServices" value="${escAttr(c.backgrounds.services)}"></div>
            <div class="field"><label>About Us Background URL</label><input type="url" name="bgAbout" value="${escAttr(c.backgrounds.about)}"></div>
            <div class="field"><label>Contact Us Background URL</label><input type="url" name="bgContact" value="${escAttr(c.backgrounds.contact)}"></div>
          </div>
        </div>
        <div class="form-grid">
        </div>
        <button class="btn btn--primary" type="submit">Save Global Content</button>
      </form>
      ` : ""}

      ${state.contentTab==="products" ? `
      <form data-form="site-content-products">
        <div class="form-grid">
          <div class="field"><label>Page Title</label><input type="text" name="pageTitle" value="${escAttr(c.products.pageTitle)}"></div>
          <div class="field"><label>All Products Label</label><input type="text" name="allProducts" value="${escAttr(c.products.allProducts)}"></div>
          <div class="field full"><label>Page Description</label><textarea name="pageDescription" rows="3">${esc(c.products.pageDescription)}</textarea></div>
          <div class="field full"><label>Car Category Description</label><textarea name="carDescription" rows="3">${esc(c.products.carDescription)}</textarea></div>
          <div class="field"><label>Exterior Title</label><input type="text" name="exteriorTitle" value="${escAttr(c.products.exteriorTitle)}"></div>
          <div class="field"><label>Exterior Description</label><textarea name="exteriorText" rows="3">${esc(c.products.exteriorText)}</textarea></div>
          <div class="field"><label>Interior Title</label><input type="text" name="interiorTitle" value="${escAttr(c.products.interiorTitle)}"></div>
          <div class="field"><label>Interior Description</label><textarea name="interiorText" rows="3">${esc(c.products.interiorText)}</textarea></div>
          <div class="field"><label>Breadcrumb Label</label><input type="text" name="breadcrumbProducts" value="${escAttr(c.products.breadcrumbProducts)}"></div>
          <div class="field"><label>All Products Heading</label><input type="text" name="allProductsHeading" value="${escAttr(c.products.allProductsHeading)}"></div>
        </div>
        <button class="btn btn--primary" type="submit">Save Product Page Content</button>
      </form>
      ` : ""}

      ${state.contentTab==="services" ? `
      <form data-form="site-content-services">
        <div class="form-grid">
          <div class="field"><label>Page Title</label><input type="text" name="pageTitle" value="${escAttr(c.services.pageTitle)}"></div>
          <div class="field full"><label>Page Description</label><textarea name="pageDescription" rows="3">${esc(c.services.pageDescription)}</textarea></div>
          <div class="field"><label>PPF Card Title</label><input type="text" name="ppfTitle" value="${escAttr(c.services.ppfTitle)}"></div>
          <div class="field"><label>PPF Card Description</label><textarea name="ppfCardText" rows="3">${esc(c.services.ppfCardText)}</textarea></div>
          <div class="field"><label>PPF Page Title</label><input type="text" name="ppfPageTitle" value="${escAttr(c.services.ppfPageTitle)}"></div>
          <div class="field"><label>PPF Page Description</label><textarea name="ppfPageDescription" rows="3">${esc(c.services.ppfPageDescription)}</textarea></div>
          <div class="field"><label>Modifications Title</label><input type="text" name="modsTitle" value="${escAttr(c.services.modsTitle)}"></div>
          <div class="field"><label>Modifications Card Description</label><textarea name="modsCardText" rows="3">${esc(c.services.modsCardText)}</textarea></div>
          <div class="field full"><label>Modifications Page Description</label><textarea name="modsPageDescription" rows="3">${esc(c.services.modsPageDescription)}</textarea></div>
          <div class="field"><label>Service Label A</label><input type="text" name="serviceA" value="${escAttr(c.services.serviceA)}"></div>
          <div class="field"><label>Service Label B</label><input type="text" name="serviceB" value="${escAttr(c.services.serviceB)}"></div>
        </div>
        <button class="btn btn--primary" type="submit">Save Services Content</button>
      </form>
      ` : ""}

      ${state.contentTab==="home" ? `
      <form data-form="site-content-home">
        <div class="form-grid">
          <div class="field full"><label>Hero Eyebrow</label><input type="text" name="eyebrow" value="${escAttr(c.home.eyebrow)}"></div>
          <div class="field full"><label>Hero Title</label><textarea name="title" rows="3">${esc(c.home.title)}</textarea></div>
          <div class="field full"><label>Hero Description</label><textarea name="description" rows="4">${esc(c.home.description)}</textarea></div>
          <div class="field full"><label>Hero Image URL</label><input type="url" name="heroImage" placeholder="Paste the Media Library image URL here" value="${escAttr(c.home.heroImage)}"></div>
          <div class="field"><label>Primary Button Text</label><input type="text" name="primaryCta" value="${escAttr(c.home.primaryCta)}"></div>
          <div class="field"><label>Secondary Button Text</label><input type="text" name="secondaryCta" value="${escAttr(c.home.secondaryCta)}"></div>
          <div class="field"><label>Job Card Label</label><input type="text" name="jobCardLabel" value="${escAttr(c.home.jobCardLabel)}"></div>
          <div class="field"><label>Parts Badge</label><input type="text" name="partsBadge" value="${escAttr(c.home.partsBadge)}"></div>
          <div class="field"><label>PPF Badge</label><input type="text" name="ppfBadge" value="${escAttr(c.home.ppfBadge)}"></div>
          <div class="field"><label>Modifications Badge</label><input type="text" name="modsBadge" value="${escAttr(c.home.modsBadge)}"></div>

          <div class="field"><label>Parts Spec Label</label><input type="text" name="specPartsLabel" value="${escAttr(c.home.specPartsLabel)}"></div>
          <div class="field"><label>Parts Spec Value</label><input type="text" name="specPartsValue" value="${escAttr(c.home.specPartsValue)}"></div>
          <div class="field"><label>PPF Spec Label</label><input type="text" name="specPpfLabel" value="${escAttr(c.home.specPpfLabel)}"></div>
          <div class="field"><label>PPF Spec Value</label><input type="text" name="specPpfValue" value="${escAttr(c.home.specPpfValue)}"></div>
          <div class="field"><label>Modifications Spec Label</label><input type="text" name="specModsLabel" value="${escAttr(c.home.specModsLabel)}"></div>
          <div class="field"><label>Modifications Spec Value</label><input type="text" name="specModsValue" value="${escAttr(c.home.specModsValue)}"></div>
          <div class="field"><label>Turnaround Spec Label</label><input type="text" name="specTurnaroundLabel" value="${escAttr(c.home.specTurnaroundLabel)}"></div>
          <div class="field"><label>Turnaround Spec Value</label><input type="text" name="specTurnaroundValue" value="${escAttr(c.home.specTurnaroundValue)}"></div>

          <div class="field"><label>Point 1 Number</label><input type="text" name="whyPoint1Label" value="${escAttr(c.home.whyPoint1Label)}"></div>
          <div class="field full"><label>Why Us — Point 1</label><input type="text" name="whyPoint1" value="${escAttr(c.home.whyPoint1)}"></div>
          <div class="field"><label>Point 2 Number</label><input type="text" name="whyPoint2Label" value="${escAttr(c.home.whyPoint2Label)}"></div>
          <div class="field full"><label>Why Us — Point 2</label><input type="text" name="whyPoint2" value="${escAttr(c.home.whyPoint2)}"></div>
          <div class="field"><label>Point 3 Number</label><input type="text" name="whyPoint3Label" value="${escAttr(c.home.whyPoint3Label)}"></div>
          <div class="field full"><label>Why Us — Point 3</label><input type="text" name="whyPoint3" value="${escAttr(c.home.whyPoint3)}"></div>
          <div class="field"><label>Point 4 Number</label><input type="text" name="whyPoint4Label" value="${escAttr(c.home.whyPoint4Label)}"></div>
          <div class="field full"><label>Why Us — Point 4</label><input type="text" name="whyPoint4" value="${escAttr(c.home.whyPoint4)}"></div>

          <div class="field full"><label>Final CTA Description</label><textarea name="finalCtaDescription" rows="3">${esc(c.home.finalCtaDescription)}</textarea></div>
        </div>
        <button class="btn btn--primary" type="submit">Save Homepage Content</button>
      </form>
      ` : ""}

      ${state.contentTab==="about" ? `
      <form data-form="site-content-about">
        <div class="form-grid">
          <div class="field full"><label>Eyebrow</label><input type="text" name="eyebrow" value="${escAttr(c.about.eyebrow)}"></div>
          <div class="field full"><label>Page Title</label><input type="text" name="title" value="${escAttr(c.about.title)}"></div>
          <div class="field full"><label>Main Introduction</label><textarea name="intro" rows="5">${esc(c.about.intro)}</textarea></div>
          <div class="field full"><label>Secondary Paragraph</label><textarea name="secondary" rows="3">${esc(c.about.secondary)}</textarea></div>
          <div class="field"><label>Mission</label><textarea name="mission" rows="3">${esc(c.about.mission)}</textarea></div>
          <div class="field"><label>Team</label><textarea name="team" rows="3">${esc(c.about.team)}</textarea></div>
          <div class="field"><label>Coverage</label><textarea name="coverage" rows="3">${esc(c.about.coverage)}</textarea></div>
          <div class="field"><label>Promise</label><textarea name="promise" rows="3">${esc(c.about.promise)}</textarea></div>
        </div>
        <button class="btn btn--primary" type="submit">Save About Content</button>
      </form>
      ` : ""}

      ${state.contentTab==="contact" ? `
      <form data-form="site-content-contact">
        <div class="form-grid">
          <div class="field"><label>Eyebrow</label><input type="text" name="eyebrow" value="${escAttr(c.contact.eyebrow)}"></div>
          <div class="field"><label>Page Title</label><input type="text" name="title" value="${escAttr(c.contact.title)}"></div>
          <div class="field full"><label>Contact Page Description</label><textarea name="description" rows="3">${esc(c.contact.description)}</textarea></div>
          <div class="field full"><label>Business Address</label><input type="text" name="address" value="${escAttr(c.contact.address)}"></div>
          <div class="field"><label>Phone</label><input type="text" name="phone" value="${escAttr(c.contact.phone)}"></div>
          <div class="field"><label>Email</label><input type="email" name="email" value="${escAttr(c.contact.email)}"></div>
          <div class="field full"><label>Business Hours</label><input type="text" name="hours" value="${escAttr(c.contact.hours)}"></div>
          <div class="field"><label>Facebook URL</label><input type="url" name="facebook" placeholder="https://facebook.com/..." value="${escAttr(c.contact.facebook)}"></div>
          <div class="field"><label>Instagram URL</label><input type="url" name="instagram" placeholder="https://instagram.com/..." value="${escAttr(c.contact.instagram)}"></div>
          <div class="field full"><label>WhatsApp Link</label><input type="url" name="whatsapp" placeholder="https://wa.me/..." value="${escAttr(c.contact.whatsapp)}"></div>
        </div>
        <button class="btn btn--primary" type="submit">Save Contact Content</button>
      </form>
      ` : ""}
    </div>
  `;
}

/* ---- Admin: Media ---- */
function adminMediaHtml(){
  const q = String(state.mediaSearch||"").trim().toLowerCase();
  const filter = state.mediaFilter || "all";
  const categories = [
    ["all","All Media"],["general","General"],["homepage","Homepage"],
    ["about","About"],["products","Products"],["services","Services"],["contact","Contact"]
  ];
  const list = DB.media.filter(m=>{
    const categoryMatch = filter==="all" || m.category===filter;
    const searchMatch = !q || `${m.name} ${m.category} ${m.type}`.toLowerCase().includes(q);
    return categoryMatch && searchMatch;
  });

  return `
    <div class="admin-head">
      <div>
        <span class="eyebrow">Asset Manager</span>
        <h2 style="margin:0;">Media Library</h2>
      </div>
      <span class="badge">${DB.media.length} file${DB.media.length===1?"":"s"}</span>
    </div>

    <div class="panel">
      <h3>Upload Media</h3>
      <p class="helptext" style="margin-top:6px;">
        Upload website images and organise them by where they are used.
      </p>
      <form data-form="media-upload">
        <div class="form-grid">
          <div class="field">
            <label>Media Name</label>
            <input type="text" name="name" placeholder="e.g. homepage-hero">
          </div>
          <div class="field">
            <label>Category</label>
            <select name="category">
              <option value="general">General</option>
              <option value="homepage">Homepage</option>
              <option value="about">About</option>
              <option value="products">Products</option>
              <option value="services">Services</option>
              <option value="contact">Contact</option>
            </select>
          </div>
          <div class="field full">
            <label>Image</label>
            <input type="file" name="file" accept="image/png,image/jpeg,image/webp,image/gif">
            <p class="helptext" style="margin-top:8px;">JPG, PNG, WebP or GIF.</p>
          </div>
        </div>
        <button class="btn btn--primary" type="submit">Upload Media</button>
      </form>
    </div>

    <div class="panel">
      <div class="admin-head" style="margin-bottom:16px;">
        <div>
          <h3 style="margin:0;">Library</h3>
          <p class="helptext" style="margin:8px 0 0;">Search, filter, preview or delete images.</p>
        </div>
        <input id="mediaSearch" type="search" placeholder="Search media..." value="${escAttr(state.mediaSearch||"")}" style="max-width:260px;">
      </div>

      <div class="subtab-row" style="flex-wrap:wrap;">
        ${categories.map(([key,label])=>`
          <button class="btn ${filter===key?"btn--primary":"btn--ghost"}" data-action="media-filter" data-filter="${key}">${label}</button>
        `).join("")}
      </div>

      ${list.length===0 ? `
        <div class="empty-state">
          <h3>${DB.media.length ? "No matching media" : "Media library is empty"}</h3>
          <p>${DB.media.length ? "Try another search or category." : "Upload your first image above."}</p>
        </div>
      ` : `
        <div class="media-grid">
          ${list.map(m=>`
            <article class="media-card">
              <div class="media-thumb">
                <img src="${m.url}" alt="${escAttr(m.name)}">
              </div>
              <div class="media-card__body">
                <h4>${esc(m.name)}</h4>
                <div class="media-meta">
                  <span class="badge">${esc(m.category)}</span>
                  <span>${esc(m.type || "image")}</span>
                </div>
                <div class="row-actions" style="margin-top:12px;">
                  <button class="btn btn--ghost btn--sm" data-action="media-copy" data-id="${m.id}">Copy URL</button>
                  <button class="btn btn--danger btn--sm" data-action="media-delete" data-id="${m.id}">Delete</button>
                </div>
              </div>
            </article>
          `).join("")}
        </div>
      `}
    </div>
  `;
}

/* ---- Admin: SEO ---- */
function adminSeoHtml(){
  return `
    <div class="admin-head"><h2 style="margin:0;">SEO</h2></div>
    <div class="panel">
      <h3>Search Engine Settings</h3>
      <p class="helptext" style="margin-top:6px;">
        Page titles, meta descriptions, canonical URLs and social sharing metadata will
        be managed here during the production SEO phase.
      </p>
      <button class="btn btn--ghost" type="button" disabled>SEO Manager — Coming Next</button>
    </div>
  `;
}

/* ---- Admin: Settings ---- */
function adminSettingsHtml(){
  return `
    <div class="admin-head"><h2 style="margin:0;">Settings</h2></div>
    <div class="panel">
      <h3>System Settings</h3>
      <p class="helptext" style="margin-top:6px;">
        Authentication, admin roles, business settings and security controls will be
        connected here after the production backend is added.
      </p>
      <button class="btn btn--ghost" type="button" disabled>Settings Manager — Coming Next</button>
    </div>
  `;
}

/* ---- Admin: Products ---- */
function productFitmentHtml(editing){
  const allVehicles=editing?.allVehicles===true || editing?.car==="ALL";
  const selectedBrands=productVehicleBrands(editing||{});
  const selectedFits=productVehicleFitments(editing||{});
  const modelOptions=vehicleModelOptionsForBrands(selectedBrands);
  return `
    <div class="panel" style="margin:18px 0 0;background:#11161b;border-color:var(--line);">
      <div class="admin-head" style="margin-bottom:12px;"><div><span class="eyebrow">Vehicle fitment</span><h3 style="margin:0;">Choose compatible vehicles</h3></div></div>
      <div class="checkline">
        <input type="checkbox" id="forAllVehicles" name="forAllVehicles" ${allVehicles?"checked":""}>
        <label for="forAllVehicles"><b>For all vehicles</b> — list this product under every vehicle</label>
      </div>
      <div id="fitmentFields" style="${allVehicles?'display:none;':''}">
        <div class="form-grid">
          <div class="field">
            <label>Vehicle Brands <span class="helptext">(select one or more)</span></label>
            <select name="vehicleBrands" id="vehicleBrands" multiple size="5">
              ${vehicleBrandCatalog().map(b=>`<option value="${escAttr(b.name)}" ${selectedBrands.includes(b.name)?"selected":""}>${esc(b.name)}</option>`).join("")}
            </select>
            <span class="helptext">Hold Ctrl/Cmd to select multiple brands.</span>
          </div>
          <div class="field">
            <label>Vehicle Models <span class="helptext">(from selected brands)</span></label>
            <select name="vehicleModels" id="vehicleModels" multiple size="5">
              ${modelOptions.length?modelOptions.map(x=>{const key=`${x.brand}|||${x.model}`;const selected=selectedFits.some(f=>f.brand===x.brand&&f.model===x.model);return `<option value="${escAttr(key)}" ${selected?'selected':''}>${esc(x.brand)} — ${esc(x.model)}</option>`}).join(''):'<option disabled>Select brand(s) first</option>'}
            </select>
            <span class="helptext">Only models belonging to the selected brand(s) appear here.</span>
          </div>
        </div>
      </div>
    </div>
  `;
}

function adminVehicleCatalogHtml(){
  const brands = vehicleBrandCatalog();

  return `<div class="panel" style="margin-bottom:18px"><div class="admin-head"><div><span class="eyebrow">Vehicle catalog</span><h3 style="margin:0">Manage Car Brands & Models</h3></div><span class="badge">${brands.length} brands</span></div><p class="helptext">These entries control the public <b>Shop by Car</b> menu. Add brands and their models here.</p><form data-form="vehicle-brand"><div class="form-grid"><div class="field"><label>Car Brand</label><input type="text" name="brandName" placeholder="e.g. Toyota" required></div><div class="field"><label>Models (comma separated)</label><input type="text" name="models" placeholder="Corolla, Yaris, Fortuner"></div></div><button class="btn btn--primary" type="submit">Add Brand & Models</button></form><div style="margin-top:18px;display:grid;gap:10px">${brands.length?brands.map(b=>`<div style="padding:15px;border:1px solid var(--line);border-radius:10px;background:#11161b"><div style="display:flex;justify-content:space-between;align-items:center"><strong>${esc(b.name)}</strong><button class="btn btn--danger btn--sm" data-action="delete-vehicle-brand" data-brand="${escAttr(b.name)}">Delete Brand</button></div><div style="display:flex;gap:7px;flex-wrap:wrap;margin-top:10px">${(b.models||[]).map(m=>`<span class="badge">${esc(m)} <button type="button" data-action="delete-vehicle-model" data-brand="${escAttr(b.name)}" data-model="${escAttr(m)}" style="border:0;background:none;color:#fff;cursor:pointer">×</button></span>`).join('')||'<span class="helptext">No models yet.</span>'}</div><form data-form="vehicle-model" style="display:flex;gap:8px;margin-top:12px"><input type="hidden" name="brand" value="${escAttr(b.name)}"><input type="text" name="model" placeholder="Add model" required style="flex:1"><button class="btn btn--ghost btn--sm" type="submit">Add Model</button></form></div>`).join(''):'<div class="empty-state">No brands added yet.</div>'}</div></div>`;}

function adminProductsHtml(){
  const editing=DB.products.find(p=>p.id===state.editingProductId);
  return `${adminVehicleCatalogHtml()}<div class="admin-head"><div><span class="eyebrow">Catalog manager</span><h2 style="margin:0;">Products</h2></div><span class="badge">${DB.products.length} total</span></div>
    <div class="panel"><h3>${editing?"Edit Product":"Add Product"}</h3><form data-form="product"><input type="hidden" name="id" value="${editing?editing.id:""}">
      <div class="form-grid"><div class="field"><label>Product Name</label><input type="text" name="name" required value="${editing?escAttr(editing.name):""}"></div><div class="field"><label>Brand</label><input type="text" name="brand" value="${editing?escAttr(editing.brand||""):""}" placeholder="e.g. Toyota, 3M"></div><div class="field"><label>SKU</label><input type="text" name="sku" value="${editing?escAttr(editing.sku||""):""}" placeholder="SM-001"></div><div class="field"><label>Price (PKR)</label><input type="number" name="price" min="0" required value="${editing?editing.price:""}"></div><div class="field"><label>Old Price (optional)</label><input type="number" name="oldPrice" min="0" value="${editing?editing.oldPrice||"":""}"></div><div class="field"><label>Stock</label><input type="number" name="stock" min="0" value="${editing&&editing.stock!==undefined?editing.stock:""}" placeholder="Leave blank for available"></div><div class="field full"><label>Description</label><textarea name="description" placeholder="Product details, fitment, features…">${editing?esc(editing.description||""):""}</textarea></div></div>
      ${productFitmentHtml(editing)}
      <div class="form-grid"><div class="field"><label>Category</label><select name="category" required><option value="">Select category…</option><option value="Exterior" ${editing&&editing.category==="Exterior"?"selected":""}>Exterior</option><option value="Interior" ${editing&&editing.category==="Interior"?"selected":""}>Interior</option><option value="Both" ${editing&&editing.category==="Both"?"selected":""}>Both</option></select></div><div class="field"><label>Badge</label><select name="badge"><option value="" ${!editing?.badge?"selected":""}>None</option><option value="New" ${editing?.badge==="New"?"selected":""}>New</option><option value="Best Seller" ${editing?.badge==="Best Seller"?"selected":""}>Best Seller</option><option value="Featured" ${editing?.badge==="Featured"?"selected":""}>Featured</option><option value="Sale" ${editing?.badge==="Sale"?"selected":""}>Sale</option></select></div><div class="field" style="justify-content:center"><label style="display:flex;gap:10px;align-items:center"><input type="checkbox" name="featured" ${editing?.featured?"checked":""}> Show on homepage as featured product</label></div></div>
      <div class="field field-file"><label>Product Image</label><input type="file" name="image" accept="image/*">${editing&&editing.image?`<img class="file-preview" src="${editing.image}">`:""}</div>
      <div style="display:flex;gap:10px;margin-top:10px"><button class="btn btn--primary" type="submit">${editing?"Save Changes":"Add Product"}</button>${editing?`<button class="btn btn--ghost" type="button" data-action="cancel-edit-product">Cancel</button>`:""}</div>
    </form></div>
    <div class="panel"><div class="admin-head" style="margin-bottom:14px"><h3 style="margin:0">Catalog</h3><input id="adminProductSearch" style="max-width:280px;background:#111;color:#fff;border:1px solid #333;padding:10px" placeholder="Search catalog…"></div>
    ${DB.products.length?`<div style="overflow:auto"><table class="admin-table"><thead><tr><th></th><th>Product</th><th>Vehicle</th><th>Category</th><th>Price</th><th>Stock</th><th>Featured</th><th></th></tr></thead><tbody>${DB.products.map(p=>`<tr data-product-row="${escAttr([p.name,p.brand,p.sku,p.car,p.vehicleBrand,p.vehicleModel,p.vehicleBrands,p.vehicleModels,p.category].join(" ").toLowerCase())}"><td>${p.image?`<img src="${escAttr(p.image)}">`:""}</td><td><strong>${esc(p.name)}</strong><div class="helptext">${esc(p.brand||"")} ${p.sku?`· ${esc(p.sku)}`:""}</div></td><td>${p.allVehicles===true||p.car==="ALL"?`<span class="badge">All Vehicles</span>`:esc(productVehicleFitments(p).map(x=>`${x.brand} — ${x.model}`).join(', ')||'—')}</td><td><span class="badge">${esc(p.category)}</span></td><td>${money(p.price)}</td><td>${p.stock===0?"Out":p.stock??"—"}</td><td>${p.featured?"Yes":"—"}</td><td class="row-actions"><button class="btn btn--ghost btn--sm" data-action="edit-product" data-id="${p.id}">Edit</button><button class="btn btn--danger btn--sm" data-action="delete-product" data-id="${p.id}">Delete</button></td></tr>`).join("")}</tbody></table></div>`:`<div class="empty-state">No products added yet.</div>`}</div>`;
}
/* ---- Admin: Services ---- */
function adminServicesHtml(){
  return `
    <div class="admin-head"><h2 style="margin:0;">Manage Services</h2></div>
    <div class="kicker-btn-row">
      <div class="kicker-btn ${state.adminSvcTab==='ppf'?'active':''}" data-action="admin-svc-tab" data-tab="ppf">
        <span class="num">SERVICE / A</span><h3>PPF</h3><p style="margin:6px 0 0;">Add PPF details per car.</p>
      </div>
      <div class="kicker-btn ${state.adminSvcTab==='mods'?'active':''}" data-action="admin-svc-tab" data-tab="mods">
        <span class="num">SERVICE / B</span><h3>Modifications</h3><p style="margin:6px 0 0;">Add modification products by category.</p>
      </div>
    </div>
    ${state.adminSvcTab==="ppf" ? adminPpfHtml() : adminModsHtml()}
  `;
}

function adminPpfHtml(){
  const editing = DB.ppfEntries.find(p=>p.id===state.editingPpfId);
  const cars = DB.meta.cars || [];
  const showNewInput = cars.length === 0 || state.newCarMode;
  return `
    <div class="panel">
      <h3>${editing?"Edit PPF Entry":"Add PPF Details"}</h3>
      <form data-form="ppf">
        <input type="hidden" name="id" value="${editing?editing.id:""}">
        <div class="field">
          <label>Car</label>
          ${showNewInput ? `
            <input type="text" name="carNew" placeholder="Enter a new car name" value="${cars.length===0?escAttr(editing?editing.car:""):""}">
            ${cars.length>0?`<span class="helptext" style="margin-top:6px;"><a href="javascript:void(0)" data-action="cancel-new-car" style="color:var(--accent);">← choose existing car instead</a></span>`:""}
          `:`
            <select name="carSelect" data-action="car-select-change">
              <option value="">Select a car…</option>
              ${cars.map(c=>`<option value="${escAttr(c)}" ${editing&&editing.car===c?"selected":""}>${esc(c)}</option>`).join("")}
              <option value="__new__">+ Enter new car</option>
            </select>
          `}
        </div>
        <div class="field"><label>PPF Details</label><textarea name="details">${editing?esc(editing.details||""):""}</textarea></div>
        <div class="field field-file">
          <label>Image</label>
          <input type="file" name="image" accept="image/*">
          ${editing&&editing.image?`<img class="file-preview" src="${editing.image}">`:""}
        </div>
        <div style="display:flex;gap:10px;margin-top:10px;">
          <button class="btn btn--primary" type="submit">${editing?"Save Changes":"Add PPF Details"}</button>
          ${editing?`<button class="btn btn--ghost" type="button" data-action="cancel-edit-ppf">Cancel</button>`:""}
        </div>
      </form>
    </div>
    <div class="panel">
      <h3>PPF Entries (${DB.ppfEntries.length})</h3>
      ${DB.ppfEntries.length===0?`<div class="empty-state">No PPF entries yet.</div>`:`
      <table class="admin-table">
        <thead><tr><th></th><th>Car</th><th>Details</th><th></th></tr></thead>
        <tbody>
          ${DB.ppfEntries.map(p=>`
            <tr>
              <td>${p.image?`<img src="${p.image}">`:""}</td>
              <td>${esc(p.car)}</td>
              <td style="max-width:320px;">${esc((p.details||"").slice(0,90))}${(p.details||"").length>90?"…":""}</td>
              <td class="row-actions">
                <button class="btn btn--ghost btn--sm" data-action="edit-ppf" data-id="${p.id}">Edit</button>
                <button class="btn btn--danger btn--sm" data-action="delete-ppf" data-id="${p.id}">Delete</button>
              </td>
            </tr>`).join("")}
        </tbody>
      </table>`}
    </div>
  `;
}

function adminModsHtml(){
  const editing = DB.modifications.find(m=>m.id===state.editingModId);
  const cats = DB.meta.modCategories || [];
  const showNewInput = cats.length === 0 || state.newCatMode;
  return `
    <div class="panel">
      <h3>${editing?"Edit Modification":"Add Modification"}</h3>
      <form data-form="mod">
        <input type="hidden" name="id" value="${editing?editing.id:""}">
        <div class="form-grid">
          <div class="field"><label>Name</label><input type="text" name="name" required value="${editing?escAttr(editing.name):""}"></div>
          <div class="field"><label>Price (PKR)</label><input type="number" name="price" min="0" required value="${editing?editing.price:""}"></div>
        </div>
        <div class="field">
          <label>Category</label>
          ${showNewInput ? `
            <input type="text" name="catNew" placeholder="Enter a new category" value="${cats.length===0?escAttr(editing?editing.category:""):""}">
            ${cats.length>0?`<span class="helptext" style="margin-top:6px;"><a href="javascript:void(0)" data-action="cancel-new-cat" style="color:var(--accent);">← choose existing category instead</a></span>`:""}
          `:`
            <select name="catSelect" data-action="cat-select-change">
              <option value="">Select category…</option>
              ${cats.map(c=>`<option value="${escAttr(c)}" ${editing&&editing.category===c?"selected":""}>${esc(c)}</option>`).join("")}
              <option value="__new__">+ Enter new category</option>
            </select>
          `}
        </div>
        <div class="field field-file">
          <label>Image</label>
          <input type="file" name="image" accept="image/*">
          ${editing&&editing.image?`<img class="file-preview" src="${editing.image}">`:""}
        </div>
        <div style="display:flex;gap:10px;margin-top:10px;">
          <button class="btn btn--primary" type="submit">${editing?"Save Changes":"Add Modification"}</button>
          ${editing?`<button class="btn btn--ghost" type="button" data-action="cancel-edit-mod">Cancel</button>`:""}
        </div>
      </form>
    </div>
    <div class="panel">
      <h3>Modifications (${DB.modifications.length})</h3>
      ${DB.modifications.length===0?`<div class="empty-state">No modifications yet.</div>`:`
      <table class="admin-table">
        <thead><tr><th></th><th>Name</th><th>Category</th><th>Price</th><th></th></tr></thead>
        <tbody>
          ${DB.modifications.map(m=>`
            <tr>
              <td>${m.image?`<img src="${m.image}">`:""}</td>
              <td>${esc(m.name)}</td>
              <td><span class="badge">${esc(m.category)}</span></td>
              <td>${money(m.price)}</td>
              <td class="row-actions">
                <button class="btn btn--ghost btn--sm" data-action="edit-mod" data-id="${m.id}">Edit</button>
                <button class="btn btn--danger btn--sm" data-action="delete-mod" data-id="${m.id}">Delete</button>
              </td>
            </tr>`).join("")}
        </tbody>
      </table>`}
    </div>
  `;
}

function adminMessagesHtml(){
  return `
    <div class="admin-head"><h2 style="margin:0;">Contact Messages</h2></div>
    <div class="panel">
      ${DB.messages.length===0?`<div class="empty-state">No messages yet.</div>`:`
      <table class="admin-table">
        <thead><tr><th>Name</th><th>Contact</th><th>Message</th><th>Date</th></tr></thead>
        <tbody>
          ${DB.messages.slice().reverse().map(m=>`
            <tr>
              <td>${esc(m.name)}</td>
              <td>${esc(m.contact)}</td>
              <td style="max-width:320px;">${esc(m.message)}</td>
              <td style="font-family:var(--mono);font-size:.75rem;">${new Date(m.date).toLocaleString()}</td>
            </tr>`).join("")}
        </tbody>
      </table>`}
    </div>
  `;
}

/* ---------------- util: escaping ---------------- */
function esc(s){ return String(s??"").replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function escAttr(s){ return esc(s); }

/* ---------------- render ---------------- */
function render(){
  const app = document.getElementById("app");
  let html = "";
  if(state.route === "admin-login") html = adminLoginHtml();
  else if(state.route === "favorites") html = favoritesHtml();
  else if(state.route === "cart") html = cartHtml();
  else if(state.route === "admin"){
    html = state.isAdmin ? adminHtml() : adminLoginHtml();
  }
  else if(state.route === "products") html = productsHtml();
else if(state.route === "product-detail") {
  html = productDetailsHtml(
    DB.products.find(p => p.id === state.selectedProductId)
  );
}
else if(state.route === "services") html = servicesHtml();
  else if(state.route === "about") html = aboutHtml();
  else if(state.route === "contact") html = contactHtml();
  else html = homeHtml();
  app.innerHTML = html;
  initRevealAnimations();
}

function initRevealAnimations(){
  const items=document.querySelectorAll(".reveal");
  if(!items.length) return;
  if(!("IntersectionObserver" in window)){ items.forEach(el=>el.classList.add("is-visible")); return; }
  const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("is-visible");observer.unobserve(entry.target);}})},{threshold:.12});
  items.forEach(el=>observer.observe(el));
}

/* ---------------- event delegation ---------------- */
/* Shop by Car: keep the model panel open briefly while the pointer moves from a brand to its model list. */
const shopModelCloseTimers = new WeakMap();
document.addEventListener("pointerenter", (e)=>{
  const wrap=e.target.closest?.(".shop-menu__brand-wrap");
  const models=e.target.closest?.(".shop-menu__models");
  if(wrap){
    const timer=shopModelCloseTimers.get(wrap);
    if(timer) clearTimeout(timer);
    wrap.classList.add("is-open");
  }
  if(models){
    const wrap=models.closest(".shop-menu__brand-wrap");
    if(wrap){
      const timer=shopModelCloseTimers.get(wrap);
      if(timer) clearTimeout(timer);
      wrap.classList.add("is-open");
    }
  }
}, true);
document.addEventListener("pointerleave", (e)=>{
  const wrap=e.target.closest?.(".shop-menu__brand-wrap");
  if(!wrap || !wrap.contains(e.relatedTarget)) return;
}, true);
document.addEventListener("pointerout", (e)=>{
  const wrap=e.target.closest?.(".shop-menu__brand-wrap");
  if(!wrap) return;
  const to=e.relatedTarget;
  if(to && wrap.contains(to)) return;
  const timer=setTimeout(()=>{
    if(!wrap.matches(":hover")) wrap.classList.remove("is-open");
  }, 350);
  shopModelCloseTimers.set(wrap,timer);
});

document.addEventListener("click", async (e)=>{
  const t = e.target.closest("[data-action]");
  if(!t) return;
  const action = t.dataset.action;

  if(action==="go"){ state.searchQuery=""; go(t.dataset.route); return; }
  if(action==="toggle-nav"){ state.navOpen = !state.navOpen; render(); return; }
  if(action === "toggle-theme") {
  toggleTheme();
  render();
  return;
}
  if(action==="page-back"){

  if(state.route==="product-detail"){
    go(state.productReturnRoute || "products");
    return;
  }

  if(state.route==="products"){
      if(state.prodCategory){ go("products", {prodCar:state.prodCar, prodCategory:null, prodViewAll:false});
      } else if(state.prodModel){ go("products", {prodBrand:state.prodBrand,prodModel:null,prodCar:null,prodCategory:null,prodViewAll:false});
      } else if(state.prodBrand){ go("products", {prodBrand:null,prodModel:null,prodCar:null,prodCategory:null,prodViewAll:false});
      } else if(state.prodCar){ go("products", {prodCar:null,prodCategory:null,prodViewAll:false});
      } else if(state.prodViewAll){
        go("products", {prodCar:null, prodCategory:null, prodViewAll:false});
      } else {
        go("home");
      }
    } else if(state.route==="services"){
      if(state.svcModCategory){
        go("services", {svcTab:"mods", svcModCategory:null});
      } else if(state.svcTab){
        go("services", {svcTab:null, svcModCategory:null});
      } else {
        go("home");
      }
    } else {
      go("home");
    }
    return;
  }

  if(action==="search-result"){
    const box=document.getElementById("searchResults");
    const result=box?._results?.[Number(t.dataset.index)];
    if(!result) return;
    state.searchQuery="";
    if(result.action==="product") go("products", {prodCar:result.car==="ALL"?null:result.car, prodCategory:result.category, prodViewAll:result.car==="ALL"});
    else if(result.action==="mod") go("services", {svcTab:"mods", svcModCategory:result.category});
    else if(result.action==="ppf") go("services", {svcTab:"ppf", svcModCategory:null});
    else go(result.route);
    return;
  }

  if(action==="prod-reset"){ go("products", {prodCar:null,prodBrand:null,prodModel:null,prodCategory:null,prodViewAll:false}); return; }
  if(action==="prod-all"){ go("products", {prodCar:null,prodBrand:null,prodModel:null,prodCategory:null,prodViewAll:true}); return; }
  if(action==="prod-pick-brand"||action==="shop-brand"){ go("products", {prodBrand:t.dataset.brand,prodModel:null,prodCar:null,prodCategory:null,prodViewAll:false}); return; }
  if(action==="prod-pick-model"){ go("products", {prodBrand:t.dataset.brand,prodModel:t.dataset.model,prodCar:null,prodCategory:null,prodViewAll:false}); return; }
  if(action==="shop-menu-focus"){ return; }
  if(action==="prod-pick-car"){ go("products", {prodCar:t.dataset.car,prodBrand:null,prodModel:null,prodCategory:null,prodViewAll:false}); return; }
  if(action==="prod-pick-cat"){ go("products", {prodCategory:t.dataset.cat}); return; }
  if(action==="product-detail"){
  state.selectedProductId = t.dataset.id;
  state.productReturnRoute = state.route;
  go("product-detail");
  return;
}
  if(action==="toggle-favorite"){ e.stopPropagation(); toggleFavorite(t.dataset.id); document.querySelector(".modal-backdrop")?.remove(); state.selectedProductId=null; return; }
  if(action==="add-to-cart"){ e.stopPropagation(); addToCart(t.dataset.id,1); document.querySelector(".modal-backdrop")?.remove(); state.selectedProductId=null; return; }
  if(action==="remove-cart-item"){ removeFromCart(t.dataset.id); return; }
  if(action==="cart-qty"){ updateCartQty(t.dataset.id, Number(t.dataset.qty)); return; }
  if(action==="clear-cart"){ state.cart=[]; saveShopState(); showToast("Cart cleared."); render(); return; }
  if(action==="checkout"){ showToast("Checkout will be connected to the backend in Phase 2."); return; }
  if(action==="close-product-modal"){ document.querySelector(".modal-backdrop")?.remove(); state.selectedProductId=null; return; }

  if(action==="svc-reset"){ go("services", {svcTab:null, svcModCategory:null}); return; }
  if(action==="svc-tab"){ go("services", {svcTab:t.dataset.tab, svcModCategory:null}); return; }
  if(action==="svc-pick-cat"){ go("services", {svcModCategory:t.dataset.cat}); return; }

  if(action==="delete-vehicle-brand"){const brand=t.dataset.brand;if(!confirm(`Delete ${brand} and all its models? Products will remain stored.`))return;DB.meta.carBrands=(DB.meta.carBrands||[]).filter(b=>b.name!==brand);await saveMeta();showToast("Vehicle brand deleted.");render();return;}
  if(action==="delete-vehicle-model"){const b=(DB.meta.carBrands||[]).find(x=>x.name===t.dataset.brand);if(!b)return;b.models=(b.models||[]).filter(m=>m!==t.dataset.model);await saveMeta();showToast("Car model deleted.");render();return;}

  if(action==="content-tab"){ state.contentTab=t.dataset.tab; render(); return; }

  if(action==="media-filter"){
    state.mediaFilter=t.dataset.filter;
    render();
    return;
  }
  if(action==="media-delete"){
    if(!confirm("Delete this media item?")) return;
    DB.media = DB.media.filter(m=>m.id!==t.dataset.id);
    await saveMedia();
    render();
    showToast("Media deleted.");
    return;
  }
  if(action==="media-copy"){
    const item=DB.media.find(m=>m.id===t.dataset.id);
    if(!item) return;

    // Clipboard API can fail on local HTML files or non-secure contexts.
    // Use a fallback textarea so Copy URL still works during development.
    try{
      if(navigator.clipboard && window.isSecureContext){
        await navigator.clipboard.writeText(item.url);
      }else{
        const ta=document.createElement("textarea");
        ta.value=item.url;
        ta.setAttribute("readonly","");
        ta.style.position="fixed";
        ta.style.left="-9999px";
        document.body.appendChild(ta);
        ta.select();
        ta.setSelectionRange(0, ta.value.length);
        const copied=document.execCommand("copy");
        ta.remove();
        if(!copied) throw new Error("fallback copy failed");
      }
      showToast("Image URL copied.");
    }catch(e){
      // Last-resort: show the URL so it can be manually copied.
      const itemUrl = item.url;
      window.prompt("Copy this image URL:", itemUrl);
    }
    return;
  }



  if(action==="admin-section"){ state.adminSection=t.dataset.section; state.editingProductId=null; state.editingModId=null; state.editingPpfId=null; state.newCarMode=false; state.newCatMode=false; render(); return; }
  if(action==="admin-svc-tab"){ state.adminSvcTab=t.dataset.tab; state.editingModId=null; state.editingPpfId=null; state.newCarMode=false; state.newCatMode=false; render(); return; }
  if(action==="admin-logout"){ state.isAdmin=false; clearAdminSession(); go("home"); return; }

  if(action==="cancel-new-cat"){ state.newCatMode=false; render(); return; }

  if(action==="edit-product"){ state.editingProductId=t.dataset.id; state.newCarMode=false; render(); window.scrollTo({top:300}); return; }
  if(action==="cancel-edit-product"){ state.editingProductId=null; render(); return; }
  if(action==="delete-product"){

  if(!confirm("Delete this product?")) return;

  const productId = t.dataset.id;

  const product = DB.products.find(
  p => p.id === productId
);

  try {

  /* Delete actual image from Supabase Storage */

if (product && product.image) {

  await deleteProductImage(
    product.image
  );

}

    /* Delete vehicle fitments first */

    const { error: fitmentError } =
      await supabaseClient
        .from("product_fitments")
        .delete()
        .eq("product_id", productId);

    if (fitmentError) throw fitmentError;


    /* Delete product images */

    const { error: imageError } =
      await supabaseClient
        .from("product_images")
        .delete()
        .eq("product_id", productId);

    if (imageError) throw imageError;


    /* Delete the actual product */

    const { error: productError } =
      await supabaseClient
        .from("products")
        .delete()
        .eq("id", productId);

    if (productError) throw productError;


    /* Remove from browser data */

    DB.products = DB.products.filter(
      p => p.id !== productId
    );

    render();

    showToast("Product deleted successfully.");

  } catch (error) {

    console.error(
      "Product delete error:",
      error
    );

    showToast(
      "Could not delete product: " +
      error.message,
      true
    );

  }

  return;
}

  if(action==="edit-ppf"){ state.editingPpfId=t.dataset.id; state.newCarMode=false; render(); window.scrollTo({top:300}); return; }
  if(action==="cancel-edit-ppf"){ state.editingPpfId=null; render(); return; }
  if(action==="delete-ppf"){
    if(!confirm("Delete this PPF entry?")) return;
    DB.ppfEntries = DB.ppfEntries.filter(p=>p.id!==t.dataset.id);
    await savePpf(); render(); showToast("PPF entry deleted.");
    return;
  }

  if(action==="edit-mod"){ state.editingModId=t.dataset.id; state.newCatMode=false; render(); window.scrollTo({top:300}); return; }
  if(action==="cancel-edit-mod"){ state.editingModId=null; render(); return; }
  if(action==="delete-mod"){
    if(!confirm("Delete this modification?")) return;
    DB.modifications = DB.modifications.filter(m=>m.id!==t.dataset.id);
    await saveMods(); render(); showToast("Modification deleted.");
    return;
  }
});

document.addEventListener("input", (e)=>{
  if(e.target && e.target.id==="siteSearch") renderSearchResults();
  if(e.target && e.target.id==="productSearch"){ state.productSearch=e.target.value; clearTimeout(window.__productTimer); window.__productTimer=setTimeout(()=>render(),180); }
  if(e.target && e.target.id==="adminProductSearch"){
    const q=e.target.value.toLowerCase(); document.querySelectorAll("[data-product-row]").forEach(r=>r.style.display=r.dataset.productRow.includes(q)?"":"none");
  }
});

document.addEventListener("keydown", (e)=>{
  if(e.key==="Escape" && e.target && e.target.id==="siteSearch"){
    e.target.value=""; state.searchQuery="";
    const box=document.getElementById("searchResults");
    if(box) box.classList.remove("open");
  }
});

document.addEventListener("click", (e)=>{
  if(e.target.closest(".nav__search")) return;
  const box=document.getElementById("searchResults");
  if(box) box.classList.remove("open");
});

document.addEventListener("change", (e)=>{
  if(e.target.id==="productCategoryFilter"){ state.productCategoryFilter=e.target.value; render(); return; }
  if(e.target.id==="productSort"){ state.productSort=e.target.value; render(); return; }
  if(e.target.name==="forAllVehicles"){
    const wrap=document.getElementById("fitmentFields");
    if(wrap) wrap.style.display=e.target.checked?"none":"";
    return;
  }
  if(e.target.name==="vehicleBrands"){
    const form=e.target.closest('form[data-form="product"]');
    const modelSelect=form?.querySelector('select[name="vehicleModels"]');
    if(!modelSelect) return;
    const selectedBrands=[...e.target.selectedOptions].map(o=>o.value).filter(Boolean);
    const currentlySelected=[...modelSelect.selectedOptions].map(o=>o.value);
    const options=vehicleModelOptionsForBrands(selectedBrands);
    modelSelect.innerHTML=options.length?options.map(x=>{const key=`${x.brand}|||${x.model}`;return `<option value="${escAttr(key)}" ${currentlySelected.includes(key)?"selected":""}>${esc(x.brand)} — ${esc(x.model)}</option>`}).join(''):'<option disabled>Select brand(s) first</option>';
    return;
  }
  if(e.target.name==="vehicleModels") return;
  if(e.target.name==="catSelect"){
    if(e.target.value==="__new__"){
      // Preserve the modification form when switching to a new category.
      state.newCatMode = true;
      const form = e.target.closest("form");
      const current = {
        name: form?.querySelector('[name="name"]')?.value || "",
        price: form?.querySelector('[name="price"]')?.value || ""
      };
      render();
      const nextForm = document.querySelector('form[data-form="mod"]');
      if(nextForm){
        const name = nextForm.querySelector('[name="name"]');
        const price = nextForm.querySelector('[name="price"]');
        if(name) name.value = current.name;
        if(price) price.value = current.price;
      }
    }
  }
});

document.addEventListener("input", (e)=>{
  if(e.target.id==="mediaSearch"){
    state.mediaSearch=e.target.value;
    clearTimeout(window.__mediaSearchTimer);
    window.__mediaSearchTimer=setTimeout(()=>render(), 150);
  }
});

document.addEventListener("submit", async (e)=>{
  const form = e.target.closest("[data-form]");
  if(!form) return;
  e.preventDefault();
  const type = form.dataset.form;
  const fd = new FormData(form);

  if(type==="media-upload"){
    const file=fd.get("file");
    if(!file || !file.size){
      showToast("Please choose an image.", true);
      return;
    }
    if(!file.type.startsWith("image/")){
      showToast("Only image files are allowed.", true);
      return;
    }

    const name=(String(fd.get("name")||"").trim() || file.name.replace(/\.[^.]+$/,""));
    const category=String(fd.get("category")||"general");
    const url=await fileToCompressedDataURL(file);

    if(!url){
      showToast("The image could not be processed.", true);
      return;
    }

    DB.media.unshift({
      id:uid(),
      name,
      category,
      type:file.type,
      size:file.size,
      url,
      createdAt:new Date().toISOString()
    });

    await saveMedia();
    state.mediaFilter=category;
    state.mediaSearch="";
    render();
    showToast("Media uploaded.");
    return;
  }

  if(type === "admin-login") {

  const email = String(fd.get("email") || "").trim();
  const password = String(fd.get("password") || "");

  const isDemoAdmin =
    email.toLowerCase() === DEMO_ADMIN_EMAIL.toLowerCase() &&
    password === DEMO_ADMIN_PASSWORD;

  if (isDemoAdmin) {
    state.isAdmin = true;
    saveAdminSession(email);
    go("admin", {
      adminSection: "dashboard"
    });
    showToast("Successfully signed in.");
    return;
  }

  if (!supabaseClient || !supabaseClient.auth) {
    showToast(
      "Supabase auth is unavailable. Use the demo admin login shown below.",
      true
    );
    return;
  }

  try {

    const { data, error } =
      await supabaseClient.auth.signInWithPassword({
        email,
        password
      });

    if (error) {
      console.error("Login error:", error);
      showToast(error.message, true);
      return;
    }

    const { data: profile, error: profileError } =
      await supabaseClient
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .single();

    if (profileError) {
      console.error("Profile error:", profileError);
      await supabaseClient.auth.signOut();
      showToast("Admin profile not found.", true);
      return;
    }

    if (profile.role !== "admin") {
      await supabaseClient.auth.signOut();
      showToast("You are not authorized as an admin.", true);
      return;
    }

    state.isAdmin = true;
    saveAdminSession(email);

    go("admin", {
      adminSection: "dashboard"
    });

    showToast("Successfully signed in.");

  } catch (err) {

    console.error("Unexpected login error:", err);

    showToast(
      "Login failed. Check the browser console.",
      true
    );

  }

  return;
}

  if(type==="contact"){
    DB.messages.push({ id:uid(), name:fd.get("name"), contact:fd.get("contact"), message:fd.get("message"), date:Date.now() });
    await saveMessages();
    form.reset();
    showToast("Message sent — we'll be in touch!");
    return;
  }

  if(type==="site-content-global"){
    DB.siteContent.global = {
      brand:String(fd.get("brand")||"").trim(), staffLogin:String(fd.get("staffLogin")||"").trim(),
      navHome:String(fd.get("navHome")||"").trim(), navProducts:String(fd.get("navProducts")||"").trim(),
      navServices:String(fd.get("navServices")||"").trim(), navAbout:String(fd.get("navAbout")||"").trim(),
      navContact:String(fd.get("navContact")||"").trim(), footerCopyright:String(fd.get("footerCopyright")||"").trim()
    };
    DB.siteContent.backgrounds = {
      home:String(fd.get("bgHome")||"").trim(),
      products:String(fd.get("bgProducts")||"").trim(),
      services:String(fd.get("bgServices")||"").trim(),
      about:String(fd.get("bgAbout")||"").trim(),
      contact:String(fd.get("bgContact")||"").trim()
    };
    await saveSiteContent(); showToast("Global content saved."); render(); return;
  }

  if(type==="site-content-products"){
    DB.siteContent.products = {
      pageTitle:String(fd.get("pageTitle")||"").trim(), pageDescription:String(fd.get("pageDescription")||"").trim(),
      allProducts:String(fd.get("allProducts")||"").trim(), carDescription:String(fd.get("carDescription")||"").trim(),
      exteriorTitle:String(fd.get("exteriorTitle")||"").trim(), exteriorText:String(fd.get("exteriorText")||"").trim(),
      interiorTitle:String(fd.get("interiorTitle")||"").trim(), interiorText:String(fd.get("interiorText")||"").trim(),
      breadcrumbProducts:String(fd.get("breadcrumbProducts")||"").trim(), allProductsHeading:String(fd.get("allProductsHeading")||"").trim()
    };
    await saveSiteContent(); showToast("Product page content saved."); render(); return;
  }

  if(type==="site-content-services"){
    DB.siteContent.services = {
      pageTitle:String(fd.get("pageTitle")||"").trim(), pageDescription:String(fd.get("pageDescription")||"").trim(),
      ppfTitle:String(fd.get("ppfTitle")||"").trim(), ppfCardText:String(fd.get("ppfCardText")||"").trim(),
      ppfPageTitle:String(fd.get("ppfPageTitle")||"").trim(), ppfPageDescription:String(fd.get("ppfPageDescription")||"").trim(),
      modsTitle:String(fd.get("modsTitle")||"").trim(), modsCardText:String(fd.get("modsCardText")||"").trim(),
      modsPageDescription:String(fd.get("modsPageDescription")||"").trim(),
      serviceA:String(fd.get("serviceA")||"").trim(), serviceB:String(fd.get("serviceB")||"").trim()
    };
    await saveSiteContent(); showToast("Services content saved."); render(); return;
  }

  if(type==="site-content-home"){
    DB.siteContent.home = {
      eyebrow: String(fd.get("eyebrow")||"").trim(),
      title: String(fd.get("title")||"").trim(),
      description: String(fd.get("description")||"").trim(),
      heroImage: String(fd.get("heroImage")||"").trim(),
      primaryCta: String(fd.get("primaryCta")||"").trim(),
      secondaryCta: String(fd.get("secondaryCta")||"").trim(),
      whyTitle: String(fd.get("whyTitle")||"").trim(),
      whatEyebrow: String(fd.get("whatEyebrow")||"").trim(),
      whatTitle: String(fd.get("whatTitle")||"").trim(),
      genuineTitle: String(fd.get("genuineTitle")||"").trim(),
      genuineText: String(fd.get("genuineText")||"").trim(),
      ppfTitle: String(fd.get("ppfTitle")||"").trim(),
      ppfText: String(fd.get("ppfText")||"").trim(),
      modsTitle: String(fd.get("modsTitle")||"").trim(),
      modsText: String(fd.get("modsText")||"").trim(),
      whyEyebrow: String(fd.get("whyEyebrow")||"").trim(),
      whyHeading: String(fd.get("whyHeading")||"").trim(),
      whyText: String(fd.get("whyText")||"").trim(),
      finalCtaTitle: String(fd.get("finalCtaTitle")||"").trim(),
      finalCtaDescription: String(fd.get("finalCtaDescription")||"").trim(),
      finalCtaButton: String(fd.get("finalCtaButton")||"").trim(),
      jobCardLabel: String(fd.get("jobCardLabel")||"").trim(),
      specPartsLabel: String(fd.get("specPartsLabel")||"").trim(),
      specPartsValue: String(fd.get("specPartsValue")||"").trim(),
      specPpfLabel: String(fd.get("specPpfLabel")||"").trim(),
      specPpfValue: String(fd.get("specPpfValue")||"").trim(),
      specModsLabel: String(fd.get("specModsLabel")||"").trim(),
      specModsValue: String(fd.get("specModsValue")||"").trim(),
      specTurnaroundLabel: String(fd.get("specTurnaroundLabel")||"").trim(),
      specTurnaroundValue: String(fd.get("specTurnaroundValue")||"").trim(),
      partsBadge: String(fd.get("partsBadge")||"").trim(),
      ppfBadge: String(fd.get("ppfBadge")||"").trim(),
      modsBadge: String(fd.get("modsBadge")||"").trim(),
      whyPoint1Label: String(fd.get("whyPoint1Label")||"").trim(),
      whyPoint1: String(fd.get("whyPoint1")||"").trim(),
      whyPoint2Label: String(fd.get("whyPoint2Label")||"").trim(),
      whyPoint2: String(fd.get("whyPoint2")||"").trim(),
      whyPoint3Label: String(fd.get("whyPoint3Label")||"").trim(),
      whyPoint3: String(fd.get("whyPoint3")||"").trim(),
      whyPoint4Label: String(fd.get("whyPoint4Label")||"").trim(),
      whyPoint4: String(fd.get("whyPoint4")||"").trim()
    };
    await saveSiteContent();
    showToast("Homepage content saved.");
    render();
    return;
  }

  if(type==="site-content-about"){
    DB.siteContent.about = {
      eyebrow: String(fd.get("eyebrow")||"").trim(),
      title: String(fd.get("title")||"").trim(),
      intro: String(fd.get("intro")||"").trim(),
      secondary: String(fd.get("secondary")||"").trim(),
      mission: String(fd.get("mission")||"").trim(),
      team: String(fd.get("team")||"").trim(),
      coverage: String(fd.get("coverage")||"").trim(),
      promise: String(fd.get("promise")||"").trim()
    };
    await saveSiteContent();
    showToast("About content saved.");
    render();
    return;
  }

  if(type==="site-content-contact"){
    DB.siteContent.contact = {
      eyebrow: String(fd.get("eyebrow")||"").trim(),
      title: String(fd.get("title")||"").trim(),
      description: String(fd.get("description")||"").trim(),
      address: String(fd.get("address")||"").trim(),
      phone: String(fd.get("phone")||"").trim(),
      email: String(fd.get("email")||"").trim(),
      hours: String(fd.get("hours")||"").trim(),
      facebook: String(fd.get("facebook")||"").trim(),
      instagram: String(fd.get("instagram")||"").trim(),
      whatsapp: String(fd.get("whatsapp")||"").trim()
    };
    await saveSiteContent();
    showToast("Contact content saved.");
    render();
    return;
  }

  if (type === "vehicle-brand") {

  const name = String(
    fd.get("brandName") || ""
  ).trim();

  const models = String(
    fd.get("models") || ""
  )
    .split(",")
    .map(x => x.trim())
    .filter(Boolean);

  if (!name) {
    showToast("Enter a car brand.", true);
    return;
  }

  /* Check if brand already exists */

  const { data: existingBrand, error: checkError } =
    await supabaseClient
      .from("vehicle_brands")
      .select("id")
      .ilike("name", name)
      .maybeSingle();

  if (checkError) {
    console.error(checkError);
    showToast("Could not check vehicle brand.", true);
    return;
  }

  let brandId;

  /* Create brand if it doesn't exist */

  if (!existingBrand) {

    const { data: newBrand, error: brandError } =
      await supabaseClient
        .from("vehicle_brands")
        .insert({
  name: name,
  slug: name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
})
        .select()
        .single();

    if (brandError) {
  console.error("Brand save error:", brandError);
  alert(
    "Brand save error: " +
    brandError.message
  );
  showToast("Could not save vehicle brand.", true);
  return;
}

    brandId = newBrand.id;

  } else {

    brandId = existingBrand.id;

  }


  /* Save models entered with the brand */

  for (const modelName of models) {

    const { data: existingModel } =
      await supabaseClient
        .from("vehicle_models")
        .select("id")
        .eq("brand_id", brandId)
        .ilike("name", modelName)
        .maybeSingle();

    if (!existingModel) {

      const { error: modelError } =
  await supabaseClient
    .from("vehicle_models")
    .insert({
  brand_id: brandId,
  name: modelName,
  slug: modelName
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
});

if (modelError) {
  console.error("Model save error:", modelError);

  alert(
    "Model save error: " +
    modelError.message
  );
}

    }

  }


  showToast("Vehicle brand saved successfully.");

  render();

  return;
}
  if(type==="vehicle-model"){const brand=String(fd.get("brand")||"").trim(),model=String(fd.get("model")||"").trim(),b=(DB.meta.carBrands||[]).find(x=>x.name===brand);if(!b||!model){showToast("Enter a valid model.",true);return;}b.models=Array.isArray(b.models)?b.models:[];if(!b.models.includes(model))b.models.push(model);await saveMeta();showToast("Car model added.");render();return;}

  if(type==="product"){

  try {

    const id = fd.get("id");

    const forAll =
      form.querySelector(
        'input[name="forAllVehicles"]'
      )?.checked === true;

    const selectedBrands =
      [...form.querySelectorAll(
        'select[name="vehicleBrands"] option:checked'
      )]
      .map(o => o.value)
      .filter(Boolean);

    const selectedModelKeys =
      [...form.querySelectorAll(
        'select[name="vehicleModels"] option:checked'
      )]
      .map(o => o.value)
      .filter(Boolean);


    const vehicleFitments =
      selectedModelKeys
        .map(key => {

          const [brand, model] =
            key.split("|||");

          return { brand, model };

        })
        .filter(x => x.brand && x.model);


    const vehicleModels =
      [...new Set(
        vehicleFitments.map(x => x.model)
      )];


    if (!forAll && !selectedBrands.length) {

      showToast(
        "Please select at least one vehicle brand.",
        true
      );

      return;
    }


    if (!forAll && !vehicleFitments.length) {

      showToast(
        "Please select at least one vehicle model.",
        true
      );

      return;
    }


    const category = fd.get("category");

    if (!category) {

      showToast(
        "Please select a category.",
        true
      );

      return;
    }


    /* ================= IMAGE ================= */

    const file = fd.get("image");

    let image = id
      ? (
          DB.products.find(
            p => p.id === id
          )?.image || ""
        )
      : "";


    if (file && file.size > 0) {

      image = await uploadProductImage(file);

    }


    /* ================= PRODUCT DATA ================= */

    const payload = {

      name:
        String(
          fd.get("name") || ""
        ).trim(),

      description:
        String(
          fd.get("description") || ""
        ).trim(),

      price:
        Number(
          fd.get("price") || 0
        ),

      oldPrice:
        Number(
          fd.get("oldPrice") || 0
        ),

      stock:
        fd.get("stock") === ""
          ? null
          : Number(fd.get("stock")),

      brand:
        String(
          fd.get("brand") || ""
        ).trim(),

      sku:
  String(
    fd.get("sku") || ""
  ).trim() || generateSKU(),

      badge:
        String(
          fd.get("badge") || ""
        ).trim(),

      featured:
        form.querySelector(
          '[name="featured"]'
        )?.checked === true,

      allVehicles: forAll,

      car:
        forAll ? "ALL" : "",

      vehicleBrands:
        forAll
          ? []
          : selectedBrands,

      vehicleModels:
        forAll
          ? []
          : vehicleModels,

      vehicleFitments:
        forAll
          ? []
          : vehicleFitments,

      category,

      image

    };


    /* ================= ADD OR UPDATE ================= */

    if (id) {

      const idx =
        DB.products.findIndex(
          p => p.id === id
        );

      DB.products[idx] = {
        ...DB.products[idx],
        ...payload
      };

    } else {

      DB.products.push({
        id: uid(),
        ...payload
      });

    }


    /* SAVE TO SUPABASE FIRST */

    await saveProducts();


    /* ONLY SHOW SUCCESS AFTER SAVE */

    showToast(
      id
        ? "Product updated successfully."
        : "Product added successfully."
    );


    state.editingProductId = null;

    state.newCarMode = false;


    /* Reload products from database */

    await loadAll();


    render();

    return;

  } catch (error) {

    console.error(
      "Product save error:",
      error
    );

    showToast(
      "Could not save product: " +
      (error.message || "Unknown error"),
      true
    );

    return;

  }

}

  if(type==="ppf"){
    const id = fd.get("id");
    const carSelect = fd.get("carSelect");
    const carNew = (fd.get("carNew")||"").trim();
    const car = carNew || carSelect;
    if(!car || car==="__new__"){ showToast("Please select or enter a car.", true); return; }
    if(!DB.meta.cars.includes(car)){ DB.meta.cars.push(car); await saveMeta(); }
    const file = fd.get("image");
    let image = id ? (DB.ppfEntries.find(p=>p.id===id)?.image || "") : "";
    if(file && file.size>0) image = await fileToCompressedDataURL(file);
    const payload = { car, details:fd.get("details"), image };
    if(id){
      const idx = DB.ppfEntries.findIndex(p=>p.id===id);
      DB.ppfEntries[idx] = {...DB.ppfEntries[idx], ...payload};
      showToast("PPF entry updated.");
    } else {
      DB.ppfEntries.push({ id:uid(), ...payload });
      showToast("PPF entry added.");
    }
    await savePpf();
    state.editingPpfId=null; state.newCarMode=false;
    render();
    return;
  }

  if(type==="mod"){
    const id = fd.get("id");
    const catSelect = fd.get("catSelect");
    const catNew = (fd.get("catNew")||"").trim();
    const category = catNew || catSelect;
    if(!category || category==="__new__"){ showToast("Please select or enter a category.", true); return; }
    if(!DB.meta.modCategories.includes(category)){ DB.meta.modCategories.push(category); await saveMeta(); }
    const file = fd.get("image");
    let image = id ? (DB.modifications.find(m=>m.id===id)?.image || "") : "";
    if(file && file.size>0) image = await fileToCompressedDataURL(file);
    const payload = { name:fd.get("name"), price:Number(fd.get("price")||0), category, image };
    if(id){
      const idx = DB.modifications.findIndex(m=>m.id===id);
      DB.modifications[idx] = {...DB.modifications[idx], ...payload};
      showToast("Modification updated.");
    } else {
      DB.modifications.push({ id:uid(), ...payload });
      showToast("Modification added.");
    }
    await saveMods();
    state.editingModId=null; state.newCatMode=false;
    render();
    return;
  }
});

/* ---------------- init ---------------- */
(async function init() {

  const app = document.getElementById("app");

  app.innerHTML = `
    <div style="
      min-height:100vh;
      display:flex;
      align-items:center;
      justify-content:center;
      color:#8B909A;
      font-family:'JetBrains Mono', monospace;
    ">
      Loading Shehshah Motors...
    </div>
  `;

  /* Never allow loading to stay forever */
  const timeout = new Promise((resolve) => {
    setTimeout(() => {
      console.warn("Loading timed out — continuing with available data.");
      resolve();
    }, 8000);
  });

  try {

    await Promise.race([
      loadAll(),
      timeout
    ]);

  } catch (error) {

    console.error("Error loading website data:", error);

  }

  try {

    loadShopState();

  } catch (error) {

    console.error("Error loading shop state:", error);

  }

  try {

    loadAdminSession();

  } catch (error) {

    console.error("Error restoring admin session:", error);

  }

  try {

    const route = location.hash.replace("#", "");

    if (route) {
      state.route = route;
    }

    render();

  } catch (error) {

    console.error("Render error:", error);

    app.innerHTML = `
      <div style="
        min-height:100vh;
        display:flex;
        flex-direction:column;
        align-items:center;
        justify-content:center;
        color:white;
        font-family:Arial,sans-serif;
        text-align:center;
        padding:20px;
      ">
        <h2>Something went wrong</h2>
        <p>Please check the browser console for the error.</p>
      </div>
    `;

  }

})();

async function loadShopByCarDropdown() {

    const brandsContainer =
        document.getElementById("shop-by-car-brands");

    if (!brandsContainer) return;

    brandsContainer.innerHTML = "Loading...";

    // Get brands from Supabase
    const { data: brands, error: brandError } =
        await supabaseClient
            .from("vehicle_brands")
            .select("*")
            .order("name");

    if (brandError) {
        console.error(brandError);
        brandsContainer.innerHTML = "Unable to load brands";
        return;
    }

    // Get all models
    const { data: models, error: modelError } =
        await supabaseClient
            .from("vehicle_models")
            .select("*")
            .order("name");

    if (modelError) {
        console.error(modelError);
        return;
    }

    brandsContainer.innerHTML = "";

    brands.forEach(brand => {

        // Get models belonging to this brand
        const brandModels = models.filter(
            model => model.brand_id === brand.id
        );

        const brandElement =
            document.createElement("div");

        brandElement.className = "shop-car-brand";

        brandElement.innerHTML = `
            <div class="shop-car-brand-name">
                ${brand.name}
                <span>›</span>
            </div>

            <div class="shop-car-models">

                ${brandModels.map(model => `
                    <a
                        href="#products"
                        class="shop-car-model"
                        data-brand-id="${brand.id}"
                        data-model-id="${model.id}"
                    >
                        ${model.name}
                    </a>
                `).join("")}

            </div>
        `;

        brandsContainer.appendChild(brandElement);
    });

    // Handle model clicks

    document.querySelectorAll(".shop-car-model")
        .forEach(model => {

            model.addEventListener("click", function () {

                const brandId =
                    this.dataset.brandId;

                const modelId =
                    this.dataset.modelId;

                filterProductsByVehicle(
                    brandId,
                    modelId
                );

            });

        });

}

// ===============================
// LIGHT / DARK THEME
// ===============================

function updateThemeButton() {
  const button = document.getElementById("themeToggle");

  if (!button) return;

  const currentTheme =
    document.documentElement.getAttribute("data-theme") || "light";

  const icon = button.querySelector(".theme-icon");
  const text = button.querySelector(".theme-text");

  if (currentTheme === "dark") {
    if (icon) icon.textContent = "☾";
    if (text) text.textContent = "DARK";
  } else {
    if (icon) icon.textContent = "☀";
    if (text) text.textContent = "LIGHT";
  }
}


// Event delegation — works even when navbar is created dynamically
document.addEventListener("click", function (e) {

  const themeButton = e.target.closest("#themeToggle");

  if (!themeButton) return;

  toggleTheme();

  updateThemeButton();

});