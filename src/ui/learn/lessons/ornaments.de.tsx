import { ChoiceQuiz, SequenceExercise, type ChoiceQuestion } from '../exercises.tsx';
import { Aside, Plate, Section } from '../kit.tsx';
import { useCompleteLesson } from '../lesson.ts';
import { OrnamentCard, Ornaments, SpreadAndPause } from '../ornamentFigures.tsx';

const RANGE: readonly [number, number] = [60, 83]; // C4–B5

const LABELS = {
  written: 'Notiert',
  played: 'Gespielt',
  slowly: 'Langsam',
  atTempo: 'Im Tempo',
  acciaccatura: 'Kurzer Vorschlag',
  appoggiatura: 'Langer Vorschlag',
  mordent: 'Mordent',
  invertedMordent: 'Pralltriller',
  turn: 'Doppelschlag',
  trillUpper: 'Von oben',
  trillMain: 'Von der Hauptnote',
};

const STAFF_LABELS = {
  acciaccatura: 'G, dann A mit einem kurzen Vorschlag H davor, dann G',
  appoggiatura: 'G, dann A mit einem langen Vorschlag H davor, dann G',
  mordent: 'Takt 5 aus dem Menuett G-Dur: ein C mit Mordent, dann D, C, H und A',
  invertedMordent: 'Ein C mit Pralltriller, dann D, C, H und A',
  turn: 'Ein D mit einem Doppelschlag darüber, dann C und H',
  trillUpper: 'Ein D mit Triller, der mit C und D endet, dann C',
  trillMain: 'Ein D mit Triller, der mit C und D endet, dann C',
};

const WHICH = 'Welche Verzierung ist das?';
const ORNAMENTS = ['Mordent', 'Pralltriller', 'Doppelschlag', 'Triller'];
const GRACES = ['Kurzer Vorschlag', 'Langer Vorschlag'];

const QUESTIONS: readonly ChoiceQuestion[] = [
  {
    id: 'mordent',
    question: WHICH,
    figure: <OrnamentCard name="mordent" label="Eine Note mit einer Verzierung darüber" />,
    options: ORNAMENTS,
    answer: 0,
  },
  {
    id: 'turn',
    question: WHICH,
    figure: <OrnamentCard name="turn" label="Eine Note mit einer Verzierung darüber" />,
    options: ORNAMENTS,
    answer: 2,
  },
  {
    id: 'inverted',
    question: WHICH,
    figure: <OrnamentCard name="invertedMordent" label="Eine Note mit einer Verzierung darüber" />,
    options: ORNAMENTS,
    answer: 1,
  },
  {
    id: 'trill',
    question: WHICH,
    figure: <OrnamentCard name="trillUpper" label="Eine Note mit einer Verzierung darüber" />,
    options: ORNAMENTS,
    answer: 3,
  },
  {
    id: 'acciaccatura',
    question: 'Welcher Vorschlag ist das?',
    figure: <OrnamentCard name="acciaccatura" label="Eine kleine Note vor einer Hauptnote" />,
    options: GRACES,
    answer: 0,
  },
  {
    id: 'appoggiatura',
    question: 'Und dieser?',
    figure: <OrnamentCard name="appoggiatura" label="Eine kleine Note vor einer Hauptnote" />,
    options: GRACES,
    answer: 1,
  },
  {
    id: 'mordent-notes',
    question: 'Welche Töne spielt dieser Mordent in G-Dur?',
    figure: <OrnamentCard name="mordent" label="Ein C mit einem Mordent darüber" />,
    options: ['C H C', 'C D C', 'D C H C'],
    answer: 0,
  },
  {
    id: 'baroque-trill',
    question: 'Wo beginnt ein Triller in Bachs Musik?',
    figure: null,
    options: ['Auf der Note darüber', 'Auf der notierten Note', 'Auf der Note darunter'],
    answer: 0,
  },
  {
    id: 'fermata',
    question: 'Was verlangt dieses Zeichen über der letzten Note?',
    figure: <OrnamentCard name="fermata" label="Drei Noten, über der letzten steht eine Fermate" />,
    options: ['Länger halten als notiert', 'Kurz spielen', 'Mit einem Triller spielen'],
    answer: 0,
  },
  {
    id: 'arpeggio',
    question: 'Und diese Wellenlinie vor einem Akkord?',
    figure: (
      <OrnamentCard name="arpeggio" label="Zwei Akkorde, vor dem ersten steht eine Wellenlinie" />
    ),
    options: ['Von unten nach oben brechen', 'Lauter spielen', 'Den obersten Ton trillern'],
    answer: 0,
  },
];

export default function Lesson() {
  const complete = useCompleteLesson();
  return (
    <>
      <p>
        Die Musik der Zeit Bachs und Mozarts schmückt ihre Töne aus: mit kleinen Noten davor und mit
        Zeichen darüber, die für eine schnelle Tongruppe stehen. Das sind die{' '}
        <strong>Verzierungen</strong>. Jede ist eine Abkürzung. Deshalb schreibt diese Lektion unter
        jeder die Noten aus, für die sie steht, und spielt sie langsam und im Tempo vor.
      </p>

      <Section id="grace-notes" title="Vorschläge">
        <p>
          Eine <strong>Vorschlagsnote</strong> ist eine kleine Note vor einer Hauptnote. Sie hat im
          Takt keine eigene Zeit, sondern nimmt sie sich von einer Note neben ihr.
        </p>
        <ul>
          <li>
            Ist der Hals durchgestrichen, ist es ein <strong>kurzer Vorschlag</strong>, italienisch{' '}
            <em>acciaccatura</em>, eine „gequetschte“ Note: Spiele sie so schnell du kannst, kurz
            vor dem Schlag, sodass die Hauptnote trotzdem pünktlich zu kommen scheint.
          </li>
          <li>
            Ohne den Strich ist es ein <strong>langer Vorschlag</strong>, italienisch{' '}
            <em>appoggiatura</em>, eine „angelehnte“ Note: Sie kommt auf den Schlag und nimmt sich
            ihre Zeit von der Hauptnote, meist die Hälfte. Die Hauptnote kommt später und etwas
            leiser, als würde sie sich zurücklehnen.
          </li>
        </ul>
        <Plate caption="Jeder Vorschlag, wie er notiert ist, und darunter, wie er gespielt wird. Hör ihn erst langsam, dann im Tempo: Der kurze huscht vorbei, der lange nimmt dem A die Hälfte seiner Zeit.">
          <Ornaments
            names={['acciaccatura', 'appoggiatura']}
            labels={LABELS}
            staffLabels={STAFF_LABELS}
          />
        </Plate>
      </Section>

      <Section id="mordents" title="Mordent und Pralltriller">
        <p>
          Ein <strong>Mordent</strong> ist ein schneller Wechsel zum Nachbarton und zurück, auf den
          Schlag: der Ton, sein Nachbar, wieder der Ton, der dann für den Rest seiner Länge
          liegenbleibt. Das Zeichen mit dem kurzen senkrechten Strich geht zum Ton darunter. Ohne
          den Strich geht es zum Ton darüber und heißt <strong>Pralltriller</strong>.
        </p>
        <p>
          Bei den Namen herrscht Durcheinander: Manche Bücher sprechen vom unteren und vom oberen
          Mordent, im Englischen heißt der Pralltriller „inverted mordent“, also umgekehrter
          Mordent, und mancherorts ist mit „Mordent“ gerade der andere gemeint. Richte dich nach dem
          Zeichen, nicht nach dem Namen. Der Nachbar ist der nächste Ton der Tonart, außer ein
          kleines Kreuz oder Be am Zeichen sagt etwas anderes.
        </p>
        <Plate caption="Takt 5 aus dem Menuett G-Dur, zu finden bei den Stücken: Sein C hat einen Mordent, C H C. Wähle den Pralltriller, um stattdessen C D C zu hören.">
          <Ornaments
            names={['mordent', 'invertedMordent']}
            labels={LABELS}
            staffLabels={STAFF_LABELS}
          />
        </Plate>
        <Aside title="Bei den Stücken">
          <p>
            Das Menuett G-Dur hat Mordente auf dem C in den Takten 3 und 5 und noch einmal, wenn sie
            wiederkehren, dazu einen Pralltriller auf einem H kurz vor Schluss und eine kleine
            Vorschlagsnote vor dem A am Ende von Takt 8. Auch in seinem Gegenstück in g-Moll kommen
            Mordent und Pralltriller vor.
          </p>
        </Aside>
      </Section>

      <Section id="turn" title="Der Doppelschlag">
        <p>
          Das Zeichen für den <strong>Doppelschlag</strong> sieht aus wie ein liegendes S. Er
          umspielt den Ton: der Ton darüber, der Ton selbst, der Ton darunter und noch einmal der
          Ton selbst. Steht er über einer Note, beginnt er sofort, auf den Schlag. Steht er zwischen
          zwei Noten, hältst du die erste und spielst den Doppelschlag an ihrem Ende, als
          Überleitung zur nächsten.
        </p>
        <Plate caption="Ein Doppelschlag über dem D: E D C D, dann weiter zum C.">
          <Ornaments names={['turn']} labels={LABELS} staffLabels={STAFF_LABELS} />
        </Plate>
      </Section>

      <Section id="trill" title="Der Triller">
        <p>
          <strong>tr</strong> über einer Note, oft mit einer Wellenlinie dahinter, ist ein{' '}
          <strong>Triller</strong>: Wechsle schnell und gleichmäßig zwischen dem Ton und dem
          darüber, solange die Note dauert.
        </p>
        <p>
          Wo er beginnt, hängt davon ab, wann die Musik entstanden ist. Im Barock, bei Bach und
          Händel, beginnt ein Triller mit dem Ton darüber, auf den Schlag; ab dem 19. Jahrhundert
          beginnt er meist mit der notierten Note. Zwei kleine Noten am Ende schließen ihn mit einem
          Nachschlag ab: der Ton darunter, dann der Ton selbst, als Überleitung zum nächsten.
        </p>
        <Plate caption="Derselbe Triller auf zwei Arten: vom Ton darüber aus wie bei Bach und von der notierten Note aus wie in späterer Musik. Beide enden mit dem notierten Nachschlag, der zum C führt. Spiele ihn anfangs langsam, vier Töne pro Schlag.">
          <Ornaments
            names={['trillUpper', 'trillMain']}
            labels={LABELS}
            staffLabels={STAFF_LABELS}
          />
        </Plate>
        <Aside title="Gleichmäßig, nicht schnell">
          <p>
            Ein langsamer, gleichmäßiger Triller klingt viel besser als ein schneller, holpriger.
            Zähle anfangs die Töne mit und werde nur schneller, solange sie gleichmäßig bleiben.
          </p>
        </Aside>
      </Section>

      <Section id="spread-and-pause" title="Arpeggio und Fermate">
        <p>
          Eine senkrechte Wellenlinie vor einem Akkord heißt, dass du ihn brechen sollst, als{' '}
          <strong>Arpeggio</strong>: Spiele seine Töne schnell nacheinander von unten nach oben und
          halte jeden, sodass der oberste zuletzt klingt. Eine <strong>Fermate</strong> sieht aus
          wie ein Auge über einer Note oder Pause. Dort hält die Musik inne: Halte die Note oder
          Pause länger als notiert, oft etwa doppelt so lange. Wie lange genau, sagt dir dein
          Gefühl. Dann spielst du weiter.
        </p>
        <Plate caption="Hör dir beides mit und ohne Zeichen an: den Akkord erst gebrochen, dann gleichzeitig angeschlagen; den letzten Ton erst ausgehalten, dann wie notiert.">
          <SpreadAndPause
            labels={{
              arpeggio: 'Arpeggio',
              fermata: 'Fermate',
              with: 'Mit Zeichen',
              without: 'Ohne Zeichen',
            }}
            staffLabels={{
              arpeggio: 'Zwei C-Dur-Akkorde, vor dem ersten steht eine Wellenlinie',
              fermata: 'E, F und G, über dem G steht eine Fermate',
            }}
          />
        </Plate>
      </Section>

      <Section id="try-it" title="Probier es aus">
        <p>
          Benenne erst die Zeichen, dann spiele zwei davon ausgeschrieben, langsam und gleichmäßig.
        </p>
        <Plate>
          <ChoiceQuiz prompt="Verzierungen." questions={QUESTIONS} />
        </Plate>
        <Plate>
          <SequenceExercise
            range={RANGE}
            keys={[72, 71, 72, 74, 72, 71, 69]}
            prompt="Der Mordent aus dem Menuett, ausgeschrieben: C H C, dann D C H A."
          />
        </Plate>
        <Plate>
          <SequenceExercise
            range={RANGE}
            keys={[76, 74, 72, 74, 72, 71]}
            prompt="Ein Doppelschlag auf D, ausgeschrieben: E D C D, dann C und H."
            onComplete={complete}
          />
        </Plate>
        <p>
          Bei den Stücken stehen alle Verzierungen der Menuette in den Noten. Gewartet wird nur auf
          die Hauptnote. Die übrigen Töne der Verzierung und die Vorschlagsnoten zählen weder als
          richtig noch als falsch. Du kannst die Verzierung also spielen oder weglassen. Nach einem
          Durchgang steht im Bereich Ausdruck unter Verzierungen, welche du gespielt hast, welche
          nur teilweise und welche du ausgelassen hast.
        </p>
      </Section>
    </>
  );
}
