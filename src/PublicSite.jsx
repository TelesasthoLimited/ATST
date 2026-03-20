import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  Building2,
  Download,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  Send,
  Sparkles
} from "lucide-react";
function TopStrip({ siteContent }) {
  return (
    <div className="top-strip">
      <span><Sparkles size={14} /> Breaking News: {siteContent.topStrip.breakingNews}</span>
      <span>Helpline: {siteContent.topStrip.helpline}</span>
    </div>
  );
}

function HeaderNavLink({ to, children }) {
  return <NavLink to={to} className={({ isActive }) => `header-link ${isActive ? "active" : ""}`}>{children}</NavLink>;
}

function PublicFooter({ siteContent }) {
  return (
    <footer className="public-footer">
      <div className="footer-block quote-block">
        <img src={siteContent.branding.logoUrl} alt="ATST School Logo" className="footer-logo" />
        <p>{siteContent.footer.quote}</p>
        <span>{siteContent.footer.verse}</span>
      </div>
      <div className="footer-block">
        <img src={siteContent.contact.qrUrl} alt="Google location QR" className="footer-qr" />
        <h3>Scan Google Location</h3>
      </div>
      <div className="footer-block contact-footer-block">
        <h3>Contact Us</h3>
        <div><MapPin size={16} /><span>{siteContent.contact.address}</span></div>
        <div><Phone size={16} /><span>{siteContent.contact.phone}</span></div>
        <div><Mail size={16} /><span>{siteContent.contact.email}</span></div>
      </div>
    </footer>
  );
}

function PublicLayout({ siteContent, children }) {
  return (
    <div className="public-page">
      <TopStrip siteContent={siteContent} />
      <header className="public-header refined-header">
        <Link to="/" className="public-brand">
          <img src={siteContent.branding.logoUrl} alt="ATST logo" className="site-logo" />
          <div>
            <strong>{siteContent.branding.name}</strong>
            <p>{siteContent.branding.tagline}</p>
          </div>
        </Link>

        <nav className="public-nav enhanced-nav">
          <HeaderNavLink to="/">Home</HeaderNavLink>
          <details className="nav-dropdown">
            <summary>About</summary>
            <div className="dropdown-panel">
              <Link to="/about-us">About Us</Link>
              <Link to="/chairman-message">Chairman Message</Link>
              <Link to="/principal-message">Principal Message</Link>
            </div>
          </details>
          <details className="nav-dropdown">
            <summary>Notice</summary>
            <div className="dropdown-panel">
              <Link to="/notices">Notices</Link>
              <Link to="/news-events">News & Events</Link>
            </div>
          </details>
          <HeaderNavLink to="/faculties">Faculties</HeaderNavLink>
          <HeaderNavLink to="/gallery">Gallery</HeaderNavLink>
          <HeaderNavLink to="/contact-us">Contact</HeaderNavLink>
        </nav>

        <div className="header-actions">
          <Link to="/admission" className="application-button link-button">Online Application</Link>
          <Link to="/login" className="login-link">Login</Link>
        </div>
      </header>

      <main className="public-content">{children}</main>
      <PublicFooter siteContent={siteContent} />
    </div>
  );
}

function PageHero({ title, subtitle }) {
  return (
    <section className="public-hero-banner">
      <div>
        <span className="eyebrow dark-pill">At-Taqwa Public Portal</span>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
    </section>
  );
}

export function PublicHomePage({ siteContent }) {
  return (
    <PublicLayout siteContent={siteContent}>
      <section className="landing-hero site-inspired-hero">
        <div className="hero-content-block">
          <span className="hero-pill">{siteContent.hero.badge}</span>
          <h1>{siteContent.hero.title}</h1>
          <p>{siteContent.hero.description}</p>
          <div className="hero-action-row">
            <Link to="/admission" className="admission-button link-button">{siteContent.hero.primaryLabel}</Link>
            <Link to="/login" className="outline-login">{siteContent.hero.secondaryLabel}</Link>
          </div>
        </div>
        <div className="hero-visual-frame real-photo-frame">
          <img src={siteContent.hero.imageUrl} alt="ATST students" className="hero-media-image" />
        </div>
      </section>

      <section className="landing-stats">
        {siteContent.stats.map((item) => <article key={item.value}><strong>{item.value}</strong><span>{item.label}</span></article>)}
      </section>

      <section className="feature-grid">
        <article className="content-panel image-panel">
          <img src={siteContent.about.imageUrl} alt="About ATST" className="panel-photo" />
        </article>
        <article className="content-panel">
          <div className="section-header">
            <span className="eyebrow muted-pill">{siteContent.about.title}</span>
            <h2>{siteContent.about.headline}</h2>
          </div>
          {siteContent.about.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          <div className="bullet-stack">
            {siteContent.about.bullets.map((bullet, index) => <div key={bullet}><strong>{String(index + 1).padStart(2, "0")}</strong><span>{bullet}</span></div>)}
          </div>
        </article>
      </section>

      <section className="content-panel wide-panel">
        <div className="section-header">
          <span className="eyebrow muted-pill">Our Specialties</span>
          <h2>Holistic, sustainable growth through age-appropriate thematic learning</h2>
        </div>
        <div className="specialty-grid">
          {siteContent.specialties.map((item) => (
            <article key={item.title} className="specialty-card">
              <img src={item.image} alt={item.title} className="specialty-image" />
              <div>
                <h3>{item.title}</h3>
                <p>{item.copy}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="landing-section-grid">
        <article className="landing-card">
          <h3>{siteContent.chairman.title}</h3>
          <p>{siteContent.chairman.role}</p>
          <Link to="/chairman-message" className="text-link">Read more</Link>
        </article>
        <article className="landing-card">
          <h3>{siteContent.principal.title}</h3>
          <p>{siteContent.principal.role}</p>
          <Link to="/principal-message" className="text-link">Read more</Link>
        </article>
        <article className="landing-card">
          <h3>Prospectus & FAQ</h3>
          <p>Parents can review admissions and course information directly from the public website.</p>
          <a href={siteContent.admission.prospectusPdf} target="_blank" rel="noreferrer" className="text-link">Open prospectus</a>
        </article>
      </section>
    </PublicLayout>
  );
}
export function AboutPage({ siteContent }) {
  return (
    <PublicLayout siteContent={siteContent}>
      <PageHero title={siteContent.about.title} subtitle="A pioneering educational institution cultivating balanced, visionary individuals grounded in Islamic values." />
      <section className="feature-grid">
        <article className="content-panel rich-text">
          {siteContent.about.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          <h3>Our Vision</h3>
          <p>{siteContent.about.vision}</p>
          <h3>Our Mission</h3>
          {siteContent.about.mission.map((item) => <p key={item}>{item}</p>)}
        </article>
        <article className="content-panel image-panel">
          <img src={siteContent.about.imageUrl} alt="About ATST" className="panel-photo" />
        </article>
      </section>
      <section className="landing-section-grid">
        <article className="landing-card"><h3>Taqwa Model of Education</h3><p>Modern pedagogy and Islamic tradition combined through ethical, spiritual, and intellectual development.</p></article>
        <article className="landing-card"><h3>Holistic Development</h3><p>Language fluency, public speaking, time management, emotional growth, and life skills support.</p></article>
        <article className="landing-card"><h3>Family-Centered Learning</h3><p>Programs are designed to reduce home tuition dependence and maximize learning within campus hours.</p></article>
      </section>
    </PublicLayout>
  );
}

function MessagePage({ siteContent, content }) {
  return (
    <PublicLayout siteContent={siteContent}>
      <PageHero title={content.title} subtitle={content.role} />
      <section className="message-layout">
        <article className="content-panel image-panel narrow-image-panel">
          <img src={content.imageUrl} alt={content.name} className="panel-photo" />
          <div className="profile-caption"><strong>{content.name}</strong><span>{content.role}</span></div>
        </article>
        <article className="content-panel rich-text">
          {content.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </article>
      </section>
    </PublicLayout>
  );
}

export function ChairmanMessagePage({ siteContent }) {
  return <MessagePage siteContent={siteContent} content={siteContent.chairman} />;
}

export function PrincipalMessagePage({ siteContent }) {
  return <MessagePage siteContent={siteContent} content={siteContent.principal} />;
}

export function NoticesPage({ siteContent }) {
  return (
    <PublicLayout siteContent={siteContent}>
      <PageHero title="Notice Board" subtitle="Latest notices and public updates from the school." />
      <section className="notice-list">
        {siteContent.notices.map((item) => (
          <article key={item.id} className="content-panel notice-card-large">
            <img src={item.image || siteContent.hero.imageUrl} alt={item.title} className="notice-cover" />
            <div>
              <span className="meta-chip">{item.date}</span>
              <h3>{item.title}</h3>
              <p>{item.summary}</p>
              <div className="meta-row"><span>{item.category}</span><span>{item.topScroll === "Yes" ? "Top scroll enabled" : "Standard item"}</span></div>
            </div>
          </article>
        ))}
      </section>
    </PublicLayout>
  );
}

export function NewsEventsPage({ siteContent }) {
  return (
    <PublicLayout siteContent={siteContent}>
      <PageHero title="News & Events" subtitle="Highlights from student development, campus life, and learning activities." />
      <section className="news-grid">
        {siteContent.newsEvents.map((item) => (
          <article key={item.id} className="landing-card news-card">
            <img src={item.image || siteContent.hero.imageUrl} alt={item.title} className="news-image" />
            <span className="meta-chip">{item.date}</span>
            <h3>{item.title}</h3>
            <p>{item.summary}</p>
          </article>
        ))}
      </section>
    </PublicLayout>
  );
}

export function FacultiesPage({ siteContent }) {
  return (
    <PublicLayout siteContent={siteContent}>
      <PageHero title="Our Distinguished Faculties" subtitle="Meet the dedicated educators and academic leaders serving the ATST community." />
      <section className="faculty-grid">
        {siteContent.faculties.map((member) => (
          <article key={member.name} className="faculty-card">
            <img src={member.image} alt={member.name} className="faculty-photo" />
            <div>
              <h3>{member.name}</h3>
              <p>{member.role}</p>
            </div>
          </article>
        ))}
      </section>
    </PublicLayout>
  );
}

export function GalleryPage({ siteContent }) {
  return (
    <PublicLayout siteContent={siteContent}>
      <PageHero title="Photo Gallery" subtitle="Campus moments, student activities, events, and learning snapshots." />
      <section className="landing-section-grid category-grid">
        {siteContent.galleryCategories.map((category) => (
          <article key={category.name} className="landing-card">
            <h3>{category.name}</h3>
            <p>Category cover: {category.cover}</p>
            <span className="meta-chip">{category.status}</span>
          </article>
        ))}
      </section>
      <section className="gallery-grid">
        {siteContent.galleryItems.map((item) => (
          <article key={`${item.title}-${item.image}`} className="gallery-card">
            <img src={item.image} alt={item.title} className="gallery-photo" />
            <div className="gallery-overlay">
              <span>{item.category}</span>
              <strong>{item.title}</strong>
            </div>
          </article>
        ))}
      </section>
    </PublicLayout>
  );
}
export function ContactPage({ siteContent, onSubmitContact }) {
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [status, setStatus] = useState("");

  async function submit(event) {
    event.preventDefault();
    const result = onSubmitContact ? await onSubmitContact(form) : { ok: true, message: "Your message has been saved successfully." };
    setStatus(result.message);
    if (result.ok) {
      setForm({ name: "", email: "", phone: "", message: "" });
    }
  }

  return (
    <PublicLayout siteContent={siteContent}>
      <PageHero title="Contact Us" subtitle="Reach the school administration, ask questions, or send a message from the site." />
      <section className="contact-grid">
        <article className="content-panel contact-card-stack">
          <div className="info-card"><MapPin size={18} /><div><strong>Address</strong><span>{siteContent.contact.address}</span></div></div>
          <div className="info-card"><Phone size={18} /><div><strong>Phone</strong><span>{siteContent.contact.phone}</span></div></div>
          <div className="info-card"><Mail size={18} /><div><strong>Email</strong><span>{siteContent.contact.email}</span></div></div>
          <div className="info-card"><Building2 size={18} /><div><strong>Website</strong><span>{siteContent.contact.website}</span></div></div>
          <img src={siteContent.contact.qrUrl} alt="Location QR" className="qr-card-image" />
        </article>

        <article className="content-panel">
          <div className="section-header"><h2>Send us a message</h2></div>
          <form onSubmit={submit} className="public-form">
            <label>Your Name<input value={form.name} onChange={(e) => setForm((c) => ({ ...c, name: e.target.value }))} required /></label>
            <label>Email Address<input type="email" value={form.email} onChange={(e) => setForm((c) => ({ ...c, email: e.target.value }))} required /></label>
            <label>Phone Number<input value={form.phone} onChange={(e) => setForm((c) => ({ ...c, phone: e.target.value }))} required /></label>
            <label>Your Message<textarea rows="5" value={form.message} onChange={(e) => setForm((c) => ({ ...c, message: e.target.value }))} required /></label>
            <button type="submit" className="primary-button"><Send size={16} />Send Message</button>
            {status ? <p className="success-banner">{status}</p> : null}
          </form>
        </article>
      </section>
    </PublicLayout>
  );
}

export function AdmissionPage({ siteContent, recentApplications = [], onSubmitApplication }) {
  const [selectedProgram, setSelectedProgram] = useState(siteContent.admission.programs[0]?.level || "");
  const [form, setForm] = useState({ studentName: "", guardianName: "", phone: "", email: "", level: siteContent.admission.programs[0]?.level || "" });
  const [status, setStatus] = useState("");

  async function submit(event) {
    event.preventDefault();
    const result = onSubmitApplication ? await onSubmitApplication(form) : { ok: true, message: `Application recorded for ${form.studentName}.` };
    setStatus(result.message);
    if (result.ok) {
      setForm({ studentName: "", guardianName: "", phone: "", email: "", level: selectedProgram });
    }
  }

  return (
    <PublicLayout siteContent={siteContent}>
      <PageHero title="Admission & Online Application" subtitle="Follow the admission process, download the prospectus, and submit an application from the public site." />
      <section className="application-grid">
        <article className="content-panel">
          <div className="section-header"><h2>Instructions to be followed</h2></div>
          <div className="bullet-stack steps-stack">
            {siteContent.admission.instructions.map((instruction, index) => <div key={instruction}><strong>{index + 1}</strong><span>{instruction}</span></div>)}
          </div>
          <div className="public-button-row">
            <a href={siteContent.admission.prospectusPdf} target="_blank" rel="noreferrer" className="secondary-button link-button"><Download size={16} />Download {siteContent.admission.prospectusTitle}</a>
          </div>
        </article>

        <article className="content-panel">
          <div className="section-header"><h2>Admission Details</h2></div>
          <div className="program-grid">
            {siteContent.admission.programs.map((program) => (
              <button key={program.level} type="button" className={selectedProgram === program.level ? "program-card active" : "program-card"} onClick={() => { setSelectedProgram(program.level); setForm((c) => ({ ...c, level: program.level })); }}>
                <strong>{program.level}</strong>
                <span>{program.seats}</span>
                <p>{program.note}</p>
              </button>
            ))}
          </div>
        </article>
      </section>

      <section className="application-grid">
        <article className="content-panel">
          <div className="section-header"><h2>Apply Now</h2></div>
          <form onSubmit={submit} className="public-form">
            <label>Student Name<input value={form.studentName} onChange={(e) => setForm((c) => ({ ...c, studentName: e.target.value }))} required /></label>
            <label>Guardian Name<input value={form.guardianName} onChange={(e) => setForm((c) => ({ ...c, guardianName: e.target.value }))} required /></label>
            <label>Phone Number<input value={form.phone} onChange={(e) => setForm((c) => ({ ...c, phone: e.target.value }))} required /></label>
            <label>Email Address<input type="email" value={form.email} onChange={(e) => setForm((c) => ({ ...c, email: e.target.value }))} required /></label>
            <label>Desired Class<select value={form.level} onChange={(e) => setForm((c) => ({ ...c, level: e.target.value }))}>{siteContent.admission.programs.map((program) => <option key={program.level}>{program.level}</option>)}</select></label>
            <button type="submit" className="primary-button"><GraduationCap size={16} />Submit Application</button>
            {status ? <p className="success-banner">{status}</p> : null}
          </form>
        </article>

        <article className="content-panel">
          <div className="section-header"><h2>Recent Applications</h2></div>
          <div className="mini-list">
            {recentApplications.length ? recentApplications.map((entry) => (
              <div key={entry.id} className="mini-list-item application-list-item">
                <div><strong>{entry.studentName}</strong><span>{entry.level}</span></div>
                <mark className="status-tag present">Saved</mark>
              </div>
            )) : <p>No applications yet. Submit the form to store the first application in Supabase.</p>}
          </div>
        </article>
      </section>
    </PublicLayout>
  );
}


