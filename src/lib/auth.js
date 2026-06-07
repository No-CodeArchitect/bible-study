const STORAGE_KEY = 'bible_study_session'

export function getSession() {
  const data = localStorage.getItem(STORAGE_KEY) || sessionStorage.getItem(STORAGE_KEY)
  if (!data) return null
  try {
    return JSON.parse(data)
  } catch {
    return null
  }
}

export function saveSession(session, persist = true) {
  const json = JSON.stringify(session)
  if (persist) {
    localStorage.setItem(STORAGE_KEY, json)
    sessionStorage.removeItem(STORAGE_KEY)
  } else {
    sessionStorage.setItem(STORAGE_KEY, json)
    localStorage.removeItem(STORAGE_KEY)
  }
}

export function clearSession() {
  localStorage.removeItem(STORAGE_KEY)
  sessionStorage.removeItem(STORAGE_KEY)
}
