import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { Stepper } from './Stepper'

function Target() {
  const [value, setValue] = useState(9)
  return (
    <Stepper label="Бали" value={value} min={1} max={10} presets={[5, 10]} onChange={setValue} />
  )
}

describe('Stepper', () => {
  it('steps within its limits and jumps to presets', async () => {
    const user = userEvent.setup()
    render(<Target />)
    const value = screen.getByRole('textbox', { name: 'Бали' })

    await user.click(screen.getByRole('button', { name: 'Більше: Бали' }))
    expect(value).toHaveValue('10')
    expect(screen.getByRole('button', { name: 'Більше: Бали' })).toBeDisabled()
    expect(screen.getByRole('button', { name: '10' })).toHaveAttribute('aria-pressed', 'true')

    await user.click(screen.getByRole('button', { name: '5' }))
    expect(value).toHaveValue('5')
    await user.click(screen.getByRole('button', { name: 'Менше: Бали' }))
    expect(value).toHaveValue('4')
  })

  it('takes a typed number, kept within the limits', async () => {
    const user = userEvent.setup()
    render(<Target />)
    const value = screen.getByRole('textbox', { name: 'Бали' })

    // A tap selects the old number, so typing replaces it.
    await user.click(value)
    await user.keyboard('7')
    expect(value).toHaveValue('7')
    await user.clear(value)
    await user.keyboard('4x2{Enter}')
    expect(value).toHaveValue('10')

    // Leaving it empty keeps the last number.
    await user.clear(value)
    await user.tab()
    expect(value).toHaveValue('10')
  })
})
