"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { emptyPlan, planSchema, type EventPlan, type Selection } from "@/lib/plan";

const STORAGE_KEY = "nyra-event-plan-v1";
type Context = { plan: EventPlan; ready: boolean; storageError: string; update: (updater: (plan: EventPlan) => EventPlan) => void; select: (id: string, selection: Selection) => void; remove: (id: string, skip?: boolean) => void; saveInspiration: (id: string) => void; reset: () => void };
const PlanContext = createContext<Context | null>(null);
export function PlanProvider({ children }: { children: ReactNode }) {
  const [plan, setPlan] = useState<EventPlan>(emptyPlan);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState("");
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const result = planSchema.safeParse(JSON.parse(stored));
        if (result.success) setPlan(result.data);
        else setStorageError("Your previous draft could not be read. A fresh plan is ready.");
      }
    } catch { setStorageError("Browser storage is unavailable. Your plan will last for this visit only."); }
    setReady(true);
    function onStorage(event: StorageEvent) {
      if (event.key !== STORAGE_KEY) return;
      if (!event.newValue) { setPlan(emptyPlan()); return; }
      try { const result = planSchema.safeParse(JSON.parse(event.newValue)); if (result.success) setPlan(result.data); } catch { /* Keep the current valid draft. */ }
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(plan)); }
    catch { setStorageError("Your browser could not save this draft. Keep this tab open or download your proposal."); }
  }, [plan, ready]);
  const update = (updater: (plan: EventPlan) => EventPlan) => setPlan(previous => {
    const next = updater(previous);
    const parsed = planSchema.safeParse(next);
    return parsed.success ? parsed.data : previous;
  });
  const select = (id: string, selection: Selection) => update(previous => ({ ...previous, selections: { ...previous.selections, [id]: selection }, skipped: previous.skipped.filter(value => value !== id) }));
  const remove = (id: string, skip = false) => update(previous => { const selections = { ...previous.selections }; delete selections[id]; return { ...previous, selections, decorationDesign: id === "stage-decoration" && skip ? null : previous.decorationDesign, skipped: skip ? [...new Set([...previous.skipped, id])] : previous.skipped.filter(value => value !== id) }; });
  const saveInspiration = (id: string) => update(previous => ({ ...previous, inspirations: previous.inspirations.includes(id) ? previous.inspirations.filter(value => value !== id) : [...previous.inspirations, id].slice(-20) }));
  return <PlanContext.Provider value={{ plan, ready, storageError, update, select, remove, saveInspiration, reset: () => setPlan(emptyPlan()) }}>{children}</PlanContext.Provider>;
}
export function usePlan() { const context = useContext(PlanContext); if (!context) throw new Error("PlanProvider is required"); return context; }
