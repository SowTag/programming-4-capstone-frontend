export function base64ToUint8Array(base64: string): Uint8Array {
  const binaryString = atob(base64)
  const bytes = new Uint8Array(binaryString.length)
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i)
  }
  return bytes
}

export function uint8ArrayToBase64(bytes: Uint8Array): string {
  let binary = ''
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary)
}

// Assume 1 bit per cell, packed into bytes. Let's assume the packing uses 8 bits per byte, 
// and the bit index within the byte is `index % 8` from LSB to MSB (or MSB to LSB).
// If "AAAQ...==" is all zeros except one, let's guess standard bitwise.
// Byte index = Math.floor(i / 8)
// Bit index = i % 8
// Value = (byte >> bit_index) & 1  ... usually bit 0 is LSB.
export class Bitfield {
  public data: Uint8Array
  public length: number

  constructor(length: number, buffer?: Uint8Array) {
    this.length = length
    const byteLength = Math.ceil(length / 8)
    if (buffer) {
      if (buffer.length !== byteLength) {
        // resize or copy
        this.data = new Uint8Array(byteLength)
        this.data.set(buffer.subarray(0, byteLength))
      } else {
        this.data = new Uint8Array(buffer)
      }
    } else {
      this.data = new Uint8Array(byteLength)
    }
  }

  get(index: number): boolean {
    if (index < 0 || index >= this.length) return false
    const byteIndex = Math.floor(index / 8)
    const bitIndex = index % 8
    return ((this.data[byteIndex] >> bitIndex) & 1) === 1
  }

  set(index: number, value: boolean) {
    if (index < 0 || index >= this.length) return
    const byteIndex = Math.floor(index / 8)
    const bitIndex = index % 8
    if (value) {
      this.data[byteIndex] |= 1 << bitIndex
    } else {
      this.data[byteIndex] &= ~(1 << bitIndex)
    }
  }

  toBase64(): string {
    return uint8ArrayToBase64(this.data)
  }

  static fromBase64(base64: string, length: number): Bitfield {
    return new Bitfield(length, base64ToUint8Array(base64))
  }
}
