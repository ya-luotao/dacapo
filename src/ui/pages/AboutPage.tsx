import { useState, type ReactNode } from 'react';
import { useI18n, useT, type MessageKey } from '../../i18n/index.ts';
import { REPO_URL } from '../../lib/links.ts';
import { currentShell } from '../../lib/shell.ts';
import { lessonsPath, piecesPath, termsPath } from '../../site/addresses.ts';
import { KeeptimeRecommendation } from '../KeeptimeRecommendation.tsx';
import { PRINCIPLES, QUESTIONS } from '../home/questions.ts';

/** Where the licence texts are served: public/licenses/, below the app's base path. */
const LICENCES = `${import.meta.env.BASE_URL}licenses/`;

/** A licence text shipped with the app, under public/licenses/. */
interface LicenceFile {
  /** Shown as it is: a file name or a licence's short name. */
  name: string;
  path: string;
}

interface Credit {
  id: string;
  /** The credit itself: one or more lines. */
  lines: readonly MessageKey[];
  files: readonly LicenceFile[];
}

const SALAMANDER = 'https://freepats.zenvoid.org/Piano/acoustic-grand-piano.html';

const AUTHOR = { name: 'ya-luotao', url: 'https://github.com/ya-luotao' };
const CONTRIBUTORS = `${REPO_URL}/graphs/contributors`;

interface NamedContributor {
  id: string;
  name: string;
  url: string;
  key: MessageKey;
}

const NAMED_CONTRIBUTORS: readonly NamedContributor[] = [
  {
    id: 'martinus',
    name: 'Martin Leitner-Ankerl',
    url: 'https://github.com/martinus',
    key: 'about.thanks.contributor.martinus',
  },
  {
    id: 'b-marotta',
    name: 'Benedetto Marotta',
    url: 'https://github.com/b-marotta',
    key: 'about.thanks.contributor.bMarotta',
  },
  {
    id: 'newbdez33',
    name: 'Jacky',
    url: 'https://github.com/newbdez33',
    key: 'about.thanks.contributor.newbdez33',
  },
];

/** How dacapo is made: each a title and its line. */
const HOW: readonly (readonly [MessageKey, MessageKey])[] = [
  ['about.how.notation', 'about.how.notation.text'],
  ['about.how.page', 'about.how.page.text'],
  ['about.how.measured', 'about.how.measured.text'],
  ['about.how.checked', 'about.how.checked.text'],
];

const LEFT_OUT: readonly MessageKey[] = ['about.out.ai', 'about.out.ads', 'about.out.falling'];

const VEROVIO_NPM = 'https://www.npmjs.com/package/verovio/v/6.5.0';
const VEROVIO_WEBSITE = 'https://www.verovio.org';
const VEROVIO_SOURCE = 'https://github.com/rism-digital/verovio/tree/version-6.5.0';

const SOFTWARE: readonly Credit[] = [
  {
    id: 'vexflow',
    lines: ['about.vexflow'],
    files: [{ name: 'MIT License', path: `${LICENCES}vexflow/LICENSE.txt` }],
  },
  {
    id: 'react',
    lines: ['about.react'],
    files: [{ name: 'MIT License', path: `${LICENCES}react/LICENSE.txt` }],
  },
  { id: 'wouter', lines: ['about.wouter'], files: [] },
  {
    id: 'idb',
    lines: ['about.idb'],
    files: [{ name: 'ISC License', path: `${LICENCES}idb/LICENSE.txt` }],
  },
  {
    id: 'fflate',
    lines: ['about.fflate'],
    files: [{ name: 'MIT License', path: `${LICENCES}fflate/LICENSE.txt` }],
  },
  {
    id: 'anatomy',
    lines: ['about.anatomy'],
    files: [{ name: 'MIT License', path: `${LICENCES}anatomy/LICENSE.txt` }],
  },
];

const FONTS: readonly Credit[] = [
  {
    id: 'display',
    lines: [],
    files: [
      { name: 'Fraunces · SIL Open Font License 1.1', path: `${LICENCES}fraunces/LICENSE.txt` },
      { name: 'DM Sans · SIL Open Font License 1.1', path: `${LICENCES}dm-sans/LICENSE.txt` },
    ],
  },
  {
    id: 'bravura',
    lines: ['about.bravura'],
    files: [{ name: 'SIL Open Font License 1.1', path: `${LICENCES}bravura/LICENSE.txt` }],
  },
  {
    id: 'accidentals',
    lines: ['about.accidentals'],
    files: [{ name: 'SIL Open Font License 1.1', path: `${LICENCES}bravura/LICENSE.txt` }],
  },
];

/** Replaces the placeholder `{name}` in a message with `node`. */
function withPart(text: string, name: string, node: ReactNode): ReactNode {
  const placeholder = `{${name}}`;
  const at = text.indexOf(placeholder);
  if (at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      {node}
      {text.slice(at + placeholder.length)}
    </>
  );
}

/** Replaces `{url}` in a message with a link that shows the URL itself. */
function withUrl(text: string, url: string): ReactNode {
  return withPart(text, 'url', <a href={url}>{url}</a>);
}

type LoadState = { state: 'idle' | 'loading' | 'failed' } | { state: 'ready'; text: string };

/** A licence text, read from the app's own files when it is opened. */
function LicenceText({ file }: { file: LicenceFile }) {
  const t = useT();
  const [load, setLoad] = useState<LoadState>({ state: 'idle' });

  function onToggle(open: boolean) {
    if (!open || load.state === 'ready' || load.state === 'loading') return;
    setLoad({ state: 'loading' });
    fetch(file.path)
      .then((response) => {
        if (!response.ok) throw new Error(String(response.status));
        return response.text();
      })
      .then(
        (text) => setLoad({ state: 'ready', text }),
        () => setLoad({ state: 'failed' }),
      );
  }

  return (
    <details
      className="history-details licence-text"
      onToggle={(e) => onToggle(e.currentTarget.open)}
    >
      <summary>{t('about.licenceText', { name: file.name })}</summary>
      {load.state === 'ready' ? (
        <pre tabIndex={0}>{load.text}</pre>
      ) : load.state === 'failed' ? (
        <p className="help">{t('about.loadFailed')}</p>
      ) : (
        <p className="help">{t('about.loading')}</p>
      )}
    </details>
  );
}

function CreditItem({ credit }: { credit: Credit }) {
  const t = useT();
  return (
    <li className="credit">
      {credit.lines.map((key) => (
        <p key={key}>{t(key)}</p>
      ))}
      {credit.files.map((file) => (
        <LicenceText key={file.path} file={file} />
      ))}
    </li>
  );
}

/**
 * What dacapo is for and how it is made, set as the preface of a printed edition: why, how, what
 * it leaves out, thanks and how to take part. The licences follow.
 */
function Preface() {
  const t = useT();
  return (
    <>
      <p className="about-lede">{t('about.lede')}</p>
      <p className="about-ruby">{t('about.ruby')}</p>

      <section className="about-section" aria-labelledby="about-why">
        <h2 id="about-why">{t('about.why')}</h2>
        <p>{t('about.why.wall')}</p>
        <p>{t('about.why.measure')}</p>
        <p className="about-byline">
          {withPart(t('about.byline'), 'name', <a href={AUTHOR.url}>{AUTHOR.name}</a>)}
        </p>
      </section>

      <KeeptimeRecommendation />

      <section className="about-section" aria-labelledby="about-how">
        <h2 id="about-how">{t('about.how')}</h2>
        <dl className="about-how">
          {HOW.map(([title, text]) => (
            <div key={title}>
              <dt>{t(title)}</dt>
              <dd>{t(text)}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="about-section" aria-labelledby="about-out">
        <h2 id="about-out">{t('about.out')}</h2>
        <ul className="about-list">
          {LEFT_OUT.map((key) => (
            <li key={key}>{t(key)}</li>
          ))}
        </ul>
      </section>

      <section className="about-section" aria-labelledby="about-thanks">
        <h2 id="about-thanks">{t('about.thanks')}</h2>
        <ul className="about-list">
          <li>{t('about.thanks.piano')}</li>
          <li>{t('about.thanks.tools')}</li>
          <li>{t('about.thanks.music')}</li>
          {NAMED_CONTRIBUTORS.map((contributor) => (
            <li key={contributor.id}>
              {withPart(
                t(contributor.key),
                'name',
                <a href={contributor.url}>{contributor.name}</a>,
              )}
            </li>
          ))}
          <li>
            {withPart(
              t('about.thanks.people'),
              'link',
              <a href={CONTRIBUTORS}>{t('about.thanks.people.link')}</a>,
            )}
          </li>
        </ul>
      </section>

      <section className="about-section" aria-labelledby="about-join">
        <h2 id="about-join">{t('about.join')}</h2>
        <p>{withPart(t('about.join.text'), 'link', <a href={`${REPO_URL}/issues`}>GitHub</a>)}</p>
      </section>

      <section className="about-section" aria-labelledby="about-principles">
        <h2 id="about-principles">{t('home.principles')}</h2>
        <dl className="about-how">
          {PRINCIPLES.map(([title, text]) => (
            <div key={title}>
              <dt>{t(title)}</dt>
              <dd>{t(text)}</dd>
            </div>
          ))}
        </dl>
      </section>

      {currentShell() === 'web' && (
        <section className="about-section" aria-labelledby="about-faq">
          <h2 id="about-faq">{t('home.faq')}</h2>
          {QUESTIONS.map(([q, a]) => (
            <details key={q} className="history-details about-question">
              <summary>{t(q)}</summary>
              <p>{t(a)}</p>
            </details>
          ))}
        </section>
      )}
    </>
  );
}

/**
 * About dacapo and the licences of everything it ships: the Verovio credit its maintainers ask
 * App Store apps to show (docs/APPLE.md), the other libraries, the fonts, the piano's samples and
 * the music, with the licence texts from public/licenses/. The same page in the browser and in the Apple app.
 */
export function AboutPage() {
  const { t, locale } = useI18n();
  // The pages of the site (docs/SITE.md) are the web build's: the Apple app carries none.
  const web = currentShell() === 'web';

  return (
    <section className="page about-page">
      <h1>{t('about.title')}</h1>
      <Preface />

      <h2 className="about-licences">{t('about.licences')}</h2>
      <p>{t('settings.about.text', { version: __APP_VERSION__ })}</p>
      <p className="help">{t('about.intro')}</p>
      <ul className="about-links">
        <li>
          <a href={REPO_URL}>{t('settings.about.source')}</a>
        </li>
      </ul>
      {web && (
        <>
          <p className="help">{t('site.about')}</p>
          <ul className="about-links">
            <li>
              <a href={`${import.meta.env.BASE_URL}${lessonsPath(locale)}`}>{t('site.lessons')}</a>
            </li>
            <li>
              <a href={`${import.meta.env.BASE_URL}${termsPath(locale)}`}>{t('terms.title')}</a>
            </li>
            <li>
              <a href={`${import.meta.env.BASE_URL}${piecesPath(locale)}`}>{t('pieces.title')}</a>
            </li>
          </ul>
        </>
      )}
      <LicenceText file={{ name: 'MIT License', path: `${LICENCES}dacapo/LICENSE.txt` }} />

      <section className="field data" aria-labelledby="about-software">
        <h2 id="about-software">{t('about.software')}</h2>
        <ul className="credits">
          <li className="credit">
            <p>{withPart(t('about.verovio.role'), 'name', <strong>Verovio 6.5.0</strong>)}</p>
            <p>{t('about.verovio.copyright')}</p>
            <p>{t('about.verovio.licence')}</p>
            <p>{withUrl(t('about.verovio.included'), VEROVIO_NPM)}</p>
            <p>{withUrl(t('about.website'), VEROVIO_WEBSITE)}</p>
            <p>{withUrl(t('about.source'), VEROVIO_SOURCE)}</p>
            <p>{t('about.verovio.contains')}</p>
            <p className="help">{t('about.verovio.use')}</p>
            <LicenceText
              file={{ name: 'COPYING.LESSER', path: `${LICENCES}verovio/COPYING.LESSER` }}
            />
            <LicenceText file={{ name: 'COPYING', path: `${LICENCES}verovio/COPYING` }} />
            <LicenceText
              file={{
                name: 'pugixml, nlohmann/json, tuning-library, zip_file, midifile, HarfBuzz, woff2, Brotli, CRC',
                path: `${LICENCES}verovio/THIRD-PARTY.txt`,
              }}
            />
            <LicenceText file={{ name: 'README.txt', path: `${LICENCES}verovio/README.txt` }} />
          </li>
          {SOFTWARE.map((credit) => (
            <CreditItem key={credit.id} credit={credit} />
          ))}
        </ul>
      </section>

      <section className="field data" aria-labelledby="about-fonts">
        <h2 id="about-fonts">{t('about.fonts')}</h2>
        <ul className="credits">
          {FONTS.map((credit) => (
            <CreditItem key={credit.id} credit={credit} />
          ))}
        </ul>
      </section>

      <section className="field data" aria-labelledby="about-sounds">
        <h2 id="about-sounds">{t('about.sounds')}</h2>
        <ul className="credits">
          <li className="credit">
            <p>{t('about.salamander')}</p>
            <p>{withUrl(t('about.source'), SALAMANDER)}</p>
            <LicenceText
              file={{ name: 'CC BY 3.0', path: `${LICENCES}salamander/CC-BY-3.0.txt` }}
            />
            <LicenceText file={{ name: 'README.txt', path: `${LICENCES}salamander/README.txt` }} />
          </li>
          <li className="credit">
            <p>{t('about.purr')}</p>
            <p>
              {withUrl(
                t('about.source'),
                'https://commons.wikimedia.org/wiki/File:Purring_cat.oga',
              )}
            </p>
          </li>
        </ul>
      </section>

      <section className="field data" aria-labelledby="about-music">
        <h2 id="about-music">{t('about.music')}</h2>
        <ul className="credits">
          <li className="credit">
            <p>{t('about.music.intro')}</p>
            <p>{t('about.music.ours')}</p>
          </li>
          <li className="credit">
            <p>{t('about.music.pdmx')}</p>
            <p>
              <a href="https://zenodo.org/records/15571083">PDMX</a>
              {' · '}
              <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>
              {' · '}
              <a href="https://musescore.com/user/9292486/scores/5849868">PianoXML</a>
              {' · '}
              <a href="https://musescore.com/user/31901603/scores/5860733">jadr</a>
              {' · '}
              <a href="https://musescore.com/user/9836/scores/719631">OpenGoldberg</a>
            </p>
          </li>
          <li className="credit">
            <p>{t('about.music.hanon')}</p>
            <p>
              <a href="https://imslp.org/wiki/The_Virtuoso_Pianist_(Hanon,_Charles-Louis)">
                IMSLP #91547
              </a>
            </p>
          </li>
        </ul>
      </section>
    </section>
  );
}
