import { ChoiceQuiz, KeyQuiz, SequenceExercise, type ChoiceQuestion } from '../exercises.tsx';
import { Aside, Plate, Section } from '../kit.tsx';
import { useCompleteLesson } from '../lesson.ts';
import { phraseIn, scaleKeys, scaleUp } from '../notes.ts';
import {
  LeadingNote,
  MajorAndMinor,
  MinorScaleBuilder,
  MinorScaleCard,
  RelativeMinor,
  SignatureCard,
  SnippetCard,
  TellTheKey,
  ThirdAndChord,
  type MinorKind,
} from '../theoryFigures.tsx';

const RANGE: readonly [number, number] = [48, 83]; // C3–B5
const A_HARMONIC = scaleKeys('harmonicMinor', 'A');

const BUILDER = {
  tonic: 'Tonart',
  natural: 'Natürlich',
  harmonic: 'Harmonisch',
  melodic: 'Melodisch',
  accidentals: 'Vor den Noten',
  signature: 'Am Zeilenanfang',
  steps: 'Die Schritte der Tonleiter',
  up: 'Die Schritte aufwärts',
  down: 'Die Schritte abwärts',
  whole: '1',
  half: '½',
  augmented: '1½',
};

// A major key's signature, and its relative minor's tonic.
const RELATIVES: readonly [string, number][] = [
  ['G', 64], // E
  ['F', 62], // D
  ['D', 59], // B
  ['C', 69], // A
  ['Bb', 67], // G
  ['A', 66], // F♯
  ['Eb', 60], // C
];

const KINDS = ['Natürliches Moll', 'Harmonisches Moll', 'Melodisches Moll'];
const KIND_INDEX: Record<MinorKind, number> = {
  naturalMinor: 0,
  harmonicMinor: 1,
  melodicMinor: 2,
};
const SEEN = 'Welche Molltonleiter steht hier?';
const HEARD = 'Hör zu: Welche Molltonleiter ist das?';
const WHICH_MINOR: readonly ChoiceQuestion[] = (
  [
    ['harmonicMinor', 'A', true],
    ['naturalMinor', 'E', true],
    ['melodicMinor', 'D', true],
    ['harmonicMinor', 'C', false],
    ['melodicMinor', 'A', false],
    ['naturalMinor', 'G', false],
  ] as const
).map(([kind, tonic, seen]) => ({
  id: `${kind}-${tonic}`,
  question: seen ? SEEN : HEARD,
  figure: seen ? <MinorScaleCard kind={kind} tonic={tonic} label="Eine Molltonleiter" /> : null,
  options: KINDS,
  answer: KIND_INDEX[kind],
  sound: scaleUp(kind, tonic),
}));

const WHICH_KEY: readonly ChoiceQuestion[] = (
  [
    ['A', 'minor', ['C-Dur', 'a-Moll']],
    ['G', 'major', ['G-Dur', 'e-Moll']],
    ['D', 'minor', ['F-Dur', 'd-Moll']],
    ['D', 'major', ['D-Dur', 'h-Moll']],
    ['G', 'minor', ['B-Dur', 'g-Moll']],
    ['F', 'major', ['F-Dur', 'd-Moll']],
  ] as const
).map(([tonic, mode, options]) => ({
  id: `${tonic}-${mode}`,
  figure: <SnippetCard snippetKey={{ tonic, mode }} label="Eine Phrase im Klaviersystem" />,
  sound: phraseIn({ tonic, mode }).sound,
  options,
  answer: mode === 'major' ? 0 : 1,
}));

export default function Lesson() {
  const complete = useCompleteLesson();
  return (
    <>
      <p>
        Bisher war jede Tonleiter eine Durtonleiter. Ihr Gegenstück ist Moll, dunkler und trauriger,
        und viele Stücke, die du spielen wirst, stehen in einer Molltonart. Jede Molltonart teilt
        ihre Töne mit einer Durtonart, beginnt und endet aber auf einem anderen Ton, und ihre
        Tonleiter gibt es in drei Formen.
      </p>

      <Section id="sound" title="Wie Moll klingt">
        <p>
          Spiele eine Melodie, die du kennst, zweimal: einmal in Dur und einmal in Moll. Nur ein Ton
          ändert sich: Der dritte Ton der Tonleiter, in C-Dur das E, liegt in c-Moll einen Halbton
          tiefer, auf Es. Diese eine Taste macht aus einer hellen Melodie eine dunkle.
        </p>
        <Plate caption="Hör dir die Melodie in C-Dur an, wechsle dann zu c-Moll und hör noch einmal hin. Nur das E ändert sich.">
          <MajorAndMinor
            staffLabel="Bruder Jakob im Violinsystem"
            labels={{ major: 'C-Dur', minor: 'c-Moll' }}
          />
        </Plate>
        <Aside title="Mahler hat es auch gemacht">
          <p>
            Im dritten Satz seiner Ersten Sinfonie versetzt Mahler „Bruder Jakob“ nach Moll und
            macht daraus einen langsamen Trauermarsch.
          </p>
        </Aside>
        <p>
          Was du hörst, ist der Abstand vom <strong>Grundton</strong>, dem ersten Ton der Tonleiter,
          zu ihrem dritten. In Dur sind es vier Halbtöne, eine <strong>große Terz</strong>, in Moll
          drei, eine <strong>kleine Terz</strong>. Spiele den ersten, dritten und fünften Ton
          zusammen, und du hast einen Akkord. Auch hier entscheidet die Terz über Dur oder Moll: C E
          G klingt hell, C Es G traurig.
        </p>
        <Plate caption="Wechsle zwischen Dur und Moll und hör dir die Terz und den Akkord an.">
          <ThirdAndChord
            staffLabel="Eine Terz und ein Akkord im Violinsystem"
            labels={{
              major: 'Dur',
              minor: 'Moll',
              third: 'Die Terz',
              chord: 'Der Akkord',
              readout: {
                major: { name: 'C → E', label: 'Vier Halbtöne: eine große Terz' },
                minor: { name: 'C → Es', label: 'Drei Halbtöne: eine kleine Terz' },
              },
            }}
          />
        </Plate>
      </Section>

      <Section id="relative" title="Die parallele Molltonart">
        <p>
          Spiele noch einmal die weißen Tasten, diesmal aber von A bis A: A H C D E F G A. Es sind
          dieselben sieben Töne wie in C-Dur, und doch klingt die Tonleiter nach Moll, denn jetzt
          ist A der Grundton. Das ist a-Moll, die <strong>parallele Molltonart</strong> von C-Dur.
        </p>
        <p>
          Jede Durtonart hat eine parallele Molltonart. Sie beginnt auf dem 6. Ton der Durtonleiter
          oder, abwärts gezählt, eine kleine Terz unter dem Grundton: C, H, A. Weil beide dieselben
          Töne haben, haben sie auch dieselben Vorzeichen.
        </p>
        <Plate
          wide
          caption="Wähle eine Durtonart, hör dir ihre Tonleiter an und wechsle dann zur parallelen Molltonart. Die Töne und die Vorzeichen bleiben gleich, nur der Anfangston ist ein anderer."
        >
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
        <Aside title="Drei Halbtöne abwärts">
          <p>
            Um die parallele Molltonart zu finden, geh vom Grundton der Durtonart drei Halbtöne und
            dabei zwei Notennamen nach unten: Von G-Dur kommst du zu e-Moll, von F-Dur zu d-Moll.
            Umgekehrt führen drei Halbtöne aufwärts vom Grundton einer Molltonart zu ihrer
            parallelen Durtonart.
          </p>
        </Aside>
      </Section>

      <Section id="natural" title="Das natürliche Moll">
        <p>
          Die Töne von A bis A, so wie sie sind, bilden das <strong>natürliche Moll</strong>. Miss
          die Schritte wie bei der Durtonleiter: ganz, halb, ganz, ganz, halb, ganz, ganz. Die
          Halbtöne liegen an anderen Stellen, zwischen dem 2. und 3. und zwischen dem 5. und 6. Ton,
          und deshalb klingt die Tonleiter nach Moll.
        </p>
        <p>
          Beginne auf einer beliebigen Taste mit dieser Folge, und du bekommst das natürliche Moll
          dieser Taste. Von E aus braucht es Fis, von D aus B: die Vorzeichen von G-Dur und F-Dur,
          den parallelen Durtonarten.
        </p>
        <Plate
          wide
          caption="Wähle eine Tonart und eine Form von Moll: Die Reihe zeigt die Schritte (1 ist ein Ganzton, ½ ein Halbton), die Klaviatur die Tonleiter. Töne, die gegenüber dem natürlichen Moll erhöht sind, sind farbig. Mit „Am Zeilenanfang“ steht vor den Noten nur, was die Vorzeichen der Tonart nicht schon sagen."
        >
          <MinorScaleBuilder staffLabel="Eine Molltonleiter im Violinsystem" labels={BUILDER} />
        </Plate>
      </Section>

      <Section id="harmonic" title="Das harmonische Moll">
        <p>
          Spiele a-Moll natürlich bis ganz nach oben und achte auf den letzten Schritt, von G nach
          A. Er ist ein Ganzton, und deshalb klingt der Schluss nicht ganz überzeugend. Erhöhe den
          7. Ton um einen Halbton zu Gis, und der letzte Schritt ist ein Halbton: Gis drängt zum A,
          wie in C-Dur das H zum C drängt. Ein 7. Ton, der einen Halbton unter dem Grundton liegt,
          heißt <strong>Leitton</strong>, weil er dorthin leitet.
        </p>
        <p>
          Das natürliche Moll mit erhöhtem 7. Ton ist das <strong>harmonische Moll</strong>. Es
          heißt nach der Harmonie: Am Ende eines Stücks in a-Moll braucht der Akkord auf E vor dem
          Schlussakkord ein Gis, damit es wirklich nach Schluss klingt. Die meisten Stücke in Moll
          erhöhen den 7. Ton so. Rechne also damit, dass er dir begegnet.
        </p>
        <Plate caption="Wechsle zwischen G und Gis und hör dir das obere Ende der Tonleiter und die beiden Akkorde an, mit denen ein Stück in a-Moll schließt.">
          <LeadingNote
            staffLabel="Das obere Ende der a-Moll-Tonleiter und zwei Akkorde"
            labels={{
              natural: 'G: natürlich',
              raised: 'Gis: harmonisch',
              scale: 'Ende der Tonleiter',
              chords: 'Die zwei Akkorde',
              readout: {
                natural: {
                  name: 'G → A',
                  label: 'Ein Ganzton: Der Schluss klingt schwächer.',
                },
                raised: {
                  name: 'Gis → A',
                  label: 'Ein Halbton: ein Leitton. F → Gis sind anderthalb Ganztöne.',
                },
              },
            }}
          />
        </Plate>
        <p>
          Unter dem erhöhten 7. Ton entsteht eine große Lücke: Von F nach Gis sind es drei Halbtöne,
          also <strong>anderthalb Ganztöne</strong>. In der Tonleiter hörst du das als kleinen
          Sprung. Wähle in der Tonleiter oben „Harmonisch“, um die ganze Folge zu sehen: ganz, halb,
          ganz, ganz, halb, anderthalb, halb.
        </p>
      </Section>

      <Section id="melodic" title="Das melodische Moll">
        <p>
          Ein so großer Schritt ist schwer zu singen. Eine Melodie, die zum Grundton hinaufsteigt,
          erhöht deshalb oft auch den 6. Ton: Fis und Gis in a-Moll. Aufwärts geht das{' '}
          <strong>melodische Moll</strong> ganz, halb, ganz, ganz, ganz, ganz, halb. Von A-Dur
          unterscheidet es sich nur im dritten Ton.
        </p>
        <p>
          Abwärts wird kein Leitton gebraucht, also werden beide Töne wieder tiefer: erst G, dann F.
          Das melodische Moll geht abwärts wie das natürliche, und so spielt es auch die Seite
          Tonleitern.
        </p>
        <Plate
          wide
          caption="Das melodische Moll geht mit erhöhtem 6. und 7. Ton hinauf und natürlich wieder hinunter. Probiere eine andere Tonart: In d-Moll wird aufwärts B zu H und C zu Cis."
        >
          <MinorScaleBuilder
            initial="melodicMinor"
            staffLabel="Das melodische Moll aufwärts und abwärts im Violinsystem"
            labels={BUILDER}
          />
        </Plate>
        <Aside title="Drei Formen, eine Tonart">
          <p>
            In welchem Moll steht ein Stück? In allen dreien: Sie sind eine einzige Tonart, a-Moll,
            mit denselben Vorzeichen am Zeilenanfang. Der 6. und der 7. Ton sind mal höher, mal
            tiefer, wie die Melodie es braucht, und ein erhöhter Ton bekommt sein Vorzeichen immer
            direkt vor der Note.
          </p>
        </Aside>
      </Section>

      <Section id="signatures" title="Die Vorzeichen der Molltonarten">
        <p>
          Eine Molltonart hat die Vorzeichen ihrer parallelen Durtonart. a-Moll hat wie C-Dur keine,
          e-Moll wie G-Dur ein Kreuz und d-Moll wie F-Dur ein Be. Die Vorzeichen für den erhöhten 6.
          und 7. Ton stehen nie am Zeilenanfang, sondern immer direkt vor der Note.
        </p>
        <p>
          Dieselben Vorzeichen passen also zu zwei Tonarten. Um herauszufinden, in welcher ein Stück
          steht, sieh dir den Schluss an und such nach dem erhöhten 7. Ton. Ein Stück endet fast
          immer auf seinem Grundton, mit dem Grundton auch im Bass: Endet die Melodie auf A und
          steht auch im Bass ein A, ist es a-Moll. Steht an beiden Stellen ein C, ist es C-Dur. Auch
          ein Gis, das immer wieder auftaucht, spricht für a-Moll: Es ist der erhöhte 7. Ton, und in
          C-Dur kommt es normalerweise nicht vor.
        </p>
        <Plate caption="Zwei Phrasen, beide ohne Kreuze oder Bes am Zeilenanfang. Wechsle hin und her: Die in a-Moll endet auf A, mit A im Bass, und hat unterwegs ein Gis.">
          <TellTheKey
            staffLabel="Eine Phrase im Klaviersystem"
            keys={[
              { tonic: 'C', mode: 'major' },
              { tonic: 'A', mode: 'minor' },
            ]}
            labels={[
              { name: 'C-Dur', label: 'Sie endet auf C, mit C im Bass. Kein Gis.' },
              {
                name: 'a-Moll',
                label: 'Sie endet auf A, mit A im Bass, nach einem Gis: dem erhöhten 7. Ton.',
              },
            ]}
          />
        </Plate>
        <p>
          c-Moll ist nicht die Paralleltonart von C-Dur, sondern die{' '}
          <strong>gleichnamige Molltonart</strong>: die Molltonart auf demselben Grundton, mit
          anderen Vorzeichen, nämlich drei Bes: B, Es und As. Die Melodie am Anfang dieser Lektion
          ging von C-Dur in die gleichnamige Molltonart.
        </p>
      </Section>

      <Section id="try-it" title="Probier es aus">
        <p>
          Finde zuerst parallele Molltonarten anhand ihrer Vorzeichen und spiele eine harmonische
          Molltonleiter. Danach unterscheidest du die drei Formen von Moll und bestimmst die Tonart
          einiger Phrasen.
        </p>
        <Plate>
          <KeyQuiz
            range={RANGE}
            anyOctave
            items={RELATIVES.map(([tonic, key]) => ({
              key,
              ask: 'Welche Molltonart hat diese Vorzeichen? Spiele ihren Grundton.',
              figure: <SignatureCard tonic={tonic} label="Die Vorzeichen einer Tonart" />,
            }))}
          />
        </Plate>
        <p>
          Spiele a-Moll harmonisch mit der rechten Hand, hinauf und wieder hinunter. Die Zahlen auf
          den Tasten zeigen dir die Finger. Aufwärts setzt der Daumen nach dem dritten Finger unter,
          auf das D.
        </p>
        <Plate>
          <SequenceExercise
            range={RANGE}
            keys={A_HARMONIC.keys}
            fingers={A_HARMONIC.fingers}
            prompt="a-Moll harmonisch, rechte Hand, hinauf und hinunter: Achte auf das Gis."
          />
        </Plate>
        <Plate>
          <ChoiceQuiz prompt="Welches Moll ist das?" questions={WHICH_MINOR} />
        </Plate>
        <Plate>
          <ChoiceQuiz
            prompt="In welcher Tonart steht die Phrase?"
            questions={WHICH_KEY}
            onComplete={complete}
          />
        </Plate>
        <p>
          Auf der Seite Tonleitern findest du jede Molltonart in allen drei Formen, über eine bis
          vier Oktaven und für beide Hände, das harmonische und das melodische Moll mit Hanons
          Fingersätzen.
        </p>
      </Section>
    </>
  );
}
