import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import {
  Accordion,
  Badge,
  Button,
  Card,
  Checkbox,
  Field,
  Input,
  NumberStepper,
  PhotoPlaceholder,
  Section,
  Sheet,
  Stepper,
} from '.'

describe('shared ui', () => {
  it('renders a button with the chosen variant', () => {
    render(<Button variant="accent">Rezervasyon yap</Button>)
    const button = screen.getByRole('button', { name: 'Rezervasyon yap' })
    expect(button).toHaveAttribute('type', 'button')
    expect(button.className).toContain('bg-accent')
  })

  it('renders badge and card content', () => {
    render(
      <Card featured>
        <Badge tone="accent">En çok tercih edilen</Badge>
      </Card>,
    )
    expect(screen.getByText('En çok tercih edilen')).toBeInTheDocument()
  })

  it('renders a section with a labelled heading', () => {
    render(
      <Section id="tours" title="Yaklaşan turlar" intro="Ocak 2027'den itibaren">
        <p>içerik</p>
      </Section>,
    )
    expect(screen.getByRole('region', { name: 'Yaklaşan turlar' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Yaklaşan turlar' })).toBeInTheDocument()
  })

  it('toggles accordion items', async () => {
    render(<Accordion items={[{ id: 'a', title: 'Vize gerekli mi?', content: 'Evet.' }]} />)
    const summary = screen.getByText('Vize gerekli mi?')
    const details = summary.closest('details')!
    expect(details.open).toBe(false)
    await userEvent.click(summary)
    expect(details.open).toBe(true)
  })

  it('wires a field label, control and error', () => {
    render(
      <Field label="Telefon" error="Geçerli bir telefon girin" required>
        {(props) => <Input {...props} />}
      </Field>,
    )
    const input = screen.getByLabelText(/Telefon/)
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('Geçerli bir telefon girin')
  })

  it('renders a labelled checkbox', async () => {
    render(<Checkbox label="KVKK metnini okudum" />)
    const box = screen.getByRole('checkbox', { name: 'KVKK metnini okudum' })
    await userEvent.click(box)
    expect(box).toBeChecked()
  })

  it('keeps the number stepper within bounds', async () => {
    function Harness() {
      const [value, setValue] = useState(1)
      return (
        <NumberStepper
          value={value}
          onChange={setValue}
          min={1}
          max={2}
          label="Yetişkin"
          decrementLabel="Azalt"
          incrementLabel="Artır"
        />
      )
    }
    render(<Harness />)
    expect(screen.getByRole('button', { name: 'Azalt' })).toBeDisabled()
    await userEvent.click(screen.getByRole('button', { name: 'Artır' }))
    expect(screen.getByRole('status')).toHaveTextContent('2')
    expect(screen.getByRole('button', { name: 'Artır' })).toBeDisabled()
  })

  it('marks the current step', () => {
    render(
      <Stepper
        label="Rezervasyon adımları"
        currentId="extras"
        steps={[
          { id: 'rooms', label: 'Oda' },
          { id: 'extras', label: 'Ek hizmetler' },
        ]}
      />,
    )
    expect(screen.getByText('Ek hizmetler').closest('[aria-current="step"]')).not.toBeNull()
  })

  it('opens a sheet and closes it with Escape', async () => {
    function Harness() {
      const [open, setOpen] = useState(true)
      return (
        <Sheet open={open} onClose={() => setOpen(false)} title="Fiyat özeti" closeLabel="Kapat">
          <p>özet</p>
        </Sheet>
      )
    }
    render(<Harness />)
    expect(screen.getByRole('dialog', { name: 'Fiyat özeti' })).toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('describes the photo that belongs in a placeholder', () => {
    render(<PhotoPlaceholder caption="Grup fotoğrafı, Kabe önünde" />)
    expect(screen.getByText('Grup fotoğrafı, Kabe önünde').closest('figure')).not.toBeNull()
  })
})
