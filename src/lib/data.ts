import { useEffect, useState } from 'react'
import type { SeasonData, SeasonIndexEntry } from '../types'

let indexPromise: Promise<SeasonIndexEntry[]> | null = null
const seasonCache = new Map<number, Promise<SeasonData>>()

export function loadIndex() {
  indexPromise ??= fetch(`${import.meta.env.BASE_URL}data/index.json`).then(r => r.json())
  return indexPromise
}

export function loadSeason(n: number) {
  if (!seasonCache.has(n)) seasonCache.set(n, fetch(`${import.meta.env.BASE_URL}data/seasons/${n}.json`).then(r => r.json()))
  return seasonCache.get(n)!
}

export function useIndex() {
  const [data, setData] = useState<SeasonIndexEntry[] | null>(null)
  useEffect(() => { loadIndex().then(setData) }, [])
  return data
}

export function useSeason(n: number) {
  const [data, setData] = useState<SeasonData | null>(null)
  useEffect(() => {
    let alive = true
    setData(null)
    loadSeason(n).then(d => alive && setData(d))
    return () => { alive = false }
  }, [n])
  return data
}

export const isReunion = (label: string) => /reunion/i.test(label)

/**
 * Further names a season is known by (official subtitles / later names, per Survivor Wiki).
 * Keyed by season number.
 */
export const SEASON_ALIASES: Record<number, string[]> = {
  1: ['Pulau Tiga'],
  2: ['Australia'],
  9: ['Islands of Fire'],
  11: ['The Maya Empire'],
  12: ['Exile Island'],
  16: ['Fans vs. Favorites'],
  17: ["Earth's Last Eden"],
  18: ['The Brazilian Highlands'],
  26: ['Fans vs. Favorites'],
  28: ['Brawn vs. Brains vs. Beauty'],
  29: ['Blood vs. Water'],
  30: ['White Collar vs. Blue Collar vs. No Collar'],
  31: ['Second Chance'],
  32: ['Brains vs. Brawn vs. Beauty'],
  34: ['Mamanuca Islands'],
}

const baseName = (name: string) => name.replace(/^Survivor:\s*/, '')

/** All other names of a season (empty if it only has one). */
export function altNames(season: number, name = '') {
  const base = baseName(name).toLowerCase()
  return (SEASON_ALIASES[season] ?? []).filter(a => a.toLowerCase() !== base)
}

/** Season name without "Survivor:" prefix, plus every alternative name ("Cambodia / Second Chance"). */
export function shortName(name: string, season: number) {
  return [baseName(name), ...altNames(season, name)].join(' / ')
}

/** Main name only (without alternative names). */
export function mainName(name: string) {
  return baseName(name)
}

export function formatDate(d: string | null | undefined) {
  if (!d) return ''
  return new Date(d + 'T12:00:00').toLocaleDateString('de-DE', { day: '2-digit', month: 'short', year: 'numeric' })
}

/** Readable text color for a tribe background color. */
export function contrastText(hex: string) {
  const h = hex.replace('#', '')
  if (h.length < 6) return '#fff'
  const [r, g, b] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16))
  return (r * 299 + g * 587 + b * 114) / 1000 > 150 ? '#0c0a09' : '#fff'
}
