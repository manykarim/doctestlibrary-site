import { SECTIONS as ALL } from '../../lib/sections.mjs'

/** Guide sections, in reading order (lib/sections.mjs, shared with the build scripts). */
export const SECTIONS = ALL as readonly { id: SectionId, label: string }[]
export type SectionId = 'start' | 'concepts' | 'documents' | 'print-jobs' | 'web' | 'review' | 'ci' | 'ai'
export const SECTION_IDS = SECTIONS.map(s => s.id) as [SectionId, ...SectionId[]]

export function sectionLabel(id: string): string {
  return SECTIONS.find(s => s.id === id)?.label ?? id
}
