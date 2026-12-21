import React from 'react';
import type { StaffNote } from '../utils/westernTheory';

interface StaffDisplayProps {
  clef: 'treble' | 'bass';
  note: StaffNote;
}

// Diatonic step reference: C4 = 28
// Treble staff lines (bottom to top): E4(30), G4(32), B4(34), D5(36), F5(38)
// Bass staff lines (bottom to top): G2(18), B2(20), D3(22), F3(24), A3(26)
export const StaffDisplay: React.FC<StaffDisplayProps> = ({ clef, note }) => {
  const bottomLineStep = clef === 'treble' ? 30 : 18;
  const topLineStep = bottomLineStep + 8;

  // Each diatonic step = 7px vertically; bottom line y = 116
  const bottomLineY = 116;
  const stepPx = 7;
  const noteY = bottomLineY - (note.diatonicStep - bottomLineStep) * stepPx;

  const staffLines = [0, 2, 4, 6, 8].map((offset) => bottomLineY - offset * stepPx);

  // Ledger lines above or below the 5-line staff
  const ledgerLinesY: number[] = [];
  if (note.diatonicStep < bottomLineStep) {
    for (let s = bottomLineStep - 2; s >= note.diatonicStep; s -= 2) {
      ledgerLinesY.push(bottomLineY - (s - bottomLineStep) * stepPx);
    }
  } else if (note.diatonicStep > topLineStep) {
    for (let s = topLineStep + 2; s <= note.diatonicStep; s += 2) {
      ledgerLinesY.push(bottomLineY - (s - bottomLineStep) * stepPx);
    }
  }

  const middleLineStep = bottomLineStep + 4;
  const stemDown = note.diatonicStep >= middleLineStep;
  const noteX = 165;

  return (
    <div className="flex justify-center">
      <svg
        viewBox="0 0 280 164"
        className="h-40 w-full max-w-xs select-none rounded-xl border border-zinc-200/80 bg-white"
        role="img"
        aria-label={`${clef} clef musical staff`}
      >
        {/* 5 Staff Lines */}
        {staffLines.map((y) => (
          <line
            key={y}
            x1="20"
            y1={y}
            x2="260"
            y2={y}
            stroke="#D4D4D8"
            strokeWidth="1.5"
          />
        ))}

        {/* Clef Glyph */}
        <text
          x="32"
          y={clef === 'treble' ? 114 : 96}
          fontSize={clef === 'treble' ? '64' : '50'}
          fill="#27272A"
          fontFamily="serif"
        >
          {clef === 'treble' ? '𝄞' : '𝄢'}
        </text>

        {/* Ledger Lines */}
        {ledgerLinesY.map((ly) => (
          <line
            key={ly}
            x1={noteX - 16}
            y1={ly}
            x2={noteX + 16}
            y2={ly}
            stroke="#52525B"
            strokeWidth="1.6"
          />
        ))}

        {/* Accidental */}
        {note.accidental && (
          <text
            x={noteX - 22}
            y={noteY + 6}
            fontSize="20"
            fontWeight="600"
            fill="#B44329"
          >
            {note.accidental === '#' ? '♯' : '♭'}
          </text>
        )}

        {/* Note Head */}
        <ellipse
          cx={noteX}
          cy={noteY}
          rx="8.5"
          ry="6"
          transform={`rotate(-18 ${noteX} ${noteY})`}
          fill="#18181B"
        />

        {/* Note Stem */}
        <line
          x1={stemDown ? noteX - 7.5 : noteX + 7.5}
          y1={noteY}
          x2={stemDown ? noteX - 7.5 : noteX + 7.5}
          y2={stemDown ? noteY + 38 : noteY - 38}
          stroke="#18181B"
          strokeWidth="1.8"
        />
      </svg>
    </div>
  );
};
