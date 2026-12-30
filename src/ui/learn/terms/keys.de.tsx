import {
  CircleOfFifths,
  DegreeScale,
  Modulation,
  SharpsAndFlats,
  Transposed,
  type CircleLabels,
} from '../keyFigures.tsx';
import { Plate } from '../kit.tsx';
import { KeySignatures, MajorAndMinor, RelativeMinor, ScaleBuilder } from '../theoryFigures.tsx';
import type { TermTexts } from './index.ts';

const CIRCLE: CircleLabels = {
  major: '{tonic}-Dur',
  minor: '{tonic}-Moll',
  signature: (fifths) => {
    if (fifths === 0) return 'Keine Kreuze oder Bes';
    const n = Math.abs(fifths);
    return fifths > 0 ? `${n} ${n === 1 ? 'Kreuz' : 'Kreuze'}` : `${n} ${n === 1 ? 'Be' : 'Bes'}`;
  },
  circle: 'Der Quintenzirkel',
  staff: 'Die Vorzeichen der Tonart im Violinsystem',
};

const TEXTS: TermTexts = {
  key: () => (
    <>
      <p>
        Die meisten Melodien kommen am Ende auf einem bestimmten Ton zur Ruhe. Dieser Ton ist der{' '}
        <strong>Grundton</strong>, und die Tonleiter, die auf ihm steht, mit ihren Kreuzen oder Bes,
        ist die Tonart. Ein Stück in G-Dur verwendet die Töne der G-Dur-Tonleiter, also auch Fis,
        und klingt auf G abgeschlossen.
      </p>
      <p>
        Eine Tonart erkennst du eher an einer ganzen Phrase als an einem einzelnen Akkord: Die Musik
        verwendet bestimmte Töne, und einer davon klingt wie das Zuhause.
      </p>
      <Plate caption="Wähle eine Tonart: Du siehst ihre Tonleiter, entweder mit Kreuzen und Bes vor den Noten oder mit den Vorzeichen am Zeilenanfang (1 = Ganzton, ½ = Halbton).">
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
    </>
  ),

  'key-signature': () => (
    <>
      <p>
        Bei Kreuzen liegt der Grundton der Durtonart einen Halbton über dem letzten Kreuz: Fis und
        Cis ergeben D-Dur. Bei Bes nennt ihn das vorletzte Be: B, Es und As ergeben Es-Dur. Ein
        einzelnes Be ist F-Dur.
      </p>
      <p>
        Dieselben Vorzeichen gehören immer auch zu einer Molltonart, drei Halbtöne unter der
        Durtonart: Zwei Kreuze stehen für D-Dur oder h-Moll. Welche von beiden es ist, sagt dir die
        Musik, vor allem ihr letzter Akkord.
      </p>
      <Plate caption="Wähle eine Tonart: Du siehst ihre Vorzeichen in beiden Systemen und darunter die Namen in der richtigen Reihenfolge.">
        <KeySignatures
          staffLabel="Die Vorzeichen einer Tonart im Klaviersystem"
          none="Keine Kreuze oder Bes"
        />
      </Plate>
    </>
  ),

  'order-of-sharps-and-flats': () => (
    <>
      <p>
        Jedes neue Kreuz liegt eine Quinte über dem vorigen (Fis, Cis, Gis …), jedes neue Be eine
        Quinte darunter (B, Es, As …). Übersprungen wird dabei nie eines: Drei Kreuze sind immer
        Fis, Cis und Gis.
      </p>
      <p>
        Für die Tonarten gibt es Merksätze. Die Kreuztonarten mit einem bis sechs Kreuzen: „Geh, du
        alter Esel, hole Fische“ (G, D, A, E, H, Fis). Die Be-Tonarten mit einem bis sechs Bes:
        „Frische Brötchen essen Asse des Gesangs“ (F, B, Es, As, Des, Ges). Die Bes selbst stehen
        vor denselben Noten wie die Kreuze, nur in umgekehrter Folge.
      </p>
      <Plate caption="Sieben Kreuze, dann sieben Bes, jedes mit seinem Namen darunter.">
        <SharpsAndFlats
          labels={{
            sharps: 'Die sieben Kreuze im Violinsystem',
            flats: 'Die sieben Bes im Violinsystem',
          }}
        />
      </Plate>
    </>
  ),

  'circle-of-fifths': () => (
    <>
      <p>
        Lies vom C ganz oben im Uhrzeigersinn: G hat ein Kreuz, D zwei, A drei. In der anderen
        Richtung hat F ein Be, B zwei, Es drei. Ganz unten treffen sich beide Seiten: Fis-Dur und
        Ges-Dur sind dieselben Tasten unter zwei Namen.
      </p>
      <p>
        Innen steht bei jeder Durtonart ihre Paralleltonart in Moll, mit denselben Vorzeichen.
        Tonarten, die im Zirkel nebeneinanderliegen, haben alle Töne bis auf einen gemeinsam.
        Deshalb wechselt die Musik am leichtesten zwischen Nachbarn.
      </p>
      <Plate caption="Wähle eine Tonart, außen Dur oder innen Moll: Ihre Vorzeichen erscheinen im Notensystem, und ihre Tonleiter erklingt.">
        <CircleOfFifths labels={CIRCLE} />
      </Plate>
    </>
  ),

  'relative-keys': () => (
    <>
      <p>
        Die parallele Molltonart beginnt auf dem 6. Ton der Durtonleiter: in C-Dur auf A, in G-Dur
        auf E. Geh vom Grundton der Durtonart drei Halbtöne nach unten, und du bist beim Grundton
        der parallelen Molltonart. Von Moll nach Dur gehst du drei Halbtöne nach oben.
      </p>
      <p>
        In Mollstücken ist der 7. Ton meist erhöht (Gis in a-Moll), und das Kreuz steht dann direkt
        vor der Note. Daran erkennst du am schnellsten, ob ein Stück in Moll oder in der parallelen
        Durtonart steht.
      </p>
      <Plate caption="Wähle eine Durtonart und wechsle dann zu ihrer Paralleltonart in Moll: dieselben Töne und Vorzeichen, aber ein anderer Anfangston.">
        <RelativeMinor
          staffLabel="Eine Durtonleiter oder ihre parallele Molltonleiter mit Vorzeichen"
          labels={{
            key: 'Durtonart',
            majorName: '{tonic}-Dur',
            minorName: '{tonic}-Moll',
            readout: {
              major: '{minor}-Moll beginnt auf dem 6. Ton von {major}-Dur.',
              minor:
                '{minor}-Moll hat die Töne und Vorzeichen von {major}-Dur, aber einen anderen Grundton.',
            },
          }}
        />
      </Plate>
    </>
  ),

  'parallel-keys': () => (
    <>
      <p>
        Derselbe Grundton, andere Töne. In c-Moll sind drei Töne von C-Dur erniedrigt: Aus E, A und
        H werden Es, As und B. Am deutlichsten hörst du die Terz: C–E ist groß, C–Es klein.
      </p>
      <p>
        In der Musik wird oft zwischen beiden gewechselt: Ein Stück in c-Moll endet mit einem
        C-Dur-Akkord, oder eine Melodie kehrt für eine dunklere Strophe in Moll wieder.
      </p>
      <Plate caption="Der Anfang von „Bruder Jakob“ in C-Dur und in c-Moll: Nur ein Ton ändert sich, aus E wird Es.">
        <MajorAndMinor
          staffLabel="„Bruder Jakob“ im Violinsystem"
          labels={{ major: 'C-Dur', minor: 'c-Moll' }}
        />
      </Plate>
    </>
  ),

  'scale-degrees': () => (
    <>
      <p>
        Drei Stufen tragen den größten Teil der Harmonie. Die <strong>Tonika</strong> (1) ist das
        Zuhause. Die <strong>Dominante</strong> (5) zieht dorthin zurück, und der Akkord auf ihr
        führt in fast jedem Stück zum Schlussakkord. Auf der <strong>Subdominante</strong> (4) steht
        der Akkord, mit dem das „Amen“ am Ende eines Kirchenlieds beginnt.
      </p>
      <p>
        Der <strong>Leitton</strong> (7) liegt einen Halbton unter der Tonika und strebt zu ihr
        hinauf. In Moll wird die 7. Stufe meist erhöht, damit dieser Halbton entsteht.
      </p>
      <p>
        Für die 2., 3. und 6. Stufe sagt man im Deutschen meist nur die Nummer. Manchmal liest du
        auch Supertonika, Mediante und Submediante.
      </p>
      <Plate caption="Die C-Dur-Tonleiter: unter jeder Note ihre Stufe, in der Liste ihr Name.">
        <DegreeScale
          label="Die C-Dur-Tonleiter im Violinsystem"
          names={[
            'Tonika',
            'zweite Stufe',
            'dritte Stufe',
            'Subdominante',
            'Dominante',
            'sechste Stufe',
            'Leitton',
          ]}
        />
      </Plate>
    </>
  ),

  transposition: () => (
    <>
      <p>
        Jeder Ton wandert um dasselbe Intervall. Die Abstände zwischen den Tönen bleiben also, wie
        sie waren, und die Melodie bleibt dieselbe. Von C nach G transponiert, bekommt sie die
        Vorzeichen von G-Dur: ein Kreuz.
      </p>
      <p>
        Beim Singen transponiert man ein Lied, damit es zur eigenen Stimme passt. In dacapo kannst
        du ein Stück auf seiner Seite in Halbtönen nach oben oder unten verschieben.
      </p>
      <Plate caption="Die erste Phrase von „Morgen kommt der Weihnachtsmann“ in drei Tonarten: Die Noten wandern, die Melodie bleibt.">
        <Transposed
          keyName="{tonic}-Dur"
          label="„Morgen kommt der Weihnachtsmann“ im Violinsystem"
        />
      </Plate>
    </>
  ),

  modulation: () => (
    <>
      <p>
        Eine Modulation hörst du daran, dass ein neuer Ton immer wieder auftaucht, etwa Fis statt F
        in einem Stück in C-Dur, und dass dann eine Kadenz auf G zur Ruhe kommt. Von Dur geht es
        meist in die Tonart der Dominante, von Moll in die parallele Durtonart.
      </p>
      <p>
        Am leichtesten gelingt der Übergang über einen Akkord, den beide Tonarten haben. Der
        a-Moll-Akkord ist vi in C-Dur und ii in G-Dur; das folgende D7 gehört nur noch zu G-Dur, und
        G klingt nun wie das Zuhause.
      </p>
      <Plate caption="Von C-Dur nach G-Dur. Der a-Moll-Akkord gehört zu beiden Tonarten, D7 nur zu G-Dur.">
        <Modulation
          label="Fünf Akkorde im Klaviersystem, von C-Dur nach G-Dur"
          numerals={['C: I', 'IV', 'vi = ii', 'G: V7', 'I']}
        />
      </Plate>
    </>
  ),

  'closely-related-keys': () => (
    <>
      <p>
        Bei C-Dur sind das G-Dur und F-Dur, die Nachbarn im Quintenzirkel, und dazu a-Moll, e-Moll
        und d-Moll, die Mollparallelen der drei. Jede unterscheidet sich von C-Dur um höchstens ein
        Kreuz oder Be.
      </p>
      <p>Bei a-Moll sind es dieselben Tonarten: e-Moll, d-Moll, C-Dur, G-Dur und F-Dur.</p>
      <Plate caption="Wähle eine Tonart: Die nah verwandten Tonarten sind getönt.">
        <CircleOfFifths labels={CIRCLE} near />
      </Plate>
    </>
  ),
};

export default TEXTS;
