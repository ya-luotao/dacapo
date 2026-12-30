import { Plate } from '../kit.tsx';
import { ROADMAPS } from '../roadmapExamples.ts';
import { Barlines, Ottava, RoadMap } from '../roadmapFigures.tsx';
import type { TermTexts } from './index.ts';

const PLAYED = 'Gespielt:';
const LISTEN =
  'Beim Abspielen klingt für jeden Takt ein Ton. Springt die Musik zurück, hörst du also dieselben Töne noch einmal.';

const TEXTS: TermTexts = {
  barline: () => (
    <>
      <p>
        Taktstriche fassen die Schläge zusammen: Im 4/4-Takt sind es vier pro Takt, und der erste
        Schlag nach dem Taktstrich ist der stärkste. Ein Kreuz oder Be, das in einem Takt steht,
        gilt bis zum nächsten Taktstrich.
      </p>
      <p>
        Ein Doppelstrich beendet einen Abschnitt, oft dort, wo Tonart oder Taktart wechseln. Ein
        dünner und ein dicker Strich beenden das Stück. Stehen zwei Punkte davor, geht es zurück:
        Dann ist es ein Wiederholungszeichen.
      </p>
      <Plate caption="Die vier Arten von Taktstrichen, von links nach rechts.">
        <Barlines
          label="Vier Takte, die mit einem Taktstrich, einem Doppelstrich, einem Wiederholungszeichen und einem Schlussstrich enden"
          names={['Taktstrich', 'Doppelstrich', 'Wiederholung', 'Schluss']}
        />
      </Plate>
    </>
  ),

  'repeat-sign': () => (
    <>
      <p>
        Das Zeichen mit den Punkten hinter den Strichen öffnet die Stelle, das mit den Punkten vor
        den Strichen schließt sie. Spiele bis zum schließenden Zeichen, geh zurück zum öffnenden und
        spiele beim zweiten Mal darüber hinaus weiter.
      </p>
      <p>
        Fehlt das öffnende Zeichen, geht es zurück an den Anfang. Steht nichts anderes in den Noten,
        wird die Stelle insgesamt zweimal gespielt.
      </p>
      <Plate caption={LISTEN}>
        <RoadMap
          bars={ROADMAPS.repeat}
          label="Fünf Takte, die Takte 2 bis 4 zwischen Wiederholungszeichen"
          orderLabel={PLAYED}
        />
      </Plate>
    </>
  ),

  'first-and-second-endings': () => (
    <>
      <p>
        Die Takte vor den Klammern sind beide Male gleich, nur der Schluss ist anders. Klammer 1
        führt meist zurück zum Anfang der Wiederholung, Klammer 2 führt weiter oder beendet das
        Stück.
      </p>
      <p>
        Eine Klammer mit der Angabe 1. 2. wird beide Male gespielt. Eine dritte Klammer, 3., gehört
        zu einer Stelle, die dreimal gespielt wird.
      </p>
      <Plate caption={LISTEN}>
        <RoadMap
          bars={ROADMAPS.endings}
          label="Die Takte 1 bis 3 werden wiederholt, Takt 3 ist Klammer 1 und Takt 4 Klammer 2"
          orderLabel={PLAYED}
        />
      </Plate>
    </>
  ),

  'da-capo': () => (
    <>
      <p>
        Capo heißt Kopf: D.C. schickt dich zurück zum ersten Takt. Steht es allein, spielst du das
        Stück noch einmal bis zum Ende. Auch dacapo hat seinen Namen daher.
      </p>
      <p>
        Nach dem Sprung lässt man die Wiederholungen in der Regel weg, und von den Klammern gilt nur
        die letzte. So spielt man auch ein Menuett mit Trio: Am Ende des Trios steht „Menuett D.C.“,
        und das Menuett kommt ohne seine Wiederholungen noch einmal.
      </p>
      <Plate caption={LISTEN}>
        <RoadMap
          bars={ROADMAPS.daCapo}
          label="Vier Takte, Fine am Ende von Takt 2 und D.C. al Fine am Ende von Takt 4"
          orderLabel={PLAYED}
        />
      </Plate>
    </>
  ),

  'dal-segno': () => (
    <>
      <p>
        Das Segno steht über dem Takt, zu dem du zurückspringst, oft nach einer Einleitung, die
        nicht noch einmal gespielt wird. Bei D.S. al Fine spielst du dann bis zum Wort Fine, bei
        D.S. al Coda bis „To Coda“ und von dort in die Coda.
      </p>
      <Plate caption={LISTEN}>
        <RoadMap
          bars={ROADMAPS.dalSegno}
          label="Vier Takte, das Segno über Takt 2, Fine am Ende von Takt 3 und D.S. al Fine am Ende von Takt 4"
          orderLabel={PLAYED}
        />
      </Plate>
    </>
  ),

  fine: () => (
    <>
      <p>
        Beim ersten Durchgang spielst du über das Fine hinweg. Es gilt erst nach dem D.C. oder D.S.,
        das dich zurückschickt. Oft steht es am Ende eines wiederholten Teils, den du nach dem
        Sprung nur einmal spielst.
      </p>
      <Plate caption={LISTEN}>
        <RoadMap
          bars={ROADMAPS.fine}
          label="Die Takte 1 und 2 werden wiederholt, mit Fine am Ende von Takt 2, dann folgen die Takte 3 und 4 und D.C. al Fine"
          orderLabel={PLAYED}
        />
      </Plate>
    </>
  ),

  coda: () => (
    <>
      <p>
        Coda ist italienisch und heißt Schwanz. Das Zeichen kommt immer zweimal vor: Das eine, mit
        den Worten To Coda, zeigt, wo du nach dem Rücksprung aussteigst; das andere, über dem
        Schlussteil, zeigt, wo du wieder einsteigst. Die Takte dazwischen fallen weg, egal wie viele
        es sind.
      </p>
      <Plate caption={LISTEN}>
        <RoadMap
          bars={ROADMAPS.coda}
          label="Sechs Takte: das Segno über Takt 2, To Coda am Ende von Takt 3, D.S. al Coda am Ende von Takt 4 und die Coda ab Takt 5"
          orderLabel={PLAYED}
        />
      </Plate>
    </>
  ),

  ottava: () => (
    <>
      <p>
        Noten weit über dem System brauchen viele Hilfslinien und lassen sich nur langsam lesen.
        Unter einer 8va-Linie sind sie eine Oktave tiefer notiert, wo sie leichter zu lesen sind; wo
        die Linie endet oder das Wort loco steht, spielst du wieder wie notiert.
      </p>
      <p>
        8vb, oder 8va unter den Noten, bedeutet eine Oktave tiefer. Col 8va verlangt Oktaven: Du
        spielst zu jeder Note auch die Oktave darüber.
      </p>
      <Plate caption="Dieselben drei Töne, unter einer 8va-Linie notiert und so notiert, wie sie klingen.">
        <Ottava
          label="C5, D5 und E5 unter einer 8va-Linie, dann C6, D6 und E6, wie sie klingen"
          written="notiert"
          played="gespielt"
        />
      </Plate>
    </>
  ),
};

export default TEXTS;
