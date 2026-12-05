/** Guide sections, in reading order. A guide's `section` must be one of these. */
export const SECTIONS = [
  { id: 'start', label: 'Getting started' },
  { id: 'concepts', label: 'Concepts' },
  { id: 'documents', label: 'Documents and images' },
  { id: 'print-jobs', label: 'Print jobs' },
  { id: 'web', label: 'Web apps' },
  { id: 'review', label: 'Review' },
  { id: 'ci', label: 'CI' },
  { id: 'ai', label: 'AI features' },
] as const

export type SectionId = typeof SECTIONS[number]['id']
export const SECTION_IDS = SECTIONS.map(s => s.id) as [SectionId, ...SectionId[]]

export function sectionLabel(id: string): string {
  return SECTIONS.find(s => s.id === id)?.label ?? id
}
