import { useEffect, useMemo, useState } from "react";
import { CreditCard, FileSpreadsheet, Plus, Printer, Search, Settings2, Upload, UserPlus, Wallet } from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";

const TODAY = new Date().toISOString().slice(0, 10);
const CURRENT_MONTH = TODAY.slice(0, 7);
const DEFAULT_START_MONTH = `${new Date().getFullYear()}-01`;

export const SHIFT_OPTIONS = ["Morning", "Day"];
export const STUDENT_STATUS_OPTIONS = ["Active", "Inactive", "Graduated"];
export const GENDER_OPTIONS = ["Male", "Female"];
export const QUOTA_OPTIONS = ["General", "Merit", "Sibling", "Staff Child"];
export const QUOTA_TYPE_OPTIONS = ["Regular", "Half Free", "Scholarship"];
const ITEM_FREQUENCIES = ["One Time", "Monthly", "Quarterly"];
const PAYMENT_METHODS = ["Cash", "Bank", "bKash", "Nagad", "Card"];

export const DEFAULT_INVOICE_ITEMS = [
  { id: "FI-100", title: "Admission Fee", refCode: "100", defaultAmount: 12000, frequency: "One Time", active: true },
  { id: "FI-101", title: "Monthly Tuition Fee", refCode: "101", defaultAmount: 4500, frequency: "Monthly", active: true },
  { id: "FI-102", title: "Books & School Supply", refCode: "102", defaultAmount: 3200, frequency: "One Time", active: true },
  { id: "FI-103", title: "Extra Curricular", refCode: "103", defaultAmount: 900, frequency: "Monthly", active: true },
  { id: "FI-104", title: "Exam Fee", refCode: "104", defaultAmount: 1500, frequency: "Quarterly", active: true }
];

const STUDENT_FALLBACKS = [
  { fatherName: "Rakib Khan", motherName: "Tahmina Khan", phone: "01711001001", gender: "Female", presentAddress: "Jatrabari, Dhaka" },
  { fatherName: "Habibur Rahman", motherName: "Sanjida Rahman", phone: "01711001002", gender: "Male", presentAddress: "Shonir Akhra, Dhaka" },
  { fatherName: "Sajal Saha", motherName: "Moumita Saha", phone: "01711001003", gender: "Male", presentAddress: "Demra, Dhaka" },
  { fatherName: "Kamrul Hasan", motherName: "Farhana Hasan", phone: "01711001004", gender: "Female", presentAddress: "Matuail, Dhaka" },
  { fatherName: "Nurul Islam", motherName: "Sharmeen Akter", phone: "01711001005", gender: "Female", presentAddress: "Banasree, Dhaka" },
  { fatherName: "Mahbub Hossain", motherName: "Nusrat Jahan", phone: "01711001006", gender: "Male", presentAddress: "Rampura, Dhaka" },
  { fatherName: "Anwarul Islam", motherName: "Maliha Islam", phone: "01711001007", gender: "Female", presentAddress: "Khilgaon, Dhaka" },
  { fatherName: "Sabbir Ahmed Sr.", motherName: "Rumana Ahmed", phone: "01711001008", gender: "Male", presentAddress: "Mirpur, Dhaka" },
  { fatherName: "Masud Chowdhury", motherName: "Rashida Chowdhury", phone: "01711001009", gender: "Female", presentAddress: "Dhanmondi, Dhaka" },
  { fatherName: "Azad Karim", motherName: "Jerin Karim", phone: "01711001010", gender: "Male", presentAddress: "Uttara, Dhaka" },
  { fatherName: "Subrata Basu", motherName: "Shila Basu", phone: "01711001011", gender: "Female", presentAddress: "Mohammadpur, Dhaka" },
  { fatherName: "Firoz Karim", motherName: "Mita Karim", phone: "01711001012", gender: "Male", presentAddress: "Bashundhara, Dhaka" }
];

function parseAmount(value) {
  const amount = Number(value);
  return Number.isFinite(amount) ? amount : 0;
}

function makeInitials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function makeStudentId(existingStudents = []) {
  const nextNumber = existingStudents.reduce((max, student) => {
    const numeric = Number(String(student.id || "").replace(/\D/g, ""));
    return Number.isFinite(numeric) ? Math.max(max, numeric) : max;
  }, 1000) + 1;
  return `S-${String(nextNumber).padStart(4, "0")}`;
}

function makeRefCode(existingItems = []) {
  const nextNumber = existingItems.reduce((max, item) => {
    const numeric = Number(String(item.refCode || "").replace(/\D/g, ""));
    return Number.isFinite(numeric) ? Math.max(max, numeric) : max;
  }, 104) + 1;
  return String(nextNumber);
}

function toMonthKey(dateValue) {
  return String(dateValue || TODAY).slice(0, 7);
}

function addMonths(monthKey, offset) {
  const [year, month] = monthKey.split("-").map(Number);
  const date = new Date(year, month - 1 + offset, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function monthDiff(startMonth, endMonth) {
  const [startYear, startMonthNumber] = startMonth.split("-").map(Number);
  const [endYear, endMonthNumber] = endMonth.split("-").map(Number);
  return (endYear - startYear) * 12 + (endMonthNumber - startMonthNumber);
}

function listMonthsBetween(startMonth, endMonth) {
  const diff = monthDiff(startMonth, endMonth);
  if (diff < 0) return [];
  return Array.from({ length: diff + 1 }, (_, index) => addMonths(startMonth, index));
}

function issueDateForMonth(monthKey) {
  return `${monthKey}-01`;
}

function dueDateForMonth(monthKey) {
  return `${monthKey}-10`;
}

function formatMonthLabel(monthKey) {
  const [year, month] = monthKey.split("-").map(Number);
  return new Date(year, month - 1, 1).toLocaleString("en-US", { month: "long", year: "numeric" });
}

function toCurrency(value) {
  return `BDT ${parseAmount(value).toLocaleString()}`;
}

function frequencyAppliesToMonth(frequency, startMonth, currentMonth) {
  const diff = monthDiff(startMonth, currentMonth);
  if (diff < 0) return false;
  if (frequency === "One Time") return diff === 0;
  if (frequency === "Quarterly") return diff % 3 === 0;
  return true;
}

function normalizeStudent(student, index) {
  const fallback = STUDENT_FALLBACKS[index % STUDENT_FALLBACKS.length];
  const numericPart = Number(String(student.id || "").replace(/\D/g, "")) || 1000 + index + 1;
  const session = String(student.session || new Date().getFullYear());
  const admissionDate = student.admissionDate || `${session}-01-${String((index % 12) + 5).padStart(2, "0")}`;
  return {
    ...student,
    id: student.id || `S-${numericPart}`,
    session,
    name: student.name || `Student ${index + 1}`,
    roll: String(student.roll || ((index % 30) + 1)).padStart(2, "0"),
    className: student.className || "Grade 6",
    section: student.section || "A",
    shift: student.shift || SHIFT_OPTIONS[index % SHIFT_OPTIONS.length],
    status: student.status || "Active",
    quota: student.quota || QUOTA_OPTIONS[index % QUOTA_OPTIONS.length],
    quotaType: student.quotaType || QUOTA_TYPE_OPTIONS[index % QUOTA_TYPE_OPTIONS.length],
    gender: student.gender || fallback.gender,
    fatherName: student.fatherName || fallback.fatherName,
    motherName: student.motherName || fallback.motherName,
    phone: student.phone || fallback.phone,
    presentAddress: student.presentAddress || fallback.presentAddress,
    admissionDate,
    guardian: student.guardian || student.fatherName || fallback.fatherName,
    photoLabel: student.photoLabel || makeInitials(student.name || `Student ${index + 1}`)
  };
}

function normalizeInvoiceItem(item, index) {
  return {
    id: item.id || `FI-${String(index + 100).padStart(3, "0")}`,
    title: item.title || `Fee Item ${index + 1}`,
    refCode: String(item.refCode || index + 100),
    defaultAmount: parseAmount(item.defaultAmount ?? item.amount),
    frequency: ITEM_FREQUENCIES.includes(item.frequency) ? item.frequency : "Monthly",
    active: item.active ?? true
  };
}

function mergeLegacyFeeStructures(items, feeStructures = []) {
  const titles = new Set(items.map((item) => item.title.toLowerCase()));
  const merged = [...items];
  feeStructures.forEach((structure, index) => {
    const title = String(structure.type || structure.title || "").trim();
    if (!title || titles.has(title.toLowerCase())) return;
    merged.push(normalizeInvoiceItem({
      id: `FI-L-${index + 1}`,
      title,
      refCode: makeRefCode(merged),
      defaultAmount: structure.amount,
      frequency: structure.frequency || "Monthly",
      active: true
    }, merged.length));
    titles.add(title.toLowerCase());
  });
  return merged;
}

function createSeedPlans(students, invoiceItems) {
  const itemByTitle = Object.fromEntries(invoiceItems.map((item) => [item.title, item]));
  return students.map((student, index) => {
    const startMonth = toMonthKey(student.admissionDate || DEFAULT_START_MONTH);
    const itemConfigs = [
      itemByTitle["Admission Fee"] && {
        id: `CFG-${student.id}-100`,
        itemId: itemByTitle["Admission Fee"].id,
        title: itemByTitle["Admission Fee"].title,
        refCode: itemByTitle["Admission Fee"].refCode,
        amount: itemByTitle["Admission Fee"].defaultAmount,
        frequency: "One Time",
        startMonth
      },
      itemByTitle["Monthly Tuition Fee"] && {
        id: `CFG-${student.id}-101`,
        itemId: itemByTitle["Monthly Tuition Fee"].id,
        title: itemByTitle["Monthly Tuition Fee"].title,
        refCode: itemByTitle["Monthly Tuition Fee"].refCode,
        amount: itemByTitle["Monthly Tuition Fee"].defaultAmount + (index % 3) * 250,
        frequency: "Monthly",
        startMonth
      },
      index % 2 === 0 && itemByTitle["Books & School Supply"] && {
        id: `CFG-${student.id}-102`,
        itemId: itemByTitle["Books & School Supply"].id,
        title: itemByTitle["Books & School Supply"].title,
        refCode: itemByTitle["Books & School Supply"].refCode,
        amount: itemByTitle["Books & School Supply"].defaultAmount,
        frequency: "One Time",
        startMonth
      },
      index % 3 !== 0 && itemByTitle["Extra Curricular"] && {
        id: `CFG-${student.id}-103`,
        itemId: itemByTitle["Extra Curricular"].id,
        title: itemByTitle["Extra Curricular"].title,
        refCode: itemByTitle["Extra Curricular"].refCode,
        amount: itemByTitle["Extra Curricular"].defaultAmount,
        frequency: "Monthly",
        startMonth
      },
      ["Grade 8", "Grade 9"].includes(student.className) && itemByTitle["Exam Fee"] && {
        id: `CFG-${student.id}-104`,
        itemId: itemByTitle["Exam Fee"].id,
        title: itemByTitle["Exam Fee"].title,
        refCode: itemByTitle["Exam Fee"].refCode,
        amount: itemByTitle["Exam Fee"].defaultAmount,
        frequency: "Quarterly",
        startMonth
      }
    ].filter(Boolean);

    return {
      id: `PLAN-${student.id}`,
      studentId: student.id,
      title: `${student.name} Fee Plan`,
      startMonth,
      autoGenerateMonthly: true,
      status: "Active",
      itemConfigs
    };
  });
}
function normalizePlan(plan, student, invoiceItems, index) {
  const itemMap = new Map(invoiceItems.map((item) => [item.id, item]));
  const startMonth = plan.startMonth || toMonthKey(student?.admissionDate || DEFAULT_START_MONTH);
  const itemConfigs = (plan.itemConfigs || []).map((config, itemIndex) => {
    const template = itemMap.get(config.itemId) || invoiceItems.find((item) => item.title === config.title);
    return {
      id: config.id || `CFG-${plan.id || student?.id || index}-${itemIndex + 1}`,
      itemId: template?.id || config.itemId || `FI-CUSTOM-${itemIndex + 1}`,
      title: config.title || template?.title || `Fee Item ${itemIndex + 1}`,
      refCode: String(config.refCode || template?.refCode || 200 + itemIndex),
      amount: parseAmount(config.amount ?? template?.defaultAmount),
      frequency: ITEM_FREQUENCIES.includes(config.frequency) ? config.frequency : template?.frequency || "Monthly",
      startMonth: config.startMonth || startMonth
    };
  });

  return {
    ...plan,
    id: plan.id || `PLAN-${student?.id || index}`,
    studentId: plan.studentId || student?.id,
    title: plan.title || `${student?.name || "Student"} Fee Plan`,
    startMonth,
    autoGenerateMonthly: plan.autoGenerateMonthly ?? true,
    status: plan.status || "Active",
    itemConfigs
  };
}

function buildInvoiceItemsForMonth(plan, monthKeyValue, invoiceItems) {
  const itemMap = new Map(invoiceItems.map((item) => [item.id, item]));
  return (plan.itemConfigs || [])
    .filter((config) => frequencyAppliesToMonth(config.frequency, config.startMonth || plan.startMonth, monthKeyValue))
    .map((config) => {
      const template = itemMap.get(config.itemId);
      return {
        itemId: config.itemId,
        title: config.title || template?.title || "Fee Item",
        refCode: config.refCode || template?.refCode || "AUTO",
        amount: parseAmount(config.amount ?? template?.defaultAmount),
        frequency: config.frequency || template?.frequency || "Monthly"
      };
    });
}

function makeInvoiceNumber(studentId, monthKeyValue) {
  const numeric = String(studentId || "").replace(/\D/g, "").slice(-4) || String(Date.now()).slice(-4);
  return `INV-${monthKeyValue.replace("-", "")}-${numeric}`;
}

function normalizeCollection(collection) {
  return {
    ...collection,
    id: collection.id || `COL-${Date.now()}-${Math.round(Math.random() * 1000)}`,
    amount: parseAmount(collection.amount),
    collectionDate: collection.collectionDate || TODAY,
    receiptNo: collection.receiptNo || `RCPT-${new Date().getFullYear()}-${Math.floor(Math.random() * 90000 + 10000)}`,
    method: collection.method || "Cash"
  };
}

function collectionStatus(invoice, amountPaid) {
  if (invoice.totalAmount <= amountPaid) return "Paid";
  if (amountPaid > 0) return "Partial";
  return invoice.dueDate < TODAY ? "Overdue" : "Unpaid";
}

export function syncStudentFinanceState(state) {
  const students = (state.students || []).map(normalizeStudent);
  const baseInvoiceItems = Array.isArray(state.invoiceItems)
    ? state.invoiceItems.map(normalizeInvoiceItem)
    : DEFAULT_INVOICE_ITEMS.map(normalizeInvoiceItem);
  const invoiceItems = mergeLegacyFeeStructures(baseInvoiceItems, state.feeStructures || []);
  const seededPlans = !state.studentManagementInitialized && (!Array.isArray(state.studentInvoicePlans) || state.studentInvoicePlans.length === 0)
    ? createSeedPlans(students, invoiceItems)
    : (state.studentInvoicePlans || []);
  const studentMap = new Map(students.map((student) => [student.id, student]));
  const plans = seededPlans
    .map((plan, index) => normalizePlan(plan, studentMap.get(plan.studentId), invoiceItems, index))
    .filter((plan) => plan.studentId && studentMap.has(plan.studentId));

  const rawInvoices = Array.isArray(state.studentInvoices) ? state.studentInvoices.map((invoice) => ({ ...invoice })) : [];
  const invoiceByKey = new Map(rawInvoices.map((invoice) => [`${invoice.planId || "manual"}:${invoice.month}:${invoice.studentId}`, invoice]));

  plans.forEach((plan) => {
    if (plan.status !== "Active") return;
    const student = studentMap.get(plan.studentId);
    if (!student) return;
    listMonthsBetween(plan.startMonth, CURRENT_MONTH).forEach((monthKeyValue) => {
      const lineItems = buildInvoiceItemsForMonth(plan, monthKeyValue, invoiceItems);
      if (!lineItems.length) return;
      const key = `${plan.id}:${monthKeyValue}:${plan.studentId}`;
      const existing = invoiceByKey.get(key);
      if (existing) {
        if (!Array.isArray(existing.items) || !existing.items.length) {
          existing.items = lineItems;
        }
        existing.invoiceNo = existing.invoiceNo || makeInvoiceNumber(plan.studentId, monthKeyValue);
        existing.issueDate = existing.issueDate || issueDateForMonth(monthKeyValue);
        existing.dueDate = existing.dueDate || dueDateForMonth(monthKeyValue);
      } else {
        const created = {
          id: `INV-${plan.id}-${monthKeyValue}`,
          invoiceNo: makeInvoiceNumber(plan.studentId, monthKeyValue),
          planId: plan.id,
          studentId: plan.studentId,
          studentName: student.name,
          className: student.className,
          section: student.section,
          month: monthKeyValue,
          issueDate: issueDateForMonth(monthKeyValue),
          dueDate: dueDateForMonth(monthKeyValue),
          items: lineItems,
          autoGenerated: monthKeyValue !== plan.startMonth,
          createdAt: new Date().toISOString()
        };
        rawInvoices.push(created);
        invoiceByKey.set(key, created);
      }
    });
  });

  const collections = (state.feeCollections || []).map(normalizeCollection).sort((left, right) => right.collectionDate.localeCompare(left.collectionDate));
  const collectionsByInvoice = collections.reduce((accumulator, collection) => {
    accumulator[collection.invoiceId] = accumulator[collection.invoiceId] || [];
    accumulator[collection.invoiceId].push(collection);
    return accumulator;
  }, {});

  const studentInvoices = rawInvoices
    .filter((invoice) => studentMap.has(invoice.studentId))
    .map((invoice) => {
      const student = studentMap.get(invoice.studentId);
      const items = (invoice.items || []).map((item) => ({
        itemId: item.itemId,
        title: item.title,
        refCode: String(item.refCode || "AUTO"),
        amount: parseAmount(item.amount),
        frequency: item.frequency || "Monthly"
      }));
      const totalAmount = items.reduce((sum, item) => sum + parseAmount(item.amount), 0);
      const invoiceCollections = collectionsByInvoice[invoice.id] || [];
      const amountPaid = invoiceCollections.reduce((sum, collection) => sum + parseAmount(collection.amount), 0);
      const dueAmount = Math.max(totalAmount - amountPaid, 0);
      const latestCollection = invoiceCollections[0];
      return {
        ...invoice,
        invoiceNo: invoice.invoiceNo || makeInvoiceNumber(invoice.studentId, invoice.month || CURRENT_MONTH),
        studentName: student?.name || invoice.studentName,
        className: student?.className || invoice.className,
        section: student?.section || invoice.section,
        month: invoice.month || CURRENT_MONTH,
        issueDate: invoice.issueDate || issueDateForMonth(invoice.month || CURRENT_MONTH),
        dueDate: invoice.dueDate || dueDateForMonth(invoice.month || CURRENT_MONTH),
        items,
        totalAmount,
        amountPaid,
        dueAmount,
        paidDate: latestCollection?.collectionDate || "",
        receiptNo: latestCollection?.receiptNo || invoice.receiptNo || invoice.invoiceNo,
        method: latestCollection?.method || invoice.method || "Invoice",
        status: collectionStatus({ ...invoice, totalAmount, dueDate: invoice.dueDate || dueDateForMonth(invoice.month || CURRENT_MONTH) }, amountPaid)
      };
    })
    .sort((left, right) => {
      if (right.month !== left.month) return right.month.localeCompare(left.month);
      return left.studentName.localeCompare(right.studentName);
    });

  const payments = studentInvoices.map((invoice) => ({
    id: `PAY-${invoice.id}`,
    receiptNo: invoice.receiptNo || invoice.invoiceNo,
    studentId: invoice.studentId,
    studentName: invoice.studentName,
    className: invoice.className,
    type: invoice.items.map((item) => item.title).join(" + "),
    method: invoice.method,
    amountDue: invoice.totalAmount,
    amountPaid: invoice.amountPaid,
    dueDate: invoice.dueDate,
    paidDate: invoice.paidDate,
    status: invoice.status
  }));

  const feeStructures = invoiceItems.map((item) => ({
    id: item.id,
    type: item.title,
    amount: item.defaultAmount,
    frequency: item.frequency
  }));

  return {
    ...state,
    studentManagementInitialized: true,
    students,
    invoiceItems,
    studentInvoicePlans: plans,
    studentInvoices,
    feeCollections: collections,
    payments,
    feeStructures
  };
}

function exportCsv(rows, fileName) {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const csv = [
    headers.join(","),
    ...rows.map((row) => headers.map((header) => `"${String(row[header] ?? "").replaceAll('"', '""')}"`).join(","))
  ].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${fileName}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

function exportExcel(rows, fileName) {
  const sheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, "Report");
  XLSX.writeFile(workbook, `${fileName}.xlsx`);
}

function exportPdf(title, headers, rows, fileName) {
  const doc = new jsPDF();
  doc.text(title, 14, 16);
  autoTable(doc, { startY: 24, head: [headers], body: rows, styles: { fontSize: 8.5 } });
  doc.save(`${fileName}.pdf`);
}

function printTable(title, headers, rows) {
  const popup = window.open("", "_blank", "width=1200,height=900");
  if (!popup) return;
  const headerCells = headers.map((header) => `<th>${header}</th>`).join("");
  const bodyRows = rows.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join("")}</tr>`).join("");
  popup.document.write(`<!doctype html><html><head><title>${title}</title><style>body{font-family:Segoe UI,sans-serif;padding:24px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #d1d5db;padding:8px;text-align:left}h1{font-size:22px}</style></head><body><h1>${title}</h1><table><thead><tr>${headerCells}</tr></thead><tbody>${bodyRows}</tbody></table></body></html>`);
  popup.document.close();
  popup.focus();
  popup.print();
}

function buildAdmissionForm(existingStudents) {
  return {
    id: makeStudentId(existingStudents),
    session: String(new Date().getFullYear()),
    name: "",
    roll: String((existingStudents.length % 30) + 1).padStart(2, "0"),
    className: "Grade 6",
    section: "A",
    shift: "Morning",
    status: "Active",
    quota: "General",
    quotaType: "Regular",
    gender: "Male",
    fatherName: "",
    motherName: "",
    phone: "",
    presentAddress: "",
    admissionDate: TODAY
  };
}

function buildPlanEditor(studentId, invoiceItems, existingPlan, fallbackStartMonth) {
  return {
    studentId,
    startMonth: existingPlan?.startMonth || fallbackStartMonth || CURRENT_MONTH,
    itemRows: invoiceItems.map((item) => {
      const current = existingPlan?.itemConfigs?.find((config) => config.itemId === item.id || config.title === item.title);
      const selectedByDefault = ["Admission Fee", "Monthly Tuition Fee"].includes(item.title);
      return {
        itemId: item.id,
        title: item.title,
        refCode: item.refCode,
        selected: Boolean(current || (item.active && selectedByDefault)),
        amount: String(current?.amount ?? item.defaultAmount),
        frequency: current?.frequency || item.frequency,
        startMonth: current?.startMonth || existingPlan?.startMonth || fallbackStartMonth || CURRENT_MONTH
      };
    })
  };
}

function importRowToStudent(row, existingStudents, index) {
  const normalized = normalizeStudent({
    id: row["Student ID"] || row.studentId || row.ID || row.id || `S-${String(2000 + index).padStart(4, "0")}`,
    session: row.Session || row.session || String(new Date().getFullYear()),
    name: row.Name || row.name || row.Student || row.studentName || `Imported Student ${index + 1}`,
    roll: row.Roll || row.roll || String(index + 1).padStart(2, "0"),
    className: row.Class || row.className || row["Class Name"] || "Grade 6",
    section: row.Section || row.section || "A",
    shift: row.Shift || row.shift || "Morning",
    status: row.Status || row.status || "Active",
    quota: row.Quota || row.quota || "General",
    quotaType: row["Quota Type"] || row.quotaType || "Regular",
    gender: row.Gender || row.gender || "Male",
    fatherName: row["Father Name"] || row.fatherName || "",
    motherName: row["Mother Name"] || row.motherName || "",
    phone: row.Phone || row.phone || "",
    presentAddress: row["Present Address"] || row.presentAddress || row.Address || "",
    admissionDate: row["Admission Date"] || row.admissionDate || TODAY
  }, existingStudents.length + index);
  return normalized;
}
export default function StudentManagementPage({ data, setData, session, audit, classes }) {
  const [activeTab, setActiveTab] = useState("list");
  const [filters, setFilters] = useState({ session: "All", className: "All", section: "All", shift: "All", status: "All", quota: "All", quotaType: "All", gender: "All", search: "" });
  const [selectedStudentId, setSelectedStudentId] = useState(data.students[0]?.id || "");
  const [admissionForm, setAdmissionForm] = useState(() => buildAdmissionForm(data.students));
  const [invoiceItemForm, setInvoiceItemForm] = useState({ title: "", refCode: makeRefCode(data.invoiceItems), defaultAmount: "", frequency: "Monthly" });
  const [planEditor, setPlanEditor] = useState(() => buildPlanEditor(data.students[0]?.id || "", data.invoiceItems, data.studentInvoicePlans?.find((plan) => plan.studentId === data.students[0]?.id), toMonthKey(data.students[0]?.admissionDate || TODAY)));
  const [collectionFilters, setCollectionFilters] = useState({ studentId: "All", status: "All", month: "All", search: "" });
  const [collectionForm, setCollectionForm] = useState({ invoiceId: "", amount: "", method: "Cash", collectionDate: TODAY, note: "" });

  function applyChange(transform, actionText, module = "Student Management") {
    setData((current) => syncStudentFinanceState(transform(current)));
    if (actionText) audit(session.displayName, actionText, module);
  }

  const classOptions = useMemo(() => ["All", ...classes.map((item) => item.name)], [classes]);
  const allSections = useMemo(() => ["All", ...Array.from(new Set(classes.flatMap((item) => item.sections)))], [classes]);
  const dueByStudent = useMemo(() => data.studentInvoices.reduce((accumulator, invoice) => {
    accumulator[invoice.studentId] = (accumulator[invoice.studentId] || 0) + parseAmount(invoice.dueAmount);
    return accumulator;
  }, {}), [data.studentInvoices]);

  const filteredStudents = useMemo(() => data.students.filter((student) => {
    const matchesSearch = !filters.search || [student.id, student.name, student.roll, student.fatherName, student.motherName, student.phone].join(" ").toLowerCase().includes(filters.search.toLowerCase());
    return matchesSearch
      && (filters.session === "All" || student.session === filters.session)
      && (filters.className === "All" || student.className === filters.className)
      && (filters.section === "All" || student.section === filters.section)
      && (filters.shift === "All" || student.shift === filters.shift)
      && (filters.status === "All" || student.status === filters.status)
      && (filters.quota === "All" || student.quota === filters.quota)
      && (filters.quotaType === "All" || student.quotaType === filters.quotaType)
      && (filters.gender === "All" || student.gender === filters.gender);
  }), [data.students, filters]);

  const activePlan = useMemo(() => data.studentInvoicePlans.find((plan) => plan.studentId === selectedStudentId && plan.status === "Active"), [data.studentInvoicePlans, selectedStudentId]);
  const selectedStudent = useMemo(() => data.students.find((student) => student.id === selectedStudentId) || null, [data.students, selectedStudentId]);

  useEffect(() => {
    if (!data.students.length) return;
    if (selectedStudentId && data.students.some((student) => student.id === selectedStudentId)) return;
    setSelectedStudentId(data.students[0].id);
  }, [data.students, selectedStudentId]);

  useEffect(() => {
    if (!selectedStudentId) return;
    const fallbackStartMonth = toMonthKey(selectedStudent?.admissionDate || TODAY);
    setPlanEditor(buildPlanEditor(selectedStudentId, data.invoiceItems, activePlan, fallbackStartMonth));
  }, [selectedStudentId, data.invoiceItems, activePlan, selectedStudent]);

  useEffect(() => {
    setInvoiceItemForm((current) => ({ ...current, refCode: current.refCode || makeRefCode(data.invoiceItems) }));
  }, [data.invoiceItems]);

  const invoiceRows = useMemo(() => data.studentInvoices.filter((invoice) => {
    const matchesSearch = !collectionFilters.search || [invoice.invoiceNo, invoice.studentName, invoice.className, invoice.month].join(" ").toLowerCase().includes(collectionFilters.search.toLowerCase());
    return matchesSearch
      && (collectionFilters.studentId === "All" || invoice.studentId === collectionFilters.studentId)
      && (collectionFilters.status === "All" || invoice.status === collectionFilters.status)
      && (collectionFilters.month === "All" || invoice.month === collectionFilters.month);
  }), [collectionFilters, data.studentInvoices]);

  const outstandingInvoices = useMemo(() => invoiceRows.filter((invoice) => invoice.dueAmount > 0), [invoiceRows]);

  useEffect(() => {
    if (!outstandingInvoices.length) {
      setCollectionForm((current) => ({ ...current, invoiceId: "", amount: "" }));
      return;
    }
    const currentInvoice = outstandingInvoices.find((invoice) => invoice.id === collectionForm.invoiceId);
    if (currentInvoice) return;
    setCollectionForm((current) => ({ ...current, invoiceId: outstandingInvoices[0].id, amount: String(outstandingInvoices[0].dueAmount) }));
  }, [outstandingInvoices, collectionForm.invoiceId]);

  const selectedInvoice = useMemo(() => data.studentInvoices.find((invoice) => invoice.id === collectionForm.invoiceId) || null, [collectionForm.invoiceId, data.studentInvoices]);
  const recentCollections = useMemo(() => (data.feeCollections || []).slice(0, 8), [data.feeCollections]);
  const totalDue = useMemo(() => data.studentInvoices.reduce((sum, invoice) => sum + invoice.dueAmount, 0), [data.studentInvoices]);
  const totalCollected = useMemo(() => data.feeCollections.reduce((sum, collection) => sum + collection.amount, 0), [data.feeCollections]);

  const studentExportRows = filteredStudents.map((student, index) => ({
    "SRL No.": index + 1,
    "Student ID": student.id,
    Session: student.session,
    Photo: student.photoLabel,
    Name: student.name,
    Roll: student.roll,
    Class: student.className,
    Section: student.section,
    Shift: student.shift,
    Gender: student.gender,
    "Due Amount": dueByStudent[student.id] || 0,
    "Father Name": student.fatherName,
    "Mother Name": student.motherName,
    Phone: student.phone
  }));

  function openPlan(studentId) {
    setSelectedStudentId(studentId);
    setActiveTab("plans");
  }

  function openCollections(studentId) {
    setSelectedStudentId(studentId);
    setCollectionFilters((current) => ({ ...current, studentId }));
    setActiveTab("collections");
  }

  function submitAdmission(event) {
    event.preventDefault();
    if (!admissionForm.name.trim()) return;
    const nextStudent = normalizeStudent({ ...admissionForm, id: admissionForm.id || makeStudentId(data.students) }, data.students.length);
    applyChange((current) => ({
      ...current,
      students: [nextStudent, ...current.students]
    }), `Admitted student ${nextStudent.name}`);
    setSelectedStudentId(nextStudent.id);
    setAdmissionForm(buildAdmissionForm([...data.students, nextStudent]));
    setActiveTab("plans");
  }

  async function importStudents(file) {
    if (!file) return;
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: "array" });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(sheet, { defval: "" });
    if (!rows.length) return;
    const importedStudents = rows.map((row, index) => importRowToStudent(row, data.students, index));
    applyChange((current) => ({
      ...current,
      students: [...importedStudents, ...current.students]
    }), `Imported ${importedStudents.length} students from spreadsheet`);
  }

  function submitInvoiceItem(event) {
    event.preventDefault();
    if (!invoiceItemForm.title.trim()) return;
    const nextItem = normalizeInvoiceItem({
      id: `FI-${invoiceItemForm.refCode}`,
      title: invoiceItemForm.title,
      refCode: invoiceItemForm.refCode,
      defaultAmount: invoiceItemForm.defaultAmount,
      frequency: invoiceItemForm.frequency,
      active: true
    }, data.invoiceItems.length);
    applyChange((current) => ({
      ...current,
      invoiceItems: [nextItem, ...current.invoiceItems]
    }), `Created invoice item ${nextItem.title}`, "Invoice Item");
    setInvoiceItemForm({ title: "", refCode: makeRefCode([...data.invoiceItems, nextItem]), defaultAmount: "", frequency: "Monthly" });
  }

  function toggleInvoiceItem(itemId) {
    const target = data.invoiceItems.find((item) => item.id === itemId);
    applyChange((current) => ({
      ...current,
      invoiceItems: current.invoiceItems.map((item) => item.id === itemId ? { ...item, active: !item.active } : item)
    }), `${target?.active ? "Deactivated" : "Activated"} invoice item ${target?.title || itemId}`, "Invoice Item");
  }

  function updatePlanRow(itemId, field, value) {
    setPlanEditor((current) => ({
      ...current,
      itemRows: current.itemRows.map((row) => row.itemId === itemId ? { ...row, [field]: value } : row)
    }));
  }

  function submitPlan(event) {
    event.preventDefault();
    if (!selectedStudentId) return;
    const student = data.students.find((item) => item.id === selectedStudentId);
    const itemConfigs = planEditor.itemRows
      .filter((row) => row.selected)
      .map((row) => ({
        id: `CFG-${selectedStudentId}-${row.itemId}`,
        itemId: row.itemId,
        title: row.title,
        refCode: row.refCode,
        amount: parseAmount(row.amount),
        frequency: row.frequency,
        startMonth: row.startMonth || planEditor.startMonth
      }));
    if (!student || !itemConfigs.length) return;
    const nextPlan = {
      id: activePlan?.id || `PLAN-${selectedStudentId}`,
      studentId: selectedStudentId,
      title: `${student.name} Fee Plan`,
      startMonth: planEditor.startMonth,
      autoGenerateMonthly: true,
      status: "Active",
      itemConfigs
    };
    applyChange((current) => ({
      ...current,
      studentInvoicePlans: [nextPlan, ...current.studentInvoicePlans.filter((plan) => plan.id !== nextPlan.id)]
    }), `Saved invoice plan for ${student.name}`, "Invoice Setup");
    setActiveTab("collections");
    setCollectionFilters((current) => ({ ...current, studentId: selectedStudentId }));
  }

  function submitCollection(event) {
    event.preventDefault();
    if (!selectedInvoice) return;
    const amount = Math.min(parseAmount(collectionForm.amount), selectedInvoice.dueAmount);
    if (amount <= 0) return;
    const collection = {
      id: `COL-${Date.now()}`,
      invoiceId: selectedInvoice.id,
      studentId: selectedInvoice.studentId,
      amount,
      method: collectionForm.method,
      collectionDate: collectionForm.collectionDate,
      note: collectionForm.note,
      receiptNo: `RCPT-${new Date().getFullYear()}-${Math.floor(Math.random() * 90000 + 10000)}`
    };
    applyChange((current) => ({
      ...current,
      feeCollections: [collection, ...current.feeCollections]
    }), `Collected ${toCurrency(amount)} from ${selectedInvoice.studentName}`, "Fee Collection");
    setCollectionForm({
      invoiceId: selectedInvoice.id,
      amount: String(Math.max(selectedInvoice.dueAmount - amount, 0)),
      method: collectionForm.method,
      collectionDate: TODAY,
      note: ""
    });
  }

  const selectedStudentInvoices = useMemo(() => data.studentInvoices.filter((invoice) => invoice.studentId === selectedStudentId), [data.studentInvoices, selectedStudentId]);

  return (
    <div className="page-grid student-page-grid">
      <section className="panel wide student-module-panel">
        <div className="student-module-header">
          <div>
            <h2>Student Management</h2>
            <p>Admission, search, fee item setup, recurring student invoices, and collections in one local admin module.</p>
          </div>
          <div className="student-summary-grid">
            <article><strong>{data.students.length}</strong><span>Total Students</span></article>
            <article><strong>{data.studentInvoicePlans.length}</strong><span>Active Plans</span></article>
            <article><strong>{toCurrency(totalDue)}</strong><span>Total Due</span></article>
            <article><strong>{toCurrency(totalCollected)}</strong><span>Total Collected</span></article>
          </div>
        </div>

        <div className="student-tab-row">
          <button type="button" className={activeTab === "list" ? "segment active" : "segment"} onClick={() => setActiveTab("list")}><Search size={15} /> Student List</button>
          <button type="button" className={activeTab === "admission" ? "segment active" : "segment"} onClick={() => setActiveTab("admission")}><UserPlus size={15} /> Add New</button>
          <button type="button" className={activeTab === "items" ? "segment active" : "segment"} onClick={() => setActiveTab("items")}><Settings2 size={15} /> Invoice Items</button>
          <button type="button" className={activeTab === "plans" ? "segment active" : "segment"} onClick={() => setActiveTab("plans")}><CreditCard size={15} /> Invoice Setup</button>
          <button type="button" className={activeTab === "collections" ? "segment active" : "segment"} onClick={() => setActiveTab("collections")}><Wallet size={15} /> Fee Collection</button>
        </div>

        {activeTab === "list" && (
          <div className="stack student-space-top">
            <div className="student-toolbar-grid admin-student-filters">
              <label>Session<select value={filters.session} onChange={(event) => setFilters((current) => ({ ...current, session: event.target.value }))}><option>All</option>{Array.from(new Set(data.students.map((student) => student.session))).map((sessionValue) => <option key={sessionValue}>{sessionValue}</option>)}</select></label>
              <label>Class<select value={filters.className} onChange={(event) => setFilters((current) => ({ ...current, className: event.target.value }))}>{classOptions.map((option) => <option key={option}>{option}</option>)}</select></label>
              <label>Sections<select value={filters.section} onChange={(event) => setFilters((current) => ({ ...current, section: event.target.value }))}>{allSections.map((option) => <option key={option}>{option}</option>)}</select></label>
              <label>Shift<select value={filters.shift} onChange={(event) => setFilters((current) => ({ ...current, shift: event.target.value }))}><option>All</option>{SHIFT_OPTIONS.map((option) => <option key={option}>{option}</option>)}</select></label>
              <label>Status<select value={filters.status} onChange={(event) => setFilters((current) => ({ ...current, status: event.target.value }))}><option>All</option>{STUDENT_STATUS_OPTIONS.map((option) => <option key={option}>{option}</option>)}</select></label>
              <label>Quota<select value={filters.quota} onChange={(event) => setFilters((current) => ({ ...current, quota: event.target.value }))}><option>All</option>{QUOTA_OPTIONS.map((option) => <option key={option}>{option}</option>)}</select></label>
              <label>Quota Type<select value={filters.quotaType} onChange={(event) => setFilters((current) => ({ ...current, quotaType: event.target.value }))}><option>All</option>{QUOTA_TYPE_OPTIONS.map((option) => <option key={option}>{option}</option>)}</select></label>
              <label>Gender<select value={filters.gender} onChange={(event) => setFilters((current) => ({ ...current, gender: event.target.value }))}><option>All</option>{GENDER_OPTIONS.map((option) => <option key={option}>{option}</option>)}</select></label>
              <label>Student ID/Roll<input value={filters.search} placeholder="Search..." onChange={(event) => setFilters((current) => ({ ...current, search: event.target.value }))} /></label>
            </div>

            <div className="student-list-actions">
              <div className="button-row student-export-buttons">
                <button type="button" className="secondary-button" onClick={() => exportCsv(studentExportRows, "student-list")}><FileSpreadsheet size={16} /> CSV</button>
                <button type="button" className="secondary-button" onClick={() => exportExcel(studentExportRows, "student-list")}><FileSpreadsheet size={16} /> Excel</button>
                <button type="button" className="secondary-button" onClick={() => printTable("Student List", Object.keys(studentExportRows[0] || { "Student ID": "" }), studentExportRows.map((row) => Object.values(row)))}><Printer size={16} /> Print</button>
              </div>
              <div className="button-row student-action-buttons">
                <button type="button" className="primary-button" onClick={() => setActiveTab("admission")}><Plus size={16} /> Add New</button>
                <label className="secondary-button file-button"><Upload size={16} /> Import From Excel<input type="file" accept=".xlsx,.xls,.csv" onChange={(event) => event.target.files?.[0] && importStudents(event.target.files[0])} /></label>
              </div>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>SRL No.</th>
                    <th>Student ID</th>
                    <th>Session</th>
                    <th>Photo</th>
                    <th>Name</th>
                    <th>Roll</th>
                    <th>Class</th>
                    <th>Section</th>
                    <th>Shift</th>
                    <th>Gender</th>
                    <th>Due Amount</th>
                    <th>Father Name</th>
                    <th>Mother Name</th>
                    <th>Phone</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.length ? filteredStudents.map((student, index) => (
                    <tr key={student.id}>
                      <td>{index + 1}</td>
                      <td>{student.id}</td>
                      <td>{student.session}</td>
                      <td><span className="student-photo-pill">{student.photoLabel}</span></td>
                      <td>{student.name}</td>
                      <td>{student.roll}</td>
                      <td>{student.className}</td>
                      <td>{student.section}</td>
                      <td>{student.shift}</td>
                      <td>{student.gender}</td>
                      <td>{toCurrency(dueByStudent[student.id] || 0)}</td>
                      <td>{student.fatherName}</td>
                      <td>{student.motherName}</td>
                      <td>{student.phone}</td>
                      <td>
                        <div className="button-stack-inline">
                          <button type="button" className="ghost-button" onClick={() => openPlan(student.id)}>Invoice</button>
                          <button type="button" className="ghost-button" onClick={() => openCollections(student.id)}>Collect</button>
                        </div>
                      </td>
                    </tr>
                  )) : <tr><td colSpan="15" className="empty-state-cell">No students found for the selected filters.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "admission" && (
          <div className="student-two-column student-space-top">
            <form onSubmit={submitAdmission} className="form-grid panel-section card-surface">
              <div className="panel-header"><h3>Student Admission</h3><span>Create the profile first, then move to invoice setup.</span></div>
              <label>Student ID<input value={admissionForm.id} onChange={(event) => setAdmissionForm((current) => ({ ...current, id: event.target.value }))} /></label>
              <label>Session<input value={admissionForm.session} onChange={(event) => setAdmissionForm((current) => ({ ...current, session: event.target.value }))} /></label>
              <label>Name<input required value={admissionForm.name} onChange={(event) => setAdmissionForm((current) => ({ ...current, name: event.target.value }))} /></label>
              <label>Roll<input value={admissionForm.roll} onChange={(event) => setAdmissionForm((current) => ({ ...current, roll: event.target.value }))} /></label>
              <label>Class<select value={admissionForm.className} onChange={(event) => setAdmissionForm((current) => ({ ...current, className: event.target.value }))}>{classes.map((item) => <option key={item.name}>{item.name}</option>)}</select></label>
              <label>Section<select value={admissionForm.section} onChange={(event) => setAdmissionForm((current) => ({ ...current, section: event.target.value }))}>{(classes.find((item) => item.name === admissionForm.className)?.sections || ["A"]).map((section) => <option key={section}>{section}</option>)}</select></label>
              <label>Shift<select value={admissionForm.shift} onChange={(event) => setAdmissionForm((current) => ({ ...current, shift: event.target.value }))}>{SHIFT_OPTIONS.map((option) => <option key={option}>{option}</option>)}</select></label>
              <label>Status<select value={admissionForm.status} onChange={(event) => setAdmissionForm((current) => ({ ...current, status: event.target.value }))}>{STUDENT_STATUS_OPTIONS.map((option) => <option key={option}>{option}</option>)}</select></label>
              <label>Quota<select value={admissionForm.quota} onChange={(event) => setAdmissionForm((current) => ({ ...current, quota: event.target.value }))}>{QUOTA_OPTIONS.map((option) => <option key={option}>{option}</option>)}</select></label>
              <label>Quota Type<select value={admissionForm.quotaType} onChange={(event) => setAdmissionForm((current) => ({ ...current, quotaType: event.target.value }))}>{QUOTA_TYPE_OPTIONS.map((option) => <option key={option}>{option}</option>)}</select></label>
              <label>Gender<select value={admissionForm.gender} onChange={(event) => setAdmissionForm((current) => ({ ...current, gender: event.target.value }))}>{GENDER_OPTIONS.map((option) => <option key={option}>{option}</option>)}</select></label>
              <label>Admission Date<input type="date" value={admissionForm.admissionDate} onChange={(event) => setAdmissionForm((current) => ({ ...current, admissionDate: event.target.value }))} /></label>
              <label>Father Name<input value={admissionForm.fatherName} onChange={(event) => setAdmissionForm((current) => ({ ...current, fatherName: event.target.value }))} /></label>
              <label>Mother Name<input value={admissionForm.motherName} onChange={(event) => setAdmissionForm((current) => ({ ...current, motherName: event.target.value }))} /></label>
              <label>Phone<input value={admissionForm.phone} onChange={(event) => setAdmissionForm((current) => ({ ...current, phone: event.target.value }))} /></label>
              <label className="wide-field">Present Address<input value={admissionForm.presentAddress} onChange={(event) => setAdmissionForm((current) => ({ ...current, presentAddress: event.target.value }))} /></label>
              <button type="submit" className="primary-button">Save Admission</button>
            </form>

            <div className="stack">
              <section className="panel-section card-surface">
                <div className="panel-header"><h3>Admission Flow</h3><span>Pattern aligned with the live admin module.</span></div>
                <div className="mini-list">
                  <div className="mini-list-item"><strong>1. Student profile</strong><span>Create the student and guardian data first.</span><mark className="status-tag present">Ready</mark></div>
                  <div className="mini-list-item"><strong>2. Invoice setup</strong><span>Choose the fee items and the start month for automatic invoices.</span><mark className="status-tag present">Linked</mark></div>
                  <div className="mini-list-item"><strong>3. Fee collection</strong><span>Collect against the generated invoices and update due balances instantly.</span><mark className="status-tag present">Live</mark></div>
                </div>
              </section>
              <section className="panel-section card-surface">
                <div className="panel-header"><h3>Recent Students</h3><span>Newest admissions in the local app.</span></div>
                <div className="mini-list">{data.students.slice(0, 5).map((student) => <div key={student.id} className="mini-list-item"><strong>{student.name}</strong><span>{student.className} · {student.section}</span><mark className="status-tag present">{student.id}</mark></div>)}</div>
              </section>
            </div>
          </div>
        )}
        {activeTab === "items" && (
          <div className="student-two-column student-space-top">
            <form onSubmit={submitInvoiceItem} className="form-grid panel-section card-surface">
              <div className="panel-header"><h3>Student Fee Item</h3><span>Create dynamic invoice items like admission, tuition, books, exam, and more.</span></div>
              <label>Title<input required value={invoiceItemForm.title} onChange={(event) => setInvoiceItemForm((current) => ({ ...current, title: event.target.value }))} /></label>
              <label>Ref Code<input value={invoiceItemForm.refCode} onChange={(event) => setInvoiceItemForm((current) => ({ ...current, refCode: event.target.value }))} /></label>
              <label>Default Amount<input type="number" value={invoiceItemForm.defaultAmount} onChange={(event) => setInvoiceItemForm((current) => ({ ...current, defaultAmount: event.target.value }))} /></label>
              <label>Frequency<select value={invoiceItemForm.frequency} onChange={(event) => setInvoiceItemForm((current) => ({ ...current, frequency: event.target.value }))}>{ITEM_FREQUENCIES.map((option) => <option key={option}>{option}</option>)}</select></label>
              <button type="submit" className="primary-button">Create Fee Item</button>
            </form>

            <section className="panel-section card-surface">
              <div className="panel-header"><h3>Item List</h3><span>Pattern inspired by `/invoice_item`.</span></div>
              <div className="table-wrap compact-table">
                <table>
                  <thead><tr><th>#</th><th>Title</th><th>Ref Code</th><th>Default Amount</th><th>Frequency</th><th>Status</th><th>Actions</th></tr></thead>
                  <tbody>
                    {data.invoiceItems.map((item, index) => (
                      <tr key={item.id}>
                        <td>{index + 1}</td>
                        <td>{item.title}</td>
                        <td>{item.refCode}</td>
                        <td>{toCurrency(item.defaultAmount)}</td>
                        <td>{item.frequency}</td>
                        <td><mark className={`status-tag ${item.active ? "present" : "inactive"}`}>{item.active ? "Active" : "Inactive"}</mark></td>
                        <td><button type="button" className="ghost-button" onClick={() => toggleInvoiceItem(item.id)}>{item.active ? "Deactivate" : "Activate"}</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {activeTab === "plans" && (
          <div className="student-two-column student-space-top">
            <form onSubmit={submitPlan} className="stack panel-section card-surface">
              <div className="panel-header"><h3>Student Invoice Setup</h3><span>Create the invoice plan once and monthly invoices will generate automatically.</span></div>
              <div className="toolbar student-select-toolbar">
                <label>Student<select value={selectedStudentId} onChange={(event) => setSelectedStudentId(event.target.value)}>{data.students.map((student) => <option key={student.id} value={student.id}>{student.id} · {student.name}</option>)}</select></label>
                <label>Start Month<input type="month" value={planEditor.startMonth} onChange={(event) => setPlanEditor((current) => ({ ...current, startMonth: event.target.value, itemRows: current.itemRows.map((row) => ({ ...row, startMonth: event.target.value })) }))} /></label>
              </div>
              <div className="table-wrap compact-table">
                <table>
                  <thead><tr><th>Use</th><th>Title</th><th>Ref Code</th><th>Amount</th><th>Frequency</th></tr></thead>
                  <tbody>
                    {planEditor.itemRows.map((row) => (
                      <tr key={row.itemId}>
                        <td><input type="checkbox" checked={row.selected} onChange={(event) => updatePlanRow(row.itemId, "selected", event.target.checked)} /></td>
                        <td>{row.title}</td>
                        <td>{row.refCode}</td>
                        <td><input type="number" value={row.amount} onChange={(event) => updatePlanRow(row.itemId, "amount", event.target.value)} /></td>
                        <td><select value={row.frequency} onChange={(event) => updatePlanRow(row.itemId, "frequency", event.target.value)}>{ITEM_FREQUENCIES.map((option) => <option key={option}>{option}</option>)}</select></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <button type="submit" className="primary-button">Save Invoice Plan</button>
            </form>

            <div className="stack">
              <section className="panel-section card-surface">
                <div className="panel-header"><h3>Active Plan</h3><span>{selectedStudent ? selectedStudent.name : "Select a student"}</span></div>
                {activePlan ? (
                  <div className="mini-list">
                    <div className="mini-list-item"><strong>Start Month</strong><span>{formatMonthLabel(activePlan.startMonth)}</span><mark className="status-tag present">Auto</mark></div>
                    {activePlan.itemConfigs.map((config) => <div key={config.id} className="mini-list-item"><strong>{config.title}</strong><span>{config.frequency}</span><mark className="status-tag present">{toCurrency(config.amount)}</mark></div>)}
                  </div>
                ) : <div className="callout">This student does not have an invoice plan yet.</div>}
              </section>
              <section className="panel-section card-surface">
                <div className="panel-header"><h3>Generated Invoices</h3><span>Latest invoices from the saved plan.</span></div>
                <div className="mini-list">{selectedStudentInvoices.slice(0, 6).map((invoice) => <div key={invoice.id} className="mini-list-item"><strong>{invoice.invoiceNo}</strong><span>{formatMonthLabel(invoice.month)}</span><mark className={`status-tag ${invoice.status.toLowerCase()}`}>{toCurrency(invoice.dueAmount)}</mark></div>)}</div>
              </section>
            </div>
          </div>
        )}

        {activeTab === "collections" && (
          <div className="stack student-space-top">
            <div className="student-toolbar-grid collection-filters">
              <label>Student<select value={collectionFilters.studentId} onChange={(event) => setCollectionFilters((current) => ({ ...current, studentId: event.target.value }))}><option value="All">All</option>{data.students.map((student) => <option key={student.id} value={student.id}>{student.id} · {student.name}</option>)}</select></label>
              <label>Status<select value={collectionFilters.status} onChange={(event) => setCollectionFilters((current) => ({ ...current, status: event.target.value }))}><option>All</option><option>Unpaid</option><option>Partial</option><option>Overdue</option><option>Paid</option></select></label>
              <label>Month<select value={collectionFilters.month} onChange={(event) => setCollectionFilters((current) => ({ ...current, month: event.target.value }))}><option>All</option>{Array.from(new Set(data.studentInvoices.map((invoice) => invoice.month))).map((monthValue) => <option key={monthValue}>{monthValue}</option>)}</select></label>
              <label>Search<input value={collectionFilters.search} placeholder="Invoice or student" onChange={(event) => setCollectionFilters((current) => ({ ...current, search: event.target.value }))} /></label>
            </div>

            <div className="student-two-column">
              <section className="panel-section card-surface">
                <div className="panel-header"><h3>Invoice List</h3><span>Pattern inspired by `/invoice` with student invoices first, then collection.</span></div>
                <div className="table-wrap compact-table">
                  <table>
                    <thead><tr><th>Invoice</th><th>Student</th><th>Month</th><th>Total</th><th>Paid</th><th>Due</th><th>Status</th><th>Action</th></tr></thead>
                    <tbody>
                      {invoiceRows.length ? invoiceRows.map((invoice) => (
                        <tr key={invoice.id}>
                          <td>{invoice.invoiceNo}</td>
                          <td>{invoice.studentName}</td>
                          <td>{formatMonthLabel(invoice.month)}</td>
                          <td>{toCurrency(invoice.totalAmount)}</td>
                          <td>{toCurrency(invoice.amountPaid)}</td>
                          <td>{toCurrency(invoice.dueAmount)}</td>
                          <td><mark className={`status-tag ${invoice.status.toLowerCase()}`}>{invoice.status}</mark></td>
                          <td><button type="button" className="ghost-button" onClick={() => setCollectionForm((current) => ({ ...current, invoiceId: invoice.id, amount: String(invoice.dueAmount), note: current.note }))}>Collect</button></td>
                        </tr>
                      )) : <tr><td colSpan="8" className="empty-state-cell">No invoices found for the selected filters.</td></tr>}
                    </tbody>
                  </table>
                </div>
              </section>

              <form onSubmit={submitCollection} className="form-grid panel-section card-surface">
                <div className="panel-header"><h3>Fee Collection</h3><span>Collect against an invoice and update due instantly.</span></div>
                <label>Invoice<select value={collectionForm.invoiceId} onChange={(event) => {
                  const invoice = data.studentInvoices.find((item) => item.id === event.target.value);
                  setCollectionForm((current) => ({ ...current, invoiceId: event.target.value, amount: String(invoice?.dueAmount || "") }));
                }}>{outstandingInvoices.map((invoice) => <option key={invoice.id} value={invoice.id}>{invoice.invoiceNo} · {invoice.studentName} · {formatMonthLabel(invoice.month)}</option>)}</select></label>
                <label>Amount<input type="number" value={collectionForm.amount} onChange={(event) => setCollectionForm((current) => ({ ...current, amount: event.target.value }))} /></label>
                <label>Method<select value={collectionForm.method} onChange={(event) => setCollectionForm((current) => ({ ...current, method: event.target.value }))}>{PAYMENT_METHODS.map((option) => <option key={option}>{option}</option>)}</select></label>
                <label>Collection Date<input type="date" value={collectionForm.collectionDate} onChange={(event) => setCollectionForm((current) => ({ ...current, collectionDate: event.target.value }))} /></label>
                <label className="wide-field">Note<input value={collectionForm.note} onChange={(event) => setCollectionForm((current) => ({ ...current, note: event.target.value }))} /></label>
                {selectedInvoice && <div className="collection-summary-card"><strong>{selectedInvoice.studentName}</strong><span>{selectedInvoice.invoiceNo} · {formatMonthLabel(selectedInvoice.month)}</span><p>Due now: {toCurrency(selectedInvoice.dueAmount)}</p></div>}
                <button type="submit" className="primary-button">Collect Fee</button>
              </form>
            </div>

            <section className="panel-section card-surface">
              <div className="panel-header"><h3>Recent Collections</h3><span>Latest receipt entries from the local admin module.</span></div>
              <div className="table-wrap compact-table">
                <table>
                  <thead><tr><th>Receipt</th><th>Student ID</th><th>Amount</th><th>Method</th><th>Date</th><th>Note</th></tr></thead>
                  <tbody>
                    {recentCollections.length ? recentCollections.map((collection) => (
                      <tr key={collection.id}>
                        <td>{collection.receiptNo}</td>
                        <td>{collection.studentId}</td>
                        <td>{toCurrency(collection.amount)}</td>
                        <td>{collection.method}</td>
                        <td>{collection.collectionDate}</td>
                        <td>{collection.note || "-"}</td>
                      </tr>
                    )) : <tr><td colSpan="6" className="empty-state-cell">No fee collections have been recorded yet.</td></tr>}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}
      </section>
    </div>
  );
}
