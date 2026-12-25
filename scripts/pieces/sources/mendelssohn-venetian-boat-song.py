"""Songs Without Words, Op. 30 No. 6 (Venetianisches Gondellied), complete: eighth-note pickup
and 55 bars (bars 21-42 repeated).

Transcribed from the Mutopia Project's public-domain edition (piece 1741, after Breitkopf &
Härtel, 1874-1877, typeset by Ryan Prince) and checked note for note against its MIDI file
(LiederOhneWorte_-_Op30_No6.mid).

Markings (dynamics, hairpins, cresc./dim. words and dashes, slurs, accents, sustain pedal Ped.
and * signs, sustained wavy-line trills in bars 32-34, 45-46 and 49-50, inverted mordent in bar
36, and closing fermatas) as printed in the Mutopia LilyPond file (LiederOhneWorte_-_Op30_No6.ly,
piece 1741), omitting the duplicate pedal release at the end of bar 39 where the pedal holds
through bar 40. In bars 46 and 50, the edition's 32nd-note after-grace terminations (D#5-E#5) are
written as plain 32nd-note grace notes before the following downbeat's C#6.

Fingering as printed in Songs Without Words (Lieder ohne Worte), an analytic edition by Percy
Goetschius (1853-1943; Oliver Ditson Edition No. 98, Boston, 1906, pp. 34-35; scan of the Sibley
Music Library, https://hdl.handle.net/1802/16376), read from the scan and proofread blind by a
second reader against the same scan. Multi-digit trill/ornament fingerings (bars 32, 36, 45, 49)
and grace-note fingers (bars 46, 50) are left out.
"""

from musicxml_gen import REPEAT_BWD, REPEAT_FWD

# Bar 0 (eighth-note pickup) and bars 1-55 (6/8 = 12 sixteenths per full bar).
# Right hand: (voice 1, voice 2 or None) per bar.
RH = [
    # Bar 0 (pickup)
    ('r/2', None),
    # Bars 1-6 (Introduction)
    ('r/12', None),
    ('r/12', None),
    ('@f @> es4/12!f2(', None),
    ('gs4/12!f4) @!', None),
    ('r/12', None),
    ('r/4 r/2 r/2 @p @w:cantabile a4/2!f2( b4/2', None),
    # Bars 7-14 (Part I, antecedent)
    ('cs5/6!f4) cs5/6!f3', None),
    ('cs5/6!f4~ cs5/4 cs5/2!f3', None),
    ('@< cs5/2!f1( a5/2 gs5/2 @! @> fs5/2 e5/2 d5/2) @!', None),
    ('cs5/4!f2 r/2 fs4/6!f2', None),
    ('a4/6!f3-1~ a4/4 b4/2', None),
    ('cs5/6!f3-2 @< fs5/6!f4 @!', None),
    ('es5/6 @sfz^ gs5/6~', '@sfz es5/12!f3~'),
    ('gs5/6~ gs5/2 s/4', 'es5/6~ @p es5/2 a4/2!f2(1 b4/2'),
    # Bars 15-20 (consequent)
    ('cs5/6) cs5/6', None),
    ('cs5/6!f4~ cs5/4 cs5/2!f3', None),
    ('@< cs5/2!f1( a5/2 gs5/2 @! @> fs5/2 e5/2 d5/2) @!', None),
    ('cs5/2!f2( fs5/2!f4 e5/2 d5/2!f1 cs5/2!f4 bs4/2)', None),
    ('cs5/2!f4( a4/2!f2 cs5/2) fs4/6!f1-2~', None),
    ('fs4/4 gs4/2 es4/4 gs4/2', None),
    # Bars 21-30 (Part II, repeated from bar 21)
    ('fs4/6~ fs4/4 r/2', None),
    ('r/4 r/2 r/2 es4/2!f2( fs4/2', None),
    ('[es4,gs4]/6) [es4,gs4]/6!f13', None),
    ('[fs4,a4]/6~ [fs4,a4]/2 @w:cresc. @dashes[ [es4,gs4]/2!f13( [fs4,a4]/2', None),
    ('[gs4,b4]/6) [gs4,b4]/6!f13 @dashes]', None),
    ('[a4,cs5]/6~ [a4,cs5]/2 @w:più [fs4,a4]/2!f13( [gs4,b4]/2', None),
    ('@f [a4,cs5]/6) [a4,cs5]/6!f13', None),
    ('[bs4,ds5]/6!ac!f24 [bs4,ds5]/6!ac!f13', None),
    ('@ff [cs5,es5]/12!ac!f24(', None),
    ('@sfz [es5,gs5]/12!ac!f13)', None),
    # Bars 31-36 (re-transition)
    ('@w:dim. r/12', None),
    ('r/4 r/2 r/2 r/2 @pp cs6/2!trw~', None),
    ('@< cs6/12~ @!', None),
    ('@> cs6/12!w @!', None),
    ('@sfz e6/2!f5( d6/2 cs6/2 b5/2 g5/2!f1 fs5/2!f3)', None),
    ('@w:dim. e5/2( d5/2!f1 cs5/2!f3 b4/2!p a4/2!f2 b4/2)', None),
    # Bars 37-42 (Part III, end of repeat at bar 42)
    ('@p cs5/6 cs5/6!f3', None),
    ('cs5/6!f4~ cs5/4 cs5/2!f2', None),
    ('cs6/12~', '@< cs5/2( a5/2!f3 @! @> gs5/2 @! fs5/2!f1 e5/2!f2 d5/2!f1'),
    ('cs6/4 s/8', 'cs5/2!f1 fs5/2!f2 e5/2!f1 d5/2!f3 cs5/2!f2 bs4/2!f1)'),
    ('@p cs5/2!f4( a4/2!f2 cs5/2) fs4/6!f1-2~', None),
    ('fs4/4( gs4/2 es4/4 gs4/2)', None),
    # Bars 43-55 (Coda)
    ('fs4/6 r/2 r/2 [a3,cs4,fs4]/2!f__5~', None),
    ('[a3,cs4,fs4]/4 @w:cresc. @dashes[ [a3,cs4,e4]/2!c~ [a3,cs4,e4]/4 [a3,d4]/2~', None),
    ('[a3,d4]/4 [fs3,a3,cs4]/2~ [fs3,a3,cs4]/4 @dashes] @f es5/2!trw~', None),
    ('@w:dim. es5/12!w(', None),
    ('a:ds5/0.5 a:es5/0.5) @p cs6/4!f3( a5/2!f2 fs5/4) [a3,cs4,fs4]/2~', None),
    ('[a3,cs4,fs4]/4 @w:cresc. @dashes[ [a3,cs4,e4]/2!c~ [a3,cs4,e4]/4 [a3,d4]/2~', None),
    ('[a3,d4]/4 [fs3,a3,cs4]/2~ [fs3,a3,cs4]/4 @dashes] @f es5/2!trw~', None),
    ('@sfz @w:dim. es5/12!w(', None),
    ('a:ds5/0.5 a:es5/0.5) @sfz cs6/4!f3( a5/2!f2 fs5/4 cs5/2)', None),
    ('@w:dim. cs6/4( a5/2 fs5/4 cs5/2)', None),
    ('@> cs6/6~ cs6/4 a5/2 @!', None),
    ('@pp fs5/12~', None),
    ('fs5/12!fe', None),
]

LH = [
    # Bar 0 (pickup)
    '@p @Ped cs3/2!f3',
    # Bars 1-6
    'fs2/2( cs3/2 [fs3,a3]/2!f21 cs3/2!f5 [fs3,a3]/2!f32 cs4/2)',
    'fs2/2( cs3/2 [fs3,a3]/2 cs3/2 [fs3,a3]/2 cs4/2) @Ped*',
    '@Ped fs2/2 cs3/2!f3 [es3,gs3]/2 cs3/2!f5 [es3,gs3]/2 cs4/2',
    'fs2/2 cs3/2 [es3,gs3]/2 cs3/2 [es3,gs3]/2 cs4/2',
    '@w:dim.^ fs2/2 cs3/2!f5 [gs3,b3]/2!f32 @Ped* [b3,d4]/2( cs3/2 [a3,cs4]/2!f21',
    '[gs3,b3]/2!f31 cs3/2 [fs3,a3]/2!f31 [es3,gs3]/2!f4_ [fs3,a3]/2!f3_ [gs3,b3]/2!f2_)',
    # Bars 7-14
    '@Ped fs2/2( cs3/2 [fs3,a3]/2!f21 cs3/2 [fs3,a3]/2!f32 cs4/2) @Ped*',
    '@Ped fs2/2 cs3/2 [es3,gs3]/2 cs3/2 [es3,gs3]/2 cs4/2 @Ped*',
    '@Ped fs2/2 cs3/2 [fs3,a3]/2 cs3/2 [fs3,a3]/2 cs4/2',
    'fs2/2 cs3/2 [fs3,a3]/2 cs3/2 [fs3,a3]/2 cs4/2',
    'fs2/2 cs3/2 [fs3,a3]/2 cs3/2 [fs3,a3]/2 cs4/2',
    'a1/2 cs3/2!f4 [fs3,a3]/2 cs3/2!f5 [fs3,a3]/2 cs4/2 @Ped*',
    '@Ped cs2/2 cs3/2!f5 [gs3,b3]/2!f32 [b3,d4]/2( cs3/2 [a3,cs4]/2!f21 @Ped*',
    '[gs3,b3]/2!f31 cs3/2 [fs3,a3]/2!f31 [es3,gs3]/2 [fs3,a3]/2 [gs3,b3]/2)',
    # Bars 15-20
    '@Ped fs2/2( cs3/2 [fs3,a3]/2 cs3/2 [fs3,a3]/2 cs4/2) @Ped*',
    '@Ped fs2/2 cs3/2 [es3,gs3]/2 cs3/2 [es3,gs3]/2 cs4/2 @Ped*',
    '@Ped fs2/2 cs3/2 [fs3,a3]/2 cs3/2 [fs3,a3]/2 cs4/2',
    'fs2/2 cs3/2 [fs3,a3]/2 cs3/2 [fs3,a3]/2 cs4/2',
    'a1/2 cs3/2!f4 [fs3,a3]/2 cs3/2!f5 [fs3,a3]/2 cs4/2 @Ped*',
    '@Ped cs2/2 cs3/2!f5 [gs3,b3]/2!f32 cs3/2 [gs3,b3]/2 cs4/2 @Ped*',
    # Bars 21-30
    'fs2/2 @Ped cs3/2 [fs3,a3]/2!f21 cs3/2 [fs3,a3]/2!f32 cs4/2',
    'cs3/2 [fs3,a3]/2 cs4/2 cs3/2 [fs3,a3]/2 cs4/2 @Ped*',
    '@Ped cs2/2 cs3/2!f5 [gs3,b3]/2!f32 cs3/2 [gs3,b3]/2 cs4/2 @Ped*',
    '@Ped fs2/2 cs3/2 [fs3,a3]/2 cs3/2 [fs3,a3]/2 cs4/2 @Ped*',
    '@Ped e2/2 e3/2!f5 [b3,d4]/2!f32 e3/2 [b3,d4]/2 e4/2 @Ped*',
    '@Ped a2/2 e3/2!f3 [a3,cs4]/2 e3/2!f5 [a3,cs4]/2 e4/2',
    'a2/2 e3/2!f3 [a3,cs4]/2 e3/2!f5 [a3,cs4]/2 e4/2 @Ped*',
    '@Ped fs2/2 a3/2!f1 [ds4,fs4]/2!f32 a3/2!f5 [ds4,fs4]/2 a4/2 @Ped*',
    '@Ped cs2/2 es3/2!f1 [gs3,cs4]/2!f42 es3/2!f5 [gs3,cs4]/2 es4/2',
    'cs2/2 es3/2 [gs3,cs4]/2 es3/2 [gs3,cs4]/2 es4/2',
    # Bars 31-36
    'cs2/2( cs3/2!f5 [gs3,b3]/2!f32 @Ped* [b3,d4]/2 cs3/2 [a3,cs4]/2',
    '[gs3,b3]/2 cs3/2 [fs3,a3]/2 [es3,gs3]/2 [fs3,a3]/2 [gs3,b3]/2)',
    '@Ped as2/2( e3/2!c!f3 [g3,cs4]/2 e3/2!f5 [g3,cs4]/2!f4_ e4/2)',
    'as2/2( e3/2 [g3,cs4]/2 e3/2 [g3,cs4]/2 e4/2) @Ped*',
    '@Ped b2/2!f5( fs3/2!f5 [b3,d4,fs4]/2) @Ped* r/4 r/2',
    'r/4 r/2 d2/6!f4',
    # Bars 37-42
    '@Ped cs2/2( cs3/2!f4 [fs3,a3]/2 cs3/2!f5 [fs3,a3]/2 cs4/2) @Ped*',
    '@Ped cs2/2( cs3/2!f1 [es3,gs3]/2!f2_ cs3/2 [es3,gs3]/2 cs4/2) @Ped*',
    '@Ped fs2/2 cs3/2!f3 [fs3,a3]/2 cs3/2 [fs3,a3]/2 cs4/2',
    'fs2/2 cs3/2 [fs3,a3]/2 cs3/2 [fs3,a3]/2 cs4/2 @Ped*',
    '@Ped a1/2 cs3/2!f4 [fs3,a3]/2 cs3/2 [fs3,a3]/2 cs4/2 @Ped*',
    '@Ped cs2/2 cs3/2!f5 [gs3,b3]/2 cs3/2 [gs3,b3]/2 cs4/2 @Ped*',
    # Bars 43-55
    '@Ped fs2/2( cs3/2!f3 [fs3,a3]/2) fs2/2( fs3/4)',
    'fs2/2( fs3/4) fs2/2( fs3/4) @Ped*',
    'e2/2( e3/4) d2/2!f4( d3/2 [fs3,b3]/2)',
    '@Ped cs2/2 cs3/2!f5 [gs3,b3]/2 cs3/2 [gs3,b3]/2 cs4/2 @Ped*',
    '@Ped fs2/2( cs3/2 [fs3,a3]/2) fs2/2( fs3/4)',
    'fs2/2( fs3/4) @Ped* fs2/2( fs3/4)',
    'e2/2( e3/4) d2/2!f4( d3/2 [fs3,b3]/2)',
    '@Ped cs2/2 cs3/2!f5 [gs3,b3]/2 cs3/2 [gs3,b3]/2 cs4/2 @Ped*',
    '@p @Ped fs2/2( cs3/2 [fs3,a3]/2!f21 cs3/2!f5 [fs3,a3]/2!f32 cs4/2)',
    'fs2/2( cs3/2 [fs3,a3]/2 cs3/2 [fs3,a3]/2 cs4/2)',
    'fs2/2( cs3/2 [fs3,a3]/2 cs3/2 [fs3,a3]/2 cs4/2)',
    'r/2 r/2 cs3/2( [fs3,a3,cs4]/2) r/2 cs3/2!f2(',
    'fs2/2) r/2 r/2 r/4!fe r/2',
]

measures = []
for i, ((v1, v2), lh) in enumerate(zip(RH, LH)):
    voices = [(1, 1, v1)] + ([(1, 2, v2)] if v2 else []) + [(2, 5, lh)]
    m = {'voices': voices, 'number': i}
    if i == 0:
        m['implicit'] = True
    measures.append(m)
measures[21]['left'] = [REPEAT_FWD]
measures[42]['right'] = [REPEAT_BWD]
measures[-1]['right'] = ['<barline location="right"><bar-style>light-heavy</bar-style></barline>']

PIECE = {
    'title': 'Venetian Boat Song, Op. 30 No. 6',
    'work_number': 'Op. 30, No. 6',
    'composer': 'Felix Mendelssohn',
    'fifths': 3, 'beats': 6, 'beat_type': 8, 'beam_group': 6, 'bpm': 104,
    'tempo_text': 'Allegretto tranquillo', 'measures': measures, 'pickup': True,
    'source': 'Breitkopf & Härtel (1874-1877), as typeset by Ryan Prince for the Mutopia Project '
              '(piece 1741, public domain): '
              'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1741; '
              'fingering from Songs Without Words (Lieder ohne Worte), analytic edition by Percy '
              'Goetschius (Oliver Ditson Edition No. 98, Boston, 1906, pp. 34-35; Sibley Music '
              'Library scan): https://hdl.handle.net/1802/16376',
    'encoder': 'dacapo project',
    'encoding_date': '2026-12-26',
    'rights': 'Music: public domain. This encoding: dacapo project, released under the MIT licence.',
    'comments': [
        'Transcribed from the public-domain Mutopia edition (Breitkopf & Härtel, 1874-1877) and '
        'checked note for note against its MIDI file (LiederOhneWorte_-_Op30_No6.mid). Fingering '
        'as printed in Songs Without Words (Oliver Ditson Edition No. 98, Boston, 1906, pp. 34-35; '
        'ed. Percy Goetschius, 1853-1943), proofread blind by a second reader against the same '
        'scan. Markings (dynamics, hairpins, cresc./dim., slurs, accents, pedal signs, trills, '
        'inverted mordent, 32nd-note trill terminations and fermatas) as printed in '
        'LiederOhneWorte_-_Op30_No6.ly.',
    ],
}
