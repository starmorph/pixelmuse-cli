import { createContext, useContext, useEffect, type ReactNode } from 'react'

/**
 * True when the q key should exit the TUI.
 * Text fields also receive q, so quitting on that keypress drops in-progress input.
 */
export function shouldQuitOnInput(input: string, textEntryActive: boolean): boolean {
  return input === 'q' && !textEntryActive
}

const TextEntryContext = createContext<((active: boolean) => void) | null>(null)

export function TextEntryProvider({
  setActive,
  children,
}: {
  setActive: (active: boolean) => void
  children: ReactNode
}) {
  return <TextEntryContext.Provider value={setActive}>{children}</TextEntryContext.Provider>
}

/** Mark that this screen is capturing typed characters, including the letter q. */
export function useTextEntry(active: boolean): void {
  const setActive = useContext(TextEntryContext)

  useEffect(() => {
    if (!setActive) return
    setActive(active)
    return () => setActive(false)
  }, [active, setActive])
}
