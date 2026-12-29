import {
  EnharmonicPair,
  IntervalPair,
  IntervalTable,
  type IntervalRow,
} from '../intervalFigures.tsx';
import { Plate } from '../kit.tsx';
import { writtenNote } from '../notes.ts';
import { StepExplorer } from '../theoryFigures.tsx';
import type { TermTexts } from './index.ts';

const ROWS: readonly IntervalRow[] = [
  { name: 'Kleine Sekunde', short: 'k2', halfSteps: 1, upper: 'Db4' },
  { name: 'Große Sekunde', short: 'g2', halfSteps: 2, upper: 'D4' },
  { name: 'Kleine Terz', short: 'k3', halfSteps: 3, upper: 'Eb4' },
  { name: 'Große Terz', short: 'g3', halfSteps: 4, upper: 'E4' },
  { name: 'Reine Quarte', short: 'r4', halfSteps: 5, upper: 'F4' },
  { name: 'Tritonus', short: 'TT', halfSteps: 6, upper: 'F#4' },
  { name: 'Reine Quinte', short: 'r5', halfSteps: 7, upper: 'G4' },
  { name: 'Kleine Sexte', short: 'k6', halfSteps: 8, upper: 'Ab4' },
  { name: 'Große Sexte', short: 'g6', halfSteps: 9, upper: 'A4' },
  { name: 'Kleine Septime', short: 'k7', halfSteps: 10, upper: 'Bb4' },
  { name: 'Große Septime', short: 'g7', halfSteps: 11, upper: 'B4' },
  { name: 'Oktave', short: 'r8', halfSteps: 12, upper: 'C5' },
];

/** Two notes on the staff and the keyboard, with a caption that says what to listen for. */
function Pair({ low, high, readout }: { low: string; high: string; readout: string }) {
  return (
    <Plate caption="Hör zu: erst die beiden Töne nacheinander, dann zusammen. Die Zahlen zählen die Halbtöne.">
      <IntervalPair
        low={low}
        high={high}
        readout={readout}
        label={`${writtenNote(low, 'de')} und ${writtenNote(high, 'de')} im Notensystem`}
      />
    </Plate>
  );
}

const TEXTS: TermTexts = {
  interval: () => (
    <>
      <p>
        Zähle die Notennamen vom unteren zum oberen Ton und zähle beide Enden mit: C, D, E sind drei
        Namen, also ist C–E eine <strong>Terz</strong>. Im Notensystem reicht eine Terz von einer
        Linie zur nächsten oder von einem Zwischenraum zum nächsten.
      </p>
      <p>
        Die Zahl allein sagt noch nicht, wie weit die Tasten auseinanderliegen. C–E und C–Es sind
        beide Terzen, die eine mit vier Halbtönen, die andere mit drei. Das Wort davor, groß oder
        klein, unterscheidet sie.
      </p>
      <Pair low="C4" high="E4" readout="Eine Terz: 4 Halbtöne" />
    </>
  ),

  'half-step': () => (
    <>
      <p>
        Im Notensystem steht ein Halbton entweder auf derselben Linie oder im selben Zwischenraum,
        mit einem Kreuz oder Be davor (C–Cis), oder auf dem nächsten Platz darüber (E–F). Bei den
        meisten Halbtönen ist eine schwarze Taste dabei; nur E–F und H–C liegen zwischen zwei weißen
        Tasten.
      </p>
      <Plate caption="Spiele oder klicke eine beliebige Taste: Die Tasten einen Halbton darunter und darüber werden markiert.">
        <StepExplorer />
      </Plate>
    </>
  ),

  'whole-step': () => (
    <>
      <p>
        Ein Ganzton überspringt eine Taste: C–D überspringt Cis, E–Fis überspringt F. Ein Ganzton
        kann also auf einer weißen Taste beginnen und auf einer schwarzen enden.
      </p>
      <p>
        Eine Durtonleiter besteht aus fünf Ganztönen und zwei Halbtönen, immer in dieser
        Reihenfolge: Ganzton, Ganzton, Halbton, Ganzton, Ganzton, Ganzton, Halbton.
      </p>
      <Pair low="C4" high="D4" readout="2 Halbtöne" />
    </>
  ),

  enharmonic: () => (
    <>
      <p>
        Jede schwarze Taste hat zwei Namen: Die Taste zwischen F und G heißt Fis oder Ges. Auch
        einige weiße Tasten haben einen zweiten Namen: E ist zugleich Fes, und C ist zugleich His.
      </p>
      <p>
        Welcher Name in den Noten steht, hängt von der Tonart ab. D-Dur hat ein Fis, weil in der
        Tonleiter schon ein G vorkommt; Des-Dur hat ein Ges, weil schon ein F vorkommt.
      </p>
      <p>
        Eine andere Sache sind englische Notennamen: Unser H heißt dort B, und unser B heißt B♭ („B
        flat“).
      </p>
      <Plate caption="Fis und Ges: zwei Noten im Notensystem, eine Taste.">
        <EnharmonicPair a="F#4" b="Gb4" label="Fis und Ges im Violinsystem" />
      </Plate>
    </>
  ),

  'interval-quality': () => (
    <>
      <p>
        Sekunden, Terzen, Sexten und Septimen gibt es in zwei Größen: <strong>groß</strong> und,
        einen Halbton enger, <strong>klein</strong>. Primen, Quarten, Quinten und Oktaven haben nur
        eine übliche Größe, und die heißt <strong>rein</strong>.
      </p>
      <p>
        Wird ein großes oder reines Intervall um einen Halbton weiter, ist es{' '}
        <strong>übermäßig</strong>; wird ein kleines oder reines um einen Halbton enger, ist es{' '}
        <strong>vermindert</strong>. C–Fis ist eine übermäßige Quarte und C–Ges eine verminderte
        Quinte: Beide umfassen sechs Halbtöne.
      </p>
      <Plate caption="Alle Intervalle bis zur Oktave, vom mittleren C aus.">
        <IntervalTable rows={ROWS} head={['Intervall', 'Halbtöne', 'Ab C']} />
      </Plate>
    </>
  ),

  'minor-second': () => (
    <>
      <p>
        Zusammen gespielt reiben sich die beiden Töne: Kein Intervall ist dissonanter. Nacheinander
        ist sie der kleinste Schritt, den eine Melodie machen kann, etwa wenn der Leitton zum
        Grundton aufsteigt, H–C. Ihre Umkehrung ist die große Septime.
      </p>
      <Pair low="E4" high="F4" readout="1 Halbton" />
    </>
  ),

  'major-second': () => (
    <>
      <p>
        Die meisten Schritte einer Tonleiter sind große Sekunden. Im Notensystem geht es von einer
        Linie in den nächsten Zwischenraum oder von einem Zwischenraum auf die nächste Linie, und
        die Tasten liegen zwei Halbtöne auseinander. Ihre Umkehrung ist die kleine Septime.
      </p>
      <Pair low="C4" high="D4" readout="2 Halbtöne" />
    </>
  ),

  'minor-third': () => (
    <>
      <p>
        Drei Halbtöne, drei Notennamen: A–C, E–G, D–F. In einem Mollakkord liegt die kleine Terz
        ganz unten, und vor allem sie lässt ihn nach Moll klingen. Ihre Umkehrung ist die große
        Sexte.
      </p>
      <Pair low="A4" high="C5" readout="3 Halbtöne" />
    </>
  ),

  'major-third': () => (
    <>
      <p>
        Die große Terz liegt im Durakkord ganz unten: C–E in C-Dur, G–H in G-Dur. Eine kleine Terz
        darüber macht den Akkord vollständig. Ihre Umkehrung ist die kleine Sexte.
      </p>
      <Pair low="C4" high="E4" readout="4 Halbtöne" />
    </>
  ),

  'perfect-fourth': () => (
    <>
      <p>
        Vier Notennamen: C–F, G–C, D–G. Sie klingt offen und nicht ganz abgeschlossen. Viele
        Melodien beginnen mit ihr und steigen dabei von der Dominante zum Grundton, wie „O
        Tannenbaum“ von D nach G. Ihre Umkehrung ist die reine Quinte.
      </p>
      <Pair low="D4" high="G4" readout="5 Halbtöne" />
    </>
  ),

  tritone: () => (
    <>
      <p>
        Der Name zählt die Ganztöne: Es sind drei, F–G–A–H. Der Tritonus teilt die Oktave genau in
        der Mitte, deshalb ist auch seine Umkehrung wieder ein Tritonus.
      </p>
      <p>
        Er bringt die Spannung in den Dominantseptakkord. In G7 liegt er zwischen H und F, und die
        beiden wollen nach C und E weiter. Von F hinauf zu H ist er als übermäßige Quarte notiert,
        von H hinauf zu F als verminderte Quinte.
      </p>
      <Pair low="F4" high="B4" readout="6 Halbtöne" />
    </>
  ),

  'perfect-fifth': () => (
    <>
      <p>
        Fünf Notennamen, von Linie zu Linie oder von Zwischenraum zu Zwischenraum: C–G, D–A, F–C.
        Nach der Oktave ist sie das stabilste Intervall, und in jedem Dur- und jedem Mollakkord
        liegt sie zwischen dem Grundton und dem Quintton. Geigen und Celli sind in Quinten gestimmt.
      </p>
      <p>Im Quintenzirkel liegt jede Tonart eine Quinte über der vorigen.</p>
      <Pair low="C4" high="G4" readout="7 Halbtöne" />
    </>
  ),

  'minor-sixth': () => (
    <>
      <p>
        Sechs Notennamen, acht Halbtöne: von E hinauf zu C, von A hinauf zu F. Sie ist die Umkehrung
        der großen Terz. Zusammen gespielt ist sie eine Konsonanz, etwas dunkler als die große
        Sexte.
      </p>
      <Pair low="E4" high="C5" readout="8 Halbtöne" />
    </>
  ),

  'major-sixth': () => (
    <>
      <p>
        Von C hinauf zu A, von G hinauf zu E: neun Halbtöne. Sie ist die Umkehrung der kleinen Terz.
        Wenn zwei Stimmen parallel geführt werden, dann meistens in Terzen oder Sexten.
      </p>
      <Pair low="C4" high="A4" readout="9 Halbtöne" />
    </>
  ),

  'minor-seventh': () => (
    <>
      <p>
        Ein Ganzton weniger als eine Oktave. In G7 (G, H, D, F) liegt sie zwischen G und F, und sie
        gibt dem Akkord seinen Zug nach C. Ihre Umkehrung ist die große Sekunde.
      </p>
      <Pair low="G4" high="F5" readout="10 Halbtöne" />
    </>
  ),

  'major-seventh': () => (
    <>
      <p>
        Ein Halbton weniger als eine Oktave: C–H, F–E. Für sich allein klingen die beiden Töne
        scharf gegeneinander; im Major-Septakkord C–E–G–H mildern die Töne dazwischen die Schärfe.
        Ihre Umkehrung ist die kleine Sekunde.
      </p>
      <Pair low="C4" high="B4" readout="11 Halbtöne" />
    </>
  ),

  octave: () => (
    <>
      <p>
        Zwei Töne im Abstand einer Oktave klingen so ähnlich, dass sie denselben Namen tragen. Jedes
        C auf der Klaviatur ist ein C, und die Zahl dahinter nennt die Oktave: Das mittlere C ist
        C4. Der obere Ton schwingt genau doppelt so schnell wie der untere.
      </p>
      <p>
        Oktaven in der linken Hand machen den Bass voller. Steht 8va über den Noten, spielst du sie
        eine Oktave höher, als sie notiert sind.
      </p>
      <Pair low="C4" high="C5" readout="12 Halbtöne" />
    </>
  ),

  'interval-inversion': () => (
    <>
      <p>
        In Zahlen ergeben beide Intervalle zusammen immer neun: Aus der Sekunde (2) wird eine
        Septime (7), aus der Terz (3) eine Sexte (6), aus der Quarte (4) eine Quinte (5). Auch die
        Art kehrt sich um: Aus groß wird klein, aus klein groß, aus übermäßig vermindert, und rein
        bleibt rein.
      </p>
      <p>
        Von C hinauf zu E ist es eine große Terz, von E hinauf zu C eine kleine Sexte. Vier und acht
        Halbtöne ergeben zusammen die zwölf der Oktave.
      </p>
      <Pair low="C4" high="E4" readout="Große Terz: 4 Halbtöne" />
      <Pair low="E4" high="C5" readout="Kleine Sexte: 8 Halbtöne" />
    </>
  ),

  'compound-interval': () => (
    <>
      <p>
        Zieh sieben ab, und du hast das Intervall, das darin steckt: Eine None ist eine Oktave und
        eine Sekunde (9 − 7 = 2), eine Dezime (10) eine Oktave und eine Terz, eine Duodezime (12)
        eine Oktave und eine Quinte. Ob es groß, klein oder rein ist, bestimmt das kleinere
        Intervall: Von C zum D in der Oktave darüber ist es eine große None.
      </p>
      <p>
        Eine Dezime in der linken Hand ist für die meisten Hände weit gespannt und wird oft
        gebrochen gespielt.
      </p>
      <Pair low="C4" high="D5" readout="Große None: 14 Halbtöne" />
    </>
  ),

  'consonance-and-dissonance': () => (
    <>
      <p>
        Konsonant sind Oktaven, Quinten und Quarten, Terzen und Sexten. Dissonant sind Sekunden,
        Septimen und der Tritonus. Ein Sonderfall ist die Quarte: Zwischen zwei Oberstimmen gilt sie
        als konsonant, über dem Bass aber in älterer Musik als Dissonanz.
      </p>
      <p>
        Eine Dissonanz will weiter. Meist löst sie sich in eine Konsonanz auf, indem jeder Ton nur
        einen Schritt weitergeht, so wie der Tritonus H–F aus G7 nach C–E.
      </p>
      <Pair low="C4" high="G4" readout="Reine Quinte: konsonant" />
      <Pair low="B4" high="F5" readout="Tritonus: dissonant" />
    </>
  ),
};

export default TEXTS;
