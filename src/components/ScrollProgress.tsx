"use client";

import React from "react";
import { motion, useScroll, useSpring } from "framer-motion";

export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const x = useSpring(scrollYProgress, { stiffness: 120, damping: 28 });
  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX: x }}
      className="fixed top-0 inset-x-0 h-[3px] z-[80] origin-left rtl:origin-right bg-gradient-to-r from-gold via-goldsoft to-crimson pointer-events-none"
    />
  );
}
