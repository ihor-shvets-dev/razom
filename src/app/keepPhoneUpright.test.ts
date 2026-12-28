import { afterEach, expect, test, vi } from 'vitest'
import { keepPhoneUpright } from './keepPhoneUpright'

function stubScreen(width: number, height: number) {
  const lock = vi.fn<() => Promise<void>>(() => Promise.reject(new Error('Not installed')))
  vi.stubGlobal('screen', { width, height, orientation: { lock } })
  return lock
}

afterEach(() => vi.unstubAllGlobals())

test('locks a phone upright, even when it starts on its side', () => {
  const lock = stubScreen(844, 390)
  keepPhoneUpright()
  expect(lock).toHaveBeenCalledWith('portrait')
})

test('lets a tablet turn', () => {
  const lock = stubScreen(800, 1280)
  keepPhoneUpright()
  expect(lock).not.toHaveBeenCalled()
})

test('does nothing where the orientation cannot be locked', () => {
  vi.stubGlobal('screen', { width: 390, height: 844 })
  expect(keepPhoneUpright).not.toThrow()
})
