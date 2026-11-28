import { useEffect, useState } from 'react'
import Intro from './components/Intro'
import Cursor from './components/Cursor'
import Viewer from './components/Viewer'
import { TopBar, TimelineNav } from './components/Chrome'
import Hero from './sections/Hero'
import Films from './sections/Films'
import Approach from './sections/Approach'
import Sound from './sections/Sound'
import Clients from './sections/Clients'
import Tools from './sections/Tools'
import Beyond from './sections/Beyond'
import Contact from './sections/Contact'
import { startScroll, ScrollTrigger } from './lib/scroll'
import { initViewer } from './lib/viewer'

export default function App() {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    startScroll()
    initViewer()
    const onLoad = () => ScrollTrigger.refresh()
    window.addEventListener('load', onLoad)
    document.fonts?.ready.then(onLoad)
    return () => window.removeEventListener('load', onLoad)
  }, [])

  return (
    <>
      <a className="skip" href="#films">
        Skip to the films
      </a>
      <Intro onDone={() => setReady(true)} />
      <TopBar />
      <main>
        <Hero ready={ready} />
        <Films />
        <Approach />
        <Sound />
        <Clients />
        <Tools />
        <Beyond />
        <Contact />
      </main>
      <TimelineNav />
      <Viewer />
      <Cursor />
      <div className="grain" aria-hidden />
    </>
  )
}
