import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { createFileRoute, ClientOnly } from '@tanstack/react-router'
import '@excalidraw/excalidraw/index.css'

const Excalidraw = lazy(async () => {
  const mod = await import('@excalidraw/excalidraw')
  return { default: mod.Excalidraw }
})

const STORAGE_KEY = 'excalidraw-canvas-data'

export const Route = createFileRoute('/')({
  component: Home,
})

function ExcalidrawCanvas() {
  const [initialData, setInitialData] = useState<any>(null)
  const [ready, setReady] = useState(false)

  // 1. Load saved drawing once in the browser
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        setInitialData(JSON.parse(saved))
      }
    } catch (err) {
      console.error('Failed to load Excalidraw data:', err)
    } finally {
      setReady(true)
    }
  }, [])

  // 2. Save on every change
  const handleChange = useCallback(
    (elements: readonly any[], appState: any) => {
      try {
        const data = {
          elements,
          appState: {
            viewBackgroundColor: appState.viewBackgroundColor,
            zoom: appState.zoom,
            scrollX: appState.scrollX,
            scrollY: appState.scrollY,
          },
        }
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
      } catch (err) {
        console.error('Failed to save Excalidraw data:', err)
      }
    },
    [],
  )

  if (!ready) {
    return <div className="p-4">Loading saved canvas...</div>
  }

  return (
    <Suspense fallback={<div className="p-4">Loading canvas...</div>}>
      <Excalidraw initialData={initialData} onChange={handleChange} />
    </Suspense>
  )
}

function Home() {
  return (
    <div className="h-screen w-screen overflow-hidden">
      <ClientOnly fallback={<div className="p-4">Loading canvas...</div>}>
        <ExcalidrawCanvas />
      </ClientOnly>
    </div>
  )
}
