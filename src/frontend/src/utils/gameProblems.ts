export interface GameQuestion {
  display: string;
  answer: number;
  tolerance: number;
}

function rand(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function choice<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function generateQuestion(level: number): GameQuestion {
  switch (level) {
    case 1: {
      const a = rand(1, 9);
      const b = rand(1, 9);
      const op = choice(["+", "-"]);
      const ans = op === "+" ? a + b : a - b;
      return { display: `${a} ${op} ${b}`, answer: ans, tolerance: 0 };
    }
    case 2: {
      const a = rand(10, 99);
      const b = rand(10, 99);
      const op = choice(["+", "-"]);
      const ans = op === "+" ? a + b : a - b;
      return { display: `${a} ${op} ${b}`, answer: ans, tolerance: 0 };
    }
    case 3: {
      const useMul = Math.random() > 0.5;
      if (useMul) {
        const a = rand(2, 9);
        const b = rand(2, 9);
        return { display: `${a} × ${b}`, answer: a * b, tolerance: 0 };
      }
      const b = rand(2, 9);
      const q = rand(2, 9);
      const a = b * q;
      return { display: `${a} ÷ ${b}`, answer: q, tolerance: 0 };
    }
    case 4: {
      const ops = choice(["+", "-", "×"]);
      const a = rand(2, 12);
      const b = rand(2, 12);
      const c = rand(2, 12);
      let ans: number;
      let display: string;
      if (ops === "+") {
        ans = a + b + c;
        display = `${a} + ${b} + ${c}`;
      } else if (ops === "-") {
        ans = a - b + c;
        display = `${a} - ${b} + ${c}`;
      } else {
        ans = a + b * c;
        display = `${a} + ${b} × ${c}`;
      }
      return { display, answer: ans, tolerance: 0 };
    }
    case 5: {
      const a = rand(-50, 50);
      const b = rand(-50, 50);
      const op = choice(["+", "-", "×"]);
      let ans: number;
      if (op === "+") ans = a + b;
      else if (op === "-") ans = a - b;
      else ans = a * b;
      return { display: `(${a}) ${op} (${b})`, answer: ans, tolerance: 0 };
    }
    case 6: {
      const a = round2(rand(1, 20) * 0.5);
      const b = round2(rand(1, 20) * 0.5);
      const op = choice(["+", "-", "×"]);
      let ans: number;
      if (op === "+") ans = round2(a + b);
      else if (op === "-") ans = round2(a - b);
      else ans = round2(a * b);
      return { display: `${a} ${op} ${b}`, answer: ans, tolerance: 0.01 };
    }
    case 7: {
      const useRoot = Math.random() > 0.5;
      if (useRoot) {
        const bases = [
          4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144, 169, 196, 225,
        ];
        const n = choice(bases);
        return { display: `√${n}`, answer: Math.sqrt(n), tolerance: 0 };
      }
      const n = rand(2, 15);
      return { display: `${n}²`, answer: n * n, tolerance: 0 };
    }
    case 8: {
      const usePercent = Math.random() > 0.5;
      if (usePercent) {
        const pcts = [10, 20, 25, 50, 75];
        const pct = choice(pcts);
        const total = rand(2, 20) * 10;
        const ans = round2((pct / 100) * total);
        return { display: `${pct}% of ${total}`, answer: ans, tolerance: 0.01 };
      }
      const base = rand(2, 8);
      const exp = rand(2, 5);
      const ans = base ** exp;
      return { display: `${base}^${exp}`, answer: ans, tolerance: 0 };
    }
    case 9: {
      const a = rand(2, 10);
      const b = rand(2, 10);
      const c = rand(2, 10);
      const d = rand(2, 10);
      const variants = [
        { display: `(${a} + ${b}) × ${c}`, answer: (a + b) * c },
        { display: `${a} × (${b} + ${c}) - ${d}`, answer: a * (b + c) - d },
        { display: `(${a} + ${b}) × (${c} - 1)`, answer: (a + b) * (c - 1) },
        { display: `${a}² - ${b} × ${c}`, answer: a * a - b * c },
      ];
      const q = choice(variants);
      return { display: q.display, answer: q.answer, tolerance: 0 };
    }
    case 10: {
      // Trig with known angles (always in DEG context for display)
      const trigKnown = [
        { display: "sin(30°)", answer: 0.5, tolerance: 0.001 },
        { display: "sin(90°)", answer: 1, tolerance: 0.001 },
        { display: "cos(0°)", answer: 1, tolerance: 0.001 },
        { display: "cos(60°)", answer: 0.5, tolerance: 0.001 },
        { display: "tan(45°)", answer: 1, tolerance: 0.001 },
        { display: "sin(30°) + cos(60°)", answer: 1, tolerance: 0.001 },
        { display: "log₁₀(100)", answer: 2, tolerance: 0.001 },
        { display: "log₁₀(1000)", answer: 3, tolerance: 0.001 },
        { display: "ln(e)", answer: 1, tolerance: 0.001 },
        { display: "2^10", answer: 1024, tolerance: 0 },
        { display: "sin(45°) × √2", answer: 1, tolerance: 0.001 },
        { display: "log₁₀(10^5)", answer: 5, tolerance: 0.001 },
      ];
      return choice(trigKnown);
    }
    default:
      return generateQuestion(1);
  }
}

export const LEVEL_CONFIG = [
  { level: 1, name: "Basics", description: "Single-digit +/−", basePoints: 10 },
  { level: 2, name: "Two-Digit", description: "Two-digit +/−", basePoints: 20 },
  {
    level: 3,
    name: "Multiply",
    description: "×/÷ single digit",
    basePoints: 30,
  },
  {
    level: 4,
    name: "Mixed",
    description: "3-number arithmetic",
    basePoints: 40,
  },
  {
    level: 5,
    name: "Negatives",
    description: "Negative numbers",
    basePoints: 50,
  },
  {
    level: 6,
    name: "Decimals",
    description: "Fractions & decimals",
    basePoints: 65,
  },
  { level: 7, name: "Powers", description: "Squares & √roots", basePoints: 80 },
  {
    level: 8,
    name: "Advanced",
    description: "Powers & percentages",
    basePoints: 100,
  },
  {
    level: 9,
    name: "Order",
    description: "Order of operations",
    basePoints: 120,
  },
  {
    level: 10,
    name: "Expert",
    description: "Trig & logarithms",
    basePoints: 150,
  },
];

export const QUESTIONS_PER_LEVEL = 2;
export const TIME_PER_QUESTION = 30;
