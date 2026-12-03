import { Globe, Mail, MapPin, Phone } from 'lucide-react';
import { useState } from 'react';
import { resolveAssetUrl } from '../services/api';

function safeHref(url) {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return null;
}

function AvatarImage({ url, name, className = 'w-20 h-20 rounded-full' }) {
  const [failed, setFailed] = useState(false);
  const resolved = resolveAssetUrl(url);
  const initials = (name || 'U')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  if (!resolved || failed) {
    return (
      <div
        className={`${className} bg-[#FFE9EC] border border-[#B1BACB]/60 flex items-center justify-center text-[#3B4559] font-display font-semibold text-lg shrink-0`}
        aria-label={name ? `${name} initials` : 'Profile initials'}
      >
        {initials || 'FC'}
      </div>
    );
  }

  return (
    <img
      src={resolved}
      alt={name ? `${name} profile photo` : 'Profile photo'}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} object-cover border border-[#B1BACB]/60 shrink-0`}
    />
  );
}

function ContactLinks({ personalInfo, vertical = false }) {
  const items = [
    personalInfo.email ? { icon: Mail, label: personalInfo.email, href: `mailto:${personalInfo.email}` } : null,
    personalInfo.phone ? { icon: Phone, label: personalInfo.phone, href: null } : null,
    personalInfo.location ? { icon: MapPin, label: personalInfo.location, href: null } : null,
    safeHref(personalInfo.website)
      ? { icon: Globe, label: personalInfo.website.replace(/^https?:\/\//i, ''), href: safeHref(personalInfo.website) }
      : null,
    safeHref(personalInfo.linkedin)
      ? { icon: Globe, label: 'LinkedIn', href: safeHref(personalInfo.linkedin) }
      : null,
  ].filter(Boolean);

  if (items.length === 0) return null;

  return (
    <div className={vertical ? 'space-y-2 text-xs text-[#4A5366]' : 'flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#4A5366]'}>
      {items.map((item, idx) => {
        const Icon = item.icon;
        return (
          <div key={`${item.label}-${idx}`} className="flex items-center gap-1.5 min-w-0">
            <Icon className="w-3.5 h-3.5 text-[#6E778B] shrink-0" aria-hidden="true" />
            {item.href ? (
              <a
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#3B4559] underline-offset-2 hover:underline truncate"
              >
                {item.label}
              </a>
            ) : (
              <span className="truncate">{item.label}</span>
            )}
          </div>
        );
      })}
    </div>
  );
}

function ClassicTemplate({ resume }) {
  const p = resume.personalInfo || {};
  const hasPhoto = Boolean(p.profileImage?.url);

  return (
    <article className="bg-white text-[#1F2430] p-8 sm:p-12 space-y-7">
      {/* Header */}
      <header className="border-b-2 border-[#B1BACB] pb-6 flex items-start justify-between gap-6">
        <div className="space-y-2 min-w-0">
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold tracking-tight text-[#1F2430]">
            {p.fullName || 'Your Name'}
          </h1>
          {p.jobTitle && (
            <p className="text-base font-medium text-[#3B4559]">{p.jobTitle}</p>
          )}
          <div className="pt-1">
            <ContactLinks personalInfo={p} />
          </div>
        </div>
        {hasPhoto && (
          <AvatarImage url={p.profileImage.url} name={p.fullName} className="w-20 h-20 rounded-lg" />
        )}
      </header>

      {/* Summary */}
      {resume.profileSummary && (
        <section className="space-y-2">
          <h2 className="font-editorial text-sm font-bold tracking-wide text-[#3B4559] border-b border-[#FFE9EC] pb-1">
            Profile Summary
          </h2>
          <p className="text-sm leading-relaxed text-[#363E4F] whitespace-pre-line">
            {resume.profileSummary}
          </p>
        </section>
      )}

      {/* Experience */}
      {resume.experience?.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-editorial text-sm font-bold tracking-wide text-[#3B4559] border-b border-[#FFE9EC] pb-1">
            Professional Experience
          </h2>
          <div className="space-y-4">
            {resume.experience.map((exp, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[#1F2430]">
                    {exp.position}
                    {exp.company ? <span className="font-normal text-[#566074]"> — {exp.company}</span> : null}
                  </h3>
                  <span className="font-mono-tabular text-xs text-[#6E778B] whitespace-nowrap">
                    {exp.startDate || 'Start'} – {exp.current ? 'Present' : exp.endDate || 'End'}
                  </span>
                </div>
                {exp.location && <p className="text-xs text-[#6E778B]">{exp.location}</p>}
                {exp.description && (
                  <p className="text-sm leading-relaxed text-[#363E4F] whitespace-pre-line pt-1">
                    {exp.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Education */}
      {resume.education?.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-editorial text-sm font-bold tracking-wide text-[#3B4559] border-b border-[#FFE9EC] pb-1">
            Education
          </h2>
          <div className="space-y-3">
            {resume.education.map((edu, idx) => (
              <div key={idx} className="space-y-0.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[#1F2430]">
                    {edu.degree}
                    {edu.fieldOfStudy ? `, ${edu.fieldOfStudy}` : ''}
                  </h3>
                  <span className="font-mono-tabular text-xs text-[#6E778B] whitespace-nowrap">
                    {edu.startDate}
                    {edu.startDate && edu.endDate ? ' – ' : ''}
                    {edu.endDate}
                  </span>
                </div>
                <p className="text-xs font-medium text-[#566074]">{edu.institution}</p>
                {edu.description && (
                  <p className="text-sm leading-relaxed text-[#363E4F] pt-1 whitespace-pre-line">
                    {edu.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Skills & Languages */}
      {(resume.skills?.length > 0 || resume.languages?.length > 0) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-1">
          {resume.skills?.length > 0 && (
            <section className="space-y-2">
              <h2 className="font-editorial text-sm font-bold tracking-wide text-[#3B4559] border-b border-[#FFE9EC] pb-1">
                Core Skills
              </h2>
              <p className="text-sm text-[#363E4F] leading-relaxed">
                {resume.skills.join(' · ')}
              </p>
            </section>
          )}
          {resume.languages?.length > 0 && (
            <section className="space-y-2">
              <h2 className="font-editorial text-sm font-bold tracking-wide text-[#3B4559] border-b border-[#FFE9EC] pb-1">
                Languages
              </h2>
              <ul className="space-y-1 text-sm text-[#363E4F]">
                {resume.languages.map((lang, idx) => (
                  <li key={idx} className="flex items-center justify-between gap-2">
                    <span className="font-medium text-[#1F2430]">{lang.name}</span>
                    <span className="text-xs text-[#6E778B]">{lang.proficiency}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </article>
  );
}

function ModernTemplate({ resume }) {
  const p = resume.personalInfo || {};

  return (
    <article className="bg-white text-[#1F2430] grid grid-cols-1 md:grid-cols-[240px_1fr] min-h-[820px]">
      {/* Lavender Blush + Spirit Sidebar */}
      <aside className="bg-[#FFE9EC]/55 border-b md:border-b-0 md:border-r border-[#B1BACB]/50 p-7 space-y-6">
        {p.profileImage?.url && (
          <div className="flex justify-start">
            <AvatarImage url={p.profileImage.url} name={p.fullName} className="w-24 h-24 rounded-xl" />
          </div>
        )}

        <div className="space-y-2">
          <h2 className="text-xs font-semibold text-[#3B4559] tracking-wide">Contact</h2>
          <ContactLinks personalInfo={p} vertical />
        </div>

        {resume.skills?.length > 0 && (
          <div className="space-y-2.5 pt-3 border-t border-[#B1BACB]/45">
            <h2 className="text-xs font-semibold text-[#3B4559] tracking-wide">Skills</h2>
            <ul className="space-y-1.5 text-xs text-[#363E4F]">
              {resume.skills.map((skill, idx) => (
                <li key={idx} className="font-medium">
                  {skill}
                </li>
              ))}
            </ul>
          </div>
        )}

        {resume.languages?.length > 0 && (
          <div className="space-y-2.5 pt-3 border-t border-[#B1BACB]/45">
            <h2 className="text-xs font-semibold text-[#3B4559] tracking-wide">Languages</h2>
            <ul className="space-y-1.5 text-xs">
              {resume.languages.map((lang, idx) => (
                <li key={idx} className="flex items-center justify-between gap-2">
                  <span className="font-medium text-[#1F2430]">{lang.name}</span>
                  <span className="text-[#566074]">{lang.proficiency}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </aside>

      {/* Main Column */}
      <div className="p-8 sm:p-10 space-y-7">
        <header className="space-y-1.5 border-b border-[#B1BACB]/45 pb-5">
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#1F2430]">
            {p.fullName || 'Your Name'}
          </h1>
          {p.jobTitle && <p className="text-sm font-semibold text-[#3B4559]">{p.jobTitle}</p>}
        </header>

        {resume.profileSummary && (
          <section className="space-y-2">
            <h2 className="text-xs font-semibold text-[#3B4559] tracking-wide">Profile Summary</h2>
            <p className="text-sm leading-relaxed text-[#363E4F] whitespace-pre-line">
              {resume.profileSummary}
            </p>
          </section>
        )}

        {resume.experience?.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xs font-semibold text-[#3B4559] tracking-wide">Experience</h2>
            <div className="space-y-4">
              {resume.experience.map((exp, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#1F2430]">{exp.position}</h3>
                    <span className="font-mono-tabular text-xs text-[#6E778B]">
                      {exp.startDate} – {exp.current ? 'Present' : exp.endDate}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-[#566074]">
                    {exp.company}
                    {exp.location ? ` · ${exp.location}` : ''}
                  </p>
                  {exp.description && (
                    <p className="text-sm leading-relaxed text-[#363E4F] whitespace-pre-line pt-1">
                      {exp.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {resume.education?.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-xs font-semibold text-[#3B4559] tracking-wide">Education</h2>
            <div className="space-y-3">
              {resume.education.map((edu, idx) => (
                <div key={idx} className="space-y-0.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#1F2430]">
                      {edu.degree}
                      {edu.fieldOfStudy ? `, ${edu.fieldOfStudy}` : ''}
                    </h3>
                    <span className="font-mono-tabular text-xs text-[#6E778B]">
                      {edu.startDate} – {edu.endDate}
                    </span>
                  </div>
                  <p className="text-xs text-[#566074]">{edu.institution}</p>
                  {edu.description && (
                    <p className="text-sm text-[#363E4F] pt-1 whitespace-pre-line">{edu.description}</p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}

function MinimalTemplate({ resume }) {
  const p = resume.personalInfo || {};

  return (
    <article className="bg-white text-[#1F2430] p-8 sm:p-12 space-y-8">
      <header className="flex items-center justify-between gap-6">
        <div className="space-y-1.5">
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#1F2430]">
            {p.fullName || 'Your Name'}
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-sm text-[#566074]">
            {p.jobTitle && <span className="font-medium text-[#3B4559]">{p.jobTitle}</span>}
            {p.jobTitle && p.location && <span aria-hidden="true">·</span>}
            {p.location && <span>{p.location}</span>}
          </div>
          <div className="pt-1">
            <ContactLinks personalInfo={p} />
          </div>
        </div>
        {p.profileImage?.url && (
          <AvatarImage url={p.profileImage.url} name={p.fullName} className="w-16 h-16 rounded-full" />
        )}
      </header>

      {resume.profileSummary && (
        <section className="grid grid-cols-1 sm:grid-cols-[140px_1fr] gap-3 sm:gap-6 pt-5 border-t border-[#B1BACB]/45">
          <h2 className="text-xs font-semibold text-[#3B4559]">Summary</h2>
          <p className="text-sm leading-relaxed text-[#363E4F] whitespace-pre-line">
            {resume.profileSummary}
          </p>
        </section>
      )}

      {resume.experience?.length > 0 && (
        <section className="grid grid-cols-1 sm:grid-cols-[140px_1fr] gap-3 sm:gap-6 pt-5 border-t border-[#B1BACB]/45">
          <h2 className="text-xs font-semibold text-[#3B4559]">Experience</h2>
          <div className="space-y-5">
            {resume.experience.map((exp, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[#1F2430]">
                    {exp.position} · <span className="font-normal text-[#566074]">{exp.company}</span>
                  </h3>
                  <span className="font-mono-tabular text-xs text-[#6E778B]">
                    {exp.startDate} – {exp.current ? 'Present' : exp.endDate}
                  </span>
                </div>
                {exp.description && (
                  <p className="text-sm leading-relaxed text-[#363E4F] whitespace-pre-line">
                    {exp.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {resume.education?.length > 0 && (
        <section className="grid grid-cols-1 sm:grid-cols-[140px_1fr] gap-3 sm:gap-6 pt-5 border-t border-[#B1BACB]/45">
          <h2 className="text-xs font-semibold text-[#3B4559]">Education</h2>
          <div className="space-y-3">
            {resume.education.map((edu, idx) => (
              <div key={idx}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[#1F2430]">
                    {edu.degree}
                    {edu.fieldOfStudy ? `, ${edu.fieldOfStudy}` : ''}
                  </h3>
                  <span className="font-mono-tabular text-xs text-[#6E778B]">
                    {edu.startDate} – {edu.endDate}
                  </span>
                </div>
                <p className="text-xs text-[#566074]">{edu.institution}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {resume.skills?.length > 0 && (
        <section className="grid grid-cols-1 sm:grid-cols-[140px_1fr] gap-3 sm:gap-6 pt-5 border-t border-[#B1BACB]/45">
          <h2 className="text-xs font-semibold text-[#3B4559]">Skills</h2>
          <p className="text-sm text-[#363E4F] leading-relaxed">{resume.skills.join(' · ')}</p>
        </section>
      )}

      {resume.languages?.length > 0 && (
        <section className="grid grid-cols-1 sm:grid-cols-[140px_1fr] gap-3 sm:gap-6 pt-5 border-t border-[#B1BACB]/45">
          <h2 className="text-xs font-semibold text-[#3B4559]">Languages</h2>
          <p className="text-sm text-[#363E4F]">
            {resume.languages.map((l) => `${l.name} (${l.proficiency})`).join(' · ')}
          </p>
        </section>
      )}
    </article>
  );
}

export default function ResumeDocument({ resume, templateOverride }) {
  const activeTemplate = templateOverride || resume?.template || 'classic';

  if (activeTemplate === 'modern') {
    return <ModernTemplate resume={resume} />;
  }
  if (activeTemplate === 'minimal') {
    return <MinimalTemplate resume={resume} />;
  }
  return <ClassicTemplate resume={resume} />;
}
