import type * as SQLite from 'expo-sqlite';

const TODAY = '1403/09/15';

export async function seed(db: SQLite.SQLiteDatabase): Promise<void> {
  // Insert main project
  await db.runAsync(
    `INSERT INTO projects (id, name, address, clientName, startDate, endDate, budget, spent, progress, status, floors, area)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    1, 'برج مسکونی آفتاب', 'تهران، سعادت‌آباد، بلوار فرحزادی، پلاک ۱۲۸', 'سید محمد حسینی',
    '1403/01/15', '1405/06/30', 85000000000, 32450000000, 38.5, 'active', 6, 4200
  );

  // Insert phases
  const phases = [
    { id: 1, projectId: 1, name: 'گودبرداری و خاکبرداری', order: 1, progress: 100, budget: 8500000000, spent: 8200000000, startDate: '1403/01/15', endDate: '1403/04/30' },
    { id: 2, projectId: 1, name: 'فونداسیون و اسکلت بتنی', order: 2, progress: 75, budget: 22000000000, spent: 16500000000, startDate: '1403/05/01', endDate: '1404/03/30' },
    { id: 3, projectId: 1, name: 'سفت‌کاری و سازه', order: 3, progress: 45, budget: 18000000000, spent: 8100000000, startDate: '1403/10/01', endDate: '1404/09/30' },
    { id: 4, projectId: 1, name: 'سفت‌کاری و تأسیسات', order: 4, progress: 20, budget: 15000000000, spent: 3000000000, startDate: '1404/04/01', endDate: '1404/12/30' },
    { id: 5, projectId: 1, name: 'نازک‌کاری و نازک‌کاری', order: 5, progress: 5, budget: 12000000000, spent: 600000000, startDate: '1404/10/01', endDate: '1405/03/30' },
    { id: 6, projectId: 1, name: 'تأسیسات و تأسیسات مکانیکی', order: 6, progress: 0, budget: 9500000000, spent: 50000000, startDate: '1405/01/01', endDate: '1405/06/30' },
  ];

  for (const p of phases) {
    await db.runAsync(
      `INSERT INTO phases (id, projectId, name, "order", progress, budget, spent, startDate, endDate)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      p.id, p.projectId, p.name, p.order, p.progress, p.budget, p.spent, p.startDate, p.endDate
    );
  }

  // Insert tasks
  const tasks = [
    { id: 1, phaseId: 1, projectId: 1, name: 'تخمین و برداشت خاک', startDate: '1403/01/15', endDate: '1403/02/15', progress: 100, assignedTo: 'مهندس علی رضایی', status: 'completed' },
    { id: 2, phaseId: 1, projectId: 1, name: 'نیروبست و سازه نگهبان', startDate: '1403/02/16', endDate: '1403/04/30', progress: 100, assignedTo: 'مهندس حسن محمدی', status: 'completed' },
    { id: 3, phaseId: 2, projectId: 1, name: 'گودبرداری تا تراز فونداسیون', startDate: '1403/05/01', endDate: '1403/07/30', progress: 100, assignedTo: 'استاد رضا کریمی', status: 'completed' },
    { id: 4, phaseId: 2, projectId: 1, name: 'بتن‌ریزی فونداسیون', startDate: '1403/08/01', endDate: '1404/01/30', progress: 85, assignedTo: 'مهندس امیر صادقی', status: 'in_progress' },
    { id: 5, phaseId: 2, projectId: 1, name: 'اجرای میلگرد و قالب‌بندی', startDate: '1403/09/01', endDate: '1404/03/30', progress: 70, assignedTo: 'استاد محمد احمدی', status: 'in_progress' },
    { id: 6, phaseId: 3, projectId: 1, name: 'اسکلت بتنی طبقه همکف', startDate: '1403/10/01', endDate: '1404/02/28', progress: 60, assignedTo: 'مهندس سعید نوری', status: 'in_progress' },
    { id: 7, phaseId: 3, projectId: 1, name: 'دیوارچینی بیرونی', startDate: '1403/12/01', endDate: '1404/07/30', progress: 35, assignedTo: 'استاد حسین قاسمی', status: 'in_progress' },
    { id: 8, phaseId: 4, projectId: 1, name: 'تأسیسات برق و مکانیک', startDate: '1404/04/01', endDate: '1404/12/30', progress: 25, assignedTo: 'مهندس مهدی شریفی', status: 'in_progress' },
    { id: 9, phaseId: 5, projectId: 1, name: 'گچ‌کاری و سفیدکاری', startDate: '1404/10/01', endDate: '1405/02/28', progress: 10, assignedTo: 'استاد عباس رحیمی', status: 'pending' },
    { id: 10, phaseId: 6, projectId: 1, name: 'نصب آسانسور و تأسیسات', startDate: '1405/01/01', endDate: '1405/06/30', progress: 0, assignedTo: 'مهندس جواد کاظمی', status: 'pending' },
  ];

  for (const t of tasks) {
    await db.runAsync(
      `INSERT INTO tasks (id, phaseId, projectId, name, startDate, endDate, progress, assignedTo, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      t.id, t.phaseId, t.projectId, t.name, t.startDate, t.endDate, t.progress, t.assignedTo, t.status
    );
  }

  // Insert materials
  const materials = [
    { id: 1, name: 'سیمان تیپ ۲', category: 'سازه', unit: 'بوجی', price: 185000, stock: 450, minStock: 100, supplier: 'شرکت سیمای البرز' },
    { id: 2, name: 'میلگرد آجدار ۱۸', category: 'سازه', unit: 'کیلوگرم', price: 42000, stock: 12500, minStock: 2000, supplier: 'ذوب‌آهن اصفهان' },
    { id: 3, name: 'آجر سفال ۲۰', category: 'دیوار', unit: 'عدد', price: 4500, stock: 8500, minStock: 1000, supplier: 'کارخانه آجر یزد' },
    { id: 4, name: 'بلوک هبلکس ۲۰', category: 'دیوار', unit: 'متر مربع', price: 95000, stock: 320, minStock: 50, supplier: 'هبلکس ایران' },
    { id: 5, name: 'ماسه شسته', category: 'ملات', unit: 'تن', price: 380000, stock: 28, minStock: 5, supplier: 'ماسه‌شویی وحیدیه' },
    { id: 6, name: 'شن درشت', category: 'ملات', unit: 'تن', price: 420000, stock: 15, minStock: 3, supplier: 'شن‌شویی چیتگر' },
    { id: 7, name: 'بتن آماده ۲۵', category: 'سازه', unit: 'متر مکعب', price: 1850000, stock: 0, minStock: 0, supplier: 'بتن آماده تهران' },
    { id: 8, name: 'قالب‌بندی چوبی', category: 'ابزار', unit: 'متر مربع', price: 125000, stock: 280, minStock: 40, supplier: 'قالب‌بندی نیر' },
    { id: 9, name: 'سیم برق ۳×۲.۵', category: 'تأسیسات', unit: 'متر', price: 28000, stock: 1500, minStock: 200, supplier: 'سیم البرز' },
    { id: 10, name: 'لوله آب گرم', category: 'تأسیسات', unit: 'متر', price: 65000, stock: 320, minStock: 50, supplier: 'پلاستیک البرز' },
  ];

  for (const m of materials) {
    await db.runAsync(
      `INSERT INTO materials (id, name, category, unit, price, stock, minStock, supplier)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      m.id, m.name, m.category, m.unit, m.price, m.stock, m.minStock, m.supplier
    );
  }

  // Insert material orders
  const orders = [
    { id: 1, materialId: 1, projectId: 1, quantity: 200, totalCost: 37000000, orderDate: '1403/06/01', supplier: 'سیمای البرز', status: 'received' },
    { id: 2, materialId: 2, projectId: 1, quantity: 5000, totalCost: 210000000, orderDate: '1403/07/15', supplier: 'ذوب‌آهن اصفهان', status: 'received' },
    { id: 3, materialId: 3, projectId: 1, quantity: 3000, totalCost: 13500000, orderDate: '1403/11/01', supplier: 'کارخانه آجر یزد', status: 'ordered' },
    { id: 4, materialId: 5, projectId: 1, quantity: 15, totalCost: 5700000, orderDate: '1403/12/10', supplier: 'ماسه‌شویی وحیدیه', status: 'received' },
  ];

  for (const o of orders) {
    await db.runAsync(
      `INSERT INTO material_orders (id, materialId, projectId, quantity, totalCost, orderDate, supplier, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      o.id, o.materialId, o.projectId, o.quantity, o.totalCost, o.orderDate, o.supplier, o.status
    );
  }

  // Insert team members
  const team = [
    { id: 1, name: 'مهندس علی رضایی', role: 'سرپرست کارگاه', phone: '09121234567', projectId: 1, salary: 35000000, status: 'active' },
    { id: 2, name: 'مهندس حسن محمدی', role: 'ناظر سازه', phone: '09123456789', projectId: 1, salary: 28000000, status: 'active' },
    { id: 3, name: 'استاد رضا کریمی', role: 'استاد بنّا', phone: '09134567890', projectId: 1, salary: 22000000, status: 'active' },
    { id: 4, name: 'مهندس امیر صادقی', role: 'مسئول بتن‌ریزی', phone: '09145678901', projectId: 1, salary: 26000000, status: 'active' },
    { id: 5, name: 'مهندس سعید نوری', role: 'سرپرست اجرا', phone: '09156789012', projectId: 1, salary: 32000000, status: 'active' },
    { id: 6, name: 'استاد محمد احمدی', role: 'آرماتوربند ارشد', phone: '09167890123', projectId: 1, salary: 24000000, status: 'active' },
    { id: 7, name: 'مهندس مهدی شریفی', role: 'مسئول تأسیسات', phone: '09178901234', projectId: 1, salary: 30000000, status: 'active' },
    { id: 8, name: 'حسین قاسمی', role: 'بنّا', phone: '09189012345', projectId: 1, salary: 18000000, status: 'active' },
  ];

  for (const t of team) {
    await db.runAsync(
      `INSERT INTO team_members (id, name, role, phone, projectId, salary, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      t.id, t.name, t.role, t.phone, t.projectId, t.salary, t.status
    );
  }

  // Insert inspections
  const inspections = [
    { id: 1, projectId: 1, type: 'بازرسی فنی', inspectorName: 'دکتر محمدی', date: '1403/05/20', result: 'تأیید شده', status: 'passed', notes: 'نیروبست تایید شد' },
    { id: 2, projectId: 1, type: 'بازرسی ایمنی', inspectorName: 'مهندس کاظمی', date: '1403/08/15', result: 'تأیید شده', status: 'passed', notes: 'تجهیزات ایمنی کامل' },
    { id: 3, projectId: 1, type: 'بازرسی کیفیت بتن', inspectorName: 'دکتر رضایی', date: '1404/01/10', result: 'نیاز به اصلاح', status: 'pending', notes: 'نمونه‌های بتنی بررسی شود' },
    { id: 4, projectId: 1, type: 'بازرسی سازه', inspectorName: 'مهندس نوری', date: '1403/12/01', result: 'تأیید شده', status: 'passed', notes: 'اسکلت طبقه همکف تایید' },
  ];

  for (const i of inspections) {
    await db.runAsync(
      `INSERT INTO inspections (id, projectId, type, inspectorName, date, result, status, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      i.id, i.projectId, i.type, i.inspectorName, i.date, i.result, i.status, i.notes
    );
  }

  // Insert contracts
  const contracts = [
    { id: 1, projectId: 1, title: 'قرارداد اجرای اسکلت', contractorName: 'پیمانکار الف - شرکت سازه‌پرداز', amount: 18500000000, startDate: '1403/05/01', endDate: '1404/03/30', status: 'active', description: 'اجرای کامل اسکلت بتنی شش طبقه' },
    { id: 2, projectId: 1, title: 'قرارداد تأسیسات مکانیکی', contractorName: 'پیمانکار ب - شرکت آب و انرژی', amount: 4500000000, startDate: '1404/04/01', endDate: '1404/12/30', status: 'active', description: 'نصب سیستم لوله‌کشی آب گرم و سرد' },
    { id: 3, projectId: 1, title: 'قرارداد تأسیسات برق', contractorName: 'پیمانکار ج - شرکت برق صنعت', amount: 3800000000, startDate: '1404/05/01', endDate: '1405/01/30', status: 'active', description: 'سیم‌کشی و نصب تجهیزات الکتریکی' },
    { id: 4, projectId: 1, title: 'قرارداد تأمین مصالح', contractorName: 'پیمانکار د - شرکت سیمای البرز', amount: 2500000000, startDate: '1403/06/01', endDate: '1404/06/30', status: 'active', description: 'تامین سیمان و میلگرد پروژه' },
    { id: 5, projectId: 1, title: 'قرارداد نظارت', contractorName: 'دفتر نظارت مهندسی فراهانی', amount: 1800000000, startDate: '1403/01/15', endDate: '1405/06/30', status: 'active', description: 'نظارت عالیه بر کلیه عملیات اجرایی' },
  ];

  for (const c of contracts) {
    await db.runAsync(
      `INSERT INTO contracts (id, projectId, title, contractorName, amount, startDate, endDate, status, description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      c.id, c.projectId, c.title, c.contractorName, c.amount, c.startDate, c.endDate, c.status, c.description
    );
  }

  // Insert budget items
  const budgetItems = [
    { id: 1, projectId: 1, category: 'گودبرداری', planned: 8500000000, actual: 8200000000, description: 'هزینه‌های گودبرداری و خاکبرداری' },
    { id: 2, projectId: 1, category: 'فونداسیون', planned: 22000000000, actual: 16500000000, description: 'هزینه فونداسیون و بت‌ریزی' },
    { id: 3, projectId: 1, category: 'سفت‌کاری', planned: 18000000000, actual: 8100000000, description: 'هزینه اسکلت بتنی' },
    { id: 4, projectId: 1, category: 'تأسیسات', planned: 15000000000, actual: 3000000000, description: 'تأسیسات مکانیکی و برقی' },
    { id: 5, projectId: 1, category: 'نازک‌کاری', planned: 12000000000, actual: 600000000, description: 'گچ‌کاری و نازک‌کاری' },
    { id: 6, projectId: 1, category: 'مصالح', planned: 9500000000, actual: 4200000000, description: 'تامین مصالح ساختمانی' },
  ];

  for (const b of budgetItems) {
    await db.runAsync(
      `INSERT INTO budget_items (id, projectId, category, planned, actual, description)
       VALUES (?, ?, ?, ?, ?, ?)`,
      b.id, b.projectId, b.category, b.planned, b.actual, b.description
    );
  }

  // Insert HSE incidents
  const hseIncidents = [
    { id: 1, projectId: 1, type: 'violation', description: 'عدم استفاده از کلاه ایمنی توسط کارگر', date: '1403/10/15', severity: 'medium', reportedBy: 'افسر ایمنی', status: 'closed' },
    { id: 2, projectId: 1, type: 'inspection', description: 'بازرسی دوره‌ای تجهیزات ایمنی', date: '1403/12/01', severity: 'low', reportedBy: 'کمیته ایمنی', status: 'closed' },
    { id: 3, projectId: 1, type: 'near_miss', description: 'سقوط ابزار از طبقه دوم - بدون آسیب', date: '1404/01/20', severity: 'high', reportedBy: 'مهندس ایمنی', status: 'open' },
    { id: 4, projectId: 1, type: 'violation', description: 'کار در ارتفاع بدون کمربند ایمنی', date: '1404/02/10', severity: 'critical', reportedBy: 'سرپرست کارگاه', status: 'open' },
  ];

  for (const h of hseIncidents) {
    await db.runAsync(
      `INSERT INTO hse_incidents (id, projectId, type, description, date, severity, reportedBy, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      h.id, h.projectId, h.type, h.description, h.date, h.severity, h.reportedBy, h.status
    );
  }

  // Insert permits
  const permits = [
    { id: 1, projectId: 1, type: 'پروانه ساختمانی', authority: 'شهرداری منطقه ۲', permitNumber: 'TPO-1403-0847', issueDate: '1402/11/15', expiryDate: '1404/11/15', status: 'valid' },
    { id: 2, projectId: 1, type: 'پروانه گودبرداری', authority: 'شهرداری منطقه ۲', permitNumber: 'EXC-1403-0124', issueDate: '1402/12/20', expiryDate: '1404/12/20', status: 'valid' },
    { id: 3, projectId: 1, type: 'پروانه سازه', authority: 'سازمان نظام مهندسی', permitNumber: 'STR-1403-0456', issueDate: '1403/01/10', expiryDate: '1405/01/10', status: 'valid' },
    { id: 4, projectId: 1, type: 'پروانه تأسیسات', authority: 'سازمان نظام مهندسی', permitNumber: 'MEP-1403-0789', issueDate: '1403/04/01', expiryDate: '1405/04/01', status: 'pending' },
  ];

  for (const p of permits) {
    await db.runAsync(
      `INSERT INTO permits (id, projectId, type, authority, permitNumber, issueDate, expiryDate, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      p.id, p.projectId, p.type, p.authority, p.permitNumber, p.issueDate, p.expiryDate, p.status
    );
  }

  // Insert design assets
  const designAssets = [
    { id: 1, projectId: 1, name: 'نقشه‌های معماری - طبقه همکف', type: 'architectural', version: 'v2.1', uploadDate: '1402/10/15', fileUrl: '/plans/floor0.pdf', status: 'approved' },
    { id: 2, projectId: 1, name: 'نقشه‌های سازه - فونداسیون', type: 'structural', version: 'v1.3', uploadDate: '1402/11/20', fileUrl: '/plans/foundation.pdf', status: 'approved' },
    { id: 3, projectId: 1, name: 'نقشه‌های تأسیسات مکانیکی', type: 'mechanical', version: 'v1.0', uploadDate: '1403/01/10', fileUrl: '/plans/mechanical.pdf', status: 'pending' },
    { id: 4, projectId: 1, name: 'نقشه‌های معماری - تیپtypically', type: 'architectural', version: 'v3.0', uploadDate: '1402/12/05', fileUrl: '/plans/typical.pdf', status: 'approved' },
    { id: 5, projectId: 1, name: 'نقشه‌های برق صنعتی', type: 'electrical', version: 'v1.2', uploadDate: '1403/02/15', fileUrl: '/plans/electrical.pdf', status: 'pending' },
  ];

  for (const d of designAssets) {
    await db.runAsync(
      `INSERT INTO design_assets (id, projectId, name, type, version, uploadDate, fileUrl, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      d.id, d.projectId, d.name, d.type, d.version, d.uploadDate, d.fileUrl, d.status
    );
  }

  // Insert assistant initial message
  await db.runAsync(
    `INSERT INTO assistant_messages (role, content, timestamp) VALUES (?, ?, ?)`,
    'assistant', 'سلام! به دستیار هوشمند «مسیر ساخت» خوش آمدید. چطور می‌تونم کمکتون کنم؟', TODAY
  );
}
