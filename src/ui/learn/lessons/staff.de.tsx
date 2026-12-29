import { Link } from 'wouter';
import { Aside, Picture, Plate, Section } from '../kit.tsx';
import { useCompleteLesson } from '../lesson.ts';
import {
  ClefExplorer,
  GrandStaffLink,
  LinesAndSpaces,
  StaffQuiz,
  StepsUp,
  type Card,
} from '../staffFigures.tsx';

const CARDS: readonly Card[] = [
  { pitch: 'E4', clef: 'treble' },
  { pitch: 'A3', clef: 'bass' },
  { pitch: 'G4', clef: 'treble' },
  { pitch: 'F3', clef: 'bass' },
  { pitch: 'C4', clef: 'treble' },
  { pitch: 'B3', clef: 'bass' },
  { pitch: 'D4', clef: 'treble' },
  { pitch: 'C4', clef: 'bass' },
];

export default function Lesson() {
  const complete = useCompleteLesson();
  return (
    <>
      <p>
        Noten sagen dir zwei Dinge über jeden Ton: wie hoch er ist und wie lange er dauert. In
        dieser Lektion geht es um die Höhe. Auf der Klaviatur werden die Töne von links nach rechts
        höher, im Notensystem von unten nach oben.
      </p>

      <Section id="lines-and-spaces" title="Fünf Linien, vier Zwischenräume">
        <p>
          Das <strong>Notensystem</strong> besteht aus fünf Linien und den vier Zwischenräumen
          dazwischen. Beide zählt man von unten: Die unterste Linie ist die erste, und der
          Zwischenraum direkt darüber ist der erste Zwischenraum.
        </p>
        <p>
          Eine Note sitzt entweder <strong>auf einer Linie</strong>, die dann mitten durch sie
          hindurchgeht, oder <strong>in einem Zwischenraum</strong>, also zwischen zwei Linien.
        </p>
        <Plate caption="Zeige auf das Notensystem oder tippe darauf, um jede Linie und jeden Zwischenraum zu finden.">
          <LinesAndSpaces
            staffLabel="Ein Notensystem aus fünf Linien und vier Zwischenräumen"
            labels={{ lines: 'Linien', spaces: 'Zwischenräume' }}
          />
        </Plate>
      </Section>

      <Section id="steps" title="Im Notensystem nach oben, auf der Klaviatur nach rechts">
        <p>
          Von einer Linie zum Zwischenraum direkt darüber oder von einem Zwischenraum zur Linie
          direkt darüber ist es ein Tonschritt: eine weiße Taste weiter nach rechts. Linie,
          Zwischenraum, Linie, Zwischenraum: C, D, E, F und so weiter.
        </p>
        <Plate caption="Schritt für Schritt von C4 bis C5. Hör dir die Reihe an oder tippe auf eine Linie oder einen Zwischenraum, um den Ton zu hören.">
          <StepsUp label="Acht Noten steigen im Violinsystem von C4 bis C5 auf" />
        </Plate>
      </Section>

      <Section id="treble-clef" title="Der Violinschlüssel zeigt das G">
        <p>
          Das Notensystem allein verrät noch nicht, welche Noten auf seinen Linien stehen. Das sagt
          erst der <strong>Schlüssel</strong> am Anfang. Der <strong>Violinschlüssel</strong> ist
          aus dem Buchstaben G entstanden: Sein Bogen legt sich um die zweite Linie, und auf dieser
          Linie steht das G, und zwar das erste G über dem mittleren C: <strong>G4</strong>.
        </p>
        <p>
          Hat eine Linie ihren Namen, ergeben sich die anderen Schritt für Schritt nach oben und
          nach unten. Auf den Linien des Violinsystems stehen von unten nach oben{' '}
          <strong>E G H D F</strong>, in den Zwischenräumen <strong>F A C E</strong>.
        </p>
        <Plate caption="Lass dir die G-Linie zeigen, dann die Namen aller Linien oder aller Zwischenräume. Zeige irgendwo auf das Notensystem, um die Note dort zu sehen und zu hören.">
          <ClefExplorer
            clef="treble"
            staffLabel="Das Violinsystem"
            labels={{ clef: 'Die G-Linie', lines: 'Linien', spaces: 'Zwischenräume' }}
          />
        </Plate>
        <Aside title="Zum Merken">
          <p>
            Linien von unten nach oben: <strong>E</strong>s <strong>g</strong>eht <strong>h</strong>
            urtig <strong>d</strong>urch <strong>F</strong>leiß. Zwischenräume: <strong>F</strong>
            ritz <strong>a</strong>ß <strong>C</strong>itronen-
            <strong>E</strong>is.
          </p>
        </Aside>
      </Section>

      <Section id="bass-clef" title="Der Bassschlüssel zeigt das F">
        <p>
          Tiefere Noten schreibt man mit dem <strong>Bassschlüssel</strong>, der aus dem Buchstaben
          F entstanden ist. Seine zwei Punkte sitzen über und unter der vierten Linie, und auf
          dieser Linie steht das F unter dem mittleren C: <strong>F3</strong>.
        </p>
        <p>
          Auf den Linien des Basssystems stehen von unten nach oben <strong>G H D F A</strong>, in
          den Zwischenräumen <strong>A C E G</strong>.
        </p>
        <Plate caption="Dasselbe für den Bassschlüssel: seine F-Linie, seine Linien, seine Zwischenräume.">
          <ClefExplorer
            clef="bass"
            staffLabel="Das Basssystem"
            labels={{ clef: 'Die F-Linie', lines: 'Linien', spaces: 'Zwischenräume' }}
          />
        </Plate>
        <Aside title="Zum Merken">
          <p>
            Linien: <strong>G</strong>eh <strong>h</strong>eim, <strong>d</strong>u{' '}
            <strong>f</strong>auler <strong>A</strong>ffe. Zwischenräume: <strong>A</strong>lle{' '}
            <strong>C</strong>lowns <strong>e</strong>ssen <strong>G</strong>emüse.
          </p>
          <p>
            Aufgepasst: Auf derselben Linie steht in jedem Schlüssel eine andere Note. Auf der
            untersten Linie steht im Violinschlüssel ein E, im Bassschlüssel ein G. Schau also immer
            zuerst auf den Schlüssel.
          </p>
        </Aside>
      </Section>

      <Section id="grand-staff" title="Das Klaviersystem, verbunden am mittleren C">
        <p>
          Klaviernoten verwenden beide Systeme gleichzeitig, verbunden durch eine Akkolade: das{' '}
          <strong>Klaviersystem</strong>. Das Violinsystem ist meist für die rechte Hand, das
          Basssystem für die linke.
        </p>
        <Picture
          src="learn/hands-either-side-ink.webp"
          alt="Zwei Hände liegen auf einer Klaviatur, die linke links von der Mitte, die rechte rechts davon, die Daumen dicht beieinander."
          caption="Die rechte Hand über dem mittleren C, die linke darunter: die beiden Hälften des Klaviersystems als zwei Hände."
        />
        <p>
          Das mittlere C liegt genau zwischen den beiden Systemen. Es braucht eine eigene kurze
          Linie, eine <strong>Hilfslinie</strong>, und kann in beiden Systemen stehen: direkt unter
          dem Violinsystem oder direkt über dem Basssystem. Beides ist dieselbe Taste.
        </p>
        <p>
          Hilfslinien erweitern das Notensystem nach oben und nach unten, und man zählt auf ihnen
          genauso weiter wie auf den fünf Linien. Auf der ersten Hilfslinie unter dem Violinsystem
          steht C4, im Zwischenraum direkt darunter H3.
        </p>
        <Plate
          wide
          caption="Halte Tasten gedrückt, um zu sehen, wo sie notiert werden: das mittlere C und alles darüber im Violinsystem, die Tasten darunter im Basssystem."
        >
          <GrandStaffLink
            labels={{ play: 'Spielen', middle: 'Mittleres C', staff: 'Das Klaviersystem' }}
          />
        </Plate>
      </Section>

      <Section id="try-it" title="Probier es aus: erst lesen, dann spielen">
        <p>
          Acht Noten in beiden Schlüsseln, alle in der Nähe des mittleren C. Schau auf den
          Schlüssel, benenne die Note und spiele sie dann in der richtigen Oktave.
        </p>
        <Plate>
          <StaffQuiz
            cards={CARDS}
            ask="Spiele die Note, die im System steht."
            onComplete={complete}
          />
        </Plate>
        <p>
          So zu lesen, eine Note nach der anderen und jeden Tag ein wenig schneller, übst du unter{' '}
          <Link href="/read">Lesen</Link>. Die ersten Stufen dort verwenden die Noten aus dieser
          Übung, und die App merkt sich, welche Noten dich aufhalten.
        </p>
      </Section>
    </>
  );
}
