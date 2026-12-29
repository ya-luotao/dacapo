import { ChoiceQuiz, type ChoiceQuestion } from '../exercises.tsx';
import { Aside, Plate, Section } from '../kit.tsx';
import { useCompleteLesson } from '../lesson.ts';
import {
  CompoundTime,
  RhythmLine,
  RhythmRows,
  RhythmTap,
  ValueCard,
  type Beat,
} from '../rhythmFigures.tsx';

const h: Beat = { duration: 'half' };
const q: Beat = { duration: 'quarter' };
const e: Beat = { duration: 'eighth' };
const s: Beat = { duration: 'sixteenth' };
const t: Beat = { duration: 'eighth', triplet: true };
const hd: Beat = { duration: 'half', dotted: true };
const qd: Beat = { duration: 'quarter', dotted: true };
const ed: Beat = { duration: 'eighth', dotted: true };
const qT: Beat = { duration: 'quarter', tie: true };
const eT: Beat = { duration: 'eighth', tie: true };
const sr: Beat = { duration: 'sixteenth', rest: true };
const qdr: Beat = { duration: 'quarter', dotted: true, rest: true };

const HOW_LONG = 'Wie viele Schläge dauert das?';
const WHICH_COUNT = 'Auf welcher Zählzeit wird die farbige Note gespielt?';

const QUESTIONS: readonly ChoiceQuestion[] = [
  {
    id: 'dotted-quarter',
    question: HOW_LONG,
    figure: <ValueCard beat={qd} label="Eine punktierte Viertelnote" />,
    options: ['¾', '1', '1½', '2'],
    answer: 2,
  },
  {
    id: 'sixteenth',
    question: HOW_LONG,
    figure: <ValueCard beat={s} label="Eine Sechzehntelnote" />,
    options: ['¼', '½', '¾', '1'],
    answer: 0,
  },
  {
    id: 'sixteenth-rest',
    question: HOW_LONG,
    figure: <ValueCard beat={sr} label="Eine Sechzehntelpause" />,
    options: ['¼', '½', '¾', '1'],
    answer: 0,
  },
  {
    id: 'dotted-eighth',
    question: HOW_LONG,
    figure: <ValueCard beat={ed} label="Eine punktierte Achtelnote" />,
    options: ['¼', '½', '¾', '1'],
    answer: 2,
  },
  {
    id: 'e-s-s',
    question: WHICH_COUNT,
    figure: (
      <RhythmLine
        rhythm={[e, s, s, q]}
        time={[2, 4]}
        counts={false}
        current={2}
        label="Eine Achtel, zwei Sechzehntel und eine Viertel, die zweite Sechzehntel farbig"
      />
    ),
    // German counts "1 e & e", so the two e's are told apart in words.
    options: ['1', 'e nach der 1', '&', 'e nach dem &'],
    answer: 3,
  },
  {
    id: 'triplet',
    question: WHICH_COUNT,
    figure: (
      <RhythmLine
        rhythm={[t, t, t, q]}
        time={[2, 4]}
        counts={false}
        current={2}
        label="Eine Triole und eine Viertel, die dritte Note der Triole farbig"
      />
    ),
    options: ['1', 'o', 'le', '2'],
    answer: 2,
  },
  {
    id: 'syncopation',
    question: WHICH_COUNT,
    figure: (
      <RhythmLine
        rhythm={[e, q, e]}
        time={[2, 4]}
        counts={false}
        current={1}
        label="Eine Achtel, eine Viertel und eine Achtel, die Viertel farbig"
      />
    ),
    options: ['1', '1 &', '2', '2 &'],
    answer: 1,
  },
  {
    id: 'six-eight',
    question: 'Wie viele Schläge hat ein 6/8-Takt?',
    figure: (
      <RhythmLine
        rhythm={[e, e, e, e, e, e]}
        time={[6, 8]}
        counts={false}
        label="Ein 6/8-Takt mit sechs Achteln"
      />
    ),
    options: ['2', '3', '6'],
    answer: 0,
  },
];

export default function Lesson() {
  const complete = useCompleteLesson();
  return (
    <>
      <p>
        In der ersten Rhythmuslektion hast du ganze und halbe Schläge gezählt. In echten Stücken
        wird der Schlag feiner geteilt, manche Noten klingen über ihn hinweg, und manche Betonungen
        liegen zwischen den Schlägen. In dieser Lektion lernst du, was du noch brauchst, um die
        Rhythmen der meisten Anfängerstücke zu lesen.
      </p>

      <Section id="dotted" title="Noch einmal: punktierte Noten">
        <p>
          Ein Punkt verlängert eine Note um die Hälfte. Die punktierte Halbe kennst du schon: 2 + 1
          = 3 Schläge. Bei der <strong>punktierten Viertel</strong> ist es genauso: 1 + ½ = 1½
          Schläge.
        </p>
        <p>
          Auf sie folgt fast immer eine Achtel, die den zweiten Schlag auffüllt. Zähle „1 (2) &amp;
          3“: Spiele auf der 1, halte die Note über die 2 und spiele wieder auf dem „und“ danach.
          Was hier unter den Rhythmen in Klammern steht, zählst du mit, ohne zu spielen.
        </p>
        <Plate
          wide
          caption="Die punktierte Viertel klingt über die 2 hinweg, und die Achtel kommt auf das „und“ danach. Hör zu und zähle dann mit."
        >
          <RhythmRows
            bracket
            rows={[
              { title: 'Punktierte Halbe, Viertel', rhythm: [hd, q] },
              { title: 'Punktierte Viertel, Achtel, zweimal', rhythm: [qd, e, qd, e] },
              { title: 'Punktierte Viertel, Achtel, Halbe', rhythm: [qd, e, h] },
            ]}
          />
        </Plate>
        <Aside title="Halten, nicht warten">
          <p>
            Der häufigste Fehler ist, zu früh loszulassen und in der Stille zu warten. Halte die
            Taste auch bei der Zahl in Klammern gedrückt: Der Ton soll bis zur Achtel klingen.
          </p>
        </Aside>
      </Section>

      <Section id="ties" title="Haltebögen">
        <p>
          Ein <strong>Haltebogen</strong> verbindet zwei Noten derselben Tonhöhe. Schlage die erste
          an und halte sie so lange, wie beide zusammen dauern: Die zweite wird nicht noch einmal
          gespielt.
        </p>
        <p>
          Ein Haltebogen kann, was ein Punkt nicht kann. Mit ihm kann ein Ton über einen Schlag und
          sogar über den Taktstrich hinweg klingen. Eine einzelne Note muss dagegen in ihren Takt
          passen. Eine Viertel mit angebundener Achtel klingt genau wie eine punktierte Viertel.
        </p>
        <Plate
          wide
          caption="Jedes verbundene Paar ist ein einziger Ton. Die zweite Zeile klingt wie eine punktierte Viertel und eine Achtel, und in der letzten, einem 3/4-Takt, klingt die Note auf der 3 über den Taktstrich hinweg."
        >
          <RhythmRows
            bracket
            rows={[
              { title: 'Zwei Viertel verbunden', rhythm: [q, qT, q, q] },
              { title: 'Viertel mit Achtel verbunden', rhythm: [qT, e, e, h] },
              { title: 'Über den Taktstrich gehalten', rhythm: [q, q, qT, q, h], time: [3, 4] },
            ]}
          />
        </Plate>
        <Aside title="Haltebogen oder Bindebogen?">
          <p>
            Ein <strong>Bindebogen</strong> sieht aus wie ein Haltebogen, verbindet aber Noten
            verschiedener Tonhöhe, die ohne Lücke ineinander übergehen sollen. Ein Haltebogen
            verbindet immer zwei Noten derselben Tonhöhe.
          </p>
        </Aside>
      </Section>

      <Section id="sixteenths" title="Sechzehntel">
        <p>
          Eine <strong>Sechzehntelnote</strong> hat zwei Fähnchen oder zwei Balken. Sie dauert ein
          Viertel eines Schlags: Vier Sechzehntel füllen einen Schlag. Zähle „1 e &amp; e“,
          gesprochen „eins-e-und-e“. Die Sechzehntelpause hat zwei Haken, einen mehr als die
          Achtelpause.
        </p>
        <p>
          Oft teilen sich Sechzehntel einen Schlag mit einer Achtel. Eine Achtel und zwei
          Sechzehntel zählst du „1 &amp; e“, zwei Sechzehntel und eine Achtel „1 e &amp;“. Eine{' '}
          <strong>punktierte Achtel</strong> dauert drei Sechzehntel. Die Sechzehntel danach kommt
          deshalb auf das letzte „e“, kurz vor dem nächsten Schlag.
        </p>
        <Plate
          wide
          caption="Jede Zeile ist ein 2/4-Takt. Am zweiten Balken erkennst du die Sechzehntel. Bei einer einzelnen Sechzehntel ist er kurz und zeigt zu der Achtel, mit der sie sich den Schlag teilt."
        >
          <RhythmRows
            bracket
            bpm={60}
            rows={[
              {
                title: 'Eine Viertel, dann vier Sechzehntel',
                rhythm: [q, s, s, s, s],
                time: [2, 4],
              },
              { title: 'Eine Achtel, zwei Sechzehntel', rhythm: [e, s, s, e, s, s], time: [2, 4] },
              { title: 'Zwei Sechzehntel, eine Achtel', rhythm: [s, s, e, s, s, e], time: [2, 4] },
              { title: 'Punktierte Achtel, Sechzehntel', rhythm: [ed, s, ed, s], time: [2, 4] },
            ]}
          />
        </Plate>
        <Aside title="Die kurze Note bleibt kurz">
          <p>
            Punktierte Achtel und Sechzehntel spielt man leicht zu träge, als wären beide fast
            gleich lang. Halte die punktierte Achtel ihre vollen drei Sechzehntel lang und spiele
            die Sechzehntel spät, ganz dicht am nächsten Schlag.
          </p>
        </Aside>
      </Section>

      <Section id="triplets" title="Triolen">
        <p>
          Manchmal wird ein Schlag nicht in zwei, sondern in drei Teile geteilt. Drei Achtel mit
          einer 3 darüber sind eine <strong>Triole</strong>: drei Noten in der Zeit von zweien. Sie
          sind gleich lang: Jede dauert ein Drittel des Schlags.
        </p>
        <p>
          Zähle „1 o le, 2 o le“, wie in Tri-o-le, nur mit der Zahl am Anfang. Hör auf den
          Unterschied: Gerade Achtel marschieren, Triolen rollen.
        </p>
        <Plate
          wide
          caption="Dieselben Schläge, erst in zwei, dann in drei Teile geteilt, dann beides nacheinander. Die Schläge stehen in allen Zeilen genau untereinander."
        >
          <RhythmRows
            bracket
            spacing={88}
            rows={[
              { title: 'Achtel: zwei pro Schlag', rhythm: [e, e, e, e], time: [2, 4] },
              { title: 'Triolen: drei pro Schlag', rhythm: [t, t, t, t, t, t], time: [2, 4] },
              { title: 'Erst zwei, dann drei', rhythm: [e, e, t, t, t], time: [2, 4] },
            ]}
          />
        </Plate>
        <Aside title="Drei gleiche Noten">
          <p>
            Eine Triole besteht nicht aus zwei schnellen Noten und einer langen. Sprich „1 o le“
            gleichmäßig, mit dem Klick auf jeder Zahl, und lass die drei Noten den Schlag ausfüllen.
          </p>
        </Aside>
      </Section>

      <Section id="syncopation" title="Synkopen">
        <p>
          Betonte Noten beginnen meist auf dem Schlag. Die <strong>Synkope</strong> verschiebt sie:
          Eine längere Note beginnt zwischen den Schlägen, und die Betonung fällt dorthin, wo du sie
          nicht erwartest. Ragtime, Jazz und viel Popmusik sind voll davon.
        </p>
        <p>
          Das häufigste Muster ist Achtel, Viertel, Achtel: Die Viertel beginnt auf dem „und“ nach
          der 1 und klingt über die 2 hinweg. Eine Note, die mit einem Haltebogen über den Schlag
          reicht, bewirkt dasselbe. In beiden Fällen wird auf dem Schlag selbst nichts gespielt, und
          trotzdem läuft er darunter weiter.
        </p>
        <Plate
          wide
          caption="In Klammern stehen die Schläge, auf denen nichts gespielt wird: Die Note davor klingt weiter."
        >
          <RhythmRows
            bracket
            rows={[
              { title: 'Achtel, Viertel, Achtel', rhythm: [e, q, e, e, q, e] },
              { title: 'Über den Schlag gehalten', rhythm: [e, eT, e, e, q, q] },
              { title: 'Den ganzen Takt zwischen den Schlägen', rhythm: [e, q, q, q, e] },
            ]}
          />
        </Plate>
        <Aside title="Laut mitzählen">
          <p>
            Bei Synkopen ist das Zählen am wichtigsten. Sprich alles mit, auch das in Klammern, und
            spiele nur, wo eine Note steht.
          </p>
        </Aside>
      </Section>

      <Section id="six-eight" title="Der 6/8-Takt">
        <p>
          Ein <strong>6/8-Takt</strong> enthält sechs Achtel, aber nicht sechs Schläge. Man spürt
          zwei Schläge mit je drei Achteln: „1 2 3 4 5 6“, mit der Betonung auf 1 und 4. Der Schlag
          ist eine punktierte Viertel, also drei Achtel lang, und die Balken fassen die Achtel in
          Dreiergruppen zusammen, damit man das sieht.
        </p>
        <p>
          Auch in einen 3/4-Takt passen sechs Achtel, aber in Zweiergruppen: drei Schläge mit je
          zwei Achteln. Die Noten sind dieselben, der Schlag ist ein anderer: Der 3/4-Takt hat drei
          Schläge wie ein Walzer, der 6/8-Takt schwingt in zwei Schlägen wie eine Jig oder ein
          Wiegenlied.
        </p>
        <Plate caption="Sechs Achtel pro Takt, im 3/4-Takt in Zweiergruppen, im 6/8-Takt in Dreiergruppen. Wechsle zwischen 3/4 und 6/8 und achte auf die Schläge. Schalte die Achtel dazu, um zu hören, wie sie sich gruppieren.">
          <CompoundTime
            labels={{ clicks: 'Der Klick', beats: 'Schläge', eighths: 'Schläge und Achtel' }}
          />
        </Plate>
        <p>
          Eine Viertel und eine Achtel ergeben das wiegende Lang-kurz des 6/8-Takts: Die Viertel ist
          so lang wie zwei Achtel, und die Achtel danach füllt den Schlag auf. Eine punktierte
          Viertel füllt einen ganzen Schlag.
        </p>
        <Plate
          wide
          caption="Im 6/8-Takt klicken auch die Achtel, leiser als die Schläge, damit du alle sechs mitzählen kannst."
        >
          <RhythmRows
            bracket
            rows={[
              { title: 'Viertel, Achtel', rhythm: [q, e, q, e], time: [6, 8] },
              { title: 'Drei Achtel, punktierte Viertel', rhythm: [e, e, e, qd], time: [6, 8] },
              {
                title: 'Punktierte Viertel und eine punktierte Viertelpause',
                rhythm: [qd, qd, e, e, e, qdr],
                time: [6, 8],
              },
            ]}
          />
        </Plate>
      </Section>

      <Section id="try-it" title="Probier es aus">
        <p>
          Zuerst geht es darum, wie lange die neuen Noten dauern und auf welche Zählzeit sie fallen.
          Danach tippst du sie im Takt.
        </p>
        <Plate>
          <ChoiceQuiz prompt="Lies den Rhythmus." questions={QUESTIONS} />
        </Plate>
        <Plate wide>
          <RhythmTap
            bracket
            bpm={60}
            prompt="Tippe bei jeder Note auf eine beliebige Taste und zähle dabei mit."
            rhythms={[
              [qd, e, q, q],
              [q, qT, e, e, q],
              [e, s, s, e, s, s, q, q],
              [ed, s, ed, s, h],
              [t, t, t, q, t, t, t, q],
              [e, q, e, q, q],
              { rhythm: [q, e, q, e], time: [6, 8] },
            ]}
            onComplete={complete}
          />
        </Plate>
        <p>
          Bei den Stücken gibt es den Modus „Rhythmus“, der auf dieselbe Weise das Timing jeder Note
          eines echten Stücks misst. Will ein neuer Rhythmus nicht gelingen, stell das Metronom
          langsam und lass es zwei-, drei- oder viermal pro Schlag klicken. Den 6/8-Takt kann es
          auch.
        </p>
      </Section>
    </>
  );
}
