// Keep decorative traffic out of the initial navigation. The inline WebP is
// already usable if the optional download fails or the browser is offline.
(() => {
  if (!window.fetch || !window.AbortController || !window.IntersectionObserver) return
  const covers = new Map()
  const add = (href, file) => {
    const link = document.querySelector('.gallery .open[href="' + href + '"]')
    const img = link?.closest('.case')?.querySelector('.art img')
    if (img?.src.startsWith('data:image/webp;')) covers.set(img, file)
  }
  add('mist-beacon/', innerWidth <= 640 ? '/mist-beacon/preview560.webp' : '/mist-beacon/preview960.webp')
  add('ai-business/', '/ai-business/cover.webp')

  let timer, session
  async function upgrade(img, run) {
    const stop = new AbortController()
    const timeout = setTimeout(() => stop.abort(), 8500)
    const cancel = () => stop.abort()
    run.signal.addEventListener('abort', cancel)
    let object
    try {
      const result = await fetch(covers.get(img), {
        mode: 'same-origin', credentials: 'omit', redirect: 'error',
        priority: 'low', referrerPolicy: 'no-referrer', signal: stop.signal
      })
      if (!result.ok || !/^image\/webp\b/i.test(result.headers.get('Content-Type'))) return
      const blob = await result.blob()
      if (blob.size > 160000) return
      object = URL.createObjectURL(blob)
      const full = img.cloneNode(false)
      full.src = object
      await full.decode()
      if (session !== run || stop.signal.aborted || !img.isConnected) return
      img.replaceWith(full)
      covers.delete(img)
    } catch {
      // Navigation, failed decode or an interrupted transfer leaves the preview intact.
    } finally {
      clearTimeout(timeout)
      run.signal.removeEventListener('abort', cancel)
      if (object) URL.revokeObjectURL(object)
    }
  }
  const observer = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!session || !isIntersecting || !covers.has(target)) continue
      observer.unobserve(target)
      void upgrade(target, session)
    }
  })
  function pause() {
    clearTimeout(timer)
    observer.disconnect()
    session?.abort()
    session = null
  }
  function resume() {
    pause()
    if (document.hidden || !covers.size) return
    timer = setTimeout(() => {
      session = new AbortController()
      for (const img of covers.keys()) observer.observe(img)
    }, 550)
  }
  addEventListener('pagehide', pause)
  addEventListener('pageshow', resume)
  document.addEventListener('visibilitychange', resume)
  document.querySelector('.beacon-start')?.addEventListener('click', e => {
    if (e.button === 0 && !e.altKey && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.defaultPrevented) pause()
  })
})()
