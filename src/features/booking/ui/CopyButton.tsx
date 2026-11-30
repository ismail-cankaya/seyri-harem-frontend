import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { Button } from '@/shared/ui'

export function CopyButton({
  text,
  label,
  copiedLabel,
}: {
  text: string
  label: string
  copiedLabel: string
}) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard unavailable (permissions, old browser): the code stays visible to copy by hand.
    }
  }
  return (
    <Button variant="outline" size="sm" onClick={() => void copy()} aria-live="polite">
      {copied ? <Check aria-hidden className="size-4" /> : <Copy aria-hidden className="size-4" />}
      {copied ? copiedLabel : label}
    </Button>
  )
}
