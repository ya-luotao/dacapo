import { ChoiceQuiz, SequenceExercise } from '../exercises.tsx';
import { Aside, Plate, Section } from '../kit.tsx';
import { useCompleteLesson } from '../lesson.ts';
import { majorScaleRun } from '../notes.ts';
import { KeySignatures, ScaleBuilder, SignatureCard } from '../theoryFigures.tsx';

const RANGE: readonly [number, number] = [53, 83]; // F3–B5
const G_MAJOR = majorScaleRun('G');
const F_MAJOR = majorScaleRun('F');
const KEYS = ['C-Dur', 'G-Dur', 'D-Dur', 'F-Dur', 'B-Dur'];
const SIGNATURES: readonly [string, number][] = [
  ['G', 1],
  ['F', 3],
  ['D', 2],
  ['Bb', 4],
  ['C', 0],
];

export default function Lesson() {
  const complete = useCompleteLesson();
  return (
    <>
      <p>
        Eine Tonleiter führt Ton für Ton von einer Taste bis zum gleichnamigen Ton eine Oktave
        höher. Aus der Durtonleiter sind die meisten Melodien gemacht, und jede Durtonleiter ist
        gleich gebaut, egal auf welcher Taste sie beginnt.
      </p>

      <Section id="pattern" title="Ganz, ganz, halb, ganz, ganz, ganz, halb">
        <p>
          Spiele die weißen Tasten von C bis C: C D E F G A H C. Miss jetzt jeden Schritt: ganz,
          ganz, halb (E–F), ganz, ganz, ganz, halb (H–C). Diese Folge aus Ganz- und Halbtönen{' '}
          <em>ist</em> die Durtonleiter.
        </p>
        <p>
          Beginne auf einer beliebigen anderen Taste mit derselben Folge, und du bekommst die
          Durtonleiter dieser Taste. Von G aus brauchst du dafür Fis statt F, von F aus B statt H.
        </p>
        <Plate
          wide
          caption="Wähle eine Tonart und hör dir die Tonleiter an: Die Klaviatur markiert ihre Töne, die Reihe zeigt die Schritte (1 ist ein Ganzton, ½ ein Halbton)."
        >
          <ScaleBuilder
            staffLabel="Die Durtonleiter im Violinsystem"
            labels={{
              tonic: 'Tonart',
              accidentals: 'Vor den Noten',
              signature: 'Am Zeilenanfang',
              steps: 'Die Schritte der Tonleiter',
              whole: '1',
              half: '½',
            }}
          />
        </Plate>
        <Aside title="Jeder Stammton einmal">
          <p>
            In einer Durtonleiter kommt jeder der sieben Stammtöne C D E F G A H genau einmal vor,
            mit oder ohne Vorzeichen. Deshalb hat G-Dur ein Fis und kein Ges: Das G ist schon
            vergeben, an den Grundton selbst.
          </p>
        </Aside>
      </Section>

      <Section id="key-signature" title="Die Vorzeichen der Tonart">
        <p>
          In einem Stück in G-Dur bräuchte jedes F ein Kreuz. Stattdessen schreibt man das Kreuz nur
          einmal, am Anfang jeder Zeile direkt nach dem Schlüssel: Das sind die{' '}
          <strong>Vorzeichen der Tonart</strong>. Hier heißt das: Jedes F ist ein Fis, in jeder
          Oktave, solange kein Auflösungszeichen etwas anderes sagt.
        </p>
        <p>
          Kreuze kommen immer in derselben Reihenfolge dazu:{' '}
          <strong>Fis Cis Gis Dis Ais Eis His</strong>. Bei den Bes ist sie umgekehrt, also H E A D
          G C F, jeweils mit Be: <strong>B Es As Des Ges Ces Fes</strong>. G-Dur hat ein Kreuz,
          D-Dur zwei, F-Dur hat ein Be, B-Dur zwei.
        </p>
        <Plate caption="Die Vorzeichen von sieben Tonarten im Klaviersystem. Stell die Tonleiter oben auf „Am Zeilenanfang“ um: Dann verschwinden die Kreuze und Bes vor den einzelnen Noten.">
          <KeySignatures
            staffLabel="Die Vorzeichen einer Tonart im Klaviersystem"
            none="Keine Kreuze oder Bes"
          />
        </Plate>
        <Aside title="So erkennst du die Tonart">
          <p>
            Bei Kreuzen liegt der Grundton einen Halbton über dem letzten Kreuz: Fis führt zu G-Dur,
            Cis zu D-Dur. Bei Bes nennt dir das vorletzte Be die Tonart: B und Es ergeben B-Dur. Ein
            einziges Be ist F-Dur. Das lernst du am besten auswendig.
          </p>
        </Aside>
      </Section>

      <Section id="try-it" title="Probier es aus">
        <p>
          Spiele zwei Tonleitern mit der rechten Hand, hinauf und wieder hinunter. Die Zahlen auf
          den Tasten zeigen dir die Finger. Aufwärts wandert der Daumen unter der Hand durch zur
          nächsten Taste: in G-Dur nach dem dritten Finger, in F-Dur nach dem vierten (auf B).
        </p>
        <Plate>
          <SequenceExercise
            range={RANGE}
            keys={G_MAJOR.keys}
            fingers={G_MAJOR.fingers}
            prompt="G-Dur, rechte Hand, hinauf und hinunter."
          />
        </Plate>
        <Plate>
          <SequenceExercise
            range={RANGE}
            keys={F_MAJOR.keys}
            fingers={F_MAJOR.fingers}
            prompt="F-Dur, rechte Hand: Achte auf das B."
          />
        </Plate>
        <Plate>
          <ChoiceQuiz
            prompt="Welche Durtonart hat diese Vorzeichen?"
            questions={SIGNATURES.map(([tonic, answer]) => ({
              id: tonic,
              figure: <SignatureCard tonic={tonic} label="Die Vorzeichen einer Tonart" />,
              options: KEYS,
              answer,
            }))}
            onComplete={complete}
          />
        </Plate>
        <p>
          Unter Tonleitern geht es in dacapo weiter: mit allen Dur- und Molltonarten, über eine bis
          vier Oktaven, mit beiden Händen und mit einer Messung, wie gleichmäßig du spielst.
        </p>
      </Section>
    </>
  );
}
