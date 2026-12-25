"""Greensleeves: a lead sheet, the Old English air ("What Child Is This?") as Henry Ramsden
Bramley and John Stainer's Christmas Carols, New and Old, First Series (London: Novello, Ewer &
Co., 1884) prints it, No. 14, pages 32-33, in 6/8, transposed up a minor third from the print's
E minor to G minor so the whole melody lies from D4 to F5 (above the generated left hand across
all transpositions).

The melody is the edition's soprano line, note for note: an eighth-note pickup and sixteen bars
(the last a dotted quarter and a quarter, completing the pickup). Stainer's four-part harmony is
not taken. The chord symbols are ours (dacapo project, MIT): minor-key i, VII, VImaj7, V7, iv7,
III and IIImaj7 in G minor. The bass staff is left empty (rests) for a left hand made from the
symbols.
"""

MELODY = [
    # Verse: What Child is this, who, laid to rest, / On Mary's lap is sleeping?
    '@h:Gm bf4/4 c5/2 d5/3 ef5/1 d5/2',
    '@h:F c5/4 a4/2 f4/3 g4/1 a4/2',
    '@h:Ebmaj7 bf4/4 g4/2 g4/3 fs4/1 g4/2',
    '@h:D7 a4/6 d4/4 g4/2',
    # Whom angels greet with anthems sweet, / While shepherds watch are keeping?
    '@h:Gm bf4/4 c5/2 d5/3 ef5/1 d5/2',
    '@h:F c5/4 a4/2 f4/3 g4/1 a4/2',
    '@h:Cm7 bf4/3 a4/1 g4/2 @h:D7 fs4/3 e4/1 fs4/2',
    '@h:Gm g4/6 g4/6',
    # Chorus: This, this is Christ the King, / Whom shepherds guard and angels sing:
    '@h:Bb f5/6 f5/3 ef5/1 d5/2',
    '@h:F c5/4 a4/2 f4/3 g4/1 a4/2',
    '@h:Ebmaj7 bf4/4 g4/2 g4/3 fs4/1 g4/2',
    '@h:D7 a4/4 fs4/2 d4/6',
    # Haste, haste to bring Him laud, / The Babe, the Son of Mary!
    '@h:Bbmaj7 f5/6 f5/3 ef5/1 d5/2',
    '@h:F c5/4 a4/2 f4/3 g4/1 a4/2',
    '@h:Cm7 bf4/3 a4/1 g4/2 @h:D7 fs4/3 e4/1 fs4/2',
    '@h:Gm g4/6 g4/4',
]

measures = [{'voices': [(1, 1, 'g4/2'), (2, 5, 'r/2')], 'number': 0, 'implicit': True}]
measures += [{'voices': [(1, 1, rh), (2, 5, 'r/6 r/4' if i == len(MELODY) - 1 else 'r/12')],
              'number': i + 1} for i, rh in enumerate(MELODY)]
measures[-1]['right'] = ['<barline location="right"><bar-style>light-heavy</bar-style></barline>']

PIECE = {
    'title': 'Greensleeves',
    'composer': 'Traditional (English)',
    'fifths': -2, 'mode': 'minor', 'beats': 6, 'beat_type': 8, 'beam_group': 6, 'bpm': 108,
    'measures': measures, 'pickup': True,
    'source': 'Christmas Carols, New and Old, First Series, ed. H. R. Bramley and John Stainer '
              '(London: Novello, Ewer & Co., 1884), No. 14, "What Child is this?" (Old English air '
              '"Greensleeves"), pp. 32-33, soprano line transposed from E minor to G minor '
              '(public domain), Sibley Music Library scan: https://hdl.handle.net/1802/17609',
    'encoder': 'dacapo project',
    'encoding_date': '2026-12-26',
    'rights': 'Music: public domain. This encoding and the chord symbols: dacapo project, released '
              'under the MIT licence.',
    'comments': [
        'A lead sheet: the melody (the soprano line of the edition\'s four-part setting, note for '
        'note, transposed up a minor third from E minor to G minor so it stays in D4-F5, proofread '
        'blind by a second reader against the same scan) and chord symbols of our own (dacapo '
        'project, MIT). The last bar is five eighths, completing the pickup. The bass staff is '
        'empty, for a left hand made from the symbols. No fingering.',
    ],
}
