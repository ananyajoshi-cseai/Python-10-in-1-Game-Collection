import { createContext, useContext } from 'react'

export const GamePauseContext = createContext(false)
export const useGamePaused = () => useContext(GamePauseContext)
