import { useMap } from '@vis.gl/react-google-maps'
import { type ReactNode, useEffect, useState } from 'react'

export function MapReady({ children }: { children: ReactNode }) {
  const map = useMap()
  const [readyMap, setReadyMap] = useState<ReturnType<typeof useMap>>(null)

  useEffect(() => {
    if (!map) {
      return
    }

    const mapDiv = map.getDiv()

    if (!mapDiv || !mapDiv.isConnected) {
      return
    }

    const listener = map.addListener('idle', () => {
      setReadyMap(map)
    })

    return () => {
      listener.remove()
    }
  }, [map])

  return map && readyMap === map ? <>{children}</> : null
}
