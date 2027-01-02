export const STORY_SCENES = [
  {
    id: 1,
    slug: "golden-sky",
    title: "Balaji’s Story",
    implemented: true,
    assets: [],
    dialogues: []
  },
  {
    id: 2,
    slug: "saec-entrance",
    title: "S.A. Engineering College",
    subtitle: "MBA · 2021–2023",
    implemented: true,
    assets: ["../assets/story/bg_saec_gate.jpg"],
    dialogues: [
      {
        speaker: "Ravi",
        text: "S.A. Engineering College… ellam inga dhaan aarambichuchu."
      }
    ]
  },
  {
    id: 3,
    slug: "classrooms-and-food-street",
    title: "Adjacent Classrooms & Food Street",
    implemented: true,
    assets: [
      "../assets/story/bg_classroom_corridor.jpg",
      "../assets/story/bg_food_street.jpg",
      "../assets/Ravi-Website/ravi-college.png",
      "../assets/Swathine-Website/swathine-formal.webp"
    ],
    dialogues: [
      {
        speaker: "Ravi",
        text: "Pakkatthu classroom-la dhaan irundhom… aana appo just hi-bye friends dhaan.",
        beat: "corridor-ravi"
      },
      {
        speaker: "Swathine",
        text: "Evening food street-la saapda polama?",
        beat: "corridor-swathine"
      },
      {
        speaker: "Swathine",
        text: "Intha tea-yum snacks-um illama college evening mudiyadhe!",
        beat: "food-street"
      },
      {
        speaker: "Ravi",
        text: "Appo dhaan ellam romba simple-a, happy-a irundhuchu.",
        beat: "food-street-end"
      }
    ]
  },
  {
    id: 4,
    slug: "ambattur-rakki-theatre",
    title: "Ambattur Rakki Theatre",
    implemented: true,
    assets: ["../assets/story/bg_rakki_theatre.jpg"],
    dialogues: [
      {
        speaker: "Ravi",
        text: "Ambattur Rakki Theatre… 5 friends-oda full vibe!",
        beat: "theatre-arrive"
      },
      {
        speaker: "Swathine",
        text: "Class mudinju straight-a movie-ku vandha days ellam marakkave mudiyadhu.",
        beat: "theatre-hold"
      }
    ]
  },
  { id: 5, slug: "vaishnavi-birthday-gift", title: "March 3, 2024 — Red Hills Mall", implemented: false, assets: ["../assets/story/bg_mall_giftshop.jpg"], dialogues: [] },
  { id: 6, slug: "sivan-temple", title: "May 5, 2024 — Thamaraipakkam Sivan Temple", implemented: false, assets: ["../assets/story/bg_sivan_temple.jpg"], dialogues: [] },
  { id: 7, slug: "naane-varuvean", title: "Shopping Mall & Naane Varuvean", implemented: false, assets: ["../assets/story/bg_cinema_hall.jpg"], dialogues: [] },
  { id: 8, slug: "dominos-pizza", title: "Domino’s Onion Pizza", implemented: false, assets: [], dialogues: [{ speaker: "Swathine", text: "Idhu nallave illa, vera vaangiralaama?" }] },
  { id: 9, slug: "karupatti-coffee", title: "Outside the Mall — Karupatti Coffee", implemented: false, assets: [], dialogues: [] },
  {
    id: 10,
    slug: "instagram-manali",
    title: "Instagram & Manali Story",
    implemented: false,
    assets: ["../assets/story/bg_manali_story.jpg"],
    dialogues: [{ speaker: "Swathine", text: "Enna naan dhaan message pannanuma?" }]
  },
  { id: 11, slug: "dec-19-birthday", title: "December 19, 2026 — 26th Birthday", implemented: false, assets: [], dialogues: [] },
  {
    id: 12,
    slug: "dec-20-call",
    title: "December 20, 2026 — Incoming Call",
    implemented: false,
    assets: [],
    dialogues: [
      { speaker: "Swathine", text: "Enna panra? Saaptiya?" },
      { speaker: "Swathine", text: "Naan inga Thiruninravur kovil-la irukken." },
      { speaker: "Swathine", text: "Appavum thambiyum irumudi vaangi Sabarimala poraanga." },
      { speaker: "Swathine", text: "Nee indha ooru dhaane, unnaala vara mudiyuma? Variya?" },
      { speaker: "Ravi", text: "Seri, varen." }
    ]
  },
  {
    id: 13,
    slug: "thiruninravur-temple",
    title: "Thiruninravur Temple Meeting",
    implemented: false,
    assets: ["../assets/story/bg_thiruninravur_temple.jpg"],
    dialogues: [
      { speaker: "Swathine", text: "Nee Vellore polaya?" },
      { speaker: "Swathine", text: "Enna ivlo height-ah valandhutta?" },
      { speaker: "Ravi", text: "Naan indha height-la dhaan irukken." },
      { speaker: "Ravi", text: "Nethu enakku birthday." },
      { speaker: "Swathine", text: "Aiyayo sorry, enakku theriyaadhu. Romba guilt-ah feel aagudhu." }
    ]
  },
  { id: 14, slug: "road-crossing", title: "Road Crossing", implemented: false, assets: ["../assets/story/hero_hand_hold.jpg"], dialogues: [] },
  { id: 15, slug: "perambur-srinivasa", title: "Perambur Srinivasa PS4", implemented: false, assets: [], dialogues: [] },
  {
    id: 16,
    slug: "messages-and-silence",
    title: "Thanks & Silence",
    implemented: false,
    assets: [],
    dialogues: [
      { speaker: "Swathine", text: "Thanks for coming, Ravi." },
      { speaker: "Swathine", text: "Aiyayo sorry, birthday theriyaama pochu… romba guilt-ah irukku." }
    ]
  },
  { id: 17, slug: "moonlit-lake", title: "Moonlit Lake Realisation", implemented: false, assets: [], dialogues: [] },
  {
    id: 18,
    slug: "proposal",
    title: "The Proposal",
    implemented: false,
    assets: [],
    dialogues: [
      { speaker: "Ravi", text: "Business-kaaga evlo risk venumnaalum eduppen. Ippo unakkaagavum evlo risk venumnaalum eduppen." },
      { speaker: "Ravi", text: "Annaikku nee en kaiya pidichu road cross panna…" },
      { speaker: "Ravi", text: "Annaikku nee enna ketta… Variya?" },
      { speaker: "Ravi", text: "Ippo naan kekkuren… Swathine, life long en kooda variya?" }
    ]
  }
];

