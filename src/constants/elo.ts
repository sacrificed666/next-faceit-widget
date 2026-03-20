/** [accent color, min ELO, max ELO (optional for level 10+)] */
export const ELO_DISTRIBUTION: (string | number)[][] = [
  ["#eee", 100, 500],
  ["#1CE400", 501, 750],
  ["#1CE400", 751, 900],
  ["#FFC800", 901, 1050],
  ["#FFC800", 1051, 1200],
  ["#FFC800", 1201, 1350],
  ["#FFC800", 1351, 1530],
  ["#FF6309", 1531, 1750],
  ["#FF6309", 1750, 2000],
  ["#FE1F00", 2001], // Level 10
  ["#e80128", 2001], // Challenger
  ["#d9a441", 2001], // Challenger #1
  ["#c7d0d5", 2001], // Challenger #2
  ["#bf7145", 2001], // Challenger #3
];

export const CHALLENGER_THRESHOLD = 1000;
