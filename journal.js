/* =====================================================================
   journal.js — mga entry ng Lifestyle Journal (diary mo).

   Para magdagdag: kopyahin ang isang buong { ... },  at i-paste sa TAAS ng listahan
   (sa loob ng [ ] ng JOURNAL), tapos palitan ang laman.

   id      = maikling pangalan, walang espasyo, hindi dapat kapareho ng iba
   date    = "2026-12" (buwan lang) o "2026-12-05" (buo)
   title   = pamagat
   tags    = hal. ["Slow mornings"], ["Behind the art"], ["Journey"]
   excerpt = maikling pasilip na lalabas sa card
   body    = ang buong story. Pinagsunod-sunod sa loob ng [ ]:
               "Talata dito",                     <- isang linya = isang talata
               { image: "cat1.png" },             <- picture (nasa folder ng website)
               { image: "cat2.png", caption: "Ang dalawang pusa" },   <- may caption (optional)
             Lagyan ng kuwit (,) ang dulo ng bawat isa, maliban sa pinakahuli.
             Kapag [] pa, ipapakita ang "The full entry is on its way."
   related = optional na link sa dulo ng story, hal.
             { label: "Visit my shop", href: "Shop.html#the-boho-cat" }
             o null kung wala

   HALIMBAWA (buong story na may pictures). Kopyahin at i-paste sa LABAS ng comment na ito,
   sa loob ng JOURNAL, tapos palitan ang laman:

   {
     id: "the-cats-behind-my-art",
     date: "2026-12-10",
     title: "The cats behind my art",
     tags: ["Behind the art"],
     excerpt: "How two cats in a mall garden became one of my favorite artworks...",
     body: [
       { image: "cat1.png" },
       "I was in a mall with my best friend, during that time, when we saw this Black cat, I don’t remember the gender but let’s say, a male cat. He was with his friend, a White cat. Sitting somewhere in the Garden. I think they’re waiting for someone to give them a food.",
       "I took a pictures of them, they look so adorable. It’s been a month since we saw them, lying on the floor, playing and wandering around. I took a snap on them so I can remember them.",
       { image: "cat2.png" },
       "Then one day, I was practicing more designs on my laptop, ... (ilagay dito ang buong talata)",
       "I’m so proud of this one, I swear. It’s just sad that I deleted the files on illustration, ... (ilagay dito ang buong talata)",
       "So if you love this pieces, I added this to my collections. Selling this to my digital artwork? Feel free to visit my shop 🥹"
     ],
     related: { label: "Visit my shop", href: "Shop.html#the-boho-cat" }
   },
   ===================================================================== */

const JOURNAL = [
   {
  id: "the-cats-behind-my-art",
  date: "2026-12-10",
  title: "The cats behind my art",
  tags: ["Behind the art"],
  excerpt: "How two cats became one of my favorite artworks...",
  body: [
    { image: "cat1.png" },
    "I was in a mall with my best friend when we saw this Black cat. I don’t remember the gender, but let’s say a male cat. He was with his friend, a White cat. Sitting somewhere in the Garden. I think they’re waiting for someone to give them food.",
    "I took pictures of them, they look so adorable. It’s been a month since we saw them, lying on the floor, playing and wandering around. I took a snap of them so I can remember them.",
    { image: "cat2.png" },
    "Then one day, I was practicing more designs on my desk and thinking about what my next design would be. Because most of the time,  I only create designs of a portrait, or let’s say a human, yeah a human FACE only, most of the time, that’s my favorite to doooooo.",
    "But I got bored and decided I want something different and unique, I need to practice myself to create a different designsssss, designs, designssss, designsss. Then suddenly, I decided to explore, I said, I will find some inspoooooo, and search for some animals or different objects. Then I decided to put a cat, so I searched on the internet, then… I suddenly remembered I have some pictures of cats on my phone. Like what?!!! Oh yeah, then let’s do it.",
    "My original plan was a yin-yang cat, because it’s a black and white cat and what an amazing idea, right… But it didn’t happen 😅 because it doesn’t look good, maybe next time I will try again. But who would have thought, this will turned to arts, this is one of my favorite artworks that I did 🥹 I know it looks simple, but I love it.",
    "I’m so proud of this one, I swear. I’m not sure if I deleted the raw files of this one, because I was planning to create more versions for this one.  🥹 But then I will create some more unique artwork, as much as I can.",
    "So if you love these pieces, I added them to my collections. Selling this as digital artwork? Feel free to visit my shop 🥹"
  ],
  related: { label: "Visit my shop", href: "Shop.html#the-boho-cat" }
},
  {
    id: "midnight-creative-routines",
    date: "2026-12",
    title: "Midnight creative routines and slow mornings",
    tags: ["Slow mornings"],
    excerpt: "Reflections on building personal projects when the world is asleep...",
    body: [],
    related: null
  },
  {
    id: "analog-textures-and-old-cinema",
    date: "2026-11",
    title: "Finding inspiration in analog textures and old cinema",
    tags: ["Behind the art"],
    excerpt: "How quiet films and freehand sketching shape my visual style...",
    body: [],
    related: { label: "See the artworks", href: "Artwork.html" }
  }
];
