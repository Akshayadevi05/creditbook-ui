
import { useEffect, useState } from 'react'
import { getSettings } from '../api/endpoints'

export default function useSettings() {
  const [settings, setSettings] = useState(null)

  useEffect(() => {
    getSettings()
      .then(setSettings)
      .catch(() => setSettings(null))
  }, [])

  return settings
}
