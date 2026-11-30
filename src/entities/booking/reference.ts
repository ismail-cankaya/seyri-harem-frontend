import { z } from 'zod'

/** No 0/O, 1/I/L: the code is read aloud and typed from WhatsApp messages (ADR-0003). */
export const REFERENCE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
const REFERENCE_LENGTH = 6

export const referenceSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(new RegExp(`^SH-[${REFERENCE_ALPHABET}]{${REFERENCE_LENGTH}}$`))

export function generateReference(random: () => number = Math.random): string {
  let code = ''
  for (let i = 0; i < REFERENCE_LENGTH; i += 1) {
    code += REFERENCE_ALPHABET[Math.floor(random() * REFERENCE_ALPHABET.length)]
  }
  return `SH-${code}`
}

export function isValidReference(value: string): boolean {
  return referenceSchema.safeParse(value).success
}
