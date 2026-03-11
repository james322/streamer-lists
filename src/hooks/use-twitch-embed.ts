import { useEffect, useRef } from 'react'

declare global {
  interface Window {
    Twitch?: {
      Embed: new (
        containerId: string,
        options: {
          width: string | number
          height: string | number
          channel?: string
          video?: string
          collection?: string
          layout?: 'video' | 'video-with-chat'
          theme?: 'light' | 'dark'
          parent?: Array<string>
          muted?: boolean
          autoplay?: boolean
          time?: string
        },
      ) => {
        getPlayer: () => {
          play: () => void
          pause: () => void
          setVolume: (volume: number) => void
          getVolume: () => number
          setMuted: (muted: boolean) => void
          isMuted: () => boolean
          setChannel: (channel: string) => void
          getChannel: () => string
          seek: (timestamp: number) => void
          getCurrentTime: () => number
          getDuration: () => number
          getEnded: () => boolean
          getPlaybackStats: () => {
            backendVersion: string
            bufferSize: number
            codecs: string
            displayResolution: string
            fps: number
            hlsLatencyBroadcaster: number
            memoryUsage: string
            playbackRate: number
            skippedFrames: number
            url: string
            videoResolution: string
          }
          getQuality: () => string
          getQualities: () => Array<{
            name: string
            group: string
            code: string
          }>
          setQuality: (quality: string) => void
          setVideo: (videoId: string, timestamp?: number) => void
          getVideo: () => string
          isPaused: () => boolean
          enableCaptions: (language?: string) => void
          disableCaptions: () => void
          setCaptionStyles: (styles: {
            font?: string
            fontSize?: string
            fontWeight?: string
            fontStyle?: string
            color?: string
            backgroundColor?: string
            textAlign?: string
          }) => void
          setFullscreen: (fullscreen: boolean) => void
          getFullscreen: () => boolean
          requestPictureInPicture: () => Promise<void>
          exitPictureInPicture: () => Promise<void>
        }
        addEventListener: (event: string, callback: () => void) => void
        removeEventListener: (event: string, callback: () => void) => void
      }
    }
  }
}

interface UseTwitchEmbedOptions {
  channel: string | null
  parent?: string
  width?: string | number
  height?: string | number
  autoplay?: boolean
  muted?: boolean
  theme?: 'light' | 'dark'
}

export function useTwitchEmbed({
  channel,
  parent,
  width = '100%',
  height = '100%',
  autoplay = true,
  muted = false,
  theme = 'dark',
}: UseTwitchEmbedOptions) {
  type TwitchPlayer = {
    play: () => void
    pause: () => void
    setVolume: (volume: number) => void
    getVolume: () => number
    setMuted: (muted: boolean) => void
    isMuted: () => boolean
    setChannel: (channel: string) => void
    getChannel: () => string
    seek: (timestamp: number) => void
    getCurrentTime: () => number
    getDuration: () => number
    getEnded: () => boolean
    getPlaybackStats: () => {
      backendVersion: string
      bufferSize: number
      codecs: string
      displayResolution: string
      fps: number
      hlsLatencyBroadcaster: number
      memoryUsage: string
      playbackRate: number
      skippedFrames: number
      url: string
      videoResolution: string
    }
    getQuality: () => string
    getQualities: () => Array<{ name: string; group: string; code: string }>
    setQuality: (quality: string) => void
    setVideo: (videoId: string, timestamp?: number) => void
    getVideo: () => string
    isPaused: () => boolean
    enableCaptions: (language?: string) => void
    disableCaptions: () => void
    setCaptionStyles: (styles: {
      font?: string
      fontSize?: string
      fontWeight?: string
      fontStyle?: string
      color?: string
      backgroundColor?: string
      textAlign?: string
    }) => void
    setFullscreen: (fullscreen: boolean) => void
    getFullscreen: () => boolean
    requestPictureInPicture: () => Promise<void>
    exitPictureInPicture: () => Promise<void>
  }

  const embedRef = useRef<TwitchPlayer | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Load Twitch embed script if not already loaded
    if (!window.Twitch) {
      const script = document.createElement('script')
      script.src = 'https://embed.twitch.tv/embed/v1.js'
      script.async = true
      document.body.appendChild(script)

      return () => {
        document.body.removeChild(script)
      }
    }
  }, [])

  useEffect(() => {
    const twitch = window.Twitch
    if (!twitch || !containerRef.current || !channel) return

    const containerId = `twitch-embed-${Math.random().toString(36).substr(2, 9)}`
    containerRef.current.id = containerId

    const parents = parent ? [parent] : [window.location.hostname]

    const embed = new twitch.Embed(containerId, {
      width,
      height,
      channel,
      parent: parents,
      autoplay,
      muted,
      theme,
    })

    embedRef.current = embed.getPlayer()

    return () => {
      // Clean up by removing the container's children
      if (containerRef.current) {
        containerRef.current.innerHTML = ''
      }
      embedRef.current = null
    }
  }, [channel, parent, width, height, autoplay, muted, theme])

  return { containerRef, player: embedRef.current }
}
