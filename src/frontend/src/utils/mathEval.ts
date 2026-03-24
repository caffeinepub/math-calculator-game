export type AngleMode = "DEG" | "RAD";

export function evaluateExpression(expr: string, angleMode: AngleMode): number {
  if (!expr.trim()) throw new Error("Empty expression");

  // Replace display symbols with JS equivalents
  let jsExpr = expr
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/π/g, "Math.PI")
    .replace(/√\(/g, "Math.sqrt(")
    .replace(/log10\(/g, "Math.log10(")
    .replace(/log\(/g, "Math.log10(")
    .replace(/ln\(/g, "Math.log(")
    .replace(/\^/g, "**");

  // Replace standalone e (not scientific notation)
  jsExpr = jsExpr.replace(/(?<![\dA-Za-z])e(?![\dA-Za-z])/g, "Math.E");

  // Handle angle-mode-dependent trig functions
  // Must replace inverse trig before forward trig
  if (angleMode === "DEG") {
    jsExpr = jsExpr
      .replace(/\basin\(/g, "__asin(")
      .replace(/\bacos\(/g, "__acos(")
      .replace(/\batan\(/g, "__atan(")
      .replace(/\bsin\(/g, "__sin(")
      .replace(/\bcos\(/g, "__cos(")
      .replace(/\btan\(/g, "__tan(");
  } else {
    jsExpr = jsExpr
      .replace(/\basin\(/g, "Math.asin(")
      .replace(/\bacos\(/g, "Math.acos(")
      .replace(/\batan\(/g, "Math.atan(")
      .replace(/\bsin\(/g, "Math.sin(")
      .replace(/\bcos\(/g, "Math.cos(")
      .replace(/\btan\(/g, "Math.tan(");
  }

  const code = `
    const __sin = (x) => Math.sin(x * Math.PI / 180);
    const __cos = (x) => Math.cos(x * Math.PI / 180);
    const __tan = (x) => Math.tan(x * Math.PI / 180);
    const __asin = (x) => Math.asin(x) * 180 / Math.PI;
    const __acos = (x) => Math.acos(x) * 180 / Math.PI;
    const __atan = (x) => Math.atan(x) * 180 / Math.PI;
    return (${jsExpr});
  `;

  try {
    // eslint-disable-next-line no-new-func
    const result = new Function(code)() as unknown;
    if (typeof result !== "number") throw new Error("Not a number");
    if (Number.isNaN(result)) throw new Error("NaN result");
    return result;
  } catch {
    throw new Error("Invalid expression");
  }
}

export function formatResult(n: number): string {
  if (!Number.isFinite(n)) return n > 0 ? "∞" : "-∞";
  if (Number.isInteger(n) && Math.abs(n) < 1e15) return n.toString();
  // Round to avoid floating-point noise
  const rounded = Number.parseFloat(n.toPrecision(12));
  // Use exponential for very large/small
  if (
    Math.abs(rounded) >= 1e12 ||
    (Math.abs(rounded) < 1e-6 && rounded !== 0)
  ) {
    return rounded.toExponential(6);
  }
  return rounded.toString();
}

export function isCompleteExpression(expr: string): boolean {
  if (!expr.trim()) return false;
  const opens = (expr.match(/\(/g) || []).length;
  const closes = (expr.match(/\)/g) || []).length;
  return opens === closes;
}
