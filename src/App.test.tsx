import { render, screen } from '@testing-library/react'
import App from './App'

describe('App', () => {
  it('renders the brand heading', () => {
    render(<App />)
    expect(
      screen.getByRole('heading', { level: 1, name: 'Seyr-i Harem Turizm' }),
    ).toBeInTheDocument()
  })
})
