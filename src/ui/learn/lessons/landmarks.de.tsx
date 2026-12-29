import { ChoiceQuiz } from '../exercises.tsx';
import { Aside, Plate, Section } from '../kit.tsx';
import { useCompleteLesson } from '../lesson.ts';
import { writtenNote } from '../notes.ts';
import { StaffQuiz, type Card } from '../staffFigures.tsx';
import { IntervalCard, IntervalExplorer, LandmarkMap } from '../theoryFigures.tsx';

const LANDMARK_CARDS: readonly Card[] = [
  { pitch: 'G4', clef: 'treble' },
  { pitch: 'F3', clef: 'bass' },
  { pitch: 'C5', clef: 'treble' },
  { pitch: 'C4', clef: 'bass' },
  { pitch: 'C3', clef: 'bass' },
  { pitch: 'C6', clef: 'treble' },
  { pitch: 'C4', clef: 'treble' },
  { pitch: 'C2', clef: 'bass' },
];

const NEIGHBOUR_CARDS: readonly Card[] = [
  { pitch: 'D4', clef: 'treble' },
  { pitch: 'B4', clef: 'treble' },
  { pitch: 'E3', clef: 'bass' },
  { pitch: 'A4', clef: 'treble' },
  { pitch: 'G3', clef: 'bass' },
  { pitch: 'D5', clef: 'treble' },
  { pitch: 'B2', clef: 'bass' },
  { pitch: 'E4', clef: 'treble' },
];

const OPTIONS = ['Sekunde', 'Terz', 'Quarte', 'Quinte', 'Oktave'];
const PAIRS: readonly [string, string, number][] = [
  ['E4', 'F4', 0],
  ['G4', 'B4', 1],
  ['C4', 'G4', 3],
  ['A4', 'B4', 0],
  ['D4', 'F4', 1],
  ['E4', 'A4', 2],
  ['F4', 'C5', 3],
  ['C4', 'C5', 4],
];
const MIDI: Record<string, number> = {
  C4: 60,
  D4: 62,
  E4: 64,
  F4: 65,
  G4: 67,
  A4: 69,
  B4: 71,
  C5: 72,
};

export default function Lesson() {
  const complete = useCompleteLesson();
  return (
    <>
      <p>
        Jedes Mal die Linien von unten abzuzählen, ist mühsam und wird auch mit der Zeit nicht
        schneller. Wer gut vom Blatt liest, macht es anders: Ein paar Noten erkennt man sofort, und
        von dort sind es nur wenige Schritte bis zu jeder anderen.
      </p>

      <Section id="landmarks" title="Ein paar Noten, die du sofort erkennst">
        <p>
          Das sind die Orientierungsnoten. Übe sie, bis du nicht mehr über sie nachdenken musst:
        </p>
        <ul>
          <li>
            Das <strong>mittlere C</strong> (C4): die Hilfslinie zwischen den beiden Systemen.
          </li>
          <li>
            Das <strong>G im Violinsystem</strong> (G4): die Linie, um die sich der Violinschlüssel
            legt.
          </li>
          <li>
            Das <strong>F im Basssystem</strong> (F3): die Linie zwischen den zwei Punkten des
            Bassschlüssels.
          </li>
          <li>
            Das <strong>C im Violinsystem</strong> (C5): der dritte Zwischenraum des Violinsystems,
            und das <strong>C im Basssystem</strong> (C3): der zweite Zwischenraum des Basssystems.
          </li>
          <li>
            Das <strong>hohe C</strong> (C6): die zweite Hilfslinie über dem Violinsystem, und das{' '}
            <strong>tiefe C</strong> (C2): die zweite Hilfslinie unter dem Basssystem.
          </li>
        </ul>
        <Plate
          wide
          caption="Die sieben Orientierungsnoten. Wähle eine aus, um sie zu hören und ihre Taste zu sehen: Die fünf C liegen jeweils eine Oktave auseinander, von C2 bis C6."
        >
          <LandmarkMap label="Die Orientierungsnoten im Klaviersystem" />
        </Plate>
        <Aside title="Wie im Spiegel">
          <p>
            Das C im Violinsystem und das C im Basssystem sind gleich weit vom mittleren C entfernt,
            eines darüber, eines darunter. Zähle die Zwischenräume vom mittleren C aus, dann ist es
            jedes Mal der dritte: im Violinsystem von unten nach oben, im Basssystem von oben nach
            unten. Merk dir die beiden als Paar.
          </p>
        </Aside>
      </Section>

      <Section id="intervals" title="Schritte und Sprünge">
        <p>
          Der Abstand zwischen zwei Tönen heißt <strong>Intervall</strong>. Man zählt die Töne vom
          ersten bis zum letzten, beide mitgezählt: C–D sind zwei Töne: eine Sekunde. C–E sind drei:
          eine Terz. C–G sind fünf: eine Quinte. Und von einem C zum nächsten sind es acht: eine
          Oktave.
        </p>
        <p>
          Im Notensystem hat jedes Intervall seine eigene Form. Du erkennst sie, ohne eine der
          beiden Noten zu benennen:
        </p>
        <ul>
          <li>
            Eine <strong>Sekunde</strong> ist ein <strong>Schritt</strong>: von einer Linie zum
            nächsten Zwischenraum oder von einem Zwischenraum zur nächsten Linie. Auf der Klaviatur
            ist es die nächste weiße Taste.
          </li>
          <li>
            Eine <strong>Terz</strong> ist ein <strong>Sprung</strong>: von Linie zu Linie oder von
            Zwischenraum zu Zwischenraum. Eine weiße Taste wird übersprungen.
          </li>
          <li>
            Bei ungeraden Intervallen (Terz = 3, Quinte = 5) sind beide Noten von derselben Art:
            Linie und Linie oder Zwischenraum und Zwischenraum. Bei geraden (Sekunde = 2, Quarte =
            4, Oktave = 8) wechselt es: eine Linie und ein Zwischenraum.
          </li>
        </ul>
        <Plate caption="Wähle ein Intervall und hör es dir an. Mit „Noch ein Beispiel“ verschieben sich beide Noten, die Form bleibt gleich.">
          <IntervalExplorer
            staffLabel="Zwei Noten im Violinsystem"
            labels={{ 2: 'Sekunde', 3: 'Terz', 4: 'Quarte', 5: 'Quinte', 8: 'Oktave' }}
            shapes={{
              2: 'ein Schritt: Linie und Zwischenraum',
              3: 'ein Sprung: Linie und Linie oder Zwischenraum und Zwischenraum',
              4: 'drei Schritte: Linie und Zwischenraum',
              5: 'vier Schritte: Linie und Linie oder Zwischenraum und Zwischenraum',
              8: 'derselbe Notenname, acht Töne höher',
            }}
          />
        </Plate>
      </Section>

      <Section id="from-a-landmark" title="Von einer Orientierungsnote aus lesen">
        <p>
          Jetzt kommt beides zusammen. Wenn du eine Note nicht sofort erkennst, such die nächste
          Orientierungsnote und zähle die Schritte: Ein Schritt über dem mittleren C ist D4, ein
          Sprung über dem G im Violinsystem ist H4, ein Schritt unter dem F im Basssystem ist E3.
        </p>
        <p>
          Am Anfang fühlt sich das langsam an. Nach ein, zwei Wochen werden auch die Noten
          dazwischen zu Orientierungsnoten, und du hörst auf zu zählen.
        </p>
      </Section>

      <Section id="try-it" title="Probier es aus">
        <p>
          Zuerst kommen die Orientierungsnoten selbst. Dann erkennst du Intervalle an ihrer Form,
          und zum Schluss liest du die Noten in der Nähe.
        </p>
        <Plate>
          <StaffQuiz
            cards={LANDMARK_CARDS}
            ask="Spiele die Orientierungsnote, die im System steht."
          />
        </Plate>
        <Plate>
          <ChoiceQuiz
            prompt="Welches Intervall ist das?"
            questions={PAIRS.map(([low, high, answer]) => ({
              id: `${low}${high}`,
              figure: (
                <IntervalCard
                  low={low}
                  high={high}
                  label={`${writtenNote(low, 'de')} und ${writtenNote(high, 'de')}`}
                />
              ),
              options: OPTIONS,
              answer,
              sound: [MIDI[low]!, MIDI[high]!],
            }))}
          />
        </Plate>
        <Plate>
          <StaffQuiz
            cards={NEIGHBOUR_CARDS}
            ask="Such die nächste Orientierungsnote, zähle die Schritte und spiele die Note."
            onComplete={complete}
          />
        </Plate>
        <p>
          Genau das übst du unter Lesen, eine Note nach der anderen: Die Stufen beginnen rund um das
          mittlere C, nach und nach kommen höhere und tiefere Noten dazu, und die Noten, für die du
          am längsten brauchst, kommen immer wieder dran.
        </p>
      </Section>
    </>
  );
}
