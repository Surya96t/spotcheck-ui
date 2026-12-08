"use client"

import { usePathname } from "next/navigation"
import { useEffect, useRef, type ComponentProps } from "react"

/** A scrolling list that brings its current link (aria-current="page") into view, so the page
 *  you're on shows even when it sits far down a long side list. */
export function ScrollToCurrent(props: ComponentProps<"div">) {
  const ref = useRef<HTMLDivElement>(null)
  const pathname = usePathname()

  useEffect(() => {
    const list = ref.current
    const current = list?.querySelector<HTMLElement>('[aria-current="page"]')
    if (!list || !current) return
    const top = current.offsetTop
    const bottom = top + current.offsetHeight
    // Only move when the link is out of sight, and then centre it.
    if (top < list.scrollTop || bottom > list.scrollTop + list.clientHeight)
      list.scrollTop = top - (list.clientHeight - current.offsetHeight) / 2
  }, [pathname])

  return <div ref={ref} {...props} />
}
