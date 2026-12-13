import { useSyncExternalStore } from 'react'
import { trackerRepository } from '../services/trackerRepository'

export const setTracker = trackerRepository.update
export const useTracker = () => useSyncExternalStore(trackerRepository.subscribe, trackerRepository.getSnapshot)
export const usePersistenceFailed = () => useSyncExternalStore(trackerRepository.subscribe, trackerRepository.getPersistenceFailed)
