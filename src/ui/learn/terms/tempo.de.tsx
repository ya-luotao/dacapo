import type { TempoName } from '../../../core/tempoNames.ts';
import { Articulation, DynamicLevels, Hairpins } from '../expressionFigures.tsx';
import { Plate } from '../kit.tsx';
import { FermataPhrase, TempoChange, TempoScale, type TempoChangeKind } from '../tempoFigures.tsx';
import type { TermTexts } from './index.ts';

const TOUCHES = {
  legato: {
    name: 'Legato',
    text: 'Jede Taste geht hoch, wenn die nächste hinuntergeht. Am Ende des ersten Bogens wird geatmet.',
  },
  nonLegato: {
    name: 'Non legato',
    text: 'Jeder Ton fast so lang wie notiert, mit etwas Abstand zum nächsten.',
  },
  staccato: {
    name: 'Staccato',
    text: 'Kurz: etwa die halbe Länge oder weniger, dann Stille.',
  },
  tenuto: { name: 'Tenuto', text: 'Über die volle Länge gehalten, mit ein wenig Gewicht.' },
};

/** The tempo marks on the metronome's scale, one picked out. */
function Scale({ mark, caption }: { mark: TempoName; caption: string }) {
  return (
    <Plate caption={caption}>
      <TempoScale
        mark={mark}
        label="Die Tempobezeichnungen und ihre Schläge pro Minute auf dem Metronom"
      />
    </Plate>
  );
}

function Change({ kind, caption }: { kind: TempoChangeKind; caption: string }) {
  return (
    <Plate caption={caption}>
      <TempoChange
        kind={kind}
        label="Schläge auf einer Linie, so weit auseinander, wie sie zeitlich liegen"
      />
    </Plate>
  );
}

const MARK_CAPTION =
  'Der Platz unter den Tempobezeichnungen. Wähle eine Bezeichnung, um acht Schläge in ihrem Tempo zu hören.';

const TEXTS: TermTexts = {
  tempo: () => (
    <>
      <p>
        Das italienische Wort sagt nicht nur, wie schnell die Musik ist, sondern auch, wie sie
        wirken soll: Allegro heißt zuerst heiter und dann erst schnell. Eine Metronomangabe legt die
        Geschwindigkeit fest, das Wort den Charakter.
      </p>
      <p>
        Bei vielen Stücken steht nur das Wort. Dann entscheidest du selbst, wie schnell du spielst,
        und die Grenze setzen die schnellsten Noten, die noch sauber gelingen müssen.
      </p>
      <Scale mark="andante" caption={MARK_CAPTION} />
    </>
  ),

  'metronome-mark': () => (
    <>
      <p>
        Die Note in der Angabe ist der Schlag, der gezählt wird. Im 6/8-Takt zählt ♩. = 60
        punktierte Viertel; in einem langsamen 2/2-Takt zählt Halbe = 60 die Halben.
      </p>
      <p>
        M.M. steht für Mälzels Metronom, nach dem Hersteller, der es 1815 patentieren ließ.
        Beethoven gehörte zu den Ersten, die Metronomangaben in ihre Noten schrieben.
      </p>
      <Scale
        mark="allegro"
        caption="Bei ♩ = 120 beginnt Allegro. Wähle eine Bezeichnung, um ihr Tempo zu hören."
      />
    </>
  ),

  grave: () => (
    <>
      <p>
        Italienisch für schwer, ernst. Es ist die langsamste der Bezeichnungen und steht oft über
        einer langsamen, gewichtigen Einleitung vor einem schnellen Satz, wie am Anfang von
        Beethovens „Pathétique“.
      </p>
      <Scale mark="grave" caption={MARK_CAPTION} />
    </>
  ),

  largo: () => (
    <>
      <p>
        Italienisch für breit. Verlangt sind ein langsames Tempo und ein voller, weiter Klang, der
        nie schleppt. Der langsame Satz aus Dvořáks Sinfonie „Aus der Neuen Welt“ ist ein Largo.
      </p>
      <Scale mark="largo" caption={MARK_CAPTION} />
    </>
  ),

  larghetto: () => (
    <>
      <p>
        „Ein wenig breit“: die Verkleinerungsform von Largo. Immer noch langsam, aber leichter und
        etwas fließender. Der langsame Satz aus Mozarts Klarinettenquintett ist ein Larghetto.
      </p>
      <Scale mark="larghetto" caption={MARK_CAPTION} />
    </>
  ),

  adagio: () => (
    <>
      <p>
        Von ad agio, „mit Ruhe“. So viele langsame Sätze sind mit Adagio überschrieben, dass das
        Wort auch den Satz selbst bezeichnet: „das Adagio“ einer Sonate. Der erste Satz von
        Beethovens „Mondscheinsonate“ ist ein Adagio sostenuto.
      </p>
      <Scale mark="adagio" caption={MARK_CAPTION} />
    </>
  ),

  andante: () => (
    <>
      <p>
        Von andare, „gehen“: ein Gehtempo, ohne Eile, aber immer in Bewegung. Der zweite Satz aus
        Haydns Sinfonie „mit dem Paukenschlag“ ist ein Andante.
      </p>
      <p>
        Andantino nimmt man meist etwas schneller als Andante, auch wenn sich die Komponisten darin
        nicht immer einig waren.
      </p>
      <Scale mark="andante" caption={MARK_CAPTION} />
    </>
  ),

  moderato: () => (
    <>
      <p>
        Gemäßigt: weder langsam noch schnell. Oft steht es bei einem anderen Wort: Allegro moderato
        ist ein gemäßigtes Allegro, Andante moderato ein ruhig fließendes Andante.
      </p>
      <Scale mark="moderato" caption={MARK_CAPTION} />
    </>
  ),

  allegro: () => (
    <>
      <p>
        Italienisch für heiter, lebhaft; in der Musik wurde daraus schnell. Die meisten ersten und
        letzten Sätze von Sonaten sind mit Allegro überschrieben. Allegretto, „ein kleines Allegro“,
        ist leichter und nicht so schnell.
      </p>
      <Scale mark="allegro" caption={MARK_CAPTION} />
    </>
  ),

  presto: () => (
    <>
      <p>
        Italienisch für schnell, bereit. Es ist schneller als Allegro: Der letzte Satz von
        Beethovens „Mondscheinsonate“ ist ein Presto agitato.
      </p>
      <Scale mark="presto" caption={MARK_CAPTION} />
    </>
  ),

  prestissimo: () => (
    <>
      <p>
        Die Steigerung von Presto: so schnell, wie sich die Noten noch sauber spielen lassen. Es ist
        selten und bleibt meist einem kurzen Schlussteil vorbehalten.
      </p>
      <Scale mark="prestissimo" caption={MARK_CAPTION} />
    </>
  ),

  ritardando: () => (
    <>
      <p>
        Bei Ritardando und bei Rallentando wirst du nach und nach langsamer, und meist macht man
        beim Spielen keinen Unterschied. Ritenuto (riten.) ist etwas anderes: sofort zurückgehalten.
      </p>
      <Change
        kind="rit"
        caption="Vier gleichmäßige Schläge, dann ein rit.: Jeder Abstand ist etwas länger als der vorige."
      />
    </>
  ),

  accelerando: () => (
    <>
      <p>
        Werde gleichmäßig schneller, mit jedem Schlag ein wenig mehr. Auch bei Stringendo,
        „drängend“, wirst du schneller, meist wenn die Spannung steigt.
      </p>
      <Change
        kind="accel"
        caption="Vier gleichmäßige Schläge, dann ein accel.: Jeder Abstand ist etwas kürzer als der vorige."
      />
    </>
  ),

  'a-tempo': () => (
    <>
      <p>
        Es hebt ein rit., ein accel. oder ein Rubato auf: Der Schlag ist wieder so schnell wie
        zuvor. Tempo primo (Tempo I) führt nach einem Abschnitt in anderem Tempo zurück zum Tempo
        vom Anfang des Stücks.
      </p>
      <Change
        kind="atempo"
        caption="Gleichmäßig, ein rit., dann a tempo: sofort wieder das erste Tempo."
      />
    </>
  ),

  rubato: () => (
    <>
      <p>
        Italienisch für „geraubt“. Eine Note, die etwas länger gehalten wird, nimmt sich die Zeit
        von den Noten ringsum: Die Phrase dehnt sich und holt dann wieder auf. Die linke Hand bleibt
        dabei oft gleichmäßiger als die Melodie darüber.
      </p>
      <p>
        Es gehört vor allem zur Musik der Romantik, und am meisten zu Chopin. Zu viel davon, und der
        Puls geht verloren.
      </p>
    </>
  ),

  fermata: () => (
    <>
      <p>
        Wie lange du aushältst, entscheidest du selbst, oft etwa doppelt so lang wie notiert. Über
        einer Pause verlängert sie die Stille; auf dem letzten Akkord eines Stücks lässt sie den
        Klang ausschwingen.
      </p>
      <Plate caption="Eine Phrase, die auf G innehält, einmal mit Fermate und einmal ohne.">
        <FermataPhrase
          label="C, H, A, dann G unter einer Fermate und C"
          labels={{ held: 'Mit Fermate', plain: 'Ohne' }}
        />
      </Plate>
    </>
  ),

  'dynamic-marks': () => (
    <>
      <p>
        Die Buchstaben stehen für italienische Wörter: p für piano, leise; f für forte, laut; m für
        mezzo, halb. Von leise bis laut: pp, p, mp, mf, f, ff.
      </p>
      <p>
        Sie sind relativ. Ein Forte in einem Wiegenlied ist kein Forte in einem Marsch, und jedes
        Instrument und jeder Raum klingt anders.
      </p>
      <Plate caption="Wähle eine Lautstärke und hör dir dieselbe Phrase damit an.">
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
    </>
  ),

  crescendo: () => (
    <>
      <p>
        Italienisch für „wachsend“. Es beginnt bei der Lautstärke, die davor steht, und kommt bei
        der an, die danach steht; folgt keine, entscheidest du, wie weit es geht. Beginne so leise,
        dass du Platz nach oben hast.
      </p>
      <Plate caption="Dasselbe An- und Abschwellen, als Gabeln und als Wörter notiert.">
        <Hairpins
          staffLabel="Neun Noten hinauf zum G und zurück, darunter ein Crescendo und ein Diminuendo"
          labels={{ hairpins: 'Gabeln', words: 'Wörter' }}
        />
      </Plate>
    </>
  ),

  diminuendo: () => (
    <>
      <p>
        Italienisch für „abnehmend“; Decrescendo bedeutet dasselbe. Ein langes, über mehrere Takte
        verteiltes Diminuendo beschließt oft eine Phrase oder ein Stück.
      </p>
      <Plate caption="Dasselbe An- und Abschwellen, als Gabeln und als Wörter notiert.">
        <Hairpins
          staffLabel="Neun Noten hinauf zum G und zurück, darunter ein Crescendo und ein Diminuendo"
          labels={{ hairpins: 'Gabeln', words: 'Wörter' }}
        />
      </Plate>
    </>
  ),

  legato: () => (
    <>
      <p>
        Italienisch für „gebunden“. Jede Taste kommt genau dann hoch, wenn die nächste hinuntergeht,
        sodass der Klang zwischen den Tönen nie abreißt. Wo ein Bindebogen endet, atmet die Hand
        kurz.
      </p>
      <Plate caption="Dieselbe Linie legato und non legato. Spiele sie selbst, und die Zeitleiste zeigt, wie du die Töne verbunden hast.">
        <Articulation
          touches={['legato', 'nonLegato']}
          labels={TOUCHES}
          staffLabel="Neun Noten von C hinauf zum G und zurück, unter zwei Bindebögen oder ohne"
        />
      </Plate>
    </>
  ),

  staccato: () => (
    <>
      <p>
        Italienisch für „abgetrennt“. Der Punkt verkürzt den Ton, nicht den Schlag: Die nächste Note
        kommt nach einer kleinen Stille trotzdem pünktlich. Ein Keil, Staccatissimo, ist noch
        kürzer.
      </p>
      <Plate caption="Dieselbe Linie staccato und tenuto. Spiele sie selbst, und die Zeitleiste zeigt, wie lange du jeden Ton gehalten hast.">
        <Articulation
          touches={['staccato', 'tenuto']}
          labels={TOUCHES}
          staffLabel="Neun Noten von C hinauf zum G und zurück, mit Punkten oder Strichen darüber"
        />
      </Plate>
    </>
  ),

  dolce: () => (
    <p>
      Italienisch für „süß“. Es geht um die Klangfarbe ebenso wie um die Lautstärke: leise, mit
      weichem Anschlag und ohne harte Kanten. Oft steht es am Anfang einer Melodie, neben einem p.
    </p>
  ),

  cantabile: () => (
    <p>
      Italienisch für „sangbar“. Lass die Melodie über allem singen, was darunter liegt: Verbinde
      ihre Töne, gestalte sie so, wie man beim Singen atmet, und spiele die begleitende Hand
      leichter. Chopin riet allen, die er unterrichtete, dafür große Sängerinnen und Sänger zu
      hören.
    </p>
  ),

  espressivo: () => (
    <p>
      Es verlangt mehr von dem, was die Phrase schon hat: mehr Auf und Ab in der Lautstärke, etwas
      mehr Zeit für die Töne, auf die es ankommt. Oft steht es bei einer einzelnen Phrase, einer
      Solostimme oder einer Melodie, die wiederkehrt.
    </p>
  ),

  modifiers: () => (
    <>
      <p>
        Sie stehen vor oder nach dem Wort, das sie verändern, und lassen sich verbinden: poco più
        mosso, ein wenig schneller.
      </p>
      <Plate>
        <table className="term-table">
          <thead>
            <tr>
              <th scope="col">Wort</th>
              <th scope="col">Bedeutung</th>
              <th scope="col">Beispiel</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">molto</th>
              <td>sehr, viel</td>
              <td>molto rit.: viel langsamer werden</td>
            </tr>
            <tr>
              <th scope="row">poco</th>
              <td>ein wenig</td>
              <td>poco cresc.: ein wenig lauter werden</td>
            </tr>
            <tr>
              <th scope="row">poco a poco</th>
              <td>nach und nach</td>
              <td>poco a poco accel.: nach und nach schneller</td>
            </tr>
            <tr>
              <th scope="row">più</th>
              <td>mehr</td>
              <td>più mosso: bewegter, schneller</td>
            </tr>
            <tr>
              <th scope="row">meno</th>
              <td>weniger</td>
              <td>meno mosso: weniger bewegt, langsamer</td>
            </tr>
            <tr>
              <th scope="row">sempre</th>
              <td>immer, weiterhin</td>
              <td>sempre legato: durchgehend legato</td>
            </tr>
            <tr>
              <th scope="row">subito</th>
              <td>plötzlich</td>
              <td>subito p: sofort leise</td>
            </tr>
            <tr>
              <th scope="row">non troppo</th>
              <td>nicht zu sehr</td>
              <td>allegro ma non troppo: schnell, aber nicht zu schnell</td>
            </tr>
          </tbody>
        </table>
      </Plate>
    </>
  ),
};

export default TEXTS;
