"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

/**
 * Tapping a zone row highlights that zone's band on the heart-rate chart above it, as WHOOP does (#94). The provider
 * wraps a chart and its zone rows; outside one, the rows are plain and the chart ignores it.
 */
type Focus = { zone: number | null; toggle: (zone: number) => void }
const ZoneFocus = React.createContext<Focus | null>(null)

export function ZoneFocusProvider({ children }: { children: React.ReactNode }) {
  const [zone, setZone] = React.useState<number | null>(null)
  const value = React.useMemo<Focus>(() => ({ zone, toggle: (z) => setZone((cur) => (cur === z ? null : z)) }), [zone])
  return <ZoneFocus.Provider value={value}>{children}</ZoneFocus.Provider>
}

/** The focused zone's number, or null (none, or no provider). */
export const useFocusedZone = () => React.useContext(ZoneFocus)?.zone ?? null

/** A zone row: a button when a provider is present, else the same plain list item as before. */
export function ZoneRowItem({ zone, className, label, children }: { zone: number; className?: string; label: string; children: React.ReactNode }) {
  const focus = React.useContext(ZoneFocus)
  if (!focus || zone === 0) return <li aria-label={label} className={className}>{children}</li>
  const on = focus.zone === zone
  return (
    <li aria-label={label} className={cn(className, "cursor-pointer transition-shadow", on && "ring-2 ring-foreground/40")} onClick={() => focus.toggle(zone)}>
      <button type="button" aria-pressed={on} aria-label={`${on ? "Clear highlight of" : "Highlight"} ${label} on the heart-rate chart`} className="sr-only" onClick={(e) => { e.stopPropagation(); focus.toggle(zone) }} />
      {children}
    </li>
  )
}
