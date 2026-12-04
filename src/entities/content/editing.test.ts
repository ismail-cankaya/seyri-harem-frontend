import type { Faq } from './model'
import { moveFaq, readingMinutes, splitParagraphs } from './editing'

const faq = (id: string, category: Faq['category']): Faq => ({
  id,
  category,
  question: id,
  answer: id,
})

describe('content editing helpers', () => {
  it('moves a question within its own category only', () => {
    const faqs = [
      faq('a', 'general'),
      faq('p', 'payment'),
      faq('b', 'general'),
      faq('c', 'general'),
    ]
    expect(moveFaq(faqs, 'b', 'up').map((entry) => entry.id)).toEqual(['b', 'p', 'a', 'c'])
    expect(moveFaq(faqs, 'b', 'down').map((entry) => entry.id)).toEqual(['a', 'p', 'c', 'b'])
    expect(moveFaq(faqs, 'a', 'up')).toBe(faqs)
    expect(moveFaq(faqs, 'p', 'down')).toBe(faqs)
  })

  it('splits paragraphs on empty lines and estimates reading time', () => {
    expect(splitParagraphs('Bir\nsatır.\n\n  \n\nİkinci paragraf.\n')).toEqual([
      'Bir satır.',
      'İkinci paragraf.',
    ])
    expect(readingMinutes(['kelime '.repeat(450)])).toBe(2)
    expect(readingMinutes([''])).toBe(1)
  })
})
