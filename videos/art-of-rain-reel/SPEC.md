# Art of Rain reel: After hours at the desk

GOAL:    a stranger sees one person who builds websites and draws, at his own desk, and opens art-of-rain.vercel.app.
OUTPUT:  HyperFrames, 1920 x 1080, 30 fps, music only (no voice).
TIME:    44.6 s x 30 = 1338 frames. Music 84 BPM: a beat is 0.714 s (21.4 frames), a bar 2.857 s. Beat k = k x 0.7143 s.
         The bed is quiet until beat 19 (13.57 s), where the drums come in.

LOOK:    the site's own night desk, top view. Ground #0e0d11 falling to #080709, warm lamp light from the top left
         (#4a433f at the lamp), wood grain as 2 px lines at 1.4% white every 11 px. Ink #f2ece1; one accent, lilac
         #a2b3ff, on the IT STUDENT tab and the A·O·R rings only. Faces: Caveat 700 for paper tags (34–40 px), Geist Mono
         600 caps for label tape (22–26 px, tracking 0.2em), Geist 500 for the one sentence (40 px). The real desk is a
         2x screenshot of the live site (assets/img/desk.webp); everything else sits on the same ground as objects on
         the desk: paper tags (#f1ece1, ink #2a2830, radius 3, shadow 0 6 16 rgba(0,0,0,.45)), cards with a 0 18 40
         shadow at .55, the can in CSS 3D as on the site.
OBJECTS: the desk lamp (top left of the plate), the laptop (screen box 614,128 691x389 on the 1920 plate: exactly
         16:9, so a 2.778x zoom fills the frame), the sketchbook (102,201 392x494), the folklore cards, the Friize can,
         a jeweller's loupe (a brass ring with a glass lens), the Art of Rain sticker title and its two tabs.
MOTION:  camera = power2.inOut; zoom-through = power3.in into the cut, power3.out out of it; arrivals expo.out or
         springs at damping 0.55 (cards, stickers: scale and position only); exits 40% shorter than entrances.
         Whip between desk stations: 0.22 s out (x -1500 px, blur peaking 18 px) and 0.3 s in (from x +1500, blur 18 -> 0).
         Titles land and hold still.

SHOTS:
 1  0.00–3.57   desk-open. Frame 0: the desk in moonlight (dark veil). Beat 1 (0.71): the lamp clicks, the warm
                light opens from the lamp in 0.5 s, the laptop screen wakes. Camera pushes 1.0 -> 1.12 on the laptop, then
                zooms through its screen (2.86 -> 3.57, power3.in) until the screen is the frame. Sound: lamp click.
 2  3.57–13.21  laptop. Full-frame screen. "Featured Projects" sticker title lands, then five projects, one per
                2.5 beats: MathPulse AI, Barangay Equipment Borrowing, V-Serve, CineSense, Crafted by Print Habit. Each is
                the real page in a browser frame; long pages scroll; a tag names the project and his role. A cursor
                clicks the next key before each change. Sound: a mouse click per change.
 3  13.21–19.29 desk-sketch. From the last page the camera pulls out to the whole desk on the drop (beat 19), glides to
                the sketchbook and settles on it; storyboard sheets flick past like a flipbook, then graphite portraits
                turn one page per beat. Tag: "sketchbook". Sound: whoosh on the pull-out, page turns.
 4  19.29–25.00 cards. Whip in. Four folklore animals dealt onto the desk in an arc, two flip into the spirits, the
                Gora Na Explorer logo lands, a star winks. Sound: card snaps.
 5  25.00–30.71 friize. Whip in. The can turns into each flavour on the bar: Galactic Grape, Lunar Lemonade, Cosmic
                Lime, Solar Orange; the flavour's colour floods the light behind it. Logo above. Sound: can pop, fizz,
                a whoosh per turn.
 6  30.71–36.43 loupe. Whip in. The music drops to 30%. The Art of Rain face on a paper card; a loupe slides over and
                lilac rings draw round the left ear (A), the head (O), the right ear (R). Line: "A·O·R, hiding in a face".
                Sound: a soft swish as the loupe moves, a pop per ring.
 7  36.43–44.60 end. The music comes back. The whole desk again, now with the sticker title slapped down where it lives
                on the site, the two tabs, the line "I build systems and websites, and I draw." and the address.
                Holds 4 s. Music fades over the last 1.6 s. Sound: a riser into the slap, the slap.

BANNED:  a dark void with small things floating; glow, particles, lens flares; glass cards; everything centred; every
         element fading and sliding up; text moving while it is read; three cards in a row; a logo docked in a corner;
         titles that keep drifting; the same entrance twice in a row; claims the site doesn't make.
QA:      frame 0 (the desk readable, dim, not black); 3.5 (screen fills the frame, no plate edge); 5.0 / 7.0 / 9.0 /
         11.0 / 12.5 (each project readable with its tag); 13.6 (whole desk on the drop); 17.0 (graphite portrait
         sharp); 22.5 (cards in arc, two flipped); 28.0 (can, flavour name readable); 35.0 (all three rings and the
         line); 41.0 (end card: title, tabs, line, address all inside title-safe).
