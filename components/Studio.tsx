"use client";
import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  BriefcaseBusiness,
  Check,
  Download,
  GraduationCap,
  ImageIcon,
  Layers3,
  LayoutDashboard,
  Link2,
  LogOut,
  Palette,
  Plus,
  Save,
  Settings2,
  Sparkles,
  Trash2,
  UserRound,
} from "lucide-react";
import {
  blankEntry,
  collectionIds,
  slugify,
  type Collection,
  type Portfolio,
} from "@/lib/model";
import { ImagePicker, MediaLibrary } from "./MediaLibrary";
const titles: Record<string, string> = {
  profile: "Your profile",
  about: "About & science",
  projects: "Projects",
  experience: "Experience",
  skills: "Skills",
  education: "Education",
  certificates: "Certificates",
  links: "Links & contact",
  appearance: "Make it yours",
  media: "Image library",
  settings: "Settings & account",
};
const icons = {
  profile: UserRound,
  about: Sparkles,
  projects: LayoutDashboard,
  experience: BriefcaseBusiness,
  skills: Layers3,
  education: GraduationCap,
  certificates: Check,
  links: Link2,
  appearance: Palette,
  media: ImageIcon,
  settings: Settings2,
};
function Field({
  label,
  value,
  onChange,
  area = false,
  hint,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (s: string) => void;
  area?: boolean;
  hint?: string;
  type?: string;
}) {
  return (
    <label className={`studio-field ${area ? "full" : ""}`}>
      {label}
      {area ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={4}
        />
      ) : (
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
      {hint && <span>{hint}</span>}
    </label>
  );
}
function LinesField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string[];
  onChange: (v: string[]) => void;
}) {
  const [text, setText] = useState(value.join("\n"));
  const canonical = value.join("\n");
  useEffect(() => {
    if (
      text
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean)
        .join("\n") !== canonical
    )
      setText(canonical);
  }, [canonical]);
  return (
    <Field
      label={label}
      value={text}
      area
      onChange={(s) => {
        setText(s);
        onChange(
          s
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean),
        );
      }}
    />
  );
}
export function Studio({
  initial,
  initialRevision,
  email,
}: {
  initial: Portfolio;
  initialRevision: number;
  email: string;
}) {
  const [content, setContent] = useState(initial),
    [revision, setRevision] = useState(initialRevision),
    [tab, setTab] = useState("profile"),
    [dirty, setDirty] = useState(false),
    [busy, setBusy] = useState(false),
    [notice, setNotice] = useState(""),
    [error, setError] = useState(""),
    [picker, setPicker] = useState<((url: string) => void) | null>(null);
  const [currentPassword, setCurrentPassword] = useState(""),
    [newPassword, setNewPassword] = useState("");
  useEffect(() => {
    const prevent = (e: BeforeUnloadEvent) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", prevent);
    return () => window.removeEventListener("beforeunload", prevent);
  }, [dirty]);
  function change(fn: (d: Portfolio) => void) {
    setContent((old) => {
      const next = structuredClone(old);
      fn(next);
      return next;
    });
    setDirty(true);
    setNotice("");
    setError("");
  }
  function profile(key: keyof Portfolio["profile"], value: string) {
    change((d) => {
      d.profile[key] = value;
    });
  }
  function move(key: Collection, index: number, delta: number) {
    change((d) => {
      const items = d[key];
      const next = index + delta;
      if (next >= 0 && next < items.length)
        [items[index], items[next]] = [items[next], items[index]];
    });
  }
  async function save(publish: boolean) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch("/api/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, revision, publish }),
      });
      const data = await res.json();
      if (!res.ok) throw Error(data.error);
      setRevision(data.revision);
      setDirty(false);
      setNotice(
        publish
          ? "Published. Your website now shows these changes."
          : "Draft saved. Your live website has not changed.",
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save.");
    } finally {
      setBusy(false);
    }
  }
  async function logout() {
    if (
      dirty &&
      !window.confirm("You have unsaved changes. Log out without saving?")
    )
      return;
    setBusy(true);
    try {
      const r = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "logout" }),
      });
      if (!r.ok) throw Error("Could not log out. Please retry.");
      window.location.assign("/admin");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not log out.");
      setBusy(false);
    }
  }
  const collection = collectionIds.includes(tab as Collection)
    ? (tab as Collection)
    : null;
  return (
    <div className="studio">
      <aside className="studio-sidebar">
        <a className="brand" href="/">
          Portfolio<span> studio.</span>
        </a>
        <p className="eyebrow">A SPACE THAT IS YOURS</p>
        <nav className="studio-nav" aria-label="Studio sections">
          {Object.entries(titles).map(([key, title]) => {
            const Icon = icons[key as keyof typeof icons];
            return (
              <button
                key={key}
                className={tab === key ? "active" : ""}
                onClick={() => {
                  setTab(key);
                  setNotice("");
                  setError("");
                }}
                aria-current={tab === key ? "page" : undefined}
              >
                <Icon size={17} />
                {title}
              </button>
            );
          })}
        </nav>
        <div className="studio-side-bottom">
          <a href="/" target="_blank" rel="noopener noreferrer">
            View website ↗
          </a>
          <button onClick={logout}>
            <LogOut size={12} /> Log out
          </button>
        </div>
      </aside>
      <div className="studio-main">
        <header className="studio-header">
          <div>
            <h1>{titles[tab]}</h1>
            <p>
              {dirty ? (
                <span className="unsaved-dot">Unsaved changes</span>
              ) : (
                "All changes saved"
              )}{" "}
              · {email}
            </p>
          </div>
          <div className="studio-actions">
            <a
              className="button quiet"
              href="/admin/preview"
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => {
                if (
                  dirty &&
                  !window.confirm(
                    "Preview shows the last saved draft. Continue without saving?",
                  )
                )
                  e.preventDefault();
              }}
            >
              Preview
              <ArrowUpRight size={15} />
            </a>
            <button
              className="button quiet"
              disabled={busy}
              onClick={() => save(false)}
            >
              <Save size={15} />
              {busy ? "Saving…" : "Save draft"}
            </button>
            <button
              className="button primary"
              disabled={busy}
              onClick={() => save(true)}
            >
              Publish
              <ArrowUpRight size={15} />
            </button>
          </div>
        </header>
        <div className="studio-content">
          {notice && (
            <p className="studio-notice" role="status">
              {notice}
            </p>
          )}
          {error && (
            <p className="studio-notice error" role="alert">
              {error}
            </p>
          )}
          {tab === "profile" && (
            <>
              <div className="studio-card">
                <h2>A familiar face.</h2>
                <p>
                  Your photograph appears on the homepage. A clear portrait
                  works best.
                </p>
                <div className="studio-image-row">
                  <img
                    src={
                      content.profile.photo || "/images/profile-placeholder.svg"
                    }
                    alt="Current profile photograph"
                    width="100"
                    height="100"
                  />
                  <div className="studio-image-actions">
                    <button
                      className="button quiet"
                      onClick={() =>
                        setPicker(() => (url: string) => profile("photo", url))
                      }
                    >
                      <ImageIcon size={15} />
                      Change profile photo
                    </button>
                    <button
                      className="subtle-button"
                      onClick={() => profile("photo", "")}
                    >
                      Use placeholder
                    </button>
                  </div>
                </div>
              </div>
              <div className="studio-card">
                <h2>The introduction.</h2>
                <div className="studio-grid">
                  <Field
                    label="Your name"
                    value={content.profile.name}
                    onChange={(s) => profile("name", s)}
                  />
                  <Field
                    label="Site name / logo text"
                    value={content.profile.brand}
                    onChange={(s) => profile("brand", s)}
                  />
                  <Field
                    label="Professional headline"
                    value={content.profile.role}
                    onChange={(s) => profile("role", s)}
                  />
                  <Field
                    label="Location"
                    value={content.profile.location}
                    onChange={(s) => profile("location", s)}
                  />
                  <Field
                    label="Small introduction label"
                    value={content.profile.eyebrow}
                    onChange={(s) => profile("eyebrow", s)}
                  />
                  <Field
                    label="Availability message"
                    value={content.profile.availability}
                    onChange={(s) => profile("availability", s)}
                  />
                  <Field
                    label="Large homepage heading"
                    value={content.profile.heroTitle}
                    onChange={(s) => profile("heroTitle", s)}
                    area
                    hint="One line per row. The final line uses the accent colour."
                  />
                  <Field
                    label="Projects introduction"
                    value={content.profile.projectIntro}
                    onChange={(s) => profile("projectIntro", s)}
                    area
                  />
                  <Field
                    label="Short introduction"
                    value={content.profile.summary}
                    onChange={(s) => profile("summary", s)}
                    area
                    hint="A few honest sentences about what you do and what you care about."
                  />
                </div>
              </div>
            </>
          )}
          {tab === "about" && (
            <div className="studio-card">
              <h2>A story in your words.</h2>
              <Field
                label="About section statement"
                value={content.profile.aboutHeading}
                onChange={(s) => profile("aboutHeading", s)}
                area
              />
              <Field
                label="About me"
                value={content.profile.about}
                onChange={(s) => profile("about", s)}
                area
                hint="Leave a blank line between paragraphs."
              />
              <Field
                label="Science initiative name"
                value={content.profile.scienceTitle}
                onChange={(s) => profile("scienceTitle", s)}
              />
              <Field
                label="Science heading"
                value={content.profile.scienceHeading}
                onChange={(s) => profile("scienceHeading", s)}
                area
              />
              <Field
                label="Science initiative description"
                value={content.profile.scienceText}
                onChange={(s) => profile("scienceText", s)}
                area
              />
            </div>
          )}
          {collection && (
            <>
              <div className="collection-toolbar">
                <p>
                  Items appear in this order. Add or edit below, save a draft,
                  then publish when ready.
                </p>
                <button
                  className="button primary"
                  onClick={() =>
                    change((d) => {
                      d[collection].push(blankEntry());
                    })
                  }
                >
                  <Plus size={15} />
                  Add{" "}
                  {collection === "certificates"
                    ? "certificate"
                    : collection === "skills"
                      ? "skill group"
                      : collection === "education"
                        ? "education"
                        : collection === "experience"
                          ? "experience"
                          : "project"}
                </button>
              </div>
              {content[collection].map((item, index) => (
                <article className="studio-card" key={`${collection}-${index}`}>
                  <div className="entry-head">
                    <h2>
                      {String(index + 1).padStart(2, "0")} / {item.title}
                    </h2>
                    <div className="icon-actions">
                      <button
                        className="icon-button"
                        aria-label={`Move ${item.title} earlier`}
                        disabled={index === 0}
                        onClick={() => move(collection, index, -1)}
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        className="icon-button"
                        aria-label={`Move ${item.title} later`}
                        disabled={index === content[collection].length - 1}
                        onClick={() => move(collection, index, 1)}
                      >
                        <ArrowDown size={14} />
                      </button>
                      <button
                        className="icon-button danger"
                        aria-label={`Remove ${item.title}`}
                        onClick={() => {
                          if (
                            window.confirm(
                              "Remove this item from the draft? The live website changes only after you publish.",
                            )
                          )
                            change((d) => {
                              d[collection].splice(index, 1);
                            });
                        }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <div className="studio-grid">
                    <Field
                      label={
                        collection === "skills"
                          ? "Group name"
                          : collection === "experience"
                            ? "Role"
                            : collection === "education"
                              ? "Course / qualification"
                              : "Title"
                      }
                      value={item.title}
                      onChange={(s) =>
                        change((d) => {
                          d[collection][index].title = s;
                        })
                      }
                    />
                    <Field
                      label={
                        collection === "projects"
                          ? "Category"
                          : collection === "experience"
                            ? "Company"
                            : collection === "education"
                              ? "Institution / board"
                              : collection === "certificates"
                                ? "Issuer / platform"
                                : "Subtitle (optional)"
                      }
                      value={item.subtitle}
                      onChange={(s) =>
                        change((d) => {
                          d[collection][index].subtitle = s;
                        })
                      }
                    />
                    {collection !== "projects" && collection !== "skills" && (
                      <Field
                        label="Dates / year"
                        value={item.period}
                        onChange={(s) =>
                          change((d) => {
                            d[collection][index].period = s;
                          })
                        }
                      />
                    )}
                    <Field
                      label={
                        collection === "projects"
                          ? "Project story"
                          : "Description"
                      }
                      value={item.description}
                      onChange={(s) =>
                        change((d) => {
                          d[collection][index].description = s;
                        })
                      }
                      area
                    />
                    <LinesField
                      label={
                        collection === "skills"
                          ? "Skills (one per line)"
                          : "Technologies / tags (one per line)"
                      }
                      value={item.tags}
                      onChange={(tags) =>
                        change((d) => {
                          d[collection][index].tags = tags;
                        })
                      }
                    />
                    {collection !== "skills" && (
                      <Field
                        label={
                          collection === "certificates"
                            ? "Credential link (optional)"
                            : "Website link (optional)"
                        }
                        value={item.url}
                        onChange={(s) =>
                          change((d) => {
                            d[collection][index].url = s;
                          })
                        }
                        type="url"
                        hint="Use the full https:// link."
                      />
                    )}
                    {collection === "projects" && (
                      <>
                        <Field
                          label="GitHub source link (optional)"
                          value={item.repo}
                          onChange={(s) =>
                            change((d) => {
                              d.projects[index].repo = s;
                            })
                          }
                          type="url"
                        />
                        <Field
                          label="Project page address"
                          value={item.id}
                          onChange={(s) =>
                            change((d) => {
                              d.projects[index].id = s;
                            })
                          }
                          hint="A short address such as examvault-ai. Changing a published address breaks its old link."
                        />
                      </>
                    )}
                  </div>
                  {collection === "projects" && (
                    <div className="studio-image-row">
                      {item.image && (
                        <img
                          src={item.image}
                          alt="Project cover"
                          width="100"
                          height="100"
                        />
                      )}
                      <div className="studio-image-actions">
                        <button
                          className="button quiet"
                          onClick={() =>
                            setPicker(
                              () => (url: string) =>
                                change((d) => {
                                  d.projects[index].image = url;
                                }),
                            )
                          }
                        >
                          <ImageIcon size={15} />
                          {item.image ? "Change cover" : "Choose cover image"}
                        </button>
                        <button
                          className="subtle-button"
                          onClick={() =>
                            change((d) => {
                              d.projects[index].image = "";
                            })
                          }
                        >
                          Remove cover
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              ))}
              {!content[collection].length && (
                <div className="empty-state">
                  Start with one. Add an item above.
                </div>
              )}
            </>
          )}
          {tab === "links" && (
            <>
              <div className="studio-card">
                <h2>Start a conversation.</h2>
                <Field
                  label="Public contact email"
                  value={content.profile.email}
                  onChange={(s) => profile("email", s)}
                  type="email"
                  hint="Changing this does not change your admin login email."
                />
              </div>
              <div className="collection-toolbar">
                <p>Social profiles and other places to find your work.</p>
                <button
                  className="button primary"
                  onClick={() =>
                    change((d) => {
                      d.links.push({
                        id: crypto.randomUUID(),
                        label: "New link",
                        url: "",
                      });
                    })
                  }
                >
                  <Plus size={15} />
                  Add link
                </button>
              </div>
              {content.links.map((link, i) => (
                <div className="studio-card" key={link.id}>
                  <div className="entry-head">
                    <h2>{link.label}</h2>
                    <button
                      className="icon-button danger"
                      aria-label={`Remove ${link.label} link`}
                      onClick={() =>
                        change((d) => {
                          d.links.splice(i, 1);
                        })
                      }
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <div className="studio-grid">
                    <Field
                      label="Label"
                      value={link.label}
                      onChange={(s) =>
                        change((d) => {
                          d.links[i].label = s;
                        })
                      }
                    />
                    <Field
                      label="Full website address"
                      value={link.url}
                      onChange={(s) =>
                        change((d) => {
                          d.links[i].url = s;
                        })
                      }
                      type="url"
                    />
                  </div>
                </div>
              ))}
            </>
          )}
          {tab === "appearance" && (
            <>
              <div className="studio-card">
                <h2>A few thoughtful choices.</h2>
                <p>
                  Choose a palette, type style and portrait shape. Your content
                  stays the same.
                </p>
                <div className="studio-grid">
                  <label className="studio-field">
                    Appearance
                    <select
                      value={content.theme.mode}
                      onChange={(e) =>
                        change((d) => {
                          d.theme.mode = e.target.value as "dark" | "light";
                        })
                      }
                    >
                      <option value="dark">Modern dark</option>
                      <option value="light">Clean light</option>
                    </select>
                  </label>
                  <label className="studio-field">
                    Accent colour
                    <select
                      value={content.theme.accent}
                      onChange={(e) =>
                        change((d) => {
                          d.theme.accent = e.target.value as
                            | "blue"
                            | "cyan"
                            | "violet";
                        })
                      }
                    >
                      <option value="blue">Soft blue</option>
                      <option value="cyan">Ocean cyan</option>
                      <option value="violet">Muted violet</option>
                    </select>
                  </label>
                  <label className="studio-field">
                    Heading typography
                    <select
                      value={content.theme.font}
                      onChange={(e) =>
                        change((d) => {
                          d.theme.font = e.target.value as
                            | "modern"
                            | "editorial";
                        })
                      }
                    >
                      <option value="modern">Modern sans serif</option>
                      <option value="editorial">Editorial serif</option>
                    </select>
                  </label>
                  <label className="studio-field">
                    Portrait shape
                    <select
                      value={content.theme.portrait}
                      onChange={(e) =>
                        change((d) => {
                          d.theme.portrait = e.target.value as
                            | "square"
                            | "rounded";
                        })
                      }
                    >
                      <option value="rounded">Soft arch</option>
                      <option value="square">Rounded rectangle</option>
                    </select>
                  </label>
                </div>
              </div>
              <div className="studio-card">
                <h2>Your page, your order.</h2>
                <p>
                  Switch sections on/off. Use the arrows to change their order.
                </p>
                {content.theme.sections.map((section, i) => (
                  <div className="section-row" key={section.id}>
                    <label>
                      <input
                        type="checkbox"
                        checked={section.visible}
                        onChange={(e) =>
                          change((d) => {
                            d.theme.sections[i].visible = e.target.checked;
                          })
                        }
                      />
                      {section.id === "science" ? "Science initiative" : titles[section.id] || "Contact"}
                    </label>
                    <input
                      className="section-title-input"
                      aria-label={`${section.id} section heading`}
                      value={section.title}
                      onChange={(e) =>
                        change((d) => {
                          d.theme.sections[i].title = e.target.value;
                        })
                      }
                    />
                    <div className="icon-actions">
                      {[-1, 1].map((delta) => (
                        <button
                          className="icon-button"
                          key={delta}
                          aria-label={`Move ${section.id} ${delta === -1 ? "earlier" : "later"}`}
                          disabled={
                            i + delta < 0 ||
                            i + delta >= content.theme.sections.length
                          }
                          onClick={() =>
                            change((d) => {
                              const rows = d.theme.sections;
                              [rows[i], rows[i + delta]] = [
                                rows[i + delta],
                                rows[i],
                              ];
                            })
                          }
                        >
                          {delta === -1 ? (
                            <ArrowUp size={14} />
                          ) : (
                            <ArrowDown size={14} />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
          {tab === "media" && (
            <div className="studio-card">
              <h2>Small files. Clear images.</h2>
              <p>
                Upload once, then choose an image for your profile or a project.
                Deletion is blocked while an image is referenced by the saved
                draft or live portfolio.
              </p>
              <MediaLibrary />
            </div>
          )}
          {tab === "settings" && (
            <>
              <div className="studio-card">
                <h2>Search & sharing.</h2>
                <Field
                  label="Page title"
                  value={content.seo.title}
                  onChange={(s) =>
                    change((d) => {
                      d.seo.title = s;
                    })
                  }
                />
                <Field
                  label="Page description"
                  value={content.seo.description}
                  onChange={(s) =>
                    change((d) => {
                      d.seo.description = s;
                    })
                  }
                  area
                />
              </div>
              <div className="studio-card">
                <h2>A copy for safekeeping.</h2>
                <p>
                  Export the current editor content as JSON. Images need a
                  separate backup from your Supabase storage.
                </p>
                <button
                  className="button quiet"
                  onClick={() => {
                    const url = URL.createObjectURL(
                      new Blob([JSON.stringify(content, null, 2)], {
                        type: "application/json",
                      }),
                    );
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = `jahir-portfolio-${new Date().toISOString().slice(0, 10)}.json`;
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                >
                  <Download size={15} />
                  Download content backup
                </button>
              </div>
              <div className="studio-card">
                <h2>Account</h2>
                <p>
                  Signed in as {email}. Admin membership is managed separately
                  from public contact details.
                </p>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setBusy(true);
                    setError("");
                    try {
                      const r = await fetch("/api/auth", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          action: "password",
                          currentPassword,
                          newPassword,
                        }),
                      });
                      const data = await r.json();
                      if (!r.ok) throw Error(data.error);
                      setCurrentPassword("");
                      setNewPassword("");
                      setNotice("Password updated.");
                    } catch (e) {
                      setError(
                        e instanceof Error
                          ? e.message
                          : "Password update failed.",
                      );
                    } finally {
                      setBusy(false);
                    }
                  }}
                >
                  <Field
                    label="Current password"
                    value={currentPassword}
                    onChange={setCurrentPassword}
                    type="password"
                  />
                  <Field
                    label="New password"
                    value={newPassword}
                    onChange={setNewPassword}
                    type="password"
                    hint="At least 12 characters. Never share it in chat."
                  />
                  <button
                    className="button quiet"
                    disabled={
                      busy || !currentPassword || newPassword.length < 12
                    }
                  >
                    Change password
                  </button>
                </form>
                <div className="confirm-actions">
                  <button
                    className="button quiet"
                    onClick={logout}
                    disabled={busy}
                  >
                    <LogOut size={15} />
                    Log out
                  </button>
                  <a
                    className="button quiet"
                    href="/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View website
                    <ArrowUpRight size={15} />
                  </a>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
      {picker && (
        <ImagePicker onChoose={picker} onClose={() => setPicker(null)} />
      )}
    </div>
  );
}
