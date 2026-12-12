
/* =========================================================
   SHEHSHAH MOTORS — single-file site (public + admin panel)
   ========================================================= */

const supabaseClient = window.supabaseClient;

const state = {
  route: "home",
  user: null,
  userRole: null,       // 'admin' | 'staff' | null (verified from Supabase profiles)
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
  // checkout & order tracking state
  lastOrderReceipt: null,
  trackedOrder: null,
  trackOrderError: "",
  checkoutSubmitting: false,
  // admin state
  adminSection: "dashboard", // dashboard | orders | inventory | products | services | messages | content | media | seo | settings
  orderStatusFilter: "all",
  orderSearch: "",
  selectedOrderId: null,
  invTab: "stock",           // stock | movements | po | suppliers
  invFilter: "all",          // all | low | out | untracked
  invSearch: "",
  adjustingProductId: null,
  editingSupplierId: null,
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
  orders:[],
  suppliers:[],
  inventoryMovements:[],
  purchaseOrders:[],
  modifications:[],
  ppfEntries:[],
  messages:[],
  staffProfiles:[],
  seoSettings:{
    siteTitle:"Shehnshah Motors — Genuine Auto Parts, PPF & Custom Builds",
    defaultDescription:"Genuine car accessories, paint protection film (PPF), and vehicle modifications matched to your exact make and model.",
    keywords:"car accessories, genuine auto parts, paint protection film, PPF, custom car modifications, Shehnshah Motors",
    ogImage:"",
    robots:"index, follow",
    canonicalBase:""
  },
  siteContent:{
    backgrounds:{
      home:"",
      products:"",
      services:"",
      about:"",
      contact:""
    },
    global:{
      brand:"Shehnshah Motors",
      navHome:"Home", navProducts:"Products", navServices:"Services", navAbout:"About Us", navContact:"Contact Us",
      footerCopyright:"Shehnshah Motors. All rights reserved.",
      staffLogin:"Staff Login"
    },
    home:{
      eyebrow:"Verified Fitments · PPF Studio · Custom Builds",
      title:"Upgrade Every Drive.\nAccessories Built for Your Car.",
      description:"Shop genuine exterior and interior parts, Paint Protection Film (PPF), and custom automotive modifications engineered to match your exact vehicle make and model.",
      primaryCta:"Shop Accessories",
      secondaryCta:"Explore PPF & Services",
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

  /* Load products, vehicles, categories, services, CMS & media from Supabase */
  try {

    if (!supabaseClient) {
      throw new Error("Supabase client not available");
    }

    const [
      productsResult,
      brandsResult,
      modelsResult,
      fitmentsResult,
      categoriesResult,
      svcCatsResult,
      servicesResult,
      siteSettingsResult,
      seoSettingsResult,
      mediaResult
    ] = await Promise.all([
      supabaseClient.from("products").select("*").order("created_at", { ascending: false }),
      supabaseClient.from("vehicle_brands").select("*").order("name"),
      supabaseClient.from("vehicle_models").select("*").order("name"),
      supabaseClient.from("product_fitments").select("*"),
      supabaseClient.from("categories").select("id, name"),
      supabaseClient.from("service_categories").select("*").order("sort_order"),
      supabaseClient.from("services").select("*").order("sort_order"),
      supabaseClient.from("site_settings").select("value").eq("key", "site_content").maybeSingle(),
      supabaseClient.from("site_settings").select("value").eq("key", "seo_settings").maybeSingle(),
      supabaseClient.from("media").select("*").order("created_at", { ascending: false })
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
        costPrice:
          p.cost_price === null || p.cost_price === undefined || p.cost_price === ""
            ? null
            : Number(p.cost_price),
        stock:
          p.stock === null ||
          p.stock === undefined ||
          p.stock === ""
            ? null
            : Number(p.stock),
        lowStockThreshold:
          p.low_stock_threshold === null || p.low_stock_threshold === undefined
            ? 5
            : Number(p.low_stock_threshold),
        warehouseBin: p.warehouse_bin || "",
        barcode: p.barcode || "",
        unit: p.unit || "pcs",
        supplierId: p.supplier_id || "",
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
            const brand = brands.find(b => b.id === f.vehicle_brand_id);
            const model = models.find(m => m.id === f.vehicle_model_id);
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

    /* Map Supabase service_categories & services -> DB.ppfEntries + DB.modifications */
    const svcCats = svcCatsResult?.data || [];
    const svcRows = servicesResult?.data || [];
    DB.serviceCategories = svcCats;
    const ppfCat = svcCats.find(c => c.slug === "ppf" || String(c.name || "").toUpperCase() === "PPF");

    DB.ppfEntries = svcRows
      .filter(s => ppfCat && s.category_id === ppfCat.id)
      .map(s => ({
        id: s.id,
        car: s.name || "",
        details: s.description || "",
        image: s.image_url || ""
      }));

    DB.modifications = svcRows
      .filter(s => !ppfCat || s.category_id !== ppfCat.id)
      .map(s => {
        const cat = svcCats.find(c => c.id === s.category_id);
        return {
          id: s.id,
          name: s.name || "",
          price: Number(s.price || 0),
          category: cat ? cat.name : "Custom",
          image: s.image_url || ""
        };
      });

    DB.meta = {
      cars: [...new Set([
        ...DB.ppfEntries.map(p => p.car).filter(Boolean),
        ...(DB.vehicleModels || []).map(m => m.name).filter(Boolean)
      ])],
      carBrands: [],
      modCategories: [...new Set([
        ...svcCats.filter(c => !ppfCat || c.id !== ppfCat.id).map(c => c.name),
        ...DB.modifications.map(m => m.category).filter(Boolean)
      ])]
    };

    /* Map Supabase media -> DB.media */
    DB.media = (mediaResult?.data || []).map(m => ({
      id: m.id,
      name: m.name || "Untitled",
      category: m.folder || "general",
      type: m.file_type || "image",
      url: m.url || "",
      path: m.public_id || "",
      createdAt: m.created_at
    }));

    /* Merge Supabase CMS settings -> DB.siteContent */
    const siteContent = siteSettingsResult?.data?.value || null;
    if (siteContent && typeof siteContent === "object") {
      DB.siteContent = {
        backgrounds: { ...DB.siteContent.backgrounds, ...(siteContent.backgrounds || {}) },
        global: { ...DB.siteContent.global, ...(siteContent.global || {}) },
        home: { ...DB.siteContent.home, ...(siteContent.home || {}) },
        products: { ...DB.siteContent.products, ...(siteContent.products || {}) },
        services: { ...DB.siteContent.services, ...(siteContent.services || {}) },
        about: { ...DB.siteContent.about, ...(siteContent.about || {}) },
        contact: { ...DB.siteContent.contact, ...(siteContent.contact || {}) }
      };
    }

    const seoContent = seoSettingsResult?.data?.value || null;
    if (seoContent && typeof seoContent === "object") {
      DB.seoSettings = {
        ...DB.seoSettings,
        ...seoContent
      };
    }

  } catch (error) {

    console.error("Supabase data loading error:", error);

    DB.products = [];

  }

  if (typeof isAuthorizedStaff === "function" && isAuthorizedStaff()) {
    await loadInventoryOpsData();
  }

}
async function loadInventoryOpsData() {
  if (!supabaseClient || !isAuthorizedStaff()) {
    DB.orders = [];
    DB.suppliers = [];
    DB.inventoryMovements = [];
    DB.purchaseOrders = [];
    DB.messages = [];
    DB.staffProfiles = [];
    return;
  }
  try {
    const isAdmin = state.userRole === "admin";
    const [ordRes, supRes, movRes, enqRes, poRes, profRes] = await Promise.all([
      supabaseClient.from("orders").select("*, order_items(*)").order("created_at", { ascending: false }).limit(120),
      supabaseClient.from("suppliers").select("*").order("name"),
      supabaseClient.from("inventory_movements").select("*").order("created_at", { ascending: false }).limit(120),
      supabaseClient.from("enquiries").select("*").order("created_at", { ascending: false }).limit(200),
      isAdmin
        ? supabaseClient.from("purchase_orders").select("*, purchase_order_items(*)").order("created_at", { ascending: false }).limit(50)
        : Promise.resolve({ data: [], error: null }),
      isAdmin
        ? supabaseClient.from("profiles").select("id, email, full_name, phone, role, is_active, created_at").order("created_at", { ascending: false })
        : Promise.resolve({ data: [], error: null })
    ]);
    DB.orders = ordRes.error ? [] : (ordRes.data || []);
    DB.suppliers = supRes.error ? [] : (supRes.data || []);
    DB.inventoryMovements = movRes.error ? [] : (movRes.data || []);
    DB.messages = enqRes.error ? [] : (enqRes.data || []).map(e => ({
      id: e.id,
      name: e.name,
      contact: [e.phone, e.email].filter(Boolean).join(" / ") || "—",
      message: e.message,
      status: e.status || "new",
      date: e.created_at
    }));
    DB.purchaseOrders = poRes.error ? [] : (poRes.data || []);
    DB.staffProfiles = profRes.error ? [] : (profRes.data || []);
  } catch (err) {
    console.error("Inventory/order ops data load error:", err);
  }
}

async function saveMeta(){ await dbSet("meta", DB.meta); }
async function saveProducts(targetProductId = null){
  const list = targetProductId
    ? DB.products.filter(p => p.id === targetProductId)
    : DB.products;
  for(const product of list){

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
      cost_price:
        product.costPrice === null ||
        product.costPrice === undefined ||
        product.costPrice === ""
          ? null
          : Number(product.costPrice),
      stock:
        product.stock === null ||
        product.stock === undefined ||
        product.stock === ""
          ? null
          : Number(product.stock),
      low_stock_threshold:
        product.lowStockThreshold === null ||
        product.lowStockThreshold === undefined ||
        product.lowStockThreshold === ""
          ? 5
          : Number(product.lowStockThreshold),
      warehouse_bin: String(product.warehouseBin || "").trim() || null,
      barcode: String(product.barcode || "").trim() || null,
      unit: String(product.unit || "pcs").trim() || "pcs",
      supplier_id: String(product.supplierId || "").trim() || null,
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
async function saveSiteContent(){
  const { error } = await supabaseClient
    .from("site_settings")
    .upsert({
      key: "site_content",
      value: DB.siteContent,
      updated_at: new Date().toISOString()
    });
  if (error) {
    showToast("Could not save website content: " + error.message, true);
    throw error;
  }
}
async function saveSeoSettings(){
  const { error } = await supabaseClient
    .from("site_settings")
    .upsert({
      key: "seo_settings",
      value: DB.seoSettings,
      updated_at: new Date().toISOString()
    });
  if (error) {
    showToast("Could not save SEO settings: " + error.message, true);
    throw error;
  }
}
function escapeCsvCell(v) {
  return `"${String(v ?? "").replace(/"/g, '""')}"`;
}
function downloadTextFile(filename, content, mimeType = "text/plain;charset=utf-8;") {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
async function uploadStorageFile(file, folder = "media") {
  if (!file || !file.size) return { url: "", path: "" };
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
  const filePath = `${folder}/${folder}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext || "jpg"}`;
  const { error: uploadError } = await supabaseClient.storage
    .from("product-images")
    .upload(filePath, file, { cacheControl: "3600", upsert: false });
  if (uploadError) throw uploadError;
  const { data } = supabaseClient.storage.from("product-images").getPublicUrl(filePath);
  return { url: data.publicUrl, path: filePath };
}
async function deleteStorageFile(urlOrPath) {
  if (!urlOrPath) return;
  let path = urlOrPath;
  const marker = "/product-images/";
  const idx = path.indexOf(marker);
  if (idx !== -1) path = decodeURIComponent(path.substring(idx + marker.length).split("?")[0]);
  if (!path || path.startsWith("data:") || path.startsWith("http")) return;
  await supabaseClient.storage.from("product-images").remove([path]);
}
async function ensureServiceCategory(name, slugOverride = null) {
  const cleanName = String(name || "").trim();
  const slug = slugOverride || cleanName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "service";
  const { data: existing, error: selErr } = await supabaseClient
    .from("service_categories")
    .select("*")
    .or(`slug.eq.${slug},name.ilike.${cleanName}`)
    .maybeSingle();
  if (selErr) throw selErr;
  if (existing) return existing;
  const { data: created, error: insErr } = await supabaseClient
    .from("service_categories")
    .insert({ name: cleanName, slug, is_active: true })
    .select()
    .single();
  if (insErr) throw insErr;
  return created;
}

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

  if (!p.price || Number(p.price) <= 0) {
    showToast("Price is upon request for this product. Contact us for a quote.", true);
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
  applyHashRoute(location.hash);
  render();
});
function applyHashRoute(hashStr) {
  const r = String(hashStr || "").replace("#", "") || "home";
  if (r.startsWith("product-")) {
    const pid = r.slice(8);
    if (pid) {
      state.selectedProductId = pid;
      state.route = "product-detail";
      return;
    }
  }
  state.route = r;
}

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
  const r = state.route || "home";
  const favCount = favoriteCount();
  const cCount = cartCount();
  const catFilter = r === "products" ? (state.productCategoryFilter || "all") : "";
  const announcementItems = [
    "Official Full Launch — January 2027 · Shehnshah Motors",
    "Genuine Auto Parts, PPF & Custom Automotive Builds",
    "Model-Verified Fitments Across Pakistan",
    "Nationwide Delivery & Live 24/7 Order Tracking"
  ];

  return `
  <div class="sm-topbar" role="region" aria-label="Store announcements">
    <div class="sm-topbar__track">
      ${[...announcementItems, ...announcementItems].map(txt => `<span class="sm-topbar__item">${esc(txt)}</span>`).join("")}
    </div>
  </div>
  <header class="nav ${state.navOpen ? "is-mobile-open" : ""}">

    <!-- TOP UTILITY ROW -->
    <div class="nav__top">
      <a href="#home" data-action="go" data-route="home" class="nav__brand">
        <img
          src="./images/logo.png"
          class="nav__logo-img"
          alt="Shehnshah Motors Logo"
        >
        <span class="nav__brand-name">${esc(DB.siteContent.global.brand || "Shehnshah Motors")}</span>
      </a>

      <!-- INTEGRATED SEARCH BAR -->
      <div class="nav__search">
        <input
          type="text"
          id="siteSearch"
          value="${escAttr(state.searchQuery || "")}"
          placeholder="Search our store — parts, SKUs, PPF or car models..."
          autocomplete="off"
        >
        <button type="button" id="siteSearchBtn" data-action="focus-search" aria-label="Search store">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
        </button>
        <div class="search-results" id="searchResults"></div>
      </div>

      <!-- UTILITY ICONS -->
      <div class="nav__actions">
        <button class="nav__shop-action nav__shop-action--icon" type="button" data-action="go" data-route="${isAuthorizedStaff() ? "admin" : "admin-login"}" aria-label="${isAuthorizedStaff() ? "Admin Dashboard" : "Staff Login"}" title="${isAuthorizedStaff() ? "Admin Portal" : "Staff Login"}">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
          <span class="nav__action-label">${isAuthorizedStaff() ? "Portal" : "Staff"}</span>
        </button>

        <button class="nav__shop-action nav__shop-action--icon" type="button" id="favoritesBtn" data-action="go" data-route="favorites" aria-label="Favorites" title="Favorites">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
          <span class="badge" id="favoritesCount">${favCount}</span>
        </button>

        <button class="nav__shop-action nav__shop-action--icon" type="button" id="cartBtn" data-action="go" data-route="cart" aria-label="Shopping Cart" title="Cart">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>
          <span class="badge" id="cartCount">${cCount}</span>
        </button>

        <button class="nav__burger" type="button" data-action="toggle-mobile-nav" aria-label="Toggle Menu" aria-expanded="${state.navOpen ? "true" : "false"}">
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
        </button>
      </div>
    </div>

    <!-- SECOND ROW NAVIGATION STRIP -->
    <div class="nav__bottom">
      <nav class="nav__links" aria-label="Main Navigation">
        <a href="#home" data-action="go" data-route="home" class="${r === "home" ? "active" : ""}">${esc(DB.siteContent.global.navHome || "Home")}</a>
        ${navShopMenuHtml()}
        <a href="#products" data-action="prod-pick-cat" data-cat="Exterior" class="${catFilter === "Exterior" ? "active" : ""}">Exterior</a>
        <a href="#products" data-action="prod-pick-cat" data-cat="Interior" class="${catFilter === "Interior" ? "active" : ""}">Interior</a>
        <a href="#products" data-action="prod-all" class="${r === "products" && (!catFilter || catFilter === "all") ? "active" : ""}">${esc(DB.siteContent.global.navProducts || "All Products")}</a>
        <a href="#services" data-action="go" data-route="services" class="${r === "services" ? "active" : ""}">${esc(DB.siteContent.global.navServices || "PPF & Services")}</a>
        <a href="#track-order" data-action="go" data-route="track-order" class="${r === "track-order" ? "active" : ""}">Track Order</a>
        <a href="#about" data-action="go" data-route="about" class="${r === "about" ? "active" : ""}">${esc(DB.siteContent.global.navAbout || "About Us")}</a>
        <a href="#contact" data-action="go" data-route="contact" class="${r === "contact" ? "active" : ""}">${esc(DB.siteContent.global.navContact || "Contact Us")}</a>
      </nav>

      <a href="#contact" data-action="go" data-route="contact" class="nav__support-link">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>
        <span>Support</span>
      </a>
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
    {route:"contact", type:"Page", title:"Contact Us", meta:"Get in touch with Shehshah Motors", text:"contact phone email message location opening hours"},
    {route:"track-order", type:"Page", title:"Track Order", meta:"Check live status of your Shehshah Motors order", text:"track order status shipping invoice number"}
  ];
  pages.forEach(x=>{ if((x.title+" "+x.meta+" "+x.text).toLowerCase().includes(q)) results.push({...x, action:"page"}); });

  DB.products.forEach(p=>{
    const fits = productVehicleFitments(p).map(f=>`${f.brand} ${f.model}`).join(" ");
    const hay = [p.name,p.description,p.brand,p.sku,p.car,fits,p.category,"product","parts"].join(" ").toLowerCase();
    if(hay.includes(q)) results.push({type:"Product", id:p.id, title:p.name, meta:`${p.brand || (p.allVehicles?'All Vehicles':fits) || 'Auto Part'} · ${p.category} · ${Number(p.price) > 0 ? money(p.price) : "Price on Request"}`, action:"product", car:p.car, category:p.category});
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
  const c = DB.siteContent.contact || {};
  const g = DB.siteContent.global || {};
  return `
  <footer class="sm-footer">
    <div class="wrap sm-footer__grid">
      <div class="sm-footer__brand">
        <div class="sm-footer__logo-row">
          <img src="./images/logo.png" alt="Shehnshah Motors" class="sm-footer__logo">
          <span class="sm-footer__title">${esc(g.brand || "Shehnshah Motors")}</span>
        </div>
        <p class="sm-footer__desc">
          Genuine auto parts, paint protection film (PPF), and precision automotive builds — verified by exact car make and model.
        </p>
        <div class="sm-footer__tags">Car Accessories · PPF &amp; Detailing · Custom Builds</div>
      </div>

      <div class="sm-footer__col">
        <h4>Quick Links</h4>
        <a href="#home" data-action="go" data-route="home">Home</a>
        <a href="#products" data-action="prod-all">All Car Accessories</a>
        <a href="#services" data-action="go" data-route="services">PPF &amp; Modifications</a>
        <a href="#track-order" data-action="go" data-route="track-order">Track Order</a>
      </div>

      <div class="sm-footer__col">
        <h4>Customer Care</h4>
        <a href="#about" data-action="go" data-route="about">About Us</a>
        <a href="#contact" data-action="go" data-route="contact">Contact &amp; Support</a>
        <a href="#favorites" data-action="go" data-route="favorites">Saved Favorites</a>
        <a href="#cart" data-action="go" data-route="cart">Shopping Cart</a>
        <a href="javascript:void(0)" data-action="go" data-route="${isAuthorizedStaff() ? "admin" : "admin-login"}">${esc(g.staffLogin || "Staff Portal")}</a>
      </div>

      <div class="sm-footer__col">
        <h4>Visit / Contact</h4>
        ${c.address ? `<div class="sm-footer__meta">${esc(c.address)}</div>` : `<div class="sm-footer__meta">Pakistan · Nationwide Delivery</div>`}
        ${c.hours ? `<div class="sm-footer__meta">${esc(c.hours)}</div>` : ""}
        ${c.phone ? `<a href="tel:${escAttr(c.phone)}">${esc(c.phone)}</a>` : ""}
        ${c.email ? `<a href="mailto:${escAttr(c.email)}">${esc(c.email)}</a>` : ""}
        ${c.whatsapp ? `<a href="${escAttr(c.whatsapp)}" target="_blank" rel="noopener">Chat on WhatsApp →</a>` : `<a href="#contact" data-action="go" data-route="contact">Get in Touch →</a>`}
      </div>
    </div>

    <div class="wrap sm-footer__newsletter">
      <div>
        <h4>Get updates on new arrivals and special offers</h4>
        <p>Product launches, model fitments, and exclusive workshop promos.</p>
      </div>
      <form data-form="newsletter-subscribe" class="sm-footer__news-form">
        <input type="email" name="email" placeholder="Enter your email address" required aria-label="Email address for updates">
        <button type="submit" class="btn btn--primary">Subscribe</button>
      </form>
    </div>

    <div class="wrap sm-footer__bottom">
      <small>© ${new Date().getFullYear()} ${esc(g.footerCopyright || "Shehnshah Motors. All rights reserved.")}</small>
      <small>Model-Matched Parts · Live Inventory · Secured Checkout</small>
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
  const brands = vehicleBrandCatalog();
  const featured = DB.products.filter(p=>p.featured).slice(0,8);
  const productPool = featured.length ? featured : DB.products.slice(0,8);
  const h = DB.siteContent.home;
  const inv = inventoryMetrics();

  return `
  ${navHtml()}
  <main class="page-transition">
    <!-- 1. EDITORIAL HERO -->
    <section class="hero sm-hero page-with-bg page-bg-home" ${pageBgStyle("home")}>
      <div class="wrap hero__grid sm-hero__grid">
        <div class="sm-hero__copy">
          <span class="eyebrow">${esc(h.eyebrow)}</span>
          <h1>${esc(h.title).replace(/\n/g,"<br>")}</h1>
          <p class="sm-hero__lead">${esc(h.description)}</p>
          <div class="hero__ctas">
            <a href="javascript:void(0)" data-action="prod-all" class="btn btn--primary">${esc(h.primaryCta || "Shop Accessories")} →</a>
            <a href="javascript:void(0)" data-action="go" data-route="services" class="btn btn--ghost">${esc(h.secondaryCta || "Explore PPF & Services")}</a>
          </div>
        </div>

        <div class="hero__panel sm-hero__panel">
          <div class="sm-hero__visual-wrap">
            <img src="${escAttr(h.heroImage || "./images/hero-studio-showcase.jpg")}" alt="Shehnshah Motors genuine accessories, forged wheels, LED lights and fitted Honda Civic">
          </div>
          <div class="sm-hero__panel-meta">
            <span class="pn">${esc(h.jobCardLabel || "Workshop Standard")}</span>
            <h3>${esc(h.whyTitle)}</h3>
            <ul class="spec-list">
              <li><span>Parts Catalog</span><span>${esc(h.specPartsValue)}</span></li>
              <li><span>PPF Coverage</span><span>${esc(h.specPpfValue)}</span></li>
              <li><span>Modifications</span><span>${esc(h.specModsValue)}</span></li>
              <li><span>Turnaround</span><span>${esc(h.specTurnaroundValue)}</span></li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <!-- 2. TRUST & INVENTORY STRIP -->
    <section class="sm-trust-strip">
      <div class="wrap sm-trust-strip__grid">
        <div class="sm-trust-item">
          <div class="sm-trust-item__icon" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><path d="m9 12 2 2 4-4"/></svg>
          </div>
          <div>
            <strong>100% Fitment Verified</strong>
            <span>Matched by car make &amp; model</span>
          </div>
        </div>
        <div class="sm-trust-item">
          <div class="sm-trust-item__icon" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>
          </div>
          <div>
            <strong>${inv.totalSkus || 0}+ Live Catalog SKUs</strong>
            <span>Real-time stock availability</span>
          </div>
        </div>
        <div class="sm-trust-item">
          <div class="sm-trust-item__icon" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          </div>
          <div>
            <strong>Same-Day Dispatch Ready</strong>
            <span>Live order status &amp; invoices</span>
          </div>
        </div>
        <div class="sm-trust-item">
          <div class="sm-trust-item__icon" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/></svg>
          </div>
          <div>
            <strong>Nationwide Delivery</strong>
            <span>Across all major cities in Pakistan</span>
          </div>
        </div>
      </div>
    </section>

    <!-- 3. FEATURED ACCESSORIES -->
    <section class="section reveal-section"><div class="wrap">
      <div class="section__head reveal">
        <div><span class="eyebrow">Featured Collection</span><h2>Popular Auto Accessories</h2></div>
        <a href="javascript:void(0)" data-action="prod-all" class="btn btn--ghost btn--sm">Shop All →</a>
      </div>
      ${productPool.length
        ? `<div class="product-grid-pro">${productPool.map((p,i)=>renderProductCard(p,i)).join("")}</div>`
        : `<div class="empty-state">Your featured products will appear here after you add them in the admin panel.</div>`}
    </div></section>

    <!-- 4. INLINE SHOP BY YOUR CAR MODEL FINDER BAR -->
    <section class="section section--alt reveal-section"><div class="wrap">
      <div class="sm-car-finder reveal">
        <div class="sm-car-finder__head">
          <span class="eyebrow">Vehicle Compatibility</span>
          <h2>Shop By Your Car Model</h2>
          <p>Select your vehicle make and model to filter compatible parts immediately.</p>
        </div>
        <div class="sm-car-finder__bar">
          <div class="sm-finder-field">
            <label for="homeFinderBrand">Make</label>
            <select id="homeFinderBrand">
              <option value="">All Makes</option>
              ${brands.map(b => `<option value="${escAttr(b.name)}">${esc(b.name)}</option>`).join("")}
            </select>
          </div>
          <div class="sm-finder-field">
            <label for="homeFinderModel">Model</label>
            <select id="homeFinderModel">
              <option value="">Select Model</option>
            </select>
          </div>
          <button type="button" class="btn btn--primary sm-finder-btn" data-action="home-finder-go">Search Fitments →</button>
        </div>

        ${cars.length ? `
          <div class="sm-car-finder__pills">
            ${cars.slice(0,8).map(c => `<button type="button" class="car-pill" data-action="prod-pick-car" data-car="${escAttr(c)}">${esc(c)}</button>`).join("")}
          </div>
        ` : ""}

        <div class="sm-vehicle-showcase">
          ${[
            { make: "Toyota", model: "Land Cruiser", sub: "LC 300 / LC Series", img: "./images/car-land-cruiser.jpg" },
            { make: "Honda", model: "Civic", sub: "10th & 11th Gen", img: "./images/car-civic.jpg" },
            { make: "Toyota", model: "Corolla", sub: "Grande / Altis / X", img: "./images/car-corolla.jpg" },
            { make: "Toyota", model: "Fortuner", sub: "Legender / Sigma 4", img: "./images/car-fortuner.jpg" },
            { make: "Honda", model: "City", sub: "Sedan Accessories", img: "./images/car-city.jpg" },
            { make: "Toyota", model: "Hilux Revo", sub: "Revo / Rocco 4x4", img: "./images/car-hilux-revo.jpg" }
          ].map(v => `
            <button type="button" class="sm-vehicle-card" data-action="home-vehicle-pick" data-make="${escAttr(v.make)}" data-model="${escAttr(v.model)}">
              <div class="sm-vehicle-card__media">
                <img src="${escAttr(v.img)}" alt="${escAttr(v.make + " " + v.model)}" loading="lazy">
              </div>
              <div class="sm-vehicle-card__body">
                <strong>${esc(v.make)} ${esc(v.model)}</strong>
                <span>${esc(v.sub)}</span>
              </div>
            </button>
          `).join("")}
        </div>
      </div>
    </div></section>

    <!-- 5. SERVICES PILLARS -->
    <section class="section reveal-section"><div class="wrap">
      <div class="section__head reveal">
        <div><span class="eyebrow">${esc(h.whatEyebrow || "Workshop Specialties")}</span><h2>${esc(h.whatTitle || "Everything your car needs")}</h2></div>
        <a href="javascript:void(0)" data-action="go" data-route="services" class="btn btn--ghost btn--sm">View Services →</a>
      </div>
      <div class="pillars">
        <div class="pillar reveal reveal-delay-1"><div class="service-icon">01 / PPF</div><h3>${esc(h.ppfTitle)}</h3><p>${esc(h.ppfText)}</p><a data-action="go" data-route="services">Explore PPF →</a></div>
        <div class="pillar reveal reveal-delay-2"><div class="service-icon">02 / Mods</div><h3>${esc(h.modsTitle)}</h3><p>${esc(h.modsText)}</p><a data-action="go" data-route="services">Explore Modifications →</a></div>
        <div class="pillar reveal reveal-delay-3"><div class="service-icon">03 / Parts</div><h3>${esc(h.genuineTitle)}</h3><p>${esc(h.genuineText)}</p><a data-action="prod-all">Browse Products →</a></div>
      </div>
    </div></section>

    <!-- 6. WHY CHOOSE US + STORE FAQ -->
    <section class="section section--alt reveal-section"><div class="wrap about-grid">
      <div class="reveal">
        <span class="eyebrow">Why Shehnshah Motors</span>
        <h2>${esc(h.whyHeading)}</h2>
        <p>${esc(h.whyText)}</p>
        <ul class="about-list" style="margin-top:18px;">
          <li><span class="why-number">01</span> ${esc(h.whyPoint1)}</li>
          <li><span class="why-number">02</span> ${esc(h.whyPoint2)}</li>
          <li><span class="why-number">03</span> ${esc(h.whyPoint3)}</li>
          <li><span class="why-number">04</span> ${esc(h.whyPoint4)}</li>
        </ul>
      </div>

      <div class="sm-faq reveal reveal-delay-2">
        <span class="eyebrow">Frequently Asked Questions</span>
        <h3>Quick Store Answers</h3>
        <div class="sm-faq__list">
          <details class="sm-faq__item" open>
            <summary>Do you verify accessories by exact car make and model?</summary>
            <p>Yes — every product lists verified compatible makes and models in our catalog, or you can ask Shehnshah Assistant in the bottom-right corner.</p>
          </details>
          <details class="sm-faq__item">
            <summary>How can I track my order after checkout?</summary>
            <p>Use Track Order in the navigation bar or footer with your SM-XXXX Order Number and checkout phone number to see live packing and shipping progress.</p>
          </details>
          <details class="sm-faq__item">
            <summary>Do you deliver across Pakistan and offer COD?</summary>
            <p>Yes, we deliver nationwide across Pakistan with both Cash on Delivery (COD) and Bank Transfer options.</p>
          </details>
          <details class="sm-faq__item">
            <summary>Can I book Paint Protection Film (PPF) or custom modifications?</summary>
            <p>Yes — browse our Services page for PPF packages and body kit/lighting upgrades, or message our workshop team directly for fitment guidance.</p>
          </details>
        </div>
      </div>
    </div></section>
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
  const activeBrandObj = state.prodBrand ? brands.find(b => b.name === state.prodBrand) : null;
  const brandModelPillsHtml = activeBrandObj && activeBrandObj.models?.length
    ? `<div class="car-pill-row" style="margin-top:8px;"><div class="car-pill ${!state.prodModel ? 'active' : ''}" data-action="prod-pick-brand" data-brand="${escAttr(activeBrandObj.name)}">All ${esc(activeBrandObj.name)} Models</div>${activeBrandObj.models.slice().sort((a,b)=>a.localeCompare(b)).map(m=>`<div class="car-pill ${state.prodModel===m?'active':''}" data-action="prod-pick-model" data-brand="${escAttr(activeBrandObj.name)}" data-model="${escAttr(m)}">${esc(m)}</div>`).join("")}</div>`
    : "";
  const title=state.prodModel?`${state.prodBrand} ${state.prodModel}`:state.prodBrand?state.prodBrand:state.prodCar?state.prodCar:"All Car Products";
  return `${navHtml()}<main class="page-transition"><section class="section page-with-bg page-bg-products" style="padding-top:55px;${pageBgStyle("products").replace(/^style="|"$|/g,"")}"><div class="wrap"><div class="crumbs"><a data-action="prod-reset">Home</a> / ${esc(title)}</div><div class="section__head"><div><span class="eyebrow">Automotive marketplace</span><h1 style="font-size:clamp(2rem,4vw,3.4rem);">${esc(title)}</h1><p>${state.prodModel?"Products compatible with this exact vehicle.":esc(DB.siteContent.products.pageDescription)}</p></div></div><div class="product-toolbar"><div class="wide"><input id="productSearch" type="search" value="${escAttr(state.productSearch)}" placeholder="Search products, brands, SKUs…"></div><select id="productCategoryFilter"><option value="all">All Categories</option><option value="Exterior" ${state.productCategoryFilter==="Exterior"?"selected":""}>Exterior</option><option value="Interior" ${state.productCategoryFilter==="Interior"?"selected":""}>Interior</option></select><select id="productSort"><option value="featured" ${state.productSort==="featured"?"selected":""}>Featured</option><option value="price-low" ${state.productSort==="price-low"?"selected":""}>Price: Low to High</option><option value="price-high" ${state.productSort==="price-high"?"selected":""}>Price: High to Low</option><option value="name" ${state.productSort==="name"?"selected":""}>Name A–Z</option></select></div><div class="car-pill-row"><div class="car-pill ${!state.prodBrand&&!state.prodModel&&!state.prodCar?'active':''}" data-action="prod-reset">All Brands</div>${brands.map(b=>`<div class="car-pill ${state.prodBrand===b.name?'active':''}" data-action="prod-pick-brand" data-brand="${escAttr(b.name)}">${esc(b.name)}</div>`).join("")}</div>${brandModelPillsHtml}<div class="product-results-meta"><span>${list.length} product${list.length===1?"":"s"} found</span><span>Click any product for full details</span></div>${list.length?`<div class="product-grid-pro">${list.map((p,i)=>renderProductCard(p,i)).join("")}</div>`:`<div class="empty-state">No products match this vehicle or your filters.</div>`}</div></section></main>${footerHtml()}${floatingWhatsappHtml()}`;
}
function productStockStatus(p) {
  const s = p?.stock;
  const threshold = Number(p?.lowStockThreshold ?? 5);
  if (s === 0) return { code: "out", label: "Out of Stock", cls: "is-out" };
  if (s !== null && s !== undefined && s !== "" && Number(s) <= threshold) {
    return { code: "low", label: `Low Stock (${Number(s)} left)`, cls: "is-low" };
  }
  if (s !== null && s !== undefined && s !== "") {
    return { code: "in", label: `In Stock (${Number(s)})`, cls: "is-in" };
  }
  return { code: "untracked", label: "Available", cls: "is-in" };
}

function inventoryMetrics() {
  let trackedSkus = 0;
  let totalUnits = 0;
  let lowStockList = [];
  let outOfStockList = [];
  let untrackedList = [];
  let costValue = 0;
  let retailValue = 0;

  for (const p of DB.products) {
    const hasStock = p.stock !== null && p.stock !== undefined && p.stock !== "";
    if (!hasStock) {
      untrackedList.push(p);
      continue;
    }
    const qty = Number(p.stock);
    const thr = Number(p.lowStockThreshold ?? 5);
    trackedSkus++;
    totalUnits += qty;
    if (qty === 0) outOfStockList.push(p);
    else if (qty <= thr) lowStockList.push(p);
    if (p.costPrice !== null && p.costPrice !== undefined) {
      costValue += qty * Number(p.costPrice);
    }
    retailValue += qty * Number(p.price || 0);
  }

  return {
    totalSkus: DB.products.length,
    trackedSkus,
    totalUnits,
    lowStockList,
    outOfStockList,
    untrackedList,
    costValue,
    retailValue
  };
}

function renderProductCard(p, i = 0) {

  const old = Number(p.oldPrice || 0);
  const price = Number(p.price || 0);
  const hasPrice = price > 0;
  const sale = hasPrice && old > price;
  const stk = productStockStatus(p);

  const outOfStock = stk.code === "out";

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
            : `<div class="ph sm-ph-light"><span>No Photo Available</span></div>`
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

        ${
          hasPrice
            ? `<button
                 class="product-hover-cart"
                 type="button"
                 data-action="add-to-cart"
                 data-id="${escAttr(p.id)}"
                 ${outOfStock ? "disabled" : ""}
                 aria-label="Add to Cart"
                 title="${outOfStock ? "Out of stock" : "Add to Cart"}"
               >
                 🛒
               </button>`
            : `<button
                 class="product-hover-cart"
                 type="button"
                 data-action="product-detail"
                 data-id="${escAttr(p.id)}"
                 aria-label="View Details"
                 title="View Details"
               >
                 →
               </button>`
        }

      </div>


      <!-- PRODUCT DETAILS -->
      <div class="card__body compact-product-body">

        <h3>${esc(p.name)}</h3>

        <div class="compact-product-prices">

          ${
            hasPrice
              ? `<span class="price">${money(price)}</span>${sale ? `<span class="product-old-price">${money(old)}</span>` : ""}`
              : `<span class="price sm-price-tba">Price on Request</span>`
          }

        </div>
        <span class="stock-pill ${stk.cls}">${esc(stk.label)}</span>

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
  const hasPrice = price > 0;
  const sale = hasPrice && old > price;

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
                ${
                  hasPrice
                    ? `<span class="price">${money(price)}</span>${sale ? `<span class="product-old-price">${money(old)}</span>` : ""}`
                    : `<span class="price sm-price-tba">Price Upon Request</span>`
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
                  Availability
                </span>
                <p><span class="stock-pill ${productStockStatus(p).cls}">${esc(productStockStatus(p).label)}</span></p>
              </div>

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

                ${
                  hasPrice
                    ? `<button
                        class="btn btn--primary"
                        data-action="add-to-cart"
                        data-id="${escAttr(p.id)}"
                        ${p.stock === 0 ? "disabled" : ""}
                      >
                        Add to Cart
                      </button>`
                    : `<button
                        class="btn btn--primary"
                        data-action="go"
                        data-route="contact"
                      >
                        Request Quote →
                      </button>`
                }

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
function calcOrderTotals(items) {
  const subtotal = items.reduce((sum, x) => sum + Number(x.product.price || 0) * x.qty, 0);
  const shipping = items.length ? (subtotal >= 15000 ? 0 : 350) : 0;
  return { subtotal, shipping, total: subtotal + shipping };
}

function openOrderInvoice(order) {
  if (!order) return;
  const items = Array.isArray(order.order_items)
    ? order.order_items
    : (Array.isArray(order.items) ? order.items : []);
  const addr = order.shipping_address || {};
  const win = window.open("", "_blank", "width=820,height=900");
  if (!win) {
    showToast("Allow pop-ups to print invoice.", true);
    return;
  }
  const rowsHtml = items.map(it => `
    <tr>
      <td>${esc(it.product_name || it.name || "Part")}${it.sku ? `<div style="color:#667085;font-size:11px;">SKU: ${esc(it.sku)}</div>` : ""}</td>
      <td style="text-align:center;">${Number(it.quantity || it.qty || 1)}</td>
      <td style="text-align:right;">${money(it.unit_price || it.price || 0)}</td>
      <td style="text-align:right;">${money(it.total_price || (Number(it.unit_price || it.price || 0) * Number(it.quantity || it.qty || 1)))}</td>
    </tr>`).join("");

  win.document.write(`<!DOCTYPE html><html><head><title>Invoice ${esc(order.order_number)}</title>
  <style>
    body{font-family:Arial,sans-serif;color:#1c2430;margin:32px;line-height:1.5;}
    .top{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid #bd0609;padding-bottom:16px;margin-bottom:24px;}
    .brand{font-size:22px;font-weight:800;letter-spacing:1px;color:#0b0d10;text-transform:uppercase;}
    .meta{text-align:right;font-size:13px;}
    .grid{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-bottom:24px;font-size:13px;}
    .box{background:#f5f6f8;border:1px solid #dfe3e8;padding:14px;border-radius:6px;}
    table{width:100%;border-collapse:collapse;margin-bottom:20px;font-size:13px;}
    th{background:#12161b;color:#fff;text-align:left;padding:10px;text-transform:uppercase;font-size:11px;}
    td{padding:10px;border-bottom:1px solid #dfe3e8;}
    .totals{width:280px;margin-left:auto;font-size:14px;}
    .totals div{display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #dfe3e8;}
    .totals .grand{font-size:17px;font-weight:800;color:#bd0609;border-bottom:0;padding-top:10px;}
    @media print{.no-print{display:none;}}
  </style></head><body>
    <div class="top">
      <div>
        <div class="brand">${esc(DB.siteContent.global.brand || "Shehshah Motors")}</div>
        <div style="font-size:12px;color:#667085;">${esc(DB.siteContent.contact.address || "")} · ${esc(DB.siteContent.contact.phone || "")}</div>
      </div>
      <div class="meta">
        <div><strong>INVOICE: ${esc(order.order_number)}</strong></div>
        <div>Date: ${new Date(order.created_at || Date.now()).toLocaleString()}</div>
        <div>Status: <strong style="text-transform:uppercase;">${esc(order.status || "pending")}</strong></div>
      </div>
    </div>
    <div class="grid">
      <div class="box">
        <strong>Bill / Ship To</strong><br>
        ${esc(order.customer_name || "")}<br>
        ${esc(order.customer_phone || "")}<br>
        ${order.customer_email ? esc(order.customer_email) + "<br>" : ""}
        ${esc([addr.address, addr.city].filter(Boolean).join(", ") || "—")}
      </div>
      <div class="box">
        <strong>Order &amp; Vehicle Details</strong><br>
        Payment Method: ${esc(String(order.payment_method || "cod").toUpperCase())}<br>
        Payment Status: ${esc(String(order.payment_status || "pending").toUpperCase())}<br>
        Vehicle: ${esc(order.vehicle_info || "Not specified")}<br>
        ${order.notes ? "Notes: " + esc(order.notes) : ""}
      </div>
    </div>
    <table>
      <thead><tr><th>Item</th><th style="text-align:center;">Qty</th><th style="text-align:right;">Unit Price</th><th style="text-align:right;">Total</th></tr></thead>
      <tbody>${rowsHtml}</tbody>
    </table>
    <div class="totals">
      <div><span>Subtotal</span><span>${money(order.subtotal || 0)}</span></div>
      <div><span>Shipping</span><span>${Number(order.shipping_fee || 0) === 0 ? "FREE" : money(order.shipping_fee)}</span></div>
      <div class="grand"><span>Total</span><span>${money(order.total || 0)}</span></div>
    </div>
    <button class="no-print" onclick="window.print()" style="margin-top:24px;padding:10px 18px;background:#bd0609;color:#fff;border:0;border-radius:4px;cursor:pointer;font-weight:700;">Print / Save as PDF</button>
  </body></html>`);
  win.document.close();
}

function cartHtml(){
  const items=cartProducts();
  const { subtotal, shipping, total } = calcOrderTotals(items);
  return `${navHtml()}<main class="page-transition"><section class="section page-with-bg"><div class="wrap"><div class="favorite-page-head"><div><span class="eyebrow">Online shopping</span><h1 style="font-size:clamp(2rem,4vw,3.4rem);">Shopping Cart</h1><p>Review your products before placing your order.</p></div><span class="badge">${cartCount()} item${cartCount()===1?"":"s"}</span></div>${items.length?`<div class="cart-layout"><div class="cart-list">${items.map(({product,qty})=>`
    <div class="cart-item">
      ${product.image?`<img class="cart-item__image" src="${escAttr(product.image)}" alt="${escAttr(product.name)}">`:`<div class="cart-item__image"></div>`}
      <div><div class="cart-item__name">${esc(product.name)}</div><div class="cart-item__meta">${esc(product.brand||product.category||"Automotive")} · ${product.allVehicles?"All Vehicles":esc(productVehicleFitments(product).map(f=>`${f.brand} ${f.model}`).join(", ")||"Genuine Part")}</div><div class="cart-item__price">${money(Number(product.price||0)*qty)}</div><div class="qty-control"><button data-action="cart-qty" data-id="${escAttr(product.id)}" data-qty="${qty-1}" ${qty<=1?"disabled":""}>−</button><span>${qty}</span><button data-action="cart-qty" data-id="${escAttr(product.id)}" data-qty="${qty+1}">+</button></div></div>
      <div class="cart-item__controls"><button class="btn btn--danger btn--sm" data-action="remove-cart-item" data-id="${escAttr(product.id)}">Remove</button></div>
    </div>`).join("")}</div><aside class="cart-summary"><span class="eyebrow">Order Summary</span><h3>Cart Total</h3><div class="cart-summary__row"><span>Items</span><strong>${cartCount()}</strong></div><div class="cart-summary__row"><span>Subtotal</span><strong>${money(subtotal)}</strong></div><div class="cart-summary__row"><span>Shipping</span><strong>${shipping===0?"FREE":money(shipping)}</strong></div><div class="cart-summary__row cart-summary__total"><span>Total</span><strong>${money(total)}</strong></div><p class="helptext" style="margin:14px 0 18px;">Free nationwide delivery on orders of PKR 15,000 or more.</p><button class="btn btn--primary btn--block" data-action="go" data-route="checkout">Proceed to Checkout →</button><button class="btn btn--ghost btn--block" style="margin-top:10px;" data-action="clear-cart">Clear Cart</button></aside></div>`:`<div class="empty-state"><h3>Your cart is empty.</h3><p>Add products to your cart to start an order.</p><button class="btn btn--primary" data-action="prod-all">Start Shopping →</button></div>`}</div></section></main>${footerHtml()}${floatingWhatsappHtml()}`;
}

function checkoutHtml() {
  const items = cartProducts();
  if (!items.length) {
    return `${navHtml()}<main class="page-transition"><section class="section page-with-bg"><div class="wrap"><div class="empty-state"><h3>Your cart is empty.</h3><p>Add parts before checking out.</p><button class="btn btn--primary" data-action="prod-all">Browse Products →</button></div></div></section></main>${footerHtml()}${floatingWhatsappHtml()}`;
  }
  const { subtotal, shipping, total } = calcOrderTotals(items);
  return `
    ${navHtml()}
    <main class="page-transition">
      <section class="section page-with-bg">
        <div class="wrap">
          <button class="page-back" data-action="go" data-route="cart">← Back to Cart</button>
          <div class="favorite-page-head">
            <div>
              <span class="eyebrow">Secure Order Placement</span>
              <h1 style="font-size:clamp(2rem,4vw,3.2rem);">Checkout</h1>
              <p>Complete your delivery details. Stock is verified and reserved automatically upon confirmation.</p>
            </div>
          </div>
          <div class="cart-layout">
            <div class="panel" style="margin:0;">
              <form data-form="checkout">
                <h3 style="margin-bottom:16px;">Customer &amp; Delivery Information</h3>
                <div class="form-grid">
                  <div class="field"><label>Full Name *</label><input type="text" name="customerName" required placeholder="Your full name"></div>
                  <div class="field"><label>Phone / WhatsApp Number *</label><input type="tel" name="customerPhone" required placeholder="03xx xxxxxxx"></div>
                  <div class="field"><label>Email (optional)</label><input type="email" name="customerEmail" value="${escAttr(state.user?.email || "")}" placeholder="you@example.com"></div>
                  <div class="field"><label>City *</label><input type="text" name="city" required placeholder="e.g. Lahore, Karachi, Islamabad"></div>
                  <div class="field full"><label>Complete Street Address *</label><input type="text" name="address" required placeholder="House / Street / Sector / Landmark"></div>
                  <div class="field full"><label>Your Vehicle Make, Model &amp; Year (recommended for fitment verification)</label><input type="text" name="vehicleInfo" placeholder="e.g. Honda Civic 2022 / Toyota Corolla Altis"></div>
                  <div class="field full">
                    <label>Payment Method *</label>
                    <select name="paymentMethod" required>
                      <option value="cod">Cash on Delivery (COD)</option>
                      <option value="bank_transfer">Bank Transfer (IBAN / Raast — details shown after order)</option>
                    </select>
                  </div>
                  <div class="field full"><label>Order Notes (optional)</label><textarea name="notes" rows="2" placeholder="Preferred delivery time or installation inquiry…"></textarea></div>
                </div>
                <button class="btn btn--primary btn--block" type="submit" ${state.checkoutSubmitting ? "disabled" : ""}>
                  ${state.checkoutSubmitting ? "Placing Order…" : `Place Order (${money(total)}) →`}
                </button>
              </form>
            </div>
            <aside class="cart-summary">
              <span class="eyebrow">Order Review</span>
              <h3>${cartCount()} Item${cartCount()===1?"":"s"}</h3>
              <div style="margin:12px 0;">
                ${items.map(({ product, qty }) => `
                  <div class="cart-summary__row">
                    <span>${esc(product.name)} × ${qty}</span>
                    <strong>${money(Number(product.price || 0) * qty)}</strong>
                  </div>`).join("")}
              </div>
              <div class="cart-summary__row"><span>Subtotal</span><strong>${money(subtotal)}</strong></div>
              <div class="cart-summary__row"><span>Shipping</span><strong>${shipping===0?"FREE":money(shipping)}</strong></div>
              <div class="cart-summary__row cart-summary__total"><span>Total</span><strong>${money(total)}</strong></div>
              <p class="helptext" style="margin:14px 0 0;">Live prices &amp; stock are verified on our server when you place the order.</p>
            </aside>
          </div>
        </div>
      </section>
    </main>
    ${footerHtml()}${floatingWhatsappHtml()}
  `;
}

function orderSuccessHtml() {
  const r = state.lastOrderReceipt;
  if (!r) {
    return `${navHtml()}<main class="page-transition"><section class="section page-with-bg"><div class="wrap"><div class="empty-state"><h3>No recent order found.</h3><p>You can check an existing order using Track Order.</p><button class="btn btn--primary" data-action="go" data-route="track-order">Track Order →</button></div></div></section></main>${footerHtml()}${floatingWhatsappHtml()}`;
  }
  return `
    ${navHtml()}
    <main class="page-transition">
      <section class="section page-with-bg">
        <div class="wrap">
          <div class="panel" style="max-width:760px;margin:0 auto;">
            <span class="eyebrow" style="color:var(--ok);">Order Confirmed</span>
            <h1 style="margin:6px 0 8px;">Thank you! Order ${esc(r.order_number)}</h1>
            <p class="helptext" style="margin-bottom:20px;">Save your order number and phone number to track status anytime.</p>
            <div class="card-grid" style="margin-bottom:20px;">
              <div class="panel" style="margin:0;"><span class="eyebrow">Order #</span><strong>${esc(r.order_number)}</strong></div>
              <div class="panel" style="margin:0;"><span class="eyebrow">Status</span><strong style="text-transform:uppercase;">${esc(r.status)}</strong></div>
              <div class="panel" style="margin:0;"><span class="eyebrow">Total</span><strong>${money(r.total)}</strong></div>
            </div>
            ${r.payment_method === "bank_transfer" ? `
              <div class="inv-alert-banner" style="margin-bottom:20px;">
                <div><strong>Bank Transfer Instructions:</strong> Please share your transfer screenshot on WhatsApp (${esc(DB.siteContent.contact.phone || "")}) referencing <strong>${esc(r.order_number)}</strong> so our team confirms dispatch.</div>
              </div>` : ""}
            <div style="display:flex;gap:10px;flex-wrap:wrap;">
              <button class="btn btn--primary" type="button" data-action="print-last-invoice">🖨 Print Invoice</button>
              <button class="btn btn--ghost" type="button" data-action="go" data-route="track-order">Track Order</button>
              <button class="btn btn--ghost" type="button" data-action="prod-all">Continue Shopping</button>
            </div>
          </div>
        </div>
      </section>
    </main>
    ${footerHtml()}${floatingWhatsappHtml()}
  `;
}

function trackOrderHtml() {
  const o = state.trackedOrder;
  const steps = ["pending", "confirmed", "processing", "shipped", "delivered"];
  const activeIdx = o ? steps.indexOf(o.status) : -1;
  return `
    ${navHtml()}
    <main class="page-transition">
      <section class="section page-with-bg">
        <div class="wrap">
          <div style="max-width:760px;margin:0 auto;">
            <span class="eyebrow">Order Status Lookup</span>
            <h1 style="font-size:clamp(2rem,4vw,3.2rem);">Track Your Order</h1>
            <p>Enter your Order Number (e.g. SM-20261212-XXXXXX) and the phone number used at checkout.</p>
            <div class="panel">
              <form data-form="track-order">
                <div class="form-grid">
                  <div class="field"><label>Order Number *</label><input type="text" name="orderNumber" required placeholder="SM-YYYYMMDD-XXXXXX" value="${escAttr(o?.order_number || "")}"></div>
                  <div class="field"><label>Phone Number *</label><input type="tel" name="phone" required placeholder="03xx xxxxxxx"></div>
                </div>
                <button class="btn btn--primary" type="submit">Check Status →</button>
              </form>
              ${state.trackOrderError ? `<p style="color:var(--danger);margin-top:14px;font-size:.88rem;">${esc(state.trackOrderError)}</p>` : ""}
            </div>
            ${o ? `
              <div class="panel">
                <div class="admin-head" style="margin-bottom:16px;">
                  <div>
                    <span class="eyebrow">Order ${esc(o.order_number)}</span>
                    <h3 style="margin:0;">Status: ${esc(String(o.status || "").toUpperCase())}</h3>
                  </div>
                  <span class="badge">${esc(String(o.payment_method || "cod").toUpperCase())} · ${esc(String(o.payment_status || "pending").toUpperCase())}</span>
                </div>
                ${o.status === "cancelled" || o.status === "refunded" ? `
                  <div class="inv-alert-banner" style="border-left-color:var(--danger);">Order status is <strong>${esc(o.status.toUpperCase())}</strong>.</div>
                ` : `
                  <div class="order-stepper">
                    ${steps.map((s, idx) => `<div class="order-step ${idx <= activeIdx ? "is-done" : ""}">${esc(s)}</div>`).join("")}
                  </div>
                `}
                <p class="helptext" style="margin-top:14px;">Destination: <strong>${esc(o.city || "—")}</strong>${o.vehicle_info ? ` · Vehicle: <strong>${esc(o.vehicle_info)}</strong>` : ""} · Placed: ${new Date(o.created_at).toLocaleString()}</p>
                <div style="overflow:auto;margin-top:14px;">
                  <table class="admin-table">
                    <thead><tr><th>Item</th><th>Qty</th><th>Total</th></tr></thead>
                    <tbody>
                      ${(o.items || []).map(it => `<tr><td>${esc(it.product_name)}</td><td>${it.quantity}</td><td>${money(it.total_price)}</td></tr>`).join("")}
                    </tbody>
                  </table>
                </div>
                <div style="text-align:right;margin-top:12px;">
                  <div>Subtotal: ${money(o.subtotal)} · Shipping: ${Number(o.shipping_fee)===0?"FREE":money(o.shipping_fee)}</div>
                  <strong style="font-size:1.1rem;">Total: ${money(o.total)}</strong>
                </div>
              </div>
            ` : ""}
          </div>
        </div>
      </section>
    </main>
    ${footerHtml()}${floatingWhatsappHtml()}
  `;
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
  ${floatingWhatsappHtml()}
  `;
}

/* ================= ADMIN & STAFF AUTH (Supabase Auth + RBAC) ================= */
const STAFF_ALLOWED_SECTIONS = ["dashboard", "orders", "inventory", "products", "services", "messages"];

function isAuthorizedStaff() {
  return state.userRole === "admin" || state.userRole === "staff";
}

function canAccessAdminSection(section) {
  if (state.userRole === "admin") return true;
  if (state.userRole === "staff") return STAFF_ALLOWED_SECTIONS.includes(section);
  return false;
}

function clearAuthState() {
  state.user = null;
  state.userRole = null;
  state.isAdmin = false;
  try { localStorage.removeItem("sm_admin_session"); } catch (e) {}
}

async function applyAuthenticatedUser(user) {
  if (!user || !supabaseClient) {
    clearAuthState();
    return false;
  }

  const { data: profile, error: profileError } = await supabaseClient
    .from("profiles")
    .select("role, is_active")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || !profile) {
    console.warn("Authorized profile not found:", profileError);
    clearAuthState();
    return false;
  }

  if (profile.is_active === false) {
    clearAuthState();
    return false;
  }

  const role = String(profile.role || "").toLowerCase();
  if (role !== "admin" && role !== "staff") {
    clearAuthState();
    return false;
  }

  state.user = user;
  state.userRole = role;
  state.isAdmin = role === "admin";
  if (!canAccessAdminSection(state.adminSection)) {
    state.adminSection = "dashboard";
  }
  return true;
}

async function restoreAuthSession() {
  try {
    // Remove legacy insecure localStorage demo flag if present
    try { localStorage.removeItem("sm_admin_session"); } catch (e) {}
    if (!supabaseClient || !supabaseClient.auth) {
      clearAuthState();
      return;
    }
    const { data, error } = await supabaseClient.auth.getSession();
    if (error || !data?.session?.user) {
      clearAuthState();
      return;
    }
    await applyAuthenticatedUser(data.session.user);
  } catch (error) {
    console.error("Auth session restore failed:", error);
    clearAuthState();
  }
}

function adminLoginHtml(){
  return `
  ${navHtml()}
  <main class="sm-login-page">
    <div class="sm-login-shell">
      <aside class="sm-login-brand">
        <div>
          <div class="sm-login-brand__top">
            <img src="./images/logo.png" alt="Shehnshah Motors" class="sm-login-brand__logo">
            <span class="sm-login-brand__name">Shehnshah Motors</span>
          </div>
          <span class="eyebrow" style="color:#ff6b70;margin-top:24px;">Operations Portal</span>
          <h1>Store, Inventory &amp; Fulfillment Control</h1>
          <p class="sm-login-brand__lead">
            Authorized staff and administrator sign-in for live SKU management, customer orders, and reporting.
          </p>

          <div class="sm-login-features">
            <div class="sm-login-feature">
              <div class="sm-login-feature__icon" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/></svg>
              </div>
              <div>
                <strong>Real-Time Stock &amp; PO Ledger</strong>
                <span>Track warehouse bins, thresholds &amp; suppliers</span>
              </div>
            </div>
            <div class="sm-login-feature">
              <div class="sm-login-feature__icon" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="16" height="20" x="4" y="2" rx="2"/><line x1="8" x2="16" y1="6" y2="6"/><line x1="8" x2="16" y1="10" y2="10"/><line x1="8" x2="12" y1="14" y2="14"/></svg>
              </div>
              <div>
                <strong>Orders &amp; Printable Invoices</strong>
                <span>Manage COD/bank status and dispatch progress</span>
              </div>
            </div>
            <div class="sm-login-feature">
              <div class="sm-login-feature__icon" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/></svg>
              </div>
              <div>
                <strong>Supabase Auth &amp; Role Security</strong>
                <span>Strict Admin and Staff database policies</span>
              </div>
            </div>
          </div>
        </div>

        <a href="#home" data-action="go" data-route="home" class="sm-login-back">← Back to Storefront</a>
      </aside>

      <div class="sm-login-form-pane">
        <span class="eyebrow">Admin &amp; Staff Access</span>
        <h2>Sign in</h2>
        <p class="sm-login-sub">Sign in with your authorized Shehnshah Motors Supabase account.</p>

        <form data-form="admin-login">
          <div class="field">
            <label for="loginEmail">Work Email</label>
            <input id="loginEmail" type="email" name="email" placeholder="you@shehnshahmotors.com" autocomplete="email" required autofocus>
          </div>

          <div class="field">
            <label for="loginPassword">Password</label>
            <div class="sm-pw-wrap">
              <input id="loginPassword" type="password" name="password" placeholder="Enter your password" autocomplete="current-password" required>
              <button type="button" class="sm-pw-toggle" data-action="toggle-pw-vis" aria-label="Show or hide password" title="Show / Hide Password">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
              </button>
            </div>
          </div>

          <button class="btn btn--primary btn--block sm-login-submit" type="submit">
            Sign In to Portal →
          </button>
        </form>

        <div class="sm-login-footer">
          <span>Protected by Supabase Row-Level Security</span>
          <a href="#track-order" data-action="go" data-route="track-order">Customer Order Tracker →</a>
        </div>
      </div>
    </div>
  </main>
  ${footerHtml()}
  `;
}

/* ================= ADMIN SHELL ================= */
function adminHtml(){
  const allSections = [
    ["dashboard","Dashboard"],
    ["orders","Orders"],
    ["reports","Reports"],
    ["inventory","Inventory"],
    ["products","Products"],
    ["services","Services"],
    ["messages","Messages"],
    ["content","Website Content"],
    ["media","Media"],
    ["seo","SEO"],
    ["settings","Settings"]
  ];
  const sections = allSections.filter(([k]) => canAccessAdminSection(k));
  const activeSec = canAccessAdminSection(state.adminSection) ? state.adminSection : "dashboard";
  const roleBadge = state.userRole === "admin" ? "ADMIN" : "STAFF";

  return `
  ${navHtml()}
  <div class="wrap" style="padding-top:24px;">
    <div class="admin-shell">
      <aside class="admin-side">
        <div style="padding:10px 12px 14px;border-bottom:1px solid var(--line);margin-bottom:8px;">
          <span class="badge">${roleBadge}</span>
          <div class="helptext" style="margin-top:6px;word-break:break-word;">${esc(state.user?.email || "")}</div>
        </div>
        ${sections.map(([k,l])=>`<a href="javascript:void(0)" data-action="admin-section" data-section="${k}" class="${activeSec===k?'active':''}">${l}</a>`).join("")}
        <a href="javascript:void(0)" data-action="admin-logout" style="color:var(--danger);margin-top:10px;">Log Out</a>
      </aside>
      <main class="admin-main">
        ${activeSec==="dashboard" ? adminDashboardHtml() : ""}
        ${activeSec==="orders" ? adminOrdersHtml() : ""}
        ${activeSec==="reports" ? adminReportsHtml() : ""}
        ${activeSec==="inventory" ? adminInventoryHtml() : ""}
        ${activeSec==="products" ? adminProductsHtml() : ""}
        ${activeSec==="services" ? adminServicesHtml() : ""}
        ${activeSec==="messages" ? adminMessagesHtml() : ""}
        ${activeSec==="content" ? adminContentHtml() : ""}
        ${activeSec==="media" ? adminMediaHtml() : ""}
        ${activeSec==="seo" ? adminSeoHtml() : ""}
        ${activeSec==="settings" ? adminSettingsHtml() : ""}
      </main>
    </div>
  </div>
  ${footerHtml()}
  `;
}


/* ---- Admin: Dashboard ---- */
function adminDashboardHtml(){
  const unread = DB.messages.length;
  const inv = inventoryMetrics();
  const alertsCount = inv.lowStockList.length + inv.outOfStockList.length;
  const pendingOrders = DB.orders.filter(o => o.status === "pending" || o.status === "confirmed").length;
  return `
    <div class="admin-head">
      <div>
        <span class="eyebrow">Control Center</span>
        <h2 style="margin:0;">Dashboard</h2>
      </div>
    </div>

    ${pendingOrders ? `
      <div class="inv-alert-banner" style="border-left-color:var(--accent);">
        <div>
          <strong>Pending Orders:</strong> ${pendingOrders} customer order${pendingOrders===1?"":"s"} waiting for confirmation or dispatch.
        </div>
        <button class="btn btn--primary btn--sm" data-action="admin-section" data-section="orders">Manage Orders →</button>
      </div>
    ` : ""}

    ${alertsCount ? `
      <div class="inv-alert-banner">
        <div>
          <strong>Inventory Alert:</strong> ${inv.outOfStockList.length} out-of-stock and ${inv.lowStockList.length} low-stock SKU${inv.lowStockList.length===1?"":"s"} need restocking.
        </div>
        <button class="btn btn--primary btn--sm" data-action="admin-section" data-section="inventory">Open Inventory →</button>
      </div>
    ` : ""}

    <div class="card-grid" style="margin-bottom:26px;">
      <div class="panel" style="margin:0;">
        <span class="eyebrow">Orders</span>
        <h2 style="margin:0;">${DB.orders.length}</h2>
        <p class="helptext">${pendingOrders} pending / confirmed.</p>
      </div>
      <div class="panel" style="margin:0;">
        <span class="eyebrow">Products</span>
        <h2 style="margin:0;">${DB.products.length}</h2>
        <p class="helptext">${inv.totalUnits} units across ${inv.trackedSkus} tracked SKUs.</p>
      </div>
      <div class="panel" style="margin:0;">
        <span class="eyebrow">Stock Alerts</span>
        <h2 style="margin:0;color:${alertsCount ? 'var(--caution)' : 'var(--ok)'};">${alertsCount}</h2>
        <p class="helptext">${inv.outOfStockList.length} out · ${inv.lowStockList.length} low threshold.</p>
      </div>
      ${state.userRole === "admin" ? `
      <div class="panel" style="margin:0;">
        <span class="eyebrow">Stock Cost Value</span>
        <h2 style="margin:0;">${money(inv.costValue)}</h2>
        <p class="helptext">Retail value: ${money(inv.retailValue)}</p>
      </div>` : `
      <div class="panel" style="margin:0;">
        <span class="eyebrow">Messages</span>
        <h2 style="margin:0;">${unread}</h2>
        <p class="helptext">Contact enquiries received.</p>
      </div>`}
    </div>

    <div class="panel">
      <h3>Quick Actions</h3>
      <div class="kicker-btn-row">
        <div class="kicker-btn" data-action="admin-section" data-section="orders">
          <span class="num">01</span><h3>Manage Orders</h3><p>Confirm dispatch, print invoices &amp; update status.</p>
        </div>
        <div class="kicker-btn" data-action="admin-section" data-section="inventory">
          <span class="num">02</span><h3>Inventory &amp; Stock</h3><p>Adjust quantities, track low stock &amp; receive POs.</p>
        </div>
        <div class="kicker-btn" data-action="admin-section" data-section="products">
          <span class="num">03</span><h3>Add Product</h3><p>Manage products, prices &amp; fitments.</p>
        </div>
        <div class="kicker-btn" data-action="admin-section" data-section="services">
          <span class="num">04</span><h3>Manage Services</h3><p>Manage PPF and modifications.</p>
        </div>
      </div>
    </div>

    <div class="panel">
      <h3>Production Roadmap</h3>
      <p class="helptext" style="margin-top:6px;">
        Phases 01–07 active: Supabase Auth &amp; RBAC, Inventory Ledger, Online Checkout &amp; Invoices, Cloud CMS/Media, Live Chatbot Backend &amp; Fitment Advisor, Reports &amp; Analytics, Dynamic SEO, and Live Staff Role Management.
      </p>
    </div>
  `;
}

/* ---- Admin: Business Analytics & Reports (Phase 06) ---- */
function computeReportMetrics() {
  const activeOrders = DB.orders.filter(o => o.status !== "cancelled" && o.status !== "refunded");
  const grossRevenue = activeOrders.reduce((s, o) => s + Number(o.total || 0), 0);
  const paidRevenue = activeOrders
    .filter(o => o.payment_status === "paid")
    .reduce((s, o) => s + Number(o.total || 0), 0);
  const avgOrderValue = activeOrders.length ? Math.round(grossRevenue / activeOrders.length) : 0;

  let trackedCostRevenue = 0;
  let trackedCostTotal = 0;
  let untrackedLineItems = 0;
  const skuMap = new Map();

  for (const o of activeOrders) {
    for (const item of (o.order_items || [])) {
      const prod = DB.products.find(p => p.id === item.product_id);
      const qty = Number(item.quantity || 0);
      const lineTotal = Number(item.line_total || (Number(item.unit_price || 0) * qty));
      const key = item.product_id || item.product_name || "Unknown Item";
      const cur = skuMap.get(key) || {
        productId: item.product_id || "",
        name: item.product_name || prod?.name || "Unknown Product",
        sku: item.sku || prod?.sku || "",
        units: 0,
        revenue: 0,
        cost: 0,
        hasCost: Boolean(prod && prod.costPrice !== null && prod.costPrice !== undefined)
      };
      cur.units += qty;
      cur.revenue += lineTotal;
      if (prod && prod.costPrice !== null && prod.costPrice !== undefined) {
        const itemCost = qty * Number(prod.costPrice);
        cur.cost += itemCost;
        trackedCostRevenue += lineTotal;
        trackedCostTotal += itemCost;
      } else {
        untrackedLineItems += qty;
      }
      skuMap.set(key, cur);
    }
  }

  const estGrossProfit = trackedCostRevenue - trackedCostTotal;
  const estMarginPct = trackedCostRevenue > 0 ? (estGrossProfit / trackedCostRevenue) * 100 : 0;
  const topProducts = Array.from(skuMap.values()).sort((a, b) => b.revenue - a.revenue);

  const statuses = ["pending", "confirmed", "packed", "shipped", "delivered", "cancelled", "refunded"];
  const statusBreakdown = statuses.map(st => {
    const list = DB.orders.filter(o => o.status === st);
    return {
      status: st,
      count: list.length,
      total: list.reduce((s, o) => s + Number(o.total || 0), 0)
    };
  });

  const paymentMethods = ["cod", "bank_transfer"].map(pm => {
    const list = activeOrders.filter(o => o.payment_method === pm);
    return {
      method: pm === "cod" ? "Cash on Delivery" : "Bank Transfer",
      count: list.length,
      total: list.reduce((s, o) => s + Number(o.total || 0), 0),
      paidTotal: list.filter(o => o.payment_status === "paid").reduce((s, o) => s + Number(o.total || 0), 0)
    };
  });

  return {
    totalOrders: DB.orders.length,
    activeOrderCount: activeOrders.length,
    grossRevenue,
    paidRevenue,
    avgOrderValue,
    trackedCostRevenue,
    trackedCostTotal,
    estGrossProfit,
    estMarginPct,
    untrackedLineItems,
    topProducts,
    statusBreakdown,
    paymentMethods
  };
}

function adminReportsHtml() {
  if (state.userRole !== "admin") {
    return `<div class="panel"><div class="empty-state">Business financial reports are restricted to Admin users.</div></div>`;
  }
  const rep = computeReportMetrics();
  const inv = inventoryMetrics();

  return `
    <div class="admin-head">
      <div>
        <span class="eyebrow">Business Intelligence</span>
        <h2 style="margin:0;">Reports &amp; Analytics</h2>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button class="btn btn--ghost btn--sm" data-action="export-sales-csv">⬇ Export Sales CSV</button>
        <button class="btn btn--primary btn--sm" data-action="export-top-products-csv">⬇ Export Top Products CSV</button>
      </div>
    </div>

    <div class="card-grid" style="margin-bottom:20px;">
      <div class="panel" style="margin:0;">
        <span class="eyebrow">Gross Sales (Active)</span>
        <h2 style="margin:0;">${money(rep.grossRevenue)}</h2>
        <p class="helptext">${rep.activeOrderCount} non-cancelled of ${rep.totalOrders} total orders.</p>
      </div>
      <div class="panel" style="margin:0;">
        <span class="eyebrow">Collected / Paid</span>
        <h2 style="margin:0;color:var(--ok);">${money(rep.paidRevenue)}</h2>
        <p class="helptext">Outstanding COD/unpaid: ${money(Math.max(0, rep.grossRevenue - rep.paidRevenue))}</p>
      </div>
      <div class="panel" style="margin:0;">
        <span class="eyebrow">Average Order Value</span>
        <h2 style="margin:0;">${money(rep.avgOrderValue)}</h2>
        <p class="helptext">Across confirmed &amp; active customer orders.</p>
      </div>
      <div class="panel" style="margin:0;">
        <span class="eyebrow">Est. Gross Profit</span>
        <h2 style="margin:0;color:${rep.estGrossProfit >= 0 ? 'var(--ok)' : 'var(--danger)'};">${money(rep.estGrossProfit)}</h2>
        <p class="helptext">
          ${rep.trackedCostRevenue > 0 ? `Margin: ${rep.estMarginPct.toFixed(1)}% on cost-tracked SKUs.` : "Add SKU cost prices in Inventory to calculate profit."}
          ${rep.untrackedLineItems > 0 ? ` (${rep.untrackedLineItems} sold units lack cost price.)` : ""}
        </p>
      </div>
    </div>

    <div class="split-2" style="margin-bottom:20px;">
      <div class="panel" style="margin:0;">
        <div class="admin-head" style="margin-bottom:10px;">
          <div>
            <span class="eyebrow">Pipeline</span>
            <h3 style="margin:0;">Order Status Funnel</h3>
          </div>
          <span class="badge">${rep.totalOrders} orders</span>
        </div>
        <div style="display:grid;gap:10px;">
          ${rep.statusBreakdown.map(s => {
            const pct = rep.totalOrders ? Math.round((s.count / rep.totalOrders) * 100) : 0;
            return `
              <div>
                <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.86rem;margin-bottom:4px;">
                  <span><strong style="text-transform:uppercase;letter-spacing:0.04em;">${esc(s.status)}</strong> · ${s.count} order${s.count===1?"":"s"} (${pct}%)</span>
                  <span style="font-family:var(--mono);font-weight:700;">${money(s.total)}</span>
                </div>
                <div style="height:7px;border-radius:999px;background:var(--line);overflow:hidden;">
                  <div style="height:100%;width:${pct}%;background:${(s.status==="cancelled"||s.status==="refunded") ? "var(--danger)" : (s.status==="delivered" ? "var(--ok)" : "var(--accent)")};"></div>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      </div>

      <div class="panel" style="margin:0;">
        <div class="admin-head" style="margin-bottom:10px;">
          <div>
            <span class="eyebrow">Payments &amp; Stock Capital</span>
            <h3 style="margin:0;">Channel &amp; Inventory Snapshot</h3>
          </div>
        </div>
        <table class="admin-table" style="margin-bottom:14px;">
          <thead>
            <tr><th>Method</th><th>Orders</th><th>Gross</th><th>Paid</th></tr>
          </thead>
          <tbody>
            ${rep.paymentMethods.map(pm => `
              <tr>
                <td><strong>${esc(pm.method)}</strong></td>
                <td>${pm.count}</td>
                <td>${money(pm.total)}</td>
                <td style="color:var(--ok);font-weight:700;">${money(pm.paidTotal)}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
        <div style="padding:12px;border:1px solid var(--line);border-radius:10px;display:grid;gap:6px;font-size:0.86rem;">
          <div style="display:flex;justify-content:space-between;">
            <span style="color:var(--muted);">Warehouse Stock Cost Valuation</span>
            <strong>${money(inv.costValue)}</strong>
          </div>
          <div style="display:flex;justify-content:space-between;">
            <span style="color:var(--muted);">Warehouse Retail Valuation</span>
            <strong>${money(inv.retailValue)}</strong>
          </div>
          <div style="display:flex;justify-content:space-between;">
            <span style="color:var(--muted);">Potential Unrealized Stock Margin</span>
            <strong style="color:var(--ok);">${money(Math.max(0, inv.retailValue - inv.costValue))}</strong>
          </div>
        </div>
      </div>
    </div>

    <div class="panel">
      <div class="admin-head" style="margin-bottom:12px;">
        <div>
          <span class="eyebrow">Catalog Performance</span>
          <h3 style="margin:0;">Top-Selling Products</h3>
        </div>
        <span class="badge">${rep.topProducts.length} SKUs sold</span>
      </div>
      ${rep.topProducts.length ? `
        <div style="overflow-x:auto;">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>Units Sold</th>
                <th>Revenue</th>
                <th>Est. Profit</th>
                <th>Live Stock</th>
              </tr>
            </thead>
            <tbody>
              ${rep.topProducts.slice(0, 20).map(item => {
                const liveProd = DB.products.find(p => p.id === item.productId);
                const stk = liveProd ? productStockStatus(liveProd) : null;
                const profit = item.hasCost ? (item.revenue - item.cost) : null;
                return `
                  <tr>
                    <td><strong>${esc(item.name)}</strong></td>
                    <td style="font-family:var(--mono);font-size:0.82rem;">${esc(item.sku || "—")}</td>
                    <td><strong>${item.units}</strong></td>
                    <td><strong>${money(item.revenue)}</strong></td>
                    <td style="color:${profit === null ? 'var(--muted)' : (profit >= 0 ? 'var(--ok)' : 'var(--danger)')};">
                      ${profit === null ? "No cost set" : money(profit)}
                    </td>
                    <td>${stk ? `<span class="stock-pill ${stk.cls}">${esc(stk.label)}</span>` : '<span class="helptext">Removed</span>'}</td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>
      ` : `<div class="empty-state">No product line items recorded in active orders yet.</div>`}
    </div>
  `;
}

/* ---- Admin: Orders Management (Phase 03) ---- */
function adminOrdersHtml() {
  const isAdmin = state.userRole === "admin";
  const filter = state.orderStatusFilter || "all";
  const q = String(state.orderSearch || "").trim().toLowerCase();

  const filtered = DB.orders.filter(o => {
    if (filter !== "all" && o.status !== filter) return false;
    if (!q) return true;
    const addr = o.shipping_address || {};
    return [o.order_number, o.customer_name, o.customer_phone, o.customer_email, addr.city, o.vehicle_info]
      .join(" ")
      .toLowerCase()
      .includes(q);
  });

  const selected = state.selectedOrderId
    ? DB.orders.find(o => o.id === state.selectedOrderId)
    : null;

  const grossRevenue = DB.orders
    .filter(o => o.status !== "cancelled" && o.status !== "refunded")
    .reduce((sum, o) => sum + Number(o.total || 0), 0);

  const pendingCount = DB.orders.filter(o => o.status === "pending" || o.status === "confirmed").length;
  const statuses = ["all","pending","confirmed","processing","shipped","delivered","cancelled","refunded"];

  return `
    <div class="admin-head">
      <div>
        <span class="eyebrow">Sales &amp; Fulfillment</span>
        <h2 style="margin:0;">Orders</h2>
      </div>
      <button class="btn btn--ghost btn--sm" type="button" data-action="refresh-orders">↻ Refresh Orders</button>
    </div>

    <div class="card-grid" style="margin-bottom:22px;">
      <div class="panel" style="margin:0;">
        <span class="eyebrow">Total Orders</span>
        <h2 style="margin:0;">${DB.orders.length}</h2>
        <p class="helptext">Recorded storefront orders.</p>
      </div>
      <div class="panel" style="margin:0;">
        <span class="eyebrow">Active Queue</span>
        <h2 style="margin:0;color:var(--caution);">${pendingCount}</h2>
        <p class="helptext">Pending or awaiting dispatch.</p>
      </div>
      ${isAdmin ? `
      <div class="panel" style="margin:0;">
        <span class="eyebrow">Order Volume</span>
        <h2 style="margin:0;">${money(grossRevenue)}</h2>
        <p class="helptext">Excludes cancelled &amp; refunded orders.</p>
      </div>` : ""}
    </div>

    ${selected ? `
      <div class="panel" style="border-color:var(--accent);">
        <div class="admin-head" style="margin-bottom:14px;">
          <div>
            <span class="eyebrow">Order Inspector</span>
            <h3 style="margin:0;">${esc(selected.order_number)} · ${esc(selected.customer_name)}</h3>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn btn--ghost btn--sm" type="button" data-action="print-invoice" data-id="${escAttr(selected.id)}">🖨 Print Invoice</button>
            <button class="btn btn--ghost btn--sm" type="button" data-action="close-order-detail">Close</button>
          </div>
        </div>
        <div class="form-grid" style="margin-bottom:16px;">
          <div class="panel" style="margin:0;padding:16px;">
            <span class="eyebrow">Customer &amp; Delivery</span>
            <div><strong>${esc(selected.customer_name)}</strong> · ${esc(selected.customer_phone)}</div>
            ${selected.customer_email ? `<div class="helptext" style="margin:2px 0;">${esc(selected.customer_email)}</div>` : ""}
            <div style="margin-top:6px;">${esc([selected.shipping_address?.address, selected.shipping_address?.city].filter(Boolean).join(", ") || "—")}</div>
            ${selected.vehicle_info ? `<div class="helptext" style="margin-top:6px;">Vehicle: <strong>${esc(selected.vehicle_info)}</strong></div>` : ""}
            ${selected.notes ? `<div class="helptext" style="margin-top:4px;">Notes: ${esc(selected.notes)}</div>` : ""}
          </div>
          <div class="panel" style="margin:0;padding:16px;">
            <span class="eyebrow">Status &amp; Payment</span>
            <form data-form="update-order-status">
              <input type="hidden" name="orderId" value="${escAttr(selected.id)}">
              <div class="field" style="margin-bottom:10px;">
                <label>Order Status (cancelling auto-restocks)</label>
                <select name="status">
                  ${["pending","confirmed","processing","shipped","delivered","cancelled","refunded"].map(st => `<option value="${st}" ${selected.status===st?"selected":""}>${st.toUpperCase()}</option>`).join("")}
                </select>
              </div>
              <div class="field" style="margin-bottom:12px;">
                <label>Payment Status (${esc(String(selected.payment_method || "cod").toUpperCase())})</label>
                <select name="paymentStatus">
                  ${["pending","paid","failed","refunded"].map(ps => `<option value="${ps}" ${selected.payment_status===ps?"selected":""}>${ps.toUpperCase()}</option>`).join("")}
                </select>
              </div>
              <button class="btn btn--primary btn--sm" type="submit">Update Order</button>
            </form>
          </div>
        </div>
        <div style="overflow:auto;">
          <table class="admin-table">
            <thead><tr><th>Product</th><th>SKU</th><th>Qty</th><th>Unit Price</th><th>Line Total</th></tr></thead>
            <tbody>
              ${(selected.order_items || []).map(it => `
                <tr>
                  <td><strong>${esc(it.product_name)}</strong></td>
                  <td style="font-family:var(--mono);font-size:.78rem;">${esc(it.sku || "—")}</td>
                  <td>${it.quantity}</td>
                  <td>${money(it.unit_price)}</td>
                  <td>${money(it.total_price)}</td>
                </tr>`).join("")}
            </tbody>
          </table>
        </div>
        <div style="text-align:right;margin-top:12px;">
          <span class="helptext">Subtotal: ${money(selected.subtotal)} · Shipping: ${Number(selected.shipping_fee)===0?"FREE":money(selected.shipping_fee)} · </span>
          <strong>Total: ${money(selected.total)}</strong>
        </div>
      </div>
    ` : ""}

    <div class="panel">
      <div class="admin-head" style="margin-bottom:14px;">
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          ${statuses.map(s => `<button class="btn btn--sm ${filter===s?"btn--primary":"btn--ghost"}" type="button" data-action="order-status-filter" data-status="${s}">${s === "all" ? `All (${DB.orders.length})` : s}</button>`).join("")}
        </div>
        <input id="orderSearch" type="search" value="${escAttr(state.orderSearch || "")}" placeholder="Search order #, name, phone, city…" style="max-width:270px;background:var(--surface-2);color:var(--white);border:1px solid var(--line);padding:9px 12px;border-radius:4px;">
      </div>

      ${filtered.length ? `
        <div style="overflow:auto;">
          <table class="admin-table">
            <thead><tr><th>Order #</th><th>Customer</th><th>City / Vehicle</th><th>Total</th><th>Status</th><th>Payment</th><th>Date</th><th></th></tr></thead>
            <tbody>
              ${filtered.map(o => `
                <tr>
                  <td><strong>${esc(o.order_number)}</strong></td>
                  <td><div>${esc(o.customer_name)}</div><div class="helptext" style="margin:2px 0 0;">${esc(o.customer_phone)}</div></td>
                  <td><div>${esc(o.shipping_address?.city || "—")}</div><div class="helptext" style="margin:2px 0 0;">${esc(o.vehicle_info || "")}</div></td>
                  <td><strong>${money(o.total)}</strong></td>
                  <td><span class="badge">${esc(o.status)}</span></td>
                  <td><span class="badge">${esc(o.payment_status)}</span></td>
                  <td style="font-family:var(--mono);font-size:.74rem;">${new Date(o.created_at).toLocaleDateString()}</td>
                  <td class="row-actions">
                    <button class="btn btn--primary btn--sm" type="button" data-action="select-order" data-id="${escAttr(o.id)}">Manage</button>
                    <button class="btn btn--ghost btn--sm" type="button" data-action="print-invoice" data-id="${escAttr(o.id)}">Invoice</button>
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      ` : `<div class="empty-state">No orders found for this filter.</div>`}
    </div>
  `;
}

/* ---- Admin: Inventory Management (Phase 02) ---- */
function adminInventoryHtml() {
  const inv = inventoryMetrics();
  const tab = state.invTab || "stock";
  const isAdmin = state.userRole === "admin";
  const q = String(state.invSearch || "").trim().toLowerCase();
  const filter = state.invFilter || "all";

  const filteredProducts = DB.products.filter(p => {
    const stk = productStockStatus(p);
    if (filter === "low" && stk.code !== "low") return false;
    if (filter === "out" && stk.code !== "out") return false;
    if (filter === "untracked" && stk.code !== "untracked") return false;
    if (!q) return true;
    return [p.name, p.sku, p.barcode, p.warehouseBin, p.brand, p.category]
      .join(" ")
      .toLowerCase()
      .includes(q);
  });

  const adjusting = state.adjustingProductId
    ? DB.products.find(p => p.id === state.adjustingProductId)
    : null;

  const editingSup = state.editingSupplierId
    ? DB.suppliers.find(s => s.id === state.editingSupplierId)
    : null;

  const supplierName = (id) => DB.suppliers.find(s => s.id === id)?.name || "—";
  const productName = (id) => DB.products.find(p => p.id === id)?.name || "Deleted / Unknown Product";

  return `
    <div class="admin-head">
      <div>
        <span class="eyebrow">Operations &amp; Warehouse</span>
        <h2 style="margin:0;">Inventory Management</h2>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button class="btn btn--ghost btn--sm" type="button" data-action="refresh-inventory">↻ Refresh</button>
        <button class="btn btn--primary btn--sm" type="button" data-action="export-inventory-csv">⬇ Export CSV</button>
      </div>
    </div>

    <div class="card-grid" style="margin-bottom:22px;">
      <div class="panel" style="margin:0;">
        <span class="eyebrow">Catalog &amp; Units</span>
        <h2 style="margin:0;">${inv.totalUnits}</h2>
        <p class="helptext">Units across ${inv.trackedSkus}/${inv.totalSkus} tracked SKUs.</p>
      </div>
      <div class="panel" style="margin:0;">
        <span class="eyebrow">Low Stock</span>
        <h2 style="margin:0;color:var(--caution);">${inv.lowStockList.length}</h2>
        <p class="helptext">At or below alert threshold.</p>
      </div>
      <div class="panel" style="margin:0;">
        <span class="eyebrow">Out of Stock</span>
        <h2 style="margin:0;color:var(--danger);">${inv.outOfStockList.length}</h2>
        <p class="helptext">Immediate restock needed.</p>
      </div>
      ${isAdmin ? `
      <div class="panel" style="margin:0;">
        <span class="eyebrow">Inventory Valuation</span>
        <h2 style="margin:0;">${money(inv.costValue)}</h2>
        <p class="helptext">Retail potential: ${money(inv.retailValue)}</p>
      </div>` : ""}
    </div>

    <div class="subtab-row" style="flex-wrap:wrap;">
      <button class="btn ${tab==="stock"?"btn--primary":"btn--ghost"}" data-action="inv-tab" data-tab="stock">Stock Control</button>
      <button class="btn ${tab==="movements"?"btn--primary":"btn--ghost"}" data-action="inv-tab" data-tab="movements">Stock Ledger (${DB.inventoryMovements.length})</button>
      ${isAdmin ? `<button class="btn ${tab==="po"?"btn--primary":"btn--ghost"}" data-action="inv-tab" data-tab="po">Receive PO (${DB.purchaseOrders.length})</button>` : ""}
      ${isAdmin ? `<button class="btn ${tab==="suppliers"?"btn--primary":"btn--ghost"}" data-action="inv-tab" data-tab="suppliers">Suppliers (${DB.suppliers.length})</button>` : ""}
    </div>

    ${tab === "stock" ? `
      ${adjusting ? `
        <div class="panel" style="border-color:var(--accent);">
          <div class="admin-head" style="margin-bottom:14px;">
            <div>
              <span class="eyebrow">Atomic Stock Adjustment</span>
              <h3 style="margin:0;">${esc(adjusting.name)} <span class="badge">${esc(adjusting.sku || "No SKU")}</span></h3>
            </div>
            <button class="btn btn--ghost btn--sm" type="button" data-action="cancel-adjust-stock">Close</button>
          </div>
          <p class="helptext">Current Stock: <strong>${adjusting.stock === null ? "Untracked (0 base)" : adjusting.stock} ${esc(adjusting.unit || "pcs")}</strong> · Low Alert Threshold: <strong>${adjusting.lowStockThreshold ?? 5}</strong></p>
          <form data-form="adjust-stock">
            <input type="hidden" name="productId" value="${escAttr(adjusting.id)}">
            <div class="form-grid">
              <div class="field">
                <label>Direction &amp; Reason</label>
                <select name="reason" required>
                  <option value="restock">+ Stock In (Restock / Purchase)</option>
                  <option value="return">+ Customer Return</option>
                  <option value="adjustment">+ Manual Count Increase</option>
                  <option value="damage">- Damaged / Spoiled (Deduct)</option>
                  <option value="sale">- Offline / Counter Sale (Deduct)</option>
                  <option value="manual_out">- Manual Count Decrease (Deduct)</option>
                </select>
              </div>
              <div class="field">
                <label>Quantity (units)</label>
                <input type="number" name="quantity" min="1" step="1" required placeholder="e.g. 10">
              </div>
              ${isAdmin ? `
              <div class="field">
                <label>Unit Cost PKR (optional, updates cost on restock)</label>
                <input type="number" name="unitCost" min="0" step="0.01" value="${adjusting.costPrice ?? ""}" placeholder="Cost per unit">
              </div>` : ""}
              <div class="field">
                <label>Reference / Bill #</label>
                <input type="text" name="reference" placeholder="e.g. INV-402 or PO-001">
              </div>
              <div class="field full">
                <label>Notes</label>
                <input type="text" name="notes" placeholder="Reason or bin transfer notes…">
              </div>
            </div>
            <button class="btn btn--primary" type="submit">Apply Stock Update</button>
          </form>
        </div>
      ` : ""}

      <div class="panel">
        <div class="admin-head" style="margin-bottom:14px;">
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn btn--sm ${filter==="all"?"btn--primary":"btn--ghost"}" data-action="inv-filter" data-filter="all">All (${inv.totalSkus})</button>
            <button class="btn btn--sm ${filter==="low"?"btn--primary":"btn--ghost"}" data-action="inv-filter" data-filter="low">Low Stock (${inv.lowStockList.length})</button>
            <button class="btn btn--sm ${filter==="out"?"btn--primary":"btn--ghost"}" data-action="inv-filter" data-filter="out">Out (${inv.outOfStockList.length})</button>
            <button class="btn btn--sm ${filter==="untracked"?"btn--primary":"btn--ghost"}" data-action="inv-filter" data-filter="untracked">Untracked (${inv.untrackedList.length})</button>
          </div>
          <input id="invSearch" type="search" value="${escAttr(state.invSearch || "")}" placeholder="Search SKU, barcode, bin, name…" style="max-width:270px;background:var(--surface-2);color:var(--white);border:1px solid var(--line);padding:9px 12px;border-radius:4px;">
        </div>

        ${filteredProducts.length ? `
          <div style="overflow:auto;">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>Product / SKU</th>
                  <th>Bin / Unit</th>
                  ${isAdmin ? `<th>Cost / Retail / Margin</th>` : `<th>Retail</th>`}
                  <th>Stock / Alert</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                ${filteredProducts.map(p => {
                  const stk = productStockStatus(p);
                  const hasCost = p.costPrice !== null && p.costPrice !== undefined && Number(p.price) > 0;
                  const marginPct = hasCost ? Math.round(((Number(p.price) - Number(p.costPrice)) / Number(p.price)) * 100) : null;
                  return `
                    <tr>
                      <td>
                        <strong>${esc(p.name)}</strong>
                        <div class="helptext" style="margin:2px 0 0;">${esc(p.sku || "—")}${p.barcode ? ` · Barcode: ${esc(p.barcode)}` : ""}${p.supplierId ? ` · ${esc(supplierName(p.supplierId))}` : ""}</div>
                      </td>
                      <td>
                        <div>${esc(p.warehouseBin || "—")}</div>
                        <div class="helptext" style="margin:2px 0 0;">${esc(p.unit || "pcs")}</div>
                      </td>
                      ${isAdmin ? `
                        <td>
                          <div>Cost: ${p.costPrice !== null ? money(p.costPrice) : "—"}</div>
                          <div class="helptext" style="margin:2px 0 0;">Sale: ${money(p.price)}${marginPct !== null ? ` · <strong>${marginPct}%</strong>` : ""}</div>
                        </td>` : `<td>${money(p.price)}</td>`}
                      <td>
                        <strong>${p.stock === null ? "—" : p.stock}</strong>
                        <span class="helptext" style="margin:0;"> / alert ≤ ${p.lowStockThreshold ?? 5}</span>
                      </td>
                      <td><span class="stock-pill ${stk.cls}">${esc(stk.label)}</span></td>
                      <td class="row-actions">
                        <button class="btn btn--primary btn--sm" type="button" data-action="open-adjust-stock" data-id="${escAttr(p.id)}">Adjust Stock</button>
                      </td>
                    </tr>
                  `;
                }).join("")}
              </tbody>
            </table>
          </div>
        ` : `<div class="empty-state">No inventory items match this filter.</div>`}
      </div>
    ` : ""}

    ${tab === "movements" ? `
      <div class="panel">
        <div class="admin-head" style="margin-bottom:14px;">
          <div>
            <h3 style="margin:0;">Immutable Stock Movement Ledger</h3>
            <p class="helptext" style="margin:4px 0 0;">Every stock increase, sale deduction, damage write-off, and adjustment is recorded automatically.</p>
          </div>
        </div>
        ${DB.inventoryMovements.length ? `
          <div style="overflow:auto;">
            <table class="admin-table">
              <thead><tr><th>Date</th><th>Product</th><th>Reason</th><th>Change</th><th>Before → After</th><th>Ref / Notes</th></tr></thead>
              <tbody>
                ${DB.inventoryMovements.map(m => `
                  <tr>
                    <td style="font-family:var(--mono);font-size:.74rem;">${new Date(m.created_at).toLocaleString()}</td>
                    <td><strong>${esc(productName(m.product_id))}</strong></td>
                    <td><span class="badge">${esc(m.reason)}</span></td>
                    <td style="font-weight:700;color:${m.change_qty >= 0 ? 'var(--ok)' : 'var(--danger)'};">${m.change_qty >= 0 ? `+${m.change_qty}` : m.change_qty}</td>
                    <td style="font-family:var(--mono);font-size:.8rem;">${m.previous_stock} → ${m.new_stock}</td>
                    <td>
                      <div>${esc(m.reference_code || "—")}</div>
                      ${m.notes ? `<div class="helptext" style="margin:2px 0 0;">${esc(m.notes)}</div>` : ""}
                    </td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        ` : `<div class="empty-state">No stock movements logged yet. Adjust any product's stock to start the ledger.</div>`}
      </div>
    ` : ""}

    ${tab === "po" && isAdmin ? `
      <div class="panel">
        <h3>Receive Purchase Order (Restock from Supplier)</h3>
        <p class="helptext">Creates a Purchase Order record, updates product stock atomically, updates product cost price, and logs a restock movement.</p>
        <form data-form="receive-po">
          <div class="form-grid">
            <div class="field">
              <label>Supplier</label>
              <select name="supplierId">
                <option value="">Direct / Unlisted Supplier</option>
                ${DB.suppliers.map(s => `<option value="${escAttr(s.id)}">${esc(s.name)}</option>`).join("")}
              </select>
            </div>
            <div class="field">
              <label>PO / Invoice Number</label>
              <input type="text" name="poNumber" placeholder="Auto-generated if blank">
            </div>
            <div class="field">
              <label>Product</label>
              <select name="productId" required>
                <option value="">Select product…</option>
                ${DB.products.map(p => `<option value="${escAttr(p.id)}">${esc(p.name)} (${esc(p.sku || "No SKU")}) — Stock: ${p.stock ?? "—"}</option>`).join("")}
              </select>
            </div>
            <div class="field">
              <label>Quantity Received</label>
              <input type="number" name="quantity" min="1" step="1" required placeholder="e.g. 20">
            </div>
            <div class="field">
              <label>Unit Cost (PKR)</label>
              <input type="number" name="unitCost" min="0" step="0.01" required placeholder="Wholesale unit cost">
            </div>
            <div class="field">
              <label>Notes</label>
              <input type="text" name="notes" placeholder="Batch / delivery notes">
            </div>
          </div>
          <button class="btn btn--primary" type="submit">Receive Stock &amp; Save PO</button>
        </form>
      </div>

      <div class="panel">
        <h3>Recent Purchase Orders (${DB.purchaseOrders.length})</h3>
        ${DB.purchaseOrders.length ? `
          <div style="overflow:auto;">
            <table class="admin-table">
              <thead><tr><th>PO #</th><th>Supplier</th><th>Status</th><th>Total Cost</th><th>Received At</th></tr></thead>
              <tbody>
                ${DB.purchaseOrders.map(po => `
                  <tr>
                    <td><strong>${esc(po.po_number)}</strong></td>
                    <td>${esc(supplierName(po.supplier_id))}</td>
                    <td><span class="badge">${esc(po.status)}</span></td>
                    <td>${money(po.total_cost)}</td>
                    <td style="font-family:var(--mono);font-size:.75rem;">${po.received_at ? new Date(po.received_at).toLocaleString() : "—"}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        ` : `<div class="empty-state">No purchase orders recorded yet.</div>`}
      </div>
    ` : ""}

    ${tab === "suppliers" && isAdmin ? `
      <div class="panel">
        <h3>${editingSup ? "Edit Supplier" : "Add Supplier"}</h3>
        <form data-form="supplier">
          <input type="hidden" name="id" value="${editingSup ? escAttr(editingSup.id) : ""}">
          <div class="form-grid">
            <div class="field"><label>Supplier / Vendor Name</label><input type="text" name="name" required value="${editingSup ? escAttr(editingSup.name) : ""}" placeholder="e.g. Lahore Auto Imports"></div>
            <div class="field"><label>Contact Person</label><input type="text" name="contactPerson" value="${editingSup ? escAttr(editingSup.contact_person || "") : ""}"></div>
            <div class="field"><label>Phone</label><input type="text" name="phone" value="${editingSup ? escAttr(editingSup.phone || "") : ""}" placeholder="+92 3xx xxxxxxx"></div>
            <div class="field"><label>Email</label><input type="email" name="email" value="${editingSup ? escAttr(editingSup.email || "") : ""}"></div>
            <div class="field full"><label>Address / Notes</label><input type="text" name="address" value="${editingSup ? escAttr(editingSup.address || "") : ""}"></div>
          </div>
          <div style="display:flex;gap:10px;">
            <button class="btn btn--primary" type="submit">${editingSup ? "Save Supplier" : "Add Supplier"}</button>
            ${editingSup ? `<button class="btn btn--ghost" type="button" data-action="cancel-edit-supplier">Cancel</button>` : ""}
          </div>
        </form>
      </div>

      <div class="panel">
        <h3>Supplier Directory (${DB.suppliers.length})</h3>
        ${DB.suppliers.length ? `
          <div style="overflow:auto;">
            <table class="admin-table">
              <thead><tr><th>Name</th><th>Contact</th><th>Phone / Email</th><th>Address</th><th></th></tr></thead>
              <tbody>
                ${DB.suppliers.map(s => `
                  <tr>
                    <td><strong>${esc(s.name)}</strong></td>
                    <td>${esc(s.contact_person || "—")}</td>
                    <td><div>${esc(s.phone || "—")}</div><div class="helptext" style="margin:2px 0 0;">${esc(s.email || "")}</div></td>
                    <td>${esc(s.address || "—")}</td>
                    <td class="row-actions">
                      <button class="btn btn--ghost btn--sm" type="button" data-action="edit-supplier" data-id="${escAttr(s.id)}">Edit</button>
                      <button class="btn btn--danger btn--sm" type="button" data-action="delete-supplier" data-id="${escAttr(s.id)}">Delete</button>
                    </td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        ` : `<div class="empty-state">No suppliers added yet.</div>`}
      </div>
    ` : ""}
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
  const seo = DB.seoSettings || {};
  const originPreview = (seo.canonicalBase || (typeof window !== "undefined" ? window.location.origin : "https://shehshahmotors.com")).replace(/\/+$/, "");
  const previewTitle = seo.siteTitle || "Shehshah Motors — Genuine Auto Parts, PPF & Custom Builds";
  const previewDesc = seo.defaultDescription || "Genuine car accessories, paint protection film (PPF), and vehicle modifications.";
  const mediaImages = DB.media.filter(m => m.type === "image" && m.url);

  return `
    <div class="admin-head">
      <div>
        <span class="eyebrow">Search &amp; Social Metadata</span>
        <h2 style="margin:0;">SEO Manager</h2>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button class="btn btn--ghost btn--sm" data-action="export-robots-txt">⬇ Download robots.txt</button>
        <button class="btn btn--primary btn--sm" data-action="export-sitemap-xml">⬇ Download sitemap.xml</button>
      </div>
    </div>

    <div class="panel" style="margin-bottom:18px;">
      <span class="eyebrow">Live Search Snippet Preview</span>
      <div style="margin-top:8px;padding:14px 16px;border:1px solid var(--line);border-radius:10px;background:var(--bg);">
        <div style="font-size:0.78rem;color:var(--ok);font-family:var(--mono);word-break:break-all;">${esc(originPreview)}</div>
        <div style="font-size:1.05rem;font-weight:700;margin:4px 0;color:var(--text);">${esc(previewTitle)}</div>
        <div style="font-size:0.86rem;color:var(--muted);line-height:1.5;">${esc(previewDesc)}</div>
      </div>
    </div>

    <div class="panel">
      <h3>Global Search Engine &amp; Open Graph Settings</h3>
      <p class="helptext" style="margin-top:4px;margin-bottom:14px;">
        Updates live page titles, meta descriptions, social sharing Open Graph tags, canonical URLs, and Product JSON-LD structured data synced to Supabase.
      </p>
      <form data-form="seo-settings">
        <div class="form-grid">
          <div class="field">
            <label>Default Site Title</label>
            <input type="text" name="siteTitle" value="${escAttr(seo.siteTitle || "")}" required>
          </div>
          <div class="field">
            <label>Canonical Base URL (Optional)</label>
            <input type="url" name="canonicalBase" value="${escAttr(seo.canonicalBase || "")}" placeholder="https://shehshahmotors.com">
          </div>
          <div class="field">
            <label>Robots Indexing Directive</label>
            <select name="robots">
              <option value="index, follow" ${seo.robots === "index, follow" ? "selected" : ""}>index, follow (Public Search Indexed)</option>
              <option value="noindex, nofollow" ${seo.robots === "noindex, nofollow" ? "selected" : ""}>noindex, nofollow (Staging / Private)</option>
            </select>
          </div>
          <div class="field">
            <label>Default Social Share (OG) Image URL</label>
            <input type="text" name="ogImage" value="${escAttr(seo.ogImage || "")}" placeholder="https://... or select from Media">
            ${mediaImages.length ? `
              <select style="margin-top:6px;" onchange="if(this.value){ this.previousElementSibling.value = this.value; }">
                <option value="">— Quick fill from Media Library —</option>
                ${mediaImages.slice(0, 30).map(m => `<option value="${escAttr(m.url)}">${esc(m.name)} (${esc(m.category)})</option>`).join("")}
              </select>
            ` : ""}
          </div>
        </div>
        <div class="field" style="margin-top:10px;">
          <label>Meta Keywords (comma separated)</label>
          <input type="text" name="keywords" value="${escAttr(seo.keywords || "")}" placeholder="car accessories, auto parts, PPF, modifications">
        </div>
        <div class="field" style="margin-top:10px;">
          <label>Default Meta Description (recommended 120–160 characters)</label>
          <textarea name="defaultDescription" rows="3" required>${esc(seo.defaultDescription || "")}</textarea>
        </div>
        <div style="margin-top:14px;display:flex;gap:10px;align-items:center;">
          <button class="btn btn--primary" type="submit">Save SEO Settings</button>
          <span class="helptext">Changes apply immediately across storefront &amp; product detail pages.</span>
        </div>
      </form>
    </div>
  `;
}

/* ---- Admin: Settings & Live Staff/Role Management (Phase 06) ---- */
function adminSettingsHtml(){
  const profiles = DB.staffProfiles || [];
  const activeAdmins = profiles.filter(p => p.role === "admin" && p.is_active !== false).length;
  const activeStaff = profiles.filter(p => p.role === "staff" && p.is_active !== false).length;

  return `
    <div class="admin-head">
      <div>
        <span class="eyebrow">Security &amp; Access</span>
        <h2 style="margin:0;">Settings &amp; Staff Roles</h2>
      </div>
      <div style="display:flex;gap:8px;align-items:center;">
        <span class="badge">${esc((state.userRole || "guest").toUpperCase())}</span>
        <button class="btn btn--ghost btn--sm" data-action="refresh-staff-profiles">↻ Refresh Users</button>
      </div>
    </div>

    <div class="panel" style="margin-bottom:18px;">
      <h3>Authenticated Session</h3>
      <p class="helptext" style="margin-top:6px;">
        Signed in as <strong>${esc(state.user?.email || "—")}</strong> with role
        <strong>${esc(state.userRole || "none")}</strong>. Access is enforced via Supabase Auth and database Row-Level Security.
      </p>
      <div style="display:flex;gap:16px;flex-wrap:wrap;margin-top:10px;font-size:0.86rem;">
        <span><strong>${activeAdmins}</strong> Active Admin${activeAdmins===1?"":"s"}</span>
        <span><strong>${activeStaff}</strong> Active Staff</span>
        <span><strong>${profiles.length}</strong> Total Registered Profiles</span>
      </div>
    </div>

    <div class="panel">
      <div class="admin-head" style="margin-bottom:10px;">
        <div>
          <span class="eyebrow">Role-Based Access Control</span>
          <h3 style="margin:0;">Staff &amp; User Role Manager</h3>
        </div>
        <span class="badge">${profiles.length} users</span>
      </div>
      <p class="helptext" style="margin-bottom:14px;">
        Promote registered Supabase users between <code>customer</code>, <code>staff</code> (orders, inventory, products, services, messages), and <code>admin</code> (full financial reports, CMS, SEO &amp; role control), or deactivate compromised accounts. To onboard a new team member, create their login in Supabase Authentication → Users and click <strong>Refresh Users</strong>.
      </p>

      ${profiles.length ? `
        <div style="overflow-x:auto;">
          <table class="admin-table">
            <thead>
              <tr>
                <th>User / Email</th>
                <th>Full Name</th>
                <th>Role</th>
                <th>Active</th>
                <th>Joined</th>
                <th>Update</th>
              </tr>
            </thead>
            <tbody>
              ${profiles.map(p => {
                const isSelf = state.user && p.id === state.user.id;
                const joined = p.created_at ? new Date(p.created_at).toLocaleDateString() : "—";
                return `
                  <tr>
                    <td>
                      <strong>${esc(p.email || "No email synced")}</strong>
                      ${isSelf ? ` <span class="badge" style="margin-left:6px;">You</span>` : ""}
                      <div class="helptext" style="font-family:var(--mono);font-size:0.74rem;">${esc(p.id)}</div>
                    </td>
                    <td>${esc(p.full_name || "—")}</td>
                    <td colspan="4" style="padding:6px 8px;">
                      <form data-form="user-role" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
                        <input type="hidden" name="userId" value="${escAttr(p.id)}">
                        <select name="role" style="min-width:120px;" ${isSelf ? 'title="Cannot demote your own active Admin account"' : ""}>
                          <option value="customer" ${p.role==="customer"?"selected":""} ${isSelf?"disabled":""}>customer</option>
                          <option value="staff" ${p.role==="staff"?"selected":""} ${isSelf?"disabled":""}>staff</option>
                          <option value="admin" ${p.role==="admin"?"selected":""}>admin</option>
                        </select>
                        <label style="display:inline-flex;align-items:center;gap:6px;font-size:0.84rem;cursor:${isSelf?"not-allowed":"pointer"};margin:0;">
                          <input type="checkbox" name="isActive" ${p.is_active !== false ? "checked" : ""} ${isSelf ? "disabled" : ""}>
                          <span>${p.is_active !== false ? "Active" : "Disabled"}</span>
                        </label>
                        <span class="helptext" style="margin-left:auto;">${esc(joined)}</span>
                        <button class="btn btn--primary btn--sm" type="submit" ${isSelf ? "disabled title='Your active admin account is protected from self-lockout'" : ""}>Save</button>
                      </form>
                    </td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>
      ` : `<div class="empty-state">No user profiles loaded yet. Click Refresh Users to sync.</div>`}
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
  const isAdmin = state.userRole === "admin";
  return `${adminVehicleCatalogHtml()}<div class="admin-head"><div><span class="eyebrow">Catalog manager</span><h2 style="margin:0;">Products</h2></div><span class="badge">${DB.products.length} total</span></div>
    <div class="panel"><h3>${editing?"Edit Product":"Add Product"}</h3><form data-form="product"><input type="hidden" name="id" value="${editing?editing.id:""}">
      <div class="form-grid">
        <div class="field"><label>Product Name</label><input type="text" name="name" required value="${editing?escAttr(editing.name):""}"></div>
        <div class="field"><label>Brand</label><input type="text" name="brand" value="${editing?escAttr(editing.brand||""):""}" placeholder="e.g. Toyota, 3M"></div>
        <div class="field"><label>SKU</label><input type="text" name="sku" value="${editing?escAttr(editing.sku||""):""}" placeholder="SM-001"></div>
        <div class="field"><label>Barcode / Part No.</label><input type="text" name="barcode" value="${editing?escAttr(editing.barcode||""):""}" placeholder="Optional barcode"></div>
        <div class="field"><label>Price (PKR)</label><input type="number" name="price" min="0" required value="${editing?editing.price:""}"></div>
        <div class="field"><label>Old Price (optional)</label><input type="number" name="oldPrice" min="0" value="${editing?editing.oldPrice||"":""}"></div>
        ${isAdmin ? `<div class="field"><label>Cost Price (PKR)</label><input type="number" name="costPrice" min="0" step="0.01" value="${editing&&editing.costPrice!==null&&editing.costPrice!==undefined?editing.costPrice:""}" placeholder="For profit margin"></div>` : ""}
        <div class="field"><label>Stock</label><input type="number" name="stock" min="0" value="${editing&&editing.stock!==null&&editing.stock!==undefined?editing.stock:""}" placeholder="Leave blank for untracked"></div>
        <div class="field"><label>Low Stock Alert ≤</label><input type="number" name="lowStockThreshold" min="0" value="${editing&&editing.lowStockThreshold!==undefined?editing.lowStockThreshold:5}"></div>
        <div class="field"><label>Warehouse Bin / Rack</label><input type="text" name="warehouseBin" value="${editing?escAttr(editing.warehouseBin||""):""}" placeholder="e.g. Rack A-04"></div>
        <div class="field"><label>Unit</label><input type="text" name="unit" value="${editing?escAttr(editing.unit||"pcs"):"pcs"}" placeholder="pcs, set, pair, ltr"></div>
        ${isAdmin ? `<div class="field"><label>Default Supplier</label><select name="supplierId"><option value="">None / Direct</option>${DB.suppliers.map(s=>`<option value="${escAttr(s.id)}" ${editing&&editing.supplierId===s.id?"selected":""}>${esc(s.name)}</option>`).join("")}</select></div>` : ""}
        <div class="field full"><label>Description</label><textarea name="description" placeholder="Product details, fitment, features…">${editing?esc(editing.description||""):""}</textarea></div>
      </div>
      ${productFitmentHtml(editing)}
      <div class="form-grid"><div class="field"><label>Category</label><select name="category" required><option value="">Select category…</option><option value="Exterior" ${editing&&editing.category==="Exterior"?"selected":""}>Exterior</option><option value="Interior" ${editing&&editing.category==="Interior"?"selected":""}>Interior</option><option value="Both" ${editing&&editing.category==="Both"?"selected":""}>Both</option></select></div><div class="field"><label>Badge</label><select name="badge"><option value="" ${!editing?.badge?"selected":""}>None</option><option value="New" ${editing?.badge==="New"?"selected":""}>New</option><option value="Best Seller" ${editing?.badge==="Best Seller"?"selected":""}>Best Seller</option><option value="Featured" ${editing?.badge==="Featured"?"selected":""}>Featured</option><option value="Sale" ${editing?.badge==="Sale"?"selected":""}>Sale</option></select></div><div class="field" style="justify-content:center"><label style="display:flex;gap:10px;align-items:center"><input type="checkbox" name="featured" ${editing?.featured?"checked":""}> Show on homepage as featured product</label></div></div>
      <div class="field field-file"><label>Product Image</label><input type="file" name="image" accept="image/*">${editing&&editing.image?`<img class="file-preview" src="${editing.image}">`:""}</div>
      <div style="display:flex;gap:10px;margin-top:10px"><button class="btn btn--primary" type="submit">${editing?"Save Changes":"Add Product"}</button>${editing?`<button class="btn btn--ghost" type="button" data-action="cancel-edit-product">Cancel</button>`:""}</div>
    </form></div>
    <div class="panel"><div class="admin-head" style="margin-bottom:14px"><h3 style="margin:0">Catalog</h3><input id="adminProductSearch" style="max-width:280px;background:#111;color:#fff;border:1px solid #333;padding:10px" placeholder="Search catalog…"></div>
    ${DB.products.length?`<div style="overflow:auto"><table class="admin-table"><thead><tr><th></th><th>Product</th><th>Vehicle</th><th>Category</th><th>Price</th><th>Stock</th><th>Featured</th><th></th></tr></thead><tbody>${DB.products.map(p=>{const stk=productStockStatus(p);return `<tr data-product-row="${escAttr([p.name,p.brand,p.sku,p.barcode,p.warehouseBin,p.car,p.vehicleBrand,p.vehicleModel,p.vehicleBrands,p.vehicleModels,p.category].join(" ").toLowerCase())}"><td>${p.image?`<img src="${escAttr(p.image)}">`:""}</td><td><strong>${esc(p.name)}</strong><div class="helptext">${esc(p.brand||"")} ${p.sku?`· ${esc(p.sku)}`:""}${p.warehouseBin?` · Bin ${esc(p.warehouseBin)}`:""}</div></td><td>${p.allVehicles===true||p.car==="ALL"?`<span class="badge">All Vehicles</span>`:esc(productVehicleFitments(p).map(x=>`${x.brand} — ${x.model}`).join(', ')||'—')}</td><td><span class="badge">${esc(p.category)}</span></td><td>${money(p.price)}${isAdmin&&p.costPrice!==null?`<div class="helptext" style="margin:2px 0 0;">Cost: ${money(p.costPrice)}</div>`:""}</td><td><span class="stock-pill ${stk.cls}">${esc(stk.label)}</span></td><td>${p.featured?"Yes":"—"}</td><td class="row-actions"><button class="btn btn--ghost btn--sm" data-action="edit-product" data-id="${p.id}">Edit</button><button class="btn btn--danger btn--sm" data-action="delete-product" data-id="${p.id}">Delete</button></td></tr>`;}).join("")}</tbody></table></div>`:`<div class="empty-state">No products added yet.</div>`}</div>`;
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
    <div class="admin-head">
      <div>
        <span class="eyebrow">Customer Inbox</span>
        <h2 style="margin:0;">Contact Messages (${DB.messages.length})</h2>
      </div>
      <button class="btn btn--ghost btn--sm" type="button" data-action="refresh-messages">↻ Refresh</button>
    </div>
    <div class="panel">
      ${DB.messages.length===0?`<div class="empty-state">No enquiries received yet.</div>`:`
      <div style="overflow:auto;">
      <table class="admin-table">
        <thead><tr><th>Name</th><th>Contact</th><th>Message</th><th>Status</th><th>Date</th><th></th></tr></thead>
        <tbody>
          ${DB.messages.map(m=>`
            <tr>
              <td><strong>${esc(m.name)}</strong></td>
              <td>${esc(m.contact)}</td>
              <td style="max-width:320px;">${esc(m.message)}</td>
              <td><span class="badge">${esc(m.status || "new")}</span></td>
              <td style="font-family:var(--mono);font-size:.75rem;">${new Date(m.date).toLocaleString()}</td>
              <td class="row-actions">
                ${m.status!=="replied"?`<button class="btn btn--ghost btn--sm" type="button" data-action="enquiry-status" data-id="${escAttr(m.id)}" data-status="replied">Mark Replied</button>`:""}
                ${m.status!=="closed"?`<button class="btn btn--ghost btn--sm" type="button" data-action="enquiry-status" data-id="${escAttr(m.id)}" data-status="closed">Close</button>`:""}
              </td>
            </tr>`).join("")}
        </tbody>
      </table>
      </div>`}
    </div>
  `;
}

/* ---------------- util: escaping ---------------- */
function esc(s){ return String(s??"").replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function escAttr(s){ return esc(s); }

/* ---------------- dynamic SEO & JSON-LD (Phase 06) ---------------- */
function setMetaTag(selector, attrName, attrValue, content) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function applyPageSeo() {
  const seo = DB.seoSettings || {};
  const brand = DB.siteContent?.global?.brand || "Shehshah Motors";
  const baseTitle = seo.siteTitle || `${brand} — Genuine Auto Parts, PPF & Custom Builds`;
  let pageTitle = baseTitle;
  let pageDesc = seo.defaultDescription || "Genuine car accessories, paint protection film (PPF), and vehicle modifications.";
  let pageImage = seo.ogImage || "";
  const canonicalBase = String(seo.canonicalBase || (typeof window !== "undefined" ? window.location.origin : "")).replace(/\/+$/, "");
  let canonicalUrl = canonicalBase ? `${canonicalBase}/#${state.route || "home"}` : "";
  let jsonLd = null;

  if (state.route === "product-detail") {
    const p = DB.products.find(x => x.id === state.selectedProductId);
    if (p) {
      pageTitle = `${p.name} | ${brand}`;
      pageDesc = p.description ? String(p.description).slice(0, 158) : pageDesc;
      if (p.image) pageImage = p.image;
      canonicalUrl = canonicalBase ? `${canonicalBase}/#product-${p.id}` : "";
      const stk = productStockStatus(p);
      jsonLd = {
        "@context": "https://schema.org",
        "@type": "Product",
        "name": p.name,
        "description": pageDesc,
        "sku": p.sku || p.id,
        "brand": p.brand ? { "@type": "Brand", "name": p.brand } : undefined,
        "image": p.image ? [p.image] : undefined,
        "offers": {
          "@type": "Offer",
          "priceCurrency": "PKR",
          "price": Number(p.price || 0),
          "availability": stk.code === "out" ? "https://schema.org/OutOfStock" : "https://schema.org/InStock"
        }
      };
    }
  } else if (state.route === "products") {
    pageTitle = `Products & Fitments | ${brand}`;
  } else if (state.route === "services") {
    pageTitle = `PPF & Custom Modifications | ${brand}`;
  } else if (state.route === "about") {
    pageTitle = `About Us | ${brand}`;
  } else if (state.route === "contact") {
    pageTitle = `Contact Us | ${brand}`;
  } else if (state.route === "track-order") {
    pageTitle = `Track Your Order | ${brand}`;
  } else if (state.route === "admin" || state.route === "admin-login") {
    pageTitle = `Operations Portal | ${brand}`;
  }

  document.title = pageTitle;
  const robotsVal = (state.route === "admin" || state.route === "admin-login" || state.route === "checkout" || state.route === "order-success")
    ? "noindex, nofollow"
    : (seo.robots || "index, follow");

  setMetaTag('meta[name="description"]', "name", "description", pageDesc);
  if (seo.keywords) setMetaTag('meta[name="keywords"]', "name", "keywords", seo.keywords);
  setMetaTag('meta[name="robots"]', "name", "robots", robotsVal);
  setMetaTag('meta[property="og:title"]', "property", "og:title", pageTitle);
  setMetaTag('meta[property="og:description"]', "property", "og:description", pageDesc);
  if (pageImage) setMetaTag('meta[property="og:image"]', "property", "og:image", pageImage);

  if (canonicalUrl) {
    let link = document.head.querySelector('link[rel="canonical"]');
    if (!link) {
      link = document.createElement("link");
      link.setAttribute("rel", "canonical");
      document.head.appendChild(link);
    }
    link.setAttribute("href", canonicalUrl);
  }

  const ldPayload = jsonLd || {
    "@context": "https://schema.org",
    "@type": "AutoPartsStore",
    "name": brand,
    "description": pageDesc,
    "url": canonicalBase || undefined
  };
  let ldEl = document.getElementById("smJsonLd");
  if (!ldEl) {
    ldEl = document.createElement("script");
    ldEl.id = "smJsonLd";
    ldEl.type = "application/ld+json";
    document.head.appendChild(ldEl);
  }
  ldEl.textContent = JSON.stringify(ldPayload);
}

/* ---------------- render ---------------- */
function render(){
  const app = document.getElementById("app");
  let html = "";
  if(state.route === "admin-login") html = isAuthorizedStaff() ? adminHtml() : adminLoginHtml();
  else if(state.route === "favorites") html = favoritesHtml();
  else if(state.route === "cart") html = cartHtml();
  else if(state.route === "checkout") html = checkoutHtml();
  else if(state.route === "order-success") html = orderSuccessHtml();
  else if(state.route === "track-order") html = trackOrderHtml();
  else if(state.route === "admin"){
    html = isAuthorizedStaff() ? adminHtml() : adminLoginHtml();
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
  applyPageSeo();
  initRevealAnimations();
}

function initRevealAnimations(){
  const items=document.querySelectorAll(".reveal");
  if(!items.length) return;
  if(!("IntersectionObserver" in window)){ items.forEach(el=>el.classList.add("is-visible")); return; }
  const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("is-visible");observer.unobserve(entry.target);}})},{threshold:0.01,rootMargin:"80px 0px"});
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

  if(action==="focus-search"){
    const inp=document.getElementById("siteSearch");
    if(inp){ inp.focus(); renderSearchResults(); }
    return;
  }

  if(action==="search-result"){
    const box=document.getElementById("searchResults");
    const result=box?._results?.[Number(t.dataset.index)];
    if(!result) return;
    state.searchQuery="";
    if(result.action==="product" && result.id){
      state.selectedProductId = result.id;
      state.productReturnRoute = state.route;
      go("product-detail");
    }
    else if(result.action==="product") go("products", {prodCar:result.car==="ALL"?null:result.car, prodCategory:result.category, prodViewAll:result.car==="ALL"});
    else if(result.action==="mod") go("services", {svcTab:"mods", svcModCategory:result.category});
    else if(result.action==="ppf") go("services", {svcTab:"ppf", svcModCategory:null});
    else go(result.route);
    return;
  }

  if(action==="toggle-mobile-nav"){ state.navOpen = !state.navOpen; render(); return; }
  if(action==="toggle-pw-vis"){
    const inp = t.closest(".sm-pw-wrap")?.querySelector("input");
    if(inp){
      const show = inp.type === "password";
      inp.type = show ? "text" : "password";
      t.setAttribute("aria-pressed", show ? "true" : "false");
    }
    return;
  }
  if(action==="home-finder-go"){
    const b = document.getElementById("homeFinderBrand")?.value || "";
    const m = document.getElementById("homeFinderModel")?.value || "";
    go("products", { prodBrand: b || null, prodModel: m || null, prodCar: null, prodCategory: null, productCategoryFilter: "all", prodViewAll: !b && !m });
    return;
  }
  if(action==="home-vehicle-pick"){
    const make = String(t.dataset.make || "").trim();
    const model = String(t.dataset.model || "").trim();
    const cat = vehicleBrandCatalog();
    const matchedBrand = cat.find(b => b.name.toLowerCase() === make.toLowerCase());
    const matchedModel = matchedBrand?.models?.find(m => m.toLowerCase() === model.toLowerCase());
    if (matchedBrand && matchedModel) {
      go("products", { prodBrand: matchedBrand.name, prodModel: matchedModel, prodCar: null, prodCategory: null, productCategoryFilter: "all", productSearch: "", prodViewAll: false });
    } else if (matchedBrand) {
      go("products", { prodBrand: matchedBrand.name, prodModel: null, prodCar: null, prodCategory: null, productCategoryFilter: "all", productSearch: "", prodViewAll: false });
    } else {
      go("products", { prodBrand: null, prodModel: null, prodCar: null, prodCategory: null, productCategoryFilter: "all", productSearch: model || make, prodViewAll: true });
    }
    return;
  }
  if(action==="prod-reset"){ go("products", {prodCar:null,prodBrand:null,prodModel:null,prodCategory:null,productCategoryFilter:"all",prodViewAll:false}); return; }
  if(action==="prod-all"){ go("products", {prodCar:null,prodBrand:null,prodModel:null,prodCategory:null,productCategoryFilter:"all",prodViewAll:true}); return; }
  if(action==="prod-pick-brand"||action==="shop-brand"){ go("products", {prodBrand:t.dataset.brand,prodModel:null,prodCar:null,prodCategory:null,productCategoryFilter:"all",prodViewAll:false}); return; }
  if(action==="prod-pick-model"){ go("products", {prodBrand:t.dataset.brand,prodModel:t.dataset.model,prodCar:null,prodCategory:null,productCategoryFilter:"all",prodViewAll:false}); return; }
  if(action==="shop-menu-focus"){
    const navShop = t.closest(".nav-shop");
    if(navShop) navShop.classList.toggle("is-open");
    return;
  }
  if(action==="prod-pick-car"){ go("products", {prodCar:t.dataset.car,prodBrand:null,prodModel:null,prodCategory:null,productCategoryFilter:"all",prodViewAll:false}); return; }
  if(action==="prod-pick-cat"){ go("products", {prodCategory:t.dataset.cat,productCategoryFilter:t.dataset.cat||"all",prodViewAll:true}); return; }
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
  if(action==="checkout"){ go("checkout"); return; }
  if(action==="print-last-invoice"){ openOrderInvoice(state.lastOrderReceipt); return; }
  if(action==="print-invoice"){
    const ord = DB.orders.find(o => o.id === t.dataset.id);
    if(ord) openOrderInvoice(ord);
    return;
  }
  if(action==="select-order"){ state.selectedOrderId = t.dataset.id; render(); window.scrollTo({top:220,behavior:"smooth"}); return; }
  if(action==="close-order-detail"){ state.selectedOrderId = null; render(); return; }
  if(action==="order-status-filter"){ state.orderStatusFilter = t.dataset.status; render(); return; }
  if(action==="refresh-orders"){ await loadInventoryOpsData(); showToast("Orders refreshed."); render(); return; }
  if(action==="close-product-modal"){ document.querySelector(".modal-backdrop")?.remove(); state.selectedProductId=null; return; }

  if(action==="svc-reset"){ go("services", {svcTab:null, svcModCategory:null}); return; }
  if(action==="svc-tab"){ go("services", {svcTab:t.dataset.tab, svcModCategory:null}); return; }
  if(action==="svc-pick-cat"){ go("services", {svcModCategory:t.dataset.cat}); return; }

  if(action==="delete-vehicle-brand"){
    const brandName=t.dataset.brand;
    if(!confirm(`Delete ${brandName} and all its models? Products will remain stored.`)) return;
    try{
      const brand=(DB.vehicleBrands||[]).find(b=>b.name===brandName);
      if(!brand) return;
      const { error: modelsErr } = await supabaseClient.from("vehicle_models").delete().eq("brand_id", brand.id);
      if(modelsErr) throw modelsErr;
      const { error: brandErr } = await supabaseClient.from("vehicle_brands").delete().eq("id", brand.id);
      if(brandErr) throw brandErr;
      await loadAll();
      showToast("Vehicle brand deleted.");
      render();
    }catch(err){
      console.error("Delete brand error:", err);
      showToast("Could not delete vehicle brand: " + (err.message || "Permission denied"), true);
    }
    return;
  }
  if(action==="delete-vehicle-model"){
    const brandName=t.dataset.brand;
    const modelName=t.dataset.model;
    try{
      const brand=(DB.vehicleBrands||[]).find(b=>b.name===brandName);
      if(!brand) return;
      const { error: modelErr } = await supabaseClient
        .from("vehicle_models")
        .delete()
        .eq("brand_id", brand.id)
        .eq("name", modelName);
      if(modelErr) throw modelErr;
      await loadAll();
      showToast("Car model deleted.");
      render();
    }catch(err){
      console.error("Delete model error:", err);
      showToast("Could not delete car model: " + (err.message || "Permission denied"), true);
    }
    return;
  }

  if(action==="content-tab"){ state.contentTab=t.dataset.tab; render(); return; }

  if(action==="media-filter"){
    state.mediaFilter=t.dataset.filter;
    render();
    return;
  }
  if(action==="media-delete"){
    if(!confirm("Delete this media item?")) return;
    try{
      const item = DB.media.find(m=>m.id===t.dataset.id);
      if(item?.path || item?.url) await deleteStorageFile(item.path || item.url);
      const { error } = await supabaseClient.from("media").delete().eq("id", t.dataset.id);
      if(error) throw error;
      await loadAll();
      render();
      showToast("Media deleted.");
    }catch(err){
      showToast("Could not delete media: " + (err.message || "Error"), true);
    }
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



  if(action==="admin-section"){
    const targetSec = t.dataset.section;
    if(!canAccessAdminSection(targetSec)){
      showToast("You do not have permission to open this section.", true);
      return;
    }
    state.adminSection=targetSec; state.editingProductId=null; state.editingModId=null; state.editingPpfId=null; state.adjustingProductId=null; state.editingSupplierId=null; state.newCarMode=false; state.newCatMode=false; render(); return;
  }
  if(action==="inv-tab"){ state.invTab=t.dataset.tab; state.adjustingProductId=null; state.editingSupplierId=null; render(); return; }
  if(action==="inv-filter"){ state.invFilter=t.dataset.filter; render(); return; }
  if(action==="open-adjust-stock"){ state.adjustingProductId=t.dataset.id; render(); window.scrollTo({top:220,behavior:"smooth"}); return; }
  if(action==="cancel-adjust-stock"){ state.adjustingProductId=null; render(); return; }
  if(action==="refresh-inventory"){ await loadAll(); showToast("Inventory refreshed."); render(); return; }
  if(action==="edit-supplier"){ state.editingSupplierId=t.dataset.id; render(); window.scrollTo({top:220,behavior:"smooth"}); return; }
  if(action==="cancel-edit-supplier"){ state.editingSupplierId=null; render(); return; }
  if(action==="delete-supplier"){
    if(!confirm("Delete this supplier? Linked products will stay intact.")) return;
    try{
      const { error } = await supabaseClient.from("suppliers").delete().eq("id", t.dataset.id);
      if(error) throw error;
      await loadInventoryOpsData();
      showToast("Supplier deleted.");
      render();
    }catch(err){
      showToast("Could not delete supplier: " + (err.message || "Error"), true);
    }
    return;
  }
  if(action==="export-inventory-csv"){
    const headers = ["SKU","Barcode","Name","Brand","Category","Warehouse Bin","Unit","Cost Price (PKR)","Retail Price (PKR)","Stock","Low Alert Threshold","Status"];
    const rows = DB.products.map(p => [
      p.sku || "", p.barcode || "", p.name, p.brand || "", p.category || "",
      p.warehouseBin || "", p.unit || "pcs", p.costPrice ?? "", p.price ?? 0,
      p.stock ?? "", p.lowStockThreshold ?? 5, productStockStatus(p).label
    ]);
    const csv = [headers, ...rows].map(r => r.map(escapeCsvCell).join(",")).join("\r\n");
    downloadTextFile(`shehnshah-inventory-${new Date().toISOString().slice(0,10)}.csv`, csv, "text/csv;charset=utf-8;");
    showToast("Inventory CSV exported.");
    return;
  }
  if(action==="export-sales-csv"){
    if(state.userRole!=="admin"){ showToast("Admin only.", true); return; }
    const headers = ["Order Number","Date","Customer","Phone","City","Status","Payment Method","Payment Status","Subtotal (PKR)","Shipping (PKR)","Total (PKR)"];
    const rows = DB.orders.map(o => [
      o.order_number || "",
      o.created_at ? new Date(o.created_at).toISOString() : "",
      o.customer_name || "",
      o.customer_phone || "",
      o.shipping_address?.city || "",
      o.status || "",
      o.payment_method || "",
      o.payment_status || "",
      o.subtotal ?? 0,
      o.shipping_cost ?? 0,
      o.total ?? 0
    ]);
    const csv = [headers, ...rows].map(r => r.map(escapeCsvCell).join(",")).join("\r\n");
    downloadTextFile(`shehnshah-sales-${new Date().toISOString().slice(0,10)}.csv`, csv, "text/csv;charset=utf-8;");
    showToast("Sales CSV exported.");
    return;
  }
  if(action==="export-top-products-csv"){
    if(state.userRole!=="admin"){ showToast("Admin only.", true); return; }
    const rep = computeReportMetrics();
    const headers = ["Product","SKU","Units Sold","Revenue (PKR)","Tracked Cost (PKR)","Est Profit (PKR)"];
    const rows = rep.topProducts.map(item => [
      item.name,
      item.sku || "",
      item.units,
      item.revenue,
      item.hasCost ? item.cost : "",
      item.hasCost ? (item.revenue - item.cost) : ""
    ]);
    const csv = [headers, ...rows].map(r => r.map(escapeCsvCell).join(",")).join("\r\n");
    downloadTextFile(`shehnshah-top-products-${new Date().toISOString().slice(0,10)}.csv`, csv, "text/csv;charset=utf-8;");
    showToast("Top products CSV exported.");
    return;
  }
  if(action==="export-sitemap-xml"){
    if(state.userRole!=="admin"){ showToast("Admin only.", true); return; }
    const base = String(DB.seoSettings?.canonicalBase || window.location.origin).replace(/\/+$/, "");
    const today = new Date().toISOString().slice(0, 10);
    const urls = [
      { loc: `${base}/#home`, priority: "1.0" },
      { loc: `${base}/#products`, priority: "0.9" },
      { loc: `${base}/#services`, priority: "0.8" },
      { loc: `${base}/#about`, priority: "0.6" },
      { loc: `${base}/#contact`, priority: "0.7" },
      { loc: `${base}/#track-order`, priority: "0.5" },
      ...DB.products.map(p => ({ loc: `${base}/#product-${p.id}`, priority: "0.8" }))
    ];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url>\n    <loc>${esc(u.loc)}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>${u.priority}</priority>\n  </url>`).join("\n")}\n</urlset>\n`;
    downloadTextFile("sitemap.xml", xml, "application/xml;charset=utf-8;");
    showToast("sitemap.xml downloaded.");
    return;
  }
  if(action==="export-robots-txt"){
    if(state.userRole!=="admin"){ showToast("Admin only.", true); return; }
    const base = String(DB.seoSettings?.canonicalBase || window.location.origin).replace(/\/+$/, "");
    const allowAll = !String(DB.seoSettings?.robots || "").includes("noindex");
    const txt = allowAll
      ? `User-agent: *\nAllow: /\nDisallow: /#admin\n\nSitemap: ${base}/sitemap.xml\n`
      : `User-agent: *\nDisallow: /\n`;
    downloadTextFile("robots.txt", txt, "text/plain;charset=utf-8;");
    showToast("robots.txt downloaded.");
    return;
  }
  if(action==="refresh-staff-profiles"){
    await loadInventoryOpsData();
    showToast("User list refreshed.");
    render();
    return;
  }
  if(action==="admin-svc-tab"){ state.adminSvcTab=t.dataset.tab; state.editingModId=null; state.editingPpfId=null; state.newCarMode=false; state.newCatMode=false; render(); return; }
  if(action==="admin-logout"){
    try{ if(supabaseClient?.auth) await supabaseClient.auth.signOut(); }catch(err){ console.error("Sign out error:", err); }
    clearAuthState();
    showToast("Signed out.");
    go("home");
    return;
  }

  if(action==="cancel-new-car"){ state.newCarMode=false; render(); return; }
  if(action==="cancel-new-cat"){ state.newCatMode=false; render(); return; }
  if(action==="refresh-messages"){ await loadInventoryOpsData(); showToast("Messages refreshed."); render(); return; }
  if(action==="enquiry-status"){
    try{
      const { error } = await supabaseClient.from("enquiries").update({ status: t.dataset.status }).eq("id", t.dataset.id);
      if(error) throw error;
      await loadInventoryOpsData();
      showToast("Enquiry status updated.");
      render();
    }catch(err){
      showToast("Could not update enquiry: " + (err.message || "Error"), true);
    }
    return;
  }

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
    try{
      const item = DB.ppfEntries.find(p=>p.id===t.dataset.id);
      if(item?.image) await deleteStorageFile(item.image);
      const { error } = await supabaseClient.from("services").delete().eq("id", t.dataset.id);
      if(error) throw error;
      await loadAll(); render(); showToast("PPF entry deleted.");
    }catch(err){
      showToast("Could not delete PPF entry: " + (err.message || "Error"), true);
    }
    return;
  }

  if(action==="edit-mod"){ state.editingModId=t.dataset.id; state.newCatMode=false; render(); window.scrollTo({top:300}); return; }
  if(action==="cancel-edit-mod"){ state.editingModId=null; render(); return; }
  if(action==="delete-mod"){
    if(!confirm("Delete this modification?")) return;
    try{
      const item = DB.modifications.find(m=>m.id===t.dataset.id);
      if(item?.image) await deleteStorageFile(item.image);
      const { error } = await supabaseClient.from("services").delete().eq("id", t.dataset.id);
      if(error) throw error;
      await loadAll(); render(); showToast("Modification deleted.");
    }catch(err){
      showToast("Could not delete modification: " + (err.message || "Error"), true);
    }
    return;
  }
});

document.addEventListener("input", (e)=>{
  if(e.target && e.target.id==="siteSearch") renderSearchResults();
  if(e.target && e.target.id==="productSearch"){ state.productSearch=e.target.value; clearTimeout(window.__productTimer); window.__productTimer=setTimeout(()=>render(),180); }
  if(e.target && e.target.id==="adminProductSearch"){
    const q=e.target.value.toLowerCase(); document.querySelectorAll("[data-product-row]").forEach(r=>r.style.display=r.dataset.productRow.includes(q)?"":"none");
  }
  if(e.target && e.target.id==="invSearch"){
    state.invSearch=e.target.value;
    clearTimeout(window.__invSearchTimer);
    window.__invSearchTimer=setTimeout(()=>{
      const val = state.invSearch;
      render();
      const el = document.getElementById("invSearch");
      if(el){ el.focus(); el.setSelectionRange(val.length, val.length); }
    }, 180);
  }
  if(e.target && e.target.id==="orderSearch"){
    state.orderSearch=e.target.value;
    clearTimeout(window.__orderSearchTimer);
    window.__orderSearchTimer=setTimeout(()=>{
      const val = state.orderSearch;
      render();
      const el = document.getElementById("orderSearch");
      if(el){ el.focus(); el.setSelectionRange(val.length, val.length); }
    }, 180);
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
  if(!e.target.closest(".nav-shop")){
    document.querySelectorAll(".nav-shop.is-open").forEach(el=>el.classList.remove("is-open"));
  }
  if(e.target.closest(".nav__search")) return;
  const box=document.getElementById("searchResults");
  if(box) box.classList.remove("open");
});

document.addEventListener("change", (e)=>{
  if(e.target.id==="homeFinderBrand"){
    const brandName = e.target.value;
    const modelSel = document.getElementById("homeFinderModel");
    if(!modelSel) return;
    const bObj = vehicleBrandCatalog().find(b => b.name === brandName);
    const models = bObj ? (bObj.models || []).slice().sort((a,b)=>a.localeCompare(b)) : [];
    modelSel.innerHTML = `<option value="">${models.length ? "All " + esc(brandName) + " Models" : "Select Model"}</option>` + models.map(m => `<option value="${escAttr(m)}">${esc(m)}</option>`).join("");
    return;
  }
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
  if(e.target.name==="carSelect"){
    if(e.target.value==="__new__"){
      state.newCarMode = true;
      const form = e.target.closest("form");
      const detailsVal = form?.querySelector('[name="details"]')?.value || "";
      render();
      const nextForm = document.querySelector('form[data-form="ppf"]');
      const details = nextForm?.querySelector('[name="details"]');
      if(details) details.value = detailsVal;
    }
    return;
  }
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

    try{
      const { url, path } = await uploadStorageFile(file, "media");
      const { error } = await supabaseClient.from("media").insert({
        name,
        url,
        folder: category,
        provider: "supabase",
        public_id: path,
        file_type: file.type
      });
      if(error) throw error;
      await loadAll();
      state.mediaFilter=category;
      state.mediaSearch="";
      render();
      showToast("Media uploaded to Supabase Storage.");
    }catch(err){
      console.error("Media upload error:", err);
      showToast("Media upload failed: " + (err.message || "Error"), true);
    }
    return;
  }

  if(type === "admin-login") {

  const email = String(fd.get("email") || "").trim();
  const password = String(fd.get("password") || "");

  if (!email || !password) {
    showToast("Please enter email and password.", true);
    return;
  }

  if (!supabaseClient || !supabaseClient.auth) {
    showToast("Supabase Auth is not initialized.", true);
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

    const authorized = await applyAuthenticatedUser(data?.user);

    if (!authorized) {
      await supabaseClient.auth.signOut();
      showToast("Your account is not authorized for Staff/Admin access.", true);
      return;
    }

    await loadInventoryOpsData();

    go("admin", {
      adminSection: "dashboard"
    });

    showToast(`Signed in as ${state.userRole}.`);

  } catch (err) {

    console.error("Unexpected login error:", err);

    showToast(
      "Login failed. Check the browser console.",
      true
    );

  }

  return;
}

  if(type==="newsletter-subscribe"){
    const email = String(fd.get("email") || "").trim();
    if(!email){ showToast("Enter a valid email address.", true); return; }
    try{
      const { error } = await supabaseClient.from("enquiries").insert({
        name: "Launch Updates Subscriber",
        email,
        phone: null,
        message: "[Launch Updates] Subscribed to January 2027 Launch & New Arrivals",
        status: "new"
      });
      if(error) throw error;
      form.reset();
      showToast("Subscribed to Shehnshah Motors launch & product updates!");
    }catch(err){
      console.error("Subscribe error:", err);
      showToast("Could not subscribe right now: " + (err.message || "Error"), true);
    }
    return;
  }

  if(type==="checkout"){
    const items = cartProducts();
    if(!items.length){ showToast("Your cart is empty.", true); return; }
    state.checkoutSubmitting = true;
    render();
    try{
      const customerName = String(fd.get("customerName") || "").trim();
      const customerPhone = String(fd.get("customerPhone") || "").trim();
      const customerEmail = String(fd.get("customerEmail") || "").trim();
      const city = String(fd.get("city") || "").trim();
      const address = String(fd.get("address") || "").trim();
      const vehicleInfo = String(fd.get("vehicleInfo") || "").trim();
      const paymentMethod = String(fd.get("paymentMethod") || "cod").trim();
      const notes = String(fd.get("notes") || "").trim();

      const { data, error } = await supabaseClient.functions.invoke("api", {
        body: {
          action: "create-order",
          customerName,
          customerPhone,
          customerEmail,
          city,
          address,
          vehicleInfo,
          paymentMethod,
          notes,
          items: items.map(({ product, qty }) => ({ product_id: product.id, quantity: qty }))
        }
      });

      if(error){
        let errMsg = error.message || "Checkout failed.";
        try{
          if(error.context && typeof error.context.json === "function"){
            const body = await error.context.json();
            if(body?.error) errMsg = body.error;
          }
        }catch(_e){}
        throw new Error(errMsg);
      }
      if(!data?.order) throw new Error(data?.error || "Could not create order.");

      state.lastOrderReceipt = {
        ...data.order,
        customer_name: customerName,
        customer_phone: customerPhone,
        customer_email: customerEmail,
        shipping_address: { city, address },
        payment_method: paymentMethod,
        vehicle_info: vehicleInfo,
        notes,
        items: items.map(({ product, qty }) => ({
          product_name: product.name,
          sku: product.sku,
          unit_price: product.price,
          quantity: qty,
          total_price: Number(product.price || 0) * qty
        }))
      };

      state.cart = [];
      saveShopState();
      state.checkoutSubmitting = false;
      await loadAll();
      showToast(`Order ${data.order.order_number} placed!`);
      go("order-success");
    }catch(err){
      console.error("Checkout error:", err);
      state.checkoutSubmitting = false;
      showToast(err.message || "Could not place order.", true);
      render();
    }
    return;
  }

  if(type==="track-order"){
    state.trackOrderError = "";
    try{
      const orderNumber = String(fd.get("orderNumber") || "").trim();
      const phone = String(fd.get("phone") || "").trim();
      const { data, error } = await supabaseClient.functions.invoke("api", {
        body: { action: "track-order", orderNumber, phone }
      });
      if(error){
        let errMsg = error.message || "Order lookup failed.";
        try{
          if(error.context && typeof error.context.json === "function"){
            const body = await error.context.json();
            if(body?.error) errMsg = body.error;
          }
        }catch(_e){}
        throw new Error(errMsg);
      }
      if(!data?.order) throw new Error(data?.error || "Order not found.");
      state.trackedOrder = data.order;
      render();
    }catch(err){
      state.trackedOrder = null;
      state.trackOrderError = err.message || "Could not find matching order.";
      render();
    }
    return;
  }

  if(type==="update-order-status"){
    try{
      const orderId = String(fd.get("orderId") || "").trim();
      const status = String(fd.get("status") || "").trim();
      const paymentStatus = String(fd.get("paymentStatus") || "").trim();
      const { error } = await supabaseClient.rpc("update_order_status_atomic", {
        p_order_id: orderId,
        p_new_status: status,
        p_payment_status: paymentStatus || null
      });
      if(error) throw error;
      await loadAll();
      showToast(`Order updated to ${status.toUpperCase()}.`);
      render();
    }catch(err){
      console.error("Update order status error:", err);
      showToast("Order update failed: " + (err.message || "Error"), true);
    }
    return;
  }

  if(type==="contact"){
    try{
      const name = String(fd.get("name") || "").trim();
      const contact = String(fd.get("contact") || "").trim();
      const message = String(fd.get("message") || "").trim();
      const isEmail = contact.includes("@");
      const { error } = await supabaseClient.from("enquiries").insert({
        name,
        email: isEmail ? contact : null,
        phone: isEmail ? null : contact,
        subject: "Website Contact Enquiry",
        message,
        status: "new"
      });
      if(error) throw error;
      if(isAuthorizedStaff()) await loadInventoryOpsData();
      form.reset();
      showToast("Message sent — we'll be in touch!");
    }catch(err){
      console.error("Contact submit error:", err);
      showToast("Could not send message: " + (err.message || "Error"), true);
    }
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
  if(type==="seo-settings"){
    if(state.userRole!=="admin"){ showToast("Admin only.", true); return; }
    DB.seoSettings = {
      siteTitle: String(fd.get("siteTitle")||"").trim(),
      canonicalBase: String(fd.get("canonicalBase")||"").trim().replace(/\/+$/, ""),
      robots: String(fd.get("robots")||"index, follow"),
      ogImage: String(fd.get("ogImage")||"").trim(),
      keywords: String(fd.get("keywords")||"").trim(),
      defaultDescription: String(fd.get("defaultDescription")||"").trim()
    };
    await saveSeoSettings();
    showToast("SEO settings saved.");
    render();
    return;
  }
  if(type==="user-role"){
    if(state.userRole!=="admin"){ showToast("Admin access required.", true); return; }
    const userId = String(fd.get("userId")||"").trim();
    const role = String(fd.get("role")||"customer").trim();
    const isActive = form.querySelector('input[name="isActive"]')?.checked ?? true;
    if(!userId) return;
    if(state.user && userId === state.user.id){
      showToast("You cannot modify your own active Admin account.", true);
      return;
    }
    if(!["customer","staff","admin"].includes(role)){
      showToast("Invalid role selected.", true);
      return;
    }
    try{
      const { error } = await supabaseClient
        .from("profiles")
        .update({ role, is_active: isActive })
        .eq("id", userId);
      if(error) throw error;
      await loadInventoryOpsData();
      showToast(`Updated user role to ${role} (${isActive ? "Active" : "Disabled"}).`);
      render();
    }catch(err){
      console.error("User role update error:", err);
      showToast("Could not update user role: " + (err.message || "Error"), true);
    }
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


  await loadAll();

  showToast("Vehicle brand saved successfully.");

  render();

  return;
}
  if(type==="vehicle-model"){
    const brandName=String(fd.get("brand")||"").trim();
    const modelName=String(fd.get("model")||"").trim();
    const brandObj=(DB.vehicleBrands||[]).find(x=>x.name===brandName);
    if(!brandObj || !modelName){showToast("Enter a valid model.",true);return;}
    try{
      const { data: existingModel, error: checkErr } = await supabaseClient
        .from("vehicle_models")
        .select("id")
        .eq("brand_id", brandObj.id)
        .ilike("name", modelName)
        .maybeSingle();
      if(checkErr) throw checkErr;
      if(!existingModel){
        const slug=modelName.toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
        const { error: insertErr } = await supabaseClient
          .from("vehicle_models")
          .insert({ brand_id: brandObj.id, name: modelName, slug });
        if(insertErr) throw insertErr;
      }
      await loadAll();
      showToast("Car model added.");
      render();
    }catch(err){
      console.error("Model add error:", err);
      showToast("Could not add model: " + (err.message || "Permission denied"), true);
    }
    return;
  }

  if(type==="adjust-stock"){
    try{
      const productId = String(fd.get("productId") || "").trim();
      const rawReason = String(fd.get("reason") || "adjustment").trim();
      const qty = Math.abs(parseInt(fd.get("quantity"), 10) || 0);
      if(!productId || qty <= 0){ showToast("Enter a valid positive quantity.", true); return; }
      const isOut = rawReason === "damage" || rawReason === "sale" || rawReason === "manual_out";
      const reason = rawReason === "manual_out" ? "adjustment" : rawReason;
      const delta = isOut ? -qty : qty;
      const rawCost = fd.get("unitCost");
      const unitCost = rawCost !== null && String(rawCost).trim() !== "" ? Number(rawCost) : null;
      const reference = String(fd.get("reference") || "").trim() || null;
      const notes = String(fd.get("notes") || "").trim() || null;

      const { error } = await supabaseClient.rpc("adjust_product_stock", {
        p_product_id: productId,
        p_delta: delta,
        p_reason: reason,
        p_unit_cost: unitCost,
        p_reference: reference,
        p_notes: notes
      });
      if(error) throw error;

      state.adjustingProductId = null;
      await loadAll();
      showToast(`Stock ${delta >= 0 ? "increased" : "deducted"} (${delta >= 0 ? "+" + delta : delta}).`);
      render();
    }catch(err){
      console.error("Stock adjust error:", err);
      showToast("Stock update failed: " + (err.message || "Error"), true);
    }
    return;
  }

  if(type==="receive-po"){
    try{
      const supplierId = String(fd.get("supplierId") || "").trim() || null;
      const productId = String(fd.get("productId") || "").trim();
      const quantity = parseInt(fd.get("quantity"), 10) || 0;
      const unitCost = Number(fd.get("unitCost") || 0);
      const poNumber = String(fd.get("poNumber") || "").trim() || `PO-${Date.now().toString().slice(-6)}`;
      const notes = String(fd.get("notes") || "").trim() || null;
      if(!productId || quantity <= 0){ showToast("Select a product and valid quantity.", true); return; }

      const { data: po, error: poErr } = await supabaseClient
        .from("purchase_orders")
        .insert({
          po_number: poNumber,
          supplier_id: supplierId,
          status: "received",
          total_cost: quantity * unitCost,
          notes,
          received_at: new Date().toISOString(),
          created_by: state.user?.id || null
        })
        .select()
        .single();
      if(poErr) throw poErr;

      const { error: itemErr } = await supabaseClient
        .from("purchase_order_items")
        .insert({
          purchase_order_id: po.id,
          product_id: productId,
          quantity,
          unit_cost: unitCost
        });
      if(itemErr) throw itemErr;

      const { error: stkErr } = await supabaseClient.rpc("adjust_product_stock", {
        p_product_id: productId,
        p_delta: quantity,
        p_reason: "restock",
        p_unit_cost: unitCost,
        p_reference: po.po_number,
        p_notes: notes || "Purchase Order received"
      });
      if(stkErr) throw stkErr;

      await loadAll();
      showToast(`PO ${po.po_number} received (+${quantity} units).`);
      render();
    }catch(err){
      console.error("Receive PO error:", err);
      showToast("Could not receive PO: " + (err.message || "Error"), true);
    }
    return;
  }

  if(type==="supplier"){
    try{
      const id = String(fd.get("id") || "").trim();
      const payload = {
        name: String(fd.get("name") || "").trim(),
        contact_person: String(fd.get("contactPerson") || "").trim() || null,
        phone: String(fd.get("phone") || "").trim() || null,
        email: String(fd.get("email") || "").trim() || null,
        address: String(fd.get("address") || "").trim() || null
      };
      if(!payload.name){ showToast("Supplier name is required.", true); return; }
      if(id){
        const { error } = await supabaseClient.from("suppliers").update(payload).eq("id", id);
        if(error) throw error;
      }else{
        const { error } = await supabaseClient.from("suppliers").insert(payload);
        if(error) throw error;
      }
      state.editingSupplierId = null;
      await loadInventoryOpsData();
      showToast(id ? "Supplier updated." : "Supplier added.");
      render();
    }catch(err){
      console.error("Supplier save error:", err);
      showToast("Could not save supplier: " + (err.message || "Error"), true);
    }
    return;
  }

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

      costPrice:
        fd.get("costPrice") === null || String(fd.get("costPrice") || "").trim() === ""
          ? null
          : Number(fd.get("costPrice")),

      stock:
        fd.get("stock") === ""
          ? null
          : Number(fd.get("stock")),

      lowStockThreshold:
        fd.get("lowStockThreshold") === null || String(fd.get("lowStockThreshold") || "").trim() === ""
          ? 5
          : Number(fd.get("lowStockThreshold")),

      warehouseBin:
        String(fd.get("warehouseBin") || "").trim(),

      barcode:
        String(fd.get("barcode") || "").trim(),

      unit:
        String(fd.get("unit") || "pcs").trim() || "pcs",

      supplierId:
        String(fd.get("supplierId") || "").trim(),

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

    let targetId = id;
    const prevStock = id ? (DB.products.find(p => p.id === id)?.stock ?? null) : null;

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

      const newProduct = {
        id: crypto.randomUUID ? crypto.randomUUID() : uid(),
        ...payload
      };
      targetId = newProduct.id;
      DB.products.push(newProduct);

    }


    /* SAVE TO SUPABASE FIRST */

    await saveProducts(targetId);

    const savedProd = DB.products.find(p => p.id === targetId);
    if (!id && savedProd && savedProd.stock !== null && savedProd.stock > 0 && isAuthorizedStaff()) {
      await supabaseClient.from("inventory_movements").insert({
        product_id: savedProd.id,
        change_qty: Number(savedProd.stock),
        previous_stock: 0,
        new_stock: Number(savedProd.stock),
        reason: "initial",
        unit_cost: savedProd.costPrice,
        notes: "Initial stock on product creation",
        created_by: state.user?.id || null
      });
    } else if (id && savedProd && prevStock !== savedProd.stock && savedProd.stock !== null && isAuthorizedStaff()) {
      const oldQty = Number(prevStock || 0);
      const newQty = Number(savedProd.stock);
      await supabaseClient.from("inventory_movements").insert({
        product_id: savedProd.id,
        change_qty: newQty - oldQty,
        previous_stock: oldQty,
        new_stock: newQty,
        reason: "adjustment",
        notes: "Updated via product editor",
        created_by: state.user?.id || null
      });
    }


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
    try{
      const id = String(fd.get("id") || "").trim();
      const carSelect = String(fd.get("carSelect") || "").trim();
      const carNew = String(fd.get("carNew") || "").trim();
      const car = carNew || carSelect;
      if(!car || car==="__new__"){ showToast("Please select or enter a car.", true); return; }

      const file = fd.get("image");
      let image = id ? (DB.ppfEntries.find(p=>p.id===id)?.image || "") : "";
      if(file && file.size>0){
        const uploaded = await uploadStorageFile(file, "services");
        image = uploaded.url;
      }

      const ppfCat = await ensureServiceCategory("PPF", "ppf");
      const baseSlug = car.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"") || "ppf";
      const details = String(fd.get("details") || "").trim();

      if(id){
        const { error } = await supabaseClient.from("services").update({
          category_id: ppfCat.id,
          name: car,
          description: details || null,
          image_url: image || null
        }).eq("id", id);
        if(error) throw error;
        showToast("PPF entry updated.");
      } else {
        const slug = `ppf-${baseSlug}-${Date.now().toString(36)}`;
        const { error } = await supabaseClient.from("services").insert({
          category_id: ppfCat.id,
          name: car,
          slug,
          description: details || null,
          image_url: image || null,
          is_active: true
        });
        if(error) throw error;
        showToast("PPF entry added.");
      }
      await loadAll();
      state.editingPpfId=null; state.newCarMode=false;
      render();
    }catch(err){
      console.error("PPF save error:", err);
      showToast("Could not save PPF entry: " + (err.message || "Error"), true);
    }
    return;
  }

  if(type==="mod"){
    try{
      const id = String(fd.get("id") || "").trim();
      const catSelect = String(fd.get("catSelect") || "").trim();
      const catNew = String(fd.get("catNew") || "").trim();
      const category = catNew || catSelect;
      if(!category || category==="__new__"){ showToast("Please select or enter a category.", true); return; }

      const file = fd.get("image");
      let image = id ? (DB.modifications.find(m=>m.id===id)?.image || "") : "";
      if(file && file.size>0){
        const uploaded = await uploadStorageFile(file, "services");
        image = uploaded.url;
      }

      const modCat = await ensureServiceCategory(category);
      const modName = String(fd.get("name") || "").trim();
      const baseSlug = modName.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"") || "mod";

      if(id){
        const { error } = await supabaseClient.from("services").update({
          category_id: modCat.id,
          name: modName,
          price: Number(fd.get("price")||0),
          image_url: image || null
        }).eq("id", id);
        if(error) throw error;
        showToast("Modification updated.");
      } else {
        const slug = `mod-${baseSlug}-${Date.now().toString(36)}`;
        const { error } = await supabaseClient.from("services").insert({
          category_id: modCat.id,
          name: modName,
          slug,
          price: Number(fd.get("price")||0),
          image_url: image || null,
          is_active: true
        });
        if(error) throw error;
        showToast("Modification added.");
      }
      await loadAll();
      state.editingModId=null; state.newCatMode=false;
      render();
    }catch(err){
      console.error("Modification save error:", err);
      showToast("Could not save modification: " + (err.message || "Error"), true);
    }
    return;
  }
});

async function invokeEdgeApi(body) {
  const { data, error } = await supabaseClient.functions.invoke("api", { body });
  if (error) {
    let errMsg = error.message || "Request failed.";
    try {
      if (error.context && typeof error.context.json === "function") {
        const errBody = await error.context.json();
        if (errBody?.error) errMsg = errBody.error;
      }
    } catch (_e) {}
    throw new Error(errMsg);
  }
  if (data?.error) throw new Error(data.error);
  return data || {};
}

function connectLiveChatbot() {
  if (!window.ShehnshahChatbot?.registerHandler || !supabaseClient) return;
  window.ShehnshahChatbot.registerHandler(
    async (message, ctx = {}) => {
      return await invokeEdgeApi({
        action: "chatbot",
        message,
        quickId: ctx.quickId || "",
        route: ctx.route || state.route || "home"
      });
    },
    {
      onHandover: async ({ name, phone, message }) => {
        const res = await invokeEdgeApi({
          action: "chatbot-handover",
          name,
          phone,
          message
        });
        if (typeof isAuthorizedStaff === "function" && isAuthorizedStaff()) {
          await loadInventoryOpsData();
        }
        return res;
      },
      onNavigate: ({ productId, route, brand, model }) => {
        if (productId) {
          go("product-detail", { selectedProductId: productId });
          return;
        }
        if (brand || model) {
          go("products", {
            prodBrand: brand || "",
            prodModel: model || "",
            prodCar: "",
            productSearch: ""
          });
          return;
        }
        if (route) go(route);
      }
    }
  );
}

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

  /* Never allow loading to stay forever; still re-render if cloud data arrives late */
  let timedOut = false;
  const timeout = new Promise((resolve) => {
    setTimeout(() => {
      timedOut = true;
      console.warn("Loading timed out — continuing with available data.");
      resolve();
    }, 8000);
  });

  try {

    await restoreAuthSession();

    if (supabaseClient?.auth?.onAuthStateChange) {
      supabaseClient.auth.onAuthStateChange(async (event, session) => {
        if (event === "SIGNED_OUT" || !session?.user) {
          clearAuthState();
          DB.orders = [];
          DB.suppliers = [];
          DB.inventoryMovements = [];
          DB.purchaseOrders = [];
          DB.messages = [];
          DB.staffProfiles = [];
          if (state.route === "admin") render();
          return;
        }
        if (event === "TOKEN_REFRESHED" || event === "USER_UPDATED") {
          await applyAuthenticatedUser(session.user);
        }
      });
    }

  } catch (error) {

    console.error("Error restoring auth session:", error);

  }

  try {

    const loadPromise = loadAll().then(() => {
      if (timedOut) render();
    });

    await Promise.race([
      loadPromise,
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

    if (location.hash) {
      applyHashRoute(location.hash);
    }

    connectLiveChatbot();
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