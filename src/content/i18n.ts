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
  },
};
