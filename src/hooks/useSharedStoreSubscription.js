import { useEffect } from 'react'
import { sharedStore } from '../services/sharedStore'

export function useSharedStoreSubscription(onEvent) {
  useEffect(() => {
    if (typeof onEvent !== 'function') return undefined
    return sharedStore.subscribe(onEvent)
  }, [onEvent])
}

