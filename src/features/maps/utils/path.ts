/**
 * Deserializes a binpacked Uint8Array back into a path
 * @param {{x: number, y: number}} start the starting point of the path
 * @param {Uint8Array} buffer the bit-packed buffer to deserialize
 * @returns {{x: number, y: number}[]}
 */
export function deserializePath({
  start,
  buffer,
}: {
  start: { x: number; y: number }
  buffer: Uint8Array
}) {
  const path = [{ ...start }]
  let current = { ...start }

  for (let i = 0; i < buffer.length; i++) {
    const byte = buffer[i]
    const high = (byte >> 4) & 0b1111
    const low = byte & 0b1111

    const steps = [high, low]

    for (const step of steps) {
      if (step === 0) {
        return path
      }

      const horizontal = (step >> 2) & 0b11
      const vertical = step & 0b11

      let dx = 0
      if (horizontal === 0b10) {
        dx = -1
      }
      if (horizontal === 0b01) {
        dx = 1
      }

      let dy = 0
      if (vertical === 0b01) {
        dy = -1
      }
      if (vertical === 0b10) {
        dy = 1
      }

      current = { x: current.x + dx, y: current.y + dy }
      path.push({ ...current })
    }
  }

  return path
}
