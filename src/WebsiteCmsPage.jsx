import { useState } from "react";
import { defaultSiteContent } from "./siteContent";

function SectionHeader({ title, description }) {
  return <div className="panel-header"><div><h3>{title}</h3><span>{description}</span></div></div>;
}

function CollectionEditor({ title, description, items, fields, onChange, createItem }) {
  function updateItem(index, key, value) {
    onChange(items.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item));
  }

  function removeItem(index) {
    onChange(items.filter((_, itemIndex) => itemIndex !== index));
  }

  function addItem() {
    onChange([...items, createItem()]);
  }

  return (
    <section className="panel wide">
      <SectionHeader title={title} description={description} />
      <div className="collection-stack">
        {items.map((item, index) => (
          <div key={`${title}-${index}`} className="collection-card">
            <div className="collection-grid">
              {fields.map((field) => (
                <label key={field.key} className={field.multiline ? "wide-field" : ""}>
                  {field.label}
                  {field.multiline ? (
                    <textarea rows="4" value={item[field.key] ?? ""} onChange={(e) => updateItem(index, field.key, e.target.value)} />
                  ) : (
                    <input value={item[field.key] ?? ""} onChange={(e) => updateItem(index, field.key, e.target.value)} />
                  )}
                </label>
              ))}
            </div>
            <button type="button" className="ghost-button" onClick={() => removeItem(index)}>Remove</button>
          </div>
        ))}
      </div>
      <button type="button" className="secondary-button" onClick={addItem}>Add Item</button>
    </section>
  );
}

export default function WebsiteCmsPage({ siteContent, setSiteContent, contactSubmissions = [], admissionSubmissions = [] }) {
  const [status, setStatus] = useState("");

  function update(path, value) {
    setSiteContent((current) => {
      const next = structuredClone(current);
      let target = next;
      for (let index = 0; index < path.length - 1; index += 1) target = target[path[index]];
      target[path[path.length - 1]] = value;
      return next;
    });
    setStatus("Website content updated. The public pages now use this shared Supabase-backed state.");
  }

  function resetContent() {
    setSiteContent(defaultSiteContent);
    setStatus("Website content reset to the imported live-site seed.");
  }

  return (
    <div className="page-grid">
      <section className="panel wide">
        <SectionHeader title="Website CMS" description="Public homepage and public routes now read from this shared admin-managed website content state." />
        <div className="landing-section-grid cms-module-grid">
          {siteContent.adminModules.map((module) => <article key={module} className="landing-card"><h3>{module}</h3><p>Mapped from the live ATST admin panel you provided access to.</p></article>)}
        </div>
        <div className="button-row">
          <button type="button" className="secondary-button" onClick={resetContent}>Reset Imported Seed</button>
          {status ? <p className="success-banner inline-status">{status}</p> : null}
        </div>
      </section>

      <section className="panel wide">
        <SectionHeader title="Homepage Settings" description="These fields directly affect the top strip, hero section, and homepage copy." />
        <div className="form-grid">
          <label>Breaking News<input value={siteContent.topStrip.breakingNews} onChange={(e) => update(["topStrip", "breakingNews"], e.target.value)} /></label>
          <label>Helpline<input value={siteContent.topStrip.helpline} onChange={(e) => update(["topStrip", "helpline"], e.target.value)} /></label>
          <label>School Name<input value={siteContent.branding.name} onChange={(e) => update(["branding", "name"], e.target.value)} /></label>
          <label>Tagline<input value={siteContent.branding.tagline} onChange={(e) => update(["branding", "tagline"], e.target.value)} /></label>
          <label className="wide-field">Hero Title<input value={siteContent.hero.title} onChange={(e) => update(["hero", "title"], e.target.value)} /></label>
          <label className="wide-field">Hero Description<textarea rows="4" value={siteContent.hero.description} onChange={(e) => update(["hero", "description"], e.target.value)} /></label>
          <label>Hero Image URL<input value={siteContent.hero.imageUrl} onChange={(e) => update(["hero", "imageUrl"], e.target.value)} /></label>
          <label>About Headline<input value={siteContent.about.headline} onChange={(e) => update(["about", "headline"], e.target.value)} /></label>
        </div>
      </section>

      <CollectionEditor
        title="Notice Management"
        description="Homepage notices and notice-board content aligned with the live Event and Notice module."
        items={siteContent.notices}
        onChange={(value) => update(["notices"], value)}
        createItem={() => ({ id: `notice-${Date.now()}`, title: "New Notice", category: "Notice", date: new Date().toISOString().slice(0, 10), summary: "", image: "", topScroll: "No", status: "Active" })}
        fields={[
          { key: "title", label: "Title" },
          { key: "category", label: "Category" },
          { key: "date", label: "Date" },
          { key: "image", label: "Image URL" },
          { key: "topScroll", label: "Top Scroll" },
          { key: "status", label: "Status" },
          { key: "summary", label: "Summary", multiline: true }
        ]}
      />

      <CollectionEditor
        title="News & Events"
        description="Public event cards shown across the news route and homepage context."
        items={siteContent.newsEvents}
        onChange={(value) => update(["newsEvents"], value)}
        createItem={() => ({ id: `news-${Date.now()}`, title: "New Event", category: "News-Events", date: new Date().toISOString().slice(0, 10), summary: "", image: "", status: "Active" })}
        fields={[
          { key: "title", label: "Title" },
          { key: "category", label: "Category" },
          { key: "date", label: "Date" },
          { key: "image", label: "Image URL" },
          { key: "status", label: "Status" },
          { key: "summary", label: "Summary", multiline: true }
        ]}
      />

      <CollectionEditor
        title="Gallery"
        description="Gallery items and categories reflected on the public gallery page."
        items={siteContent.galleryItems}
        onChange={(value) => update(["galleryItems"], value)}
        createItem={() => ({ title: "New Gallery Item", category: "General", type: "Photo", image: "", status: "Active" })}
        fields={[
          { key: "title", label: "Title" },
          { key: "category", label: "Category" },
          { key: "type", label: "Type" },
          { key: "image", label: "Image URL" },
          { key: "status", label: "Status" }
        ]}
      />

      <CollectionEditor
        title="Faculties"
        description="Distinguished faculties section from the public site."
        items={siteContent.faculties}
        onChange={(value) => update(["faculties"], value)}
        createItem={() => ({ name: "New Faculty Member", role: "Assistant Teacher", image: "" })}
        fields={[
          { key: "name", label: "Name" },
          { key: "role", label: "Role" },
          { key: "image", label: "Image URL" }
        ]}
      />

      <CollectionEditor
        title="Admission Programs"
        description="Programs shown on the online application page."
        items={siteContent.admission.programs}
        onChange={(value) => update(["admission", "programs"], value)}
        createItem={() => ({ level: "New Class", seats: "Available", note: "" })}
        fields={[
          { key: "level", label: "Level" },
          { key: "seats", label: "Seats" },
          { key: "note", label: "Note", multiline: true }
        ]}
      />

      <section className="panel wide">
        <SectionHeader title="Contact & Footer" description="Shared contact details and footer quote across the public website and Supabase-backed public pages." />
        <div className="form-grid">
          <label className="wide-field">Address<input value={siteContent.contact.address} onChange={(e) => update(["contact", "address"], e.target.value)} /></label>
          <label>Phone<input value={siteContent.contact.phone} onChange={(e) => update(["contact", "phone"], e.target.value)} /></label>
          <label>Email<input value={siteContent.contact.email} onChange={(e) => update(["contact", "email"], e.target.value)} /></label>
          <label>Website<input value={siteContent.contact.website} onChange={(e) => update(["contact", "website"], e.target.value)} /></label>
          <label>QR Image URL<input value={siteContent.contact.qrUrl} onChange={(e) => update(["contact", "qrUrl"], e.target.value)} /></label>
          <label className="wide-field">Footer Quote<textarea rows="3" value={siteContent.footer.quote} onChange={(e) => update(["footer", "quote"], e.target.value)} /></label>
          <label>Footer Verse<input value={siteContent.footer.verse} onChange={(e) => update(["footer", "verse"], e.target.value)} /></label>
        </div>
      </section>

      <section className="panel wide">
        <SectionHeader title="Public Submissions" description="Supabase-backed contact and admission submissions collected from the public site pages." />
        <div className="landing-section-grid cms-submission-grid">
          <article className="landing-card">
            <h3>Contact Messages</h3>
            <div className="mini-list">
              {contactSubmissions.length ? contactSubmissions.slice(0, 6).map((entry) => <div key={entry.id} className="mini-list-item"><div><strong>{entry.name}</strong><span>{entry.email}</span></div><mark className="status-tag present">Saved</mark></div>) : <p>No contact messages saved yet.</p>}
            </div>
          </article>
          <article className="landing-card">
            <h3>Admission Applications</h3>
            <div className="mini-list">
              {admissionSubmissions.length ? admissionSubmissions.slice(0, 6).map((entry) => <div key={entry.id} className="mini-list-item"><div><strong>{entry.studentName}</strong><span>{entry.level}</span></div><mark className="status-tag present">Saved</mark></div>) : <p>No admission applications saved yet.</p>}
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
