import { ChoiceQuiz } from '../exercises.tsx';
import { GrandPiano, type GrandPianoCopy } from '../GrandPiano.tsx';
import { InsideAction, type InsideCopy } from '../InsideAction.tsx';
import { Aside, Picture, Plate, Section } from '../kit.tsx';
import { useCompleteLesson } from '../lesson.ts';

const COPY: InsideCopy = {
  label:
    'Eine Taste eines Flügels mit ihrer Mechanik im Querschnitt; sie bewegt sich, wenn die Taste gespielt wird',
  speeds: { real: 'Echtzeit', slow4: '4× langsamer', slow10: '10× langsamer' },
  touch: { key: 'Dein Anschlag', soft: 'Leise', loud: 'Laut' },
  names: 'Namen',
  sustain: 'Haltepedal',
  play: 'Ton spielen',
  pressed: 'Taste',
  loudness: 'Lautstärke',
  pointAt: 'Zeig auf ein Teil, um zu lesen, was es tut.',
  parts: {
    key: {
      name: 'Taste',
      text: 'ein Hebel auf dem Waagebalken: Drückst du sie vorn hinunter, geht sie hinten hoch.',
    },
    capstan: {
      name: 'Pilote',
      text: 'eine kleine Schraube auf der Taste, die das Hebeglied anhebt. Durch Drehen stellt man ein, wie früh die Mechanik anspricht.',
    },
    wippen: {
      name: 'Hebeglied',
      text: 'ein Hebel, der die Bewegung der Taste an die Stoßzunge und den Repetierschenkel weitergibt.',
    },
    jack: {
      name: 'Stoßzunge',
      text: 'stößt den Hammer an der Hammerrolle nach oben und kippt unter ihm weg, kurz bevor er die Saite erreicht.',
    },
    letoff: {
      name: 'Auslösepuppe',
      text: 'hält den Auslösearm auf, den kurzen Arm der Stoßzunge, sodass die Stoßzunge wegkippt: Zwei bis drei Millimeter unter der Saite ist der Hammer frei.',
    },
    repetition: {
      name: 'Repetierschenkel',
      text: 'ein gefederter Hebel, der den Hammer oben hält, während die Taste ein wenig hochkommt. So kann die Stoßzunge wieder unter ihn gleiten, und der Ton lässt sich sofort noch einmal spielen.',
    },
    hammer: {
      name: 'Hammer',
      text: 'harter Filz auf einem Holzstiel. Er fliegt von allein zur Saite und prallt sofort wieder ab, damit die Saite klingen kann.',
    },
    backcheck: {
      name: 'Fänger',
      text: 'fängt den zurückfallenden Hammer an seinem hinteren Ende, solange die Taste gehalten wird. So kann er nicht noch einmal gegen die Saite springen.',
    },
    damper: {
      name: 'Dämpfer',
      text: 'ein Filzpolster, das auf der Saite liegt. Die Taste hebt es beim Spielen an; lässt du los, fällt es zurück und beendet den Ton.',
    },
    string: {
      name: 'Saite',
      text: 'sehr straff gespannter Stahldraht. Alle Saiten eines Flügels zusammen ziehen mit einer Kraft von rund zwanzig Tonnen.',
    },
    soundboard: {
      name: 'Resonanzboden',
      text: 'die Schwingung der Saite geht über den Steg in eine große, dünne Holzplatte, den Resonanzboden. Er macht sie so laut, dass sie einen Raum füllt.',
    },
  },
  steps: [
    {
      phase: 'down',
      text: 'Die Taste geht hinunter. Die Pilote hebt das Hebeglied, und die Stoßzunge hebt den Hammer.',
    },
    {
      phase: 'free',
      text: 'Auslösung: Der Auslösearm der Stoßzunge trifft auf die Auslösepuppe, und die Stoßzunge kippt weg. Der Hammer fliegt allein weiter.',
    },
    {
      phase: 'strike',
      text: 'Der Hammer schlägt gegen die Saite und prallt sofort wieder von ihr ab.',
    },
    {
      phase: 'checked',
      text: 'Der Fänger fängt den Hammer. Der Dämpfer ist oben: Die Saite klingt, solange du die Taste hältst.',
    },
    {
      phase: 'repeat',
      text: 'Lass die Taste ein wenig hochkommen: Der Repetierschenkel hebt den Hammer, die Stoßzunge gleitet wieder unter ihn, und der Ton lässt sich noch einmal spielen.',
    },
    {
      phase: 'release',
      text: 'Lass los: Der Hammer kehrt zurück, der Dämpfer fällt auf die Saite, und der Ton verstummt.',
    },
  ],
};

const GRAND: GrandPianoCopy = {
  label:
    'Eine Oktave eines Flügels, C4 bis H4, aufgeschnitten auf einer Werkbank: zwölf Tasten mit ihrer Mechanik, der Gussrahmen mit den Stimmwirbeln, drei Saiten für jeden Ton, die über den Steg auf dem Resonanzboden laufen, und drei Pedale; alles bewegt sich beim Spielen',
  speeds: COPY.speeds,
  pedals: { soft: 'Una corda', sostenuto: 'Sostenuto', sustain: 'Haltepedal' },
  phases: {
    rest: 'in Ruhe',
    down: 'Taste geht hinunter',
    free: 'Hammer fliegt frei',
    strike: 'Hammer trifft die Saiten',
    checked: 'Fänger hält den Hammer',
    repeat: 'bereit zur Wiederholung',
    release: 'Taste kommt hoch',
    ringing: 'Saiten klingen',
    damped: 'Dämpfer stoppt die Saiten',
  },
  touring: 'spielt von selbst',
};

export default function Lesson() {
  const complete = useCompleteLesson();
  return (
    <>
      <p>
        Ein Klavier ist eine Maschine, die einen kleinen Filzhammer gegen eine Saite wirft und ihn
        wieder auffängt. Zwischen deinem Finger und der Saite hat jede Taste ihre eigene kleine
        Maschine, die <strong>Mechanik</strong>: Holzhebel, Filz, Tuch und Federn, auf Bruchteile
        eines Millimeters eingestellt. Spiele eine Taste, hier oder auf deinem Keyboard, und sieh
        ihr bei der Arbeit zu.
      </p>
      <Picture
        src="learn/inside-a-grand-ink.webp"
        alt="Das Innere eines Flügels mit geöffnetem Deckel: der Gussrahmen, die Saiten, die sich über dem Resonanzboden auffächern, und die Stimmwirbel."
        caption="Unter dem Deckel eines Flügels: der Gussrahmen, die Saiten über dem Resonanzboden, die Stimmwirbel. Die Mechanik liegt unter den Saiten, auf der Seite der Klaviatur."
      />

      <Section id="action" title="Eine Taste in Zeitlupe">
        <p>
          Das ist eine einzelne Taste eines Flügels, der Länge nach aufgeschnitten und von der Seite
          gesehen; du sitzt links. Drücke eine beliebige Taste, und die Zeichnung spielt sie so
          schnell, wie du sie gedrückt hast. In Echtzeit geht das zu schnell, um zu folgen, deshalb
          läuft sie anfangs viermal langsamer. Langsamer wird nur die Zeichnung: Den Ton hörst du
          sofort, noch bevor der Hammer im Bild ankommt.
        </p>
        <Plate
          wide
          caption="Drücke eine Taste auf deinem Keyboard oder hier unten, oder wähle „Ton spielen“. Verlangsame das Ganze, um jeden Schritt zu sehen; die Schritte leuchten auf, wenn sie an der Reihe sind."
        >
          <InsideAction copy={COPY} />
        </Plate>
      </Section>

      <Section id="flying-free" title="Der Hammer fliegt frei">
        <p>
          Das Überraschende am Klavier: Du drückst den Hammer nie gegen die Saite. Kurz bevor er
          ankommt, kippt die Stoßzunge unter ihm weg (das ist die <strong>Auslösung</strong>), und
          die letzten Millimeter fliegt der Hammer allein. Er prallt sofort wieder ab, und nur
          deshalb kann die Saite klingen.
        </p>
        <p>
          Ist der Hammer einmal unterwegs, kannst du am Ton also nichts mehr ändern. Fester auf den
          Tastengrund zu drücken bewirkt gar nichts. Lauter wird ein Ton nur, wenn der Hammer
          schneller geworfen wird, das heißt, wenn du die Taste schneller drückst. Probiere es oben
          aus: Drücke auf einem MIDI-Keyboard erst langsam, dann schnell, und achte auf die
          Lautstärke. Die Computertastatur und ein Mausklick drücken immer gleich schnell; wähle
          dafür Leise oder Laut.
        </p>
        <Aside title="Warum er loslassen muss">
          <p>
            Bliebe der Hammer an der Saite, würde sie sofort verstummen, wie eine Gitarrensaite, auf
            die du einen Finger legst: Statt eines Tons hörtest du nur ein dumpfes Klopfen.
          </p>
        </Aside>
      </Section>

      <Section id="pedals" title="Dämpfer und Pedale">
        <p>
          Jede Taste außer den höchsten hat einen <strong>Dämpfer</strong>. Die Taste hebt ihn beim
          Spielen und lässt ihn fallen, wenn du loslässt. So dauert ein Ton genau so lange, wie du
          ihn hältst.
        </p>
        <ul>
          <li>
            Das rechte Pedal, das <strong>Haltepedal</strong>, hebt alle Dämpfer auf einmal: Die
            Töne klingen nach dem Loslassen weiter, und andere Saiten schwingen mit. Schalte es oben
            ein und lass eine Taste los.
          </li>
          <li>
            Das linke Pedal, das <strong>Una-corda-Pedal</strong>, schiebt beim Flügel die ganze
            Mechanik ein wenig zur Seite, sodass jeder Hammer weniger von seinen Saiten trifft; die
            meisten Töne haben drei. Der Klang wird leiser und weniger hell.
          </li>
          <li>
            Das mittlere Pedal hält bei den meisten Flügeln nur die Dämpfer oben, die schon gehoben
            sind. So kann ein Akkord weiterklingen, während die nächsten Töne kurz bleiben.
          </li>
        </ul>
      </Section>

      <Section id="octave" title="Eine ganze Oktave, von den Tasten zum Resonanzboden">
        <p>
          Hier siehst du eine Oktave eines Flügels, C4 bis H4, aufgeschnitten und in den wahren
          Maßen: zwölf Tasten mit ihrer Mechanik, darüber der gusseiserne Rahmen mit den
          Stimmwirbeln. Jeder Ton hat drei Stahlsaiten, jede mit etwa 70 Kilogramm gespannt. Sie
          laufen von den Stimmwirbeln durch Agraffen aus Messing, unter den Dämpfern hindurch und
          über den <strong>Steg</strong>, eine geschwungene Holzleiste, die auf den{' '}
          <strong>Resonanzboden</strong> geleimt ist, bis zu den Anhangstiften hinten. Eine Saite
          allein hört man kaum: Erst der Steg und der dünne Boden aus Fichtenholz darunter bewegen
          genug Luft.
        </p>
        <p>
          Jede Saite ist so lang, wie ihr Ton es braucht: 380 mm beim A4 und fast doppelt so lang
          eine Oktave tiefer. Deshalb ist der Steg geschwungen. Die drei Pedale sitzen unter den
          Tasten; probiere jedes aus.
        </p>
        <Plate
          wide
          caption="Spiele eine beliebige Taste auf deinem Keyboard, hier unten oder in der Zeichnung: Jedes C spielt das C in der Zeichnung, jedes D das D. Die Pedale bedienst du mit den Pedalknöpfen oder mit deinen eigenen Pedalen. Die Schwingung der Saiten ist größer und viel langsamer gezeichnet, als sie ist."
        >
          <GrandPiano copy={GRAND} />
        </Plate>
      </Section>

      <Section id="upright" title="Flügel und Klavier">
        <p>
          Beim Klavier, dem aufrechten Instrument, stehen die Saiten senkrecht. Die Hämmer schlagen
          deshalb nach vorn statt nach oben, und Federn holen sie zurück, nicht ihr Gewicht. Seine
          Mechanik hat keinen Repetierschenkel wie diese hier: Ein Ton lässt sich erst wieder
          spielen, wenn die Taste fast ganz oben ist. Die doppelte Auslösung des Flügels, 1821 von
          Sébastien Érard patentiert, erlaubt es, einen Ton schon zu wiederholen, wenn die Taste
          erst ein Stück hochgekommen ist. Darum fallen schnelle Tonrepetitionen auf dem Flügel
          leichter.
        </p>
      </Section>

      <Section id="try-it" title="Teste dich selbst">
        <Plate>
          <ChoiceQuiz
            prompt="Vier Fragen zu dem, was du gerade gesehen hast."
            questions={[
              {
                id: 'loud',
                question: 'Was macht einen Ton lauter?',
                figure: null,
                options: [
                  'Die Taste schneller drücken',
                  'Fester drücken, wenn die Taste schon unten ist',
                  'Die Taste länger halten',
                ],
                answer: 0,
              },
              {
                id: 'stop',
                question: 'Was beendet den Ton, wenn du eine Taste loslässt?',
                figure: null,
                options: ['Der Hammer', 'Der Dämpfer', 'Der Fänger'],
                answer: 1,
              },
              {
                id: 'free',
                question: 'Warum bleibt der Hammer nicht an die Saite gedrückt?',
                figure: null,
                options: [
                  'Die Stoßzunge gibt ihn kurz vor dem Anschlag frei',
                  'Der Dämpfer schiebt ihn weg',
                  'Die Saite ist zu straff',
                ],
                answer: 0,
              },
              {
                id: 'pedal',
                question: 'Was macht das Haltepedal?',
                figure: null,
                options: [
                  'Es hebt alle Dämpfer von den Saiten',
                  'Es rückt die Hämmer näher an die Saiten',
                  'Es spannt die Saiten straffer',
                ],
                answer: 0,
              },
            ]}
            onComplete={complete}
          />
        </Plate>
      </Section>
    </>
  );
}
