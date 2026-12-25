"""La Pastorale, Op. 100 No. 3, all 29 bars (bars 3-10 repeated).

Transcribed from the Mutopia Project's public-domain edition (piece 218, Collection Litolff,
19th century, typeset by Bas Wassink) and checked note for note against its MIDI file
(25EF-03.mid).

Markings (dynamics, hairpins, slurs, staccatos, grace notes and expression words) as printed in
the Mutopia LilyPond file (25EF-03.ly, piece 218). The two-note grace figures in bars 5 and 21
(16th-note A4-B4) are plain grace notes (a:), and the single grace notes in bars 3, 7, 19, 26 and
27 are slashed acciaccaturas (g:), as printed.

Fingering as printed in Twenty-Five Easy and Progressive Studies for the Piano, Op. 100, ed. and
fingered by Louis Oesterle (1854-1932; G. Schirmer's Library Vol. 500, New York, 1903, plate
14104, p. 4; scan of the Sibley Music Library, https://hdl.handle.net/1802/25365), read from the
scan and proofread blind by a second reader against the same scan. Fingers printed on grace notes
are left out (the parser attaches fingering to principal notes only).
"""

from musicxml_gen import REPEAT_BWD, REPEAT_FWD

# Right hand, 29 bars (6/8 = 12 sixteenths per bar).
RH = [
    '@p @w:dolce_cantabile g4/2!f1( b4/2!f2 c5/2!f3 d5/2!f4 b4/2!f1 e5/2!f3',
    'd5/2!f2 g5/2!f5 e5/2!f3 d5/2!f2 b4/2!f1 c5/2!f2)',
    # Bars 3-10 (repeated)
    '@p d5/6!f3( b4/2!f1 d5/2!f2 g:fs5/2 e5/2',
    'd5/6 g5/2) d5/2( b4/2!f1',
    'a4/6!f2 a:a4/1 a:b4/1 c5/2 a4/2 b4/2',
    'g4/6) g4/2!f1( b4/2!f2 c5/2!f3',
    'd5/6!f4 b4/2!f1 d5/2!f2 g:fs5/2 e5/2',
    'd5/6!f2 d5/2!f3) b4/2!f1( g5/2!f4',
    '@w:cresc. fs5/6!f3 e5/2!f2 fs5/2 e5/2',
    'd5/6!f1 d6/4) r/2',
    # Bars 11-18 (middle section)
    '@mf a5/6( c5/2!f1 e5/2!f4 d5/2',
    'b4/6!f1) d5/2!f3( cs5/2!f2 d5/2!f1',
    'a5/6!f5 c5/2!f1 e5/2!f4 d5/2',
    'b4/6!f1) d5/2!f3( e5/2 d5/2',
    'cs5/12!f2',
    'd5/2!f1) @> ef5/2!f2 ef5/2!f3 ef5/2!f4( d5/2!f3 c5/2!f2 @!',
    '@> b4/2!c!f1 c5/2 d5/2 @! @> fs5/2!f5 e5/2 c5/2!f1 @!',
    'b4/6!f2 a4/2!f1) d5/2!f4 d5/2!f3',
    # Bars 19-29 (recapitulation and coda)
    '@p d5/6!f2( b4/2!f1 d5/2!f2 g:fs5/2 e5/2',
    'd5/6 g5/2!f5) d5/2!f2( b4/2!f1',
    'a4/6!f2 a:a4/1 a:b4/1 c5/2 a4/2 b4/2',
    'g4/6) g4/2!f1( b4/2!f2 c5/2!f3',
    'd5/6!f4 b4/2!f1 d5/2!f2 e5/2',
    'd5/6!f2 c5/2!f1) @> e5/2( g5/2!st @!',
    '@> g5/2!f5 d5/2!f2 b4/2!f1) @! b4/4!f3( a4/2',
    '@p g4/6) g:b4/2 a4/2( e4/2!f1 fs4/2',
    'g4/6) g:b4/2 a4/2( e4/2!f1 fs4/2',
    'g4/2!st!f1) b4/2!st!f2 d5/2!st!f3 g5/2!st!f1 b5/2!st!f2 d6/2!st!f3',
    '@pp g6/4!f5 r/2 r/4 r/2',
]

# Left hand: (voice 5, voice 6 or None) per bar.
GBD = '[g3,b3,d4]/2 [g3,b3,d4]/2 [g3,b3,d4]/2 [g3,b3,d4]/6'
GCD = '[g3,c4,d4]/2 [g3,c4,d4]/2 [g3,c4,d4]/2 [g3,c4,d4]/6'

LH = [
    ('r/12', None),
    ('r/12', None),
    # Bars 3-10
    ('[g3,b3,d4]/2!f531 [g3,b3,d4]/2 [g3,b3,d4]/2 [g3,b3,d4]/6', None),
    (GBD, None),
    (GCD, None),
    (GBD, None),
    (GBD, None),
    (GBD, None),
    ('clef:G a3/2!f5( a4/2!f1) a4/2!f2 g4/2( a4/2!f1 g4/2)', None),
    ('fs4/2!f3( a4/2 fs4/2) d4/4 r/2', None),
    # Bars 11-18
    ('clef:F r/2 d4/2 d4/2 d4/6', '[fs3,c4]/12!f52'),
    ('r/2 d4/2 d4/2 d4/6', '[g3,b3]/12!f53'),
    ('r/2 d4/2 d4/2 d4/6', '[fs3,c4]/12!f52'),
    ('r/2 d4/2 d4/2 d4/6', '[g3,b3]/12!f53'),
    ('clef:G r/2 @> bf4/2!f4 bf4/2!f3 bf4/2!f2( a4/2!f1 g4/2!f2) @!', None),
    ('fs4/12!f3', None),
    ('g4/6!f2 [c4,e4]/6!f53', None),
    ('r/2 g4/2!f1 g4/2 fs4/4!f2 r/2', 'd4/6!f4~ d4/4 s/2'),
    # Bars 19-29
    ('clef:F @w:dolce^ ' + GBD, None),
    (GBD, None),
    (GCD, None),
    (GBD, None),
    ('@w:cresc.^ [f3,g3,b3,d4]/2 [f3,g3,b3,d4]/2 [f3,g3,b3,d4]/2 [f3,g3,b3,d4]/6', None),
    ('[e3,g3,c4]/2!f__1 [e3,g3,c4]/2 [e3,g3,c4]/2 [e3,g3,c4]/6', None),
    ('[d3,g3,b3]/6!f_21 d3/2!f5( d4/2!f1 c4/2!f2)', None),
    ('[g3,b3]/2 [g3,b3,d4]/2 [g3,b3,d4]/2 [g3,c4,d4]/6', None),
    ('[g3,b3,d4]/2 [g3,b3,d4]/2 [g3,b3,d4]/2 [g3,c4,d4]/6', None),
    ('@w:dim._e_poco_rall.^ [g3,b3,d4]/4 r/2 [g3,b3,d4]/4 r/2', None),
    ('g2/4 r/2 r/4 r/2', None),
]

measures = []
for rh, (lh1, lh2) in zip(RH, LH):
    voices = [(1, 1, rh), (2, 5, lh1)] + ([(2, 6, lh2)] if lh2 else [])
    measures.append({'voices': voices})
measures[2]['left'] = [REPEAT_FWD]
measures[9]['right'] = [REPEAT_BWD]
measures[-1]['right'] = ['<barline location="right"><bar-style>light-heavy</bar-style></barline>']

PIECE = {
    'title': 'La Pastorale',
    'work_number': 'Op. 100, No. 3',
    'composer': 'Friedrich Burgmüller',
    'fifths': 1, 'beats': 6, 'beat_type': 8, 'beam_group': 6, 'bpm': 100,
    'tempo_text': 'Andantino', 'measures': measures,
    'source': 'Collection Litolff (19th century), as typeset by Bas Wassink for the Mutopia '
              'Project (piece 218, public domain): '
              'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=218; '
              'fingering from Twenty-Five Easy and Progressive Studies for the Piano, Op. 100, '
              'ed. Louis Oesterle (G. Schirmer\'s Library Vol. 500, New York, 1903, plate 14104, '
              'p. 4; Sibley Music Library scan): https://hdl.handle.net/1802/25365',
    'encoder': 'dacapo project',
    'encoding_date': '2026-12-26',
    'rights': 'Music: public domain. This encoding: dacapo project, released under the MIT licence.',
    'comments': [
        'Transcribed from the public-domain Mutopia edition (Collection Litolff) and checked note '
        'for note against its MIDI file (25EF-03.mid). Fingering as printed in G. Schirmer\'s '
        'Library Vol. 500 (New York, 1903, plate 14104, p. 4; ed. Louis Oesterle, 1854-1932), '
        'proofread blind by a second reader against the same scan. Markings (dynamics, hairpins, '
        'slurs, staccatos, grace notes and words) as printed in 25EF-03.ly.',
    ],
}
