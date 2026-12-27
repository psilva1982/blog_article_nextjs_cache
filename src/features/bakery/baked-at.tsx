import { formatTime } from './format'

export function BakedAt({ time }: { time: string }) {
  return <small>Fornada das {formatTime(time)}</small>
}
