"""Prelude in E minor, Op. 28 No. 4, complete: quarter-note pickup and 25 bars.

Transcribed from the Mutopia Project's public-domain edition (piece 468, after Edition Peters
1879, typeset by Magnus Lewis-Smith) and checked note for note against its MIDI file
(Chop-28-4.mid, with --grid 12 for the two eighth-note triplets in bars 12 and 18).

Editorial notes:
- Bar 16, beat 3: Peters writes G-double-sharp5; here it is spelled A5 (the same MIDI pitch, 81,
  as in Chopin's autograph and Debussy's 1915 Durand edition), so the piece stays within double
  accidentals in all twelve transpositions.
- Bars 24-25: the inner chord notes printed on the lower voice of the treble staff in the source
  with cross-staff stems into the bass are written with the left hand's chords on the bass staff,
  matching how the hands divide the final cadence.

Markings (dynamics, hairpins, phrasing slurs as slurs, pedal brackets, turn in bar 16,
acciaccaturas in bars 11 and 19, accents, fermatas and expression words) as printed in
Chop-28-4.ly (piece 468).

Fingering as printed in Préludes & rondos, révision par Claude Debussy (1862-1918; Édition
classique A. Durand & Fils No. 9706, Paris, 1915, p. 5; scan of the Sibley Music Library,
https://hdl.handle.net/1802/29956), read from the scan and proofread blind by a second reader
against the same scan. Fingers printed on grace notes are left out.
"""

# Pickup (bar 0) and bars 1-25, in 2/2 (16 sixteenths per full bar), divisions=12 for triplets.
RH = [
    # Bar 0 (pickup)
    '@p b3/3( b4/1!f4 @w:espressivo',
    # Bars 1-4
    'b4/12!f3 c5/4',
    'b4/12 c5/4',
    'b4/12 c5/4',
    'b4/12 bf4/4',
    # Bars 5-8
    'a4/12 b4/4!c!f3',
    'a4/12!f2 b4/4',
    'a4/12 b4/3!f3 a4/1!f2',
    'a4/12!f3) gs4/4!ac(~',
    # Bars 9-12
    'gs4/4 @< a4/2!f1 b4/2!f3 @! @> d5/2!f5 c5/2 e4/2 a4/2!f4 @!',
    'fs4/12!f2) a4/4(',
    'fs4/12) g:b4/2 a4/4(',
    'g4/2!c!f1 fs4/2!f4 @< c4/2!ac!f2 b3/2 ds4/2!f2 fs4/2!f3 @! @> d5/2:3!f5 c5/2:3!f4 b4/2:3!f3 @!',
    # Bars 13-16
    '@p b4/12!f2)( c5/4',
    'b4/12 c5/4',
    'b4/12 c5/4',
    '@< b4/3!f1 as4/1!f3 as4/4!f2 @! @w:stretto^ @> a5/4!t!f5 fs5/3!f3 e5/1!f2 @!',
    # Bars 17-20
    '@f @< e5/2!f1 ds5/2!f2 c6/2!f5 ds5/2!f1 @! @> ds5/2!f2 e5/2 g5/2!f1 b4/2',
    'd5/2!c!f4 c5/2 e5/2:3 e4/2:3!f4 a4/2:3!f2 @! @w:dim. fs4/6 a4/2',
    '@p fs4/12) g:b4/2 a4/4(',
    'fs4/12~ @< fs4/3 e4/1!f1 @!',
    # Bars 21-25
    '@w:smorz. @> e4/12!f2 fs4/4',
    '@! e4/12 fs4/4',
    'e4/8) r/8!fe',
    '@pp e4/8( ds4/8',
    'e4/16!fe)',
]

LH = [
    # Bar 0 (pickup)
    'r/4',
    # Bars 1-4
    '@Ped [g3,b3,e4]/2!f4__( [g3,b3,e4]/2 [g3,b3,e4]/2 [g3,b3,e4]/2 [g3,b3,e4]/2 [g3,b3,e4]/2 @Ped* [g3,b3,e4]/2 [g3,b3,e4]/2',
    '@Ped [fs3,a3,e4]/2 [fs3,a3,e4]/2 [fs3,a3,e4]/2 @Ped* [fs3,a3,e4]/2 @Ped [fs3,a3,ds4]/2 [fs3,a3,ds4]/2 [fs3,a3,ds4]/2 @Ped* [fs3,a3,ds4]/2',
    '@Ped [f3,a3,ds4]/2 [f3,a3,ds4]/2 [f3,a3,ds4]/2 @Ped* [f3,a3,ds4]/2 [f3,a3,d4]/2 [f3,a3,d4]/2 [f3,gs3,d4]/2 [f3,gs3,d4]/2',
    '@Ped [e3,gs3,d4]/2 [e3,gs3,d4]/2 [e3,gs3,d4]/2 @Ped* [e3,gs3,d4]/2 [e3,g3,d4]/2 [e3,g3,d4]/2 [e3,g3,cs4]/2 [e3,g3,cs4]/2',
    # Bars 5-8
    '@Ped [e3,g3,c4]/2!f4__ [e3,g3,c4]/2 [e3,g3,c4]/2 @Ped* [e3,g3,c4]/2 [e3,fs3,c4]/2 [e3,fs3,c4]/2 [e3,fs3,c4]/2 [e3,fs3,c4]/2',
    '@Ped [e3,fs3,c4]/2 [e3,fs3,c4]/2 [e3,fs3,c4]/2 @Ped* [e3,fs3,c4]/2 @Ped [ds3,fs3,c4]/2 [ds3,fs3,c4]/2 [ds3,fs3,c4]/2 @Ped* [ds3,fs3,c4]/2',
    '@Ped [d3,fs3,c4]/2 [d3,fs3,c4]/2 [d3,fs3,c4]/2 [d3,fs3,c4]/2 [d3,fs3,c4]/2 [d3,fs3,c4]/2 @Ped* [d3,fs3,c4]/2 [d3,fs3,c4]/2',
    '@Ped [d3,f3,c4]/2 [d3,f3,c4]/2 [d3,f3,c4]/2 @Ped* [d3,f3,c4]/2 [d3,f3,b3]/2!f4__ [d3,f3,b3]/2 [d3,f3,b3]/2 [d3,f3,b3]/2',
    # Bars 9-12
    '[c3,e3,b3]/2 [c3,e3,b3]/2 [c3,e3,a3]/2!f4__ [c3,e3,a3]/2 [c3,e3,a3]/2 [c3,e3,a3]/2 [c3,e3,a3]/2 [c3,e3,a3]/2',
    '[b2,e3,a3]/2 [b2,e3,a3]/2 [b2,ds3,a3]/2 [b2,ds3,a3]/2 @Ped [c3,e3,a3]/2!f4__ [c3,e3,a3]/2 [c3,e3,a3]/2 @Ped* [c3,e3,a3]/2',
    '@Ped [b2,ds3,a3]/2 [b2,ds3,a3]/2 [b2,ds3,a3]/2 @Ped* [b2,ds3,a3]/2 @Ped [c3,e3,a3]/2 [c3,e3,a3]/2 [c3,e3,a3]/2 @Ped* [c3,e3,a3]/2',
    '[b2,ds3,a3]/4) r/4 r/8',
    # Bars 13-16
    '@Ped [g3,b3,e4]/2!f4__( [g3,b3,e4]/2 [g3,b3,e4]/2 [g3,b3,e4]/2 [g3,b3,e4]/2 [g3,b3,e4]/2 @Ped* [g3,b3,e4]/2 [g3,b3,e4]/2',
    '@Ped [fs3,a3,e4]/2 [fs3,a3,e4]/2 [fs3,a3,e4]/2 @Ped* [fs3,a3,e4]/2 @Ped [f3,a3,ds4]/2 [f3,a3,ds4]/2 [f3,a3,ds4]/2 @Ped* [f3,a3,ds4]/2',
    '[f3,gs3,ds4]/2 [f3,gs3,ds4]/2 [f3,gs3,d4]/2 [f3,gs3,d4]/2 @Ped [e3,gs3,d4]/2 [e3,gs3,d4]/2 [e3,gs3,d4]/2 @Ped* [e3,gs3,d4]/2',
    '[e3,g3,d4]/2 [e3,g3,d4]/2 [e3,g3,cs4]/2 [e3,g3,cs4]/2 [cs3,e3,as3]/2!f4__ [cs3,e3,as3]/2 [c3,e3,a3]/2!f5__ [c3,e3,a3]/2',
    # Bars 17-20
    '@Ped [b1,b2]/2) [a3,c4,fs4,a4]/2( [a3,c4,fs4,a4]/2 @Ped* [a3,c4,fs4,a4]/2 [g3,b3,ds4,fs4]/2 [g3,b3,e4]/2 [g3,b3,e4]/2 [g3,b3,e4]/2',
    '[a3,c4,e4]/2!f4__ [a3,c4,e4]/2 @Ped a2/2 @Ped* [e3,fs3,c4]/2!f3__ [b2,e3,b3]/2 [b2,e3,b3]/2 [c3,e3,a3]/2!f4__ [c3,e3,a3]/2',
    '@Ped [b2,e3,b3]/2 [b2,e3,b3]/2 [b2,e3,b3]/2 @Ped* [b2,e3,b3]/2 [c3,e3,a3]/2 [c3,e3,a3]/2 [c3,e3,a3]/2 [c3,e3,a3]/2',
    '@Ped [b2,e3,b3]/2 [b2,e3,b3]/2 [b2,e3,b3]/2 @Ped* [b2,e3,b3]/2 @Ped [b2,ds3,b3]/2 [b2,ds3,b3]/2 [b2,ds3,a3]/2 @Ped* [b2,ds3,a3]/2',
    # Bars 21-25
    '@Ped [c3,g3]/2!f52 [c3,g3]/2 [c3,g3]/2 [c3,g3]/2 [c3,bf3]/2!f_1 [c3,bf3]/2 @Ped* [c3,e3,a3]/2!f__1 [c3,e3,a3]/2',
    '[b2,e3,a3]/2!f_31 [b2,e3,a3]/2 [b2,e3,gs3]/2!f__2 [b2,e3,gs3]/2 @Ped [b2,e3,g3]/2!f4_1 [b2,e3,g3]/2 [b2,e3,g3]/2 @Ped* [b2,e3,g3]/2',
    '[bf2,c3,g3]/8!f4__) r/8!fe',
    '[b1,b2,e3,fs3,b3]/8!c( [b1,fs2,b2,ds3,fs3,b3]/8',
    '[e1,e2,e3,g3,b3]/16!fe)',
]

measures = []
for i, (rh, lh) in enumerate(zip(RH, LH)):
    m = {'voices': [(1, 1, rh), (2, 5, lh)], 'number': i}
    if i == 0:
        m['implicit'] = True
    measures.append(m)
measures[-1]['right'] = ['<barline location="right"><bar-style>light-heavy</bar-style></barline>']

PIECE = {
    'title': 'Prelude in E minor',
    'work_number': 'Op. 28, No. 4',
    'composer': 'Frédéric Chopin',
    'fifths': 1, 'beats': 2, 'beat_type': 2, 'divisions': 12, 'beam_group': 4, 'bpm': 56,
    'pedal_lines': True, 'tempo_text': 'Largo', 'measures': measures, 'pickup': True,
    'source': 'Edition Peters (1879), as typeset by Magnus Lewis-Smith for the Mutopia Project '
              '(piece 468, public domain): '
              'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=468; '
              'fingering from Préludes & rondos, révision par Claude Debussy (A. Durand & Fils '
              'No. 9706, Paris, 1915, p. 5; Sibley Music Library scan): '
              'https://hdl.handle.net/1802/29956',
    'encoder': 'dacapo project',
    'encoding_date': '2026-12-26',
    'rights': 'Music: public domain. This encoding: dacapo project, released under the MIT licence.',
    'comments': [
        'Transcribed from the public-domain Mutopia edition (Edition Peters, 1879) and checked '
        'note for note against its MIDI file (Chop-28-4.mid, grid 12). Bar 16 beat 3 is spelled '
        'A5 (as in Chopin\'s autograph and Debussy\'s 1915 edition) rather than Peters\'s '
        'G-double-sharp5; bars 24-25 group the cross-staff inner chord notes with the left hand. '
        'Fingering as printed in Préludes & rondos (A. Durand & Fils No. 9706, Paris, 1915, p. 5; '
        'révision par Claude Debussy, 1862-1918), proofread blind by a second reader against the '
        'same scan. Markings (dynamics, hairpins, phrasing slurs as slurs, pedal brackets, turn, '
        'acciaccaturas, accents, fermatas and words) as printed in Chop-28-4.ly.',
    ],
}
