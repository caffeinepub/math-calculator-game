import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { Check, Copy, History, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

export interface HistoryEntry {
  id: string;
  expression: string;
  result: string;
  timestamp: Date;
}

interface HistoryPanelProps {
  entries: HistoryEntry[];
  onClear: () => void;
  onSelect?: (result: string) => void;
}

function formatTime(d: Date): string {
  return d.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function HistoryPanel({
  entries,
  onClear,
  onSelect,
}: HistoryPanelProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (e: React.MouseEvent, entry: HistoryEntry) => {
    e.stopPropagation();
    navigator.clipboard
      .writeText(`${entry.expression} = ${entry.result}`)
      .then(() => {
        setCopiedId(entry.id);
        setTimeout(() => setCopiedId(null), 1500);
      });
  };

  return (
    <div className="bg-card border border-border rounded-xl shadow-card overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <div className="flex items-center gap-2">
          <History size={16} className="text-primary" />
          <h2 className="text-sm font-semibold text-foreground">History</h2>
          {entries.length > 0 && (
            <span className="text-xs bg-primary/10 text-primary px-1.5 py-0.5 rounded-full font-medium">
              {entries.length}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          {onSelect && entries.length > 0 && (
            <span className="text-[10px] text-muted-foreground hidden sm:block">
              Click entry to load
            </span>
          )}
          {entries.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onClear}
              className="h-7 px-2 text-xs text-muted-foreground hover:text-destructive gap-1"
              data-ocid="history.delete_button"
            >
              <Trash2 size={12} /> Clear
            </Button>
          )}
        </div>
      </div>

      <ScrollArea className="h-44">
        <div className="px-3 py-2" data-ocid="history.list">
          <AnimatePresence initial={false}>
            {entries.length === 0 ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-8 text-muted-foreground"
                data-ocid="history.empty_state"
              >
                <History size={28} className="mb-2 opacity-30" />
                <p className="text-xs">No calculations yet</p>
              </motion.div>
            ) : (
              entries.map((entry, idx) => (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.25 }}
                  onClick={() => onSelect?.(entry.result)}
                  className={cn(
                    "flex items-center justify-between py-2 px-2 rounded-lg hover:bg-muted/50 group",
                    onSelect && "cursor-pointer",
                  )}
                  data-ocid={`history.item.${idx + 1}`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-xs text-muted-foreground font-mono truncate">
                      {entry.expression}
                    </div>
                    <div className="text-sm font-semibold text-foreground font-mono">
                      = {entry.result}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 ml-2 shrink-0">
                    <span className="text-[10px] text-muted-foreground tabular-nums">
                      {formatTime(entry.timestamp)}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => handleCopy(e, entry)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground"
                      title="Copy"
                    >
                      {copiedId === entry.id ? (
                        <Check size={12} className="text-success" />
                      ) : (
                        <Copy size={12} />
                      )}
                    </button>
                  </div>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      </ScrollArea>
    </div>
  );
}
