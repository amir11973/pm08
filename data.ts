import { User, Project, Strategy, ProjectStrategyAlignment, KnowledgeDocument, ActionItem } from './types';

export const initialUsers: User[] = [
  { id: 1, username: 'admin', password: 'admin', role: 'Admin', isActive: true },
  { id: 2, username: 'user1', password: 'user1', role: 'Project Manager', isActive: true },
  { id: 3, username: 'user2', password: 'user2', role: 'Project Team', isActive: true },
  { id: 4, username: 'pm_jane', password: 'pm_jane', role: 'Project Manager', isActive: true },
  { id: 5, username: 'dev_john', password: 'dev_john', role: 'Project Team', isActive: true },
];

export const initialProjects: Project[] = [
    {
        id: 101,
        type: 'waterfall',
        name: 'ساختمان مرکزی جدید',
        projectManagerId: 2,
        startDate: '2024-02-01',
        endDate: '2025-12-31',
        status: 'In Progress',
        owningUnit: 'واحد ساختمان',
        cost: 50000000,
        description: 'ساخت و تجهیز ساختمان مرکزی جدید شرکت.',
        goal: 'ایجاد فضای کاری مدرن و افزایش بهره‌وری کارکنان.',
        requirements: 'زمین مناسب، طراحی معماری، پیمانکاران معتبر.',
        calendarId: 1,
        teamMemberIds: [3, 5],
        risks: [
            { id: 301, description: 'تاخیر در تامین مصالح', probability: 'Medium', impact: 'High', responsePlan: 'شناسایی تامین کنندگان جایگزین', assignedTo: 'مدیر تدارکات' }
        ],
        statusUpdates: [
            { id: 401, description: 'جلسه شروع پروژه برگزار شد.', date: '2024-02-05' }
        ],
        documents: [
            { id: 501, name: 'منشور پروژه نسخه ۱.pdf', description: 'سند رسمی منشور پروژه', type: 'Report' }
        ],
        schedule: [
            // Phase 1: Design (Completed)
            { id: '101-1', name: 'فاز ۱: طراحی و برنامه‌ریزی', duration: 0, prerequisiteId: null, weight: 20, assignedToId: null, actualProgress: 0, parentId: null },
            { id: '101-1-1', name: 'انتخاب مشاور و طراح', duration: 15, prerequisiteId: null, weight: 4, assignedToId: 3, actualProgress: 100, parentId: '101-1' },
            { id: '101-1-2', name: 'تهیه نقشه‌های معماری و سازه', duration: 30, prerequisiteId: '101-1-1', weight: 8, assignedToId: 3, actualProgress: 100, parentId: '101-1' },
            { id: '101-1-3', name: 'اخذ مجوزهای لازم', duration: 25, prerequisiteId: '101-1-2', weight: 8, assignedToId: 3, actualProgress: 100, parentId: '101-1' },
            // Phase 2: Foundation (In Progress)
            { id: '101-2', name: 'فاز ۲: اجرای فونداسیون', duration: 0, prerequisiteId: null, weight: 25, assignedToId: null, actualProgress: 0, parentId: null },
            { id: '101-2-1', name: 'گودبرداری', duration: 20, prerequisiteId: '101-1-3', weight: 10, assignedToId: 5, actualProgress: 100, parentId: '101-2' },
            { id: '101-2-2', name: 'آرماتوربندی و بتن‌ریزی', duration: 30, prerequisiteId: '101-2-1', weight: 15, assignedToId: 5, actualProgress: 50, parentId: '101-2' },
            // Phase 3: Structure
            { id: '101-3', name: 'فاز ۳: اجرای اسکلت', duration: 0, prerequisiteId: null, weight: 30, assignedToId: null, actualProgress: 0, parentId: null },
            { id: '101-3-1', name: 'اجرای ستون‌ها', duration: 45, prerequisiteId: '101-2-2', weight: 15, assignedToId: 5, actualProgress: 0, parentId: '101-3' },
            { id: '101-3-2', name: 'اجرای سقف‌ها', duration: 45, prerequisiteId: '101-3-1', weight: 15, assignedToId: 5, actualProgress: 0, parentId: '101-3' },
            // Phase 4: Finishing
            { id: '101-4', name: 'فاز ۴: سفت‌کاری و نازک‌کاری', duration: 0, prerequisiteId: null, weight: 25, assignedToId: null, actualProgress: 0, parentId: null },
            { id: '101-4-1', name: 'دیوارچینی', duration: 40, prerequisiteId: '101-3-2', weight: 8, assignedToId: 3, actualProgress: 0, parentId: '101-4' },
            { id: '101-4-2', name: 'تاسیسات برقی و مکانیکی', duration: 50, prerequisiteId: '101-4-1', weight: 9, assignedToId: 3, actualProgress: 0, parentId: '101-4' },
            { id: '101-4-3', name: 'نمای ساختمان', duration: 60, prerequisiteId: '101-3-2', weight: 8, assignedToId: 3, actualProgress: 0, parentId: '101-4' },
        ],
        kanbanTasks: [],
        approvalStatus: 'Approved',
        plannedProgressType: 'continuous',
    },
    {
        id: 102,
        type: 'waterfall',
        name: 'توسعه خط تولید',
        projectManagerId: 4,
        startDate: '2024-04-15',
        endDate: '2025-01-20',
        status: 'Planning',
        owningUnit: 'واحد انفورماتیک',
        cost: 12000000,
        description: 'افزایش ظرفیت خط تولید شماره ۲.',
        goal: 'افزایش تولید محصول به میزان ۳۰٪.',
        requirements: 'خرید ماشین‌آلات جدید، آموزش پرسنل.',
        calendarId: 1,
        teamMemberIds: [5],
        risks: [
            { id: 302, description: 'افزایش هزینه خرید ماشین آلات', probability: 'Low', impact: 'High', responsePlan: 'مذاکره مجدد با فروشندگان', assignedTo: 'مدیر مالی' }
        ],
        statusUpdates: [
            { id: 402, description: 'فاز برنامه ریزی اولیه تکمیل شد.', date: '2024-04-20' }
        ],
        documents: [
            { id: 502, name: 'صورتجلسه انتخاب ماشین آلات.docx', description: 'صورتجلسه کمیته فنی', type: 'Meeting Minutes' }
        ],
        schedule: [
            // Phase 1: Planning and Procurement
            { id: '102-1', name: 'فاز ۱: برنامه‌ریزی و خرید', duration: 0, prerequisiteId: null, weight: 40, assignedToId: null, actualProgress: 0, parentId: null },
            { id: '102-1-1', name: 'تحقیق و انتخاب ماشین‌آلات', duration: 20, prerequisiteId: null, weight: 15, assignedToId: 5, actualProgress: 0, parentId: '102-1', complexity: 'High' },
            { id: '102-1-2', name: 'عقد قرارداد خرید', duration: 10, prerequisiteId: '102-1-1', weight: 10, assignedToId: 5, actualProgress: 0, parentId: '102-1' },
            { id: '102-1-3', name: 'آماده‌سازی محل نصب', duration: 15, prerequisiteId: '102-1-2', weight: 15, assignedToId: 5, actualProgress: 0, parentId: '102-1' },
            // Phase 2: Installation and Commissioning
            { id: '102-2', name: 'فاز ۲: نصب و راه‌اندازی', duration: 0, prerequisiteId: null, weight: 50, assignedToId: null, actualProgress: 0, parentId: null },
            { id: '102-2-1', name: 'نصب ماشین‌آلات', duration: 30, prerequisiteId: '102-1-3', weight: 25, assignedToId: 5, actualProgress: 0, parentId: '102-2' },
            { id: '102-2-2', name: 'راه‌اندازی آزمایشی', duration: 10, prerequisiteId: '102-2-1', weight: 15, assignedToId: 5, actualProgress: 0, parentId: '102-2' },
            { id: '102-2-3', name: 'آموزش پرسنل', duration: 5, prerequisiteId: '102-2-1', weight: 10, assignedToId: 5, actualProgress: 0, parentId: '102-2', prerequisiteType: 'SS', lag: 5 },
            // Phase 3: Mass Production
            { id: '102-3', name: 'فاز ۳: تولید انبوه', duration: 0, prerequisiteId: null, weight: 10, assignedToId: null, actualProgress: 0, parentId: null },
            { id: '102-3-1', name: 'شروع تولید انبوه', duration: 5, prerequisiteId: '102-2-2', weight: 10, assignedToId: 5, actualProgress: 0, parentId: '102-3' },
        ],
        kanbanTasks: [],
        approvalStatus: 'Approved',
        plannedProgressType: 'continuous',
    },
    {
        id: 103,
        type: 'waterfall',
        name: 'ارتقا شبکه سراسری',
        projectManagerId: 2,
        startDate: '2024-06-01',
        endDate: '2024-11-30',
        status: 'Planning',
        owningUnit: 'واحد اجرایی',
        cost: 4500000,
        description: 'به‌روزرسانی زیرساخت شبکه در تمام شعب کشور.',
        goal: 'افزایش سرعت و امنیت ارتباطات بین شعب.',
        requirements: 'تجهیزات سیسکو، فیبر نوری.',
        calendarId: 1,
        teamMemberIds: [3],
        risks: [
            { id: 303, description: 'مشکلات فنی حین نصب تجهیزات', probability: 'Medium', impact: 'Medium', responsePlan: 'حضور تیم پشتیبانی فنی در محل', assignedTo: 'تیم فنی' }
        ],
        statusUpdates: [
            { id: 403, description: 'طراحی شبکه نهایی و تایید شد.', date: '2024-06-10' }
        ],
        documents: [
            { id: 503, name: 'نقشه نهایی شبکه.vsdx', description: 'دیاگرام توپولوژی شبکه', type: 'Other' }
        ],
        schedule: [
             // Phase 1: Design and Procurement
            { id: '103-1', name: 'فاز ۱: طراحی و تامین تجهیزات', duration: 0, prerequisiteId: null, weight: 40, assignedToId: null, actualProgress: 0, parentId: null },
            { id: '103-1-1', name: 'طراحی نهایی شبکه', duration: 15, prerequisiteId: null, weight: 20, assignedToId: 3, actualProgress: 0, parentId: '103-1' },
            { id: '103-1-2', name: 'خرید تجهیزات', duration: 25, prerequisiteId: '103-1-1', weight: 20, assignedToId: 3, actualProgress: 0, parentId: '103-1' },
            // Phase 2: Installation and Configuration
            { id: '103-2', name: 'فاز ۲: نصب و پیکربندی', duration: 0, prerequisiteId: null, weight: 60, assignedToId: null, actualProgress: 0, parentId: null },
            { id: '103-2-1', name: 'نصب در دفتر مرکزی', duration: 20, prerequisiteId: '103-1-2', weight: 20, assignedToId: 3, actualProgress: 0, parentId: '103-2' },
            { id: '103-2-2', name: 'نصب در شعب', duration: 40, prerequisiteId: '103-2-1', weight: 30, assignedToId: 3, actualProgress: 0, parentId: '103-2' },
            { id: '103-2-3', name: 'پیکربندی نهایی و تست', duration: 10, prerequisiteId: '103-2-2', weight: 10, assignedToId: 3, actualProgress: 0, parentId: '103-2' },
        ],
        kanbanTasks: [],
        approvalStatus: 'Approved',
        plannedProgressType: 'continuous',
    },
    {
        id: 104,
        type: 'agile',
        name: 'اپلیکیشن خدمات مشتری',
        projectManagerId: 4,
        startDate: '2024-05-01',
        endDate: '2024-10-01',
        status: 'In Progress',
        owningUnit: 'واحد انفورماتیک',
        cost: 2000000,
        description: 'توسعه اپلیکیشن موبایل برای ارائه خدمات پشتیبانی به مشتریان.',
        goal: 'کاهش زمان پاسخگویی و افزایش رضایت مشتریان.',
        requirements: 'تیم توسعه iOS و Android، سرورهای قدرتمند.',
        calendarId: 1,
        teamMemberIds: [5],
        risks: [
            { id: 304, description: 'تغییر در نیازمندی های کاربر', probability: 'High', impact: 'Medium', responsePlan: 'مدیریت تغییرات چابک', assignedTo: 'صاحب محصول' }
        ],
        statusUpdates: [
            { id: 404, description: 'اسپرینت اول با موفقیت به پایان رسید.', date: '2024-05-15' }
        ],
        documents: [
            { id: 504, name: 'اسناد طراحی UIUX.fig', description: 'فایل های طراحی رابط کاربری', type: 'Other' }
        ],
        schedule: [],
        kanbanTasks: [
            { id: 201, description: 'طراحی UI/UX', dueDate: '2024-05-20', priority: 'High', assignedToId: 5, status: 'Done', sprintNumber: 1 },
            { id: 202, description: 'پیاده‌سازی صفحه ورود', dueDate: '2024-06-01', priority: 'High', assignedToId: 5, status: 'Doing', sprintNumber: 1 },
            { id: 203, description: 'اتصال به API', dueDate: '2024-06-15', priority: 'Medium', assignedToId: 5, status: 'Doing', sprintNumber: 2 },
            { id: 204, description: 'بخش تیکتینگ', dueDate: '2024-07-01', priority: 'High', assignedToId: null, status: 'To-Do', sprintNumber: 2 },
            { id: 205, description: 'آماده‌سازی برای انتشار', dueDate: '2024-09-15', priority: 'Low', assignedToId: null, status: 'To-Do', sprintNumber: 3 },
        ],
        approvalStatus: 'Approved',
        plannedProgressType: 'continuous',
    },
    {
        id: 105,
        type: 'waterfall',
        name: 'پروژه سدسازی',
        projectManagerId: 2,
        startDate: '2024-08-01',
        endDate: '2026-08-01',
        status: 'Planning',
        owningUnit: 'واحد ساختمان',
        cost: 250000000,
        description: 'احداث سد مخزنی برای تامین آب کشاورزی منطقه.',
        goal: 'ذخیره‌سازی ۵۰ میلیون متر مکعب آب.',
        requirements: 'مطالعات زمین‌شناسی، تملک اراضی، ماشین‌آلات سنگین.',
        calendarId: 1,
        teamMemberIds: [3, 5],
        risks: [
            { id: 305, description: 'شرایط جوی نامساعد', probability: 'Medium', impact: 'High', responsePlan: 'برنامه ریزی مجدد فعالیت ها', assignedTo: 'مدیر سایت' }
        ],
        statusUpdates: [
            { id: 405, description: 'نتایج مطالعات زمین شناسی دریافت شد.', date: '2024-08-20' }
        ],
        documents: [
            { id: 505, name: 'گزارش مطالعات زمین شناسی.pdf', description: 'گزارش نهایی مشاور', type: 'Report' }
        ],
        schedule: [
            { id: '105-1', name: 'فاز مطالعات', duration: 0, prerequisiteId: null, weight: 30, assignedToId: null, actualProgress: 0, parentId: null },
            { id: '105-1-1', name: 'مطالعات تکمیلی', duration: 60, prerequisiteId: null, weight: 30, assignedToId: 3, actualProgress: 0, parentId: '105-1' },
            { id: '105-2', name: 'فاز اجرایی', duration: 0, prerequisiteId: null, weight: 70, assignedToId: null, actualProgress: 0, parentId: null },
            { id: '105-2-1', name: 'اجرای بدنه سد', duration: 300, prerequisiteId: '105-1-1', weight: 70, assignedToId: 5, actualProgress: 0, parentId: '105-2' },
        ],
        kanbanTasks: [],
        approvalStatus: 'Approved',
        plannedProgressType: 'continuous',
    },
    {
        id: 106,
        type: 'waterfall',
        name: 'احداث راه آهن شمال-جنوب',
        projectManagerId: 4,
        startDate: '2024-09-10',
        endDate: '2027-03-15',
        status: 'In Progress',
        owningUnit: 'واحد اجرایی',
        cost: 800000000,
        description: 'تکمیل قطعه پایانی راه آهن سراسری از بندرعباس.',
        goal: 'اتصال ریلی بندر به شبکه سراسری کشور.',
        requirements: 'ریل، تراورس، ماشین‌آلات زیرسازی.',
        calendarId: 1,
        teamMemberIds: [3],
        risks: [
            { id: 306, description: 'معارضین محلی در مسیر پروژه', probability: 'Low', impact: 'High', responsePlan: 'مذاکره با مقامات محلی و مالکین', assignedTo: 'تیم حقوقی' }
        ],
        statusUpdates: [
            { id: 406, description: 'تجهیز کارگاه انجام شد.', date: '2024-09-25' }
        ],
        documents: [],
        schedule: [
            { id: '106-1', name: 'زیرسازی', duration: 250, prerequisiteId: null, weight: 50, assignedToId: 3, actualProgress: 15, parentId: null },
            { id: '106-2', name: 'روسازی', duration: 200, prerequisiteId: '106-1', weight: 50, assignedToId: 3, actualProgress: 0, parentId: null }
        ],
        kanbanTasks: [],
        approvalStatus: 'Approved',
        plannedProgressType: 'continuous',
    },
];

export const initialStrategies: Strategy[] = [
    { id: 's1', name: 'افزایش سهم بازار', description: 'افزایش سهم بازار در صنایع کلیدی', weight: 60, parentId: null },
    { id: 's1-1', name: 'ورود به بازارهای جدید', description: 'ورود به بازارهای صادراتی منطقه', weight: 20, parentId: 's1' },
    { id: 's1-2', name: 'افزایش فروش در بازارهای فعلی', description: 'افزایش ۳۰ درصدی فروش محصولات فعلی', weight: 40, parentId: 's1' },
    { id: 's2', name: 'نوآوری در محصول', description: 'ارائه محصولات و خدمات جدید', weight: 40, parentId: null },
];

export const initialAlignments: ProjectStrategyAlignment[] = [
    { projectId: 102, strategyId: 's1-2', level: 'High' },
    { projectId: 104, strategyId: 's2', level: 'High' },
    { projectId: 101, strategyId: 's1-2', level: 'Medium' },
];

export const initialKnowledgeDocuments: KnowledgeDocument[] = [
    { id: 1, name: 'راهنمای مدیریت پروژه PMBOK', description: 'کتاب راهنمای استاندارد مدیریت پروژه', type: 'Book' },
    { id: 2, name: 'نرم‌افزار Primavera P6', description: 'نرم‌افزار تخصصی کنترل پروژه', type: 'Software' },
];

export const initialActions: ActionItem[] = [
    {
        id: 1,
        title: 'برگزاری دوره آموزشی مدیریت ریسک',
        description: 'برگزاری یک دوره آموزشی دو روزه برای مدیران پروژه و تیم‌هایشان.',
        responsibleUserId: 2,
        approverId: 1,
        status: 'Planning',
        calendarId: 1,
        startDate: '2024-09-01',
        endDate: '2024-09-15',
        owningUnit: 'واحد انفورماتیک'
    },
    {
        id: 2,
        title: 'بازبینی و تایید نهایی نقشه‌های فاز ۲',
        description: 'جلسه بازبینی نهایی نقشه‌های معماری و سازه فاز دوم ساختمان مرکزی و اخذ تاییدیه از کمیته فنی.',
        responsibleUserId: 3,
        approverId: 2,
        status: 'In Progress',
        calendarId: 1,
        startDate: '2024-07-20',
        endDate: '2024-07-25',
        owningUnit: 'واحد ساختمان',
        projectId: 101
    },
    {
        id: 3,
        title: 'به‌روزرسانی دستورالعمل‌های ایمنی',
        description: 'مرور و به‌روزرسانی کلیه دستورالعمل‌های ایمنی کارگاه‌های ساختمانی بر اساس آخرین استانداردها.',
        responsibleUserId: 4,
        approverId: 1,
        status: 'Planning',
        calendarId: 1,
        startDate: '2024-10-01',
        endDate: '2024-10-30',
        owningUnit: 'واحد اجرایی'
    },
    {
        id: 4,
        title: 'برگزاری جلسه دمو اپلیکیشن',
        description: 'برگزاری جلسه نمایش نسخه اولیه اپلیکیشن خدمات مشتریان برای سهامداران اصلی و دریافت بازخورد.',
        responsibleUserId: 5,
        approverId: 4,
        status: 'Completed',
        calendarId: 1,
        startDate: '2024-06-20',
        endDate: '2024-06-22',
        owningUnit: 'واحد انفورماتیک',
        projectId: 104
    }
];