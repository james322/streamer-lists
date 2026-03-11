import { useTwitchEmbed } from '@/hooks/use-twitch-embed'

interface TwitchPlayerProps {
  channel: string
  muted?: boolean
  autoplay?: boolean
  className?: string
}

export function TwitchPlayer({
  channel,
  muted = false,
  autoplay = true,
  className = '',
}: TwitchPlayerProps) {
  const { containerRef } = useTwitchEmbed({
    channel,
    muted,
    autoplay,
    layout: 'video',
  })

  return <div ref={containerRef} className={`w-full h-full ${className}`} />
}
