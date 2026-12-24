import { useEffect, useRef, useState } from "react";

export function usePlayback(duration: number, autoplay = false) {
  const stage = useRef<HTMLDivElement>(null);
  const [time, setTime] = useState(autoplay ? duration : 0);
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = stage.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(node);
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    if (autoplay && !motion.matches) {
      setTime(0);
      setPlaying(true);
    }
    const stop = () => {
      if (!motion.matches) return;
      setPlaying(false);
      if (autoplay) setTime(duration);
    };
    motion.addEventListener("change", stop);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", stop);
    };
  }, [autoplay, duration]);

  const ended = time >= duration;
  useEffect(() => {
    if (!playing || !visible || ended) return;
    const timer = window.setInterval(() => setTime(t => Math.min(t + 50, duration)), 50);
    return () => window.clearInterval(timer);
  }, [playing, visible, duration, ended]);

  function toggle() {
    if (ended) setTime(0);
    setPlaying(ended || !playing);
  }

  function finish() {
    setPlaying(false);
    setTime(duration);
  }

  return { stage, time, playing: playing && !ended, ended, toggle, finish, seek: setTime };
}
