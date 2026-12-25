"""Prelude in A major, Op. 28 No. 7, complete: quarter-note pickup and 16 bars.

Transcribed from the Mutopia Project's public-domain edition (piece 470, after Edition Peters,
typeset by Magnus Lewis-Smith) and checked note for note against its MIDI file (Chop-28-7.mid).
In bar 12, the five-note right-hand chord [A#4, C#5, E5, A#5, C#6] is written as one chord on
voice 1 (the Mutopia LilyPond file splits it across two voices repeating A#4-C#5).

Markings (dynamics, crescendo hairpin, phrasing slurs as slurs, pedal signs Ped. and *, grace
note in bar 15, and "dolce e semplice") as printed in the Mutopia LilyPond file
(chopin_prelude_op28_no7.ly, piece 470).

Fingering as printed in Préludes & rondos, révision par Claude Debussy (1862-1918; Édition
classique A. Durand & Fils No. 9706, Paris, 1915, p. 8; scan of the Sibley Music Library,
https://hdl.handle.net/1802/29956), read from the scan and proofread blind by a second reader
against the same scan. In bar 12, Debussy's bracketed thumb "[1" spanning A#4 and C#5 is written
as 1 on both notes; the finger printed on the grace note in bar 15 is left out.
"""

# (RH voice 1, RH voice 2 or None, LH) for pickup (bar 0) and bars 1-16.
BARS = [
    # Bar 0 (pickup)
    ('e4/4!f1(', None, '@p r/4'),
    # Bars 1-2
    ('cs5/3!f4 d5/1 [d4,gs4,b4]/4 [d4,gs4,b4]/4', None,
     '@w:dolce_e_semplice^ @Ped e2/4 [e3,e4]/4 [e3,e4]/4'),
    ('[d4,gs4,b4]/8) [d5,fs5]/4!f24(', None, '[e3,e4]/8 @Ped* r/4'),
    # Bars 3-4
    ('[bs4,ds5]/3!f13 [cs5,e5]/1!f23 [cs5,a5]/4 [cs5,a5]/4', None,
     '@Ped a2/4 [a3,e4]/4!f31 [a3,e4]/4'),
    ('[cs5,a5]/8) [e4,cs5]/4!f25(', None, '[a3,e4]/8 @Ped* r/4'),
    # Bars 5-6
    ('s/4 [fs4,d5]/4 [fs4,d5]/4', '[cs4,as4]/3!f13 [d4~,b4]/1!f14 d4/8~',
     '@Ped e2/4 [e3,b3]/4 [e3,b3]/4'),
    ('[fs4,d5]/8) [d4,gs4]/4!f14(', 'd4/8 s/4', '[e3,b3]/8 @Ped* r/4'),
    # Bars 7-8
    ('[d4,gs4]/3!f13 [cs4,a4]/1!f14 [cs4,cs5]/4!f_5 [cs4,cs5]/4', None,
     '@Ped a1/4 [e3,a3,e4]/4 [e3,a3,e4]/4'),
    ('[cs4,cs5]/8) s/4', 's/8 e4/4(1~', '[e3,a3,e4]/8 @Ped* r/4'),
    # Bars 9-10
    ('cs5/3!f4 d5/1 [d4,gs4,b4]/4 [d4,gs4,b4]/4', '[e4,gs4]/4 s/8',
     '@Ped e2/4 [e3,e4]/4 [e3,e4]/4'),
    ('[d4,gs4,b4]/8) [d5,fs5]/4!f24(', None, '[e3,e4]/8 @Ped* r/4'),
    # Bars 11-12
    ('s/4 [a5,cs6]/4 [a5,cs6]/4', '[bs4,ds5]/3!f13 [cs5,e5]/1!f12~ [cs5,e5]/8',
     '@Ped @< a2/4 [a3,e4,a4]/4 [a3,e4,a4]/4 @Ped*'),
    ('[as4,cs5,e5,as5,cs6]/8!f11___) [as4,cs5]/4!f23(', None,
     '@Ped @! [fs3,cs4,e4,fs4]/8 @Ped* r/4'),
    # Bars 13-14
    ('[as4,cs5]/3!f13 [b4,d5]/1 [b4,fs5]/4!f24 [a4,fs5]/4!f15', None,
     '@Ped b1/4 [fs3,d4]/4!f4_ [fs3,b3,d4]/4 @Ped*'),
    ('[gs4,fs5]/8) [d4,gs4]/4!f13(', None, '@Ped [e3,b3,d4]/8 @Ped* r/4'),
    # Bars 15-16
    ('[d4,b4]/3!f15 [cs4,a4]/1!f25 [cs5,a5]/4 [cs5,a5]/4', 's/4 g:a4/2 a4/8~',
     '@Ped a1/4 [e3,a3,e4]/4 [a3,e4]/4!f31'),
    ('[cs5,a5]/8) r/4', 'a4/8 s/4', '[a3,e4]/8 @Ped* r/4'),
]

measures = []
for i, (v1, v2, lh) in enumerate(BARS):
    voices = [(1, 1, v1)] + ([(1, 2, v2)] if v2 else []) + [(2, 5, lh)]
    m = {'voices': voices, 'number': i}
    if i == 0:
        m['implicit'] = True
    measures.append(m)
measures[-1]['right'] = ['<barline location="right"><bar-style>light-heavy</bar-style></barline>']

PIECE = {
    'title': 'Prelude in A major',
    'work_number': 'Op. 28, No. 7',
    'composer': 'Frédéric Chopin',
    'fifths': 3, 'beats': 3, 'beat_type': 4, 'beam_group': 4,
    'tempo_text': 'Andantino', 'measures': measures, 'pickup': True,
    'source': 'Edition Peters, as typeset by Magnus Lewis-Smith for the Mutopia Project '
              '(piece 470, public domain): '
              'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=470; '
              'fingering from Préludes & rondos, révision par Claude Debussy (A. Durand & Fils '
              'No. 9706, Paris, 1915, p. 8; Sibley Music Library scan): '
              'https://hdl.handle.net/1802/29956',
    'encoder': 'dacapo project',
    'encoding_date': '2026-12-26',
    'rights': 'Music: public domain. This encoding: dacapo project, released under the MIT licence.',
    'comments': [
        'Transcribed from the public-domain Mutopia edition (after Edition Peters) and checked '
        'note for note against its MIDI file (Chop-28-7.mid). Fingering as printed in Préludes & '
        'rondos (A. Durand & Fils No. 9706, Paris, 1915, p. 8; révision par Claude Debussy, '
        '1862-1918), proofread blind by a second reader against the same scan. Markings (dynamics, '
        'hairpin, phrasing slurs as slurs, pedal signs, grace note and dolce e semplice) as '
        'printed in chopin_prelude_op28_no7.ly.',
    ],
}
