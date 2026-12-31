window.story = {
  hisName: "Balaji Ravi",
  herName: "Swathine",
  collegeName: "S.A. Engineering College",
  department: "MBA",
  realizationDate: "December 20, 2026",
  hisPhotos: [],
  herPhotos: [],
  collegePhotos: [],
  personalMessages: [
    "We walked the same MBA corridors at S.A. Engineering College as familiar faces.",
    "Back then, life was ordinary — classes, deadlines, and passing moments.",
    "I never imagined how much one day would change everything I felt."
  ],
  loveLetter:
    "Swathine, we shared the same college days at S.A. Engineering College without me ever knowing what my heart was waiting for. Then on December 20, 2026, something shifted quietly and unmistakably inside me. Today, I finally have the courage to tell you.",
  voiceMessage: "",
  backgroundMusic: "music.mp3",
  proposalQuestion: "Swathine, would you give us a chance?",
  celebrationMessage: "December 20, 2026 — The day my heart found its sky.",
  timeMessage: "Take all the time you need. I am simply glad I was honest with you.",
  declineMessage: "I respect your heart completely. Thank you for listening to mine.",
  intro: {
    poster: "assets/intro/parrot-poster.webp",
    entryVideo: "assets/intro/parrot-entry.mp4",
    // Set these paths as you add the remaining files to dist/assets/intro/:
    landedStill: "", // "assets/intro/parrot-landed.webp"
    exitVideo: "", // "assets/intro/parrot-exit.mp4"
    envelopeStill: "", // "assets/intro/envelope.webp"
    eyebrow: "A quiet beginning",
    title: "Somewhere Between<br><i>Then &amp; Now</i>",
    subtitle: "There is something I’ve been wanting to tell you.",
    birdHint: "Tap the bird",
    envelopeRevealTitle: "For <i>Swathine</i>",
    envelopeRevealBody: "From ordinary MBA days to December 20, 2026 — here is what I never said.",
    envelopeCta: "Open the letter"
  },
  // Populate idleVideo / transitionVideo paths as you add .mp4 files to dist/assets/video/
  scenes: [
    {
      id: "falcon-lake",
      label: "A quiet sky",
      title: "Above the <i>Moonlit Lake</i>",
      body: "There is a story that waited for the right sky to unfold.",
      hint: "Touch the falcon to begin",
      cta: "Follow the falcon",
      hotspot: { x: 50, y: 42, label: "Touch the falcon" },
      idleVideo: null,
      transitionVideo: null,
      poster: "9a.webp",
      particles: "stardust"
    },
    {
      id: "golden-feather-college",
      label: "S.A. Engineering College · MBA",
      title: "Where We <i>Started</i>",
      body: "Ordinary MBA days at S.A. Engineering College — before I ever knew what my heart would one day feel.",
      hint: "Touch the golden feather",
      cta: "Follow the feather",
      hotspot: { x: 52, y: 46, label: "Touch the golden feather" },
      idleVideo: null,
      transitionVideo: null,
      poster: "f6.webp",
      particles: "gold"
    },
    {
      id: "december-20-freeze",
      label: "December 20, 2026",
      title: "The Moment <i>Time Froze</i>",
      body: "On December 20, 2026, everything stopped — and for the very first time, I realized I was falling for you.",
      hint: "Tap to unfreeze the moment",
      cta: "Feel the shift",
      hotspot: { x: 50, y: 48, label: "Unfreeze the moment" },
      idleVideo: null,
      transitionVideo: null,
      poster: "9a.webp",
      particles: "freeze"
    },
    {
      id: "feather-to-rose",
      label: "A quiet transformation",
      title: "From Feather <i>to Rose</i>",
      body: "A single golden feather drifted down — and turned into something I could no longer keep silent.",
      hint: "Touch the rose",
      cta: "Watch it bloom",
      hotspot: { x: 50, y: 48, label: "Touch the rose" },
      idleVideo: null,
      transitionVideo: null,
      poster: "phone.webp",
      particles: "petals"
    },
    {
      id: "memory-reveal",
      label: "Swathine",
      title: "In Every <i>Detail</i>",
      body: "Since December 20, 2026, every quiet thought has found its way back to you.",
      hint: "Tap to reveal the letter",
      cta: "Read my heart",
      hotspot: { x: 50, y: 45, label: "Reveal memory" },
      idleVideo: null,
      transitionVideo: null,
      poster: "9a.webp",
      particles: "gold"
    },
    {
      id: "handwritten-letter",
      label: "From Balaji Ravi",
      title: "Words Written <i>for You</i>",
      body: "",
      hint: "Tap when you have finished reading",
      cta: "Continue",
      hotspot: { x: 50, y: 50, label: "Turn the letter" },
      idleVideo: null,
      transitionVideo: null,
      poster: "phone.webp",
      particles: "stardust"
    },
    {
      id: "confession-proposal",
      label: "December 20, 2026 · Today",
      title: "I Love You, <i>Swathine</i>",
      body: "Swathine, would you give us a chance?",
      hint: "Choose from your heart",
      cta: "",
      hotspot: null,
      idleVideo: null,
      transitionVideo: null,
      poster: "9a.webp",
      particles: "gold"
    },
    {
      id: "acceptance-celebration",
      label: "Balaji Ravi & Swathine",
      title: "A Beautiful <i>Beginning</i>",
      body: "December 20, 2026 — The day my heart found its sky.",
      hint: "",
      cta: "Save a keepsake",
      hotspot: null,
      idleVideo: null,
      transitionVideo: null,
      poster: "phone.webp",
      particles: "celebration"
    }
  ]
};
