import { defaultSiteContent } from "./siteContent";
import { isSupabaseConfigured, supabase } from "./supabaseClient";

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
    payload: item,
    updated_at: new Date().toISOString()
  };
}

function rowsToPayloadList(rows) {
  return rows.map((row) => row.payload);
}

async function fetchTable(table) {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase
    .from(table)
    .select("id, sort_order, payload")
    .order("sort_order", { ascending: true })
    .order("id", { ascending: true });

  if (error) throw error;
  return data || [];
}

async function replaceTable(table, rows) {
  if (!isSupabaseConfigured || !supabase) return;

  const { error: deleteError } = await supabase.from(table).delete().neq("id", "__never__");
  if (deleteError) throw deleteError;
  if (!rows.length) return;

  const { error } = await supabase.from(table).insert(rows);
  if (error) throw error;
}

function buildSiteTableData(siteContent) {
  return {
    website_settings: Object.entries(SITE_SETTING_ROWS).map(([key, id], index) => ({
      id,
      sort_order: index,
      payload: siteContent[key],
      updated_at: new Date().toISOString()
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
      payload: { value: item },
      updated_at: new Date().toISOString()
    }))
  };
}

function buildAppTableData(data) {
  return {
    app_meta: [{
      id: "app-meta",
      sort_order: 0,
      payload: { studentManagementInitialized: Boolean(data.studentManagementInitialized) },
      updated_at: new Date().toISOString()
    }],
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

function mapSiteContent(tableRows) {
  const settingsMap = Object.fromEntries((tableRows.website_settings || []).map((row) => [row.id, row.payload]));
  return {
    ...defaultSiteContent,
    topStrip: settingsMap[SITE_SETTING_ROWS.topStrip] || defaultSiteContent.topStrip,
    branding: settingsMap[SITE_SETTING_ROWS.branding] || defaultSiteContent.branding,
    hero: settingsMap[SITE_SETTING_ROWS.hero] || defaultSiteContent.hero,
    about: settingsMap[SITE_SETTING_ROWS.about] || defaultSiteContent.about,
    chairman: settingsMap[SITE_SETTING_ROWS.chairman] || defaultSiteContent.chairman,
    principal: settingsMap[SITE_SETTING_ROWS.principal] || defaultSiteContent.principal,
    admission: settingsMap[SITE_SETTING_ROWS.admission] || defaultSiteContent.admission,
    contact: settingsMap[SITE_SETTING_ROWS.contact] || defaultSiteContent.contact,
    footer: settingsMap[SITE_SETTING_ROWS.footer] || defaultSiteContent.footer,
    stats: rowsToPayloadList(tableRows.website_stats || []),
    specialties: rowsToPayloadList(tableRows.website_specialties || []),
    notices: rowsToPayloadList(tableRows.website_notices || []),
    newsEvents: rowsToPayloadList(tableRows.website_news_events || []),
    faculties: rowsToPayloadList(tableRows.website_faculties || []),
    galleryCategories: rowsToPayloadList(tableRows.website_gallery_categories || []),
    galleryItems: rowsToPayloadList(tableRows.website_gallery_items || []),
    adminModules: (tableRows.website_admin_modules || []).map((row) => row.payload.value || row.payload)
  };
}

function mapAppData(tableRows) {
  const appMeta = tableRows.app_meta?.[0]?.payload || {};
  return {
    studentManagementInitialized: Boolean(appMeta.studentManagementInitialized),
    users: rowsToPayloadList(tableRows.app_users || []),
    students: rowsToPayloadList(tableRows.students || []),
    staff: rowsToPayloadList(tableRows.staff || []),
    studentAttendance: rowsToPayloadList(tableRows.student_attendance || []),
    staffAttendance: rowsToPayloadList(tableRows.staff_attendance || []),
    leaves: rowsToPayloadList(tableRows.leave_requests || []),
    salaries: rowsToPayloadList(tableRows.salaries || []),
    feeStructures: rowsToPayloadList(tableRows.fee_structures || []),
    payments: rowsToPayloadList(tableRows.payments || []),
    notifications: rowsToPayloadList(tableRows.notifications || []),
    auditTrail: rowsToPayloadList(tableRows.audit_trail || []),
    invoiceItems: rowsToPayloadList(tableRows.invoice_items || []),
    studentInvoicePlans: rowsToPayloadList(tableRows.student_invoice_plans || []),
    studentInvoices: rowsToPayloadList(tableRows.student_invoices || []),
    feeCollections: rowsToPayloadList(tableRows.fee_collections || [])
  };
}

export async function loadSupabaseBackend(defaultData) {
  if (!isSupabaseConfigured || !supabase) {
    return {
      data: defaultData,
      siteContent: defaultSiteContent,
      contactMessages: [],
      admissionSubmissions: [],
      hasAppData: false,
      hasSiteData: false
    };
  }

  const tableNames = [...SITE_TABLES, ...APP_TABLES];
  const tableResults = await Promise.all(tableNames.map(async (table) => [table, await fetchTable(table)]));
  const tableMap = Object.fromEntries(tableResults);

  const hasSiteData = (tableMap.website_settings || []).length > 0 || (tableMap.website_notices || []).length > 0;
  const hasAppData = (tableMap.app_users || []).length > 0 || (tableMap.students || []).length > 0;

  return {
    data: hasAppData ? mapAppData(tableMap) : defaultData,
    siteContent: hasSiteData ? mapSiteContent(tableMap) : defaultSiteContent,
    contactMessages: rowsToPayloadList(tableMap.contact_messages || []).sort((left, right) => String(right.submittedAt || "").localeCompare(String(left.submittedAt || ""))),
    admissionSubmissions: rowsToPayloadList(tableMap.admission_submissions || []).sort((left, right) => String(right.submittedAt || "").localeCompare(String(left.submittedAt || ""))),
    hasAppData,
    hasSiteData
  };
}

export async function saveAppDataToSupabase(data) {
  if (!isSupabaseConfigured || !supabase) return;
  const tableData = buildAppTableData(data);
  for (const table of APP_TABLES) {
    await replaceTable(table, tableData[table] || []);
  }
}

export async function saveSiteContentToSupabase(siteContent) {
  if (!isSupabaseConfigured || !supabase) return;
  const tableData = buildSiteTableData(siteContent);
  for (const table of Object.keys(tableData)) {
    await replaceTable(table, tableData[table] || []);
  }
}

export async function createContactMessage(entry) {
  if (!isSupabaseConfigured || !supabase) return { data: null, error: null };
  const payload = {
    ...entry,
    id: entry.id || `contact-${Date.now()}`,
    submittedAt: entry.submittedAt || new Date().toISOString()
  };
  const { error } = await supabase.from("contact_messages").upsert({
    id: payload.id,
    sort_order: 0,
    payload,
    updated_at: new Date().toISOString()
  });
  return { data: payload, error };
}

export async function createAdmissionSubmission(entry) {
  if (!isSupabaseConfigured || !supabase) return { data: null, error: null };
  const payload = {
    ...entry,
    id: entry.id || `application-${Date.now()}`,
    submittedAt: entry.submittedAt || new Date().toISOString()
  };
  const { error } = await supabase.from("admission_submissions").upsert({
    id: payload.id,
    sort_order: 0,
    payload,
    updated_at: new Date().toISOString()
  });
  return { data: payload, error };
}


