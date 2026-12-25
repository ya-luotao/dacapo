import { Fragment, type ReactNode } from 'react';
import { Link } from 'wouter';
import { useI18n } from '../../i18n/index.ts';
import { lessonLanguage } from '../../learn/lessons.ts';
import { termBySlug } from '../../learn/terms.ts';

/**
 * A quiet inline link to a glossary entry (docs/GLOSSARY.md). The term's one-line definition sits
 * in `title` so a reader can peek without leaving the page; clicking opens the full entry with its
 * playable figure. Falls back to plain text when the slug is unknown.
 */
export function TermLink({
  slug,
  children,
  className,
}: {
  slug: string;
  children?: ReactNode;
  className?: string;
}) {
  const { locale } = useI18n();
  const term = termBySlug(slug);
  if (!term) return <>{children ?? slug}</>;
  const language = lessonLanguage(locale);
  return (
    <Link
      href={`/learn/terms/${term.slug}`}
      className={className ? `term-link ${className}` : 'term-link'}
      title={term.summary[language]}
    >
      {children ?? term.title[language]}
    </Link>
  );
}

/**
 * One quiet line of contextual glossary links for the musical concepts present on screen
 * (e.g. "Glossary: Dynamics · Crescendo · Legato"). Renders nothing when no valid slug is given.
 */
export function TermStrip({ slugs, className }: { slugs: readonly string[]; className?: string }) {
  const { t, locale } = useI18n();
  const language = lessonLanguage(locale);
  const terms = [...new Set(slugs)]
    .map(termBySlug)
    .filter((term): term is NonNullable<typeof term> => term !== undefined);
  if (terms.length === 0) return null;

  return (
    <p className={className ? `help term-strip ${className}` : 'help term-strip'}>
      <span className="term-strip-label">{t('terms.context')}</span>{' '}
      {terms.map((term, i) => (
        <Fragment key={term.slug}>
          {i > 0 && (
            <span className="term-strip-sep" aria-hidden="true">
              {' · '}
            </span>
          )}
          <Link
            href={`/learn/terms/${term.slug}`}
            className="term-link"
            title={term.summary[language]}
          >
            {term.title[language]}
          </Link>
        </Fragment>
      ))}
    </p>
  );
}
