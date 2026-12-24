// 저장한 모양과 최근 만든 것. 로고 그림이 커서 localStorage 대신 IndexedDB에 둔다.
// 저장소를 쓸 수 없으면(시크릿 창 등) 창을 닫을 때까지만 기억한다.
import type { BulkKind, Entry, Fields, Kind, Make, Numbers } from './qr-core.ts'
import type { Style } from './qr-draw.ts'

export type SavedLogo = { url: string; width: number; height: number }
export type Look = { style: Style; logoScale: number; logo: SavedLogo | null }
export type Design = Look & { id: string; name: string }
export type Recent = Look & {
  id: string
  time: number
  title: string
  count: number
  caption: string
  names: boolean
  /** 1.2.0부터: 코드 종류와 줄마다 넣은 로고 */
  make?: Make
  logos?: [string, SavedLogo][]
} & (
  | { mode: 'one'; kind: Kind; fields: Fields[Kind] }
  | { mode: 'many'; bulk: Exclude<BulkKind, 'numbers'>; list: string }
  | { mode: 'many'; bulk: 'numbers'; numbers: Numbers; edits: [number, Entry | null][] }
)
type Data = { designs: Design[]; recent: Recent[] }
export const most = { designs: 24, recent: 20 }

let opened: Promise<IDBDatabase | null> | undefined
const memory: Partial<Data> = {}

const open = () =>
  (opened ??= new Promise((resolve) => {
    try {
      const request = indexedDB.open('qr-maker', 1)
      request.onupgradeneeded = () => request.result.createObjectStore('lists')
      request.onsuccess = () => {
        // 다른 탭이 저장소를 지우거나 바꾸려 할 때 막지 않는다.
        request.result.onversionchange = () => {
          request.result.close()
          opened = undefined
        }
        resolve(request.result)
      }
      request.onerror = request.onblocked = () => resolve(null)
    } catch {
      resolve(null)
    }
  }))

/** 목록을 읽어 고친 뒤 저장한다. 읽기와 쓰기를 한 번에 해서 다른 탭과 엇갈리지 않는다. change가 없으면 읽기만 한다. */
export async function lists<K extends keyof Data>(key: K, change?: (now: Data[K]) => Data[K]): Promise<Data[K]> {
  const db = await open()
  if (!db) {
    const now = (memory[key] ?? []) as Data[K]
    return ((memory as Data)[key] = change ? change(now) : now)
  }
  return new Promise((resolve, reject) => {
    const work = db.transaction('lists', change ? 'readwrite' : 'readonly')
    const store = work.objectStore('lists')
    let out = [] as unknown as Data[K]
    const read = store.get(key)
    read.onsuccess = () => {
      const now = (Array.isArray(read.result) ? read.result : []) as Data[K]
      out = now
      if (!change) return
      try {
        out = change(now)
        store.put(out, key)
      } catch (error) {
        work.abort()
        reject(error)
      }
    }
    work.oncomplete = () => resolve(out)
    work.onerror = work.onabort = () => reject(work.error ?? new Error('store'))
  })
}
export const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
