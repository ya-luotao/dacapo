"""Für Elise, WoO 59: the A section, up to the F-major section, with both repeats.

Transcribed from the Mutopia Project's public-domain edition (piece 931, after Breitkopf &
Härtel 1888) and checked note for note against its MIDI file. The theme and the episode
with the return of the theme are each repeated, with first and second
endings as in the source. The source's second ending of the second repeat is the transition into the
F-major section (chords on C); since this piece stops before that section, its second ending is
the closing bar Beethoven writes when the theme returns for the last time (the last bar of the
piece: A4 over octave As), so the A section ends on its own cadence.

Markings (added in X0 from the Mutopia LilyPond file fur_Elise_WoO59.ly, piece 931), as the
edition prints them in these bars: pp in both staves at the start; the pedal (Ped. down on the
downbeat, up a thirty-second before the next bar, hence 8 divisions per quarter) in bars 2-4, 6, 7,
10, 11, 17-19 and 21, held from bar 12 to the end of bar 14, and none in the other bars (the
first endings, bar 22 and the closing bar included); the left hand's slur from E4 (bar 13) to E5
(bar 14). The later returns of the theme, which the edition slurs differently, are not in this
excerpt.

Fingering as printed in Thirty-Two Sonatinas and Rondos for the Piano, edited and fingered by
Richard Kleinmichel (1846-1901; Schirmer's Library of Musical Classics, Vol. 693; New York:
G. Schirmer, 1902, pp. 130 and 132; scan of the Sibley Music Library,
https://hdl.handle.net/1802/22615), read from the scan and proofread blind by a second reader
against the same scan. One spot settled at full zoom: bar 14 left hand's first E5 is printed 1
(crossing the middle staff line, matching Kleinmichel's 1 in bar 7 and bar 13). In the closing bar
(bar 24, taken from the piece's final bar), Kleinmichel prints a [c4,a4] dyad with 3/1; our
Breitkopf & Härtel encoding has the single A4, carrying its 3.
"""

from musicxml_gen import REPEAT_FWD, ending_discontinue, ending_start, ending_stop_repeat

# Pedal: down on the downbeat, up a thirty-second before the next bar ('@Ped @Ped*+5.5').
PED = '@Ped @Ped*+5.5 '
THEME = [
    ('@pp e5/1!f4 ds5/1', '@pp r/2'),
    ('e5/1 ds5/1 e5/1 b4/1 d5/1!f4 c5/1', 'r/6'),
    ('a4/2!f1 r/1 c4/1 e4/1 a4/1!f4', PED + 'a2/1 e3/1 a3/1 r/1 r/2'),
    ('b4/2 r/1 e4/1 gs4/1 b4/1!f3', PED + 'e2/1 e3/1!f1 gs3/1!f2 r/1 r/2'),
    ('c5/2 r/1 e4/1 e5/1!f5 ds5/1!f3', PED + 'a2/1 e3/1 a3/1 r/1 r/2'),
    ('e5/1!f4 ds5/1 e5/1 b4/1 d5/1!f4 c5/1', 'r/6'),
    ('a4/2 r/1 c4/1 e4/1 a4/1!f4', PED + 'a2/1 e3/1 a3/1 r/1 r/2'),
    ('b4/2 r/1 e4/1 c5/1!f4 b4/1', PED + 'e2/1 e3/1!f1 gs3/1!f2 r/1 r/2'),
]
THEME_FIRST = ('a4/4', 'a2/1 e3/1 a3/1 r/1')
THEME_SECOND = ('a4/2 r/1 b4/1!f1 c5/1 d5/1', 'a2/1 e3/1 a3/1 r/1 r/2')
EPISODE_AND_RETURN = [
    ('e5/3 g4/1 f5/1 e5/1', PED + 'c3/1 g3/1 c4/1 r/1 r/2'),
    ('d5/3!f3 f4/1 e5/1!f5 d5/1', PED + 'g2/1 g3/1!f1 b3/1!f2 r/1 r/2'),
    ('c5/3!f3 e4/1 d5/1!f5 c5/1', '@Ped a2/1 e3/1 a3/1 r/1 r/2'),
    ('b4/2 r/1 e4/1!f1 e5/1 r/1', 'e2/1!f5 e3/1!f1 e4/1!f2 r/1 r/1 clef:G e4/1(!f5'),
    ('r/1 e5/1 e6/1 r/1 r/1 ds5/1!f2', '@Ped*+5.5 e5/1)!f1 r/1 r/1 ds5/1!f3 e5/1!f2 r/1'),
    ('e5/2 r/1 ds5/1!f3 e5/1 ds5/1', 'r/1 ds5/1!f3 e5/1 r/1 r/2'),
    ('e5/1 ds5/1 e5/1 b4/1 d5/1!f4 c5/1', 'r/6'),
    ('a4/2 r/1 c4/1 e4/1 a4/1!f4', 'clef:F ' + PED + 'a2/1 e3/1 a3/1 r/1 r/2'),
    ('b4/2 r/1 e4/1 gs4/1 b4/1!f3', PED + 'e2/1 e3/1!f1 gs3/1!f2 r/1 r/2'),
    ('c5/2 r/1 e4/1 e5/1!f5 ds5/1!f3', PED + 'a2/1 e3/1 a3/1 r/1 r/2'),
    ('e5/1!f4 ds5/1 e5/1 b4/1 d5/1!f4 c5/1', 'r/6'),
    ('a4/2 r/1 c4/1 e4/1 a4/1!f4', PED + 'a2/1 e3/1 a3/1 r/1 r/2'),
    ('b4/2 r/1 e4/1 c5/1!f4 b4/1', 'e2/1 e3/1!f1 gs3/1!f2 r/1 r/2'),
]
RETURN_FIRST = ('a4/2 r/1 b4/1!f1 c5/1 d5/1', 'a2/1 e3/1 a3/1 r/1 r/2')
# The last bar of the piece (see the module docstring).
CLOSING = ('a4/2!f3 r/2', '[a1,a2]/2 r/2')

rows = THEME + [THEME_FIRST, THEME_SECOND] + EPISODE_AND_RETURN + [RETURN_FIRST, CLOSING]
measures = [{'voices': [(1, 1, rh), (2, 5, lh)], 'number': i} for i, (rh, lh) in enumerate(rows)]
measures[0]['implicit'] = True
measures[8].update({'left': [ending_start(1)], 'right': [ending_stop_repeat(1)], 'implicit': True})
measures[9].update({'left': [ending_start(2)], 'right': [ending_discontinue(2)]})
measures[10]['left'] = [REPEAT_FWD]
measures[23].update({'left': [ending_start(1)], 'right': [ending_stop_repeat(1)]})
measures[24].update({
    'left': [ending_start(2)], 'right': [ending_discontinue(2, final=True)], 'implicit': True,
})

PIECE = {
    'title': 'Für Elise',
    'work_number': 'WoO 59',
    'composer': 'Ludwig van Beethoven',
    'fifths': 0, 'beats': 3, 'beat_type': 8, 'beam_group': 6, 'bpm': 72,
    'tempo_text': 'Poco moto', 'measures': measures, 'pickup': True, 'divisions': 8,
    'source': 'Breitkopf & Härtel, 1888, as typeset by Stelios Samelis for the Mutopia Project '
              '(piece 931, public domain): '
              'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=931; '
              'fingering from Thirty-Two Sonatinas and Rondos, edited and fingered by Richard '
              'Kleinmichel (G. Schirmer, 1902, pp. 130, 132; Sibley Music Library scan): '
              'https://hdl.handle.net/1802/22615',
    'encoder': 'dacapo project',
    'encoding_date': '2026-09-25',
    'rights': 'Music: public domain. This encoding: dacapo project, released under the MIT licence.',
    'comments': [
        'The A section with both repeats, transcribed from the public-domain Mutopia '
        'edition and checked note for note against its MIDI file. Fingering as printed in '
        'Thirty-Two Sonatinas and Rondos (G. Schirmer, 1902; fingered by Richard Kleinmichel, '
        '1846-1901), proofread blind by a second reader against the same scan. The second ending '
        'of the second repeat is the closing bar of the piece instead of the transition into the '
        'F-major section, so the excerpt ends on its cadence. Markings from the Mutopia LilyPond '
        'file (fur_Elise_WoO59.ly, piece 931): pp in both staves, the pedal marks of these bars '
        'and the left hand slur in bars 13-14.',
    ],
}
