import { useEffect, useState } from 'react'

function localDate(now: Date) {
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

export function useLocalDate() {
  const [today, setToday] = useState(() => localDate(new Date()))

  useEffect(() => {
    let timer: number

    function refreshDate() {
      window.clearTimeout(timer)
      const now = new Date()
      setToday(localDate(now))
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
      timer = window.setTimeout(refreshDate, midnight.getTime() - now.getTime())
    }

    refreshDate()
    document.addEventListener('visibilitychange', refreshDate)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', refreshDate)
    }
  }, [])

  return today
}
