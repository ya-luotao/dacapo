"""Two-Part Invention No. 4 in D minor, BWV 775, all 52 bars.

Transcribed from the Mutopia Project's public-domain edition (piece 67, after the
Bach-Gesellschaft edition, typeset by Allen Garvin) and checked note for note against its MIDI
file (bach-invention-04.mid).

Markings: the two long sustained trills (bars 19-21 in the right hand and bars 29-33 in the left
hand, written with trill marks and wavy lines as in standard Bach-Gesellschaft/Prout prints) and
the closing fermatas in bar 52.

Fingering as printed in Fifteen Two-Voice Inventions, ed. by Ebenezer Prout (1835-1909; Oliver
Ditson Edition No. 231, Boston, 1908, pp. 8-9; scan of the Sibley Music Library,
https://hdl.handle.net/1802/28228), read from the scan and proofread blind by a second reader
against the same scan.
"""

# 52 bars of 3/8 (6 sixteenths per bar).
RH = [
    # Bars 1-10
    'd4/1!f1 e4/1 f4/1 g4/1!f1 a4/1 bf4/1',
    'cs4/1!f1 bf4/1!f4 a4/1 g4/1 f4/1 e4/1!f2',
    'f4/2!f1 a4/2 d5/2',
    'g4/2 cs5/2 e5/2',
    'd5/1!f1 e5/1 f5/1 g5/1!f1 a5/1 bf5/1',
    'cs5/1!f1 bf5/1!f4 a5/1 g5/1 f5/1 e5/1!f2',
    'f5/1!f3 d5/1 e5/1 f5/1 g5/1 a5/1',
    'bf4/1!f1 a5/1!f5 g5/1 f5/1 e5/1 d5/1',
    'e5/1 c5/1!f1 d5/1 e5/1 f5/1 g5/1',
    'a4/1 g5/1!f5 f5/1 e5/1 d5/1 c5/1',
    # Bars 11-20
    'd5/1 e5/1 f5/1 d5/1 e5/1 f5/1',
    'g4/2 r/2 r/2',
    'c5/1!f2 d5/1 e5/1 c5/1 d5/1 e5/1',
    'f4/2 r/2 bf4/2!f4~',
    'bf4/2 a4/2 g4/2',
    'c5/1 bf4/1 a4/1 g4/1 f4/1 e4/1',
    'f4/1 g4/1 g4/3 f4/1',
    'f4/2 c5/2 c5/2',
    'c5/6!trw~',
    'c5/6~',
    # Bars 21-30
    'c5/6!w~',
    'c5/1 bf4/1!f1 a4/1!f3 g4/1 f4/1 e4/1',
    'c5/1 d4/1 e4/1 fs4/1 g4/1!f1 a4/1',
    'bf4/1 a4/1 g4/1 f4/1!f3 e4/1 d4/1',
    'bf4/1!f4 c4/1!f1 d4/1 e4/1 f4/1!f1 g4/1',
    'a4/1 b4/1!f1 c5/1 d5/1 e5/1 f5/1',
    'gs4/1!f1 f5/1!f5 e5/1 d5/1 c5/1 b4/1',
    'c5/1!f3 b4/1 d5/1 c5/1 b4/1 a4/1',
    'gs4/1!f3 a4/1 gs4/1 fs4/1 e4/1 d4/1!f3',
    'c4/1!f2 d4/1!f1 e4/1 fs4/1 gs4/1 a4/1',
    # Bars 31-40
    'd4/1 c5/1!f4 b4/1!f1 a4/1!f3 gs4/1 fs4/1',
    'e4/1 fs4/1 gs4/1 a4/1!f1 b4/1 c5/1',
    'fs4/1!f1 e5/1!f5 d5/1 c5/1 b4/1 a4/1',
    'gs4/1!f2 a4/1!f1 b4/1 c5/1 d5/1 e5/1',
    'a4/1 f5/1!f5 e5/1 d5/1 c5/1 b4/1',
    'a5/1 gs5/1 fs5/1 e5/1 a5/2~',
    'a5/1 d5/1 b4/3 a4/1',
    'a4/3 a4/1!f3 bf4/1 c5/1',
    'd4/2 fs4/2 a4/2',
    'bf4/1!f4 g4/1!f1 a4/1 bf4/1 c5/1 d5/1',
    # Bars 41-52
    'e4/1 d5/1 c5/1 bf4/1 a4/1 g4/1',
    'a4/2 f5/1 e5/1 f5/2',
    'g4/2 e5/2 r/2',
    'd5/1!f1 e5/1 f5/1 g5/1!f1 a5/1 bf5/1',
    'cs5/1!f1 bf5/1!f4 a5/1 g5/1 f5/1 e5/1!f3',
    'f5/2 d5/2 g4/2~',
    'g4/1 d5/1!f3 cs5/1 e5/1 a4/1 cs5/1!f2',
    'd5/1 b4/1 cs5/3 d5/1',
    'd5/1!f5 c5/1!c bf4/1!c a4/1 g4/1 f4/1',
    'bf4/1!f5 cs4/1!f2 d4/1!f1 e4/1 f4/1 g4/1!f1',
    'a4/1 d5/1 f4/2 e4/1 d4/1',
    'd4/6!fe',
]

LH = [
    # Bars 1-10
    'r/6',
    'r/6',
    'd3/1!f5 e3/1 f3/1 g3/1 a3/1 bf3/1!f2',
    'cs3/1!f5 bf3/1!f2 a3/1!f1 g3/1 f3/1 e3/1',
    'f3/2 a3/2 d4/2',
    'e3/2!f4 g3/2 cs4/2!f1',
    'd3/2 d4/2 f3/2!f4',
    'g3/2 a3/2 bf3/2',
    'c3/2 c4/2 e3/2!f4',
    'f3/2 g3/2 a3/2',
    # Bars 11-20
    'bf3/1!f3 g3/1!f5 a3/1 bf3/1 c4/1 d4/1',
    'e3/1 d4/1!f1 c4/1 bf3/1 a3/1 g3/1',
    'a3/1!f3 f3/1!f5 g3/1 a3/1 bf3/1 c4/1',
    'd3/1 c4/1 bf3/1 a3/1 g3/1!f1 f3/1',
    'e3/1 c3/1 d3/1 e3/1 f3/1 g3/1',
    'a2/1 g3/1 f3/1 e3/1 d3/1!f1 c3/1',
    'd3/1 bf2/1 c3/2 c2/2',
    'f2/1!f3 g2/1 a2/1 bf2/1!f3 c3/1 d3/1',
    'e2/1 d3/1!f1 c3/1 bf2/1 a2/1 g2/1',
    'a2/1 bf2/1 c3/1 d3/1 e3/1!f2 f3/1!f1',
    # Bars 21-30
    'g2/1 f3/1!f1 e3/1 d3/1 c3/1!f1 bf2/1',
    'a2/1 bf2/1 c3/1 a2/1 bf2/1 c3/1',
    'fs2/2!f4 r/2 r/2',
    'g2/1 a2/1 bf2/1 g2/1 a2/1 bf2/1',
    'e2/2 r/2 r/2',
    'f2/2 f3/2 d3/2',
    'b2/2!f1 gs2/2!f3 e2/2!f5',
    'a2/1!f3 gs2/1 a2/1 b2/1 c3/1 d3/1',
    'e3/6!trw~',
    'e3/6~',
    # Bars 31-40
    'e3/6~',
    'e3/6~',
    'e3/6!w~',
    'e3/2 e4/2 d4/2',
    'c4/2 b3/2 a3/2',
    'd4/2!f3 e4/2 f4/2',
    'd4/2!f2 e4/2 e3/2',
    'a3/1 a2/1 bf2/1!c c3/1 d3/1 ef3/1',
    'fs2/1!f5 ef3/1!f2 d3/1!f1 c3/1 bf2/1 a2/1',
    'g2/3 g2/1!f4 a2/1 bf2/1',
    # Bars 41-52
    'c2/2 g2/2!f2 c3/2!f1',
    'f3/1!f3 g3/1 a3/1 b3/1!f3 cs4/1 d4/1',
    'e3/1 d4/1 cs4/1 b3/1!f1 a3/1 g3/1',
    'f3/2!f4 a3/2 d4/2',
    'e3/2!f4 g3/2!f2 cs4/2!f1',
    'd3/1!f5 e3/1 f3/1 g3/1 a3/1 bf3/1!f2',
    'cs3/1!f5 bf3/1!f2 a3/1!f1 g3/1 f3/1 e3/1',
    'f3/1 g3/1 a3/2 a2/2',
    'bf2/3!f3 c3/1 bf2/1 a2/1',
    'g2/1 bf3/1!f1 a3/1 g3/1 f3/1 e3/1',
    'f3/1 g3/1 a3/2 a2/2!f3',
    'd2/6!fe',
]

measures = [{'voices': [(1, 1, rh), (2, 5, lh)]} for rh, lh in zip(RH, LH)]
measures[-1]['right'] = ['<barline location="right"><bar-style>light-heavy</bar-style></barline>']

PIECE = {
    'title': 'Invention No. 4 in D minor',
    'work_number': 'BWV 775',
    'composer': 'Johann Sebastian Bach',
    'fifths': -1, 'beats': 3, 'beat_type': 8, 'beam_group': 6, 'bpm': 90,
    'measures': measures,
    'source': 'Bach-Gesellschaft, as typeset by Allen Garvin for the Mutopia Project '
              '(piece 67, public domain): '
              'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=67; '
              'fingering from Fifteen Two-Voice Inventions, ed. Ebenezer Prout (Oliver Ditson '
              'Edition No. 231, Boston, 1908, pp. 8-9; Sibley Music Library scan): '
              'https://hdl.handle.net/1802/28228',
    'encoder': 'dacapo project',
    'encoding_date': '2026-12-26',
    'rights': 'Music: public domain. This encoding: dacapo project, released under the MIT licence.',
    'comments': [
        'Transcribed from the public-domain Mutopia edition (Bach-Gesellschaft) and checked note '
        'for note against its MIDI file (bach-invention-04.mid). Fingering as printed in Fifteen '
        'Two-Voice Inventions (Oliver Ditson Edition No. 231, Boston, 1908, pp. 8-9; ed. Ebenezer '
        'Prout, 1835-1909), proofread blind by a second reader against the same scan. Sustained '
        'trills in bars 19-21 (RH) and 29-33 (LH) and closing fermatas as printed.',
    ],
}
