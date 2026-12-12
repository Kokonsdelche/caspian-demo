import type { Locale } from "@/lib/locale";

export type Category = "soap" | "day" | "night" | "she" | "he";
export type ArtKind = "bar" | "jar" | "spray" | "mini";

export type ProductCopy = {
  name: string;
  description: string;
  ingredients: string;
  inci: string;
  how: string;
};

export type Product = {
  id: string;
  category: Category;
  priceCents: number;
  stock: number;
  gift: boolean;
  art: ArtKind;
  tone: string;
  ink: string;
  i18n: Record<Locale, ProductCopy>;
};

const soapInci =
  "SODIUM PALMATE, SODIUM PALM KERNELATE, AQUA, GLYCERIN, PARFUM, CI 77891";
const creamInci =
  "AQUA, GLYCERIN, CETEARYL ALCOHOL, BUTYROSPERMUM PARKII BUTTER, PARFUM, TOCOPHEROL";
const sprayInci =
  "ALCOHOL, AQUA, PARFUM, GLYCERIN, PEG-40 HYDROGENATED CASTOR OIL";

export const CATALOG: Product[] = [
  {
    id: "pitanga-bar",
    category: "soap",
    priceCents: 2490,
    stock: 36,
    gift: true,
    art: "bar",
    tone: "#E24B3A",
    ink: "#FBF6EC",
    i18n: {
      pt: {
        name: "Sabonete Pitanga",
        description:
          "Barra artesanal, fresca e frutada. Limpa sem ressecar e deixa o banho com cheiro de fruta vermelha.",
        ingredients: "Base vegetal de glicerina, extrato de pitanga, manteiga de karité e fragrância cosmética.",
        inci: soapInci,
        how: "Deslize na pele molhada, faça espuma e enxágue.",
      },
      fa: {
        name: "صابون پیتانگا",
        description: "قالب دست‌ساز، تازه و میوه‌ای. پوست را بدون خشکی می‌شوید و بوی میوه سرخ را در حمام می‌گذارد.",
        ingredients: "پایه گیاهی گلیسیرین، عصاره پیتانگا، کره شی و رایحه آرایشی.",
        inci: soapInci,
        how: "روی پوست خیس بکشید، کف کنید و آبکشی کنید.",
      },
      en: {
        name: "Pitanga Soap",
        description: "A fresh, fruity handmade bar. It cleans without drying and leaves a red-fruit scent in the bath.",
        ingredients: "Vegetable glycerin base, pitanga extract, shea butter and cosmetic fragrance.",
        inci: soapInci,
        how: "Glide over wet skin, lather and rinse.",
      },
    },
  },
  {
    id: "buriti-bar",
    category: "soap",
    priceCents: 2690,
    stock: 28,
    gift: false,
    art: "bar",
    tone: "#C9923A",
    ink: "#305234",
    i18n: {
      pt: {
        name: "Sabonete Buriti",
        description: "Dourado e macio, com óleo de buriti. Um banho quente, de sol e mata.",
        ingredients: "Base vegetal, óleo de buriti, argila dourada e fragrância amadeirada.",
        inci: soapInci,
        how: "Use no corpo, com a pele úmida, e enxágue bem.",
      },
      fa: {
        name: "صابون بوریتی",
        description: "طلایی و نرم، با روغن بوریتی. حمامی گرم، از آفتاب و جنگل.",
        ingredients: "پایه گیاهی، روغن بوریتی، خاک رس طلایی و رایحه چوبی.",
        inci: soapInci,
        how: "روی بدنِ خیس استفاده کنید و خوب آبکشی کنید.",
      },
      en: {
        name: "Buriti Soap",
        description: "Golden and soft, with buriti oil. A warm bath of sun and forest.",
        ingredients: "Vegetable base, buriti oil, golden clay and a woody fragrance.",
        inci: soapInci,
        how: "Use on damp skin and rinse well.",
      },
    },
  },
  {
    id: "creme-dia",
    category: "day",
    priceCents: 7800,
    stock: 18,
    gift: false,
    art: "jar",
    tone: "#F3E2C4",
    ink: "#305234",
    i18n: {
      pt: {
        name: "Creme Dia Mata",
        description: "Hidratante diurno com toque seco e FPS 15 de amostra. Para o rosto, de manhã.",
        ingredients: "Água, glicerina vegetal, manteiga de karité, filtro solar e extrato de chá verde.",
        inci: creamInci + ", ETHYLHEXYL METHOXYCINNAMATE",
        how: "De manhã, no rosto limpo. Massageie de baixo para cima.",
      },
      fa: {
        name: "کرم روز ماتا",
        description: "مرطوب‌کننده روز با بافت سبک و فاکتور ۱۵ آزمایشی. برای صورت، صبح‌ها.",
        ingredients: "آب، گلیسیرین گیاهی، کره شی، فیلتر آفتاب و عصاره چای سبز.",
        inci: creamInci + ", ETHYLHEXYL METHOXYCINNAMATE",
        how: "صبح، روی صورت تمیز. از پایین به بالا ماساژ دهید.",
      },
      en: {
        name: "Mata Day Cream",
        description: "A light daytime moisturizer with sample SPF 15. For the face, in the morning.",
        ingredients: "Water, vegetable glycerin, shea butter, sunscreen and green tea extract.",
        inci: creamInci + ", ETHYLHEXYL METHOXYCINNAMATE",
        how: "In the morning, on a clean face. Massage upward.",
      },
    },
  },
  {
    id: "creme-noite",
    category: "night",
    priceCents: 8200,
    stock: 18,
    gift: false,
    art: "jar",
    tone: "#234233",
    ink: "#FBF6EC",
    i18n: {
      pt: {
        name: "Creme Noite Ouro",
        description: "Mais rico que o diurno. Recupera o conforto da pele enquanto você dorme. Sem filtro solar.",
        ingredients: "Água, glicerina, manteiga de cacau, óleo de buriti e pantenol.",
        inci: creamInci + ", THEOBROMA CACAO SEED BUTTER, PANTHENOL",
        how: "À noite, no rosto limpo. Combine com o Creme Dia de manhã.",
      },
      fa: {
        name: "کرم شب طلا",
        description: "غنی‌تر از کرم روز. راحتی پوست را در خواب برمی‌گرداند. بدون ضدآفتاب.",
        ingredients: "آب، گلیسیرین، کره کاکائو، روغن بوریتی و پانتنول.",
        inci: creamInci + ", THEOBROMA CACAO SEED BUTTER, PANTHENOL",
        how: "شب، روی صورت تمیز. صبح با کرم روز همراه شود.",
      },
      en: {
        name: "Ouro Night Cream",
        description: "Richer than the day cream. It restores comfort while you sleep. No sunscreen.",
        ingredients: "Water, glycerin, cocoa butter, buriti oil and panthenol.",
        inci: creamInci + ", THEOBROMA CACAO SEED BUTTER, PANTHENOL",
        how: "At night, on a clean face. Use the day cream in the morning.",
      },
    },
  },
  {
    id: "splash-ela",
    category: "she",
    priceCents: 7200,
    stock: 22,
    gift: false,
    art: "spray",
    tone: "#F4D5C8",
    ink: "#8E3D45",
    i18n: {
      pt: {
        name: "Splash Flor de Pitanga",
        description: "Body splash leve. Saída de pitanga, coração floral e fundo de baunilha.",
        ingredients: "Álcool de cereais, água, fragrância, glicerina vegetal.",
        inci: sprayInci,
        how: "Borrife no corpo depois do banho, sobre a pele hidratada.",
      },
      fa: {
        name: "اسپلش شکوفه پیتانگا",
        description: "بادی‌اسپلش سبک. شروع پیتانگا، قلب گلی، و ته بوی وانیل.",
        ingredients: "الکل غلات، آب، رایحه، گلیسیرین گیاهی.",
        inci: sprayInci,
        how: "بعد از حمام، روی پوست مرطوب‌شده بزنید.",
      },
      en: {
        name: "Pitanga Blossom Splash",
        description: "A light body splash. Pitanga at the open, a floral heart and vanilla at the base.",
        ingredients: "Grain alcohol, water, fragrance, vegetable glycerin.",
        inci: sprayInci,
        how: "Spray over the body after bathing, on moisturized skin.",
      },
    },
  },
  {
    id: "splash-ele",
    category: "he",
    priceCents: 7400,
    stock: 20,
    gift: false,
    art: "spray",
    tone: "#6B4A32",
    ink: "#FBF6EC",
    i18n: {
      pt: {
        name: "Splash Madeira",
        description: "Body splash masculino. Notas verdes, madeira e um âmbar curto.",
        ingredients: "Álcool de cereais, água, fragrância amadeirada, glicerina vegetal.",
        inci: sprayInci,
        how: "Borrife no peito e nos braços depois do banho.",
      },
      fa: {
        name: "اسپلش چوب",
        description: "بادی‌اسپلش مردانه. نت سبز، چوب، و کمی عنبر.",
        ingredients: "الکل غلات، آب، رایحه چوبی، گلیسیرین گیاهی.",
        inci: sprayInci,
        how: "بعد از حمام روی سینه و بازوها بزنید.",
      },
      en: {
        name: "Madeira Splash",
        description: "A men's body splash. Green notes, wood and a short amber.",
        ingredients: "Grain alcohol, water, woody fragrance, vegetable glycerin.",
        inci: sprayInci,
        how: "Spray on the chest and arms after bathing.",
      },
    },
  },
  {
    id: "pitanga-30",
    category: "she",
    priceCents: 1990,
    stock: 40,
    gift: true,
    art: "mini",
    tone: "#E7B7AE",
    ink: "#8E3D45",
    i18n: {
      pt: {
        name: "Splash Pitanga 30 ml",
        description: "O mesmo cheiro, no tamanho de viagem. Cabe numa nécessaire e numa sala de presentes.",
        ingredients: "Álcool de cereais, água, fragrância, glicerina vegetal.",
        inci: sprayInci,
        how: "Borrife no pulso e no pescoço.",
      },
      fa: {
        name: "اسپلش پیتانگا ۳۰ میلی",
        description: "همان بو، در اندازه سفر. برای کیف کوچک و برای اتاق هدیه.",
        ingredients: "الکل غلات، آب، رایحه، گلیسیرین گیاهی.",
        inci: sprayInci,
        how: "روی مچ و گردن بزنید.",
      },
      en: {
        name: "Pitanga Splash 30 ml",
        description: "The same scent, in a travel size. It fits a pouch and a gift room.",
        ingredients: "Grain alcohol, water, fragrance, vegetable glycerin.",
        inci: sprayInci,
        how: "Spray on the wrist and neck.",
      },
    },
  },
  {
    id: "noite-15",
    category: "night",
    priceCents: 1890,
    stock: 40,
    gift: true,
    art: "mini",
    tone: "#1C3C2E",
    ink: "#ECC678",
    i18n: {
      pt: {
        name: "Creme Noite 15 g",
        description: "Porção pequena do creme da noite. O presente que cabe em 150 reais.",
        ingredients: "Água, glicerina, manteiga de cacau e óleo de buriti.",
        inci: creamInci,
        how: "Uma quantidade pequena, à noite, no rosto.",
      },
      fa: {
        name: "کرم شب ۱۵ گرم",
        description: "سهم کوچک کرم شب. هدیه‌ای که در ۱۵۰ رئال جا می‌شود.",
        ingredients: "آب، گلیسیرین، کره کاکائو و روغن بوریتی.",
        inci: creamInci,
        how: "شب، مقدار کم روی صورت.",
      },
      en: {
        name: "Night Cream 15 g",
        description: "A small jar of the night cream. The gift that fits inside 150 reais.",
        ingredients: "Water, glycerin, cocoa butter and buriti oil.",
        inci: creamInci,
        how: "A small amount on the face at night.",
      },
    },
  },
];

export function copyOf(product: Product, locale: Locale) {
  return product.i18n[locale];
}
