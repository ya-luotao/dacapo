import { Link } from 'wouter';
import { ChoiceQuiz, type ChoiceQuestion } from '../exercises.tsx';
import {
  Accents,
  Articulation,
  Balance,
  CrescendoExercise,
  DynamicLevels,
  Hairpins,
  MarkCard,
  VelocityMeter,
} from '../expressionFigures.tsx';
import { Aside, Plate, Section } from '../kit.tsx';
import { useCompleteLesson } from '../lesson.ts';

const TOUCHES = {
  legato: {
    name: 'Legato',
    text: 'Jede Taste geht hoch, wenn die nächste hinuntergeht. Am Ende des ersten Bogens wird geatmet.',
  },
  nonLegato: {
    name: 'Non legato',
    text: 'Jeder Ton fast so lang wie notiert, mit etwas Abstand zum nächsten.',
  },
  staccato: { name: 'Staccato', text: 'Kurz: etwa die halbe Länge oder weniger, dann Stille.' },
  tenuto: { name: 'Tenuto', text: 'Über die volle Länge gehalten, mit ein wenig Gewicht.' },
};

const QUESTIONS: readonly ChoiceQuestion[] = [
  {
    id: 'mp-mf',
    question: 'Was ist lauter?',
    figure: null,
    options: ['mp', 'mf'],
    answer: 1,
  },
  {
    id: 'p-pp',
    question: 'Was ist am leisesten?',
    figure: null,
    options: ['p', 'pp', 'mp'],
    answer: 1,
  },
  {
    id: 'staccato',
    question: 'Was verlangt der Punkt über dieser Note?',
    figure: <MarkCard mark="staccato" label="Eine Note mit einem Punkt darüber" />,
    options: ['Kurz und abgesetzt spielen', 'Etwas länger halten', 'Lauter spielen'],
    answer: 0,
  },
  {
    id: 'dim',
    question: 'Was verlangt dieses Zeichen unter den Noten?',
    figure: <MarkCard hairpin="dim" label="Vier Noten über einer Gabel, die sich schließt" />,
    options: [
      'Allmählich lauter werden',
      'Allmählich leiser werden',
      'Die erste Note lauter spielen',
    ],
    answer: 1,
  },
  {
    id: 'accent',
    question: 'Und dieses Zeichen über einer einzelnen Note?',
    figure: <MarkCard mark="accent" label="Eine Note mit einem Akzent darüber" />,
    options: [
      'Diese Note lauter spielen als die anderen',
      'Allmählich leiser werden',
      'Die Note über ihre volle Länge halten',
    ],
    answer: 0,
  },
  {
    id: 'tenuto',
    question: 'Was verlangt der Strich über dieser Note?',
    figure: <MarkCard mark="tenuto" label="Eine Note mit einem kurzen Strich darüber" />,
    options: ['Über die volle Länge halten', 'Kurz spielen', 'Leise spielen'],
    answer: 0,
  },
  {
    id: 'relative',
    question: 'Wie laut ist f?',
    figure: null,
    options: ['Immer genau gleich laut', 'Laut für dieses Stück und auf diesem Klavier'],
    answer: 1,
  },
  {
    id: 'balance',
    question: 'Rechts die Melodie, links die Akkorde: Was soll lauter klingen?',
    figure: null,
    options: ['Die Melodie', 'Die Akkorde', 'Beides gleich'],
    answer: 0,
  },
  {
    id: 'slur-end',
    question: 'Was passiert am Ende eines Bindebogens?',
    figure: null,
    options: [
      'Die Hand hebt sich ein wenig, und die Phrase atmet',
      'Der letzte Ton wird länger gehalten',
      'Der letzte Ton wird lauter gespielt',
    ],
    answer: 0,
  },
];

export default function Lesson() {
  const complete = useCompleteLesson();
  return (
    <>
      <p>
        Dieselben Töne kannst du laut oder leise spielen, weich verbunden oder klar getrennt. In den
        Noten steht beides, und vor allem das unterscheidet Musikmachen vom bloßen Abspielen der
        Noten. In dieser Lektion lernst du die Zeichen lesen und hörst, wie sie klingen. Mit einem
        MIDI-Keyboard siehst du auch, wie du sie selbst spielst.
      </p>

      <Section id="loud-and-soft" title="Laut und leise">
        <p>
          Die Wörter für die Lautstärke kommen in der Musik aus dem Italienischen.{' '}
          <strong>Piano</strong> heißt leise und <strong>forte</strong> laut: Der volle Name des
          Klaviers, Pianoforte, sagt, dass es beides kann. In den Noten stehen nur die
          Anfangsbuchstaben, fett und kursiv unter dem Notensystem.
        </p>
        <ul>
          <li>
            <strong>pp</strong>, pianissimo: sehr leise
          </li>
          <li>
            <strong>p</strong>, piano: leise
          </li>
          <li>
            <strong>mp</strong>, mezzopiano: mittelleise
          </li>
          <li>
            <strong>mf</strong>, mezzoforte: mittellaut
          </li>
          <li>
            <strong>f</strong>, forte: laut
          </li>
          <li>
            <strong>ff</strong>, fortissimo: sehr laut
          </li>
        </ul>
        <p>
          Ein Zeichen gilt bis zum nächsten. Gemeint ist ein Verhältnis, kein fester Wert: Ein f in
          einem Wiegenlied ist sanfter als ein f in einem Marsch, und auch dein Klavier und dein
          Zimmer spielen mit. Was zählt, ist der Unterschied zwischen einer Stufe und der nächsten.
        </p>
        <Plate caption="Wähle ein Zeichen und hör zu: dieselbe Phrase, leiser oder lauter. Der zweite Knopf spielt ihren ersten Takt in allen sechs Stufen, von pp bis ff.">
          <DynamicLevels
            staffLabel="Der Anfang der „Ode an die Freude“ im Violinsystem, darunter ein Dynamikzeichen"
            labels={{
              all: 'pp bis ff',
              levels: {
                pp: { name: 'pianissimo', meaning: 'sehr leise' },
                p: { name: 'piano', meaning: 'leise' },
                mp: { name: 'mezzopiano', meaning: 'mittelleise' },
                mf: { name: 'mezzoforte', meaning: 'mittellaut' },
                f: { name: 'forte', meaning: 'laut' },
                ff: { name: 'fortissimo', meaning: 'sehr laut' },
              },
            }}
          />
        </Plate>
        <p>
          Wie laut ein Ton auf dem Klavier wird, hängt davon ab, wie schnell die Taste hinuntergeht:
          Eine schnellere Taste schleudert den Hammer kräftiger (warum, zeigt{' '}
          <Link href="/learn/inside">Das Innenleben des Klaviers</Link>). Ein MIDI-Keyboard misst
          das und schickt es als Zahl von 1 bis 127, die <strong>Anschlagstärke</strong> (englisch
          velocity).
        </p>
        <Plate caption="Spiele ein paar Töne, manche sanft und manche kräftig: Jeder Balken zeigt, wie stark du eine Taste angeschlagen hast.">
          <VelocityMeter label="dein letzter Ton" />
        </Plate>
        <Aside title="Leise ist schwerer">
          <p>
            Leise und gleichmäßig zu spielen ist schwerer, als laut zu spielen. Lass die
            Fingerspitzen auf den Tasten und drücke sie langsam hinunter, aber ganz bis zum Boden.
          </p>
        </Aside>
      </Section>

      <Section id="louder-and-softer" title="Lauter und leiser werden">
        <p>
          <strong>Crescendo</strong>, geschrieben <em>cresc.</em>, heißt allmählich lauter werden,{' '}
          <strong>diminuendo</strong> (<em>dim.</em>) oder <strong>decrescendo</strong> (
          <em>decresc.</em>) allmählich leiser werden. Nach dem Wort zeigt eine gestrichelte Linie,
          wie weit die Veränderung reicht. Oft steht dafür auch ein langer, schmaler Keil, die{' '}
          <strong>Gabel</strong>: Öffnet sie sich, wird es lauter, schließt sie sich, leiser.
        </p>
        <Plate caption="Dasselbe An- und Abschwellen, auf zwei Arten geschrieben: lauter bis hinauf zum G, dann wieder leiser hinunter. Hör, wie die Lautstärke steigt und fällt.">
          <Hairpins
            staffLabel="Neun Noten hinauf zum G und zurück, darunter ein Crescendo und ein Diminuendo"
            labels={{ hairpins: 'Gabeln', words: 'Wörter' }}
          />
        </Plate>
        <Aside title="Lass dir Platz nach oben">
          <p>
            Beginne ein Crescendo so leise, dass es noch wachsen kann. Wer nach zwei Tönen schon
            laut ist, hat für den Schluss nichts mehr übrig.
          </p>
        </Aside>
      </Section>

      <Section id="accents" title="Akzente">
        <p>
          Ein <strong>Akzent</strong>, ein kleines &gt; über oder unter einer Note, heißt: Dieser
          eine Ton soll lauter sein als die Töne um ihn herum. <strong>sf</strong> oder{' '}
          <strong>sfz</strong> (sforzando, „verstärkend“) ist ein plötzlicher, starker Akzent, oft
          mitten in einer leisen Stelle. Gleich danach geht es in der vorigen Lautstärke weiter.
        </p>
        <p>
          Verwechsle den Akzent nicht mit der Gabel. Der Akzent ist klein und gehört zu einer
          einzigen Note, die Gabel zieht sich unter mehreren entlang.
        </p>
        <Plate caption="Akzente heben zwei Töne aus einer leisen Linie heraus. Ein sf ist ein einzelner, plötzlich kräftiger Ton.">
          <Accents
            staffLabel="Neun Noten eines C-Dur-Akkords, auf und ab, leise, mit Akzenten oder einem sf"
            labels={{ accents: 'Akzente', sf: 'sf' }}
          />
        </Plate>
      </Section>

      <Section id="balance" title="Die Melodie über den Akkorden">
        <p>
          Wenn beide Hände spielen, sind sie selten gleich wichtig. Eine Stimme trägt die Melodie,
          die anderen begleiten sie. Die Melodie soll also über ihnen klingen: Ihre Töne spielst du
          etwas lauter als die Akkorde, die du gleichzeitig anschlägst, auch wenn für beide dasselbe
          Dynamikzeichen gilt. Das nennt man <strong>Balance</strong>. Meist liegt die Melodie in
          der rechten Hand ganz oben, und die linke Hand spielt leiser.
        </p>
        <Plate caption="Die „Ode an die Freude“ über ihren Akkorden, auf drei Arten. Nur die erste klingt, wie sie soll: die Melodie klar, die Akkorde darunter.">
          <Balance
            staffLabel="Die „Ode an die Freude“ im Klaviersystem, oben die Melodie, im Bass die Akkorde"
            labels={{ balanced: 'Melodie vorn', even: 'Gleich laut', under: 'Akkorde vorn' }}
            readouts={{
              balanced: 'Die Melodie ist lauter als die Akkorde: Sie singt über ihnen.',
              even: 'Alles ist gleich laut: Die Melodie geht zwischen den Akkorden unter.',
              under: 'Die Akkorde sind lauter als die Melodie: Man kann ihr kaum folgen.',
            }}
          />
        </Plate>
        <Aside title="Eine Hand nach der anderen">
          <p>
            Spiele die Melodie allein. Dann die Akkorde allein, halb so laut. Dann beides zusammen,
            und behalte den Unterschied bei.
          </p>
        </Aside>
      </Section>

      <Section id="legato" title="Verbunden: legato">
        <p>
          <strong>Legato</strong> (italienisch für „gebunden“) heißt, dass jeder Ton ohne Pause in
          den nächsten übergeht. Auf dem Klavier machen das die Finger: Lass jede Taste genau dann
          los, wenn die nächste hinuntergeht. Es ist wie beim Gehen, wo ein Fuß abhebt, während der
          andere aufsetzt.
        </p>
        <p>
          Ein <strong>Bindebogen</strong>, ein Bogen über oder unter Noten verschiedener Höhe, sagt
          dir, dass du sie legato spielen sollst. Er fasst sie auch zu einer Phrase zusammen, so wie
          Wörter einen Satz bilden. Heb am Ende eines Bogens die Hand ein wenig: Der letzte Ton wird
          eine Spur kürzer, und die Musik atmet vor der nächsten Phrase.
        </p>
        <p>
          Töne ohne Bogen und ohne Zeichen hältst du fast über ihre ganze Länge. Wie eng sie
          aneinanderrücken, hängt von der Musik ab: Bei Bach sind sie oft ein wenig getrennt,{' '}
          <strong>non legato</strong>, in späterer Musik meist beinahe verbunden.
        </p>
        <Plate caption="Hör dir beides an und spiele die neun Töne dann selbst auf deinem Keyboard. Jeder Balken unten ist ein Ton, so lang, wie du ihn gehalten hast. Ein grüner Punkt verbindet zwei Töne, Rot ist eine Lücke und Gelb eine Überlappung, beide in Millisekunden.">
          <Articulation
            touches={['legato', 'nonLegato']}
            labels={TOUCHES}
            staffLabel="Neun Noten von C hinauf zum G und zurück, unter zwei Bögen oder ohne Bogen"
          />
        </Plate>
        <Aside title="Ohne Pedal">
          <p>
            Bei getretenem Haltepedal klingen die Töne weiter, egal was deine Finger tun. Übe legato
            ohne Pedal: Die Finger müssen die Töne allein verbinden.
          </p>
        </Aside>
      </Section>

      <Section id="staccato" title="Getrennt: staccato und tenuto">
        <p>
          Ein Punkt über oder unter einer Note heißt <strong>staccato</strong>, „abgetrennt“: Spiele
          den Ton kurz, etwa die halbe Länge oder weniger, und lass die Taste wieder hochkommen. Den
          Rest seiner Zeit ist es still, aber der Punkt ist keine Pause: Der nächste Ton kommt
          trotzdem pünktlich.
        </p>
        <p>
          Ein kurzer Strich heißt <strong>tenuto</strong>, „gehalten“: Gib dem Ton seine volle
          Länge, manchmal mit ein wenig Gewicht. Es ist das Gegenteil von staccato.
        </p>
        <Plate caption="Staccato lässt breite Lücken zwischen den Balken, tenuto fast keine. Spiele beides selbst und vergleiche.">
          <Articulation
            touches={['staccato', 'tenuto']}
            labels={TOUCHES}
            staffLabel="Neun Noten von C hinauf zum G und zurück, mit Punkten oder Strichen darüber"
          />
        </Plate>
        <Aside title="Federn, nicht reißen">
          <p>
            Spiele staccato mit einem leichten, schnellen Federn aus dem Handgelenk oder der
            Fingerspitze und bleib mit der Hand nah an den Tasten. Du musst sie nicht wegziehen.
          </p>
        </Aside>
      </Section>

      <Section id="crescendo" title="Probier es aus: ein Crescendo">
        <p>
          Fünf Töne auf beliebigen Tasten, jeder etwas lauter als der vorige. Dafür brauchst du ein
          Keyboard mit Anschlagdynamik, das also merkt, wie kräftig du spielst. Schon kleine
          Unterschiede zählen. Geschafft ist es, wenn jeder Ton lauter ist als der vorige oder wenn
          der letzte deutlich der lauteste ist.
        </p>
        <Plate>
          <CrescendoExercise
            prompt="Spiele fünf Töne, jeden lauter als den vorigen."
            skipTo="test-yourself"
            needsTouch="Für diese Übung brauchst du ein MIDI-Keyboard mit Anschlagdynamik: Mit der Computertastatur, per Klick oder Antippen klingt jeder Ton gleich laut. Überspring sie, die Fragen unten schließen die Lektion ab."
            verdicts={{
              rising: 'Ein Crescendo: jeder Ton lauter als der vorige.',
              overall:
                'Insgesamt ein Crescendo, aber nicht bei jedem Schritt: Versuche, jeden Ton etwas lauter zu spielen.',
              even: 'Alle fünf waren gleich laut. Drücke jede Taste etwas schneller hinunter als die vorige.',
              not: 'Noch kein Crescendo: Manche Töne waren leiser als der vorige. Beginne leise und steigere dich.',
            }}
          />
        </Plate>
      </Section>

      <Section id="test-yourself" title="Teste dich selbst">
        <Plate>
          <ChoiceQuiz prompt="Lies die Zeichen." questions={QUESTIONS} onComplete={complete} />
        </Plate>
        <p>
          Unter Tonleitern misst dacapo mit einem MIDI-Keyboard, wie gleichmäßig laut deine Töne
          sind. Unter Stücke misst der Modus „Rhythmus“, ob jede Note eines Stücks rechtzeitig
          kommt. Hör dir beim Spielen selbst zu: Für Dynamik und Anschlag sorgst du selbst.
        </p>
      </Section>
    </>
  );
}
