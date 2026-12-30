import { Link } from 'wouter';
import { ChoiceQuiz, type ChoiceQuestion } from '../exercises.tsx';
import { cadenceSound, chordKeys, type Cadence } from '../harmony.ts';
import {
  Cadences,
  ChordBuilder,
  ChordQuiz,
  KeyChords,
  PreludeHarmony,
  Resolution,
  SymbolCard,
  type BuilderLabels,
  type ChordItem,
} from '../harmonyFigures.tsx';
import { Aside, Plate, Section } from '../kit.tsx';
import { useCompleteLesson } from '../lesson.ts';

const QUALITIES = {
  major: 'Dur',
  minor: 'Moll',
  diminished: 'Vermindert',
  augmented: 'Übermäßig',
  dom7: 'Dominantseptakkord',
  maj7: 'Major-Septakkord',
  min7: 'Mollseptakkord',
  hdim7: 'Halbvermindert',
};

const BUILDER: BuilderLabels = {
  root: 'Grundton',
  qualities: QUALITIES,
  steps: {
    major: 'große Terz, darüber kleine Terz',
    minor: 'kleine Terz, darüber große Terz',
    diminished: 'zwei kleine Terzen',
    augmented: 'zwei große Terzen',
    dom7: 'Durdreiklang mit kleiner Septime',
    maj7: 'Durdreiklang mit großer Septime',
    min7: 'Molldreiklang mit kleiner Septime',
    hdim7: 'verminderter Dreiklang mit kleiner Septime',
  },
  inversions: ['Grundstellung', '1. Umkehrung', '2. Umkehrung'],
  bass: '{note} im Bass',
};

const CADENCE_NAMES: Record<Cadence, string> = {
  authentic: 'Authentisch',
  plagal: 'Plagal',
  half: 'Halbschluss',
  deceptive: 'Trugschluss',
};

const TRIAD_ITEMS: readonly ChordItem[] = (
  [
    ['einen Durdreiklang auf F', ['F4', 'A4', 'C5'], 'F A C'],
    ['einen Molldreiklang auf D', ['D4', 'F4', 'A4'], 'D F A'],
    ['einen Durdreiklang auf G', ['G4', 'B4', 'D5'], 'G H D'],
    ['einen Molldreiklang auf E', ['E4', 'G4', 'B4'], 'E G H'],
    ['einen verminderten Dreiklang auf H', ['B3', 'D4', 'F4'], 'H D F'],
    ['einen übermäßigen Dreiklang auf C', ['C4', 'E4', 'G#4'], 'C E Gis'],
  ] as const
).map(([chord, notes, answer]) => {
  const keys = chordKeys(notes);
  return { ask: `Spiele ${chord}.`, keys, answer, given: keys[0] };
});

const SYMBOL_ITEMS: readonly ChordItem[] = (
  [
    ['Am', ['A3', 'C4', 'E4'], 'A C E'],
    ['G7', ['G3', 'B3', 'D4', 'F4'], 'G H D F'],
    ['F/A', ['A3', 'C4', 'F4'], 'F A C mit A als tiefstem Ton', true],
    ['H°', ['B3', 'D4', 'F4'], 'H D F'],
    ['Cmaj7', ['C4', 'E4', 'G4', 'B4'], 'C E G H'],
    ['E–', ['E4', 'G4', 'B4'], 'E G H'],
    ['Hø7', ['B3', 'D4', 'F4', 'A4'], 'H D F A'],
    ['Gsus4', ['G3', 'C4', 'D4'], 'G C D'],
  ] as const
).map(([symbol, notes, answer, bass]) => ({
  ask: 'Spiele diesen Akkord.',
  keys: chordKeys(notes),
  answer,
  bass: bass ?? false,
  figure: <SymbolCard symbol={symbol} />,
}));

const OPTIONS = [
  'Authentisch: V → I',
  'Plagal: IV → I',
  'Halbschluss: endet auf V',
  'Trugschluss: V → vi',
];
const ORDER: readonly Cadence[] = ['authentic', 'plagal', 'half', 'deceptive'];
const HEARD: readonly ChoiceQuestion[] = (
  [
    ['authentic', 0],
    ['half', 5],
    ['deceptive', 0],
    ['plagal', -3],
    ['half', -2],
    ['authentic', -5],
    ['plagal', 2],
    ['deceptive', -4],
  ] as const
).map(([cadence, shift], i) => ({
  id: `${cadence}-${i}`,
  question: 'Hör zu: Wie endet die Phrase?',
  figure: null,
  options: OPTIONS,
  answer: ORDER.indexOf(cadence),
  sound: cadenceSound(cadence, shift),
  gap: 850,
}));

export default function Lesson() {
  const complete = useCompleteLesson();
  return (
    <>
      <p>
        Drei Töne zusammen gespielt, und du hast einen <strong>Akkord</strong>. Die meiste Musik
        besteht aus einer Melodie über Akkorden. Sie geben ihr Farbe und das Gefühl, dass es
        irgendwohin geht und irgendwo ankommt. In dieser Lektion baust du Akkorde, benennst sie und
        findest sie in einem Stück wieder.
      </p>

      <Section id="triads" title="Dreiklänge: Akkorde aus Terzen">
        <p>
          Nimm einen beliebigen Ton, dazu den Ton eine Terz darüber und noch einen eine Terz über
          diesem: C, E und G. Drei Töne in Terzen übereinander ergeben einen{' '}
          <strong>Dreiklang</strong>, den häufigsten Akkord überhaupt. Im Notensystem erkennst du
          ihn leicht: drei Noten auf drei benachbarten Linien oder in drei benachbarten
          Zwischenräumen.
        </p>
        <p>
          Der unterste Ton ist der <strong>Grundton</strong>, nach ihm heißt der Akkord. Die beiden
          anderen heißen <strong>Terz</strong> und <strong>Quinte</strong>, vom Grundton aus
          gezählt. Welche Terzen übereinanderliegen, bestimmt die Art des Dreiklangs:
        </p>
        <ul>
          <li>
            <strong>Dur</strong>: unten eine große Terz (vier Halbtöne), darüber eine kleine (drei).
            Hell und stabil. C E G.
          </li>
          <li>
            <strong>Moll</strong>: unten eine kleine Terz, darüber eine große. Dunkler. C Es G.
          </li>
          <li>
            <strong>Vermindert</strong>: zwei kleine Terzen. Gespannt und instabil. C Es Ges.
          </li>
          <li>
            <strong>Übermäßig</strong>: zwei große Terzen. Fremdartig und unaufgelöst. C E Gis.
          </li>
        </ul>
        <Plate
          wide
          caption="Wähle einen Grundton und eine Dreiklangsart. Die Töne stehen erst nacheinander, dann übereinander. Hör sie dir gebrochen und dann zusammen an."
        >
          <ChordBuilder
            qualities={['major', 'minor', 'diminished', 'augmented']}
            labels={BUILDER}
            staffLabel="Ein Dreiklang im Violinsystem"
          />
        </Plate>
        <p>
          Dur- und Molldreiklänge begegnen dir überall, verminderte ab und zu, übermäßige selten. In
          der Größe unterscheiden sie sich kaum: Alle vier umfassen ungefähr eine Quinte.
        </p>
      </Section>

      <Section id="inversions" title="Umkehrungen und der Bass">
        <p>
          Die Töne eines Akkords können in beliebiger Reihenfolge liegen. Liegt der Grundton unten,
          steht der Akkord in <strong>Grundstellung</strong>. Legst du den Grundton eine Oktave
          höher, liegt die Terz unten: die <strong>erste Umkehrung</strong>, E G C. Legst du auch
          die Terz nach oben, liegt die Quinte unten: die <strong>zweite Umkehrung</strong>, G C E.
        </p>
        <p>
          Es bleibt ein C-Dur-Akkord, aber er klingt nicht ganz gleich. Der tiefste Ton, der{' '}
          <strong>Bass</strong>, färbt den ganzen Akkord. Die Grundstellung klingt fest, die erste
          Umkehrung leichter, als wäre sie unterwegs, und die zweite Umkehrung unruhig. Sie geht
          meist schnell vorüber.
        </p>
        <Plate
          wide
          caption="Wähle eine Stellung und achte auf den Bass: dieselben drei Töne, jedes Mal ein anderer unten."
        >
          <ChordBuilder
            qualities={['major', 'minor']}
            inversions
            labels={BUILDER}
            staffLabel="Ein Dreiklang im Violinsystem"
          />
        </Plate>
        <Aside title="Nach Gehör">
          <p>
            Unter <Link href="/ear">Gehör</Link> hörst du Dreiklänge, die du benennst oder
            nachspielst: erst Dur und Moll, dann vermindert und übermäßig, dann Umkehrungen, bei
            denen es auf den Bass ankommt.
          </p>
        </Aside>
      </Section>

      <Section id="key" title="Die Akkorde einer Tonart">
        <p>
          Baust du auf jedem Ton der C-Dur-Tonleiter einen Dreiklang und verwendest dabei nur Töne
          der Tonleiter, bekommst du sieben Akkorde. Das sind die Akkorde der Tonart, und die meiste
          Musik in C-Dur besteht aus ihnen.
        </p>
        <p>
          Jeder wird mit einer <strong>römischen Ziffer</strong> bezeichnet, nach der Stufe der
          Tonleiter, auf der er steht. So passt der Name in jeder Tonart. Große Ziffern bedeuten
          Dur, kleine Moll, ein kleiner Kreis vermindert: I ii iii IV V vi vii°. In einer anderen
          Tonart ändern sich die Töne, das Muster nie.
        </p>
        <Plate
          wide
          caption="Die sieben Dreiklänge einer Durtonart, darüber ihre Symbole, darunter ihre Stufen. Wähle einen aus, um ihn zu hören, oder hör dir alle der Reihe nach an."
        >
          <KeyChords
            labels={{
              key: 'Tonart',
              qualities: { major: 'Dur', minor: 'Moll', diminished: 'vermindert' },
            }}
            staffLabel="Die sieben Dreiklänge der Tonart im Violinsystem"
          />
        </Plate>
        <p>
          Drei davon leisten die meiste Arbeit: I, IV und V, die <strong>Hauptdreiklänge</strong>. I
          ist die <strong>Tonika</strong>, das Zuhause. V ist die <strong>Dominante</strong>, der
          Akkord, der am stärksten nach Hause zieht. IV ist die <strong>Subdominante</strong>, einen
          Schritt von zu Hause entfernt. Zusammen enthalten sie alle Töne der Tonleiter, deshalb
          kannst du viele einfache Lieder mit nur diesen drei Akkorden begleiten.
        </p>
        <p>
          Auch eine Molltonart hat ihre Akkorde. Tonika und Subdominante sind Mollakkorde, i und iv.
          V ist ein Durakkord, denn im harmonischen Moll ist die 7. Stufe erhöht: Das ist der
          Leitton aus der Lektion über die Molltonarten.
        </p>
      </Section>

      <Section id="sevenths" title="Septakkorde">
        <p>
          Setz noch eine Terz auf einen Dreiklang, und du hast vier Töne: einen{' '}
          <strong>Septakkord</strong>, benannt nach der Septime, dem Abstand vom Grundton zum
          obersten Ton. Am häufigsten triffst du den <strong>Dominantseptakkord</strong>, der auf
          der V. Stufe steht: in C-Dur G H D F, geschrieben G7. Er ist ein Durdreiklang mit einer
          kleinen Septime darüber.
        </p>
        <Plate
          wide
          caption="Die vier Septakkorde, denen du am häufigsten begegnest, auf jedem Grundton."
        >
          <ChordBuilder
            qualities={['dom7', 'maj7', 'min7', 'hdim7']}
            initialRoot="G"
            labels={BUILDER}
            staffLabel="Ein Septakkord im Violinsystem"
          />
        </Plate>
        <p>
          Warum zieht V7 so stark zur I? Schau dir zwei seiner Töne an. H ist der Leitton, einen
          Halbton unter C, und will nach C hinauf. F, die Septime, will einen Halbton hinunter nach
          E. Zwischen H und F liegen drei Ganztöne, ein <strong>Tritonus</strong>, das unruhigste
          Intervall der Tonart. Gehen die beiden nach C und E, löst sich die Spannung, und du bist
          zu Hause.
        </p>
        <Plate caption="Hör dir erst V → I an, dann V7 → I: Das zusätzliche F fällt nach E, während H nach C steigt.">
          <Resolution
            labels={{ triad: 'V → I', seventh: 'V7 → I' }}
            readouts={{
              triad: 'G H D nach C E G: H steigt nach C.',
              seventh: 'G H D F nach C E C: H steigt nach C, F fällt nach E.',
            }}
            staffLabel="Zwei Akkorde im Klaviersystem: G7 oder G, dann C"
          />
        </Plate>
      </Section>

      <Section id="cadences" title="Kadenzen">
        <p>
          Das Ende einer Phrase bildet eine <strong>Kadenz</strong>: die Akkorde, die sie
          abschließen. Kadenzen sind die Satzzeichen der Musik, und vier davon hörst du immer
          wieder:
        </p>
        <ul>
          <li>
            <strong>Authentischer Schluss</strong>, V (oder V7) nach I: ein Punkt. So enden die
            meisten Stücke.
          </li>
          <li>
            <strong>Plagaler Schluss</strong>, IV nach I: weicher, das „Amen“ am Ende eines
            Kirchenlieds.
          </li>
          <li>
            <strong>Halbschluss</strong>, Ende auf V: ein Komma oder eine Frage, die auf Antwort
            wartet.
          </li>
          <li>
            <strong>Trugschluss</strong>, V nach vi: Das Ohr erwartet I und bekommt stattdessen
            einen Mollakkord. Eine Überraschung, und die Musik muss weitergehen.
          </li>
        </ul>
        <Plate caption="Eine kurze Phrase in C-Dur mit jedem der vier Schlüsse. Die letzten beiden Akkorde sind die Kadenz.">
          <Cadences
            labels={CADENCE_NAMES}
            readouts={{
              authentic: 'Ein Punkt: zu Hause.',
              plagal: 'Amen: sanft nach Hause.',
              half: 'Ein Komma: Die Phrase bleibt auf V stehen und wartet.',
              deceptive:
                'Du erwartest C-Dur, aber es kommt a-Moll: Der Bass steigt nur einen Schritt, die Töne darüber gehen wie zur I.',
            }}
            staffLabel="Vier Akkorde im Klaviersystem"
          />
        </Plate>
        <Aside title="Frage und Antwort">
          <p>
            In vielen Melodien gehören zwei Phrasen zusammen: Die erste endet mit einem Halbschluss,
            einer Frage, die zweite mit einem authentischen Schluss, der Antwort. Achte in der „Ode
            an die Freude“ darauf.
          </p>
        </Aside>
      </Section>

      <Section id="symbols" title="Akkordsymbole">
        <p>
          In Liederbüchern, Gesangbüchern und in Jazz- und Popnoten steht oft nur die Melodie, und
          über ihr ein <strong>Akkordsymbol</strong>, sobald der Akkord wechselt. So ein Blatt heißt{' '}
          <strong>Leadsheet</strong>, und die Begleitung erfindest du am Klavier selbst, nach den
          Symbolen. Ein Symbol besteht aus dem Grundton und ein paar Zeichen:
        </p>
        <ul>
          <li>
            <strong>C</strong>: Ein Buchstabe allein ist ein Durdreiklang, C E G.
          </li>
          <li>
            <strong>Am</strong>: m steht für Moll, A C E.
          </li>
          <li>
            <strong>G7</strong>: 7 allein ist der Dominantseptakkord, G H D F.
          </li>
          <li>
            <strong>Cmaj7</strong>: ein Major-Septakkord, C E G H.
          </li>
          <li>
            <strong>Dm7</strong>: ein Mollseptakkord, D F A C.
          </li>
          <li>
            <strong>H°</strong>: vermindert, H D F. <strong>C+</strong>: übermäßig, C E Gis.
          </li>
          <li>
            <strong>Hm7♭5</strong>: halbvermindert, H D F A.
          </li>
          <li>
            <strong>Csus4</strong>: Statt der Terz steht die Quarte, C F G. Bei Csus2 ist es die
            Sekunde, C D G.
          </li>
          <li>
            <strong>F/A</strong>: Nach dem Schrägstrich steht der Basston, hier also F-Dur mit A
            unten, die erste Umkehrung.
          </li>
        </ul>
        <p>
          Viele Symbole gibt es in mehreren Schreibweisen. Rechne auch mit diesen: Δ oder M7 für
          maj7 (CΔ7), – oder min für m (C–), ø für m7♭5 (Hø7), dim für ° und aug für +.
          Internationale Leadsheets schreiben B statt H und B♭ statt B. In dieser App steht für
          einen Akkord auf B immer B♭, für einen auf H immer H.
        </p>
      </Section>

      <Section id="in-a-piece" title="Die Harmonie in einem Stück finden">
        <p>
          In ausnotierten Stücken stehen die Akkorde selten dabei, aber sie sind da. Um sie zu
          finden, schau zuerst auf den <strong>Bass</strong>, den tiefsten Ton: Er ist oft der
          Grundton. Sammle dann die Töne auf den betonten Zählzeiten und ordne sie in Terzen
          übereinander. Töne, die nicht passen und zwischen zwei Akkordtönen liegen, sind
          Durchgangstöne.
        </p>
        <p>
          Bachs Präludium C-Dur ist das klarste Beispiel: Jeder Takt ist ein einziger Akkord, immer
          im selben Muster gebrochen. Leg die Töne eines Takts zusammen, und du kannst ihn als
          Akkord spielen.
        </p>
        <Plate caption="Die ersten vier Takte des Präludiums C-Dur, jeder zu einem Akkord zusammengelegt: C, dann Dm7 über C, G7 über H und wieder C. Hör sie dir erst so an, wie Bach sie geschrieben hat, dann als Akkorde.">
          <PreludeHarmony
            labels={{ written: 'Wie notiert', chords: 'Als Akkorde' }}
            staffLabel="Vier Akkorde im Klaviersystem: die ersten Takte von Bachs Präludium C-Dur"
          />
        </Plate>
        <p>
          Die vier Takte sind I, ii7, V7, I: von zu Hause weg und wieder zurück, über einem Bass,
          der sich kaum bewegt. Wenn du die Akkorde kennst, lernst und behältst du ein Stück
          leichter. Probiere es unter <Link href="/pieces/bach-prelude-in-c">Stücke</Link>: Benenne
          den Akkord jedes Takts, bevor du ihn spielst.
        </p>
      </Section>

      <Section id="try-it" title="Probier es aus">
        <p>
          Spiele Dreiklänge von ihrem Grundton aus, dann Akkorde nach ihren Symbolen, in beliebiger
          Oktave, die Töne zusammen oder nacheinander. Danach benennst du ein paar Kadenzen nach
          Gehör.
        </p>
        <Plate>
          <ChordQuiz items={TRIAD_ITEMS} />
        </Plate>
        <Plate>
          <ChordQuiz items={SYMBOL_ITEMS} />
        </Plate>
        <Plate>
          <ChoiceQuiz prompt="Kadenzen." questions={HEARD} onComplete={complete} />
        </Plate>
        <p>
          Mehr Kadenzen, in allen Tonarten und auch in Moll, findest du unter{' '}
          <Link href="/ear">Gehör</Link>, wenn du dort Kadenzen auswählst: Du hörst vier Akkorde und
          benennst die Kadenz, die die letzten beiden bilden.
        </p>
        <p>
          Unter <Link href="/ear">Gehör</Link> hörst du auch einzelne Akkorde, die du benennst oder
          nachspielst, von Dur- und Molldreiklängen über Umkehrungen bis zu den vier Septakkorden
          dieser Lektion.
        </p>
        <p>
          Unter <Link href="/harmony">Harmonie</Link> erscheint ein Akkordsymbol nach dem anderen,
          und du spielst es: von den Dreiklängen in C-, G- und F-Dur bis zu Septakkorden,
          Slash-Akkorden und dem Rest der Liste aus dieser Lektion, in allen Tonarten.
        </p>
      </Section>
    </>
  );
}
