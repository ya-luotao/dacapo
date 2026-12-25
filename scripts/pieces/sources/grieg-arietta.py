"""Arietta, Op. 12 No. 1 (from Lyric Pieces, Book I), complete: all 23 bars.

Transcribed from the public-domain Edition Peters print (No. 1269, plate 8460, p. 3, ed. Adolf
Ruthardt, 1849-1934; scan of the Sibley Music Library, https://hdl.handle.net/1802/22702), read
from the scan and proofread blind by a second reader against the same scan.

Markings (tempo word, dynamics, hairpins, slurs, staccatos, sustain pedal Ped. and * signs,
ritard., and closing fermatas) and fingering as printed in Edition Peters No. 1269. In bars 12
and 22, the edition's two 16th-note after-grace notes (Eb4-G4) leading into bars 13 and 23 are
written as plain 16th-note grace notes before the following downbeat's G5. Where Ruthardt prints
stacked alternate fingerings (bars 6, 7, 9, 17, 19), the primary fingering is encoded.
"""

# 23 bars of 2/4 (8 sixteenths per bar).
# Right hand: (voice 1, voice 2 or None) per bar.
RH = [
    # Bars 1-4
    ('g5/2!f5 g5/2 @<^ g5/2 g5/2 @!^', 's/2 g4/1 bf4/1 s/2 g4/1 bf4/1'),
    ('@>^ g5/2 e5/2!f4 @!^ f5/4', 's/2 af4/1 cf5/1 s/2 af4/1 cf5/1'),
    ('f5/2 f5/2 @<^ f5/2 f5/2 @!^', 's/2 af4/1 cf5/1 s/2 af4/1 cf5/1'),
    ('@>^ f5/2 d5/2!f4 @!^ ef5/4', 's/2 g4/1 bf4/1 s/2 g4/1 bf4/1'),
    # Bars 5-8
    ('ef5/2!st ef5/2!f5( d5/2!f5) d5/2(', 's/2 ef4/1 g4/1 s/2 ef4/1 g4/1'),
    ('c5/2!f4) c5/2 bf4/4!f3', 's/2 ef4/1 g4/1 s/2 ef4/1 g4/1'),
    ('ef5/2!st ef5/2( d5/2) bf4/1!f3 d5/1!f5(', 's/2 ef4/1 g4/1 s/2 ef4/1 g4/1'),
    ('c5/2) c5/2!f5 bf4/4', 's/2 ef4/1 g4/1 s/2 ef4/1 g4/1'),
    # Bars 9-12
    ('a4/2!f3( bf4/1!f4 c5/1 @<^ d5/1!f3 f5/2 @!^ @>^ d5/1) @!^', 's/2 ef4/1 g4/1 r/4'),
    ('[c4,fs4]/4!f24( [bf3,g4]/4)', None),
    ('f4/2!c!f3( g4/1 af4/1!c @<^ b4/1!f3 d5/2 @!^ @>^ b4/1) @!^', 's/2 c4/1 ef4/1 r/4'),
    ('d4/8!f2', 'a3/6!f1( bf3/2!f1)'),
    # Bars 13-16
    ('a:ef4/1( a:g4/1 g5/2!st) g5/2 @<^ g5/2 g5/2 @!^', 's/2 g4/1 bf4/1 s/2 g4/1 bf4/1'),
    ('@>^ g5/2 e5/2!f4 @!^ f5/4', 's/2 af4/1 cf5/1 s/2 af4/1 cf5/1'),
    ('f5/2 f5/2 @<^ f5/2 f5/2 @!^', 's/2 af4/1 cf5/1 s/2 af4/1 cf5/1'),
    ('@>^ f5/2 d5/2!f4 @!^ ef5/4', 's/2 g4/1 bf4/1 s/2 g4/1 bf4/1'),
    # Bars 17-23
    ('bf4/2!f4 bf4/2!f5( a4/2!st!f5) f4/1!f3 a4/1!f5(', 's/2 bf3/1 ef4/1 s/2 a3/1 ef4/1'),
    ('af4/2!c!st) af4/2!f5 g4/4', 's/2 af3/1!c ef4/1 s/2 bf3/1 ef4/1'),
    ('f4/2!f3( g4/1!f4 af4/1 @<^ a4/1!f3 c5/2 @!^ @>^ a4/1) @!^', 's/2 c4/1 ef4/1 r/4'),
    ('[af3,d4]/4!f24( [g3,ef4]/4)', None),
    ('f4/2!f3( g4/1 af4/1 @<^ b4/1!f3 d5/2 @!^ @>^ b4/1) @!^', 's/2 c4/1 ef4/1 r/4'),
    ('d4/8!f2', 'a3/6!f1( bf3/2!f1)'),
    ('@w:ritard.^ a:ef4/1( a:g4/1 g5/2!st) g5/2 g5/2 g5/2!fe',
     '@pp @> s/2 g4/1 bf4/1 @! s/2 g4/1!fe bf4/1!fe'),
]

# Left hand: (voice 5 or None, voice 6 or None) per bar.
# Bars 13 and 23 use voice 6 alone so the tie from bar 12/22's Bb2 (voice 6) closes cleanly.
LH = [
    # Bars 1-4
    ('@p^ bf3/1!f2( ef4/1) s/2 bf3/1( ef4/1) s/2', '@Ped ef3/8~'),
    ('cf4/1!f2( d4/1) s/2 cf4/1( d4/1) s/2', 'ef3/8'),
    ('cf4/1( d4/1) s/2 cf4/1( d4/1) s/2', 'ef3/8~'),
    ('bf3/1( ef4/1) s/2 bf3/1( ef4/1) s/2', 'ef3/8'),
    # Bars 5-8
    ('g3/1!f2( a3/1) s/2 g3/1!f2( bf3/1) s/2', 'c3/4 bf2/4'),
    ('g3/1!f2( c4/1!f1) s/2 g3/1!f2( bf3/1) s/2', 'a2/4 d3/4!f4'),
    ('g3/1( a3/1) s/2 g3/1( bf3/1) s/2', 'c3/4 bf2/4'),
    ('g3/1( c4/1) s/2 g3/1( bf3/1) s/2', 'a2/4 d3/4'),
    # Bars 9-12
    ('g3/1( a3/1) s/2 s/4', '@Ped c3/4 @Ped* r/4'),
    ('a3/4!f1( g3/4)', 'd3/8!f4'),
    ('ef3/1!f2( f3/1) s/2 s/4', '@Ped af2/4!c @Ped* r/4'),
    ('fs3/6!f2( g3/2)', 'bf2/8!f5-3~'),
    # Bars 13-16
    (None, '@Ped [ef2,bf2]/1( ef4/1) s/2 bf3/1!f3( ef4/1) s/2'),
    ('cf4/1( d4/1) s/2 cf4/1( d4/1) s/2', None),
    ('cf4/1( d4/1) s/2 cf4/1( d4/1) s/2', 'ef3/8~'),
    ('bf3/1( ef4/1) s/2 bf3/1( ef4/1) s/2', 'ef3/8'),
    # Bars 17-23
    ('df3/1( ef3/1) s/2 c3/1( ef3/1) s/2', 'df3/4!f2 c3/4!f2'),
    ('f2/1( ef3/1) s/2 g2/1( ef3/1) s/2', 'f2/4!f5 g2/4!f4'),
    ('af2/1( ef3/1) s/2 s/4', 'af2/4!f3 r/4'),
    ('[b2,f3]/4!f41( [c3,ef3]/4)', None),
    ('ef3/1( f3/1) s/2 s/4', 'af2/4 r/4'),
    ('fs3/6!f2( g3/2)', 'bf2/8!f5-3~'),
    (None, '@Ped [ef2,bf2]/1( ef4/1) s/2 bf3/1!fe( ef4/1!fe) s/2 @Ped*'),
]

measures = []
for (r1, r2), (l5, l6) in zip(RH, LH):
    voices = [(1, 1, r1)] + ([(1, 2, r2)] if r2 else [])
    if l5:
        voices.append((2, 5, l5))
    if l6:
        voices.append((2, 6, l6))
    measures.append({'voices': voices})
measures[-1]['right'] = ['<barline location="right"><bar-style>light-heavy</bar-style></barline>']

PIECE = {
    'title': 'Arietta, Op. 12 No. 1',
    'work_number': 'Op. 12, No. 1',
    'composer': 'Edvard Grieg',
    'fifths': -3, 'mode': 'major', 'beats': 2, 'beat_type': 4, 'beam_group': 4, 'bpm': 56,
    'tempo_text': 'Poco Andante e sostenuto.', 'measures': measures,
    'source': 'Lyrische Stückchen, Op. 12 (Edition Peters No. 1269, plate 8460, p. 3, ed. Adolf '
              'Ruthardt; public domain), Sibley Music Library scan: '
              'https://hdl.handle.net/1802/22702',
    'encoder': 'dacapo project',
    'encoding_date': '2026-12-26',
    'rights': 'Music: public domain. This encoding: dacapo project, released under the MIT licence.',
    'comments': [
        'Transcribed from the public-domain Edition Peters print (No. 1269, plate 8460, p. 3; ed. '
        'Adolf Ruthardt, 1849-1934) and proofread blind by a second reader against the same scan. '
        'Fingering as printed in Edition Peters No. 1269 (taking the primary digit where Ruthardt '
        'prints stacked alternates). Markings (tempo, dynamics, hairpins, slurs, staccatos, '
        'sustain pedal signs, ritard., and fermatas) as printed; bars 12 and 22\'s 16th-note '
        'after-graces are written as plain 16th-note grace notes before the next downbeat.',
    ],
}
