/* =====================================================================
   journal.js — mga entry ng Lifestyle Journal (diary mo).

   Para magdagdag: kopyahin ang isang buong { ... },  at palitan ang laman.
   id      = maikling pangalan, walang espasyo (hal. "my-modeling-journey")
   date    = "2026-12" (buwan lang) o "2026-12-05" (buo)
   tags    = hal. ["Slow mornings"], ["Behind the art"], ["Journey"]
   excerpt = maikling pasilip na lalabas sa listahan
   body    = ang buong entry. Bawat "talata" ay isang linya sa loob ng [ ].
             Kapag [] pa, ipapakita ang "The full entry is on its way."
   related = optional na link, hal. { label: "See the artwork", href: "Artwork.html#the-boho-cat" }
             o null kung wala

   Halimbawa ng buong entry:
   {
     id: "my-modeling-journey",
     date: "2026-12-10",
     title: "How modeling shaped me",
     tags: ["Journey"],
     excerpt: "A little story about confidence...",
     body: [
       "Unang talata dito.",
       "Pangalawang talata dito."
     ],
     related: null
   },
   ===================================================================== */
const JOURNAL = [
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

