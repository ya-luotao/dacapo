"""All Through the Night: a lead sheet, the traditional Welsh air ("Ar Hyd y Nos") as Peter
Christian Lutkin's arrangement (New York: The H. W. Gray Co. / Novello, Modern Series No. 50,
1914), pages 1-3, prints the solo voice line, in G major and 4/4.

The melody is the edition's solo line for one sixteen-bar AABA stanza, note for note. Lutkin's
choral humming accompaniment is not taken. The chord symbols are ours (dacapo project, MIT):
seventh-chord ballad harmony with Imaj7, vi7, ii7, V7, IVmaj7, secondary dominant V7/V (A7),
half-diminished viiø7 (F#m7b5) and slash bass motion (G/B, G/D). The bass staff is left empty
(whole-bar rests) for a left hand made from the symbols.
"""

MELODY = [
    # A1: Sleep my love, and peace attend thee / All thro' the night;
    '@h:Gmaj7 g4/6( fs4/2 @h:Em7 e4/4 g4/4)',
    '@h:Am7 a4/6( g4/2 @h:D7 fs4/4 d4/4)',
    '@h:Cmaj7 e4/8( @h:D7 fs4/6 fs4/2',
    '@h:Gmaj7 g4/12) r/4',
    # A2: Guardian angels God will lend thee / All thro' the night.
    '@h:G/B g4/6( fs4/2 @h:Em7 e4/4 g4/4',
    '@h:Am7 a4/6 g4/2 @h:D7 fs4/4 d4/4)',
    '@h:A7 e4/8( @h:D7 fs4/6 fs4/2',
    '@h:G g4/12) r/4',
    # B: Soft the drowsy hours are creeping, / Hill and vale in slumber sleeping;
    '@h:Cmaj7 c5/4( b4/4 @h:D7 c5/4 d5/4',
    '@h:Em7 e5/4 d5/4 @h:Cmaj7 c5/4 b4/4)',
    '@h:Am7 c5/4( b4/4 a4/4 g4/4',
    '@h:G/D b4/6 a4/2 g4/4 @h:D7 fs4/4)',
    # A3: Love alone his watch is keeping / All thro' the night.
    '@h:Gmaj7 g4/6( fs4/2 @h:Em7 e4/4 g4/4',
    '@h:Am7 a4/6 g4/2 @h:D7 fs4/4 d4/4)',
    '@h:F#m7b5 e4/8( @h:D7 fs4/6 fs4/2',
    '@h:Gmaj7 g4/12) r/4',
]

measures = [{'voices': [(1, 1, rh), (2, 5, 'r/16')]} for rh in MELODY]
measures[-1]['right'] = ['<barline location="right"><bar-style>light-heavy</bar-style></barline>']

PIECE = {
    'title': 'All Through the Night',
    'composer': 'Traditional (Welsh air)',
    'fifths': 1, 'beats': 4, 'beat_type': 4, 'beam_group': 4, 'bpm': 80,
    'tempo_text': 'Moderato.', 'measures': measures,
    'source': 'All Through the Night (Welsh Air), arr. Peter Christian Lutkin (New York: The H. W. '
              'Gray Co., Modern Series No. 50, 1914), pp. 1-3, solo voice line (public domain), '
              'Sibley Music Library scan: https://hdl.handle.net/1802/22011',
    'encoder': 'dacapo project',
    'encoding_date': '2026-12-26',
    'rights': 'Music: public domain. This encoding and the chord symbols: dacapo project, released '
              'under the MIT licence.',
    'comments': [
        'A lead sheet: the melody (the solo voice line of the edition for one 16-bar AABA stanza, '
        'note for note, proofread blind by a second reader against the same scan) and chord '
        'symbols of our own (dacapo project, MIT). The edition\'s tempo word; the metronome '
        'figure is ours. The bass staff is empty, for a left hand made from the symbols. No '
        'fingering.',
    ],
}
