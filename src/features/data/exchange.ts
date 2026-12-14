export type Decision = 'keepLocal'|'acceptChanges'|'create'|'skip'
export type ReviewItem = {collection:string; id?:string; path:string; action:string; code:string; message:string
  local?:Record<string,unknown>; proposed?:Record<string,unknown>; candidates?:string[]}
type Counts = {imported:number; updated:number; skipped:number; rejected:number; conflicts:number; notApplied:number}
type Impact = {sessions:number; totalMinutes:number|null; effectiveMinutes:number|null; activeDays:number|null; streak:number|null}
export type Review = {previewHash:string; canConfirm:boolean; committed:boolean; totals:Counts; items:ReviewItem[]
  warnings:{path:string;code:string}[]; impact:{before:Record<string,Impact>; after:Record<string,Impact>}}
export function envelope(document:string, decisions:Record<string,Decision>, acceptWarnings:boolean, previewHash?:string) {
  // Keep the original document intact for strict duplicate-key and numeric validation on the server.
  JSON.parse(document)
  const options = JSON.stringify({ decisions, acceptWarnings, previewHash })
  return options.slice(0,-1) + ',"document":' + document + '}'
}
export function choices(item:ReviewItem) {
  if (item.code==='LOCAL_DIFFERENCE') return [['keepLocal','Conservar local'],['acceptChanges','Aceptar cambios']]
  if (item.code==='POSSIBLE_DUPLICATE') return [['skip','Omitir'],['create','Crear por separado']]
  if (item.code==='RETIRED_ID' || item.code==='NEW') return [['skip','Omitir']]
  return []
}
export function saveBlob(blob:Blob,name:string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'mi-cultivo-'+name+'.json'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(url), 30000)
}
