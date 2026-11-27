# ChaiJaadu: script (Part 1)

Status: script written, waiting for the voice file in `voice/`. Video not built yet.
Voice: Hinglish (Roman), suggested ElevenLabs "Jessica" (same as ChaiPaheli). Handle: @mystery_toons_
Look: 2D, same as ChaiPaheli (Gopal chacha, railway chai stall). Reuse `src/videos/ChaiPaheli/Person.tsx` and `worlds.tsx`.
VALID ONLY IN 2026: the constants add up to 2026. From 1 Jan 2027 use 1887 / 1886.

## Reference study (Mystiqo audio; idea only, nothing copied)
- **Idea:** "I can tell your battery % and exact age without seeing your phone."
- **Steps:** battery x2, +5, x50, +1776 (birthday passed) or +1775 (not yet), minus birth year. Last two digits = age, the rest = battery.
- **Why it works:** (2b+5)x50 = 100b + 250 and 250 + 1776 = 2026, so the result is 100b + (2026 - birth year) = 100b + age. Correct, but only in 2026.
- **Reference mistake:** says a "3 or 4 digit" number appears; at 100% battery it is 5 digits.
- **Format:** 79 s, 3-2-1 countdown, explains the result in the same reel, follow at the end.

## Our version
Gopal chacha does the trick at his chai stall. Our own steps: battery x5, +7, x20, +1886 / +1885, minus birth year.
Check: (5b+7)x20 = 100b + 140; 140 + 1886 = 2026. Birthday not yet: 140 + 1885 = 2025, and age = 2025 - year. Correct.
On-screen worked example (Gopal's phone): battery 64, born 1996, birthday passed:
64 x5 = 320, +7 = 327, x20 = 6540, +1886 = 8426, -1996 = **6430** -> battery **64**, age **30**.
The "how" is held back for the next reel.

### Script with part labels
**HOOK**
1. [mysterious] Gopal chacha bina dekhe, aapki phone battery, aur aapki umar, dono bata denge!

**BODY**
2. [excited] Calculator kholo! Pehle, apni battery percent ko, paanch se guna karo.
3. Usme saat jodo. Phir pure number ko, bees se guna karo.
4. [slowly] Ab dhyan se. Is saal birthday ho chuka hai, toh atthaarah sau chhiyaasi jodo. Nahi hua, toh atthaarah sau pachaasi.
5. Aakhir mein, apna janam saal ghatao. Video pause kar lo!

**RE-HOOK**
6. [dramatically] Ho gaya? Ab dekho, asli jaadu!

**FINAL BODY**
7. Jo number aaya, uske aakhri do digit, aapki umar hain, aur baaki, aapki battery!

**CLIFFHANGER**
8. [excited] Sahi nikla? Apna number, comment mein likho!
9. [mysterious] Par yeh jaadu, kaise hua? Raaz, next reel mein!
10. Aise aur jaadu ke liye, follow karo, at mystery toons!

(10 lines, 110 words.)

### Clean text for ElevenLabs
```
[mysterious] Gopal chacha bina dekhe, aapki phone battery, aur aapki umar, dono bata denge!
[excited] Calculator kholo! Pehle, apni battery percent ko, paanch se guna karo.
Usme saat jodo. Phir pure number ko, bees se guna karo.
[slowly] Ab dhyan se. Is saal birthday ho chuka hai, toh atthaarah sau chhiyaasi jodo. Nahi hua, toh atthaarah sau pachaasi.
Aakhir mein, apna janam saal ghatao. Video pause kar lo!
[dramatically] Ho gaya? Ab dekho, asli jaadu!
Jo number aaya, uske aakhri do digit, aapki umar hain, aur baaki, aapki battery!
[excited] Sahi nikla? Apna number, comment mein likho!
[mysterious] Par yeh jaadu, kaise hua? Raaz, next reel mein!
Aise aur jaadu ke liye, follow karo, at mystery toons!
```

### On-screen chips (Roman capitals, 2-4 words) + calculator
| Line | Chip(s) | Calculator (Gopal's phone) |
|---|---|---|
| 1 | GOPAL KA JAADU · BATTERY + UMAR? | phone glowing, "?" |
| 2 | CALCULATOR KHOLO · BATTERY x 5 | 64 x 5 = 320 |
| 3 | + 7 · x 20 | 327 -> 6540 |
| 4 | BIRTHDAY HUA? + 1886 · NAHI HUA? + 1885 | 8426 |
| 5 | - JANAM SAAL · PAUSE KARO! | 8426 - 1996 |
| 6 | ASLI JAADU! | drumroll |
| 7 | AAKHRI 2 = UMAR · BAAKI = BATTERY | 64 \| 30 split in two colours |
| 8 | COMMENT KARO! | |
| 9 | RAAZ NEXT REEL | |
| 10 | FOLLOW @MYSTERY_TOONS_ (Follow button tap) | |

### Frame 0
Golden-hour platform, Gopal chacha in a magician's cape over his kurta, waving a chai ladle like a wand; sparkles and steam swirl, a train streaks behind. Title chips **GOPAL KA JAADU** and **BATTERY + UMAR?** on screen from frame 0 with a big glowing phone showing "?%". Sound from 0 s: sparkle + whoosh + pop.

## Answer / secret (keep for Part 2)
(5b+7)x20 + 1886 = 100b + 2026. Subtracting the birth year leaves 100b + age: the battery is pushed two places left, the age sits in the last two digits. If the birthday has not come yet, 1885 gives 2025 - year = current age.
