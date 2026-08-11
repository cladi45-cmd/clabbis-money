import { useLiveQuery } from 'dexie-react-hooks'
import { db, type Settings, DEFAULT_SETTINGS } from '../db/db'

export function useSettings() {
  const settings = useLiveQuery(() => db.settings.get(1), []) ?? DEFAULT_SETTINGS

  async function updateSettings(updates: Partial<Omit<Settings, 'id'>>) {
    await db.settings.update(1, updates)
  }

  return { settings, updateSettings }
}
