"use client";

import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

export default function SiteMotion({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 110, damping: 28, restDelta: 0.001 });
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  useEffect(() => {
    const targets = document.querySelectorAll<HTMLElement>("main section, main article, footer section");
    targets.forEach((element) => element.classList.add("jge-reveal"));
    if (reduceMotion || !("IntersectionObserver" in window)) {
      targets.forEach((element) => element.classList.add("jge-revealed"));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("jge-revealed");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -36px 0px" });
    targets.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [pathname, reduceMotion]);

  return <>
    <motion.div aria-hidden="true" className="site-scroll-progress" style={{ scaleX: reduceMotion ? 0 : scaleX }} />
    {ready && !reduceMotion && <motion.div key={`intro-${pathname}`} aria-hidden="true" className="site-intro-sweep" initial={{ scaleX: 1, opacity: 1 }} animate={{ scaleX: 0, opacity: 0 }} transition={{ duration: 0.62, ease: [0.76, 0, 0.24, 1] }} />}
    <AnimatePresence mode="wait" initial={false}>
      <motion.div key={pathname} className="site-page-motion" initial={reduceMotion || !ready ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={reduceMotion ? undefined : { opacity: 0 }} transition={{ duration: reduceMotion ? 0 : 0.24, ease: "easeOut" }}>
        {children}
      </motion.div>
    </AnimatePresence>
  </>;
}
