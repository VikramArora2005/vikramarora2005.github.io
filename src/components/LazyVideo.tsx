import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { registerAudible } from '../lib/sound'
import { useReducedMotion, saveData } from '../lib/env'

interface Props {
  src: string
  poster?: string
  className?: string
  /** Loads only when near the viewport; plays only while visible. */
  autoPlay?: boolean
  loop?: boolean
  audible?: boolean
  eager?: boolean
  startAt?: number
  /** Pause the element regardless of visibility (e.g. viewer open). */
  hold?: boolean
  onTime?: (t: number) => void
  label?: string
}

const LazyVideo = forwardRef<HTMLVideoElement, Props>(function LazyVideo(
  { src, poster, className, autoPlay = true, loop = true, audible = false, eager = false, startAt = 0, hold = false, onTime, label },
  ref,
) {
  const el = useRef<HTMLVideoElement>(null)
  useImperativeHandle(ref, () => el.current as HTMLVideoElement)
  const [near, setNear] = useState(eager)
  const [visible, setVisible] = useState(false)
  const reduced = useReducedMotion()

  useEffect(() => {
    const v = el.current
    if (!v) return
    // phones load less ahead of the viewport to save bandwidth
    const margin = window.innerWidth < 1024 ? '40% 0px 40% 0px' : '80% 0px 80% 0px'
    const nearObs = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: margin })
    const visObs = new IntersectionObserver(([e]) => setVisible(e.isIntersecting && e.intersectionRatio > 0.2), {
      threshold: [0, 0.2, 0.5],
    })
    nearObs.observe(v)
    visObs.observe(v)
    return () => {
      nearObs.disconnect()
      visObs.disconnect()
    }
  }, [])

  useEffect(() => {
    const v = el.current
    if (!v || !audible) return
    return registerAudible(v)
  }, [audible])

  useEffect(() => {
    const v = el.current
    if (!v || !near) return
    const shouldPlay = autoPlay && visible && !hold && !reduced && !saveData()
    if (shouldPlay) {
      const p = v.play()
      if (p) p.catch(() => {})
    } else if (!v.paused) v.pause()
  }, [near, visible, autoPlay, hold, reduced])

  useEffect(() => {
    const v = el.current
    if (!v || !onTime) return
    let raf = 0
    const tick = () => {
      onTime(v.currentTime)
      raf = requestAnimationFrame(tick)
    }
    const start = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(tick)
    }
    const stop = () => cancelAnimationFrame(raf)
    v.addEventListener('play', start)
    v.addEventListener('pause', stop)
    return () => {
      stop()
      v.removeEventListener('play', start)
      v.removeEventListener('pause', stop)
    }
  }, [onTime])

  return (
    <video
      ref={el}
      className={className}
      src={near ? src : undefined}
      poster={poster}
      muted
      loop={loop}
      playsInline
      preload={near ? 'metadata' : 'none'}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      tabIndex={-1}
      disablePictureInPicture
      onLoadedMetadata={(e) => {
        if (startAt) e.currentTarget.currentTime = startAt
      }}
    />
  )
})

export default LazyVideo
