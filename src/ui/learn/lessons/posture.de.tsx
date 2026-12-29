import { SequenceExercise } from '../exercises.tsx';
import { Aside, Picture, Plate, Section } from '../kit.tsx';
import { useCompleteLesson } from '../lesson.ts';
import { FingerNumbers, FingeringOnStaff, FivePosition } from '../theoryFigures.tsx';

const RANGE: readonly [number, number] = [48, 71]; // C3–B4

export default function Lesson() {
  const complete = useCompleteLesson();
  return (
    <>
      <p>
        Wie du sitzt und deine Hände hältst, entscheidet darüber, was deine Finger können. Gute
        Gewohnheiten lassen sich am Anfang leichter aufbauen als später korrigieren, und mit ihnen
        bleibt das Spielen angenehm, solange du übst.
      </p>

      <Section id="sitting" title="Am Klavier sitzen">
        <Picture
          src="learn/posture-from-the-side-ink.webp"
          alt="Eine Person von der Seite auf einer Klavierbank, die Unterarme auf Höhe der Tasten, der Rücken aufrecht, die Füße flach auf dem Boden."
          caption="Von der Seite: Unterarme auf Höhe der Tasten, Ellbogen etwas vor dem Körper, Rücken aufrecht, Füße flach auf dem Boden."
        />
        <ul>
          <li>Setz dich auf die vordere Hälfte der Bank, vor das mittlere C.</li>
          <li>
            <strong>Höhe</strong>: Deine Unterarme sind ungefähr auf Höhe der Tasten. Sitzt du zu
            tief, sinken die Handgelenke unter die Tasten, sitzt du zu hoch, wandern die Schultern
            nach oben. Stell die Bank höher oder setz dich auf ein festes Kissen.
          </li>
          <li>
            <strong>Abstand</strong>: Liegen deine Hände auf den Tasten, sind die Ellbogen etwas vor
            dem Körper. Drücken sie dir in die Seiten, rück die Bank nach hinten.
          </li>
          <li>
            Der Rücken ist aufrecht und aus der Hüfte ganz leicht nach vorn geneigt, die Schultern
            sind tief und locker.
          </li>
          <li>Beide Füße stehen flach auf dem Boden, der rechte nahe am Pedal.</li>
        </ul>
        <Picture
          src="learn/seated-at-middle-c-ink.webp"
          alt="Eine Person von hinten, mittig vor einem Klavier, je eine Hand links und rechts der Mitte der Klaviatur."
          caption="Von hinten: vor der Mitte der Klaviatur, eine Hand auf jeder Seite des mittleren C."
        />
      </Section>

      <Section id="hand-shape" title="Die Form der Hand">
        <Picture
          src="learn/curved-hand-ink.webp"
          alt="Eine rechte Hand auf den Klaviertasten von der Seite: die Finger leicht gerundet, die Fingerkuppen auf den Tasten, das Handgelenk auf einer Höhe mit der Hand."
          caption="Die Finger sind gerundet, als hieltest du einen kleinen Ball, der Daumen spielt mit der Seite seiner Spitze, und das Handgelenk ist auf einer Höhe mit der Hand."
        />
        <p>
          Lass den Arm locker hängen und führe die Hand dann zu den Tasten, ohne ihre Form zu
          verändern: Die Finger runden sich von selbst. Spiele mit den Fingerkuppen, nicht mit flach
          ausgestreckten Fingern, und beim Daumen mit der äußeren Ecke. Halte das Handgelenk gerade.
          Es sinkt nicht unter die Tasten und steht nicht höher als die Hand.
        </p>
        <Aside title="Locker bleiben">
          <p>
            Fühlt sich die Hand, das Handgelenk oder die Schulter verkrampft an, hör auf und
            schüttle sie aus. Verspannung macht das Spielen schwerer, und wer trotz Schmerzen
            weiterspielt, kann sich verletzen.
          </p>
        </Aside>
      </Section>

      <Section id="finger-numbers" title="Fingerzahlen">
        <p>
          In Klaviernoten sind die Finger beider Hände gleich nummeriert: Der Daumen ist{' '}
          <strong>1</strong>, der Zeigefinger <strong>2</strong>, der Mittelfinger{' '}
          <strong>3</strong>, der Ringfinger <strong>4</strong>, der kleine Finger{' '}
          <strong>5</strong>.
        </p>
        <FingerNumbers
          alt="Zwei Hände mit den Handflächen nach unten, die Finger gespreizt, die Daumen zueinander."
          left="Linke Hand"
          right="Rechte Hand"
          caption="In beiden Händen ist der Daumen 1 und der kleine Finger 5: Die Zahlen sind gespiegelt."
        />
        <p>In den Noten stehen sie über einer Note, wenn ein bestimmter Finger empfohlen wird:</p>
        <Plate caption="Die Finger 1 bis 5 über C, D, E, F und G: die erste Lage der rechten Hand.">
          <FingeringOnStaff label="Fünf Noten mit Fingerzahlen darüber" />
        </Plate>
      </Section>

      <Section id="five-fingers" title="Die Fünffingerlage">
        <p>
          Leg jeden Finger der rechten Hand auf seine eigene weiße Taste, den Daumen auf das
          mittlere C: 1 auf C, 2 auf D, 3 auf E, 4 auf F, 5 auf G. Die linke Hand macht es
          spiegelbildlich eine Oktave tiefer, mit dem kleinen Finger auf C3 und dem Daumen auf G3.
          Das ist die <strong>C-Lage</strong>, und viele erste Stücke verlassen sie nie.
        </p>
        <Plate caption="Auf jeder Taste steht der Finger, der sie spielt.">
          <FivePosition labels={{ left: 'Linke Hand', right: 'Rechte Hand', both: 'Beide' }} />
        </Plate>
      </Section>

      <Section id="try-it" title="Probier es aus">
        <p>
          Ein Finger pro Taste, hinauf und wieder hinunter, und die Finger bleiben gerundet. Achte
          auf den angegebenen Finger, nicht nur auf die Taste.
        </p>
        <Plate>
          <SequenceExercise
            range={RANGE}
            keys={[60, 62, 64, 65, 67, 65, 64, 62, 60]}
            fingers={[1, 2, 3, 4, 5, 4, 3, 2, 1]}
            prompt="Rechte Hand, vom Daumen auf dem mittleren C aus."
          />
        </Plate>
        <Plate>
          <SequenceExercise
            range={RANGE}
            keys={[48, 50, 52, 53, 55, 53, 52, 50, 48]}
            fingers={[5, 4, 3, 2, 1, 2, 3, 4, 5]}
            prompt="Linke Hand, vom kleinen Finger auf C3 aus."
            onComplete={complete}
          />
        </Plate>
        <p>
          Behalte diese Handform bei, dann fällt dir alles Weitere leichter. Ab hier kannst du sie
          überall brauchen: beim Spielen, beim Lesen und in den ersten Stücken.
        </p>
      </Section>
    </>
  );
}
