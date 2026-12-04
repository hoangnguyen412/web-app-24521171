import { useEffect } from 'react'

export function useReelAutoplay(videoRef, cardRef, root) {
  useEffect(() => {
    const video = videoRef.current
    const target = cardRef.current
    if (!video || !target || !('IntersectionObserver' in window)) return undefined

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && entry.intersectionRatio >= 0.75) {
        const playRequest = video.play()
        if (playRequest && typeof playRequest.catch === 'function') playRequest.catch(() => {})
      } else {
        video.pause()
      }
    }, { root, threshold: 0.75 })

    observer.observe(target)
    return () => {
      video.pause()
      observer.disconnect()
    }
  }, [videoRef, cardRef, root])
}
