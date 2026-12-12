import type { AppServices } from '@application'
import { useContext } from 'react'
import { ServicesContext } from './ServicesContext'

export function useServices(): AppServices {
  const services = useContext(ServicesContext)
  if (!services) throw new Error('useServices must be used inside ServicesProvider')
  return services
}
