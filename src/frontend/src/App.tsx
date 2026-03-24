import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Calculator, Gamepad2, Moon, Sun } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { Calculator as CalculatorPanel } from "./components/Calculator";
import { HistoryPanel } from "./components/HistoryPanel";
import type { HistoryEntry } from "./components/HistoryPanel";
import { MathGame } from "./components/MathGame";

const queryClient = new QueryClient();

function AppContent() {
  const [darkMode, setDarkMode] = useState(() => {
    return (
      localStorage.getItem("theme") === "dark" ||
      (!localStorage.getItem("theme") &&
        window.matchMedia("(prefers-color-scheme: dark)").matches)
    );
  });
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loadExpression, setLoadExpression] = useState<string | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      root.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [darkMode]);

  const addHistory = useCallback((entry: HistoryEntry) => {
    setHistory((prev) => [entry, ...prev].slice(0, 50));
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  const handleHistorySelect = useCallback((result: string) => {
    setLoadExpression(result);
  }, []);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-border bg-card/95 backdrop-blur-sm shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Calculator
                className="w-4.5 h-4.5 text-primary-foreground"
                size={18}
              />
            </div>
            <span className="font-semibold text-base tracking-tight text-foreground">
              MathCalc <span className="text-primary font-bold">Pro</span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden sm:block text-xs text-muted-foreground font-medium">
              {darkMode ? "Dark" : "Light"} mode
            </span>
            <Button
              variant="outline"
              size="icon"
              onClick={() => setDarkMode((d) => !d)}
              className="h-8 w-8 rounded-lg"
              aria-label="Toggle dark mode"
              data-ocid="header.toggle"
            >
              <AnimatePresence mode="wait" initial={false}>
                {darkMode ? (
                  <motion.span
                    key="sun"
                    initial={{ rotate: -90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: 90, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Sun size={15} />
                  </motion.span>
                ) : (
                  <motion.span
                    key="moon"
                    initial={{ rotate: 90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: -90, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Moon size={15} />
                  </motion.span>
                )}
              </AnimatePresence>
            </Button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-6">
        {/* Desktop: two-column layout */}
        <div className="hidden lg:grid lg:grid-cols-[420px,1fr] gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <CalculatorPanel
              onAddHistory={addHistory}
              loadExpression={loadExpression}
              onLoadExpressionConsumed={() => setLoadExpression(null)}
            />
          </motion.div>
          <div className="flex flex-col gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
            >
              <HistoryPanel
                entries={history}
                onClear={clearHistory}
                onSelect={handleHistorySelect}
              />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
            >
              <MathGame />
            </motion.div>
          </div>
        </div>

        {/* Mobile: tabs */}
        <div className="lg:hidden">
          <Tabs defaultValue="calculator">
            <TabsList className="w-full mb-4 h-10" data-ocid="nav.tab">
              <TabsTrigger
                value="calculator"
                className="flex-1 gap-1.5"
                data-ocid="nav.calculator.tab"
              >
                <Calculator size={14} /> Calculator
              </TabsTrigger>
              <TabsTrigger
                value="game"
                className="flex-1 gap-1.5"
                data-ocid="nav.game.tab"
              >
                <Gamepad2 size={14} /> Game
              </TabsTrigger>
            </TabsList>
            <TabsContent value="calculator" className="space-y-4">
              <CalculatorPanel
                onAddHistory={addHistory}
                loadExpression={loadExpression}
                onLoadExpressionConsumed={() => setLoadExpression(null)}
              />
              <HistoryPanel
                entries={history}
                onClear={clearHistory}
                onSelect={handleHistorySelect}
              />
            </TabsContent>
            <TabsContent value="game">
              <MathGame />
            </TabsContent>
          </Tabs>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card/60 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()}. Built with ❤️ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline font-medium"
          >
            caffeine.ai
          </a>
        </div>
      </footer>

      <Toaster richColors position="top-right" />
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppContent />
    </QueryClientProvider>
  );
}
