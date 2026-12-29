import { ChoiceQuiz } from '../exercises.tsx';
import { Aside, Plate, Section } from '../kit.tsx';
import { useCompleteLesson } from '../lesson.ts';
import {
  BeatPulse,
  RhythmRows,
  RhythmTap,
  TimeSignatures,
  ValueCard,
  type Beat,
} from '../rhythmFigures.tsx';

const w: Beat = { duration: 'whole' };
const h: Beat = { duration: 'half' };
const q: Beat = { duration: 'quarter' };
const e: Beat = { duration: 'eighth' };
const hd: Beat = { duration: 'half', dotted: true };
const qr: Beat = { duration: 'quarter', rest: true };
const hr: Beat = { duration: 'half', rest: true };

const VALUES: readonly [Beat, string, number][] = [
  [w, 'Eine ganze Note', 4],
  [q, 'Eine Viertelnote', 1],
  [h, 'Eine halbe Note', 2],
  [e, 'Eine Achtelnote', 0],
  [hd, 'Eine punktierte halbe Note', 3],
  [hr, 'Eine halbe Pause', 2],
];

export default function Lesson() {
  const complete = useCompleteLesson();
  return (
    <>
      <p>
        Die Tonhöhe sagt, welche Taste du spielst, der Rhythmus sagt, wann. Unter fast jeder Musik
        läuft ein gleichmäßiger Schlag, wie ein Puls. In diesen Schlägen zählst du, wie lange jede
        Note dauert.
      </p>

      <Section id="beat" title="Der Schlag">
        <p>
          Wippe zu einem Lied mit dem Fuß, und schon hast du den <strong>Schlag</strong> gefunden.
          Er bleibt gleichmäßig, ob sich die Noten darüber schnell oder langsam bewegen. Das{' '}
          <strong>Tempo</strong> gibt an, wie schnell die Schläge aufeinander folgen, in Schlägen
          pro Minute (BPM): Bei 60 ist es ein Schlag pro Sekunde.
        </p>
        <Plate caption="Starte den Schlag und tippe dazu auf eine beliebige Taste. Bist du zu früh, landet die Markierung links von der Linie, bist du zu spät, rechts davon. Ziele auf die Mitte.">
          <BeatPulse labels={{ tempo: 'Tempo' }} />
        </Plate>
      </Section>

      <Section id="note-values" title="Wie lange eine Note dauert">
        <p>An der Form einer Note siehst du, wie viele Schläge sie dauert:</p>
        <ul>
          <li>
            <strong>Ganze Note</strong>: hohl, ohne Hals. Vier Schläge.
          </li>
          <li>
            <strong>Halbe Note</strong>: hohl, mit Hals. Zwei Schläge.
          </li>
          <li>
            <strong>Viertelnote</strong>: ausgefüllt, mit Hals. Ein Schlag.
          </li>
          <li>
            <strong>Achtelnote</strong>: ausgefüllt, mit einem Fähnchen oder durch einen Balken mit
            der Nachbarnote verbunden. Ein halber Schlag: Zwei Achtel füllen einen Schlag.
          </li>
        </ul>
        <Plate
          wide
          caption="Jede Zeile füllt einen Takt mit vier Schlägen. Hör zu: Erst zählt der Klick einen Takt ein, dann spielt das Klavier die Noten, und der Klick schlägt weiter."
        >
          <RhythmRows
            rows={[
              { title: 'Ganze Note: 4 Schläge', rhythm: [w] },
              { title: 'Halbe Noten: je 2 Schläge', rhythm: [h, h] },
              { title: 'Viertelnoten: je 1 Schlag', rhythm: [q, q, q, q] },
              { title: 'Achtelnoten: je ein halber Schlag', rhythm: [e, e, e, e, e, e, e, e] },
            ]}
          />
        </Plate>
        <Aside title="Laut mitzählen">
          <p>
            Zähle beim Spielen laut mit. Viertel: „1, 2, 3, 4“. Bei Achteln kommt zwischen die
            Schläge ein „und“: „eins und zwei und drei und vier und“, geschrieben 1 &amp; 2 &amp;.
            Hier steht die Zählung unter jedem Rhythmus.
          </p>
        </Aside>
      </Section>

      <Section id="rests-and-dots" title="Pausen und Punkte">
        <p>
          Eine <strong>Pause</strong> ist Stille. Pausen gibt es in denselben Längen wie Noten: Die
          ganze Pause hängt unter einer Linie, die halbe sitzt auf einer Linie, die Viertelpause ist
          eine Zickzacklinie, die Achtelpause ein kleiner Haken. Zähle in der Pause weiter, du
          spielst nur nicht.
        </p>
        <p>
          Ein <strong>Punkt</strong> hinter einer Note verlängert sie um die Hälfte: Eine punktierte
          Halbe dauert 2 + 1 = 3 Schläge.
        </p>
        <Plate
          wide
          caption="Pausen werden gezählt wie Noten. Die punktierte Halbe füllt drei Schläge des Taktes."
        >
          <RhythmRows
            rows={[
              { title: 'Viertel, Viertelpause, Halbe', rhythm: [q, qr, h] },
              { title: 'Halbe Pause, zwei Viertel', rhythm: [hr, q, q] },
              { title: 'Punktierte Halbe, Viertel', rhythm: [hd, q] },
            ]}
          />
        </Plate>
      </Section>

      <Section id="time-signature" title="Takte und Taktart">
        <p>
          Taktstriche teilen die Musik in <strong>Takte</strong> ein, und die{' '}
          <strong>Taktart</strong> am Anfang sagt, wie. Die obere Zahl gibt an, wie viele Schläge
          ein Takt hat, die untere, welche Note einen Schlag bekommt (4 steht für die Viertel). Ein
          4/4-Takt hat vier Schläge, ein 3/4-Takt drei, wie beim Walzer, ein 2/4-Takt zwei, wie beim
          Marsch.
        </p>
        <p>Der erste Schlag in jedem Takt ist am stärksten betont. Achte beim Hören darauf.</p>
        <Plate caption="Dieselben Viertel, in Vierer-, Dreier- und Zweiergruppen. Der höhere Klick ist die Eins.">
          <TimeSignatures />
        </Plate>
      </Section>

      <Section id="try-it" title="Probier es aus">
        <p>
          Zuerst geht es darum, wie lange jede Note und jede Pause dauert. Danach tippst du Rhythmen
          im Takt.
        </p>
        <Plate>
          <ChoiceQuiz
            prompt="Wie viele Schläge dauert das?"
            questions={VALUES.map(([beat, label, answer], i) => ({
              id: `${i}`,
              figure: <ValueCard beat={beat} label={label} />,
              options: ['½', '1', '2', '3', '4'],
              answer,
            }))}
          />
        </Plate>
        <Plate wide>
          <RhythmTap
            prompt="Tippe bei jeder Note auf eine beliebige Taste und zähle dabei mit."
            rhythms={[
              [q, q, q, q],
              [h, q, q],
              [q, q, h],
              [q, e, e, h],
              [hd, q],
              [q, qr, q, q],
            ]}
            onComplete={complete}
          />
        </Plate>
        <p>
          So bleibst du im Takt: Vier Klicks zählen ein, danach läuft der Klick unter dem Takt
          weiter. Bei den Stücken gibt es den Modus „Rhythmus“, der auf dieselbe Weise das Timing
          jeder Note eines echten Stücks misst, und das Metronom ist immer da, wenn du übst.
        </p>
      </Section>
    </>
  );
}
