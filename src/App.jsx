import { useEffect, useMemo, useRef, useState } from "react";
import { Link, NavLink, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import {
  Bell,
  BookOpenCheck,
  BriefcaseBusiness,
  CalendarDays,
  CreditCard,
  Download,
  FileBarChart2,
  LayoutDashboard,
  LockKeyhole,
  LogOut,
  Menu,
  Receipt,
  ShieldCheck,
  Sparkles,
  Users
} from "lucide-react";
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip
} from "chart.js";
import { Bar, Line } from "react-chartjs-2";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import {
  AboutPage,
  AdmissionPage,
  ChairmanMessagePage,
  ContactPage,
  FacultiesPage,
  GalleryPage,
  NewsEventsPage,
  NoticesPage,
  PrincipalMessagePage,
  PublicHomePage
} from "./PublicSite";
import WebsiteCmsPage from "./WebsiteCmsPage";
import StudentManagementPage, { syncStudentFinanceState } from "./StudentManagementPage";
import { defaultSiteContent } from "./siteContent";
import { isSupabaseConfigured } from "./supabaseClient";
import { createAdmissionSubmission, createContactMessage, loadSupabaseBackend, saveAppDataToSupabase, saveSiteContentToSupabase } from "./supabaseTablesBackend";

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, Tooltip, Legend);

const SESSION_KEY = "smartschool-session-v1";
const today = new Date().toISOString().slice(0, 10);
const classes = [
  { name: "Grade 6", sections: ["A", "B"] },
  { name: "Grade 7", sections: ["A", "B"] },
  { name: "Grade 8", sections: ["A"] },
  { name: "Grade 9", sections: ["A", "B"] }
];

function seed() {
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
    auditTrail: [{ id: "AUD-1", actor: "System", module: "Security", action: "Seed data initialized", timestamp: new Date().toISOString() }]
  };
}

function loadState() {
  return syncStudentFinanceState(seed());
}

function exportExcel(rows, fileName) {
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Report");
  XLSX.writeFile(wb, `${fileName}.xlsx`);
}

function exportPdf(headers, rows, fileName, title) {
  const doc = new jsPDF();
  doc.text(title, 14, 16);
  autoTable(doc, { startY: 24, head: [headers], body: rows, styles: { fontSize: 9 } });
  doc.save(`${fileName}.pdf`);
}

function exportCsv(rows, fileName) {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const csv = [headers.join(","), ...rows.map((row) => headers.map((h) => `"${String(row[h] ?? "").replaceAll('"', '""')}"`).join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${fileName}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

function metrics(data) {
  const studentPresent = data.studentAttendance.filter((x) => x.status === "Present").length;
  const staffPresent = data.staffAttendance.filter((x) => x.status === "Present").length;
  const pendingLeaves = data.leaves.filter((x) => x.status === "Pending").length;
  const collected = data.payments.reduce((sum, x) => sum + x.amountPaid, 0);
  const outstanding = data.payments.reduce((sum, x) => sum + (x.amountDue - x.amountPaid), 0);
  return [
    { label: "Student Attendance", value: `${studentPresent}/${data.students.length}`, tone: "primary" },
    { label: "Staff Attendance", value: `${staffPresent}/${data.staff.length}`, tone: "teal" },
    { label: "Pending Leave Requests", value: pendingLeaves, tone: "amber" },
    { label: "Collected Fees", value: `BDT ${collected.toLocaleString()}`, tone: "green" },
    { label: "Outstanding Fees", value: `BDT ${outstanding.toLocaleString()}`, tone: "rose" }
  ];
}

function Protected({ role, roles, children }) {
  return roles.includes(role) ? children : <Navigate to="/dashboard" replace />;
}

function ReportCard({ title, description, onExcel, onPdf }) {
  return (
    <div className="quick-link-card">
      <FileBarChart2 size={18} />
      <strong>{title}</strong>
      <p>{description}</p>
      <div className="button-row">
        <button type="button" className="secondary-button" onClick={onExcel}>Excel</button>
        <button type="button" className="secondary-button" onClick={onPdf}>PDF</button>
      </div>
    </div>
  );
}
export default function App() {
  const [data, setData] = useState(loadState);
  const [session, setSession] = useState(() => {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  });
  const [siteContent, setSiteContent] = useState(() => defaultSiteContent);
  const [contactMessages, setContactMessages] = useState([]);
  const [admissionSubmissions, setAdmissionSubmissions] = useState([]);
  const remoteHydratedRef = useRef(false);
  const skipNextDataRemoteSaveRef = useRef(false);
  const skipNextSiteRemoteSaveRef = useRef(false);

  useEffect(() => {
    let active = true;

    async function hydrateRemote() {
      const backend = await loadSupabaseBackend(data);
      if (!active) return;

      if (backend.hasAppData) {
        skipNextDataRemoteSaveRef.current = true;
        setData(syncStudentFinanceState(backend.data));
      } else if (isSupabaseConfigured) {
        saveAppDataToSupabase(syncStudentFinanceState(data));
      }

      if (backend.hasSiteData) {
        skipNextSiteRemoteSaveRef.current = true;
        setSiteContent(backend.siteContent);
      } else if (isSupabaseConfigured) {
        saveSiteContentToSupabase(siteContent);
      }

      setContactMessages(backend.contactMessages);
      setAdmissionSubmissions(backend.admissionSubmissions);
      remoteHydratedRef.current = true;
    }

    hydrateRemote().catch(() => {
      remoteHydratedRef.current = true;
    });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !remoteHydratedRef.current) return;
    if (skipNextDataRemoteSaveRef.current) {
      skipNextDataRemoteSaveRef.current = false;
      return;
    }

    const timeoutId = window.setTimeout(() => {
      saveAppDataToSupabase(data);
    }, 700);

    return () => window.clearTimeout(timeoutId);
  }, [data]);

  useEffect(() => {
    if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    else localStorage.removeItem(SESSION_KEY);
  }, [session]);

  useEffect(() => {
    if (!isSupabaseConfigured || !remoteHydratedRef.current) return;
    if (skipNextSiteRemoteSaveRef.current) {
      skipNextSiteRemoteSaveRef.current = false;
      return;
    }

    const timeoutId = window.setTimeout(() => {
      saveSiteContentToSupabase(siteContent);
    }, 700);

    return () => window.clearTimeout(timeoutId);
  }, [siteContent]);

  const audit = (actor, action, module) => {
    setData((current) => ({
      ...current,
      auditTrail: [{ id: `AUD-${Date.now()}`, actor, action, module, timestamp: new Date().toISOString() }, ...current.auditTrail]
    }));
  };

  async function handleContactSubmit(entry) {
    const payload = { ...entry, submittedAt: new Date().toISOString() };
    const result = await createContactMessage(payload);
    if (result.error) return { ok: false, message: "We could not save your message to Supabase right now." };
    if (result.data) setContactMessages((current) => [result.data, ...current]);
    return { ok: true, message: "Your message has been saved successfully." };
  }

  async function handleAdmissionSubmit(entry) {
    const payload = { ...entry, submittedAt: new Date().toISOString() };
    const result = await createAdmissionSubmission(payload);
    if (result.error) return { ok: false, message: "We could not save the application to Supabase right now." };
    if (result.data) setAdmissionSubmissions((current) => [result.data, ...current]);
    return { ok: true, message: `Application recorded for ${payload.studentName}.` };
  }

  return (
    <Routes>
      <Route path="/" element={session ? <Navigate to="/dashboard" replace /> : <PublicHomePage siteContent={siteContent} />} />
      <Route path="/about-us" element={session ? <Navigate to="/dashboard" replace /> : <AboutPage siteContent={siteContent} />} />
      <Route path="/chairman-message" element={session ? <Navigate to="/dashboard" replace /> : <ChairmanMessagePage siteContent={siteContent} />} />
      <Route path="/principal-message" element={session ? <Navigate to="/dashboard" replace /> : <PrincipalMessagePage siteContent={siteContent} />} />
      <Route path="/notices" element={session ? <Navigate to="/dashboard" replace /> : <NoticesPage siteContent={siteContent} />} />
      <Route path="/news-events" element={session ? <Navigate to="/dashboard" replace /> : <NewsEventsPage siteContent={siteContent} />} />
      <Route path="/faculties" element={session ? <Navigate to="/dashboard" replace /> : <FacultiesPage siteContent={siteContent} />} />
      <Route path="/gallery" element={session ? <Navigate to="/dashboard" replace /> : <GalleryPage siteContent={siteContent} />} />
      <Route path="/contact-us" element={session ? <Navigate to="/dashboard" replace /> : <ContactPage siteContent={siteContent} onSubmitContact={handleContactSubmit} />} />
      <Route path="/admission" element={session ? <Navigate to="/dashboard" replace /> : <AdmissionPage siteContent={siteContent} recentApplications={admissionSubmissions} onSubmitApplication={handleAdmissionSubmit} />} />
      <Route path="/login" element={session ? <Navigate to="/dashboard" replace /> : <LoginScreen data={data} onLogin={setSession} audit={audit} />} />
      <Route path="/*" element={session ? <Shell data={data} setData={setData} siteContent={siteContent} setSiteContent={setSiteContent} session={session} setSession={setSession} audit={audit} contactMessages={contactMessages} admissionSubmissions={admissionSubmissions} /> : <Navigate to="/" replace />} />
    </Routes>
  );
}

function PublicHome() {
  return (
    <div className="public-page">
      <div className="top-strip">
        <span><Sparkles size={14} /> Breaking News: Admissions open for 2026 academic year</span>
        <span>Helpline: +8801946247247</span>
      </div>

      <header className="public-header">
        <Link to="/" className="public-brand">
          <div className="public-brand-mark">AT</div>
          <div>
            <strong>At-Taqwa School and Tahfeez</strong>
            <p>Cambridge and Islamic Curriculum</p>
          </div>
        </Link>

        <nav className="public-nav">
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#notice">Notice</a>
          <a href="#faculties">Faculties</a>
          <a href="#gallery">Gallery</a>
          <a href="#contact">Contact</a>
        </nav>

        <div className="header-actions">
          <button type="button" className="application-button">Online Application</button>
          <Link to="/login" className="login-link">Login</Link>
          <button type="button" className="menu-button"><Menu size={18} /></button>
        </div>
      </header>

      <main className="landing-shell" id="home">
        <section className="landing-hero">
          <div className="hero-content-block">
            <span className="hero-pill">Assalamu'alaikum</span>
            <h1>Welcome to At-Taqwa School and Tahfeez</h1>
            <p>
              A prestigious institution blending Cambridge excellence with Islamic values, crafted to deliver academic strength,
              character formation, and a nurturing learning environment for every student.
            </p>
            <div className="hero-action-row">
              <button type="button" className="admission-button">Apply for Admission</button>
              <Link to="/login" className="outline-login">Open Login Page</Link>
            </div>
          </div>

          <div className="hero-visual-frame">
            <div className="hero-photo-card">
              <div className="photo-orb orb-one"></div>
              <div className="photo-orb orb-two"></div>
              <div className="photo-copy">
                <span>Faith. Knowledge. Excellence.</span>
                <strong>Modern learning with Islamic guidance</strong>
                <p>SmartSchool portal access for administration, teachers, parents, and students.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="landing-stats">
          <article><strong>5000+</strong><span>Students supported in the PRD target scale</span></article>
          <article><strong>500+</strong><span>Staff readiness across academics and operations</span></article>
          <article><strong>24/7</strong><span>Digital access to updates, reports, and payment history</span></article>
        </section>

        <section className="landing-section-grid">
          <article className="landing-card" id="about">
            <h3>Integrated Education</h3>
            <p>Academic excellence, tahfeez support, and structured discipline in one student journey.</p>
          </article>
          <article className="landing-card" id="notice">
            <h3>Notices & Updates</h3>
            <p>Holiday notices, announcements, and school-wide communication are always visible from the homepage.</p>
          </article>
          <article className="landing-card" id="faculties">
            <h3>Qualified Faculty</h3>
            <p>Teachers, HR, and administrators operate together through the SmartSchool management portal.</p>
          </article>
        </section>
      </main>
    </div>
  );
}

function LoginScreen({ data, onLogin, audit }) {
  const navigate = useNavigate();
  const [username, setUsername] = useState("riad@admin.com");
  const [password, setPassword] = useState("123456");
  const [step, setStep] = useState("login");
  const [pendingUser, setPendingUser] = useState(null);
  const [otp, setOtp] = useState("");
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [error, setError] = useState("");

  function handleLogin(event) {
    event.preventDefault();
    const user = data.users.find((item) => item.username === username && item.password === password);
    if (!user) {
      setError("Invalid email/username or password.");
      return;
    }
    if (user.twoFactorEnabled) {
      const code = String(Math.floor(100000 + Math.random() * 900000));
      setGeneratedOtp(code);
      setPendingUser(user);
      setStep("otp");
      setError("");
      return;
    }
    audit(user.displayName, "Logged in", "Security");
    onLogin(user);
    navigate("/dashboard", { replace: true });
  }

  function handleOtp(event) {
    event.preventDefault();
    if (otp !== generatedOtp) {
      setError("Verification code is incorrect.");
      return;
    }
    audit(pendingUser.displayName, "Completed 2FA login", "Security");
    onLogin(pendingUser);
    navigate("/dashboard", { replace: true });
  }

  return (
    <div className="login-page">
      <div className="login-panel">
        <section className="hero-copy">
          <span className="eyebrow">SmartSchool Management System</span>
          <h1>Secure access for administration, faculty, parents, and students.</h1>
          <p>The login page now opens from the homepage header, while the internal system keeps the attendance, HR, payment, and reporting modules intact.</p>
          <div className="credential-cards">
            {data.users.map((user) => (
              <div key={user.id} className="credential-card">
                <strong>{user.role}</strong>
                <span>{user.username} / {user.password}</span>
              </div>
            ))}
          </div>
          <Link to="/" className="back-home-link">Back to Homepage</Link>
        </section>
        <section className="auth-card">
          <div className="auth-card-header"><LockKeyhole size={18} /><span>{step === "login" ? "Secure Login" : "Two-Factor Verification"}</span></div>
          {step === "login" ? (
            <form onSubmit={handleLogin} className="stack">
              <label>Email or Username<input value={username} onChange={(e) => setUsername(e.target.value)} /></label>
              <label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} /></label>
              {error ? <p className="error-text">{error}</p> : null}
              <button type="submit" className="primary-button">Sign in</button>
            </form>
          ) : (
            <form onSubmit={handleOtp} className="stack">
              <p className="hint-text">Optional 2FA is enabled. Demo verification code: <strong>{generatedOtp}</strong></p>
              <label>Verification code<input value={otp} onChange={(e) => setOtp(e.target.value)} /></label>
              {error ? <p className="error-text">{error}</p> : null}
              <button type="submit" className="primary-button">Verify</button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
function Shell({ data, setData, siteContent, setSiteContent, session, setSession, audit, contactMessages, admissionSubmissions }) {
  const navigate = useNavigate();
  const links = [
    ["/dashboard", "Dashboard", <LayoutDashboard size={18} />],
    ["/attendance", "Attendance", <BookOpenCheck size={18} />],
    ["/hr", "HR", <BriefcaseBusiness size={18} />],
    ["/student-management", "Student Management", <Users size={18} />],
    ["/fees", "Fee Collection", <CreditCard size={18} />],
    ["/reports", "Reports", <FileBarChart2 size={18} />],
    ["/website-cms", "Website CMS", <Sparkles size={18} />],
    ["/security", "Users & Security", <ShieldCheck size={18} />]
  ];

  const visibleLinks = links.filter(([to]) => {
    if (session.role === "Admin") return to !== "/fees";
    if (session.role === "Teacher") return ["/dashboard", "/attendance", "/reports"].includes(to);
    if (session.role === "HR") return ["/dashboard", "/hr", "/reports", "/security"].includes(to);
    if (session.role === "Parent") return ["/dashboard", "/fees", "/reports"].includes(to);
    if (session.role === "Student") return ["/dashboard", "/reports"].includes(to);
    return true;
  });

  function logout() {
    audit(session.displayName, "Logged out", "Security");
    setSession(null);
    navigate("/", { replace: true });
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div>
          <div className="brand"><div className="brand-mark">SS</div><div><strong>SmartSchool</strong><p>Operations Suite</p></div></div>
          <nav className="nav-list">
            {visibleLinks.map(([to, label, icon]) => (
              <NavLink key={to} to={to} end={to === "/dashboard"} className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
                {icon}<span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>
        <div className="sidebar-footer">
          <div className="user-chip"><Users size={16} /><div><strong>{session.displayName}</strong><span>{session.role}</span></div></div>
          <button type="button" className="ghost-button" onClick={logout}><LogOut size={16} />Sign out</button>
        </div>
      </aside>
      <main className="main-panel">
        <header className="topbar">
          <div><h2>Welcome back, {session.displayName}</h2><p>Track academics, staff operations, payment flows, and reporting from one portal.</p></div>
          <div className="notification-pill"><Bell size={16} /><span>{data.notifications.filter((n) => ["Admin", session.role].includes(n.audience)).length} active alerts</span></div>
        </header>
        <Routes>
          <Route path="/dashboard" element={<DashboardPage data={data} role={session.role} />} />
          <Route path="/attendance" element={<Protected role={session.role} roles={["Admin", "Teacher"]}><AttendancePage data={data} setData={setData} session={session} audit={audit} /></Protected>} />
          <Route path="/hr" element={<Protected role={session.role} roles={["Admin", "HR"]}><HrPage data={data} setData={setData} session={session} audit={audit} /></Protected>} />
          <Route path="/student-management" element={<Protected role={session.role} roles={["Admin"]}><StudentManagementPage data={data} setData={setData} session={session} audit={audit} classes={classes} /></Protected>} />
          <Route path="/fees" element={<Protected role={session.role} roles={["Parent"]}><FeesPage data={data} setData={setData} session={session} audit={audit} /></Protected>} />
          <Route path="/reports" element={<ReportsPage data={data} role={session.role} />} />
          <Route path="/security" element={<Protected role={session.role} roles={["Admin", "HR"]}><SecurityPage data={data} setData={setData} audit={audit} /></Protected>} />
          <Route path="/website-cms" element={<Protected role={session.role} roles={["Admin"]}><WebsiteCmsPage siteContent={siteContent} setSiteContent={setSiteContent} contactSubmissions={contactMessages} admissionSubmissions={admissionSubmissions} /></Protected>} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </main>
    </div>
  );
}

function DashboardPage({ data, role }) {
  const summary = metrics(data);
  const attendanceByClass = classes.flatMap((group) => group.sections.map((section) => {
    const rows = data.studentAttendance.filter((item) => item.className === group.name && item.section === section);
    return { label: `${group.name}-${section}`, present: rows.filter((item) => item.status === "Present").length, total: rows.length };
  }));
  const payroll = data.salaries.reduce((acc, item) => ({ gross: acc.gross + item.basicSalary + item.allowances, net: acc.net + item.netSalary }), { gross: 0, net: 0 });
  const feeLabels = data.payments.slice(0, 8).map((item) => item.studentName.split(" ")[0]);
  const roleCopy = {
    Admin: "You have a full cross-functional view of school operations.",
    HR: "Your dashboard emphasizes leave approvals, payroll, and staff attendance.",
    Teacher: "Your dashboard prioritizes classroom attendance and related reports.",
    Parent: "Your dashboard highlights payment history, receipts, and reminders.",
    Student: "Your dashboard provides a concise overview of reports and updates."
  };

  return (
    <div className="page-grid">
      <section className="hero-banner">
        <div>
          <span className="eyebrow">Role-Based Dashboard</span>
          <h1>School operations at a glance</h1>
          <p>{roleCopy[role]}</p>
        </div>
        <div className="hero-badges">
          <span>Analytics-ready</span>
          <span>Exports included</span>
          <span>Audit-aware</span>
        </div>
      </section>
      <section className="metric-grid">
        {summary.map((item) => <article key={item.label} className={`metric-card tone-${item.tone}`}><span>{item.label}</span><strong>{item.value}</strong></article>)}
      </section>
      <section className="panel wide">
        <div className="panel-header"><h3>Attendance Trends by Class</h3><span>Daily classroom visibility</span></div>
        <Line data={{ labels: attendanceByClass.map((x) => x.label), datasets: [{ label: "Present", data: attendanceByClass.map((x) => x.present), borderColor: "#0f766e", backgroundColor: "rgba(15,118,110,0.2)" }, { label: "Total", data: attendanceByClass.map((x) => x.total), borderColor: "#1d4ed8", backgroundColor: "rgba(29,78,216,0.18)" }] }} options={{ plugins: { legend: { position: "bottom" } } }} />
      </section>
      <section className="panel">
        <div className="panel-header"><h3>Salary Summary</h3><span>Monthly payroll snapshot</span></div>
        <Bar data={{ labels: ["Gross Payroll", "Net Payroll"], datasets: [{ label: "Amount", data: [payroll.gross, payroll.net], backgroundColor: ["#f59e0b", "#16a34a"] }] }} options={{ plugins: { legend: { display: false } } }} />
      </section>
      <section className="panel">
        <div className="panel-header"><h3>Fee Collection</h3><span>Paid versus outstanding</span></div>
        <Bar data={{ labels: feeLabels, datasets: [{ label: "Paid", data: data.payments.slice(0, 8).map((x) => x.amountPaid), backgroundColor: "#2563eb" }, { label: "Outstanding", data: data.payments.slice(0, 8).map((x) => x.amountDue - x.amountPaid), backgroundColor: "#ef4444" }] }} options={{ plugins: { legend: { position: "bottom" } } }} />
      </section>
      <section className="panel">
        <div className="panel-header"><h3>Notifications</h3><span>Operational alerts</span></div>
        <div className="alert-list">
          {data.notifications.map((item) => <div key={item.id} className={`alert-item level-${item.level}`}><Bell size={16} /><div><strong>{item.title}</strong><span>{item.audience} audience</span></div></div>)}
        </div>
      </section>
      <section className="panel">
        <div className="panel-header"><h3>Quick Links</h3><span>Main modules from the PRD</span></div>
        <div className="quick-links">
          <div className="quick-link-card"><CalendarDays size={18} /><strong>Mark Attendance</strong><p>Record student and staff attendance by date.</p></div>
          <div className="quick-link-card"><BriefcaseBusiness size={18} /><strong>Approve Leave</strong><p>Review pending HR leave requests.</p></div>
          <div className="quick-link-card"><Receipt size={18} /><strong>Collect Fees</strong><p>Register manual or online payments and generate receipts.</p></div>
        </div>
      </section>
    </div>
  );
}
function AttendancePage({ data, setData, session, audit }) {
  const [selectedClass, setSelectedClass] = useState("Grade 6");
  const [selectedSection, setSelectedSection] = useState("A");
  const [selectedDate, setSelectedDate] = useState(today);
  const [reportType, setReportType] = useState("Daily");

  const rows = useMemo(() => data.studentAttendance.filter((item) => item.className === selectedClass && item.section === selectedSection && item.date === selectedDate), [data.studentAttendance, selectedClass, selectedSection, selectedDate]);

  function setStatus(studentId, status) {
    setData((current) => ({
      ...current,
      studentAttendance: current.studentAttendance.map((item) => item.studentId === studentId && item.date === selectedDate ? { ...item, status } : item)
    }));
    audit(session.displayName, `Marked ${studentId} as ${status}`, "Student Attendance");
  }

  function importCsvFile(file) {
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || "");
      const lines = text.split(/\r?\n/).filter(Boolean);
      const imported = lines.slice(1).map((line, index) => {
        const [studentId, studentName, className, section, status] = line.split(",");
        return { id: `IMP-${Date.now()}-${index}`, date: selectedDate, studentId, studentName, className, section, status };
      });
      setData((current) => ({ ...current, studentAttendance: [...current.studentAttendance.filter((item) => item.date !== selectedDate), ...imported] }));
      audit(session.displayName, `Imported ${imported.length} attendance records`, "Student Attendance");
    };
    reader.readAsText(file);
  }

  const reportRows = data.studentAttendance.filter((item) => reportType === "Daily" ? item.date === selectedDate : reportType === "Monthly" ? item.date.slice(0, 7) === selectedDate.slice(0, 7) : item.date.slice(0, 4) === selectedDate.slice(0, 4)).map((item) => ({ Date: item.date, Student: item.studentName, Class: `${item.className}-${item.section}`, Status: item.status }));

  return (
    <div className="page-grid">
      <section className="panel wide">
        <div className="panel-header"><h3>Student Attendance</h3><span>Daily attendance by class, section, and date</span></div>
        <div className="toolbar">
          <label>Class<select value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)}>{classes.map((item) => <option key={item.name}>{item.name}</option>)}</select></label>
          <label>Section<select value={selectedSection} onChange={(e) => setSelectedSection(e.target.value)}>{(classes.find((item) => item.name === selectedClass)?.sections || []).map((section) => <option key={section}>{section}</option>)}</select></label>
          <label>Date<input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} /></label>
          <label className="file-input">Bulk Import CSV<input type="file" accept=".csv" onChange={(e) => e.target.files?.[0] && importCsvFile(e.target.files[0])} /></label>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Student</th><th>ID</th><th>Status</th></tr></thead>
            <tbody>
              {rows.map((row) => (
                <tr key={`${row.studentId}-${row.date}`}>
                  <td>{row.studentName}</td>
                  <td>{row.studentId}</td>
                  <td><div className="segmented">{["Present", "Absent", "Late"].map((status) => <button key={status} type="button" className={row.status === status ? "segment active" : "segment"} onClick={() => setStatus(row.studentId, status)}>{status}</button>)}</div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="panel">
        <div className="panel-header"><h3>Attendance Reports</h3><span>Daily, monthly, yearly</span></div>
        <label>Report Type<select value={reportType} onChange={(e) => setReportType(e.target.value)}><option>Daily</option><option>Monthly</option><option>Yearly</option></select></label>
        <div className="stack">
          <button type="button" className="secondary-button" onClick={() => exportCsv(reportRows, "student-attendance-report")}><Download size={16} />Export CSV</button>
          <button type="button" className="secondary-button" onClick={() => exportExcel(reportRows, "student-attendance-report")}><Download size={16} />Export Excel</button>
          <button type="button" className="secondary-button" onClick={() => exportPdf(["Date", "Student", "Class", "Status"], reportRows.map((x) => [x.Date, x.Student, x.Class, x.Status]), "student-attendance-report", "Student Attendance Report")}><Download size={16} />Export PDF</button>
        </div>
      </section>
      <section className="panel">
        <div className="panel-header"><h3>Staff Attendance Overview</h3><span>HR daily snapshot</span></div>
        <div className="mini-list">{data.staffAttendance.map((item) => <div key={item.id} className="mini-list-item"><strong>{item.staffName}</strong><span>{item.department}</span><mark className={`status-tag ${item.status.toLowerCase()}`}>{item.status}</mark></div>)}</div>
      </section>
    </div>
  );
}

function HrPage({ data, setData, session, audit }) {
  const [form, setForm] = useState({ staffId: data.staff[0]?.id || "", type: "Casual", from: today, to: today, reason: "" });

  function submitLeave(event) {
    event.preventDefault();
    const staffMember = data.staff.find((item) => item.id === form.staffId);
    if (!staffMember) return;
    const entry = { id: `L-${Date.now()}`, staffId: staffMember.id, staffName: staffMember.name, type: form.type, from: form.from, to: form.to, reason: form.reason, status: "Pending" };
    setData((current) => ({ ...current, leaves: [entry, ...current.leaves] }));
    audit(session.displayName, `Submitted ${form.type} leave for ${staffMember.name}`, "HR");
    setForm((current) => ({ ...current, reason: "" }));
  }

  function updateLeave(id, status) {
    setData((current) => ({ ...current, leaves: current.leaves.map((item) => item.id === id ? { ...item, status } : item) }));
    audit(session.displayName, `Updated leave ${id} to ${status}`, "HR");
  }

  const salaryRows = data.salaries.map((item) => ({ Staff: item.staffName, Month: item.month, Gross: item.basicSalary + item.allowances, Deductions: item.deductions, Net: item.netSalary, Status: item.paidStatus }));

  return (
    <div className="page-grid">
      <section className="panel wide">
        <div className="panel-header"><h3>Leave Management</h3><span>Casual, sick, maternity/paternity, unpaid</span></div>
        <form onSubmit={submitLeave} className="form-grid">
          <label>Staff Member<select value={form.staffId} onChange={(e) => setForm((c) => ({ ...c, staffId: e.target.value }))}>{data.staff.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
          <label>Leave Type<select value={form.type} onChange={(e) => setForm((c) => ({ ...c, type: e.target.value }))}><option>Casual</option><option>Sick</option><option>Maternity/Paternity</option><option>Unpaid</option></select></label>
          <label>From<input type="date" value={form.from} onChange={(e) => setForm((c) => ({ ...c, from: e.target.value }))} /></label>
          <label>To<input type="date" value={form.to} onChange={(e) => setForm((c) => ({ ...c, to: e.target.value }))} /></label>
          <label className="wide-field">Reason<input value={form.reason} onChange={(e) => setForm((c) => ({ ...c, reason: e.target.value }))} /></label>
          <button type="submit" className="primary-button">Submit Leave Request</button>
        </form>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Staff</th><th>Type</th><th>Dates</th><th>Reason</th><th>Status</th></tr></thead>
            <tbody>{data.leaves.map((leave) => <tr key={leave.id}><td>{leave.staffName}</td><td>{leave.type}</td><td>{leave.from} to {leave.to}</td><td>{leave.reason}</td><td><div className="segmented">{["Pending", "Approved", "Rejected"].map((status) => <button key={status} type="button" className={leave.status === status ? "segment active" : "segment"} onClick={() => updateLeave(leave.id, status)}>{status}</button>)}</div></td></tr>)}</tbody>
          </table>
        </div>
      </section>
      <section className="panel">
        <div className="panel-header"><h3>Salary Management</h3><span>Calculations and payslips</span></div>
        <div className="mini-list">{data.salaries.map((item) => <div key={item.id} className="mini-list-item"><strong>{item.staffName}</strong><span>Net salary BDT {item.netSalary.toLocaleString()}</span><mark className={`status-tag ${item.paidStatus.toLowerCase()}`}>{item.paidStatus}</mark></div>)}</div>
        <button type="button" className="secondary-button" onClick={() => exportPdf(["Staff", "Month", "Gross", "Deductions", "Net", "Status"], salaryRows.map((x) => [x.Staff, x.Month, x.Gross, x.Deductions, x.Net, x.Status]), "salary-summary", "Salary Summary")}><Download size={16} />Export Salary Report</button>
      </section>
      <section className="panel">
        <div className="panel-header"><h3>Staff Attendance Tracking</h3><span>Attendance and punctuality</span></div>
        <div className="mini-list">{data.staffAttendance.map((item) => <div key={item.id} className="mini-list-item"><strong>{item.staffName}</strong><span>{item.department}</span><mark className={`status-tag ${item.status.toLowerCase()}`}>{item.status}</mark></div>)}</div>
      </section>
    </div>
  );
}
function FeesPage({ data, setData, session, audit }) {
  const [form, setForm] = useState({ studentId: data.students[0]?.id || "", type: "Tuition", amountPaid: 4500, method: "Manual" });
  const visiblePayments = session.role === "Parent" ? data.payments.filter((item) => ["Farzana Noor", "Rafi Hossain"].includes(item.studentName)) : data.payments;

  function recordPayment(event) {
    event.preventDefault();
    const student = data.students.find((item) => item.id === form.studentId);
    const feeRule = data.feeStructures.find((item) => item.type === form.type) || data.feeStructures[0];
    if (!student || !feeRule) return;
    const amountPaid = Number(form.amountPaid);
    const payment = {
      id: `P-${Date.now()}`,
      receiptNo: `RCPT-2026-${Math.floor(Math.random() * 9000) + 1000}`,
      studentId: student.id,
      studentName: student.name,
      className: student.className,
      type: form.type,
      method: form.method,
      amountDue: feeRule.amount,
      amountPaid,
      dueDate: today,
      paidDate: today,
      status: amountPaid >= feeRule.amount ? "Paid" : "Pending"
    };
    setData((current) => ({ ...current, payments: [payment, ...current.payments] }));
    audit(session.displayName, `Recorded ${form.type} payment for ${student.name}`, "Fee Collection");
  }

  return (
    <div className="page-grid">
      <section className="panel wide">
        <div className="panel-header"><h3>Fee Collection & Payments</h3><span>Manual and online gateway tracking with receipts</span></div>
        {session.role === "Admin" ? (
          <form onSubmit={recordPayment} className="form-grid">
            <label>Student<select value={form.studentId} onChange={(e) => setForm((c) => ({ ...c, studentId: e.target.value }))}>{data.students.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
            <label>Fee Type<select value={form.type} onChange={(e) => setForm((c) => ({ ...c, type: e.target.value }))}>{data.feeStructures.map((item) => <option key={item.id} value={item.type}>{item.type}</option>)}</select></label>
            <label>Method<select value={form.method} onChange={(e) => setForm((c) => ({ ...c, method: e.target.value }))}><option>Manual</option><option>Online Gateway</option></select></label>
            <label>Amount Paid<input type="number" value={form.amountPaid} onChange={(e) => setForm((c) => ({ ...c, amountPaid: e.target.value }))} /></label>
            <button type="submit" className="primary-button">Record Payment</button>
          </form>
        ) : <div className="callout">Parent portal view focuses on linked student payments, receipts, and due alerts.</div>}
        <div className="table-wrap">
          <table>
            <thead><tr><th>Receipt</th><th>Student</th><th>Type</th><th>Paid / Due</th><th>Status</th><th>Receipt</th></tr></thead>
            <tbody>{visiblePayments.map((item) => <tr key={item.id}><td>{item.receiptNo}</td><td>{item.studentName}</td><td>{item.type}</td><td>BDT {item.amountPaid} / BDT {item.amountDue}</td><td><mark className={`status-tag ${item.status.toLowerCase()}`}>{item.status}</mark></td><td><button type="button" className="ghost-button" onClick={() => exportPdf(["Receipt", "Student", "Class", "Type", "Method", "Paid", "Status"], [[item.receiptNo, item.studentName, item.className, item.type, item.method, item.amountPaid, item.status]], item.receiptNo, "Student Payment Receipt")}>Download</button></td></tr>)}</tbody>
          </table>
        </div>
      </section>
      <section className="panel">
        <div className="panel-header"><h3>Fee Structures</h3><span>Tuition, lab, transport, extracurricular</span></div>
        <div className="mini-list">{data.feeStructures.map((item) => <div key={item.id} className="mini-list-item"><strong>{item.type}</strong><span>{item.frequency}</span><mark className="status-tag present">BDT {item.amount}</mark></div>)}</div>
      </section>
      <section className="panel">
        <div className="panel-header"><h3>Pending & Overdue Alerts</h3><span>Upcoming payment reminders</span></div>
        <div className="mini-list">{data.payments.filter((item) => item.status !== "Paid").map((item) => <div key={item.id} className="mini-list-item"><strong>{item.studentName}</strong><span>{item.type}</span><mark className={`status-tag ${item.status.toLowerCase()}`}>{item.status}</mark></div>)}</div>
      </section>
    </div>
  );
}

function ReportsPage({ data, role }) {
  const attendanceRows = data.studentAttendance.map((item) => ({ Date: item.date, Student: item.studentName, Class: `${item.className}-${item.section}`, Status: item.status }));
  const hrRows = data.leaves.map((item) => ({ Staff: item.staffName, Type: item.type, From: item.from, To: item.to, Status: item.status }));
  const feeRows = data.payments.map((item) => ({ Student: item.studentName, Class: item.className, Type: item.type, Paid: item.amountPaid, Due: item.amountDue - item.amountPaid, Status: item.status }));

  return (
    <div className="page-grid">
      <section className="panel wide">
        <div className="panel-header"><h3>Central Reporting Hub</h3><span>Attendance, HR, and fee collection reports</span></div>
        <div className="quick-links three-col">
          <ReportCard title="Attendance Report" description="Student, staff, and class-wise attendance exports." onExcel={() => exportExcel(attendanceRows, "attendance-report")} onPdf={() => exportPdf(["Date", "Student", "Class", "Status"], attendanceRows.map((x) => [x.Date, x.Student, x.Class, x.Status]), "attendance-report", "Attendance Report")} />
          <ReportCard title="HR Report" description="Leave summary, payroll visibility, and staff workflows." onExcel={() => exportExcel(hrRows, "hr-report")} onPdf={() => exportPdf(["Staff", "Type", "From", "To", "Status"], hrRows.map((x) => [x.Staff, x.Type, x.From, x.To, x.Status]), "hr-report", "HR Report")} />
          <ReportCard title="Fee Collection Report" description="Payment performance by student, class, and due balance." onExcel={() => exportExcel(feeRows, "fee-report")} onPdf={() => exportPdf(["Student", "Class", "Type", "Paid", "Due", "Status"], feeRows.map((x) => [x.Student, x.Class, x.Type, x.Paid, x.Due, x.Status]), "fee-report", "Fee Collection Report")} />
        </div>
      </section>
      <section className="panel">
        <div className="panel-header"><h3>Role Visibility</h3><span>Current access context</span></div>
        <div className="mini-list">
          <div className="mini-list-item"><strong>{role}</strong><span>Role-based access is active.</span><mark className="status-tag present">Enabled</mark></div>
          <div className="mini-list-item"><strong>Exports</strong><span>PDF and Excel bundles are available.</span><mark className="status-tag present">Ready</mark></div>
        </div>
      </section>
    </div>
  );
}

function SecurityPage({ data, setData, audit }) {
  function toggleTwoFactor(userId) {
    const target = data.users.find((item) => item.id === userId);
    setData((current) => ({ ...current, users: current.users.map((user) => user.id === userId ? { ...user, twoFactorEnabled: !user.twoFactorEnabled } : user) }));
    if (target) audit("Admin", `Toggled 2FA for ${target.displayName}`, "Security");
  }

  return (
    <div className="page-grid">
      <section className="panel wide">
        <div className="panel-header"><h3>User Management & Security</h3><span>Role-based access and optional 2FA</span></div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>User</th><th>Role</th><th>2FA</th><th>Action</th></tr></thead>
            <tbody>{data.users.map((user) => <tr key={user.id}><td>{user.displayName}</td><td>{user.role}</td><td>{user.twoFactorEnabled ? "Enabled" : "Disabled"}</td><td><button type="button" className="ghost-button" onClick={() => toggleTwoFactor(user.id)}>Toggle 2FA</button></td></tr>)}</tbody>
          </table>
        </div>
      </section>
      <section className="panel wide">
        <div className="panel-header"><h3>Audit Trail</h3><span>Recent security and workflow actions</span></div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Timestamp</th><th>Actor</th><th>Module</th><th>Action</th></tr></thead>
            <tbody>{data.auditTrail.map((row) => <tr key={row.id}><td>{new Date(row.timestamp).toLocaleString()}</td><td>{row.actor}</td><td>{row.module}</td><td>{row.action}</td></tr>)}</tbody>
          </table>
        </div>
      </section>
    </div>
  );
}














