import { adjectives, nouns } from './words'

function randomArrayPick(arr: any[]) {
  return arr[Math.floor(Math.random() * arr.length)]
}

export function generateRandomUsername(): string {
  const number = Math.floor(Math.random() * 9000 + 1000)
  return `${randomArrayPick(adjectives)}.${randomArrayPick(nouns)}.${number}`
}

export function calculatePasswordEntropy(password: string): number {
  const length = password.length
  if (length === 0) return 0

  let poolSize = 0

  const charSets = [
    { regex: /[a-z]/, size: 26 },
    { regex: /[A-Z]/, size: 26 },
    { regex: /[0-9]/, size: 10 },
    { regex: /[^a-zA-Z0-9]/, size: 33 },
  ]

  charSets.forEach((set) => {
    if (set.regex.test(password)) {
      poolSize += set.size
    }
  })

  const entropy = length * Math.log2(poolSize)

  return parseFloat(entropy.toFixed(2))
}
