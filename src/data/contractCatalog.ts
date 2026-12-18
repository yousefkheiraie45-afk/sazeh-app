// Display metadata only. Contract texts and real prices live on the server.
export interface CatalogItem { id: string; title: string; desc: string; price: number; available: boolean }
export const CATALOG: CatalogItem[] = [
  { id: 'fixed-price', title: 'پیمانکاری ساخت ساختمان (مبلغ ثابت)', desc: 'کارفرما و پیمانکار؛ ۱۲ ماده با پرداخت، تضمین، تأخیر، فسخ و داوری', price: 490000, available: true },
  { id: 'unit-price', title: 'پیمان فهرست‌بهایی (واحد بها)', desc: 'اجرای کار بر اساس متره و فهرست بها', price: 0, available: false },
  { id: 'joint-venture', title: 'مشارکت در ساخت (زمین و ساخت)', desc: 'سهم‌بندی مالک و سازنده', price: 0, available: false },
  { id: 'subcontract', title: 'پیمانکاری جزء', desc: 'واگذاری بخشی از کار به پیمانکار دوم', price: 0, available: false },
  { id: 'supervision', title: 'نظارت بر ساخت', desc: 'قرارداد مهندس ناظر', price: 0, available: false },
  { id: 'design', title: 'طراحی و نقشه‌کشی', desc: 'قرارداد مشاور معماری و سازه', price: 0, available: false },
  { id: 'pmc', title: 'مدیریت پروژه', desc: 'مدیریت طرح و کنترل پروژه', price: 0, available: false },
  { id: 'presale', title: 'پیش‌فروش ساختمان', desc: 'فروش واحد قبل از اتمام ساخت', price: 0, available: false },
  { id: 'materials', title: 'تأمین مصالح', desc: 'خرید و تحویل مصالح ساختمانی', price: 0, available: false },
  { id: 'equipment', title: 'اجاره ماشین‌آلات', desc: 'اجاره جرثقیل، بیل مکانیکی و غیره', price: 0, available: false },
];
