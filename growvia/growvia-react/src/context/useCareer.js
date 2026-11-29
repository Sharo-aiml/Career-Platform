import { createContext, useContext } from 'react'

export const CareerContext = createContext(null)

/**
 * Accesses the active target career selection shared across Growvia views.
 */
export function useCareer() {
  const context = useContext(CareerContext)
  if (!context) {
    throw new Error('useCareer must be used within a CareerProvider')
  }
  return context
}
