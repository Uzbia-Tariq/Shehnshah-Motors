import "@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function normalizeDigits(v: string) {
  return String(v || "").replace(/\D+/g, "");
}

function formatPkr(amount: number | string | null | undefined) {
  return `PKR ${Number(amount || 0).toLocaleString("en-PK")}`;
}

async function maybePolishWithGemini(
  apiKey: string,
  userMessage: string,
  contextSummary: string
): Promise<string | null> {
  if (!apiKey) return null;
  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
    const systemPrompt = [
      "You are Shehnshah Assistant for Shehnshah Motors (automotive parts, accessories, Paint Protection Film/PPF, and custom modifications in Pakistan).",
      "STRICT RULES:",
      "1. Answer concisely in 2-4 sentences.",
      "2. ONLY state prices, SKUs, vehicle fitments, services, and contact details that appear verbatim in the provided LIVE STORE DATA.",
      "3. Never invent products, prices, discounts, stock counts, or order statuses.",
      "4. If no exact match exists in LIVE STORE DATA, say so honestly and suggest browsing Shop by Car or contacting support.",
    ].join("\n");

    const resp = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: `${systemPrompt}\n\nLIVE STORE DATA:\n${contextSummary}\n\nCUSTOMER QUESTION:\n${userMessage}` }],
          },
        ],
        generationConfig: { temperature: 0.25, maxOutputTokens: 260 },
      }),
    });
    if (!resp.ok) return null;
    const data = await resp.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    return typeof text === "string" && text.trim() ? text.trim() : null;
  } catch {
    return null;
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";

    if (!supabaseUrl || !serviceKey) {
      return jsonResponse({ error: "Server configuration incomplete." }, 500);
    }

    const supabaseAdmin = createClient(supabaseUrl, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const payload = await req.json().catch(() => ({}));
    const action = String(payload?.action || "");

    // Resolve optional authenticated user cleanly from Bearer JWT
    let authUserId: string | null = null;
    const authHeader = req.headers.get("Authorization");
    if (authHeader?.startsWith("Bearer ") && anonKey) {
      const token = authHeader.slice(7).trim();
      if (token && token !== anonKey) {
        const userClient = createClient(supabaseUrl, anonKey, {
          global: { headers: { Authorization: `Bearer ${token}` } },
          auth: { persistSession: false, autoRefreshToken: false },
        });
        const { data } = await userClient.auth.getUser();
        if (data?.user?.id) authUserId = data.user.id;
      }
    }

    /* ---------------- CREATE ORDER ---------------- */
    if (action === "create-order") {
      const customerName = String(payload.customerName || "").trim();
      const customerPhone = String(payload.customerPhone || "").trim();
      const customerEmail = String(payload.customerEmail || "").trim();
      const city = String(payload.city || "").trim();
      const addressLine = String(payload.address || "").trim();
      const vehicleInfo = String(payload.vehicleInfo || "").trim();
      const paymentMethod = String(payload.paymentMethod || "cod").trim();
      const notes = String(payload.notes || "").trim();
      const items = Array.isArray(payload.items) ? payload.items : [];

      if (!customerName || !customerPhone || !city || !addressLine) {
        return jsonResponse({ error: "Please fill in your name, phone, city, and delivery address." }, 400);
      }

      if (!items.length) {
        return jsonResponse({ error: "Your cart is empty." }, 400);
      }

      const cleanItems = items.map((i: { id?: string; product_id?: string; qty?: number; quantity?: number }) => ({
        product_id: i.product_id || i.id,
        quantity: Number(i.quantity || i.qty || 0),
      }));

      const { data, error } = await supabaseAdmin.rpc("create_order_atomic", {
        p_user_id: authUserId,
        p_customer_name: customerName,
        p_customer_email: customerEmail || null,
        p_customer_phone: customerPhone,
        p_shipping_address: { city, address: addressLine },
        p_payment_method: paymentMethod,
        p_vehicle_info: vehicleInfo || null,
        p_notes: notes || null,
        p_shipping_fee: 350,
        p_items: cleanItems,
      });

      if (error) {
        return jsonResponse({ error: error.message || "Could not place order." }, 400);
      }

      const order = Array.isArray(data) ? data[0] : data;
      return jsonResponse({ order }, 201);
    }

    /* ---------------- TRACK ORDER ---------------- */
    if (action === "track-order") {
      const orderNumber = String(payload.orderNumber || "").trim().toUpperCase();
      const phoneInput = normalizeDigits(String(payload.phone || ""));

      if (!orderNumber || phoneInput.length < 7) {
        return jsonResponse({ error: "Enter a valid Order Number and Phone Number (at least 7 digits)." }, 400);
      }

      const { data: order, error } = await supabaseAdmin
        .from("orders")
        .select("id, order_number, customer_name, customer_phone, shipping_address, subtotal, shipping_fee, total, status, payment_status, payment_method, vehicle_info, created_at, order_items(product_name, sku, unit_price, quantity, total_price)")
        .ilike("order_number", orderNumber)
        .maybeSingle();

      if (error || !order) {
        return jsonResponse({ error: "Order not found. Check your Order Number and Phone Number." }, 404);
      }

      const storedDigits = normalizeDigits(order.customer_phone);
      const last7Input = phoneInput.slice(-7);
      const last7Stored = storedDigits.slice(-7);

      if (!last7Stored || last7Stored !== last7Input) {
        return jsonResponse({ error: "Order number and phone number do not match." }, 403);
      }

      const city = (order.shipping_address as { city?: string } | null)?.city || "";

      return jsonResponse({
        order: {
          order_number: order.order_number,
          customer_first_name: String(order.customer_name || "").split(" ")[0],
          city,
          subtotal: order.subtotal,
          shipping_fee: order.shipping_fee,
          total: order.total,
          status: order.status,
          payment_status: order.payment_status,
          payment_method: order.payment_method,
          vehicle_info: order.vehicle_info,
          created_at: order.created_at,
          items: order.order_items || [],
        },
      });
    }

    /* ---------------- CHATBOT HANDOVER -> ENQUIRIES ---------------- */
    if (action === "chatbot-handover") {
      const name = String(payload.name || "").trim();
      const phone = String(payload.phone || "").trim();
      const email = String(payload.email || "").trim();
      const message = String(payload.message || "").trim();

      if (!name || normalizeDigits(phone).length < 7 || !message) {
        return jsonResponse({ error: "Please enter your name, a valid phone number, and your enquiry." }, 400);
      }

      const { data: enq, error } = await supabaseAdmin
        .from("enquiries")
        .insert({
          name,
          phone,
          email: email || null,
          message: `[Chatbot Handover] ${message}`,
          status: "new",
        })
        .select("id")
        .single();

      if (error) {
        return jsonResponse({ error: error.message || "Could not submit callback request." }, 400);
      }

      return jsonResponse({ ok: true, id: enq?.id });
    }

    /* ---------------- LIVE CHATBOT ASSISTANT ---------------- */
    if (action === "chatbot") {
      const rawMessage = String(payload.message || "").trim();
      const quickId = String(payload.quickId || "").trim();

      if (!rawMessage) {
        return jsonResponse({ error: "Message is required." }, 400);
      }

      const lower = rawMessage.toLowerCase();

      // Load real shop contact metadata
      const { data: siteRow } = await supabaseAdmin
        .from("site_settings")
        .select("value")
        .eq("key", "site_content")
        .maybeSingle();

      const contact = ((siteRow?.value as { contact?: Record<string, string> } | null)?.contact) || {};
      const shopPhone = contact.phone || "";
      const shopEmail = contact.email || "";
      const shopHours = contact.hours || "";
      const whatsappUrl = contact.whatsapp || "";

      // 1. Order Tracking Intent (phone-verified or signed-in user)
      const orderNumMatch = rawMessage.match(/\b(SM-[A-Z0-9-]+)\b/i);
      const digitRuns = rawMessage.match(/\d[\d\s-]{5,}\d/g) || [];
      const phoneDigits = digitRuns.map(normalizeDigits).find((d) => d.length >= 7) || "";

      if (quickId === "track-order" || orderNumMatch || /\b(track|order status|where is my order|my order)\b/i.test(lower)) {
        if (orderNumMatch && phoneDigits.length >= 7) {
          const ordNum = orderNumMatch[1].toUpperCase();
          const { data: order } = await supabaseAdmin
            .from("orders")
            .select("order_number, customer_phone, status, payment_status, total, created_at, shipping_address")
            .ilike("order_number", ordNum)
            .maybeSingle();

          if (order && normalizeDigits(order.customer_phone).slice(-7) === phoneDigits.slice(-7)) {
            const city = (order.shipping_address as { city?: string } | null)?.city || "";
            return jsonResponse({
              text: `Order ${order.order_number} is currently "${String(order.status || "pending").toUpperCase()}" (Payment: ${String(order.payment_status || "unpaid").toUpperCase()}, Total: ${formatPkr(order.total)}${city ? `, Destination: ${city}` : ""}).`,
              route: "track-order",
              ctaLabel: "Open Full Order Tracker →",
            });
          }

          return jsonResponse({
            text: `I couldn't verify Order ${ordNum} with that phone number. Please double-check your Order Number and the phone number placed at checkout.`,
            route: "track-order",
            ctaLabel: "Try Order Tracker →",
          });
        }

        if (authUserId && !orderNumMatch) {
          const { data: myOrders } = await supabaseAdmin
            .from("orders")
            .select("order_number, status, payment_status, total, created_at")
            .eq("user_id", authUserId)
            .order("created_at", { ascending: false })
            .limit(1);

          const latest = myOrders?.[0];
          if (latest) {
            return jsonResponse({
              text: `Your latest account order is ${latest.order_number}: Status "${String(latest.status || "pending").toUpperCase()}", Payment ${String(latest.payment_status || "unpaid").toUpperCase()}, Total ${formatPkr(latest.total)}.`,
              route: "track-order",
              ctaLabel: "View Order Tracker →",
            });
          }
        }

        return jsonResponse({
          text: `To check an order right here, send your Order Number and checkout Phone Number together (for example: "SM-1001 03001234567"), or open our live Order Tracker page.`,
          route: "track-order",
          ctaLabel: "Open Order Tracker →",
        });
      }

      // 2. Human Support / Handover Intent
      if (quickId === "contact" || /\b(support|human|agent|representative|whatsapp|call back|callback|talk to|contact)\b/i.test(lower)) {
        const parts = [
          "Our Shehnshah Motors team can assist you directly with installation bookings, fitment advice, or order help.",
          shopPhone ? `Phone: ${shopPhone}` : "",
          shopHours ? `Hours: ${shopHours}` : "",
          shopEmail ? `Email: ${shopEmail}` : "",
        ].filter(Boolean);

        return jsonResponse({
          text: parts.join(" · "),
          route: "contact",
          ctaLabel: "Open Contact Page →",
          whatsappUrl,
          enableHandover: true,
        });
      }

      // 3. Live Catalog + Vehicle Fitment + Services Query
      const [prodRes, catRes, brandRes, modelRes, fitRes, svcRes, svcCatRes] = await Promise.all([
        supabaseAdmin
          .from("products")
          .select("id, name, sku, brand, price, old_price, stock, stock_quantity, is_active, all_vehicles, image_url, category_id")
          .neq("is_active", false)
          .order("created_at", { ascending: false }),
        supabaseAdmin.from("categories").select("id, name"),
        supabaseAdmin.from("vehicle_brands").select("id, name"),
        supabaseAdmin.from("vehicle_models").select("id, name, brand_id"),
        supabaseAdmin.from("product_fitments").select("product_id, vehicle_brand_id, vehicle_model_id"),
        supabaseAdmin.from("services").select("id, name, description, price, category_id").neq("is_active", false),
        supabaseAdmin.from("service_categories").select("id, name, slug"),
      ]);

      const products = prodRes.data || [];
      const categories = catRes.data || [];
      const brands = brandRes.data || [];
      const models = modelRes.data || [];
      const fitments = fitRes.data || [];
      const services = svcRes.data || [];
      const serviceCats = svcCatRes.data || [];

      const matchedBrand = brands.find((b) => lower.includes(String(b.name || "").toLowerCase()));
      const matchedModel = models.find((m) => lower.includes(String(m.name || "").toLowerCase()));
      const effectiveBrand = matchedBrand || (matchedModel ? brands.find((b) => b.id === matchedModel.brand_id) : undefined);

      const stopWords = new Set([
        "find", "accessories", "accessory", "parts", "part", "for", "my", "the", "and",
        "with", "check", "vehicle", "compatibility", "compatible", "fit", "fits", "car",
        "need", "want", "looking", "show", "me", "price", "of", "in", "available", "product",
        "products", "do", "you", "have", "any", "is", "are", "please", "tell", "about",
      ]);
      const brandWord = String(effectiveBrand?.name || "").toLowerCase();
      const modelWord = String(matchedModel?.name || "").toLowerCase();
      const searchTerms = lower
        .replace(/[^a-z0-9\s-]/g, " ")
        .split(/\s+/)
        .filter((w) => w.length >= 2 && !stopWords.has(w) && w !== brandWord && w !== modelWord);

      const scoredProducts = products.map((p) => {
        const catName = categories.find((c) => c.id === p.category_id)?.name || "";
        const prodFits = fitments.filter((f) => f.product_id === p.id);
        const fitsModel = Boolean(matchedModel && prodFits.some((f) => f.vehicle_model_id === matchedModel.id));
        const fitsBrand = Boolean(effectiveBrand && prodFits.some((f) => f.vehicle_brand_id === effectiveBrand.id));
        const fitsUniversal = Boolean(p.all_vehicles);

        const hay = `${p.name || ""} ${p.sku || ""} ${p.brand || ""} ${catName}`.toLowerCase();
        const termHits = searchTerms.reduce((acc, term) => (hay.includes(term) ? acc + 1 : acc), 0);

        let score = 0;
        if (fitsModel) score += 10;
        else if (fitsBrand) score += 6;
        else if ((effectiveBrand || matchedModel) && fitsUniversal) score += 2;
        score += termHits * 4;

        const stockRaw = p.stock_quantity ?? p.stock;
        const stockNum = stockRaw === null || stockRaw === undefined ? null : Number(stockRaw);

        return {
          id: p.id,
          name: p.name,
          sku: p.sku || "",
          brand: p.brand || "",
          category: catName,
          price: Number(p.price || 0),
          stock: stockNum,
          image: p.image_url || "",
          fitsExact: fitsModel || fitsBrand || fitsUniversal,
          score,
        };
      });

      const relevantProducts = scoredProducts
        .filter((p) => p.score > 0 || (!effectiveBrand && !matchedModel && !searchTerms.length))
        .sort((a, b) => b.score - a.score || (b.stock ?? 1) - (a.stock ?? 1))
        .slice(0, 4);

      const matchedServices = services.filter((s) => {
        const catName = serviceCats.find((c) => c.id === s.category_id)?.name || "";
        const hay = `${s.name || ""} ${s.description || ""} ${catName}`.toLowerCase();
        return (
          (/\b(ppf|paint protection|film|mod|modification|tint|wrap|body kit|custom)\b/i.test(lower) && Boolean(s.name)) ||
          (matchedModel && hay.includes(modelWord)) ||
          searchTerms.some((t) => hay.includes(t))
        );
      }).slice(0, 3);

      const targetVehicleLabel = [effectiveBrand?.name, matchedModel?.name].filter(Boolean).join(" ");
      const apiKey = Deno.env.get("GEMINI_API_KEY") ?? "";

      const contextLines: string[] = [];
      if (targetVehicleLabel) contextLines.push(`Customer Vehicle Detected: ${targetVehicleLabel}`);
      if (brands.length) contextLines.push(`Supported Brands in Catalog: ${brands.map((b) => b.name).join(", ")}`);
      if (relevantProducts.length) {
        contextLines.push(
          "Matched Products:\n" +
            relevantProducts
              .map(
                (p) =>
                  `- ${p.name}${p.sku ? ` (SKU: ${p.sku})` : ""} | ${formatPkr(p.price)} | ${p.stock === 0 ? "Out of stock" : p.stock !== null ? `${p.stock} in stock` : "Available"}`
              )
              .join("\n")
        );
      } else {
        contextLines.push("Matched Products: None matched this specific query.");
      }
      if (matchedServices.length) {
        contextLines.push(
          "Matched Services:\n" +
            matchedServices.map((s) => `- ${s.name}${Number(s.price) > 0 ? ` (${formatPkr(s.price)})` : ""}: ${s.description || ""}`).join("\n")
        );
      }
      if (shopPhone) contextLines.push(`Shop Phone: ${shopPhone}`);

      let replyText = await maybePolishWithGemini(apiKey, rawMessage, contextLines.join("\n"));

      if (!replyText) {
        if (quickId === "accessories" && !targetVehicleLabel && !searchTerms.length) {
          const brandList = brands.slice(0, 8).map((b) => b.name).join(", ");
          replyText = brandList
            ? `Tell me your car's make and model (e.g., "Honda Civic" or "Toyota Corolla LED headlights") and I'll match verified parts. Available brands right now: ${brandList}.`
            : `Tell me your car make and model or the part you're looking for, and I'll match compatible accessories from our catalog.`;
        } else if (quickId === "compatibility" && !targetVehicleLabel && !searchTerms.length) {
          replyText = `Type your vehicle make/model along with the accessory name (for example: "floor mats for Toyota Yaris" or "Honda Civic") to check verified fitment in our live catalog.`;
        } else if (relevantProducts.length && (targetVehicleLabel || searchTerms.length)) {
          replyText = targetVehicleLabel
            ? `I found ${relevantProducts.length} catalog match${relevantProducts.length === 1 ? "" : "es"} for ${targetVehicleLabel}. Tap any product below to view verified fitments, live stock, and pricing.`
            : `Here are ${relevantProducts.length} matching item${relevantProducts.length === 1 ? "" : "s"} from our live Shehnshah Motors catalog. Tap one to view full details.`;
        } else if (matchedServices.length) {
          replyText = `We offer ${matchedServices.map((s) => s.name).join(", ")} in our workshop services. Open Services to explore details or request a booking.`;
        } else if (targetVehicleLabel) {
          replyText = `I checked our live catalog for ${targetVehicleLabel} and didn't find an exact stocked part yet. Try browsing our universal accessories or ask our workshop team directly.`;
        } else {
          replyText = `I searched our catalog (${products.length} active SKUs across ${brands.length} vehicle brands) and didn't see an exact match for "${rawMessage}". Try naming your car brand/model (like Civic, Corolla, Alto) or open Products to filter.`;
        }
      }

      const route = targetVehicleLabel || relevantProducts.length ? "products" : matchedServices.length ? "services" : "products";
      const ctaLabel = targetVehicleLabel
        ? `View All ${targetVehicleLabel} Parts →`
        : matchedServices.length && !relevantProducts.length
          ? "Explore PPF & Services →"
          : "Browse Full Catalog →";

      return jsonResponse({
        text: replyText,
        route,
        ctaLabel,
        ctaNavBrand: effectiveBrand?.name || "",
        ctaNavModel: matchedModel?.name || "",
        products: relevantProducts,
        whatsappUrl,
      });
    }

    return jsonResponse({ error: "Unsupported action" }, 400);
  } catch (err) {
    console.error("Edge API error:", err);
    return jsonResponse({ error: "Unexpected server error" }, 500);
  }
});
