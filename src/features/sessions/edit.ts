import type { Activity, Session, SessionInput, Quality } from './api'

export const durations = ['totalMinutes', 'breakMinutes', 'effectiveMinutes'] as const
export function buildInput(form: FormData, activities: Activity[], original?: Session): SessionInput {
  const text = (key: string) => String(form.get(key) ?? '') || undefined
  const data: SessionInput = {
    cultivationId: text('cultivationId')!, dayId: text('dayId'), status: text('status') as SessionInput['status'],
    date: text('date'), startedAt: text('startedAt'), endedAt: text('endedAt'), timeZone: text('timeZone'),
    activities: activities.length ? activities : undefined, journal: original?.journal,
    notes: text('notes') ?? (original?.notes !== undefined ? '' : undefined),
    meta: { source: text('source') || 'manual', reference: text('reference') }
  }
  const quality = { ...original?.meta.quality }
  const journal = { ...original?.journal }
  for (const [name,value] of form) {
    if (!name.startsWith('journal/')) continue
    const key = name.slice('journal/'.length)
    if (String(value).trim()) journal[key] = String(value)
    else delete journal[key]
    if (journal[key] !== original?.journal?.[key]) delete quality['/'+name]
  }
  data.journal = Object.keys(journal).length ? journal : undefined
  const sources = { ...original?.minuteSources }
  for (const field of durations) {
    const value = text(field)
    if (value !== undefined) data[field] = Number(value)
    const changed = data[field] !== original?.[field]
    if (changed || value === undefined) delete sources[field]
    const level = text(field + 'Quality') as Quality|undefined
    if (level && value !== undefined) quality['/' + field] = level
    else delete quality['/' + field]
  }
  if (original) {
    for (const key of ['activities','date','status','startedAt','endedAt','timeZone','notes'] as const) {
      if (JSON.stringify(original[key]) === JSON.stringify(data[key])) continue
      for (const pointer of Object.keys(quality)) {
        if (pointer === '/' + key || pointer.startsWith('/' + key + '/')) delete quality[pointer]
      }
    }
  }
  if (Object.keys(sources).length) data.minuteSources = sources
  if (Object.keys(quality).length) data.meta.quality = quality
  return data
}
