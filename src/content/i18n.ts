export type Language = "fa" | "ps" | "en";

export interface Texts {
  brand: string;
  brandLatin: string;
  slogan: string;
  tagline: string;
  nav: { collections: string; heritage: string; contact: string };
  heroCta1: string;
  heroCta2: string;
  scroll: string;
  collectionsTitle: string;
  collectionsSub: string;
  explore: string;
  categories: { women: [string, string]; men: [string, string]; kids: [string, string]; crafts: [string, string] };
  heritageEyebrow: string;
  heritageTitle: string;
  heritageBody: string;
  heritagePoints: [string, string, string];
  contactTitle: string;
  contactBody: string;
  demoNote: string;
  builtBy: string;
  rights: string;
  light: string;
  night: string;
  menu: string;
  shop: ShopTexts;
  room: RoomTexts;
  models: ModelsTexts;
  chat: ChatTexts;
  cart: CartTexts;
  story: StoryTexts;
  perf: { lite: string; full: string; hint: string };
}

export interface StoryTexts {
  eyebrow: string;
  title: string;
  chapters: { t: string; b: string }[];
}

export interface CartTexts {
  title: string;
  empty: string;
  emptyCta: string;
  added: string;
  remove: string;
  qty: string;
  subtotal: string;
  shipping: string;
  shippingFree: string;
  total: string;
  checkout: string;
  continue: string;
  open: string;
  close: string;
  checkoutTitle: string;
  summary: string;
  name: string;
  phone: string;
  city: string;
  address: string;
  note: string;
  optional: string;
  payment: string;
  cod: string;
  place: string;
  placing: string;
  demoNote: string;
  errName: string;
  errPhone: string;
  errCity: string;
  errAddress: string;
  errServer: string;
  successTitle: string;
  successBody: string;
  codeLabel: string;
  successDemo: string;
  notSaved: string;
  items: string;
  back: string;
  noOrder: string;
  soldOut: string;
}

export interface ChatTexts {
  open: string;
  close: string;
  title: string;
  subtitle: string;
  hello: string;
  placeholder: string;
  send: string;
  sources: string;
  helpful: string;
  notHelpful: string;
  thanks: string;
  clear: string;
  retry: string;
  stop: string;
  suggestions: string[];
  demoNote: string;
}

export interface ModelsTexts {
  nav: string;
  title: string;
  sub: string;
  onModel: string;
  angle: string;
  viewProduct: string;
  addNow: string;
  close: string;
  prev: string;
  next: string;
  look: string; // "{n}/{m}"
  zoom: string;
  wornBy: string;
}

export interface RoomTexts {
  nav: string;
  title: string;
  sub: string;
  hintMove: string;
  hintTurn: string;
  close: string;
  details: string;
  prev: string;
  next: string;
  liteNote: string;
  enable3d: string;
  disable3d: string;
  loading: string;
  teaserTitle: string;
  teaserBody: string;
  teaserCta: string;
}

export interface ShopTexts {
  nav: string;
  title: string;
  sub: string;
  all: string;
  search: string;
  sortLabel: string;
  sortFeatured: string;
  sortLow: string;
  sortHigh: string;
  count: string; // "{n}"
  none: string;
  back: string;
  currency: string;
  color: string;
  size: string;
  add: string;
  soonNote: string;
  sample: string;
  related: string;
  featuredTitle: string;
  viewAll: string;
}

export const languages: { code: Language; label: string }[] = [
  { code: "fa", label: "دری" },
  { code: "ps", label: "پښتو" },
  { code: "en", label: "EN" },
];

export const texts: Record<Language, Texts> = {
  fa: {
    brand: "زیب هزارگی",
    brandLatin: "ZEB HAZARAGI",
    slogan: "زیبایی برخاسته از اصالت",
    tagline: "HAZARA CULTURE • FASHION • CRAFTS",
    nav: { collections: "مجموعه‌ها", heritage: "میراث", contact: "تماس" },
    heroCta1: "مشاهدهٔ مجموعه‌ها",
    heroCta2: "داستان میراث",
    scroll: "پایین بروید",
    collectionsTitle: "مجموعه‌های ما",
    collectionsSub: "لباس‌های فرهنگی و سنتی هزارگی و صنایع دستی، برای هر عضو خانواده.",
    explore: "به‌زودی",
    categories: {
      women: ["زنانه", "پیراهن، چادر و دستمال با گلدوزی سنتی"],
      men: ["مردانه", "پیراهن‌تنبان، واسکت و کلاه هزارگی"],
      kids: ["طفلانه", "لباس‌های رنگین و نرم برای خردسالان"],
      crafts: ["صنایع دستی", "گلدوزی، قالینچه و زیورآلات دست‌ساز"],
    },
    heritageEyebrow: "میراث هزاره",
    heritageTitle: "هر نقش، یک روایت",
    heritageBody:
      "گلدوزی و رنگ‌های لباس هزارگی از نسلی به نسل دیگر رسیده است. زیب هزارگی می‌خواهد این زیبایی را به خانهٔ شما بیاورد.",
    heritagePoints: ["نقش‌های اصیل", "رنگ‌های میراث", "کار دست"],
    contactTitle: "با ما در تماس باشید",
    contactBody: "دربارهٔ لباس، سفارش یا همکاری بپرسید. به‌زودی راه‌های تماس در همین‌جا قرار می‌گیرد.",
    demoNote: "این فروشگاه نمونه است. محصولات و قیمت‌ها نمایشی‌اند و پرداخت واقعی انجام نمی‌شود.",
    builtBy: "طراحی و ساخت: RASA Software & AI Solutions",
    rights: "زیب هزارگی",
    light: "حالت روز",
    night: "حالت شب",
    menu: "فهرست",
    shop: {
      nav: "فروشگاه",
      title: "فروشگاه",
      sub: "لباس و صنایع دستی هزارگی. همهٔ محصولات نمونه‌اند.",
      all: "همه",
      search: "جستجو در محصولات",
      sortLabel: "مرتب‌سازی",
      sortFeatured: "پیشنهادی",
      sortLow: "ارزان‌ترین",
      sortHigh: "گران‌ترین",
      count: "{n} محصول",
      none: "محصولی پیدا نشد.",
      back: "بازگشت به فروشگاه",
      currency: "افغانی",
      color: "رنگ",
      size: "اندازه",
      add: "افزودن به سبد",
      soonNote: "سبد خرید و ثبت سفارش در مرحلهٔ بعد فعال می‌شود.",
      sample: "محصول نمونه",
      related: "محصولات مشابه",
      featuredTitle: "پیشنهاد ما",
      viewAll: "دیدن همهٔ محصولات",
    },
    chat: {
      open: "گفتگو با دستیار",
      close: "بستن",
      title: "دستیار زیب هزارگی",
      subtitle: "پاسخ از روی اسناد فروشگاه",
      hello: "سلام! دربارهٔ محصولات، سایز، نگهداری لباس، سفارش و ارسال بپرسید.",
      placeholder: "پرسش خود را بنویسید…",
      send: "ارسال",
      sources: "منابع",
      helpful: "مفید بود",
      notHelpful: "مفید نبود",
      thanks: "سپاس از بازخورد شما",
      clear: "گفتگوی تازه",
      retry: "تلاش دوباره",
      stop: "توقف",
      suggestions: ["لباس گلدوزی‌شده را چطور بشویم؟", "سایز مناسب را چطور انتخاب کنم؟", "هزینهٔ ارسال چقدر است؟", "اگر سایز نبود می‌توانم برگردانم؟"],
      demoNote: "دستیار نمونه است و فقط از اسناد نمونهٔ فروشگاه پاسخ می‌دهد.",
    },
    models: {
      nav: "مدل‌ها",
      title: "گالری مدل‌ها",
      sub: "لباس‌ها را روی مدل ببینید و از همین‌جا محصول را انتخاب کنید.",
      onModel: "روی مدل",
      angle: "زاویه",
      viewProduct: "دیدن محصول",
      addNow: "افزودن به سبد",
      close: "بستن",
      prev: "قبلی",
      next: "بعدی",
      look: "طرح",
      zoom: "بزرگ‌نمایی",
      wornBy: "پوشیده‌شده روی مدل",
    },
    room: {
      nav: "نمایشگاه",
      title: "نمایشگاه سه‌بعدی",
      sub: "لباس‌ها روی رگال آویزان‌اند. رگال را بکشید و روی هر لباس کلیک کنید.",
      hintMove: "برای حرکت رگال بکشید · برای نزدیک‌شدن کلیک کنید",
      hintTurn: "برای چرخاندن لباس بکشید",
      close: "بستن",
      details: "جزئیات و خرید",
      prev: "قبلی",
      next: "بعدی",
      liteNote: "برای سبک ماندن، نمایش ساده فعال است.",
      enable3d: "فعال‌سازی سه‌بعدی",
      disable3d: "نمایش ساده",
      loading: "در حال آماده‌سازی نمایشگاه…",
      teaserTitle: "نمایشگاه سه‌بعدی",
      teaserBody: "لباس‌ها را روی رگال ببینید، بکشید، بچرخانید و از نزدیک تماشا کنید.",
      teaserCta: "ورود به نمایشگاه",
    },
    perf: { lite: "حالت سبک", full: "حالت کامل", hint: "برای گوشی‌های ضعیف: جلوه‌ها کم می‌شود" },
    story: {
      eyebrow: "روایت یک پیراهن",
      title: "از نخ تا میراث",
      chapters: [
        { t: "نخ", b: "همه‌چیز از پشم و ابریشم آغاز می‌شود؛ نخی که با دست رشته و رنگ می‌شود." },
        { t: "نقش", b: "هر لوزی و ستاره در گلدوزی نشانه‌ای دارد؛ نقش‌هایی که مادران به دخترانشان می‌آموزند." },
        { t: "رنگ", b: "لاجورد آسمان، سرخ انار و زرِ آفتاب؛ رنگ‌هایی که جشن‌ها را می‌سازند." },
        { t: "دست", b: "هفته‌ها کار دست، تا پیراهنی آماده شود که قصه‌ای از اصالت دارد." },
      ],
    },
    cart: {
      title: "سبد خرید",
      empty: "سبد خرید شما خالی است.",
      emptyCta: "رفتن به فروشگاه",
      added: "به سبد اضافه شد",
      remove: "حذف",
      qty: "تعداد",
      subtotal: "جمع محصولات",
      shipping: "ارسال",
      shippingFree: "رایگان (نمونه)",
      total: "جمع کل",
      checkout: "ثبت سفارش",
      continue: "ادامهٔ خرید",
      open: "سبد خرید",
      close: "بستن",
      checkoutTitle: "ثبت سفارش",
      summary: "خلاصهٔ سفارش",
      name: "نام و نام خانوادگی",
      phone: "شمارهٔ تماس",
      city: "شهر",
      address: "نشانی",
      note: "توضیحات",
      optional: "اختیاری",
      payment: "روش پرداخت",
      cod: "پرداخت هنگام تحویل (نمونه)",
      place: "ثبت سفارش نمونه",
      placing: "در حال ثبت…",
      demoNote: "این یک فروشگاه نمونه است. سفارش فقط ثبت می‌شود و هیچ پولی دریافت نمی‌شود.",
      errName: "نام را وارد کنید (حداقل ۲ حرف).",
      errPhone: "شمارهٔ تماس درست نیست.",
      errCity: "شهر را وارد کنید.",
      errAddress: "نشانی را کامل‌تر بنویسید.",
      errServer: "ثبت سفارش انجام نشد. دوباره تلاش کنید.",
      successTitle: "سفارش شما ثبت شد",
      successBody: "سپاس از شما. این سفارش نمونه است و هیچ پولی دریافت نشده است.",
      codeLabel: "کد سفارش",
      successDemo: "فروشگاه نمونه",
      notSaved: "نکته: پایگاه داده در این نسخه وصل نیست و سفارش فقط نمایشی است.",
      items: "محصولات",
      back: "بازگشت به فروشگاه",
      noOrder: "سفارشی برای نمایش نیست.",
      soldOut: "ناموجود",
    },
  },
  ps: {
    brand: "زیب هزارګي",
    brandLatin: "ZEB HAZARAGI",
    slogan: "د اصالت څخه راټوکېدلې ښکلا",
    tagline: "HAZARA CULTURE • FASHION • CRAFTS",
    nav: { collections: "ټولګې", heritage: "میراث", contact: "اړیکه" },
    heroCta1: "ټولګې وګورئ",
    heroCta2: "د میراث کیسه",
    scroll: "ښکته شئ",
    collectionsTitle: "زموږ ټولګې",
    collectionsSub: "د هزارګي دودیز او کلتوري جامې او لاسي صنایع، د کورنۍ هر غړي لپاره.",
    explore: "ژر",
    categories: {
      women: ["ښځینه", "کمیس، څادر او دستمال د دودیزو ګلدوزیو سره"],
      men: ["نارینه", "کمیس‌پرتوګ، واسکټ او هزارګي خولۍ"],
      kids: ["ماشومانه", "رنګینې او نرمې جامې د وړکو لپاره"],
      crafts: ["لاسي صنایع", "ګلدوزي، غالۍ او لاسي زیورات"],
    },
    heritageEyebrow: "د هزاره میراث",
    heritageTitle: "هر انځور، یوه کیسه",
    heritageBody:
      "د هزارګي جامو ګلدوزي او رنګونه له یوې نسل څخه بلې ته رسېدلي دي. زیب هزارګي غواړي دا ښکلا ستاسو کور ته راوړي.",
    heritagePoints: ["اصیل انځورونه", "د میراث رنګونه", "لاسي کار"],
    contactTitle: "له موږ سره اړیکه ونیسئ",
    contactBody: "د جامو، فرمایش یا همکارۍ په اړه پوښتنه وکړئ. د اړیکې لارې به ژر دلته ځای ونیسي.",
    demoNote: "دا نمونه پلورنځی دی. محصولات او بیې نندارتونی دي او ریښتینی تادیه نه کېږي.",
    builtBy: "ډیزاین او جوړونه: RASA Software & AI Solutions",
    rights: "زیب هزارګي",
    light: "ورځ",
    night: "شپه",
    menu: "مېنو",
    shop: {
      nav: "پلورنځی",
      title: "پلورنځی",
      sub: "د هزارګي جامې او لاسي صنایع. ټول محصولات نمونه دي.",
      all: "ټول",
      search: "په محصولاتو کې لټون",
      sortLabel: "ترتیب",
      sortFeatured: "وړاندیز",
      sortLow: "ارزانه",
      sortHigh: "ګرانه",
      count: "{n} محصول",
      none: "هېڅ محصول ونه موندل شو.",
      back: "پلورنځي ته ستنېدل",
      currency: "افغانۍ",
      color: "رنګ",
      size: "اندازه",
      add: "کڅوړې ته اضافه کړئ",
      soonNote: "د کڅوړې او فرمایش ثبتول به په راتلونکې مرحله کې فعال شي.",
      sample: "نمونه محصول",
      related: "ورته محصولات",
      featuredTitle: "زموږ وړاندیز",
      viewAll: "ټول محصولات وګورئ",
    },
    chat: {
      open: "له مرستندوی سره خبرې",
      close: "تړل",
      title: "د زیب هزارګي مرستندوی",
      subtitle: "د پلورنځي له سندونو ځواب",
      hello: "سلام! د محصولاتو، اندازې، د جامو ساتنې، فرمایش او لېږد په اړه وپوښتئ.",
      placeholder: "خپله پوښتنه ولیکئ…",
      send: "لېږل",
      sources: "سرچینې",
      helpful: "ګټور و",
      notHelpful: "ګټور نه و",
      thanks: "ستاسو د نظر مننه",
      clear: "نوې خبرې",
      retry: "بیا هڅه",
      stop: "درول",
      suggestions: ["ګلدوزي شوې جامې څنګه وینځم؟", "سمه اندازه څنګه وټاکم؟", "د لېږد لګښت څومره دی؟", "که اندازه سمه نه وه بیرته ورکولی شم؟"],
      demoNote: "مرستندوی نمونه دی او یوازې د پلورنځي له نمونه سندونو ځواب ورکوي.",
    },
    models: {
      nav: "ماډلونه",
      title: "د ماډلونو ګالري",
      sub: "جامې په ماډل کې وګورئ او له همدې ځایه محصول وټاکئ.",
      onModel: "په ماډل کې",
      angle: "زاویه",
      viewProduct: "محصول وګورئ",
      addNow: "کراچۍ ته اضافه کړئ",
      close: "تړل",
      prev: "مخکنی",
      next: "بل",
      look: "ډول",
      zoom: "لوی کول",
      wornBy: "په ماډل کې اغوستل شوی",
    },
    room: {
      nav: "نندارتون",
      title: "درې‌اړخیز نندارتون",
      sub: "جامې په رگال کې ځړېدلي دي. رگال وکاږئ او پر هرې جامې کلیک وکړئ.",
      hintMove: "د رگال د حرکت لپاره وکاږئ · د نږدې کېدو لپاره کلیک وکړئ",
      hintTurn: "د جامې د ګرځولو لپاره وکاږئ",
      close: "تړل",
      details: "جزیات او پېرود",
      prev: "مخکینی",
      next: "راتلونکی",
      liteNote: "د سپکوالي لپاره ساده بڼه فعاله ده.",
      enable3d: "درې‌اړخیز فعال کړئ",
      disable3d: "ساده بڼه",
      loading: "نندارتون برابریږي…",
      teaserTitle: "درې‌اړخیز نندارتون",
      teaserBody: "جامې په رگال کې وګورئ، وکاږئ، وګرځوئ او له نږدې یې وګورئ.",
      teaserCta: "نندارتون ته ورننوځئ",
    },
    perf: { lite: "سپک حالت", full: "بشپړ حالت", hint: "د ضعیفو موبایلونو لپاره: اغېزې کمېږي" },
    story: {
      eyebrow: "د یوې کالي کیسه",
      title: "له تار تر میراثه",
      chapters: [
        { t: "تار", b: "هر څه له وړۍ او ورېښمو پیلېږي؛ تار چې په لاس رشل کېږي او رنګ کېږي." },
        { t: "نقش", b: "په ګلدوزۍ کې هر لوزي او ستوری نښه لري؛ نقشونه چې مېندې خپلو لوڼو ته ورښيي." },
        { t: "رنګ", b: "د اسمان لاجورد، د انار سور او د لمر زر؛ رنګونه چې جشنونه جوړوي." },
        { t: "لاس", b: "اونۍ د لاس کار، چې کالی جوړ شي او د اصالت کیسه ولري." },
      ],
    },
    cart: {
      title: "کڅوړه",
      empty: "ستاسو کڅوړه تشه ده.",
      emptyCta: "پلورنځي ته لاړ شئ",
      added: "کڅوړې ته اضافه شو",
      remove: "لرې کول",
      qty: "شمېر",
      subtotal: "د محصولاتو مجموعه",
      shipping: "لېږد",
      shippingFree: "وړیا (نمونه)",
      total: "ټوله مجموعه",
      checkout: "فرمایش ثبت کړئ",
      continue: "پېرود ته دوام",
      open: "کڅوړه",
      close: "تړل",
      checkoutTitle: "فرمایش ثبتول",
      summary: "د فرمایش لنډیز",
      name: "نوم او تخلص",
      phone: "د اړیکې شمېره",
      city: "ښار",
      address: "پته",
      note: "تفصیل",
      optional: "اختیاري",
      payment: "د تادیې طریقه",
      cod: "د رسولو پر مهال تادیه (نمونه)",
      place: "نمونه فرمایش ثبت کړئ",
      placing: "ثبتېږي…",
      demoNote: "دا نمونه پلورنځی دی. فرمایش یوازې ثبتېږي او هېڅ پیسې نه اخستل کېږي.",
      errName: "نوم ولیکئ (لږترلږه ۲ توري).",
      errPhone: "د اړیکې شمېره سمه نه ده.",
      errCity: "ښار ولیکئ.",
      errAddress: "پته بشپړه ولیکئ.",
      errServer: "فرمایش ثبت نشو. بیا هڅه وکړئ.",
      successTitle: "ستاسو فرمایش ثبت شو",
      successBody: "مننه. دا نمونه فرمایش دی او هېڅ پیسې نه دي اخستل شوې.",
      codeLabel: "د فرمایش کوډ",
      successDemo: "نمونه پلورنځی",
      notSaved: "یادښت: په دې بڼه کې ډیټابېس نه دی نښلول شوی او فرمایش یوازې ښودنه ده.",
      items: "محصولات",
      back: "پلورنځي ته ستنېدل",
      noOrder: "د ښودلو لپاره فرمایش نشته.",
      soldOut: "نشته",
    },
  },
  en: {
    brand: "Zeb Hazaragi",
    brandLatin: "ZEB HAZARAGI",
    slogan: "The Beauty of Hazara Heritage",
    tagline: "HAZARA CULTURE • FASHION • CRAFTS",
    nav: { collections: "Collections", heritage: "Heritage", contact: "Contact" },
    heroCta1: "Explore collections",
    heroCta2: "Our heritage",
    scroll: "Scroll",
    collectionsTitle: "Our collections",
    collectionsSub: "Traditional and cultural Hazaragi clothing and handicrafts, for every member of the family.",
    explore: "Coming soon",
    categories: {
      women: ["Women", "Dresses, shawls and scarves with traditional embroidery"],
      men: ["Men", "Tunics, waistcoats and Hazaragi hats"],
      kids: ["Children", "Colourful, soft outfits for little ones"],
      crafts: ["Handicrafts", "Embroidery, small rugs and handmade jewellery"],
    },
    heritageEyebrow: "Hazara heritage",
    heritageTitle: "Every pattern tells a story",
    heritageBody:
      "The embroidery and colours of Hazaragi clothing have passed from one generation to the next. Zeb Hazaragi brings that beauty to your home.",
    heritagePoints: ["Authentic patterns", "Heritage colours", "Made by hand"],
    contactTitle: "Get in touch",
    contactBody: "Ask about clothing, orders or collaboration. Contact details will appear here soon.",
    demoNote: "This is a demo shop. Products and prices are for display and no real payment is taken.",
    builtBy: "Designed and built by RASA Software & AI Solutions",
    rights: "Zeb Hazaragi",
    light: "Day mode",
    night: "Night mode",
    menu: "Menu",
    shop: {
      nav: "Shop",
      title: "Shop",
      sub: "Hazaragi clothing and handicrafts. All products are samples.",
      all: "All",
      search: "Search products",
      sortLabel: "Sort",
      sortFeatured: "Featured",
      sortLow: "Price: low to high",
      sortHigh: "Price: high to low",
      count: "{n} products",
      none: "No products found.",
      back: "Back to shop",
      currency: "AFN",
      color: "Colour",
      size: "Size",
      add: "Add to cart",
      soonNote: "Cart and checkout arrive in the next stage.",
      sample: "Sample product",
      related: "You may also like",
      featuredTitle: "Our picks",
      viewAll: "View all products",
    },
    chat: {
      open: "Chat with the assistant",
      close: "Close",
      title: "Zeb Hazaragi assistant",
      subtitle: "Answers from the shop's documents",
      hello: "Hello! Ask about products, sizes, clothing care, orders and shipping.",
      placeholder: "Type your question…",
      send: "Send",
      sources: "Sources",
      helpful: "Helpful",
      notHelpful: "Not helpful",
      thanks: "Thanks for your feedback",
      clear: "New chat",
      retry: "Try again",
      stop: "Stop",
      suggestions: ["How do I wash embroidered clothes?", "How do I choose my size?", "How much is shipping?", "Can I return an item if the size is wrong?"],
      demoNote: "This is a demo assistant and answers only from the shop's sample documents.",
    },
    models: {
      nav: "Models",
      title: "Model gallery",
      sub: "See the clothes worn by models and pick the product right from here.",
      onModel: "On model",
      angle: "Angle",
      viewProduct: "View product",
      addNow: "Add to cart",
      close: "Close",
      prev: "Previous",
      next: "Next",
      look: "Look",
      zoom: "Zoom",
      wornBy: "Worn by a model",
    },
    room: {
      nav: "Showroom",
      title: "3D Showroom",
      sub: "Garments hang on a rail. Drag the rail and click any garment.",
      hintMove: "Drag to move the rail · click to come closer",
      hintTurn: "Drag to turn the garment",
      close: "Close",
      details: "Details and buy",
      prev: "Previous",
      next: "Next",
      liteNote: "The simple view is on to keep things light.",
      enable3d: "Enable 3D",
      disable3d: "Simple view",
      loading: "Preparing the showroom…",
      teaserTitle: "The 3D showroom",
      teaserBody: "See the garments on a rail. Drag, turn and look closer.",
      teaserCta: "Enter the showroom",
    },
    perf: { lite: "Lite mode", full: "Full mode", hint: "For weaker phones: fewer effects" },
    story: {
      eyebrow: "THE STORY OF A DRESS",
      title: "From Thread to Heritage",
      chapters: [
        { t: "Thread", b: "It all begins with wool and silk, spun and dyed by hand." },
        { t: "Pattern", b: "Every lozenge and star in the embroidery carries a meaning, taught from mothers to daughters." },
        { t: "Colour", b: "Lapis sky, pomegranate red and sun gold: the colours that make a celebration." },
        { t: "Hands", b: "Weeks of handwork until a garment is ready that holds a story of origin." },
      ],
    },
    cart: {
      title: "Cart",
      empty: "Your cart is empty.",
      emptyCta: "Go to the shop",
      added: "Added to cart",
      remove: "Remove",
      qty: "Quantity",
      subtotal: "Subtotal",
      shipping: "Shipping",
      shippingFree: "Free (demo)",
      total: "Total",
      checkout: "Place order",
      continue: "Continue shopping",
      open: "Cart",
      close: "Close",
      checkoutTitle: "Checkout",
      summary: "Order summary",
      name: "Full name",
      phone: "Phone number",
      city: "City",
      address: "Address",
      note: "Notes",
      optional: "optional",
      payment: "Payment",
      cod: "Pay on delivery (demo)",
      place: "Place demo order",
      placing: "Placing…",
      demoNote: "This is a demo shop. The order is only recorded and no money is taken.",
      errName: "Enter your name (at least 2 letters).",
      errPhone: "The phone number looks wrong.",
      errCity: "Enter your city.",
      errAddress: "Please write the address in more detail.",
      errServer: "The order could not be placed. Please try again.",
      successTitle: "Your order is placed",
      successBody: "Thank you. This is a demo order and no money was taken.",
      codeLabel: "Order code",
      successDemo: "Demo shop",
      notSaved: "Note: the database is not connected in this version, so the order is display only.",
      items: "Items",
      back: "Back to shop",
      noOrder: "There is no order to show.",
      soldOut: "Sold out",
    },
  },
};
