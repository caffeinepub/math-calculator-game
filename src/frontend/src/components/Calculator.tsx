import { cn } from "@/lib/utils";
import { Delete } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  type AngleMode,
  evaluateExpression,
  formatResult,
} from "../utils/mathEval";
import type { HistoryEntry } from "./HistoryPanel";

interface CalculatorProps {
  onAddHistory: (entry: HistoryEntry) => void;
  loadExpression?: string | null;
  onLoadExpressionConsumed?: () => void;
}

type BtnVariant =
  | "default"
  | "operator"
  | "equals"
  | "clear"
  | "function"
  | "special"
  | "memory";

interface CalcButton {
  label: string;
  value: string;
  variant: BtnVariant;
}

const MAIN_BUTTONS: CalcButton[] = [
  { label: "C", value: "C", variant: "clear" },
  { label: "\u232b", value: "BACK", variant: "clear" },
  { label: "%", value: "%", variant: "operator" },
  { label: "\u00f7", value: "\u00f7", variant: "operator" },
  { label: "7", value: "7", variant: "default" },
  { label: "8", value: "8", variant: "default" },
  { label: "9", value: "9", variant: "default" },
  { label: "\u00d7", value: "\u00d7", variant: "operator" },
  { label: "4", value: "4", variant: "default" },
  { label: "5", value: "5", variant: "default" },
  { label: "6", value: "6", variant: "default" },
  { label: "\u2212", value: "-", variant: "operator" },
  { label: "1", value: "1", variant: "default" },
  { label: "2", value: "2", variant: "default" },
  { label: "3", value: "3", variant: "default" },
  { label: "+", value: "+", variant: "operator" },
  { label: "+/\u2212", value: "NEG", variant: "special" },
  { label: "0", value: "0", variant: "default" },
  { label: ".", value: ".", variant: "default" },
  { label: "=", value: "=", variant: "equals" },
];

const ADV_BUTTONS: CalcButton[] = [
  { label: "sin", value: "sin(", variant: "function" },
  { label: "cos", value: "cos(", variant: "function" },
  { label: "tan", value: "tan(", variant: "function" },
  { label: "asin", value: "asin(", variant: "function" },
  { label: "acos", value: "acos(", variant: "function" },
  { label: "atan", value: "atan(", variant: "function" },
  { label: "log", value: "log(", variant: "function" },
  { label: "ln", value: "ln(", variant: "function" },
  { label: "\u221a", value: "\u221a(", variant: "function" },
  { label: "x\u00b2", value: "^2", variant: "function" },
  { label: "x\u02b8", value: "^", variant: "function" },
  { label: "1/x", value: "1\u00f7(", variant: "function" },
  { label: "(", value: "(", variant: "special" },
  { label: ")", value: ")", variant: "special" },
  { label: "\u03c0", value: "\u03c0", variant: "special" },
  { label: "e", value: "e", variant: "special" },
];

const MEM_BUTTONS: CalcButton[] = [
  { label: "MC", value: "MC", variant: "memory" },
  { label: "MR", value: "MR", variant: "memory" },
  { label: "M+", value: "M+", variant: "memory" },
  { label: "M-", value: "M-", variant: "memory" },
];

const variantClasses: Record<BtnVariant, string> = {
  default:
    "bg-secondary hover:bg-secondary/70 text-secondary-foreground active:scale-95 border border-border",
  operator:
    "bg-primary/10 hover:bg-primary/20 text-primary font-semibold active:scale-95 border border-primary/20",
  equals:
    "bg-primary hover:bg-primary/90 text-primary-foreground font-bold active:scale-95 shadow-md",
  clear:
    "bg-destructive/10 hover:bg-destructive/20 text-destructive font-semibold active:scale-95 border border-destructive/20",
  function:
    "bg-accent hover:bg-accent/70 text-accent-foreground text-xs font-medium active:scale-95 border border-border",
  special:
    "bg-muted hover:bg-muted/70 text-foreground font-medium active:scale-95 border border-border",
  memory:
    "bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-semibold active:scale-95 border border-amber-500/20",
};

function getMainOcid(btn: CalcButton): string {
  if (btn.variant === "equals") return "calculator.submit_button";
  if (btn.variant === "clear" && btn.value === "C")
    return "calculator.delete_button";
  const slug = btn.label.replace(/[^a-z0-9]/gi, "x").toLowerCase();
  return `calculator.${slug}.button`;
}

export function Calculator({
  onAddHistory,
  loadExpression,
  onLoadExpressionConsumed,
}: CalculatorProps) {
  const [expr, setExpr] = useState("");
  const [liveResult, setLiveResult] = useState("");
  const [angleMode, setAngleMode] = useState<AngleMode>("DEG");
  const [pressedBtn, setPressedBtn] = useState<string | null>(null);
  const [memory, setMemory] = useState<number>(0);
  const [memoryHasValue, setMemoryHasValue] = useState(false);
  const idCounter = useRef(0);

  // Load external expression (e.g. from history click)
  useEffect(() => {
    if (loadExpression != null) {
      setExpr(loadExpression);
      onLoadExpressionConsumed?.();
    }
  }, [loadExpression, onLoadExpressionConsumed]);

  useEffect(() => {
    if (!expr) {
      setLiveResult("");
      return;
    }
    try {
      const result = evaluateExpression(expr, angleMode);
      setLiveResult(formatResult(result));
    } catch {
      setLiveResult("");
    }
  }, [expr, angleMode]);

  const flashBtn = useCallback((val: string) => {
    setPressedBtn(val);
    setTimeout(() => setPressedBtn(null), 120);
  }, []);

  const handleInput = useCallback(
    (value: string) => {
      flashBtn(value);
      if (value === "C") {
        setExpr("");
        return;
      }
      if (value === "BACK") {
        setExpr((prev) => prev.slice(0, -1));
        return;
      }
      if (value === "MC") {
        setMemory(0);
        setMemoryHasValue(false);
        return;
      }
      if (value === "MR") {
        if (memoryHasValue) {
          setExpr((prev) => {
            if (prev === "Error") return formatResult(memory);
            return `${prev}${formatResult(memory)}`;
          });
        }
        return;
      }
      if (value === "M+") {
        try {
          const cur = evaluateExpression(expr, angleMode);
          setMemory((m) => m + cur);
          setMemoryHasValue(true);
        } catch {
          /* ignore */
        }
        return;
      }
      if (value === "M-") {
        try {
          const cur = evaluateExpression(expr, angleMode);
          setMemory((m) => m - cur);
          setMemoryHasValue(true);
        } catch {
          /* ignore */
        }
        return;
      }
      if (value === "=") {
        if (!expr) return;
        try {
          const result = evaluateExpression(expr, angleMode);
          const resultStr = formatResult(result);
          onAddHistory({
            id: String(++idCounter.current),
            expression: expr,
            result: resultStr,
            timestamp: new Date(),
          });
          setExpr(resultStr);
        } catch {
          setExpr("Error");
        }
        return;
      }
      if (value === "NEG") {
        setExpr((prev) => {
          if (!prev) return "-";
          if (prev.startsWith("-")) return prev.slice(1);
          return `-${prev}`;
        });
        return;
      }
      if (value === "%") {
        try {
          const result = evaluateExpression(expr, angleMode) / 100;
          setExpr(formatResult(result));
        } catch {
          setExpr((prev) => `${prev}%`);
        }
        return;
      }
      setExpr((prev) => {
        if (prev === "Error") return value;
        return `${prev}${value}`;
      });
    },
    [expr, angleMode, onAddHistory, flashBtn, memory, memoryHasValue],
  );

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (
        (e.target as HTMLElement).tagName === "INPUT" ||
        (e.target as HTMLElement).tagName === "TEXTAREA"
      )
        return;
      const key = e.key;
      if (key >= "0" && key <= "9") handleInput(key);
      else if (key === "+") handleInput("+");
      else if (key === "-") handleInput("-");
      else if (key === "*") handleInput("\u00d7");
      else if (key === "/") {
        e.preventDefault();
        handleInput("\u00f7");
      } else if (key === ".") handleInput(".");
      else if (key === "(") handleInput("(");
      else if (key === ")") handleInput(")");
      else if (key === "^") handleInput("^");
      else if (key === "%") handleInput("%");
      else if (key === "Enter" || key === "=") {
        e.preventDefault();
        handleInput("=");
      } else if (key === "Backspace") handleInput("BACK");
      else if (key === "Escape") handleInput("C");
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [handleInput]);

  return (
    <div className="bg-card border border-border rounded-xl shadow-card overflow-hidden">
      {/* Display */}
      <div className="bg-foreground/[0.03] border-b border-border px-4 pt-4 pb-3">
        <div
          className="text-right font-mono text-sm text-muted-foreground min-h-[1.5rem] truncate"
          aria-label="Expression"
        >
          {expr || <span className="opacity-30">0</span>}
        </div>
        <div
          className="text-right font-mono text-4xl font-bold text-foreground min-h-[3rem] flex items-center justify-end"
          aria-label="Result"
        >
          <span
            className={cn(
              liveResult && expr && liveResult !== expr ? "text-primary" : "",
            )}
          >
            {liveResult && expr && liveResult !== expr
              ? liveResult
              : expr || "0"}
          </span>
        </div>
        <div className="flex items-center justify-between mt-2">
          {/* Memory indicator */}
          <div className="text-[11px] font-semibold text-amber-600 dark:text-amber-400">
            {memoryHasValue ? (
              `M: ${formatResult(memory)}`
            ) : (
              <span className="opacity-0">M: 0</span>
            )}
          </div>
          <button
            type="button"
            onClick={() => setAngleMode((m) => (m === "DEG" ? "RAD" : "DEG"))}
            className="text-[11px] font-semibold px-2 py-0.5 rounded border border-border bg-background hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
            data-ocid="calculator.toggle"
          >
            {angleMode}
          </button>
        </div>
      </div>

      {/* Memory buttons */}
      <div className="px-3 pt-2">
        <div className="grid grid-cols-4 gap-1">
          {MEM_BUTTONS.map((btn) => (
            <button
              type="button"
              key={btn.label}
              onClick={() => handleInput(btn.value)}
              className={cn(
                "h-7 rounded-md text-[11px] font-semibold transition-all duration-100 select-none",
                variantClasses[btn.variant],
                pressedBtn === btn.value && "scale-90 opacity-70",
                btn.value === "MR" &&
                  !memoryHasValue &&
                  "opacity-40 cursor-not-allowed",
              )}
              data-ocid={`calculator.${btn.label.toLowerCase().replace("+", "plus").replace("-", "minus")}.button`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* Advanced functions */}
      <div className="px-3 pt-2 pb-2">
        <div className="grid grid-cols-8 gap-1">
          {ADV_BUTTONS.map((btn) => (
            <button
              type="button"
              key={btn.label}
              onClick={() => handleInput(btn.value)}
              className={cn(
                "h-8 rounded-md text-[11px] font-medium transition-all duration-100 select-none",
                variantClasses[btn.variant],
                pressedBtn === btn.value && "scale-90 opacity-70",
              )}
              data-ocid={`calculator.${btn.label.replace(/[^a-z0-9]/gi, "").toLowerCase()}.button`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main keypad */}
      <div className="px-3 pb-4 pt-1">
        <div className="grid grid-cols-4 gap-2">
          {MAIN_BUTTONS.map((btn) => (
            <button
              type="button"
              key={btn.label}
              onClick={() => handleInput(btn.value)}
              className={cn(
                "h-12 rounded-lg text-base transition-all duration-100 select-none",
                variantClasses[btn.variant],
                pressedBtn === btn.value && "scale-90 opacity-70",
              )}
              data-ocid={getMainOcid(btn)}
            >
              {btn.label === "\u232b" ? (
                <Delete size={16} className="mx-auto" />
              ) : (
                btn.label
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
