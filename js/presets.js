/* ==========================================================================
   AnimAI Studio — Bilingual Strings, Anime Styles, Tag Builder & Randomizer
   ========================================================================== */

const DEFAULT_NEGATIVE_PROMPT =
  "lowres, bad anatomy, bad hands, text, error, missing fingers, extra digit, fewer digits, cropped, worst quality, low quality, normal quality, jpeg artifacts, signature, watermark, username, blurry, deformed, ugly, mutated";

const QUALITY_ENHANCE_TAGS =
  "masterpiece, best quality, ultra-detailed, vibrant colors, sharp focus, anime illustration";

const I18N = {
  ar: {
    brandName: "أنيماي",
    brandTag: "مجاني • بدون حساب",
    navGenerate: "توليد أنمي",
    navImg2Img: "صورة → أنمي",
    navGallery: "المعرض",
    heroTitle: "استوديو توليد صور الأنمي بالذكاء الاصطناعي",
    heroSubtitle:
      "اكتب وصفاً أو استخدم الأزرار الجاهزة والوصف العشوائي مثل Perchance — مجاناً بالكامل وبدون تسجيل حساب.",
    sourceImageLabel: "الصورة الأصلية (للتحويل إلى أنمي)",
    clearBtn: "مسح",
    uploadHint: "اسحب صورة هنا أو اضغط للاختيار (أو الصق Ctrl+V)",
    uploadSub: "تتم المعالجة محلياً في متصفحك قبل الإرسال",
    denoiseLabel: "قوة التحويل إلى أنمي",
    denoiseLow: "قريب من الأصل",
    denoiseHigh: "أنمي أقوى",
    promptLabel: "وصف الصورة (Prompt)",
    randomBtn: "عشوائي",
    randomShort: "عشوائي",
    arabicHint:
      "نماذج الأنمي تعطي نتائج أدق بالوصف الإنجليزي — يمكنك الضغط على الوسوم الجاهزة بالأسفل أو زر «عشوائي».",
    enhanceLabel: "تحسين الجودة تلقائياً",
    negativeLabel: "ما تريد تجنبه (Negative Prompt)",
    resetNegativeBtn: "استعادة الافتراضي",
    styleLabel: "أسلوب الأنمي",
    tagsLabel: "منشئ الوسوم السريع",
    tagsSub: "اضغط للإضافة أو الإزالة",
    engineLabel: "محرك التوليد المجاني",
    engineHordeSub: "أفضل للأنمي • نماذج متعددة",
    enginePollSub: "سريع • صورة / 45 ث",
    modelLabel: "نموذج الأنمي (مباشر)",
    refreshBtn: "تحديث",
    aspectLabel: "المقاس والنسبة",
    countLabel: "عدد الصور",
    advancedLabel: "إعدادات متقدمة (Seed, Steps, CFG)",
    seedLabel: "البذرة (Seed)",
    stepsLabel: "الخطوات (Steps)",
    cfgLabel: "الدقة (CFG Scale)",
    samplerLabel: "Sampler",
    generateBtn: "توليد الصور",
    cancelBtn: "إلغاء",
    privacyNote: "يعمل بدون حساب • الصور تُحفظ محلياً في متصفحك فقط.",
    statusPreparing: "جاري إرسال الطلب...",
    errorTitle: "تعذّر إكمال التوليد",
    switchEngineBtn: "جرّب المحرك الآخر",
    dismissBtn: "إغلاق",
    resultsHeading: "النتائج المولّدة",
    viewAllGalleryBtn: "عرض المعرض الكامل",
    emptyTitle: "لوحتك جاهزة للإبداع",
    emptyBody:
      "اكتب وصفاً أو اختر مثالاً من الأسفل لتعبئة الوصف والأسلوب مباشرة، ثم اضغط «توليد الصور».",
    examplesHeading: "أمثلة ملهمة — اضغط لتجربة الوصف",
    galleryTitle: "المعرض المحلي",
    gallerySubtitle:
      "كل الصور التي تولّدها تُحفظ في متصفحك على هذا الجهاز فقط (بدون حساب ولا خادم).",
    clearGalleryBtn: "حذف الكل",
    galleryEmptyText:
      "المعرض فارغ حالياً. ولّد أول صورة أنمي لك وستظهر هنا تلقائياً!",
    goGenerateBtn: "ابدأ التوليد",
    footerNote:
      "يعمل مجاناً عبر AI Horde (شبكة مجتمعية مفتوحة المصدر) و Pollinations. لا يتطلب أي حساب أو اشتراك.",
    footerKeyLink: "إضافة مفتاح AI Horde اختياري لسرعة أعلى",
    downloadBtn: "تحميل الصورة",
    reuseBtn: "إعادة استخدام الإعدادات",
    copyPromptBtn: "نسخ الوصف",
    deleteBtn: "حذف",
    settingsTitle: "إعدادات اختيارية",
    settingsDesc:
      "الموقع يعمل مجاناً وبدون أي مفتاح عبر المفتاح المجهول. إذا كنت تريد أولوية أسرع ودقة أعلى من 576×576 في AI Horde، يمكنك وضع مفتاحك المجاني هنا (يُحفظ في متصفحك فقط).",
    hordeKeyLabel: "مفتاح AI Horde API (اختياري)",
    saveBtn: "حفظ",
    resetAnonBtn: "العودة للوضع المجهول",
    hordeLimitsInfo:
      "الوضع المجهول في AI Horde يدعم دقة حتى 576×576، وتختلف مدة الانتظار حسب عدد المتطوعين المتاحين حالياً.",
    confirmBtn: "تأكيد",
    searchPlaceholder: "ابحث في الوصف أو النموذج...",
    tryPromptBadge: "اضغط لتجربة الوصف",
    sizeNoteAnon: "الوضع المجاني بدون مفتاح في AI Horde يقبل حتى 576×576.",
    sizeNoteKey: "تم تفعيل مفتاحك — يمكنك التوليد بدقة أعلى.",
    sizeNotePoll: "Pollinations يدعم دقة عالية مجاناً (صورة كل 45 ثانية للشبكة).",
    pollReady: "جاهز للتوليد الفوري عبر Pollinations.",
    pollCooldown: (sec) =>
      `انتظر ${sec} ثانية قبل الطلب التالي في Pollinations لتجنب حد السرعة.`,
    img2imgPollWarn:
      "تحويل الصورة إلى أنمي (img2img) يعمل عبر AI Horde فقط — تم التبديل تلقائياً.",
    toastCopied: "تم نسخ الوصف",
    toastRandom: "تم توليد وصف أنمي عشوائي",
    toastExampleLoaded: "تم تحميل الوصف والأسلوب — اضغط توليد",
    toastSettingsSaved: "تم حفظ الإعدادات",
    toastAnonRestored: "تم الرجوع للوضع المجهول",
    toastSavedGallery: "تم حفظ الصورة في المعرض المحلي",
    toastNeedPrompt: "اكتب وصفاً أو اضغط زر «عشوائي» أولاً",
    toastNeedSource: "ارفع صورة أولاً لتحويلها إلى أنمي",
    toastReused: "تمت إعادة تعبئة الإعدادات في الاستوديو",
    toastCanceled: "تم إلغاء الطلب",
    confirmClearGalleryTitle: "حذف كل صور المعرض؟",
    confirmClearGalleryMsg:
      "سيتم حذف جميع الصور المحفوظة محلياً في هذا المتصفح نهائياً.",
    confirmDeleteOneTitle: "حذف الصورة؟",
    confirmDeleteOneMsg: "سيتم حذف هذه الصورة من معرضك المحلي.",
    modelsLoaded: (animeCount, totalCount) =>
      `${animeCount} نموذج أنمي متاح الآن (من أصل ${totalCount} نموذج متصل).`,
    modelsFallback: "تم تحميل قائمة النماذج الافتراضية (تعذّر جلب القائمة الحية).",
    statusQueued: (pos, eta) =>
      `في الطابور — الترتيب: ${pos} • الانتظار المتوقع: ~${eta}ث`,
    statusProcessing: "المتطوعون يرسمون صورتك الآن...",
    statusPollinations: "جاري التوليد السريع عبر Pollinations...",
    statusSaving: "تم التوليد! جاري حفظ الصورة محلياً...",
    statusDone: "اكتمل التوليد بنجاح!",
  },
  en: {
    brandName: "AnimAI",
    brandTag: "Free • No Account",
    navGenerate: "Generate",
    navImg2Img: "Photo → Anime",
    navGallery: "Gallery",
    heroTitle: "AI Anime Image Generator Studio",
    heroSubtitle:
      "Write a prompt or use one-click style chips and randomizer like Perchance — completely free with no account required.",
    sourceImageLabel: "Source photo (transform into anime)",
    clearBtn: "Clear",
    uploadHint: "Drop an image here, click to browse, or paste (Ctrl+V)",
    uploadSub: "Processed locally in your browser before sending",
    denoiseLabel: "Anime transformation strength",
    denoiseLow: "Closer to photo",
    denoiseHigh: "Stronger anime",
    promptLabel: "Prompt",
    randomBtn: "Random",
    randomShort: "Random",
    arabicHint:
      "Anime models work best with English tags — tap quick tags below or press Random.",
    enhanceLabel: "Auto quality boost",
    negativeLabel: "Negative Prompt",
    resetNegativeBtn: "Reset default",
    styleLabel: "Anime Style",
    tagsLabel: "Quick Tag Builder",
    tagsSub: "Click to add or remove",
    engineLabel: "Free Generation Engine",
    engineHordeSub: "Best for anime • Multi-model",
    enginePollSub: "Fast • 1 image / 45s",
    modelLabel: "Anime Model (live)",
    refreshBtn: "Refresh",
    aspectLabel: "Size & Ratio",
    countLabel: "Images",
    advancedLabel: "Advanced Settings (Seed, Steps, CFG)",
    seedLabel: "Seed",
    stepsLabel: "Steps",
    cfgLabel: "CFG Scale",
    samplerLabel: "Sampler",
    generateBtn: "Generate Images",
    cancelBtn: "Cancel",
    privacyNote: "No account needed • Images are stored locally in your browser.",
    statusPreparing: "Submitting request...",
    errorTitle: "Generation failed",
    switchEngineBtn: "Try other engine",
    dismissBtn: "Dismiss",
    resultsHeading: "Generated Results",
    viewAllGalleryBtn: "Open full gallery",
    emptyTitle: "Your canvas is ready",
    emptyBody:
      "Type a prompt or click an inspiration example below to load it straight into the studio.",
    examplesHeading: "Inspiration examples — click to try prompt",
    galleryTitle: "Local Gallery",
    gallerySubtitle:
      "Every generated image stays in your browser on this device (no account, no server).",
    clearGalleryBtn: "Clear all",
    galleryEmptyText:
      "Your gallery is empty. Generate your first anime image and it will appear here!",
    goGenerateBtn: "Start generating",
    footerNote:
      "Powered free by AI Horde (community volunteer network) and Pollinations. No sign-up required.",
    footerKeyLink: "Optional AI Horde key for faster priority",
    downloadBtn: "Download",
    reuseBtn: "Reuse settings",
    copyPromptBtn: "Copy prompt",
    deleteBtn: "Delete",
    settingsTitle: "Optional Settings",
    settingsDesc:
      "AnimAI works free with no key using anonymous mode. Add a free AI Horde key if you want faster queue priority and sizes above 576×576 (stored locally in your browser only).",
    hordeKeyLabel: "AI Horde API Key (optional)",
    saveBtn: "Save",
    resetAnonBtn: "Use anonymous mode",
    hordeLimitsInfo:
      "Anonymous AI Horde mode allows up to 576×576; queue time depends on online volunteers.",
    confirmBtn: "Confirm",
    searchPlaceholder: "Search prompt or model...",
    tryPromptBadge: "Click to use prompt",
    sizeNoteAnon: "Anonymous AI Horde mode accepts up to 576×576.",
    sizeNoteKey: "Custom key active — larger sizes unlocked.",
    sizeNotePoll: "Pollinations supports HD sizes free (1 image / 45s per network).",
    pollReady: "Ready for instant Pollinations generation.",
    pollCooldown: (sec) =>
      `Wait ${sec}s before next Pollinations request to avoid rate limit.`,
    img2imgPollWarn:
      "Photo-to-Anime (img2img) requires AI Horde — switched automatically.",
    toastCopied: "Prompt copied",
    toastRandom: "Random anime prompt generated",
    toastExampleLoaded: "Example loaded — press Generate",
    toastSettingsSaved: "Settings saved",
    toastAnonRestored: "Switched back to anonymous mode",
    toastSavedGallery: "Saved to local gallery",
    toastNeedPrompt: "Enter a prompt or tap Random first",
    toastNeedSource: "Upload a source photo first",
    toastReused: "Settings loaded into the studio",
    toastCanceled: "Request canceled",
    confirmClearGalleryTitle: "Delete all gallery images?",
    confirmClearGalleryMsg:
      "This permanently removes all locally saved images from this browser.",
    confirmDeleteOneTitle: "Delete image?",
    confirmDeleteOneMsg: "Remove this image from your local gallery?",
    modelsLoaded: (animeCount, totalCount) =>
      `${animeCount} anime models online (${totalCount} total connected).`,
    modelsFallback: "Using default model list (live fetch unavailable).",
    statusQueued: (pos, eta) =>
      `Queued — position: ${pos} • est. wait: ~${eta}s`,
    statusProcessing: "Volunteer GPU is painting your image...",
    statusPollinations: "Generating quickly via Pollinations...",
    statusSaving: "Done! Saving image locally...",
    statusDone: "Generation complete!",
  },
};

const ANIME_STYLES = [
  {
    id: "shinkai",
    ar: "شينكاي سينمائي",
    en: "Makoto Shinkai",
    swatch: "#e57f4b",
    prompt:
      "anime movie still, makoto shinkai style, dramatic glowing clouds, atmospheric perspective, golden hour lens flare, crisp cel shading",
    negative: "3d render, photorealistic, flat shading",
  },
  {
    id: "modern",
    ar: "أنمي رقمي حديث",
    en: "Modern Anime",
    swatch: "#cc3346",
    prompt:
      "high budget modern anime illustration, clean crisp lineart, vibrant cel shading, detailed eyes, polished digital painting",
    negative: "sketch, rough lines, 3d render",
  },
  {
    id: "ghibli",
    ar: "جيبلي مائي",
    en: "Studio Ghibli",
    swatch: "#4f8d5b",
    prompt:
      "studio ghibli style anime illustration, hand painted watercolor background, soft natural daylight, lush scenery, nostalgic gouache texture",
    negative: "neon, harsh digital gloss, 3d render",
  },
  {
    id: "cyberpunk",
    ar: "سايبربانك نيون",
    en: "Cyberpunk Anime",
    swatch: "#1d6f7a",
    prompt:
      "cyberpunk anime art, futuristic neon city night, rain reflections, sharp ink linework, dramatic rim lighting, teal and crimson palette",
    negative: "pastel, bright sunny meadow, vintage sepia",
  },
  {
    id: "retro90s",
    ar: "أنمي 90s كلاسيك",
    en: "90s Retro Anime",
    swatch: "#b5693d",
    prompt:
      "1990s retro anime screencap, classic cel animation, subtle film grain, hand drawn aesthetic, soft bloom, vintage color palette",
    negative: "modern 3d, glossy CGI, over-saturated",
  },
  {
    id: "manga",
    ar: "مانغا أبيض وأسود",
    en: "B&W Manga",
    swatch: "#2e2d33",
    prompt:
      "black and white japanese manga panel, crisp ink lineart, screentone shading, expressive hatching, dramatic contrast",
    negative: "color, rainbow, painting, watercolor, 3d",
  },
  {
    id: "darkfantasy",
    ar: "خيال مظلم",
    en: "Dark Fantasy",
    swatch: "#59483b",
    prompt:
      "dark fantasy anime illustration, moody atmospheric lighting, ornate medieval armor and cloak, dramatic shadows, painterly detail",
    negative: "chibi, bright pastel, cartoon",
  },
  {
    id: "manhwa",
    ar: "مانهوا كورية",
    en: "Korean Manhwa",
    swatch: "#8a566b",
    prompt:
      "korean webtoon manhwa art style, sharp sleek character design, luminous lighting, soft gradient shading, elegant fashion details",
    negative: "chibi, thick rough ink, monochrome",
  },
  {
    id: "chibi",
    ar: "تشيبي لطيف",
    en: "Cute Chibi",
    swatch: "#df6e83",
    prompt:
      "adorable chibi anime character, oversized expressive eyes, playful proportions, clean pastel illustration, soft warm highlights",
    negative: "realistic, horror, dark gritty",
  },
  {
    id: "pastel",
    ar: "باستيل ناعم",
    en: "Soft Pastel",
    swatch: "#91a6c2",
    prompt:
      "dreamy soft pastel anime illustration, delicate airy brushstrokes, gentle diffused sunlight, calm ethereal mood, refined linework",
    negative: "harsh black shadows, neon, gritty",
  },
];

const TAG_CATEGORIES = [
  {
    id: "subject",
    ar: "الشخصية",
    en: "Subject",
    tags: [
      { ar: "فتاة أنمي", en: "1girl, anime girl" },
      { ar: "فتى أنمي", en: "1boy, anime boy" },
      { ar: "ساموراي", en: "wandering samurai, katana" },
      { ar: "ساحرة", en: "fantasy mage, glowing staff" },
      { ar: "فارس مدرع", en: "silver knight, ornate armor" },
      { ar: "نينجا", en: "masked ninja, dynamic pose" },
      { ar: "قطة أنمي لطيفة", en: "cute cat companion" },
      { ar: "منظر بدون شخصيات", en: "scenery, no humans" },
    ],
  },
  {
    id: "appearance",
    ar: "الشعر والعيون",
    en: "Hair & Eyes",
    tags: [
      { ar: "شعر فضي", en: "silver hair" },
      { ar: "شعر أسود طويل", en: "long flowing black hair" },
      { ar: "شعر أحمر", en: "crimson hair" },
      { ar: "شعر كستنائي", en: "chestnut brown hair" },
      { ar: "عيون ذهبية", en: "golden amber eyes" },
      { ar: "عيون زرقاء", en: "sapphire blue eyes" },
      { ar: "عيون زمردية", en: "emerald green eyes" },
      { ar: "نظارات", en: "stylish glasses" },
    ],
  },
  {
    id: "outfit",
    ar: "الملابس",
    en: "Outfit",
    tags: [
      { ar: "زي مدرسي ياباني", en: "japanese school uniform" },
      { ar: "كيمونو تقليدي", en: "detailed traditional kimono" },
      { ar: "عباءة خيالية", en: "ornate fantasy cloak" },
      { ar: "سترة سايبربانك", en: "sleek futuristic techwear jacket" },
      { ar: "هودي عصري", en: "oversized casual hoodie" },
      { ar: "معطف طويل", en: "flowing dark trench coat" },
    ],
  },
  {
    id: "setting",
    ar: "المكان",
    en: "Setting",
    tags: [
      { ar: "أشجار الساكورا", en: "cherry blossom trees, falling petals" },
      { ar: "سطح مدرسة بطوكيو", en: "tokyo school rooftop overlooking city" },
      { ar: "مكتبة سحرية قديمة", en: "ancient sunlit library tower" },
      { ar: "زقاق ممطر ليلاً", en: "rain-soaked neon alleyway at night" },
      { ar: "غابة مسحورة", en: "sunlit enchanted forest" },
      { ar: "شاطئ هادئ", en: "calm ocean shore, horizon" },
      { ar: "محطة قطار ريفية", en: "rural japanese train station" },
      { ar: "مقهى دافئ", en: "cozy sunlit cafe window" },
    ],
  },
  {
    id: "lighting",
    ar: "الإضاءة والجو",
    en: "Lighting",
    tags: [
      { ar: "وقت الغروب", en: "golden hour sunset lighting" },
      { ar: "إضاءة سينمائية", en: "cinematic volumetric lighting" },
      { ar: "سماء مرصعة بالنجوم", en: "starry night sky, milky way" },
      { ar: "ضباب جوي", en: "soft atmospheric mist" },
      { ar: "شرارات ضوئية", en: "floating light particles" },
      { ar: "مطر وانعكاسات", en: "gentle rain, wet reflections" },
    ],
  },
  {
    id: "framing",
    ar: "الكاميرا",
    en: "Framing",
    tags: [
      { ar: "بورتريه مقرب", en: "close-up portrait" },
      { ar: "نصف جسم", en: "upper body shot" },
      { ar: "لقطة كاملة", en: "full body shot" },
      { ar: "زاوية واسعة", en: "wide angle scenic shot" },
      { ar: "عمق ميدان", en: "shallow depth of field, soft bokeh" },
      { ar: "زاوية ديناميكية", en: "dynamic camera angle" },
    ],
  },
];

const RANDOM_PARTS = {
  subject: [
    "1girl, young anime traveler",
    "1boy, calm wandering samurai",
    "1girl, fantasy scholar mage",
    "1girl, rooftop violinist",
    "1boy, futuristic courier",
    "1girl, shrine maiden",
    "1boy, dragon tamer adventurer",
    "1girl, cozy bakery apprentice",
    "1boy, midnight detective",
    "scenic landscape, tiny hillside cottage",
  ],
  hairEyes: [
    "long silver hair, amber eyes",
    "windswept dark navy hair, warm brown eyes",
    "braided chestnut hair, emerald eyes",
    "short ivory hair, sapphire eyes",
    "wavy auburn hair, golden eyes",
    "flowing black hair, soft hazel eyes",
  ],
  outfit: [
    "wearing a detailed dark teal cloak with brass clasps",
    "wearing a crisp Japanese school uniform with scarf",
    "wearing a sleek rain-speckled trench coat",
    "wearing an embroidered crimson kimono",
    "wearing modern Tokyo streetwear hoodie and headphones",
    "wearing ornate ivory and gold traveler armor",
  ],
  action: [
    "holding a glowing paper lantern",
    "gazing out over the horizon with a gentle smile",
    "standing beside a vintage bicycle",
    "casting subtle floating golden runes",
    "looking back through drifting cherry blossom petals",
    "holding an open leather sketchbook",
  ],
  setting: [
    "on a Tokyo school rooftop at sunset",
    "in a rain-soaked neon alleyway with wet reflections",
    "inside an ancient sunlit library tower with stained glass",
    "along a quiet rural train crossing beside summer clouds",
    "on a misty stone bridge overlooking a tranquil river",
    "in a wildflower meadow overlooking the blue sea",
  ],
  lighting: [
    "golden hour volumetric rays, dramatic clouds",
    "soft lantern glow, deep teal night shadows",
    "warm morning sunlight streaming through foliage",
    "crisp twilight blue hour, glowing city bokeh",
    "cinematic rim lighting, floating light motes",
  ],
};

const INSPIRATION_EXAMPLES = [
  {
    id: "ex-shinkai",
    image: "assets/sample-shinkai.jpg",
    titleAr: "غروب على سطح المدرسة",
    titleEn: "Rooftop Golden Hour",
    styleId: "shinkai",
    prompt:
      "1girl, young woman with long flowing dark hair wearing Japanese school uniform, standing on a Tokyo school rooftop at golden hour sunset, dramatic glowing cumulus clouds, city skyline in warm haze, lens flare, floating light motes",
  },
  {
    id: "ex-cyberpunk",
    image: "assets/sample-cyberpunk.jpg",
    titleAr: "ساموراي السايبربانك",
    titleEn: "Cyberpunk Samurai",
    styleId: "cyberpunk",
    prompt:
      "1boy, futuristic wandering samurai wearing traditional woven hat and dark armored coat, holding a glowing vermilion katana, standing in a rain-soaked neon Tokyo alleyway at night, reflections on wet puddles, teal and crimson lighting",
  },
  {
    id: "ex-ghibli",
    image: "assets/sample-ghibli.jpg",
    titleAr: "كوخ الريف الساحلي",
    titleEn: "Coastal Cottage",
    styleId: "ghibli",
    prompt:
      "scenery, cozy hillside cottage with terracotta roof surrounded by wildflowers and cherry blossom trees, drifting pink petals, sunlit green valley overlooking a calm blue sea, fluffy white summer clouds, warm nostalgic atmosphere",
  },
  {
    id: "ex-fantasy",
    image: "assets/sample-fantasy.jpg",
    titleAr: "ساحر المكتبة القديمة",
    titleEn: "Library Scholar Mage",
    styleId: "modern",
    prompt:
      "1boy, young fantasy scholar mage with silver braided hair and warm amber eyes, intricate dark teal and cream cloak, holding a floating brass astrolabe with golden runic sparks, inside an ancient sunlit library tower, arched stained glass windows",
  },
];

// Curated keywords used to rank real anime models first on AI Horde
const ANIME_MODEL_KEYWORDS = [
  "wai",
  "anima",
  "animagine",
  "meina",
  "anything",
  "counterfeit",
  "hassaku",
  "illustrious",
  "pony",
  "abyssorange",
  "aom",
  "ghostmix",
  "nova anime",
  "cetus",
  "flat-2d",
  "flat 2d",
  "anime",
  "manga",
  "toon",
  "pastel",
  "dreamshaper",
  "rev animated",
  "mistoon",
  "kawaii",
  "hentai", // excluded below explicitly
];

const EXCLUDED_MODEL_KEYWORDS = ["hentai", "nsfw", "yiff", "porn", "nud"];

const FALLBACK_HORDE_MODELS = [
  { name: "Counterfeit-V3.0", count: 0, eta: 0 },
  { name: "MeinaMix", count: 0, eta: 0 },
  { name: "Anything Diffusion", count: 0, eta: 0 },
  { name: "Animagine XL", count: 0, eta: 0 },
  { name: "GhostMix", count: 0, eta: 0 },
  { name: "Hassaku", count: 0, eta: 0 },
  { name: "Dreamshaper", count: 0, eta: 0 },
];

const RATIO_PRESETS = {
  hordeAnon: [
    { id: "1:1", label: "1:1", w: 512, h: 512 },
    { id: "portrait", label: "3:4", w: 512, h: 576 },
    { id: "landscape", label: "4:3", w: 576, h: 512 },
    { id: "hd-sq", label: "576²", w: 576, h: 576 },
  ],
  hordeKey: [
    { id: "1:1", label: "1:1", w: 768, h: 768 },
    { id: "portrait", label: "3:4", w: 640, h: 832 },
    { id: "landscape", label: "4:3", w: 832, h: 640 },
    { id: "tall", label: "9:16", w: 576, h: 1024 },
  ],
  pollinations: [
    { id: "1:1", label: "1:1", w: 768, h: 768 },
    { id: "portrait", label: "3:4", w: 768, h: 1024 },
    { id: "landscape", label: "4:3", w: 1024, h: 768 },
    { id: "wide", label: "16:9", w: 1024, h: 576 },
  ],
};

function generateRandomAnimePrompt() {
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const subject = pick(RANDOM_PARTS.subject);
  const isSceneOnly = subject.startsWith("scenic");
  const pieces = isSceneOnly
    ? [subject, pick(RANDOM_PARTS.setting), pick(RANDOM_PARTS.lighting)]
    : [
        subject,
        pick(RANDOM_PARTS.hairEyes),
        pick(RANDOM_PARTS.outfit),
        pick(RANDOM_PARTS.action),
        pick(RANDOM_PARTS.setting),
        pick(RANDOM_PARTS.lighting),
      ];
  return pieces.join(", ");
}

window.AnimAIPresets = {
  DEFAULT_NEGATIVE_PROMPT,
  QUALITY_ENHANCE_TAGS,
  I18N,
  ANIME_STYLES,
  TAG_CATEGORIES,
  INSPIRATION_EXAMPLES,
  ANIME_MODEL_KEYWORDS,
  EXCLUDED_MODEL_KEYWORDS,
  FALLBACK_HORDE_MODELS,
  RATIO_PRESETS,
  generateRandomAnimePrompt,
};
