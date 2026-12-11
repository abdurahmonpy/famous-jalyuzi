// AI bilan sinab ko'rish: mijozning deraza rasmi + tanlangan jalyuzi -> yangi rasm.
// OpenRouter kaliti faqat shu yerda (Vercel serverida) ishlatiladi, saytda ko'rinmaydi.
// Vercel → Settings → Environment Variables:
//   OPENROUTER_API_KEY  (majburiy)
//   OPENROUTER_MODEL    (ixtiyoriy, standart: google/gemini-3.1-flash-lite-image)

const SB_URL = "https://ailtafcqxbmbygucwtqk.supabase.co";
const SB_KEY = "sb_publishable_Ef9h4s-nKzY5Wgi9-fj78Q_qjDbjxII"; // ochiq (publishable) kalit
const MODEL = process.env.OPENROUTER_MODEL || "google/gemini-3.1-flash-lite-image";
const LIMIT_PER_HOUR = Number(process.env.AI_LIMIT_PER_HOUR || 6);

// toifaga qarab qanday o'rnatilishi (modelga tushunarli bo'lishi uchun inglizcha)
const HOW = {
  dk: "floor-length decorative curtains (thick drapes on both sides with a sheer white tulle in the middle) hung from a ceiling rail above the window",
  zebra: "day-night zebra roller blinds (alternating sheer and opaque horizontal stripes) mounted on top of each window sash",
  plisse: "pleated (plisse) blinds fitted neatly inside the glass frame of each window sash",
  setka: "an insect mosquito screen fitted in the window frame",
  rulon: "fabric roller blinds mounted above each window",
  fotorulon: "a roller blind with the same printed picture as in the reference photo",
};

const hits = new Map(); // oddiy cheklov: bitta IP dan soatiga N ta so'rov (taxminiy, server qayta ishga tushsa nollanadi)
function limited(ip) {
  const now = Date.now(), hour = 3600e3;
  const arr = (hits.get(ip) || []).filter((t) => now - t < hour);
  if (arr.length >= LIMIT_PER_HOUR) { hits.set(ip, arr); return true; }
  arr.push(now); hits.set(ip, arr); return false;
}

// mijoz rasmining nisbatiga eng yaqin, model qo'llaydigan nisbat ("auto" hamma modelda yo'q)
const RATIOS = ["1:1", "2:3", "3:2", "3:4", "4:3", "4:5", "5:4", "9:16", "16:9"];
function nearestRatio(w, h) {
  w = Number(w); h = Number(h);
  if (!(w > 0 && h > 0)) return "3:4";
  const t = Math.log(w / h);
  let best = RATIOS[0], d = 1e9;
  for (const r of RATIOS) { const [a, b] = r.split(":").map(Number); const x = Math.abs(Math.log(a / b) - t); if (x < d) { d = x; best = r; } }
  return best;
}

function absUrl(src, host) {
  if (!src) return null;
  if (/^https:\/\//.test(src)) return src;
  return "https://" + host + "/" + String(src).replace(/^\/+/, "");
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") { res.status(405).json({ error: "POST kerak" }); return; }
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) { res.status(503).json({ error: "AI hali sozlanmagan (OPENROUTER_API_KEY yo'q)" }); return; }

  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "x";
  if (limited(ip)) { res.status(429).json({ error: "Juda ko'p urinish. Bir soatdan keyin qayta urinib ko'ring" }); return; }

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
  const photo = String(body.photo || "");
  if (!/^data:image\/(jpeg|png|webp);base64,/.test(photo) || photo.length > 4_000_000) {
    res.status(400).json({ error: "Deraza rasmi noto'g'ri yoki juda katta" }); return;
  }

  // mahsulotni bazadan olamiz (mijoz yuborgan matnga ishonmaymiz)
  let product, cat;
  try {
    const r = await fetch(SB_URL + "/rest/v1/fj_site?id=eq.1&select=data", { headers: { apikey: SB_KEY } });
    const data = (await r.json())[0].data;
    product = (data.products || []).find((p) => p.id === body.productId && !p.hidden);
    cat = product && (data.categories || []).find((c) => c.id === product.cat);
  } catch (e) { /* pastda tekshiriladi */ }
  if (!product) { res.status(400).json({ error: "Mahsulot topilmadi" }); return; }

  const host = req.headers["x-forwarded-host"] || req.headers.host;
  const imgs = (Array.isArray(product.imgs) && product.imgs.length ? product.imgs : [product.img]).filter(Boolean);
  const ref = absUrl(imgs[0], host);
  const how = HOW[product.cat] || "the window treatment shown in the reference photo";

  const prompt = [
    "Image 1 is a real photo of a customer's room with a window. Image 2 is a product photo from a window-blinds shop.",
    `Edit image 1: install ${how} on the window(s) in image 1.`,
    "Copy the exact fabric, color, pattern and texture of the product in image 2" + (product.name ? ` (product: ${String(product.name).slice(0, 60)}` + (cat ? `, ${String(cat.name).slice(0, 40)}` : "") + ")" : "") + ".",
    "Fit it precisely to the window size and position, with correct perspective, realistic lighting, folds and shadows.",
    "Keep everything else in image 1 exactly the same (walls, furniture, camera angle, framing). Photorealistic result. No text, no logos, no watermark.",
  ].join(" ");

  try {
    const r = await fetch("https://openrouter.ai/api/v1/images", {
      method: "POST",
      headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MODEL,
        prompt,
        n: 1,
        response_format: "b64_json",
        resolution: "1K",
        aspect_ratio: nearestRatio(body.w, body.h),
        input_references: [
          { type: "image_url", image_url: { url: photo } },
          ...(ref ? [{ type: "image_url", image_url: { url: ref } }] : []),
        ],
      }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) {
      console.error("openrouter", r.status, JSON.stringify(j).slice(0, 500));
      res.status(502).json({ error: "AI javob bermadi (" + r.status + ")" + (j && j.error && j.error.message ? ": " + String(j.error.message).slice(0, 160) : "") });
      return;
    }
    const out = j.data && j.data[0];
    if (!out || !(out.b64_json || out.url)) { res.status(502).json({ error: "AI rasm qaytarmadi, qayta urinib ko'ring" }); return; }
    const image = out.b64_json ? "data:" + (out.media_type || "image/jpeg") + ";base64," + out.b64_json : out.url;
    res.status(200).json({ image });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Server xatosi, qayta urinib ko'ring" });
  }
};

module.exports.config = { maxDuration: 60 };
