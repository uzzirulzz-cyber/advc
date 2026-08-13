// PS1 NEXUS - Data definitions
// Iconic PS1-era games, memory card saves, and audio tracks

export interface Game {
  id: string;
  title: string;
  publisher: string;
  year: number;
  genre: string;
  rating: number; // out of 5
  players: string;
  blocks: number; // memory card blocks
  accent: "cyan" | "gold" | "magenta" | "green";
  description: string;
  coverGradient: string;
  coverIcon: string; // emoji-style marker for variety
  featured?: boolean;
}

export const games: Game[] = [
  {
    id: "ff7",
    title: "Final Fantasy VII",
    publisher: "Square Enix",
    year: 1997,
    genre: "RPG",
    rating: 5,
    players: "1 Player",
    blocks: 1,
    accent: "cyan",
    description: "A legendary RPG following Cloud Strife and the eco-group Avalanche as they battle the Shinra Electric Power Company and the silver-haired antagonist Sephiroth across a dying planet.",
    coverGradient: "from-cyan-500/40 via-blue-700/30 to-slate-900/50",
    coverIcon: "FF7",
    featured: true,
  },
  {
    id: "mgs",
    title: "Metal Gear Solid",
    publisher: "Konami",
    year: 1998,
    genre: "Stealth Action",
    rating: 5,
    players: "1 Player",
    blocks: 1,
    accent: "gold",
    description: "Infiltrate a nuclear weapons disposal facility as Solid Snake in this cinematic stealth action masterpiece that defined the genre.",
    coverGradient: "from-amber-500/40 via-orange-700/30 to-slate-900/50",
    coverIcon: "MGS",
    featured: true,
  },
  {
    id: "sotn",
    title: "Castlevania: SOTN",
    publisher: "Konami",
    year: 1997,
    genre: "Metroidvania",
    rating: 5,
    players: "1 Player",
    blocks: 1,
    accent: "magenta",
    description: "Explore Dracula's castle as Alucard in this foundational Metroidvania featuring RPG progression and a symphonic soundtrack.",
    coverGradient: "from-fuchsia-500/40 via-purple-700/30 to-slate-900/50",
    coverIcon: "SOTN",
    featured: true,
  },
  {
    id: "gte",
    title: "Gran Turismo",
    publisher: "Sony CE",
    year: 1997,
    genre: "Racing Sim",
    rating: 5,
    players: "1-2 Players",
    blocks: 5,
    accent: "green",
    description: "The Real Driving Simulator. Race and tune over 140 licensed cars across detailed real-world circuits.",
    coverGradient: "from-emerald-500/40 via-teal-700/30 to-slate-900/50",
    coverIcon: "GT",
  },
  {
    id: "crash",
    title: "Crash Bandicoot",
    publisher: "Sony CE",
    year: 1996,
    genre: "Platformer",
    rating: 4,
    players: "1 Player",
    blocks: 1,
    accent: "gold",
    description: "Spin, jump, and wumpa through tropical islands in this iconic 3D platformer that became the PS1's mascot.",
    coverGradient: "from-orange-500/40 via-amber-700/30 to-slate-900/50",
    coverIcon: "CB",
  },
  {
    id: "spyro",
    title: "Spyro the Dragon",
    publisher: "Insomniac",
    year: 1998,
    genre: "Platformer",
    rating: 4,
    players: "1 Player",
    blocks: 1,
    accent: "magenta",
    description: "Glide, charge, and breathe fire across the dragon kingdoms in this colorful collectathon adventure.",
    coverGradient: "from-pink-500/40 via-fuchsia-700/30 to-slate-900/50",
    coverIcon: "SP",
  },
  {
    id: "tekken3",
    title: "Tekken 3",
    publisher: "Namco",
    year: 1998,
    genre: "Fighting",
    rating: 5,
    players: "1-2 Players",
    blocks: 1,
    accent: "gold",
    description: "The King of Iron Fist Tournament returns with a roster of 23 fighters and the legendary Tekken Force mode.",
    coverGradient: "from-yellow-500/40 via-amber-700/30 to-slate-900/50",
    coverIcon: "T3",
  },
  {
    id: "re2",
    title: "Resident Evil 2",
    publisher: "Capcom",
    year: 1998,
    genre: "Survival Horror",
    rating: 5,
    players: "1 Player",
    blocks: 1,
    accent: "green",
    description: "Survive the Raccoon City outbreak as Leon and Claire in this genre-defining survival horror classic.",
    coverGradient: "from-lime-500/40 via-green-700/30 to-slate-900/50",
    coverIcon: "RE2",
  },
  {
    id: "thps",
    title: "Tony Hawk's Pro Skater",
    publisher: "Activision",
    year: 1999,
    genre: "Sports",
    rating: 5,
    players: "1-2 Players",
    blocks: 1,
    accent: "cyan",
    description: "Pull off insane combos and graffiti-skate through urban environments with a roster of pro skaters.",
    coverGradient: "from-cyan-500/40 via-sky-700/30 to-slate-900/50",
    coverIcon: "THPS",
  },
  {
    id: "sfr",
    title: "Street Fighter Alpha 3",
    publisher: "Capcom",
    year: 1998,
    genre: "Fighting",
    rating: 5,
    players: "1-2 Players",
    blocks: 1,
    accent: "gold",
    description: "The definitive 2D fighter with a roster of 34 world warriors and three distinct ISMs to master.",
    coverGradient: "from-amber-500/40 via-red-700/30 to-slate-900/50",
    coverIcon: "SFA3",
  },
  {
    id: "medievil",
    title: "MediEvil",
    publisher: "Sony CE",
    year: 1998,
    genre: "Action Adventure",
    rating: 4,
    players: "1 Player",
    blocks: 1,
    accent: "green",
    description: "Rise from the grave as Sir Daniel Fortesque and save Gallowmere from the evil sorcerer Zarok.",
    coverGradient: "from-emerald-500/40 via-green-800/30 to-slate-900/50",
    coverIcon: "MD",
  },
  {
    id: "wipeout",
    title: "WipEout 3",
    publisher: "Sony CE",
    year: 1999,
    genre: "Anti-Gravity Racing",
    rating: 5,
    players: "1-8 Players",
    blocks: 2,
    accent: "magenta",
    description: "Anti-gravity racing at 450 km/h with a legendary electronic soundtrack from the 2090s F7200 league.",
    coverGradient: "from-fuchsia-500/40 via-purple-700/30 to-slate-900/50",
    coverIcon: "W3",
  },
];

export interface SaveBlock {
  index: number;
  status: "empty" | "filled" | "corrupted";
  game?: string;
  title?: string;
  size?: number; // blocks consumed
  date?: string;
}

export const memoryCard: SaveBlock[] = Array.from({ length: 15 }, (_, i) => {
  const data: Partial<SaveBlock>[] = [
    { game: "FF7", title: "Disc 1 - Midgar", size: 1, date: "1997-09-07" },
    { game: "FF7", title: "Disc 2 - Whirlwind", size: 1, date: "1997-09-12" },
    { game: "MGS", title: "Shadow Moses", size: 1, date: "1998-10-21" },
    { game: "SOTN", title: "Alucard - Inverted", size: 1, date: "1997-10-02" },
    { status: "corrupted", game: "???", title: "CORRUPT DATA", size: 1, date: "—" },
    { game: "GT", title: "License S", size: 1, date: "1997-12-15" },
    { game: "GT", title: "Garage Tuned", size: 1, date: "1998-01-04" },
    { game: "RE2", title: "Leon B", size: 1, date: "1998-02-11" },
    { game: "THPS", title: "Career 100%", size: 1, date: "1999-09-09" },
    { game: "Tek3", title: "Time Attack", size: 1, date: "1998-04-22" },
    { status: "empty" },
    { status: "empty" },
    { status: "empty" },
    { status: "empty" },
    { status: "empty" },
  ];
  const entry = data[i] || { status: "empty" };
  return {
    index: i + 1,
    status: entry.status || (entry.game ? "filled" : "empty"),
    game: entry.game,
    title: entry.title,
    size: entry.size,
    date: entry.date,
  };
});

export interface Track {
  id: string;
  title: string;
  artist: string;
  duration: string;
  genre: string;
  bpm: number;
}

export const tracks: Track[] = [
  { id: "t1", title: "One-Winged Angel", artist: "Nobuo Uematsu", duration: "07:18", genre: "Symphonic Rock", bpm: 144 },
  { id: "t2", title: "Encounter", artist: "Metal Gear Solid OST", duration: "02:35", genre: "Cinematic", bpm: 96 },
  { id: "t3", title: "Lost Painting", artist: "Castlevania SOTN", duration: "03:12", genre: "Symphonic", bpm: 72 },
  { id: "t4", title: "Chemical Plant", artist: "WipEout 3", duration: "04:48", genre: "Electronic", bpm: 138 },
  { id: "t5", title: "Moon Over the Castle", artist: "Gran Turismo", duration: "03:42", genre: "Rock", bpm: 120 },
  { id: "t6", title: "Police Station", artist: "Resident Evil 2", duration: "02:18", genre: "Ambient Horror", bpm: 80 },
];

export interface SystemStat {
  label: string;
  value: number;
  max: number;
  unit: string;
  color: "cyan" | "gold" | "magenta" | "green";
}

export const systemStats: SystemStat[] = [
  { label: "CPU Load", value: 34, max: 100, unit: "%", color: "cyan" },
  { label: "VRAM Usage", value: 1.8, max: 2, unit: "MB", color: "gold" },
  { label: "Disc Speed", value: 2, max: 2, unit: "x", color: "green" },
  { label: "Memory Free", value: 1.2, max: 2, unit: "MB", color: "magenta" },
];

export const bootSequence = [
  "Sony Computer Entertainment Inc.",
  "Initializing CPU - R3000A @ 33.8688 MHz",
  "Loading GPU - 360,000 polygons/sec",
  "Mounting CD-ROM drive...",
  "Checking memory cards... [OK]",
  "Loading BIOS v4.1 ...",
  "Verifying disc authenticity...",
  "Booting PlayStation OS",
];
