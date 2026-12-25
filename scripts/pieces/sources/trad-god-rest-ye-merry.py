"""God Rest You Merry, Gentlemen: a lead sheet, the traditional English carol as Henry Ramsden
Bramley and John Stainer's Christmas Carols, New and Old, First Series (London: Novello, Ewer &
Co., 1884) prints it, No. 1, page 2, in E minor.

The melody is the edition's soprano line, note for note: a quarter-note pickup and nineteen bars
(the last a dotted half note completing the pickup), written in 4/4 for the lead-sheet patterns
(the print uses cut time). Stainer's four-part harmony is not taken. The chord symbols are ours
(dacapo project, MIT): minor-key i, i7, iv, iv7, V7, VI, VII and III. The bass staff is left empty
(rests) for a left hand made from the symbols.
"""

MELODY = [
    # 1. God rest you merry, gentlemen, / Let nothing you dismay,
    '@h:Em e4/4 b4/4 b4/4 a4/4',
    '@h:Em7 g4/4 fs4/4 e4/4 d4/4',
    '@h:Am7 e4/4 fs4/4 g4/4 a4/4',
    '@h:B7 b4/12 e4/4',
    # Remember Christ our Saviour / Was born on Christmas Day,
    '@h:Em e4/4 b4/4 b4/4 a4/4',
    '@h:Em7 g4/4 fs4/4 e4/4 d4/4',
    '@h:Am7 e4/4 fs4/4 g4/4 a4/4',
    '@h:B7 b4/8 r/4 b4/4',
    # To save us all from Satan's pow'r / When we were gone astray;
    '@h:Am c5/4 a4/4 b4/4 c5/4',
    '@h:Em7 d5/4 e5/4 b4/4 a4/4',
    '@h:C g4/4 e4/4 fs4/4 g4/4',
    '@h:D a4/8 g4/4( a4/4)',
    # Chorus: O tidings of comfort and joy, comfort and joy,
    '@h:G b4/8 c5/4 b4/4',
    '@h:Am7 b4/4( a4/4) g4/4 @h:B7 fs4/4',
    '@h:Em e4/8 g4/2 fs4/2 e4/4',
    '@h:Am7 a4/8 g4/4( a4/4)',
    # O tidings of comfort and joy.
    '@h:Em7 b4/4( c5/4) d5/4 e5/4',
    '@h:Am7 b4/4( a4/4) g4/4 @h:B7 fs4/4',
    '@h:Em e4/12',
]

measures = [{'voices': [(1, 1, 'e4/4'), (2, 5, 'r/4')], 'number': 0, 'implicit': True}]
measures += [{'voices': [(1, 1, rh), (2, 5, 'r/12' if i == len(MELODY) - 1 else 'r/16')],
              'number': i + 1} for i, rh in enumerate(MELODY)]
measures[-1]['right'] = ['<barline location="right"><bar-style>light-heavy</bar-style></barline>']

PIECE = {
    'title': 'God Rest You Merry, Gentlemen',
    'composer': 'Traditional (English carol)',
    'fifths': 1, 'mode': 'minor', 'beats': 4, 'beat_type': 4, 'beam_group': 4, 'bpm': 120,
    'measures': measures, 'pickup': True,
    'source': 'Christmas Carols, New and Old, First Series, ed. H. R. Bramley and John Stainer '
              '(London: Novello, Ewer & Co., 1884), No. 1, "God rest you merry, Gentlemen", p. 2, '
              'soprano line (public domain), Sibley Music Library scan: '
              'https://hdl.handle.net/1802/17609',
    'encoder': 'dacapo project',
    'encoding_date': '2026-12-26',
    'rights': 'Music: public domain. This encoding and the chord symbols: dacapo project, released '
              'under the MIT licence.',
    'comments': [
        'A lead sheet: the melody (the soprano line of the edition\'s four-part setting, note for '
        'note, proofread blind by a second reader against the same scan) and chord symbols of our '
        'own (dacapo project, MIT). Written in 4/4 for the lead-sheet accompaniment patterns (the '
        'print uses cut time). The last bar is a dotted half note, completing the pickup. The bass '
        'staff is empty, for a left hand made from the symbols. No fingering.',
    ],
}
