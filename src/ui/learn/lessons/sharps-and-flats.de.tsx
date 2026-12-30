import { KeyQuiz } from '../exercises.tsx';
import { Aside, Plate, Section } from '../kit.tsx';
import { useCompleteLesson } from '../lesson.ts';
import { StaffQuiz, type Card } from '../staffFigures.tsx';
import { AccidentalExplorer, BarRule, SameKey, StepExplorer } from '../theoryFigures.tsx';

const RANGE: readonly [number, number] = [48, 83];

const STEPS: readonly { key: number; ask: string }[] = [
  { key: 65, ask: 'Ein Halbton über E4' },
  { key: 62, ask: 'Ein Ganzton über C4' },
  { key: 59, ask: 'Ein Halbton unter C4' },
  { key: 66, ask: 'Ein Ganzton über E4' },
  { key: 70, ask: 'Ein Halbton über A4' },
  { key: 60, ask: 'Ein Ganzton unter D4' },
  { key: 64, ask: 'Ein Halbton unter F4' },
  { key: 61, ask: 'Ein Ganzton über H3' },
];

const CARDS: readonly Card[] = [
  { pitch: 'F#4', clef: 'treble' },
  { pitch: 'Bb3', clef: 'bass' },
  { pitch: 'C#4', clef: 'treble' },
  { pitch: 'Eb4', clef: 'treble' },
  { pitch: 'G#3', clef: 'bass' },
  { pitch: 'Bb4', clef: 'treble' },
  { pitch: 'F#3', clef: 'bass' },
  { pitch: 'Ab4', clef: 'treble' },
];

export default function Lesson() {
  const complete = useCompleteLesson();
  return (
    <>
      <p>
        Bisher lag jede Note auf einer weißen Taste. Auch die schwarzen Tasten haben Namen, und um
        sie zu benennen, brauchst du den kleinsten Abstand auf dem Klavier: den Halbton.
      </p>

      <Section id="half-steps" title="Halbtöne und Ganztöne">
        <p>
          Ein <strong>Halbton</strong> ist der Abstand von einer Taste zur allernächsten, egal ob
          schwarz oder weiß, ohne eine Taste dazwischen. Von C nach Cis ist es ein Halbton, von E
          nach F auch, denn zwischen den beiden liegt keine schwarze Taste.
        </p>
        <p>
          Ein <strong>Ganzton</strong> besteht aus zwei Halbtönen: von C nach D oder von E nach Fis.
        </p>
        <Plate caption="Spiele oder klicke eine beliebige Taste: Die Tasten einen Halbton (oder einen Ganzton) darunter und darüber werden markiert.">
          <StepExplorer />
        </Plate>
        <Aside title="Die zwei weißen Halbtöne">
          <p>
            Nur zwischen E und F und zwischen H und C liegt keine schwarze Taste: Dort endet jeweils
            eine Gruppe schwarzer Tasten. Überall sonst sind zwei benachbarte weiße Tasten einen
            Ganzton voneinander entfernt.
          </p>
        </Aside>
      </Section>

      <Section id="signs" title="Kreuz, Be und Auflösungszeichen">
        <p>
          Ein <strong>Kreuz</strong> ♯ erhöht einen Ton um einen Halbton: Aus F wird Fis, die Taste
          direkt rechts von F. Ein <strong>Be</strong> ♭ erniedrigt ihn um einen Halbton: Aus H wird
          B, die Taste direkt links von H. Ein <strong>Auflösungszeichen</strong> ♮ hebt beides
          wieder auf, und du spielst die einfache weiße Taste.
        </p>
        <p>
          Im Notensystem steht das Zeichen vor der Note, auf derselben Linie oder im selben
          Zwischenraum. Im Namen hängst du dafür hinten eine Silbe an: <strong>-is</strong> für ein
          Kreuz (Cis, Fis, Gis), <strong>-es</strong> für ein Be (Des, Ges). Drei Namen mit Be
          weichen davon ab: Aus E wird <strong>Es</strong>, aus A wird <strong>As</strong> und aus H
          wird <strong>B</strong>.
        </p>
        <Plate caption="Wähle ein Zeichen und tippe dann auf eine Linie oder einen Zwischenraum, um die Note dorthin zu setzen. Das Zeichen ändert nicht ihren Platz, nur die Taste: Sie rückt einen Halbton weiter.">
          <AccidentalExplorer
            staffLabel="Eine Note mit Kreuz, Auflösungszeichen oder Be"
            labels={{ flat: 'Be ♭', natural: 'Auflösungszeichen ♮', sharp: 'Kreuz ♯' }}
          />
        </Plate>
      </Section>

      <Section id="two-names" title="Eine Taste, zwei Namen">
        <p>
          Jede schwarze Taste hat zwei Namen. Die Taste zwischen C und D heißt <strong>Cis</strong>{' '}
          (das erhöhte C) oder <strong>Des</strong> (das erniedrigte D). Welcher Name in den Noten
          steht, hängt von der Musik ab. Die Taste, die du spielst, ist dieselbe.
        </p>
        <Plate caption="Cis und Des: zwei Schreibweisen für eine Taste.">
          <SameKey label="Cis und Des im Violinsystem" />
        </Plate>
      </Section>

      <Section id="to-the-barline" title="Ein Vorzeichen gilt bis zum Taktstrich">
        <p>
          Ein Kreuz, ein Be oder ein Auflösungszeichen mitten in den Noten ist ein{' '}
          <strong>Vorzeichen</strong>, genauer ein Versetzungszeichen. Es gilt für diese Note bis
          zum Ende des Taktes, auch wenn es nicht noch einmal dasteht. Der Taktstrich hebt es auf.
        </p>
        <Plate caption="Auch die zweite Note ist noch ein Fis. Nach dem Taktstrich ist es wieder ein F.">
          <BarRule label="Fis, noch einmal Fis und nach dem Taktstrich F" sounds="Anhören" />
        </Plate>
      </Section>

      <Section id="try-it" title="Probier es aus">
        <p>Zuerst Halb- und Ganztöne auf der Klaviatur, dann Kreuze und Bes im Notensystem.</p>
        <Plate>
          <KeyQuiz range={RANGE} items={STEPS} />
        </Plate>
        <Plate>
          <StaffQuiz
            cards={CARDS}
            ask="Spiele die Note und achte auf Kreuz oder Be."
            onComplete={complete}
          />
        </Plate>
        <p>
          Solche Noten übst du unter Lesen in Stufe 7, Kreuze und Bes. Die Übersicht „Note für Note“
          zeigt dir danach, bei welchen du am längsten brauchst.
        </p>
      </Section>
    </>
  );
}
