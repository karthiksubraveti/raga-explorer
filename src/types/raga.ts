export type SwaraId =
  | 'S'
  | 'R1'
  | 'R2'
  | 'R3'
  | 'G1'
  | 'G2'
  | 'G3'
  | 'M1'
  | 'M2'
  | 'P'
  | 'D1'
  | 'D2'
  | 'D3'
  | 'N1'
  | 'N2'
  | 'N3';

export type RagaKind = 'melakartha' | 'janya';

export interface ChakraInfo {
  index: number; // 1..12
  name: string;
  sanskritMeaning: string;
  madhyama: 'M1' | 'M2';
  purvanga: [SwaraId, SwaraId]; // [R, G]
  range: [number, number];
}

export interface CarnaticComposition {
  title: string;
  composer: string;
  tala?: string;
  type?: 'Kriti' | 'Varnam' | 'Geetham' | 'Tillana' | 'Padam' | 'Devarnama';
}

export interface Raga {
  id: string;
  name: string;
  alternateNames?: string[];
  kind: RagaKind;
  melakarthaNumber: number; // 1..72 (self for melakartha, parent for janya)
  chakraIndex: number; // 1..12
  chakraName: string;
  arohanam: string[];
  avarohanam: string[];
  swaras: SwaraId[];
  pitchClasses: number[]; // 0..11
  isVivadi: boolean;
  isVakra: boolean;
  isBhashanga: boolean;
  anyaSwaras?: SwaraId[];
  scalePattern: string;
  mood?: string;
  hindustaniEquivalent?: string;
  timeOfDay?: string;
  description?: string;
}

export type SongLanguage =
  | 'Tamil'
  | 'Telugu'
  | 'Hindi'
  | 'Malayalam'
  | 'Kannada'
  | 'Other';

export interface MovieSong {
  id: string;
  title: string;
  movie: string;
  year?: number;
  language: SongLanguage;
  composer: string;
  singers?: string;
  ragaIds: string[];
  youtubeUrl: string;
  youtubeVideoId?: string;
  spotifyUrl?: string;
  spotifyTrackId?: string;
  notes?: string;
  isUserAdded?: boolean;
  createdAt?: string;
}
