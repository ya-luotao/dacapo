import { Link } from 'wouter';
import { ChoiceQuiz, type ChoiceQuestion } from '../exercises.tsx';
import { Aside, Plate, Section } from '../kit.tsx';
import { useCompleteLesson } from '../lesson.ts';
import { LegatoPedalling, PedalExercise, PedalledChords } from '../pedalFigures.tsx';

const USES = {
  none: 'Ohne Pedal',
  held: 'Durchgehalten',
  changed: 'Gewechselt',
  signs: 'Ped. und ✱',
  line: 'Linie',
};

const QUESTIONS: readonly ChoiceQuestion[] = [
  {
    id: 'dampers',
    question: 'Welches Pedal hebt alle Dämpfer von den Saiten?',
    figure: null,
    options: ['Das linke', 'Das mittlere', 'Das rechte'],
    answer: 2,
  },
  {
    id: 'una-corda',
    question: 'Was verlangt „una corda“ in den Noten?',
    figure: null,
    options: ['Das linke Pedal', 'Das rechte Pedal', 'Nur einen Finger'],
    answer: 0,
  },
  {
    id: 'star',
    question: 'Was bedeutet ✱ nach Ped. unter dem Notensystem?',
    figure: null,
    options: ['Pedal loslassen', 'Pedal treten', 'Den Ton lauter spielen'],
    answer: 0,
  },
  {
    id: 'notch',
    question: 'Was verlangt eine Zacke in der Pedallinie?',
    figure: null,
    options: [
      'Hoch und gleich wieder runter: ein Pedalwechsel',
      'Das Pedal loslassen und oben lassen',
      'Das Pedal halb treten',
    ],
    answer: 0,
  },
  {
    id: 'when-up',
    question: 'Wann kommt das Pedal beim Legatopedal hoch?',
    figure: null,
    options: [
      'Kurz nach dem Anschlag des neuen Akkords',
      'Kurz vor dem neuen Akkord',
      'Am Taktstrich',
    ],
    answer: 0,
  },
  {
    id: 'early',
    question: 'Du hebst das Pedal, bevor du den neuen Akkord spielst. Was hörst du?',
    figure: null,
    options: ['Eine Lücke im Klang', 'Beide Akkorde ineinander verwischt', 'Keinen Unterschied'],
    answer: 0,
  },
  {
    id: 'late',
    question: 'Du hebst es erst lange nach dem neuen Akkord. Was hörst du?',
    figure: null,
    options: ['Beide Akkorde ineinander verwischt', 'Eine Lücke im Klang', 'Einen leiseren Akkord'],
    answer: 0,
  },
  {
    id: 'harmony',
    question: 'Wann wechselt man das Pedal normalerweise?',
    figure: null,
    options: ['Wenn die Harmonie wechselt', 'Auf jedem Schlag', 'Nur am Ende eines Stücks'],
    answer: 0,
  },
  {
    id: 'heel',
    question: 'Wo ist deine Ferse, wenn du das Pedal trittst?',
    figure: null,
    options: ['Auf dem Boden', 'Auf dem Pedal', 'In der Luft'],
    answer: 0,
  },
];

export default function Lesson() {
  const complete = useCompleteLesson();
  return (
    <>
      <p>
        Ein Flügel hat drei Pedale, und das rechte wird in fast jedem Stück gebraucht, das seit
        Chopins Zeit entstanden ist. Gut eingesetzt verbindet es, was die Hände nicht verbinden
        können, und bringt das Klavier zum Klingen; achtlos eingesetzt verschmiert es alles. In
        dieser Lektion siehst du, was jedes Pedal tut und wie du das rechte sauber wechselst.
      </p>

      <Section id="three-pedals" title="Drei Pedale">
        <ul>
          <li>
            <strong>Rechts: das Haltepedal</strong>, auch Dämpferpedal genannt. Es hebt alle Dämpfer
            auf einmal von den Saiten, wie die Lektion{' '}
            <Link href="/learn/inside">Das Innenleben des Klaviers</Link> zeigt: Die Töne klingen
            weiter, wenn du die Tasten loslässt, und andere Saiten schwingen mit. Wenn in der Musik
            einfach vom „Pedal“ die Rede ist, ist meist dieses gemeint.
          </li>
          <li>
            <strong>Links: das Una-corda-Pedal</strong>, von <em>una corda</em> („eine Saite“). Beim
            Flügel schiebt es die ganze Mechanik ein wenig zur Seite, sodass jeder Hammer weniger
            Saiten trifft: Der Klang wird leiser und weicher in der Farbe. <em>Tre corde</em> („drei
            Saiten“) heißt, dass du es wieder loslässt. Beim Klavier rückt es die Hämmer näher an
            die Saiten, und das macht die Töne nur leiser.
          </li>
          <li>
            <strong>Mitte: das Sostenuto-Pedal</strong>, an den meisten Flügeln. Es hält nur die
            Dämpfer oben, die beim Treten schon gehoben sind: Spiele einen Basston, tritt das
            mittlere Pedal, und dieser Ton klingt weiter, während alles danach klar bleibt. An
            vielen Klavieren ist das mittlere Pedal stattdessen ein <strong>Moderator</strong>: Es
            senkt einen Filzstreifen zwischen Hämmer und Saiten, damit man sehr leise üben kann.
          </li>
        </ul>
        <p>
          Die meisten Digitalpianos haben ein Haltepedal, manche alle drei Pedale. Über ein
          MIDI-Keyboard erkennt diese App auch das Haltepedal, genau wie die Tasten.
        </p>
        <Aside title="Kein Lautstärkeregler">
          <p>
            Das Una-corda-Pedal verändert eher die Klangfarbe als die Lautstärke. Leise spielen
            musst du trotzdem mit den Fingern.
          </p>
        </Aside>
      </Section>

      <Section id="pressing" title="So trittst du das Pedal">
        <ul>
          <li>Nimm den rechten Fuß; die Ferse steht vor dem Pedal auf dem Boden.</li>
          <li>
            Tritt mit dem Fußballen, die Bewegung kommt aus dem Fußgelenk. Der Fuß bleibt auf dem
            Pedal, auch wenn es hochkommt, dann klappert und poltert nichts.
          </li>
          <li>
            Tritt es ganz hinunter und lass es ganz hochkommen: Halb getreten hält es die Töne nicht
            richtig und dämpft sie auch nicht richtig.
          </li>
          <li>
            Der linke Fuß steht flach auf dem Boden, oder beim Una-corda-Pedal, wenn du es brauchst.
          </li>
        </ul>
      </Section>

      <Section id="marks" title="Pedalzeichen">
        <p>
          Das Haltepedal wird unter dem Basssystem notiert. In älteren Noten steht <em>Ped.</em>, wo
          es hinuntergeht, und ein Stern, ✱, wo es hochkommt. Neuere zeichnen eine Linie: Sie
          beginnt dort, wo das Pedal hinuntergeht, und jede Zacke darin ist ein Wechsel, hoch und
          gleich wieder runter. Steht nichts in den Noten, wird das Pedal oft trotzdem erwartet;
          dann entscheidest du mit deiner Lehrkraft.
        </p>
        <Plate caption="Dasselbe Pedal auf zwei Arten notiert: runter beim ersten Akkord, gewechselt bei jedem neuen, hoch am Schluss.">
          <PedalledChords
            uses={['changed']}
            marks={['signs', 'line']}
            labels={USES}
            staffLabel="Vier Akkorde, C, F, G und C, im Klaviersystem, darunter die Pedalzeichen"
          />
        </Plate>
      </Section>

      <Section id="legato-pedalling" title="Das Pedal wechseln: Legatopedal">
        <p>
          Damit sich ein Akkord mit dem nächsten verbindet, muss das Pedal den alten loslassen und
          den neuen auffangen, ohne Lücke und ohne Verwischen. Der Trick: Du wechselst es{' '}
          <strong>nach</strong> dem neuen Akkord, nicht mit ihm. Spiele den neuen Akkord, heb dann
          das Pedal und tritt es gleich wieder, während du die Tasten hältst. Die Dämpfer fallen
          einen Moment lang auf die Saiten und lassen den alten Akkord verstummen; den neuen halten
          deine Finger noch, bis das Pedal ihn auffängt.
        </p>
        <p>
          Der Fuß bewegt sich kurz nach den Händen, nie zusammen mit ihnen. Das nennt man{' '}
          <strong>Legatopedal</strong> oder <strong>synkopiertes Pedal</strong>. Hebst du das Pedal
          vor dem neuen Akkord, reißt der Klang ab: eine <strong>Lücke</strong>. Hebst du es zu
          spät, klingt der alte Akkord in den neuen hinein: Der Klang <strong>verwischt</strong>.
        </p>
        <Plate
          wide
          caption="Sieh dir vier Akkorde an, bei denen das Pedal rechtzeitig, zu früh und zu spät gewechselt wird: oben die Tasten, in der Mitte das Pedal, unten das, was du hörst. Spielst du selbst Akkorde mit Keyboard und Pedal, folgt dir die Abbildung."
        >
          <LegatoPedalling
            labels={{
              clean: 'Rechtzeitig',
              early: 'Zu früh',
              late: 'Zu spät',
              watch: 'Ansehen',
            }}
            readouts={{
              clean:
                'Kurz nach jedem Akkord hoch und gleich wieder runter: Jeder Akkord klingt bis zum nächsten, und jeder steht für sich.',
              early:
                'Schon vor jedem Akkord hoch: Der Klang bricht ab, und der neue Akkord beginnt nach einer Stille.',
              late: 'Erst lange nach jedem Akkord hoch: Der alte Akkord klingt unter dem neuen weiter.',
            }}
            live="Deine Tasten und dein Pedal, während du spielst."
          />
        </Plate>
        <Aside title="Sprich beim Spielen mit">
          <p>
            „Spielen, hoch-runter.“ Erst der Akkord, dann der Fuß. Übe das langsam, einen Akkord
            nach dem anderen, bis der Fuß den Händen von selbst folgt.
          </p>
        </Aside>
      </Section>

      <Section id="when" title="Wann du wechselst">
        <p>
          Wechsle das Pedal immer, wenn die Harmonie wechselt, meist also bei jedem neuen Akkord der
          linken Hand. Bleibt es während einer Harmonie unten, klingen ihre Töne zusammen, wie sie
          sollen; bleibt es bis in die nächste hinein unten, verwischen die beiden Akkorde.
        </p>
        <Plate caption="Die vier Akkorde ohne Pedal, mit durchgehaltenem Pedal und mit Wechsel bei jedem Akkord. Nur der Wechsel verbindet sie und hält sie trotzdem klar.">
          <PedalledChords
            uses={['none', 'held', 'changed']}
            marks={['line']}
            labels={USES}
            readouts={{
              none: 'Die Hand muss jeden Akkord verlassen, um den nächsten zu erreichen: Dazwischen sind Lücken.',
              held: 'Jeder Akkord klingt in den nächsten hinein: Alles verwischt.',
              changed:
                'Das Pedal fängt jeden Akkord auf und lässt ihn beim nächsten los: verbunden und klar.',
            }}
            staffLabel="Vier Akkorde, C, F, G und C, im Klaviersystem, darunter die Pedalzeichen"
          />
        </Plate>
        <p>
          Fortgeschrittene heben das Pedal auch nur ein Stück, sodass die Dämpfer die Saiten gerade
          streifen: Dieses <strong>Halbpedal</strong> macht den Klang dünner, ohne ihn zu beenden.
        </p>
        <p>Lass das Pedal ganz oder fast ganz weg, wo es die Musik trüben würde:</p>
        <ul>
          <li>bei Bach und fast aller Musik seiner Zeit, wo die Finger für das Legato sorgen;</li>
          <li>in schnellen Tonleitern und Läufen, deren Töne sonst ineinander verschwimmen;</li>
          <li>bei Staccato-Tönen, die das Pedal wieder lang machen würde.</li>
        </ul>
        <p>Im Zweifel hör hin: Klingt es trüb, wechsle öfter oder tritt das Pedal weniger tief.</p>
      </Section>

      <Section id="try-it" title="Probier es aus: vier Akkorde">
        <p>
          Spiele die vier Akkorde mit der rechten Hand und wechsle nach jedem das Pedal. Tritt es
          zum ersten Mal nach dem ersten Akkord. Danach gilt bei jedem neuen: spielen, Pedal hoch,
          Pedal runter. Ein Wechsel ist sauber, wenn das Pedal innerhalb einer Viertelsekunde nach
          dem Akkord hochkommt und innerhalb von 0,4 Sekunden wieder unten ist. Dafür brauchst du
          ein MIDI-Keyboard mit angeschlossenem Haltepedal.
        </p>
        <Plate>
          <PedalExercise
            prompt="C, F, G und C: Spiele jeden Akkord und wechsle dann das Pedal."
            skipTo="test-yourself"
            needsPedal="Für diese Übung brauchst du ein Haltepedal an einem MIDI-Keyboard. Du kannst sie überspringen; die Fragen darunter schließen die Lektion ab."
            summary="{clean} von {total} Wechseln sauber."
            verdicts={{
              pending: 'Wechsel {n}: …',
              clean:
                'Wechsel {n}: sauber, {up} ms nach dem Akkord hoch und {down} ms später wieder runter.',
              early: 'Wechsel {n}: {ms} ms vor dem Akkord gehoben, eine Lücke im Klang.',
              late: 'Wechsel {n}: {ms} ms nach dem Akkord gehoben, der Klang verwischt.',
              held: 'Wechsel {n}: vor dem nächsten Akkord nicht gehoben, die Akkorde sind verwischt.',
              slow: 'Wechsel {n}: erst {ms} ms später wieder unten, der Akkord wurde nicht gehalten.',
              none: 'Wechsel {n}: Das Pedal war nicht unten.',
            }}
          />
        </Plate>
      </Section>

      <Section id="test-yourself" title="Teste dich selbst">
        <Plate>
          <ChoiceQuiz prompt="Die Pedale." questions={QUESTIONS} onComplete={complete} />
        </Plate>
        <p>
          Auf der Seite Spielen bleiben die Tasten, die das Pedal hält, beleuchtet. So siehst du,
          was noch klingt. Probiere dort die Akkorde eines beliebigen Stücks aus und wechsle bei
          jedem das Pedal.
        </p>
      </Section>
    </>
  );
}
