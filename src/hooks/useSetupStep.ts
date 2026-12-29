import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'

/**
 * The setup step a game is on, for games whose setup links to the players screen. The step is
 * kept in the browser's history entry: coming back from there returns to it, while opening the
 * game anew starts from the first step.
 */
export function useSetupStep<Step extends string>(steps: readonly [Step, ...Step[]]) {
  const navigate = useNavigate()
  const { pathname, state } = useLocation()
  const [step, setStep] = useState<Step>(() => {
    const kept = (state as { step?: unknown } | null)?.step
    return steps.find((candidate) => candidate === kept) ?? steps[0]
  })

  const goTo = (next: Step) => {
    setStep(next)
    void navigate(pathname, { replace: true, state: { step: next }, preventScrollReset: true })
  }
  return [step, goTo] as const
}
