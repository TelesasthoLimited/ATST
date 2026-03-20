import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";
import { defaultSiteContent } from "../src/siteContent.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const envPath = path.join(rootDir, ".env.local");

const LEGACY_APP_DOCUMENT_ID = "smartschool-state";
const LEGACY_SITE_DOCUMENT_ID = "smartschool-site-content";

const SITE_SETTING_ROWS = {
  topStrip: "top-strip",
  branding: "branding",
  hero: "hero",
  about: "about",
  chairman: "chairman",
  principal: "principal",
  admission: "admission",
  contact: "contact",
  footer: "footer"
};

const APP_TABLES = [
  "app_meta",
  "app_users",
  "students",
  "staff",
  "student_attendance",
  "staff_attendance",
  "leave_requests",
  "salaries",
  "fee_structures",
  "payments",
  "notifications",
  "audit_trail",
  "invoice_items",
  "student_invoice_plans",
  "student_invoices",
  "fee_collections"
];

const SITE_TABLES = [
  "website_settings",
  "website_stats",
  "website_specialties",
  "website_notices",
  "website_news_events",
  "website_faculties",
  "website_gallery_categories",
  "website_gallery_items",
  "website_admin_modules",
  "contact_messages",
  "admission_submissions"
];

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return {};
  return fs
    .readFileSync(filePath, "utf8")
    .split(/\r?\n/)
    .filter(Boolean)
    .filter((line) => !line.trim().startsWith("#"))
    .reduce((accumulator, line) => {
      const separatorIndex = line.indexOf("=");
      if (separatorIndex < 0) return accumulator;
      const key = line.slice(0, separatorIndex).trim();
      let value = line.slice(separatorIndex + 1).trim();
      if ((value.startsWith("'") && value.endsWith("'")) || (value.startsWith('"') && value.endsWith('"'))) {
        value = value.slice(1, -1);
      }
      accumulator[key] = value;
      return accumulator;
    }, {});
}

function slugify(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function buildRow(table, item, index, fallbackPrefix = table) {
  return {
    id: String(item.id || `${fallbackPrefix}-${index + 1}`),
    sort_order: index,
    payload: item
  };
}

function normalizeArray(value, fallback = []) {
  return Array.isArray(value) ? value : fallback;
}

function normalizeSiteContent(source) {
  if (!source || typeof source !== "object") return defaultSiteContent;

  return {
    ...defaultSiteContent,
    ...source,
    topStrip: { ...defaultSiteContent.topStrip, ...(source.topStrip || {}) },
    branding: { ...defaultSiteContent.branding, ...(source.branding || {}) },
    hero: { ...defaultSiteContent.hero, ...(source.hero || {}) },
    about: {
      ...defaultSiteContent.about,
      ...(source.about || {}),
      paragraphs: normalizeArray(source.about?.paragraphs, defaultSiteContent.about.paragraphs),
      bullets: normalizeArray(source.about?.bullets, defaultSiteContent.about.bullets),
      mission: normalizeArray(source.about?.mission, defaultSiteContent.about.mission)
    },
    chairman: {
      ...defaultSiteContent.chairman,
      ...(source.chairman || {}),
      paragraphs: normalizeArray(source.chairman?.paragraphs, defaultSiteContent.chairman.paragraphs)
    },
    principal: {
      ...defaultSiteContent.principal,
      ...(source.principal || {}),
      paragraphs: normalizeArray(source.principal?.paragraphs, defaultSiteContent.principal.paragraphs)
    },
    admission: {
      ...defaultSiteContent.admission,
      ...(source.admission || {}),
      instructions: normalizeArray(source.admission?.instructions, defaultSiteContent.admission.instructions),
      programs: normalizeArray(source.admission?.programs, defaultSiteContent.admission.programs)
    },
    contact: { ...defaultSiteContent.contact, ...(source.contact || {}) },
    footer: { ...defaultSiteContent.footer, ...(source.footer || {}) },
    stats: normalizeArray(source.stats, defaultSiteContent.stats),
    specialties: normalizeArray(source.specialties, defaultSiteContent.specialties),
    notices: normalizeArray(source.notices, defaultSiteContent.notices),
    newsEvents: normalizeArray(source.newsEvents, defaultSiteContent.newsEvents),
    faculties: normalizeArray(source.faculties, defaultSiteContent.faculties),
    galleryCategories: normalizeArray(source.galleryCategories, defaultSiteContent.galleryCategories),
    galleryItems: normalizeArray(source.galleryItems, defaultSiteContent.galleryItems),
    adminModules: normalizeArray(source.adminModules, defaultSiteContent.adminModules)
  };
}

function buildSeedState() {
  const today = new Date().toISOString().slice(0, 10);

  const students = [
    ["S-1001", "Ariana Khan", "Grade 6", "A"],
    ["S-1002", "Nafis Rahman", "Grade 6", "A"],
    ["S-1003", "Tahmid Saha", "Grade 6", "B"],
    ["S-1004", "Farzana Noor", "Grade 7", "A"],
    ["S-1005", "Sadia Akter", "Grade 7", "B"],
    ["S-1006", "Rafi Hossain", "Grade 7", "B"],
    ["S-1007", "Maliha Islam", "Grade 8", "A"],
    ["S-1008", "Sabbir Ahmed", "Grade 8", "A"],
    ["S-1009", "Nadia Chowdhury", "Grade 9", "A"],
    ["S-1010", "Rakin Azad", "Grade 9", "A"],
    ["S-1011", "Tania Basu", "Grade 9", "B"],
    ["S-1012", "Imran Karim", "Grade 9", "B"]
  ].map(([id, name, className, section], index) => ({
    id,
    name,
    className,
    section,
    guardian: `Guardian ${index + 1}`,
    status: "Active"
  }));

  const staff = [
    ["T-2001", "Mina Sultana", "Teacher", 50000],
    ["T-2002", "Hasib Chowdhury", "Teacher", 52000],
    ["T-2003", "Nadia Rahim", "Teacher", 54000],
    ["HR-3001", "Sharmin Akter", "HR", 60000],
    ["HR-3002", "Fahim Khan", "HR", 62000],
    ["A-4001", "Mahmud Alam", "Admin", 70000],
    ["A-4002", "Lamia Zaman", "Accountant", 58000],
    ["A-4003", "Rafiq Hasan", "Support", 38000]
  ].map(([id, name, department, basicSalary], index) => ({
    id,
    name,
    department,
    basicSalary,
    allowances: 8000 + index * 500,
    deductions: 1000 + index * 250,
    status: "Active"
  }));

  const users = [
    { id: "U1", username: "riad@admin.com", password: "123456", role: "Admin", displayName: "Riad", twoFactorEnabled: true },
    { id: "U2", username: "hr", password: "hr123", role: "HR", displayName: "Sharmin Akter", twoFactorEnabled: false },
    { id: "U3", username: "teacher", password: "teacher123", role: "Teacher", displayName: "Mina Sultana", twoFactorEnabled: false },
    { id: "U4", username: "parent", password: "parent123", role: "Parent", displayName: "Guardian 4", twoFactorEnabled: false },
    { id: "U5", username: "student", password: "student123", role: "Student", displayName: "Nafis Rahman", twoFactorEnabled: false }
  ];

  const studentAttendance = students.map((student, index) => ({
    id: `SA-${index + 1}`,
    date: today,
    studentId: student.id,
    studentName: student.name,
    className: student.className,
    section: student.section,
    status: index % 6 === 0 ? "Absent" : index % 5 === 0 ? "Late" : "Present"
  }));

  const staffAttendance = staff.map((item, index) => ({
    id: `STA-${index + 1}`,
    date: today,
    staffId: item.id,
    staffName: item.name,
    department: item.department,
    status: index % 4 === 0 ? "Late" : "Present"
  }));

  const leaves = [
    { id: "L1", staffId: "T-2001", staffName: "Mina Sultana", type: "Casual", from: "2026-03-22", to: "2026-03-23", status: "Pending", reason: "Family function" },
    { id: "L2", staffId: "HR-3001", staffName: "Sharmin Akter", type: "Sick", from: "2026-03-16", to: "2026-03-16", status: "Approved", reason: "Medical appointment" },
    { id: "L3", staffId: "A-4002", staffName: "Lamia Zaman", type: "Maternity/Paternity", from: "2026-04-01", to: "2026-04-30", status: "Pending", reason: "Planned leave" }
  ];

  const salaries = staff.map((item, index) => ({
    id: `SAL-${index + 1}`,
    staffId: item.id,
    staffName: item.name,
    month: "2026-03",
    basicSalary: item.basicSalary,
    allowances: item.allowances,
    deductions: item.deductions,
    netSalary: item.basicSalary + item.allowances - item.deductions,
    paidStatus: index % 3 === 0 ? "Pending" : "Paid"
  }));

  const feeStructures = [
    { id: "F1", type: "Tuition", amount: 4500, frequency: "Monthly" },
    { id: "F2", type: "Lab", amount: 1200, frequency: "Quarterly" },
    { id: "F3", type: "Transport", amount: 1800, frequency: "Monthly" },
    { id: "F4", type: "Extracurricular", amount: 900, frequency: "Monthly" }
  ];

  const payments = students.map((student, index) => {
    const amountDue = 4500 + (index % 3 === 0 ? 1800 : 900);
    const amountPaid = index % 4 === 0 ? amountDue - 1500 : amountDue;
    return {
      id: `P-${index + 1}`,
      receiptNo: `RCPT-2026-${1000 + index}`,
      studentId: student.id,
      studentName: student.name,
      className: student.className,
      type: index % 3 === 0 ? "Tuition + Transport" : "Tuition + Extracurricular",
      method: index % 2 === 0 ? "Online Gateway" : "Manual",
      amountDue,
      amountPaid,
      dueDate: `2026-03-${String(index + 10).padStart(2, "0")}`,
      paidDate: amountPaid === amountDue ? `2026-03-${String(index + 5).padStart(2, "0")}` : "",
      status: amountPaid === amountDue ? "Paid" : index % 2 === 0 ? "Overdue" : "Pending"
    };
  });

  return {
    studentManagementInitialized: false,
    users,
    students,
    staff,
    studentAttendance,
    staffAttendance,
    leaves,
    salaries,
    feeStructures,
    payments,
    notifications: [
      { id: "N1", title: "Attendance review pending", audience: "Admin", level: "warning" },
      { id: "N2", title: "3 leave requests need approval", audience: "HR", level: "info" },
      { id: "N3", title: "5 fee payments overdue this week", audience: "Admin", level: "danger" },
      { id: "N4", title: "Transport fee due tomorrow", audience: "Parent", level: "info" }
    ],
    auditTrail: [
      {
        id: "AUD-1",
        actor: "System",
        module: "Security",
        action: "Seed data initialized",
        timestamp: new Date().toISOString()
      }
    ],
    invoiceItems: [],
    studentInvoicePlans: [],
    studentInvoices: [],
    feeCollections: []
  };
}

function normalizeAppState(source) {
  const fallback = buildSeedState();
  if (!source || typeof source !== "object") return fallback;

  return {
    studentManagementInitialized: Boolean(source.studentManagementInitialized),
    users: normalizeArray(source.users, fallback.users),
    students: normalizeArray(source.students, fallback.students),
    staff: normalizeArray(source.staff, fallback.staff),
    studentAttendance: normalizeArray(source.studentAttendance, fallback.studentAttendance),
    staffAttendance: normalizeArray(source.staffAttendance, fallback.staffAttendance),
    leaves: normalizeArray(source.leaves, fallback.leaves),
    salaries: normalizeArray(source.salaries, fallback.salaries),
    feeStructures: normalizeArray(source.feeStructures, fallback.feeStructures),
    payments: normalizeArray(source.payments, fallback.payments),
    notifications: normalizeArray(source.notifications, fallback.notifications),
    auditTrail: normalizeArray(source.auditTrail, fallback.auditTrail),
    invoiceItems: normalizeArray(source.invoiceItems, []),
    studentInvoicePlans: normalizeArray(source.studentInvoicePlans, []),
    studentInvoices: normalizeArray(source.studentInvoices, []),
    feeCollections: normalizeArray(source.feeCollections, [])
  };
}

function buildSiteTableData(siteContent, existingSubmissions) {
  return {
    website_settings: Object.entries(SITE_SETTING_ROWS).map(([key, id], index) => ({
      id,
      sort_order: index,
      payload: siteContent[key]
    })),
    website_stats: (siteContent.stats || []).map((item, index) => buildRow("website_stats", { ...item, id: item.id || `stat-${index + 1}` }, index, "stat")),
    website_specialties: (siteContent.specialties || []).map((item, index) => buildRow("website_specialties", { ...item, id: item.id || slugify(item.title) || `specialty-${index + 1}` }, index, "specialty")),
    website_notices: (siteContent.notices || []).map((item, index) => buildRow("website_notices", item, index, "notice")),
    website_news_events: (siteContent.newsEvents || []).map((item, index) => buildRow("website_news_events", item, index, "news")),
    website_faculties: (siteContent.faculties || []).map((item, index) => buildRow("website_faculties", { ...item, id: item.id || slugify(item.name) || `faculty-${index + 1}` }, index, "faculty")),
    website_gallery_categories: (siteContent.galleryCategories || []).map((item, index) => buildRow("website_gallery_categories", { ...item, id: item.id || slugify(item.name) || `gallery-category-${index + 1}` }, index, "gallery-category")),
    website_gallery_items: (siteContent.galleryItems || []).map((item, index) => buildRow("website_gallery_items", { ...item, id: item.id || slugify(item.title) || `gallery-item-${index + 1}` }, index, "gallery-item")),
    website_admin_modules: (siteContent.adminModules || []).map((item, index) => ({
      id: slugify(item) || `admin-module-${index + 1}`,
      sort_order: index,
      payload: { value: item }
    })),
    contact_messages: existingSubmissions.contactMessages,
    admission_submissions: existingSubmissions.admissionSubmissions
  };
}

function buildAppTableData(data) {
  return {
    app_meta: [{ id: "app-meta", sort_order: 0, payload: { studentManagementInitialized: Boolean(data.studentManagementInitialized) } }],
    app_users: (data.users || []).map((item, index) => buildRow("app_users", item, index, "user")),
    students: (data.students || []).map((item, index) => buildRow("students", item, index, "student")),
    staff: (data.staff || []).map((item, index) => buildRow("staff", item, index, "staff")),
    student_attendance: (data.studentAttendance || []).map((item, index) => buildRow("student_attendance", item, index, "student-attendance")),
    staff_attendance: (data.staffAttendance || []).map((item, index) => buildRow("staff_attendance", item, index, "staff-attendance")),
    leave_requests: (data.leaves || []).map((item, index) => buildRow("leave_requests", item, index, "leave")),
    salaries: (data.salaries || []).map((item, index) => buildRow("salaries", item, index, "salary")),
    fee_structures: (data.feeStructures || []).map((item, index) => buildRow("fee_structures", item, index, "fee-structure")),
    payments: (data.payments || []).map((item, index) => buildRow("payments", item, index, "payment")),
    notifications: (data.notifications || []).map((item, index) => buildRow("notifications", item, index, "notification")),
    audit_trail: (data.auditTrail || []).map((item, index) => buildRow("audit_trail", item, index, "audit")),
    invoice_items: (data.invoiceItems || []).map((item, index) => buildRow("invoice_items", item, index, "invoice-item")),
    student_invoice_plans: (data.studentInvoicePlans || []).map((item, index) => buildRow("student_invoice_plans", item, index, "student-plan")),
    student_invoices: (data.studentInvoices || []).map((item, index) => buildRow("student_invoices", item, index, "student-invoice")),
    fee_collections: (data.feeCollections || []).map((item, index) => buildRow("fee_collections", item, index, "fee-collection"))
  };
}

async function fetchLegacyDocument(client, id) {
  try {
    const result = await client.query("select payload from public.app_documents where id = $1 limit 1", [id]);
    return result.rows[0]?.payload ?? null;
  } catch (error) {
    if (error && error.code === "42P01") {
      return null;
    }
    throw error;
  }
}

async function fetchExistingRows(client, table) {
  try {
    const result = await client.query(`select id, sort_order, payload from public.${table} order by sort_order asc, id asc`);
    return result.rows || [];
  } catch (error) {
    if (error && error.code === "42P01") {
      return [];
    }
    throw error;
  }
}

async function replaceTable(client, table, rows) {
  await client.query(`delete from public.${table}`);
  for (const row of rows) {
    await client.query(
      `
        insert into public.${table} (id, sort_order, payload, updated_at)
        values ($1, $2, $3::jsonb, timezone('utc', now()))
      `,
      [row.id, row.sort_order, JSON.stringify(row.payload)]
    );
  }
}

async function main() {
  const env = { ...loadEnvFile(envPath), ...process.env };
  const connectionString = env.SUPABASE_DB_URL;

  if (!connectionString) {
    throw new Error("SUPABASE_DB_URL is missing. Add it to .env.local or environment.");
  }

  const client = new pg.Client({
    connectionString,
    ssl: { rejectUnauthorized: false }
  });

  await client.connect();

  const legacyAppState = await fetchLegacyDocument(client, LEGACY_APP_DOCUMENT_ID);
  const legacySiteContent = await fetchLegacyDocument(client, LEGACY_SITE_DOCUMENT_ID);
  const existingContactMessages = await fetchExistingRows(client, "contact_messages");
  const existingAdmissionSubmissions = await fetchExistingRows(client, "admission_submissions");

  const appSource = normalizeAppState(legacyAppState || buildSeedState());
  const siteSource = normalizeSiteContent(legacySiteContent || defaultSiteContent);
  const siteTables = buildSiteTableData(siteSource, {
    contactMessages: existingContactMessages,
    admissionSubmissions: existingAdmissionSubmissions
  });
  const appTables = buildAppTableData(appSource);

  await client.query("begin");

  try {
    for (const table of SITE_TABLES) {
      await replaceTable(client, table, siteTables[table] || []);
    }

    for (const table of APP_TABLES) {
      await replaceTable(client, table, appTables[table] || []);
    }

    await client.query("commit");
  } catch (error) {
    await client.query("rollback");
    throw error;
  } finally {
    await client.end();
  }

  console.log("Supabase table seed completed successfully.");
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
