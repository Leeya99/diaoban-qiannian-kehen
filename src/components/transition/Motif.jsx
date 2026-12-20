import GoldfishMotif from './motifs/GoldfishMotif.jsx'
import FishtailMotif from './motifs/FishtailMotif.jsx'
import LotusMotif from './motifs/LotusMotif.jsx'
import CraneMotif from './motifs/CraneMotif.jsx'
import SealMotif from './motifs/SealMotif.jsx'
import BambooMotif from './motifs/BambooMotif.jsx'

// 图案层入口：按 config/transitions.js 的 motif id 选择对应色版图层（金鱼与五幅国画底稿均为位图分层）
const MOTIFS = {
  goldfish: GoldfishMotif,
  fishtail: FishtailMotif,
  lotus: LotusMotif,
  crane: CraneMotif,
  seal: SealMotif,
  bamboo: BambooMotif,
}

export default function Motif({ motif }) {
  const C = MOTIFS[motif] || GoldfishMotif
  return <C />
}
