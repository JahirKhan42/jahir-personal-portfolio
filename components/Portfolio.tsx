import {
  ArrowDown,
  ArrowUpRight,
  Atom,
  Code2,
  Mail,
  MapPin,
  Sparkles,
} from "lucide-react";
import type { CSSProperties } from "react";
import type { Portfolio as Data, Entry } from "@/lib/model";

const labels: Record<string, string> = {
  projects: "Selected work",
  about: "A little about me",
  experience: "The journey so far",
  skills: "What I work with",
  education: "Learning foundations",
  certificates: "Credentials",
  science: "Science, made human",
  contact: "Let’s build something.",
};
function Item({ item }: { item: Entry }) {
  return (
    <article className="timeline-item">
      <div className="timeline-date">{item.period || item.subtitle}</div>
      <div>
        <h3>{item.title}</h3>
        {item.period && <p className="item-subtitle">{item.subtitle}</p>}
        <p className="preline muted">{item.description}</p>
        {item.tags.length > 0 && (
          <div className="tags">
            {item.tags.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
        )}
        {item.url && (
          <a
            className="text-link"
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            View credential <ArrowUpRight size={16} />
          </a>
        )}
      </div>
    </article>
  );
}
export function Portfolio({
  data,
  preview = false,
}: {
  data: Data;
  preview?: boolean;
}) {
  const { profile: p, theme } = data;
  const visible = new Set(theme.sections.filter(section => section.visible).map(section => section.id));
  return (
    <div
      className={`portfolio mode-${theme.mode} accent-${theme.accent} font-${theme.font}`}
      style={
        {
          "--portrait-radius":
            theme.portrait === "rounded" ? "36% 36% 14% 14%" : "20px",
        } as CSSProperties
      }
    >
      {preview && (
        <div className="preview-strip">
          Draft preview · Only saved changes appear here.{" "}
          <a href="/admin">Return to editor</a>
        </div>
      )}
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <a href="/" className="brand">
          {p.brand}
          <span>.</span>
        </a>
        <nav aria-label="Main navigation">
          {visible.has('projects') && <a href="#projects">Work</a>}
          {visible.has('about') && <a href="#about">About</a>}
          {visible.has('experience') && <a href="#experience">Experience</a>}
          <a className="nav-contact" href={`mailto:${p.email}`}>
            Let’s talk <ArrowUpRight size={15} />
          </a>
        </nav>
        <details className="mobile-nav">
          <summary>Menu</summary>
          <nav aria-label="Mobile navigation">
            {visible.has('projects') && <a href="#projects">Work</a>}
            {visible.has('about') && <a href="#about">About</a>}
            <a href={`mailto:${p.email}`}>Contact</a>
            <a href="/admin">Sign in</a>
          </nav>
        </details>
      </header>
      <main id="main">
        <section className="hero shell">
          <div className="hero-copy">
            <p className="eyebrow">
              <span className="status-dot" />
              {p.eyebrow}
            </p>
            <h1>
              {p.heroTitle.split("\n").map((line, i, lines) => (
                <span
                  className={
                    i === lines.length - 1 ? "hero-accent" : "hero-line"
                  }
                  key={i}
                >
                  {line}
                  {i < lines.length - 1 && <br />}
                </span>
              ))}
            </h1>
            <div className="hero-intro">
              <p className="intro-name">
                Hi, I’m {p.name} <ArrowUpRight size={16} aria-hidden="true" />
              </p>
              <p className="hero-role">{p.role}</p>
              <p className="muted">{p.summary}</p>
            </div>
            <div className="hero-actions">
              <a className="button primary" href={visible.has('projects') ? '#projects' : `mailto:${p.email}`}>
                {visible.has('projects') ? 'Explore my work' : 'Let’s talk'} <ArrowDown size={17} />
              </a>
              <a className="button quiet" href={`mailto:${p.email}`}>
                Get in touch <ArrowUpRight size={17} />
              </a>
            </div>
          </div>
          <aside className="hero-visual" aria-label="Profile">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="portrait-frame">
              <img
                src={p.photo || "/images/profile-placeholder.svg"}
                alt={p.name}
                width="420"
                height="500"
                fetchPriority="high"
              />
              <div className="portrait-caption">
                <span>{p.name}</span>
                <span>
                  <MapPin size={13} />
                  {p.location}
                </span>
              </div>
            </div>
            <div className="float-note note-one">
              <Code2 size={18} />
              <span>Build with intention.</span>
            </div>
            <div className="float-note note-two">
              <Atom size={20} />
              <span>Stay curious.</span>
            </div>
            <div className="visual-index">01 / ALWAYS EXPLORING</div>
          </aside>
        </section>
        <div className="discipline-line shell">
          <span>AI TRAINING & EVALUATION</span>
          <span>WEB DEVELOPMENT</span>
          <span>SCIENCE COMMUNICATION</span>
        </div>
        {theme.sections
          .filter((s) => s.visible)
          .map((section, index) => (
            <section
              className={`content-section shell section-${section.id}`}
              id={section.id}
              key={section.id}
            >
              <div className="section-heading">
                <p className="eyebrow">
                  {String(index + 1).padStart(2, "0")} / {section.id}
                </p>
                <h2>{section.title}</h2>
              </div>
              {section.id === "projects" && (
                <>
                  <p className="section-intro muted">{p.projectIntro}</p>
                  <div className="project-grid">
                    {data.projects.map((item, i) => (
                      <article className="project-card" key={item.id}>
                        <a
                          className={`project-image project-color-${i % 4}`}
                          href={`/projects/${item.id}`}
                        >
                          <img
                            src={
                              item.image ||
                              "/images/project-placeholders/physics-intuition.svg"
                            }
                            alt={`${item.title} project cover`}
                            loading="lazy"
                            width="720"
                            height="440"
                          />
                          <span className="project-index">0{i + 1}</span>
                          <span className="project-open">
                            <ArrowUpRight size={22} />
                          </span>
                        </a>
                        <div className="project-meta">
                          <span>{item.subtitle}</span>
                          <h3>
                            <a href={`/projects/${item.id}`}>{item.title}</a>
                          </h3>
                          <p className="muted">
                            {item.description.split("\n")[0]}
                          </p>
                          <div className="tags">
                            {item.tags.slice(0, 4).map((t) => (
                              <span key={t}>{t}</span>
                            ))}
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                  {data.projects.length === 0 && (
                    <p className="empty-state">
                      New work is on its way. Let’s talk about what’s next.
                    </p>
                  )}
                </>
              )}
              {section.id === "about" && (
                <div className="about-grid">
                  <p className="about-statement">{p.aboutHeading}</p>
                  <div>
                    <p className="preline muted large-copy">{p.about}</p>
                    <div className="about-detail">
                      <MapPin size={16} />
                      {p.location}
                    </div>
                  </div>
                </div>
              )}
              {section.id === "experience" && (
                <div className="timeline">
                  {data.experience.map((item) => (
                    <Item item={item} key={item.id} />
                  ))}
                </div>
              )}
              {section.id === "skills" && (
                <div className="skill-grid">
                  {data.skills.map((item, i) => (
                    <article className="skill-card" key={item.id}>
                      <span className="card-number">0{i + 1}</span>
                      <h3>{item.title}</h3>
                      <p className="muted">{item.description}</p>
                      <div className="tags">
                        {item.tags.map((t) => (
                          <span key={t}>{t}</span>
                        ))}
                      </div>
                    </article>
                  ))}
                </div>
              )}
              {section.id === "education" && (
                <div className="timeline">
                  {data.education.map((item) => (
                    <Item item={item} key={item.id} />
                  ))}
                </div>
              )}
              {section.id === "certificates" && (
                <div className="timeline">
                  {data.certificates.map((item) => (
                    <Item item={item} key={item.id} />
                  ))}
                </div>
              )}
              {section.id === "science" && (
                <div className="science-card">
                  <div className="science-art" aria-hidden="true">
                    <Atom size={130} strokeWidth={0.7} />
                    <span>QUESTION. EXPLORE. EXPLAIN.</span>
                  </div>
                  <div>
                    <p className="eyebrow">
                      <Sparkles size={15} /> THE CREATIVE SIDE
                    </p>
                    <h3 className="preline">{p.scienceHeading}</h3>
                    <p className="muted large-copy">{p.scienceText}</p>
                    {data.links.find((l) => l.id === "instagram") && (
                      <a
                        className="text-link"
                        href={data.links.find((l) => l.id === "instagram")!.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Explore the science <ArrowUpRight size={18} />
                      </a>
                    )}
                  </div>
                </div>
              )}
              {section.id === "contact" && (
                <div className="contact-block">
                  <p className="muted large-copy">{p.availability}</p>
                  <a className="email-link" href={`mailto:${p.email}`}>
                    <Mail size={25} />
                    <span>{p.email}</span>
                    <ArrowUpRight size={28} />
                  </a>
                  <div className="social-links">
                    {data.links.map((link) => (
                      <a
                        href={link.url}
                        key={link.id}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {link.label}
                        <ArrowUpRight size={15} />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </section>
          ))}
      </main>
      <footer className="site-footer shell">
        <a className="brand" href="/">
          {p.brand}
          <span>.</span>
        </a>
        <span>
          © {new Date().getFullYear()} {p.name}
        </span>
        <a href="/admin">
          Portfolio studio <ArrowUpRight size={13} />
        </a>
      </footer>
    </div>
  );
}
