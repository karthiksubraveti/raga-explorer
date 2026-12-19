import type { ChakraInfo, Raga, SwaraId } from '../types/raga';
import { extractPitchClasses } from '../utils/musicTheory';

export const CHAKRAS: ChakraInfo[] = [
  { index: 1, name: 'Indu', sanskritMeaning: 'Moon (1)', madhyama: 'M1', purvanga: ['R1', 'G1'], range: [1, 6] },
  { index: 2, name: 'Netra', sanskritMeaning: 'Eyes (2)', madhyama: 'M1', purvanga: ['R1', 'G2'], range: [7, 12] },
  { index: 3, name: 'Agni', sanskritMeaning: 'Sacred Fires (3)', madhyama: 'M1', purvanga: ['R1', 'G3'], range: [13, 18] },
  { index: 4, name: 'Veda', sanskritMeaning: 'Vedas (4)', madhyama: 'M1', purvanga: ['R2', 'G2'], range: [19, 24] },
  { index: 5, name: 'Bana', sanskritMeaning: 'Arrows of Manmatha (5)', madhyama: 'M1', purvanga: ['R2', 'G3'], range: [25, 30] },
  { index: 6, name: 'Rutu', sanskritMeaning: 'Seasons (6)', madhyama: 'M1', purvanga: ['R3', 'G3'], range: [31, 36] },
  { index: 7, name: 'Rishi', sanskritMeaning: 'Sages (7)', madhyama: 'M2', purvanga: ['R1', 'G1'], range: [37, 42] },
  { index: 8, name: 'Vasu', sanskritMeaning: 'Vasus (8)', madhyama: 'M2', purvanga: ['R1', 'G2'], range: [43, 48] },
  { index: 9, name: 'Brahma', sanskritMeaning: 'Brahmas (9)', madhyama: 'M2', purvanga: ['R1', 'G3'], range: [49, 54] },
  { index: 10, name: 'Disi', sanskritMeaning: 'Directions (10)', madhyama: 'M2', purvanga: ['R2', 'G2'], range: [55, 60] },
  { index: 11, name: 'Rudra', sanskritMeaning: 'Rudras (11)', madhyama: 'M2', purvanga: ['R2', 'G3'], range: [61, 66] },
  { index: 12, name: 'Aditya', sanskritMeaning: 'Adityas / Suns (12)', madhyama: 'M2', purvanga: ['R3', 'G3'], range: [67, 72] },
];

const UTTARANGA_PAIRS: [SwaraId, SwaraId][] = [
  ['D1', 'N1'], // 1: Pa
  ['D1', 'N2'], // 2: Sri
  ['D1', 'N3'], // 3: Go
  ['D2', 'N2'], // 4: Bhu
  ['D2', 'N3'], // 5: Ma
  ['D3', 'N3'], // 6: Sha
];

interface MelakarthaSeed {
  num: number;
  id: string;
  name: string;
  alternateNames?: string[];
  mood?: string;
  hindustaniEquivalent?: string;
  timeOfDay?: string;
  description?: string;
}

const MELAKARTHA_SEEDS: MelakarthaSeed[] = [
  // Chakra 1: Indu (M1, R1, G1)
  { num: 1, id: 'kanakangi', name: 'Kanakangi', mood: 'Austere, archaic, resonant', description: 'First Melakartha; a Vivadi scale opening the 72-mela system.' },
  { num: 2, id: 'ratnangi', name: 'Ratnangi', mood: 'Contemplative, intense', description: 'Second Melakartha in Indu Chakra; parent of Revati.' },
  { num: 3, id: 'ganamurti', name: 'Ganamurti', mood: 'Devotional, poignant', description: 'Third Melakartha; celebrated by Tyagaraja’s kriti Ganamurte.' },
  { num: 4, id: 'vanaspati', name: 'Vanaspati', mood: 'Quiet, reflective', description: 'Fourth Melakartha in Indu Chakra.' },
  { num: 5, id: 'manavati', name: 'Manavati', mood: 'Plaintive, scholarly', description: 'Fifth Melakartha in Indu Chakra.' },
  { num: 6, id: 'tanarupi', name: 'Tanarupi', mood: 'Rare, angular', description: 'Sixth Melakartha closing the Indu Chakra.' },

  // Chakra 2: Netra (M1, R1, G2)
  { num: 7, id: 'senavati', name: 'Senavati', mood: 'Solemn, restrained', description: 'First Melakartha of Netra Chakra.' },
  { num: 8, id: 'hanumatodi', name: 'Hanumatodi', alternateNames: ['Todi'], mood: 'Deeply devotional, majestic, pathos', hindustaniEquivalent: 'Bhairavi Thaat', timeOfDay: 'Morning / All times', description: 'One of the grandest Carnatic ragas, brimming with gamakas and emotional depth.' },
  { num: 9, id: 'dhenuka', name: 'Dhenuka', mood: 'Pensive, yearning, melancholic', description: 'Beloved for its poignant contrast between R1/G2 and the bright Kakali Nishadam (N3).' },
  { num: 10, id: 'natakapriya', name: 'Natakapriya', mood: 'Graceful, mellow, dramatic', description: 'Melodious Netra Chakra raga balancing komal purvanga with D2 and N2.' },
  { num: 11, id: 'kokilapriya', name: 'Kokilapriya', mood: 'Sweet, expressive', description: 'Eleventh Melakartha featuring the rare combination of R1, G2 with D2, N3.' },
  { num: 12, id: 'rupavati', name: 'Rupavati', mood: 'Delicate, vivadi', description: 'Twelfth Melakartha closing Netra Chakra.' },

  // Chakra 3: Agni (M1, R1, G3)
  { num: 13, id: 'gayakapriya', name: 'Gayakapriya', mood: 'Introspective, rare', description: 'First Melakartha of Agni Chakra.' },
  { num: 14, id: 'vakulabharanam', name: 'Vakulabharanam', mood: 'Soothing, wistful, earthy', hindustaniEquivalent: 'Basant Mukhari', timeOfDay: 'Morning', description: 'Rich folk and devotional resonance; corresponds to the Phrygian dominant mode.' },
  { num: 15, id: 'mayamalavagowla', name: 'Mayamalavagowla', mood: 'Auspicious, serene, majestic', hindustaniEquivalent: 'Bhairav Thaat', timeOfDay: 'Dawn / Morning', description: 'The foundational teaching raga of Carnatic music, symmetrical with rich devotional gravity.' },
  { num: 16, id: 'chakravakam', name: 'Chakravakam', mood: 'Compassionate, soulful, longing', hindustaniEquivalent: 'Ahir Bhairav', timeOfDay: 'Morning', description: 'Enormously expressive in both classical concerts and South Indian film melodies.' },
  { num: 17, id: 'suryakantam', name: 'Suryakantam', mood: 'Radiant, uplifting, luminous', hindustaniEquivalent: 'Bhairav Bahar / Supradhwani', timeOfDay: 'Morning', description: 'Bright dawn raga and parent of the beloved Vasantha.' },
  { num: 18, id: 'hatakambari', name: 'Hatakambari', mood: 'Ornate, vivadi', description: 'Eighteenth Melakartha closing Agni Chakra.' },

  // Chakra 4: Veda (M1, R2, G2)
  { num: 19, id: 'jhankaradhwani', name: 'Jhankaradhwani', mood: 'Resonant, contemplative', description: 'First Melakartha of Veda Chakra.' },
  { num: 20, id: 'natabhairavi', name: 'Natabhairavi', mood: 'Soulful, tender, nocturnal', hindustaniEquivalent: 'Asavari Thaat (Natural Minor)', timeOfDay: 'Evening / Night', description: 'Equivalent to the Western natural minor scale; parent to Hindolam, Bhairavi, and Saramati.' },
  { num: 21, id: 'keeravani', name: 'Keeravani', mood: 'Passionate, haunting, poignant', hindustaniEquivalent: 'Kirwani (Harmonic Minor)', timeOfDay: 'Night', description: 'One of the most iconic ragas in Carnatic and Tamil/Telugu film music; matches the harmonic minor scale.' },
  { num: 22, id: 'kharaharapriya', name: 'Kharaharapriya', mood: 'Balanced, devotional, grand', hindustaniEquivalent: 'Kafi Thaat (Dorian Mode)', timeOfDay: 'All times', description: 'Powerhouse Melakartha with a vast family of janyas including Abheri, Madhyamavati, and Shivaranjani.' },
  { num: 23, id: 'gourimanohari', name: 'Gourimanohari', mood: 'Gentle, romantic, serene', hindustaniEquivalent: 'Patdeep / Melodic Minor', timeOfDay: 'Evening', description: 'Matches the ascending Western melodic minor; beloved in Ilaiyaraaja and classical compositions.' },
  { num: 24, id: 'varunapriya', name: 'Varunapriya', mood: 'Flowing, rare', description: 'Twenty-fourth Melakartha closing Veda Chakra.' },

  // Chakra 5: Bana (M1, R2, G3)
  { num: 25, id: 'mararanjani', name: 'Mararanjani', mood: 'Subtle, vivadi', description: 'First Melakartha of Bana Chakra.' },
  { num: 26, id: 'charukesi', name: 'Charukesi', mood: 'Bittersweet, tender, emotive', hindustaniEquivalent: 'Charukeshi', timeOfDay: 'Evening / Morning', description: 'Blends a bright major purvanga with a yearning minor uttaranga (D1, N2).' },
  { num: 27, id: 'sarasangi', name: 'Sarasangi', mood: 'Dramatic, sweet, lyrical', hindustaniEquivalent: 'Nat Bhairav (close)', description: 'Harmonic major scale; combines bright G3 and N3 with soulful D1.' },
  { num: 28, id: 'harikambhoji', name: 'Harikambhoji', mood: 'Joyful, expansive, pastoral', hindustaniEquivalent: 'Khamaj Thaat (Mixolydian)', timeOfDay: 'Night', description: 'One of the most prolific parent ragas — source of Mohanam, Kambhoji, Khamas, Sahana, and Desh.' },
  { num: 29, id: 'dheerasankarabharanam', name: 'Dheerasankarabharanam', alternateNames: ['Sankarabharanam', 'Shankarabharanam'], mood: 'Majestic, auspicious, bright', hindustaniEquivalent: 'Bilawal Thaat (Major Scale)', timeOfDay: 'Evening / All times', description: 'The Carnatic equivalent of the Western major scale; parent to Hamsadhwani, Bilahari, Arabhi, and Kadanakutuhalam.' },
  { num: 30, id: 'naganandini', name: 'Naganandini', mood: 'Regal, vivadi', description: 'Thirtieth Melakartha closing Bana Chakra.' },

  // Chakra 6: Rutu (M1, R3, G3)
  { num: 31, id: 'yagapriya', name: 'Yagapriya', mood: 'Ceremonial, vivadi', description: 'First Melakartha of Rutu Chakra.' },
  { num: 32, id: 'ragavardhini', name: 'Ragavardhini', mood: 'Bold, expressive', description: 'Thirty-second Melakartha in Rutu Chakra.' },
  { num: 33, id: 'gangeyabhushani', name: 'Gangeyabhushani', mood: 'Stately, bright', description: 'Thirty-third Melakartha in Rutu Chakra.' },
  { num: 34, id: 'vagadheeswari', name: 'Vagadheeswari', mood: 'Eloquent, energetic', description: 'Popular vivadi Melakartha celebrated in classical kritis and inventive film compositions.' },
  { num: 35, id: 'shulini', name: 'Shulini', mood: 'Vibrant, rare', description: 'Thirty-fifth Melakartha in Rutu Chakra.' },
  { num: 36, id: 'chalanata', name: 'Chalanata', mood: 'Heroic, brisk, auspicious', description: 'Parent of the iconic concert-opening raga Nata and Gambhiranata.' },

  // Chakra 7: Rishi (M2, R1, G1)
  { num: 37, id: 'salagam', name: 'Salagam', mood: 'Intense, meditative', description: 'First Prati Madhyama (M2) Melakartha, opening Rishi Chakra.' },
  { num: 38, id: 'jalarnavam', name: 'Jalarnavam', mood: 'Deep, oceanic', description: 'Thirty-eighth Melakartha in Rishi Chakra.' },
  { num: 39, id: 'jhalavarali', name: 'Jhalavarali', mood: 'Ancient, soulful, poignant', description: 'Parent of the revered Ghana raga Varali.' },
  { num: 40, id: 'navaneetam', name: 'Navaneetam', mood: 'Soft, delicate', description: 'Fortieth Melakartha in Rishi Chakra.' },
  { num: 41, id: 'pavani', name: 'Pavani', mood: 'Pure, rare', description: 'Forty-first Melakartha in Rishi Chakra.' },
  { num: 42, id: 'raghupriya', name: 'Raghupriya', mood: 'Devotional, vivadi', description: 'Forty-second Melakartha closing Rishi Chakra.' },

  // Chakra 8: Vasu (M2, R1, G2)
  { num: 43, id: 'gavambhodi', name: 'Gavambhodi', mood: 'Weighty, vivadi', description: 'First Melakartha of Vasu Chakra.' },
  { num: 44, id: 'bhavapriya', name: 'Bhavapriya', mood: 'Yearning, contemplative', description: 'Prati Madhyama counterpart of Hanumatodi (8), rich in quiet pathos.' },
  { num: 45, id: 'shubhapantuvarali', name: 'Shubhapantuvarali', alternateNames: ['Shivapantuvarali'], mood: 'Deep pathos, devotion, awe', hindustaniEquivalent: 'Todi Thaat (Miyan ki Todi)', timeOfDay: 'Morning / Dusk', description: 'Deeply moving Prati Madhyama raga widely cherished in classical music and poignant cinema.' },
  { num: 46, id: 'shadvidhamargini', name: 'Shadvidhamargini', mood: 'Reflective, subtle', description: 'Prati Madhyama counterpart of Natakapriya (10).' },
  { num: 47, id: 'suvarnangi', name: 'Suvarnangi', mood: 'Luminous, rare', description: 'Prati Madhyama counterpart of Kokilapriya (11).' },
  { num: 48, id: 'divyamani', name: 'Divyamani', mood: 'Crystalline, vivadi', description: 'Forty-eighth Melakartha closing Vasu Chakra.' },

  // Chakra 9: Brahma (M2, R1, G3)
  { num: 49, id: 'dhavalambari', name: 'Dhavalambari', mood: 'Stark, vivadi', description: 'First Melakartha of Brahma Chakra.' },
  { num: 50, id: 'namanarayani', name: 'Namanarayani', mood: 'Serene, mystical', description: 'Prati Madhyama counterpart of Vakulabharanam (14).' },
  { num: 51, id: 'kamavardhini', name: 'Kamavardhini', alternateNames: ['Pantuvarali'], mood: 'Intense, spiritual, evocative', hindustaniEquivalent: 'Purvi Thaat', timeOfDay: 'Evening / Dusk', description: 'Prati Madhyama counterpart of Mayamalavagowla (15); a towering concert raga.' },
  { num: 52, id: 'ramapriya', name: 'Ramapriya', mood: 'Warm, graceful, devotional', hindustaniEquivalent: 'Puriya Dhanashree (close)', description: 'Prati Madhyama counterpart of Chakravakam (16).' },
  { num: 53, id: 'gamanashrama', name: 'Gamanashrama', mood: 'Dusk serenity, dignified', hindustaniEquivalent: 'Marwa Thaat', timeOfDay: 'Evening / Sunset', description: 'Parent of the great concert ragas Poorvikalyani and Hamsanandi.' },
  { num: 54, id: 'vishwambari', name: 'Vishwambari', mood: 'Sparkling, vivadi', description: 'Fifty-fourth Melakartha closing Brahma Chakra.' },

  // Chakra 10: Disi (M2, R2, G2)
  { num: 55, id: 'shamalangi', name: 'Shamalangi', mood: 'Shadowy, vivadi', description: 'First Melakartha of Disi Chakra.' },
  { num: 56, id: 'shanmukhapriya', name: 'Shanmukhapriya', mood: 'Dramatic, devotional, compelling', hindustaniEquivalent: 'Chamar / Shanmukhapriya', timeOfDay: 'Evening / Night', description: 'Prati Madhyama counterpart of Natabhairavi (20); famous for powerful emotional resonance.' },
  { num: 57, id: 'simhendramadhyamam', name: 'Simhendramadhyamam', mood: 'Majestic, passionate, haunting', hindustaniEquivalent: 'Simhendramadhyam', timeOfDay: 'Evening', description: 'Prati Madhyama counterpart of Keeravani (21); a favorite for concert ragam-tanam-pallavi and film classics.' },
  { num: 58, id: 'hemavati', name: 'Hemavati', mood: 'Noble, lyrical, soothing', description: 'Prati Madhyama counterpart of Kharaharapriya (22).' },
  { num: 59, id: 'dharmavati', name: 'Dharmavati', mood: 'Elevated, romantic, poignant', hindustaniEquivalent: 'Madhuvanti (close janya)', description: 'Prati Madhyama counterpart of Gourimanohari (23); parent of Ranjani and Madhuvanti.' },
  { num: 60, id: 'neetimati', name: 'Neetimati', mood: 'Crisp, vivadi', description: 'Sixtieth Melakartha; parent of the joyful Hamsanadam.' },

  // Chakra 11: Rudra (M2, R2, G3)
  { num: 61, id: 'kantamani', name: 'Kantamani', mood: 'Bright, vivadi', description: 'First Melakartha of Rudra Chakra.' },
  { num: 62, id: 'rishabhapriya', name: 'Rishabhapriya', mood: 'Reflective, poignant', description: 'Prati Madhyama counterpart of Charukesi (26).' },
  { num: 63, id: 'latangi', name: 'Latangi', mood: 'Sweet, expressive, yearning', description: 'Prati Madhyama counterpart of Sarasangi (27); deeply lyrical in concerts.' },
  { num: 64, id: 'vachaspati', name: 'Vachaspati', mood: 'Bright, scholarly, buoyant', hindustaniEquivalent: 'Vachaspati (Lydian Dominant)', description: 'Prati Madhyama counterpart of Harikambhoji (28); parent of Saraswati.' },
  { num: 65, id: 'mechakalyani', name: 'Mechakalyani', alternateNames: ['Kalyani'], mood: 'Auspicious, blissful, grand', hindustaniEquivalent: 'Kalyan Thaat / Yaman (Lydian)', timeOfDay: 'Evening', description: 'One of the most beloved and auspicious ragas in Indian classical and film music.' },
  { num: 66, id: 'chitrambari', name: 'Chitrambari', mood: 'Vivid, vivadi', description: 'Sixty-sixth Melakartha; often cited as parent of Amritavarshini.' },

  // Chakra 12: Aditya (M2, R3, G3)
  { num: 67, id: 'sucharitra', name: 'Sucharitra', mood: 'Incisive, vivadi', description: 'First Melakartha of Aditya Chakra.' },
  { num: 68, id: 'jyotiswarupini', name: 'Jyotiswarupini', mood: 'Radiant, vivadi', description: 'Sixty-eighth Melakartha in Aditya Chakra.' },
  { num: 69, id: 'dhatuvardani', name: 'Dhatuvardani', mood: 'Spirited, vivadi', description: 'Sixty-ninth Melakartha in Aditya Chakra.' },
  { num: 70, id: 'nasikabhushani', name: 'Nasikabhushani', mood: 'Playful, lively, vivadi', description: 'Known for Tyagaraja’s Maravairi Ramani and striking chromatic color.' },
  { num: 71, id: 'kosalam', name: 'Kosalam', mood: 'Festive, vivid', description: 'Seventy-first Melakartha in Aditya Chakra.' },
  { num: 72, id: 'rasikapriya', name: 'Rasikapriya', mood: 'Exuberant, bright, vivadi', description: 'Seventy-second and final Melakartha, completing the grand 72-mela architecture.' },
];

export const MELAKARTHA_RAGAS: Raga[] = MELAKARTHA_SEEDS.map((seed) => {
  const zeroIdx = seed.num - 1;
  const chakraIdx = Math.floor(zeroIdx / 6); // 0..11
  const posInChakra = zeroIdx % 6; // 0..5
  const chakra = CHAKRAS[chakraIdx];
  const [r, g] = chakra.purvanga;
  const [d, n] = UTTARANGA_PAIRS[posInChakra];
  const m = chakra.madhyama;

  const arohanam = ['S', r, g, m, 'P', d, n, "S'"];
  const avarohanam = ["S'", n, d, 'P', m, g, r, 'S'];
  const swaras: SwaraId[] = ['S', r, g, m, 'P', d, n];
  const pitchClasses = extractPitchClasses(swaras);

  // Vivadi melas have R1+G1, R3+G3, D1+N1, or D3+N3
  const isVivadi =
    (r === 'R1' && g === 'G1') ||
    (r === 'R3' && g === 'G3') ||
    (d === 'D1' && n === 'N1') ||
    (d === 'D3' && n === 'N3');

  return {
    id: seed.id,
    name: seed.name,
    alternateNames: seed.alternateNames,
    kind: 'melakartha',
    melakarthaNumber: seed.num,
    chakraIndex: chakra.index,
    chakraName: chakra.name,
    arohanam,
    avarohanam,
    swaras,
    pitchClasses,
    isVivadi,
    isVakra: false,
    isBhashanga: false,
    scalePattern: 'Sampoorna–Sampoorna',
    mood: seed.mood,
    hindustaniEquivalent: seed.hindustaniEquivalent,
    timeOfDay: seed.timeOfDay,
    description: seed.description,
  };
});
