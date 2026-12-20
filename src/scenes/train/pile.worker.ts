import { weavePile } from './pile'

self.onmessage = ({ data: { pixels, seed } }) => {
  weavePile(pixels, seed)
  self.postMessage(pixels, { transfer: [pixels.data.buffer] })
}
