'use client'
import { useSyncExternalStore } from 'react'
import { readConsent, subscribeConsent, type ConsentState } from '@/lib/consent'

export function useConsent(): ConsentState {
  return useSyncExternalStore<ConsentState>(subscribeConsent, readConsent, () => 'unknown')
}
