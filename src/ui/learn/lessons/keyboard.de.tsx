import { isBlack, pitchClass } from '../../../core/note.ts';
import { KeyQuiz } from '../exercises.tsx';
import { BlackGroups, FindKeys, LetterKeys, NameAnyKey } from '../keyboardFigures.tsx';
import { Aside, Picture, Plate, Section } from '../kit.tsx';
import { keyName, useCompleteLesson } from '../lesson.ts';

const THREE_OCTAVES: readonly [number, number] = [48, 83]; // C3–B5

const twoGroup = (midi: number) =>
  isBlack(midi) && pitchClass(midi) <= 3 ? `two${Math.floor(midi / 12)}` : null;
const isC = (midi: number) => (pitchClass(midi) === 0 ? `${midi}` : null);
const isF = (midi: number) => (pitchClass(midi) === 5 ? `${midi}` : null);

export default function Lesson() {
  const complete = useCompleteLesson();
  return (
    <>
      <p>
        Eine Klaviatur sieht aus wie eine Wand aus achtundachtzig Tasten. In Wirklichkeit ist sie
        ein kleines Muster aus zwölf Tasten, das sich von ganz unten bis ganz oben wiederholt. Wenn
        du dieses Muster einmal kennst, findest du jede Taste, ohne zu zählen.
      </p>
      <Picture
        src="learn/seated-at-middle-c-ink.webp"
        alt="Eine Person sitzt am Klavier, von hinten gesehen, genau vor der Mitte der Klaviatur, die Hände links und rechts davon."
        caption="Setz dich vor die Mitte der Klaviatur, dem mittleren C gegenüber: die Bank gerade vor dem Klavier, der Rücken aufrecht, die Unterarme auf Höhe der Tasten."
      />

      <Section id="twos-and-threes" title="Zweier und Dreier">
        <p>
          Schau dir zuerst die schwarzen Tasten an. Sie sind nicht gleichmäßig verteilt, sondern
          liegen abwechselnd in <strong>Zweiergruppen</strong> und <strong>Dreiergruppen</strong>,
          über die ganze Klaviatur. Dieses Muster ist deine Landkarte: Jede weiße Taste erkennst du
          daran, wo sie an einer solchen Gruppe liegt.
        </p>
        <Plate
          wide
          caption="Die schwarzen Tasten in Zweiergruppen (blau) und Dreiergruppen (bernsteinfarben). Die Farben zeigen nur das Muster, spielen kannst du jede Taste."
        >
          <BlackGroups labels={{ two: 'Zweier', three: 'Dreier', both: 'Beide' }} />
        </Plate>
        <p>
          Jetzt du: Finde alle Zweiergruppen auf dieser Klaviatur. Eine Taste aus jeder Gruppe
          genügt.
        </p>
        <Plate>
          <FindKeys
            range={THREE_OCTAVES}
            groupOf={twoGroup}
            prompt="Spiele aus jeder Zweiergruppe eine schwarze Taste."
          />
        </Plate>
        <Aside title="Zum Fühlen">
          <p>
            Auf einem echten Klavier findest du die Gruppen auch, ohne hinzusehen: Lass einen Finger
            über die schwarzen Tasten gleiten und spüre die breitere Lücke nach jeder Zweier- und
            jeder Dreiergruppe.
          </p>
        </Aside>
      </Section>

      <Section id="seven-letters" title="Sieben Buchstaben">
        <p>
          Die weißen Tasten sind nach sieben Buchstaben benannt. Gezählt wird ab C:{' '}
          <strong>C D E F G A H</strong>, dann kommt wieder ein C.
        </p>
        <p>Zwei Tasten genügen, um alle anderen zu finden:</p>
        <ul>
          <li>
            Das <strong>C</strong> ist die weiße Taste direkt links neben einer Zweiergruppe.
          </li>
          <li>
            Das <strong>F</strong> ist die weiße Taste direkt links neben einer Dreiergruppe.
          </li>
        </ul>
        <p>
          Vom C aus geht es der Reihe nach weiter: Das D liegt zwischen den beiden schwarzen Tasten,
          das E gleich rechts daneben. Nach dem F liegen G und A zwischen den drei schwarzen Tasten,
          und das H gleich rechts daneben.
        </p>
        <Plate caption="Das C liegt an den Zweiern, das F an den Dreiern. Die anderen fünf folgen der Reihe nach.">
          <LetterKeys labels={{ c: 'C', f: 'F', all: 'Alle sieben' }} />
        </Plate>
        <p>
          In englischen Büchern und vielen Apps heißt das H übrigens B. Im Deutschen ist B eine
          andere Taste: die schwarze direkt links neben dem H.
        </p>
        <Plate>
          <FindKeys
            range={THREE_OCTAVES}
            groupOf={isC}
            prompt="Spiele jedes C auf dieser Klaviatur."
          />
        </Plate>
        <Plate>
          <FindKeys range={THREE_OCTAVES} groupOf={isF} prompt="Spiele jetzt jedes F." />
        </Plate>
      </Section>

      <Section id="middle-c" title="Das mittlere C und die Oktaven">
        <p>
          Von einem C zum nächsten ist es eine <strong>Oktave</strong>: acht weiße Tasten, beide C
          mitgezählt. Das Muster selbst hat zwölf Tasten, sieben weiße und fünf schwarze. Mit dem
          nächsten C beginnt es von vorn, und auch die Namen wiederholen sich. Damit man die vielen
          C unterscheiden kann, hat jede Oktave eine Nummer.
        </p>
        <p>
          Das C, das der Mitte des Klaviers am nächsten liegt, ist <strong>C4</strong>, das{' '}
          <strong>mittlere C</strong>. Alle Tasten von dort bis zum nächsten H gehören zur Oktave 4:
          D4, E4 und so weiter bis H4. Mit dem nächsten C, dem C5, beginnt die Oktave 5. Das H
          direkt unter dem mittleren C ist H3.
        </p>
        <p>
          Das mittlere C ist dein Zuhause. Du sitzt davor, und hier treffen sich deine Hände: Die
          rechte spielt meist vom mittleren C aufwärts, die linke darunter.
        </p>
        <Plate
          wide
          caption="Alle 88 Tasten, jedes C ist beschriftet. Spiele eine beliebige Taste: Du siehst ihren Namen und wo derselbe Ton in den anderen Oktaven liegt."
        >
          <NameAnyKey />
        </Plate>
        <Aside title="Auf einem kleineren Keyboard">
          <p>
            Ein Klavier reicht von A0 bis C8. Viele Keyboards haben 61 oder 49 Tasten. Das mittlere
            C ist auch dort C4, es liegt nur näher am linken Rand. Wenn du unsicher bist, spiele das
            C, das du dafür hältst, und lies oben seinen Namen ab.
          </p>
        </Aside>
      </Section>

      <Section id="try-it" title="Probier es aus: Tasten nach Namen">
        <p>
          Jetzt kommt alles zusammen. Jede Aufgabe nennt eine Taste mit ihrer Oktave. Finde sie über
          ihre Gruppe und ihre Oktave, nicht durch Abzählen vom Rand.
        </p>
        <Plate>
          <KeyQuiz
            range={THREE_OCTAVES}
            items={[60, 62, 64, 67, 57, 53, 72, 71, 55, 65].map((key) => ({
              key,
              ask: `Spiele ${keyName(key, 'de')}`,
            }))}
            onComplete={complete}
          />
        </Plate>
        <p>
          Das ist die ganze Klaviatur: ein Muster, sieben Buchstaben und eine Nummer für die Oktave.
          Als Nächstes kommt das Notensystem: wie dir eine Note auf fünf Linien sagt, welche dieser
          Tasten du spielen sollst.
        </p>
      </Section>
    </>
  );
}
