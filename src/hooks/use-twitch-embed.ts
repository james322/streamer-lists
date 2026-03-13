import { useCallback, useEffect, useRef, useState } from 'react'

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
        setChannel: (channel: string) => void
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
  layout?: 'video' | 'video-with-chat'
}

export function useTwitchEmbed({
  channel,
  parent,
  width = '100%',
  height = '100%',
  autoplay = true,
  muted = false,
  theme = 'dark',
  layout = 'video',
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

  const [isScriptLoaded, setIsScriptLoaded] = useState(
    () => typeof window !== 'undefined' && !!window.Twitch,
  )
  const [containerElement, setContainerElement] =
    useState<HTMLDivElement | null>(null)
  const embedRef = useRef<TwitchPlayer | null>(null)
  const embedInstanceRef = useRef<InstanceType<
    NonNullable<Window['Twitch']>['Embed']
  > | null>(null)
  const containerIdRef = useRef<string | null>(null)

  // Generate stable unique ID once
  useEffect(() => {
    containerIdRef.current = `twitch-embed-${Math.random().toString(36).substr(2, 12)}`
  }, [])

  // Callback ref to get the container element
  const containerRef = useCallback((node: HTMLDivElement | null) => {
    if (node) {
      setContainerElement(node)
    }
  }, [])

  // Load Twitch embed script
  useEffect(() => {
    if (window.Twitch) {
      setIsScriptLoaded(true)
      return
    }

    const existingScript = document.querySelector(
      'script[src="https://embed.twitch.tv/embed/v1.js"]',
    )

    if (existingScript) {
      // Script is already being loaded, wait for it
      const checkTwitch = setInterval(() => {
        if (window.Twitch) {
          setIsScriptLoaded(true)
          clearInterval(checkTwitch)
        }
      }, 100)
      return () => clearInterval(checkTwitch)
    }

    const script = document.createElement('script')
    script.src = 'https://embed.twitch.tv/embed/v1.js'
    script.async = true
    script.onload = () => {
      setIsScriptLoaded(true)
    }
    document.body.appendChild(script)

    return () => {
      // Don't remove the script as it might be used by other instances
    }
  }, [])

  // Create/destroy embed when channel or script state changes
  useEffect(() => {
    if (!isScriptLoaded || !containerElement || !channel) return
    if (!containerIdRef.current) return

    const twitch = window.Twitch
    if (!twitch) return

    // If embed already exists, just switch channel
    if (embedRef.current && embedInstanceRef.current) {
      embedInstanceRef.current.setChannel(channel)
      return
    }

    containerElement.id = containerIdRef.current

    const parents = parent
      ? [parent]
      : [import.meta.env.VITE_TWITCH_PARENT as string]

    const embed = new twitch.Embed(containerIdRef.current, {
      width,
      height,
      channel,
      parent: parents,
      autoplay,
      muted,
      theme,
      layout,
    })

    embedInstanceRef.current = embed
    embedRef.current = embed.getPlayer()

    return () => {
      embedRef.current = null
      embedInstanceRef.current = null
      // Clean up by removing the embed iframe
      const iframe = containerElement.querySelector('iframe')
      if (iframe) {
        iframe.remove()
      }
    }
  }, [
    channel,
    parent,
    width,
    height,
    autoplay,
    muted,
    theme,
    layout,
    isScriptLoaded,
    containerElement,
  ])

  return { containerRef, player: embedRef.current, isReady: !!embedRef.current }
}
