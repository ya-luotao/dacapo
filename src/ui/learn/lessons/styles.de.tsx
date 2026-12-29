import { Link } from 'wouter';
import { ChoiceQuiz, type ChoiceQuestion } from '../exercises.tsx';
import { Aside, Plate, Section } from '../kit.tsx';
import { useCompleteLesson } from '../lesson.ts';
import { Excerpt, FormTimeline, PeriodTimeline } from '../styleFigures.tsx';
import type { FormName, Period } from '../styles.ts';

const PERIOD_NAMES: Record<Period, string> = {
  baroque: 'Barock',
  classical: 'Klassik',
  romantic: 'Romantik',
  modern: 'Impressionismus und danach',
};
const COMPOSER_NAMES = {
  petzold: 'Petzold',
  bach: 'J. S. Bach',
  beethoven: 'Beethoven',
  burgmuller: 'Burgmüller',
  chopin: 'Chopin',
  schumann: 'Schumann',
  tchaikovsky: 'Tschaikowsky',
  satie: 'Satie',
};

const PERIOD_OPTIONS = [
  PERIOD_NAMES.baroque,
  PERIOD_NAMES.classical,
  PERIOD_NAMES.romantic,
  PERIOD_NAMES.modern,
];

const FORM_NAMES: Record<FormName, string> = {
  period: 'Ode an die Freude',
  binary: 'Menuett G-Dur',
  songForm: 'Altfranzösisches Lied',
  rondoSection: 'Für Elise',
};

const FORM_OPTIONS = ['Zweiteilige Form', 'Dreiteilige Form', 'Rondo', 'Thema mit Variationen'];

const HEARD = 'Hör zu: Nach welcher Epoche klingt das?';
const QUESTIONS: readonly ChoiceQuestion[] = [
  ...(
    [
      ['bach-musette-in-d', '1', '8', 100, 0],
      ['chopin-prelude-in-c-minor', '1', '4', 42, 2],
      ['beethoven-ode-to-joy', '1', '8', 108, 1],
      ['satie-gymnopedie-1', '5', '13', 72, 3],
      ['petzold-minuet-in-g-minor', '1', '8', 120, 0],
      ['tchaikovsky-morning-prayer', '1', '8', 62, 2],
    ] as const
  ).map(([piece, from, to, bpm, answer]) => ({
    id: piece,
    question: HEARD,
    figure: <Excerpt key={piece} piece={piece} from={from} to={to} bpm={bpm} />,
    options: PERIOD_OPTIONS,
    answer,
  })),
  {
    id: 'ternary',
    question:
      'Eine Melodie, ein andersartiger Mittelteil, dann wieder die Melodie. Welche Form ist das?',
    figure: null,
    options: FORM_OPTIONS,
    answer: 1,
  },
  {
    id: 'binary',
    question:
      'Zwei Hälften, jede zweimal gespielt; die zweite beginnt in einer anderen Tonart und kehrt zur Grundtonart zurück.',
    figure: null,
    options: FORM_OPTIONS,
    answer: 0,
  },
  {
    id: 'rondo',
    question: 'A B A C A: Die erste Melodie kehrt zwischen neuen immer wieder.',
    figure: null,
    options: FORM_OPTIONS,
    answer: 2,
  },
  {
    id: 'variations',
    question: 'Eine Melodie, dann dieselbe Melodie wieder und wieder, jedes Mal verändert.',
    figure: null,
    options: FORM_OPTIONS,
    answer: 3,
  },
];

export default function Lesson() {
  const complete = useCompleteLesson();
  return (
    <>
      <p>
        Ein Menuett aus Bachs Umkreis und ein Prélude von Chopin liegen ein Jahrhundert auseinander,
        sind für verschiedene Instrumente geschrieben und wollen verschieden gespielt werden. Wer
        weiß, wann ein Stück entstanden ist, weiß schon viel darüber, wie man es spielt; wer weiß,
        wie es gebaut ist, lernt es leichter und behält es besser. Die Beispiele in dieser Lektion
        sind die Stücke aus der Bibliothek.
      </p>

      <Section id="periods" title="Die Epochen">
        <p>
          Musikgeschichte erzählt man meist in Epochen, jede mit ihrem eigenen Klang. Die
          Jahreszahlen sind ungefähr: Stile ändern sich langsam, und nicht alle Komponisten ändern
          sich gleichzeitig. Diese vier begegnen dir am Klavier zuerst.
        </p>
        <Plate
          wide
          caption="Die Epochen und die Lebenszeiten der Komponisten aus der Bibliothek. Wähle eine Epoche, um ihre Komponisten hervorzuheben."
        >
          <PeriodTimeline
            labels={PERIOD_NAMES}
            composers={COMPOSER_NAMES}
            label="Die Epochen von 1600 bis 1950"
          />
        </Plate>
      </Section>

      <Section id="baroque" title="Barock, etwa 1600–1750">
        <p>
          Die Musik von Bach und Händel, vor allem für Cembalo und Clavichord geschrieben; das
          Klavier war noch ganz neu. Oft ist sie <strong>Kontrapunkt</strong>: zwei oder mehr
          Stimmen zugleich, jede eine eigene Melodie, statt einer Melodie über Akkorden. Im Menuett
          G-Dur hat die linke Hand ihre eigene Stimme, keine Begleitung. Ein Cembalo kann nicht von
          leise nach laut anschwellen, deshalb wechselt die Dynamik in Stufen, eine Phrase leise,
          die nächste laut: <strong>Terrassendynamik</strong>.
        </p>
        <ul>
          <li>Ein gleichmäßiger Anschlag und ein festes Tempo; jede Stimme ist klar zu hören.</li>
          <li>Schnelle Noten oft leicht abgesetzt, zwei Noten unter einem Bogen verbunden.</li>
          <li>Wenig oder kein Pedal: Das Legato machen die Finger.</li>
          <li>Verzierungen beginnen auf dem Schlag, ein Triller mit dem Ton darüber.</li>
          <li>Laut und leise in Blöcken, immer eine ganze Phrase lang.</li>
        </ul>
        <Plate caption="Die ersten acht Takte des Menuetts G-Dur: zwei Stimmen, die sich unabhängig voneinander bewegen.">
          <Excerpt
            piece="petzold-minuet-in-g"
            from="1"
            to="8"
            bpm={120}
            source="Petzold, Menuett G-Dur, Takte 1–8"
          />
        </Plate>
        <p>
          In der Bibliothek: Bachs Präludium C-Dur und die Musette D-Dur sowie Petzolds Menuette in
          G-Dur und g-Moll.
        </p>
      </Section>

      <Section id="classical" title="Klassik, etwa 1750–1820">
        <p>
          Die Musik von Haydn, Mozart und dem jungen Beethoven. Das Klavier löste das Cembalo ab,
          und damit ließen sich Laut und Leise und alle Stufen dazwischen durch den Anschlag
          gestalten. Die Musik besteht aus einer Melodie mit Begleitung, in klaren, ausgewogenen
          Phrasen, die oft paarweise kommen, als Frage und Antwort. Eine häufige Begleitung ist der{' '}
          <strong>Alberti-Bass</strong>, ein Akkord, gebrochen in der Folge tief, hoch, mittel,
          hoch: C G E G.
        </p>
        <ul>
          <li>Die Melodie liegt obenauf, die Begleitung darunter ist leicht und gleichmäßig.</li>
          <li>Klare Phrasen: Gestalte jede für sich und atme an ihrem Ende.</li>
          <li>Deutliche Artikulation, Bindebögen und Staccatos genau wie notiert.</li>
          <li>Das Pedal sparsam: zum Verbinden und Färben, nie zum Verwischen.</li>
        </ul>
        <Plate caption="Der Anfang von „Für Elise“: eine Melodie über gebrochenen Akkorden in der linken Hand, in zwei ausgewogenen Phrasen.">
          <Excerpt
            piece="beethoven-fur-elise"
            from="0"
            to="8"
            bpm={66}
            source="Beethoven, Für Elise, Takte 1–8"
          />
        </Plate>
        <p>
          In der Bibliothek: Beethovens „Für Elise“ und die „Ode an die Freude“. Die Ode schrieb
          Beethoven spät in seinem Leben, 1824, für seine 9. Sinfonie, als seine Musik schon in die
          nächste Epoche hineinreichte.
        </p>
      </Section>

      <Section id="romantic" title="Romantik, etwa 1820–1900">
        <p>
          Die Musik von Schubert, Schumann, Chopin, Liszt, Brahms und Tschaikowsky, geschrieben für
          größere, klangvollere Klaviere. Es geht um Gefühle: eine <strong>singende Melodie</strong>
          , Harmonien, die färben und überraschen, und große Kontraste vom Flüstern bis zur vollen
          Kraft. Viele Stücke sind kurz und tragen einen Titel, der eine Stimmung oder eine Szene
          nennt.
        </p>
        <ul>
          <li>Die Melodie singt über allem anderen, so wie eine Stimme sie singen würde.</li>
          <li>
            <strong>Rubato</strong>, „geraubte“ Zeit: Auf dem Höhepunkt einer Phrase wirst du ein
            wenig langsamer und holst die Zeit danach wieder auf. Die linke Hand bleibt dabei
            ruhiger als die rechte.
          </li>
          <li>Das Haltepedal fast durchgehend, gewechselt mit der Harmonie.</li>
          <li>Eine weite Dynamik, von pp bis ff, und lange Crescendos.</li>
        </ul>
        <Plate caption="Der Anfang von Tschaikowskys „Altfranzösischem Lied“: eine traurige Melodie über einem liegenden G.">
          <Excerpt
            piece="tchaikovsky-old-french-song"
            from="0"
            to="8"
            bpm={70}
            source="Tschaikowsky, Altfranzösisches Lied, Takte 1–8"
          />
        </Plate>
        <p>
          In der Bibliothek: Schumanns „Soldatenmarsch“, Burgmüllers „Arabeske“ und „La Candeur“,
          Tschaikowskys „Altfranzösisches Lied“ und „Morgengebet“ sowie Chopins Prélude c-Moll.
        </p>
      </Section>

      <Section id="impressionism" title="Impressionismus und danach, ab etwa 1890">
        <p>
          Die Musik von Debussy, Ravel und Satie. Sie malt Stimmungen und Farben, wie die Maler der
          Zeit. Ein Akkord ist dort einfach wegen seines Klangs da und muss nirgendwohin führen: Die
          Gymnopédie pendelt sanft zwischen zwei Major-Septakkorden, auf G und auf D, und keiner von
          beiden muss sich auflösen. Satie schrieb sie 1888, einige Jahre vor Debussys bekanntester
          Klaviermusik, und Debussy bearbeitete sie später für Orchester.
        </p>
        <ul>
          <li>Leise, gleichmäßig und ohne Eile; der Klang ist wichtiger als das Tempo.</li>
          <li>
            Das Pedal als Farbe: Es lässt die Harmonie zu einem Schleier verschmelzen und wird mit
            Bedacht gewechselt.
          </li>
          <li>Leise Dynamik, und jeder Akkord so abgewogen, dass seine Töne zusammen klingen.</li>
        </ul>
        <Plate caption="Die ersten dreizehn Takte der Gymnopédie Nr. 1: die wiegenden Akkorde, dann die Melodie.">
          <Excerpt
            piece="satie-gymnopedie-1"
            from="1"
            to="13"
            bpm={72}
            source="Satie, Gymnopédie Nr. 1, Takte 1–13"
          />
        </Plate>
      </Section>

      <Section id="phrases" title="Phrasen und Perioden">
        <p>
          Musik besteht aus <strong>Phrasen</strong>, so wie ein Text aus Sätzen, oft vier Takte
          lang. Zwei Phrasen, die zusammengehören, eine Frage und ihre Antwort, bilden eine{' '}
          <strong>Periode</strong>. Die Frage endet offen, oft mit einem Halbschluss auf V; die
          Antwort beginnt genauso und endet auf I, in der Tonika.
        </p>
        <p>
          Wer die Phrasen kennt, spielt und lernt ein Stück leichter: Gestalte jede für sich, atme
          zwischen ihnen und lerne das Stück Phrase für Phrase. Die Formen im nächsten Abschnitt
          bestehen aus Phrasen, wie eine Geschichte aus Sätzen besteht.
        </p>
      </Section>

      <Section id="forms" title="Formen">
        <p>
          Die <strong>Form</strong> eines Stücks ist die Abfolge seiner Teile: welche wiederkehren
          und welche neu sind. Die Teile bekommen Buchstaben: A für den ersten, B für den nächsten
          neuen und A′ für ein leicht verändertes A. Diesen Formen wirst du am häufigsten begegnen.
        </p>
        <ul>
          <li>
            <strong>Zweiteilige Form</strong>, A B, meist wird jede Hälfte wiederholt. Die erste
            Hälfte führt in eine andere Tonart oder bleibt in der Grundtonart; die zweite geht
            weiter weg und kehrt zurück. Die meisten Barocktänze sind zweiteilig, auch die beiden
            Menuette: Das in g-Moll beendet seine erste Hälfte in B-Dur.
          </li>
          <li>
            <strong>Dreiteilige Form</strong>, A B A: eine Melodie, ein Mittelteil als Kontrast und
            wieder die Melodie. Tschaikowskys „Altfranzösisches Lied“ ist ein kleines Beispiel, a a
            b a; die Musette D-Dur wird dreiteilig, wenn am Ende die erste Hälfte noch einmal
            gespielt wird, wie es üblich war.
          </li>
          <li>
            <strong>Rondo</strong>, A B A C A: Das Hauptthema kehrt zwischen neuen Zwischenteilen
            immer wieder. „Für Elise“ ist eines: Die berühmte Melodie kommt nach jedem der zwei
            andersartigen Zwischenteile wieder. In der Bibliothek steht der erste Teil, der selbst
            ein kleines a b a ist.
          </li>
          <li>
            <strong>Thema mit Variationen</strong>: eine Melodie, dann dieselbe Melodie wieder und
            wieder, jedes Mal verändert, in Rhythmus, Harmonie oder Stimmung. Die „Ode an die
            Freude“ ist das Thema von Variationen im Finale von Beethovens 9. Sinfonie.
          </li>
        </ul>
        <Plate
          wide
          caption="Vier Stücke aus der Bibliothek, so wie sie gespielt werden, mit allen Wiederholungen; jeder Teil ist so lang wie seine Takte. Wähle ein Stück und dann einen Teil, um ihn zu hören."
        >
          <FormTimeline
            forms={['period', 'binary', 'songForm', 'rondoSection']}
            labels={FORM_NAMES}
            readouts={{
              period:
                'Eine Periode und mehr: Die erste Phrase fragt und endet auf D; die zweite antwortet und endet auf C. Dann eine neue Phrase und noch einmal die Antwort.',
              binary:
                'Zweiteilig: zwei Hälften zu sechzehn Takten, jede wiederholt. Die zweite geht nach D-Dur und kehrt nach G-Dur zurück.',
              songForm:
                'Dreiteilig, a a b a: zweimal die Melodie, ein neuer Mittelteil und noch einmal die Melodie.',
              rondoSection:
                'Der A-Teil eines Rondos: die Melodie, ein kurzer Mittelteil, wieder die Melodie, beide Hälften wiederholt.',
            }}
          />
        </Plate>
        <p>
          Manche Namen sagen, wofür ein Stück da ist, nicht wie es gebaut ist. Ein{' '}
          <strong>Präludium</strong> spielte man einst vor etwas anderem; das von Bach steht vor
          einer Fuge, Chopins Préludes stehen für sich, oft mit einem einzigen Gedanken. Mit einer{' '}
          <strong>Etüde</strong> übst du eine bestimmte Fertigkeit, bei Burgmüller zum Beispiel
          gleichmäßige Läufe. Ein <strong>Charakterstück</strong> ist ein kurzes Stück mit einem
          Titel und einer Stimmung, wie Schumanns „Soldatenmarsch“.
        </p>
        <Aside title="Die Sonatenform, kurz gesagt">
          <p>
            Viele erste Sätze von Sonaten und Sinfonien stellen zwei Themen vor, das zweite in einer
            anderen Tonart, und führen sie dann in der Durchführung durch weitere Tonarten. Danach
            kehren beide wieder, und diesmal stehen beide in der Grundtonart.
          </p>
        </Aside>
      </Section>

      <Section id="try-it" title="Probier es aus">
        <p>Hör dir ein paar Ausschnitte an und nenne ihre Epoche, dann benenne einige Formen.</p>
        <Plate>
          <ChoiceQuiz prompt="Stile und Formen." questions={QUESTIONS} onComplete={complete} />
        </Plate>
        <p>
          Unter <Link href="/pieces">Stücke</Link> stehen bei jedem Stück Epoche und Form. Bevor du
          eines lernst, such seine Teile und markiere, wo jeder beginnt.
        </p>
      </Section>
    </>
  );
}
