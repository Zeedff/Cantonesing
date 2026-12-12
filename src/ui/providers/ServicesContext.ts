import type { AppServices } from '@application'
import { createContext } from 'react'

export const ServicesContext = createContext<AppServices | null>(null)
