# OJT Highlights: 486 hours

GOAL:    a recruiter sees what one intern did in 486 hours at Alpha Premier Group, and opens art-of-rain.vercel.app/ojt.
OUTPUT:  HyperFrames, 1920 x 1080, 30 fps, music only (no voice), 61.0 s = 1830 frames.
MUSIC:   HeyGen catalog track d1da60bc, 128 BPM, cut at bar lines (assets/audio/music.mp3). A beat is 0.46875 s and the
         film's beats fall on exact multiples of it: beat k = k x 0.46875 s. A bar is 1.875 s.
         Track 4.69-45.01 -> film 0-40.31 (the drop lands at 2.81); track 67.51-82.51 -> film 40.31-55.31 (the
         track's own stop lands at 47.40, its re-entry at 47.81); track 97.51-103.2 -> film 55.31-61.0 (its ending at 59.0).

LOOK:    the OJT site's black and gold. Ground #09090a, panels #131315, paper #f6f3ec, muted #b9b3a6, gold #c9a14a,
         gold-hi #f1dc9a, gold-lo #8a6420. Bricolage Grotesque 700-800 for titles, Instrument Serif italic for the one
         soft line, Geist for text, Geist Mono caps (gold, tracking 0.2em) for kickers. Photos as prints with a 12 px
         paper border. The real screens, footage and photos, never redrawn; the kiosk is rebuilt in its own style
         (its screenshots carry sample data).
CARRIER: an hours counter (top right, 1440,108, 288 x 104) that runs from 0 at Time in to 486 at Time out, with the
         dates of the stretch on screen. It climbs by calendar: 41 by Jul 11, 235 by Sep 6, 353 by Oct 11, 425 by Nov 1.
MOTION:  scene changes on a bar line: out 0.2 s (x -160, fade, power2.in), in 0.3 s (from x +160, power3.out).
         Arrivals power3.out or back.out(1.8) for stamps and stickers; titles land and hold still.
FOOTAGE: the ads and the system ads, muted (their own sound is never used; the music plays under everything).

SHOTS (film seconds):
 1  0.00-4.69   kiosk-in. The attendance kiosk: "Good morning", Monday, June 29, 2026, waiting for a card. The card
                taps at 2.30 (beep), the drop at 2.81: "Time in recorded", the portrait and name, a TIME IN stamp, the
                counter appears at 000.
 2  4.69-8.44   desk. "Listings and the front desk": two prints, the front desk and covering it. Counter to 041.
 3  8.44-21.56  web. Four websites in a browser, one per 6 beats, each scrolling: Dynamic Tree, Luxe Prime,
                Alpha Premier Realty, Swift Clear, with what was done. Then the boardroom photo: presented in August.
 4  21.56-30.94 camera. A slate claps (beat 47), then three ads as vertical clips, one per 6 beats: Trust Fall,
                Virtual Office, The 20-Second Reel, with the role and the logline.
 5  30.94-40.31 october. Best in Listing (the photo with the certificate); the admin-console audit with FIXED stamps on
                the beat; six office photos dropped one per beat (shutter each).
 6  40.31-47.40 systems. November: the Attendance kiosk overhaul, APG Onboard, APG Certify (their own ad footage), cut
                on the beat. Hard cut to black on the music's stop.
 7  47.40-55.31 kiosk-out. In the silence the card taps (beep); on the hit: "Time out recorded", Thursday, November 19,
                2026, 486 HOURS, a TIME OUT stamp. Beat 106 (49.69): the Certificate of Completion rises and lands,
                shown as issued.
 8  55.31-61.00 end. "486 hours", the name, role and department, the dates, the portrait and the address
                art-of-rain.vercel.app/ojt. The music ends on its own; the picture fades over the last 0.8 s.

BANNED:  client names, the unit number, contact numbers or emails from the ads' end cards; anything the site doesn't say;
         a glow or particles; captions moving while read; the ads' own audio.
QA:      0.5 kiosk waiting readable; 3.2 stamp + name + counter 000; 6.8 two prints; 10 / 12.6 / 15.4 / 18.2 each site
         named with its line; 20.5 boardroom caption; 23.5 / 26.5 / 29.5 each ad with role; 32 award; 35.5 FIXED stamps;
         39.8 six photos; 41.5 / 43.8 / 46.2 each system named; 48.5 TIME OUT + 486; 52 certificate whole; 59 end card.
