import { Link } from 'wouter';
import { ChoiceQuiz, type ChoiceQuestion } from '../exercises.tsx';
import { Aside, Picture, Plate, Section } from '../kit.tsx';
import { useCompleteLesson } from '../lesson.ts';
import { PracticePlan, TempoLadder, type PlanPart } from '../practiceFigures.tsx';

const PARTS: readonly PlanPart[] = [
  {
    id: 'warm-up',
    name: 'Aufwärmen:',
    what: 'eine oder zwei Tonleitern, langsam und gleichmäßig.',
    weight: 15,
  },
  {
    id: 'hard-spots',
    name: 'Die schwierigen Stellen:',
    what: 'immer nur ein oder zwei Takte, langsam, in der Schleife, dann etwas schneller.',
    weight: 40,
  },
  {
    id: 'new',
    name: 'Etwas Neues:',
    what: 'die nächsten Zeilen eines neuen Stücks oder etwas Notenlesen oder Gehörbildung.',
    weight: 15,
  },
  {
    id: 'play-through',
    name: 'Durchspielen:',
    what: 'ein Stück von Anfang bis Ende ohne anzuhalten, als würde jemand zuhören.',
    weight: 20,
  },
  {
    id: 'for-fun',
    name: 'Zum Vergnügen:',
    what: 'etwas, das du schon gern spielst.',
    weight: 10,
  },
];

/** Moves each question's answer, written first, to a place of its own among the options. */
function vary(questions: readonly ChoiceQuestion[]): ChoiceQuestion[] {
  return questions.map((q, i) => {
    const k = i % q.options.length;
    return {
      ...q,
      options: [...q.options.slice(k), ...q.options.slice(0, k)],
      answer: (q.options.length - k) % q.options.length,
    };
  });
}

const QUESTIONS: readonly ChoiceQuestion[] = vary([
  {
    id: 'same-slip',
    question: 'In Takt 12 verfehlst du immer wieder dieselbe Note. Was hilft am meisten?',
    figure: null,
    options: [
      'Takt 12 langsam spielen, bis er mehrmals hintereinander stimmt',
      'Das ganze Stück noch einmal von vorn spielen',
      'Takt 12 schneller spielen, um darüber hinwegzukommen',
    ],
    answer: 0,
  },
  {
    id: 'tempo',
    question: 'Wie schnell solltest du eine Stelle spielen, die du gerade erst lernst?',
    figure: null,
    options: [
      'So langsam, dass du sie ohne Fehler spielst',
      'In dem Tempo, das in den Noten steht',
      'So schnell du kannst',
    ],
    answer: 0,
  },
  {
    id: 'daily',
    question: 'Was bringt dein Spiel weiter?',
    figure: null,
    options: ['Jeden Tag zwanzig konzentrierte Minuten', 'Einmal in der Woche zwei Stunden'],
    answer: 0,
  },
  {
    id: 'start',
    question: 'Womit solltest du die Arbeit an einem Stück meistens beginnen?',
    figure: null,
    options: [
      'Mit der schwierigsten Stelle, solange du noch frisch bist',
      'Immer mit dem ersten Takt',
      'Mit dem Teil, den du am besten spielst',
    ],
    answer: 0,
  },
  {
    id: 'through',
    question: 'Wann ist es Zeit, ein Stück ohne anzuhalten durchzuspielen?',
    figure: null,
    options: [
      'Gegen Ende einer Übungseinheit und bevor du es jemandem vorspielst',
      'Jedes Mal, wenn du es übst, vom ersten Tag an',
      'Nie: immer anhalten und den Fehler verbessern',
    ],
    answer: 0,
  },
  {
    id: 'slip',
    question: 'Du verspielst dich, während du deiner Familie vorspielst. Was tust du?',
    figure: null,
    options: [
      'Weiterspielen und beim nächsten Schlag wieder einsteigen',
      'Anhalten und noch einmal von vorn beginnen',
      'Anhalten und den Takt wiederholen, bis er stimmt',
    ],
    answer: 0,
  },
  {
    id: 'memory',
    question: 'Wodurch sitzt ein auswendig gelerntes Stück auch dann, wenn du nervös bist?',
    figure: null,
    options: [
      'Du kennst es auf mehrere Arten: Klang, Harmonie, Griffbild und jede Hand einzeln',
      'Du hast es so oft gespielt, dass die Finger es von selbst tun',
      'Du stellst dir das Notenblatt vor',
    ],
    answer: 0,
  },
  {
    id: 'pain',
    question: 'Beim Üben fängt dein Handgelenk an wehzutun. Was jetzt?',
    figure: null,
    options: [
      'Aufhören und ausruhen, später sanfter spielen und bei einer Lehrkraft oder ärztlich Rat holen, wenn es wiederkommt',
      'Weiterspielen: Das kräftigt das Handgelenk',
      'Die Tasten fester drücken',
    ],
    answer: 0,
  },
  {
    id: 'app',
    question: 'Was kann eine App nicht hören?',
    figure: null,
    options: [
      'Deinen Klang und wie du Arm und Handgelenk einsetzt',
      'Welche Tasten du spielst',
      'Wann du sie spielst',
    ],
    answer: 0,
  },
]);

export default function Lesson() {
  const complete = useCompleteLesson();
  return (
    <>
      <p>
        Üben heißt nicht, ein Stück immer wieder durchzuspielen. Üben heißt, herauszufinden, was
        noch nicht klappt, und es Stück für Stück hinzubekommen, damit es beim nächsten Mal leichter
        geht. Mit ein paar guten Gewohnheiten holst du aus denselben Minuten viel mehr heraus.
      </p>

      <Section id="slowly" title="Langsam">
        <p>
          Deine Hände lernen, was sie wiederholen, auch die Fehler. Spielst du eine Stelle zu
          schnell und stolperst, dann übst du das Stolpern. Spielst du sie so langsam, dass jede
          Note, jeder Finger und jeder Rhythmus stimmt, dann lernen sie genau das.
        </p>
        <p>
          Beginne also in einem Tempo, in dem du ohne Fehler spielst, und sei es noch so langsam.
          Spiele die Stelle ein paar Mal hintereinander richtig, dann geh eine kleine Stufe höher.
          Klappt es dort nicht mehr, geh wieder eine zurück. Das fühlt sich langsam an, ist aber der
          schnellste Weg.
        </p>
        <Plate caption="Eine Leiter zu deinem Tempo: der Anfang der „Ode an die Freude“ mit 60, 70, 80 und 90 Prozent davon, dann im Tempo selbst. Nimm die nächste Sprosse erst, wenn die darunter sauber sitzt.">
          <TempoLadder
            labels={{
              target: 'Dein Tempo',
              rung: '{percent} %: ♩ = {bpm}',
              readout: 'Spiele es dreimal hintereinander sauber, bevor du weitergehst.',
            }}
            staffLabel="Die ersten vier Takte der „Ode an die Freude“ im Violinsystem"
          />
        </Plate>
        <p>
          Das <Link href="/metronome">Metronom</Link> steigt für dich die Leiter hinauf: Sein
          Tempotrainer kann von einem Tempo zum anderen schneller werden, alle paar Takte um ein
          paar Schläge pro Minute. Mit stummen Takten setzt der Klick ab und zu aus, dann hältst du
          den Schlag selbst. Bei den Stücken kannst du das Tempo auf einen Anteil des notierten
          Tempos stellen, und im Modus „Warten“ warten die Noten auf jeden Ton, egal wie lange du
          brauchst.
        </p>
      </Section>

      <Section id="chunks" title="In kleinen Abschnitten">
        <p>
          Arbeite immer nur an ein oder zwei Takten, nicht an der ganzen Seite. Spiele den Abschnitt
          und dazu die erste Note des nächsten Takts, dann übst du auch den Übergang. Sitzen zwei
          Abschnitte sicher, verbinde sie, und dann beide zusammen mit dem nächsten.
        </p>
        <p>
          Bei den <Link href="/pieces">Stücken</Link> wiederholt eine Schleife dieselben Takte immer
          wieder: Du legst fest, wo sie beginnt und endet. Nach ein paar Durchgängen zeigen dir die
          schwachen Takte, wo du langsamer wirst oder Noten auslässt, und die schwächsten kannst du
          gleich in die Schleife nehmen.
        </p>
      </Section>

      <Section id="hands" title="Hände einzeln, dann zusammen">
        <p>
          Lerne jede Hand für sich, bis sie leichtfällt. Dann setz beide zusammen, langsam und immer
          nur ein paar Takte. Das Zusammenspiel ist eine eigene Fähigkeit und braucht deshalb ein
          langsameres Tempo als jede Hand allein. Gib der Hand mehr Zeit, der es schwerer fällt. Bei
          den meisten ist das die linke. Bei den Stücken kannst du die rechte Hand, die linke oder
          beide üben.
        </p>
      </Section>

      <Section id="stop-or-go" title="Anhalten und weiterspielen">
        <p>Es gibt zwei Arten, ein Stück zu üben, und du brauchst beide.</p>
        <ul>
          <li>
            <strong>Anhalten und verbessern.</strong> Bei einem Fehler hältst du an. Finde heraus,
            woran es lag (eine Note, ein Finger, der Rhythmus), spiel die Stelle mehrmals langsam
            und richtig und dann noch einmal mit je einem Takt davor und danach. So lernt man ein
            Stück, und darauf verwendest du die meiste Zeit.
          </li>
          <li>
            <strong>Durchspielen.</strong> Spiele von Anfang bis Ende, ohne anzuhalten, was auch
            passiert, wie vor Publikum. So merkst du, was sicher sitzt, und lernst, weiterzuspielen.
          </li>
        </ul>
        <p>
          Die erste Art ist richtig, solange du ein Stück lernst. Die zweite kommt einmal gegen Ende
          einer Übungseinheit dran und öfter, wenn ein Auftritt näher rückt. Bei den Stücken ist der
          Modus „Warten“ zum Anhalten und Verbessern da: Er wartet auf die richtigen Töne. Der Modus
          „Rhythmus“ ist zum Durchspielen da: Die Noten laufen im Takt weiter, und bei jedem Ton
          wird gemessen, ob er rechtzeitig kommt.
        </p>
      </Section>

      <Section id="hard-first" title="Der schwierige Takt zuerst">
        <p>
          Wenn du immer am Anfang beginnst, spielst du die erste Seite hundertmal und die letzte
          fast nie. Fang mit der schwierigsten Stelle an, solange du noch frisch bist. Beginne an
          verschiedenen Punkten: in der Mitte, in der letzten Zeile, am Anfang jedes Abschnitts. Das
          Ende eines Stücks solltest du am besten können.
        </p>
      </Section>

      <Section id="daily" title="Kurz, verteilt und täglich">
        <p>
          Jeden Tag ein wenig bringt mehr als ab und zu viel. Hände und Gehirn lernen zwischen den
          Übungseinheiten weiter, vor allem im Schlaf. Zwanzig konzentrierte Minuten am Tag bringen
          deshalb mehr als zwei Stunden am Sonntag. Auf das Konzentrierte kommt es an: Zwanzig
          Minuten an einem schwierigen Takt bringen mehr als eine Stunde, in der du durchspielst,
          was du schon kannst.
        </p>
        <p>
          Plane die Übungseinheit, bevor du dich hinsetzt, mit dem Schwierigsten möglichst früh.
          Unterbrich eine lange Einheit durch kurze Pausen. Die Seite{' '}
          <Link href="/progress">Fortschritt</Link> zählt, wie viele Tage in Folge du übst und wie
          viele Minuten du von deinem Tagesziel geschafft hast.
        </p>
        <Plate caption="Eine Übungseinheit, in ihre Teile zerlegt. Wähle, wie viel Zeit du hast. Die schwierigen Stellen bekommen den größten Anteil.">
          <PracticePlan
            parts={PARTS}
            labels={{
              length: 'Deine Übungszeit',
              minutes: '{n} min',
              total: 'Eine Übungseinheit von {n} Minuten',
            }}
          />
        </Plate>
        <Aside title="Hör auf, solange es gut läuft">
          <p>
            Schließe mit etwas ab, das klappt. Dann setzt du dich am nächsten Tag lieber wieder ans
            Klavier, und im Gedächtnis bleibt, was du zuletzt gespielt hast.
          </p>
        </Aside>
      </Section>

      <Section id="by-heart" title="Auswendig lernen">
        <p>
          Die Finger lernen ein Stück von selbst, wenn du es oft genug spielst. Aber gerade das
          Gedächtnis der Finger versagt als Erstes, wenn du nervös bist, und dann hast du nichts,
          was dich auffängt. Sicher auswendig kannst du ein Stück, wenn du es auf mehrere Arten
          zugleich kennst:
        </p>
        <ul>
          <li>
            <strong>Nach Gehör</strong>: Du kannst die Melodie singen und hörst innerlich, was als
            Nächstes kommt.
          </li>
          <li>
            <strong>Nach Harmonie und Form</strong>: Du kennst den Akkord in jedem Takt und weißt,
            welche Phrasen wiederkehren.
          </li>
          <li>
            <strong>Nach dem Griffbild</strong>: wohin die Hände auf der Klaviatur gehen und welche
            Muster unter den Fingern liegen.
          </li>
          <li>
            <strong>Mit jeder Hand allein</strong>: Du kannst jede Hand ohne die andere spielen.
          </li>
        </ul>
        <p>Ein Plan, um ein Stück auswendig zu lernen, ein paar Takte am Tag:</p>
        <ol>
          <li>Hör es dir an und sing die Melodie.</li>
          <li>
            Benenne die Akkorde und markiere die Abschnitte: wo jede Phrase beginnt und was sich
            wiederholt.
          </li>
          <li>Lerne eine Phrase mit Noten, erst die Hände einzeln, dann zusammen.</li>
          <li>
            Spiele sie, ohne in die Noten zu sehen, erst jede Hand allein, dann beide zusammen. Sieh
            nur nach, wenn du nicht weiterkommst.
          </li>
          <li>
            Wähle <strong>Orientierungspunkte</strong>: den Anfang jeder Phrase und jedes
            Abschnitts. Übe, von jedem aus einzusteigen, in beliebiger Reihenfolge.
          </li>
          <li>Spiele es ohne Klavier im Kopf durch und sieh dabei die Hände vor dir.</li>
          <li>Spiele es am nächsten Tag auswendig, bevor du wieder in die Noten schaust.</li>
        </ol>
      </Section>

      <Section id="performing" title="Anderen vorspielen">
        <p>
          Beim Vorspielen sind alle nervös, Herzklopfen und kalte Hände sind normal. Mit der Übung
          wird es leichter, also übe auch das.
        </p>
        <ul>
          <li>
            <strong>Spiele jemandem vor</strong>: Freunden, der Familie, jemandem am Telefon. Sag,
            dass du das Vorspielen übst, und spiele das Stück durch.
          </li>
          <li>
            <strong>Nimm dich auf</strong>, mit dem Handy, und hör es dir später an. Du hörst dann
            Dinge, die dir beim Spielen entgehen: einen gehetzten Takt, eine Melodie, die unter den
            Akkorden verschwindet.
          </li>
          <li>
            <strong>Leg dir ein Ritual zurecht</strong>, bevor du beginnst: Stell die Bank ein, leg
            die Hände auf die Knie, atme langsam aus, hör den ersten Takt innerlich in seinem Tempo,
            dann fang an.
          </li>
          <li>
            <strong>Spiele nach einem Patzer weiter.</strong> Eine falsche Note fällt beim Zuhören
            selten auf, ein Abbruch immer. Steig beim nächsten Schlag wieder ein oder beim nächsten
            Orientierungspunkt.
          </li>
        </ul>
      </Section>

      <Section id="healthy" title="Ohne Verspannung spielen">
        <Picture
          src="learn/posture-from-the-side-ink.webp"
          alt="Eine Person von der Seite auf einer Klavierbank, die Unterarme auf Höhe der Tasten, der Rücken aufrecht, die Füße flach auf dem Boden."
          caption="Sitz wie in der Lektion über die Haltung: Unterarme auf Höhe der Tasten, Rücken aufrecht, Füße flach auf dem Boden."
        />
        <p>
          Klavierspielen sollte nie wehtun. Halte die Schultern tief und locker und das Handgelenk
          frei, und lass das Gewicht des Arms die Tasten spielen, statt sie zu drücken. Sobald ein
          Ton klingt, hör auf zu drücken: Die Taste muss nur gehalten werden.
        </p>
        <ul>
          <li>
            Mach alle zwanzig oder dreißig Minuten eine kurze Pause: Steh auf, schüttle die Hände
            aus.
          </li>
          <li>
            Schmerz heißt aufhören, nicht durchhalten. Ruh dich aus und spiele sanfter. Kommt er
            wieder, frag eine Lehrkraft oder hol dir ärztlichen Rat.
          </li>
          <li>
            Hände sind verschieden groß. Erzwinge nie eine Spannweite: Brich einen Akkord, der zu
            weit ist, lass einen Ton weg, der weder zur Melodie noch zum Bass gehört, oder überlass
            ihn der anderen Hand.
          </li>
        </ul>
      </Section>

      <Section id="teacher" title="Was eine App nicht hören kann">
        <p>
          dacapo hört, welche Tasten du spielst, wann und mit einem MIDI-Keyboard auch, wie kräftig.
          Das ist viel, aber nicht alles. Es hört nicht deinen Klang, nicht, wie es im Raum klingt,
          und nicht, ob eine Phrase singt. Es sieht weder deinen Arm noch dein Handgelenk noch deine
          Schultern, und eine verspannte Haltung lässt sich leichter vermeiden als wieder ablegen.
        </p>
        <p>
          Eine Lehrkraft hört und sieht das alles. Schon ein paar Stunden ab und zu lohnen sich, um
          zu prüfen, wie du sitzt, wie du dich bewegst und wie du klingst. Für das Üben dazwischen
          ist die App da.
        </p>
      </Section>

      <Section id="try-it" title="Probier es aus">
        <p>Ein paar Fragen zu den Gedanken dieser Lektion.</p>
        <Plate>
          <ChoiceQuiz prompt="Gut üben." questions={QUESTIONS} onComplete={complete} />
        </Plate>
        <p>
          Nimm dir dann ein Stück vor, such seine schwierigsten Takte und spiele sie langsam in der
          Schleife, auf der Leiter immer nur eine Sprosse weiter.
        </p>
      </Section>
    </>
  );
}
