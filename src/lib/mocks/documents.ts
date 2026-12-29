import type { AppleEmojiName } from "@/components/ui/apple-emoji";

export interface DocumentItem {
  id: string;
  icon: AppleEmojiName;
  title_en: string;
  title_ar: string;
  size_en: string;
  size_ar: string;
}

export interface DocumentSection {
  /** Also the key under documents.sections in the messages. */
  id: "forms" | "nutrition" | "educational";
  items: DocumentItem[];
}

/** Samples from the design. There are no files behind them, so they can't be opened. */
export const mockDocumentSections: DocumentSection[] = [
  {
    id: "forms",
    items: [
      {
        id: "doc-1",
        icon: "memo",
        title_en: "Patient Registration Form",
        title_ar: "نموذج تسجيل المريض",
        size_en: "PDF · 240 KB",
        size_ar: "PDF · ٢٤٠ ك.ب",
      },
      {
        id: "doc-2",
        icon: "memo",
        title_en: "Consent for Treatment",
        title_ar: "إقرار الموافقة على العلاج",
        size_en: "PDF · 185 KB",
        size_ar: "PDF · ١٨٥ ك.ب",
      },
    ],
  },
  {
    id: "nutrition",
    items: [
      {
        id: "doc-3",
        icon: "apple",
        title_en: "Personalised Meal Plan – Jul 2025",
        title_ar: "خطة الوجبات المخصصة – يوليو 2025",
        size_en: "PDF · 320 KB",
        size_ar: "PDF · ٣٢٠ ك.ب",
      },
      {
        id: "doc-4",
        icon: "chart",
        title_en: "Carbohydrate Counting Guide",
        title_ar: "دليل حساب الكربوهيدرات",
        size_en: "PDF · 410 KB",
        size_ar: "PDF · ٤١٠ ك.ب",
      },
    ],
  },
  {
    id: "educational",
    items: [
      {
        id: "doc-5",
        icon: "syringe",
        title_en: "Insulin Administration Guide",
        title_ar: "دليل استخدام وحقن الأنسولين",
        size_en: "PDF · 560 KB",
        size_ar: "PDF · ٥٦٠ ك.ب",
      },
      {
        id: "doc-6",
        icon: "satellite",
        title_en: "CGM Usage Manual",
        title_ar: "دليل استخدام حساس الجلوكوز (CGM)",
        size_en: "PDF · 890 KB",
        size_ar: "PDF · ٨٩٠ ك.ب",
      },
      {
        id: "doc-7",
        icon: "moon",
        title_en: "Ramadan Fasting with Diabetes",
        title_ar: "إرشادات صيام رمضان لمرضى السكري",
        size_en: "PDF · 215 KB",
        size_ar: "PDF · ٢١٥ ك.ب",
      },
    ],
  },
];
