/* ==========================================================================
   AnimAI Studio — Free, No-Account AI Image Generation Engines
   1) AI Horde (primary anime engine, anonymous key 0000000000, img2img ready)
   2) Pollinations.ai (fast fallback engine, ~1 image / 45s per network)
   ========================================================================== */

const HORDE_API = "https://aihorde.net/api/v2";
const HORDE_ANON_KEY = "0000000000";
const CLIENT_AGENT = "AnimAI-Studio:1.0:https://github.com/karuyama/Aigener";
const POLLINATIONS_COOLDOWN_MS = 46000;

function getHordeKey() {
  const saved = (window.AnimAIStorage.getPref("hordeKey", "") || "").trim();
  return saved.length >= 6 ? saved : HORDE_ANON_KEY;
}

function isUsingCustomHordeKey() {
  return getHordeKey() !== HORDE_ANON_KEY;
}

function isAnimeModelName(name) {
  const lower = String(name || "").toLowerCase();
  const excluded = window.AnimAIPresets.EXCLUDED_MODEL_KEYWORDS || [];
  if (excluded.some((bad) => lower.includes(bad))) return false;
  const keywords = window.AnimAIPresets.ANIME_MODEL_KEYWORDS || [];
  return keywords.some((kw) => kw !== "hentai" && lower.includes(kw));
}

function isSafeModelName(name) {
  const lower = String(name || "").toLowerCase();
  const excluded = window.AnimAIPresets.EXCLUDED_MODEL_KEYWORDS || [];
  return !excluded.some((bad) => lower.includes(bad));
}

async function fetchHordeModels(signal) {
  const res = await fetch(`${HORDE_API}/status/models?type=image`, {
    method: "GET",
    headers: { "Client-Agent": CLIENT_AGENT },
    signal,
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  if (!Array.isArray(data)) throw new Error("Unexpected models payload");

  const active = data
    .filter((m) => m && m.name && (m.count || 0) > 0 && isSafeModelName(m.name))
    .map((m) => ({
      name: m.name,
      count: Number(m.count) || 0,
      eta: Number(m.eta) || 0,
      queued: Number(m.queued) || 0,
      isAnime: isAnimeModelName(m.name),
    }));

  const animeModels = active
    .filter((m) => m.isAnime)
    .sort((a, b) => {
      // Prefer models with lower ETA and more online workers
      const scoreA = a.count * 10 - Math.min(a.eta, 600) * 0.08;
      const scoreB = b.count * 10 - Math.min(b.eta, 600) * 0.08;
      return scoreB - scoreA;
    });

  const otherModels = active
    .filter((m) => !m.isAnime)
    .sort((a, b) => b.count - a.count)
    .slice(0, 20);

  return {
    animeModels,
    otherModels,
    totalOnline: active.length,
  };
}

async function blobOrUrlToDataUrl(url, signal) {
  try {
    const res = await fetch(url, { signal, mode: "cors" });
    if (!res.ok) return url;
    const blob = await res.blob();
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result || url);
      reader.onerror = () => resolve(url);
      reader.readAsDataURL(blob);
    });
  } catch {
    return url;
  }
}

function sleep(ms, signal) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      if (signal) signal.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    };
    if (signal) {
      if (signal.aborted) return onAbort();
      signal.addEventListener("abort", onAbort, { once: true });
    }
  });
}

async function cancelHordeJob(jobId) {
  if (!jobId) return;
  try {
    await fetch(`${HORDE_API}/generate/status/${jobId}`, {
      method: "DELETE",
      headers: {
        apikey: getHordeKey(),
        "Client-Agent": CLIENT_AGENT,
      },
    });
  } catch {
    // Best-effort cancellation
  }
}

async function generateWithHorde(options, onProgress, signal) {
  const {
    prompt,
    negativePrompt,
    width,
    height,
    count = 1,
    steps = 24,
    cfgScale = 7,
    sampler = "k_euler_a",
    seed = "",
    model = "auto",
    availableAnimeModels = [],
    sourceImageBase64 = null,
    denoisingStrength = 0.55,
  } = options;

  const apikey = getHordeKey();
  const isAnon = apikey === HORDE_ANON_KEY;

  // Enforce AI Horde anonymous 576×576 max cleanly
  const safeWidth = isAnon ? Math.min(width, 576) : Math.min(width, 1024);
  const safeHeight = isAnon ? Math.min(height, 576) : Math.min(height, 1024);
  const roundedW = Math.max(256, Math.round(safeWidth / 64) * 64);
  const roundedH = Math.max(256, Math.round(safeHeight / 64) * 64);

  const combinedPrompt = negativePrompt
    ? `${prompt} ### ${negativePrompt}`
    : prompt;

  const params = {
    sampler_name: sampler,
    cfg_scale: Number(cfgScale),
    steps: Number(steps),
    width: roundedW,
    height: roundedH,
    n: Number(count),
    karras: sampler.startsWith("k_"),
  };

  const trimmedSeed = String(seed || "").trim();
  if (trimmedSeed && /^\d+$/.test(trimmedSeed)) {
    params.seed = trimmedSeed;
  }

  const body = {
    prompt: combinedPrompt,
    params,
    nsfw: false,
    censor_nsfw: true,
    r2: true,
    shared: true,
  };

  if (model && model !== "auto") {
    body.models = [model];
  } else if (availableAnimeModels.length > 0) {
    // Pass top 3 fastest anime models so any available volunteer picks it up fast
    body.models = availableAnimeModels.slice(0, 3).map((m) => m.name);
  }

  if (sourceImageBase64) {
    body.source_image = sourceImageBase64;
    body.source_processing = "img2img";
    body.params.denoising_strength = Number(denoisingStrength);
  }

  onProgress({
    phase: "submitting",
    percent: 8,
    meta: { width: roundedW, height: roundedH },
  });

  const submitRes = await fetch(`${HORDE_API}/generate/async`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey,
      "Client-Agent": CLIENT_AGENT,
    },
    body: JSON.stringify(body),
    signal,
  });

  let submitData = null;
  try {
    submitData = await submitRes.json();
  } catch {
    submitData = null;
  }

  if (!submitRes.ok || !submitData?.id) {
    const detail =
      submitData?.message ||
      `AI Horde HTTP ${submitRes.status}`;
    throw new Error(detail);
  }

  const jobId = submitData.id;
  const maxPollAttempts = 120; // ~10 minutes max

  const onAbort = () => cancelHordeJob(jobId);
  if (signal) signal.addEventListener("abort", onAbort, { once: true });

  try {
    let initialWait = 0;

    for (let attempt = 0; attempt < maxPollAttempts; attempt++) {
      if (signal?.aborted) {
        throw new DOMException("Aborted", "AbortError");
      }

      const checkRes = await fetch(`${HORDE_API}/generate/check/${jobId}`, {
        method: "GET",
        headers: { "Client-Agent": CLIENT_AGENT },
        signal,
      });

      if (!checkRes.ok) {
        await sleep(4500, signal);
        continue;
      }

      const status = await checkRes.json();

      if (status.faulted || status.is_possible === false) {
        throw new Error(
          status.faulted
            ? "The AI Horde worker encountered an error. Try another model or smaller size."
            : "No online AI Horde worker currently matches this model and size."
        );
      }

      if (status.wait_time && initialWait === 0) {
        initialWait = status.wait_time;
      }

      const done = Boolean(status.done);
      const processing = Number(status.processing) || 0;
      const finished = Number(status.finished) || 0;
      const pos = Number(status.queue_position) || 0;
      const waitTime = Number(status.wait_time) || 0;

      let pct = 15;
      if (done) {
        pct = 92;
      } else if (processing > 0 || finished > 0) {
        pct = Math.min(88, 52 + (finished / Math.max(1, count)) * 36);
      } else if (initialWait > 0) {
        pct = Math.min(50, Math.max(16, Math.round((1 - waitTime / initialWait) * 48) + 12));
      }

      onProgress({
        phase: processing > 0 ? "processing" : "queued",
        percent: pct,
        queuePosition: pos,
        waitTime,
        finished,
        total: count,
        jobId,
      });

      if (done) break;
      await sleep(attempt < 5 ? 3500 : 5000, signal);
    }

    onProgress({ phase: "saving", percent: 95 });

    const finalRes = await fetch(`${HORDE_API}/generate/status/${jobId}`, {
      method: "GET",
      headers: { "Client-Agent": CLIENT_AGENT },
      signal,
    });

    if (!finalRes.ok) {
      throw new Error(`Could not retrieve result (HTTP ${finalRes.status})`);
    }

    const finalData = await finalRes.json();
    const rawGens = Array.isArray(finalData.generations) ? finalData.generations : [];
    if (rawGens.length === 0) {
      throw new Error("AI Horde returned no images. Try adjusting your prompt or model.");
    }

    const results = [];
    for (const g of rawGens) {
      if (!g?.img) continue;
      const isHttpUrl = /^https?:\/\//i.test(g.img);
      const src = isHttpUrl
        ? await blobOrUrlToDataUrl(g.img, signal)
        : g.img.startsWith("data:")
        ? g.img
        : `data:image/webp;base64,${g.img}`;
      results.push({
        src,
        seed: g.seed || trimmedSeed || "",
        model: g.model || model || "AI Horde",
        width: roundedW,
        height: roundedH,
        censored: Boolean(g.censored),
        engine: "horde",
      });
    }

    return results;
  } finally {
    if (signal) signal.removeEventListener("abort", onAbort);
  }
}

function getPollinationsCooldownRemaining() {
  const lastAt = Number(window.AnimAIStorage.getPref("pollLastAt", "0")) || 0;
  const remaining = Math.ceil((lastAt + POLLINATIONS_COOLDOWN_MS - Date.now()) / 1000);
  return Math.max(0, remaining);
}

async function generateWithPollinations(options, onProgress, signal) {
  const { prompt, width, height, seed = "" } = options;

  const remaining = getPollinationsCooldownRemaining();
  if (remaining > 0) {
    throw new Error(
      `Pollinations rate limit cooldown: please wait ${remaining} seconds or switch to AI Horde.`
    );
  }

  const finalSeed =
    seed && /^\d+$/.test(String(seed).trim())
      ? Number(seed)
      : Math.floor(Math.random() * 999999999);

  const url =
    `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}` +
    `?width=${width}&height=${height}&seed=${finalSeed}&nologo=true&enhance=false`;

  onProgress({ phase: "pollinations", percent: 35 });

  window.AnimAIStorage.setPref("pollLastAt", Date.now());

  try {
    const res = await fetch(url, { signal });
    if (!res.ok) {
      let msg = `Pollinations HTTP ${res.status}`;
      if (res.status === 402 || res.status === 429) {
        msg = "Pollinations free limit reached (1 image every 45s per network). Please wait or use AI Horde.";
      } else if (res.status === 503) {
        msg = "Pollinations free service is temporarily busy. Please try AI Horde.";
      } else {
        try {
          const text = await res.text();
          if (text && text.length < 180) msg = text;
        } catch {
          // ignore
        }
      }
      throw new Error(msg);
    }

    onProgress({ phase: "saving", percent: 88 });
    const blob = await res.blob();
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.onerror = () => reject(new Error("Failed to read image data"));
      reader.readAsDataURL(blob);
    });

    return [
      {
        src: dataUrl,
        seed: String(finalSeed),
        model: "Pollinations",
        width,
        height,
        censored: false,
        engine: "pollinations",
      },
    ];
  } catch (err) {
    if (err.name === "AbortError") throw err;
    throw err;
  }
}

async function prepareSourceImage(file, targetW, targetH) {
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read image file"));
    reader.readAsDataURL(file);
  });

  const img = await new Promise((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error("Invalid image file"));
    el.src = dataUrl;
  });

  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext("2d");

  // Center-crop cover fit to preserve clean framing
  const scale = Math.max(targetW / img.width, targetH / img.height);
  const drawW = img.width * scale;
  const drawH = img.height * scale;
  const offsetX = (targetW - drawW) / 2;
  const offsetY = (targetH - drawH) / 2;

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, targetW, targetH);
  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);

  const webpDataUrl = canvas.toDataURL("image/webp", 0.86);
  const base64 = webpDataUrl.split(",")[1];
  return {
    previewUrl: webpDataUrl,
    base64,
    width: targetW,
    height: targetH,
    originalSize: `${img.width}×${img.height}`,
  };
}

function downloadImageFile(src, filename = "animai-art.png") {
  const link = document.createElement("a");
  link.href = src;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

window.AnimAIEngines = {
  HORDE_ANON_KEY,
  getHordeKey,
  isUsingCustomHordeKey,
  fetchHordeModels,
  generateWithHorde,
  generateWithPollinations,
  getPollinationsCooldownRemaining,
  prepareSourceImage,
  downloadImageFile,
};
