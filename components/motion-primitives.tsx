"use client";

import { ReactNode } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import ReactLenis from "lenis/react";
import { ArrowDown, ArrowRight } from "reicon-react";

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function SmoothScroll({ children }: { children: ReactNode }) {
  return (
    <ReactLenis root options={{ syncTouch: false, touchMultiplier: 1 }}>
      {children}
    </ReactLenis>
  );
}

export function FadeInStagger({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      variants={{
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.15 } },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function FadeInItem({
  children,
  className,
  y = 30,
}: {
  children: ReactNode;
  className?: string;
  y?: number;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.8, ease: EASE_OUT_EXPO },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function FadeIn({
  children,
  className,
  y = 30,
}: {
  children: ReactNode;
  className?: string;
  y?: number;
}) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      variants={{
        hidden: { opacity: 0, y },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.8, ease: EASE_OUT_EXPO },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function SlideArrowLink({
  href,
  label,
  direction = "right",
  className,
}: {
  href: string;
  label: string;
  direction?: "down" | "right";
  className?: string;
}) {
  const isDown = direction === "down";
  const Icon = isDown ? ArrowDown : ArrowRight;
  const iconSize = isDown ? 25 : 20;
  const boxClass = isDown ? "w-7 h-7" : "w-5 h-5";

  const exitVariant = isDown ? { y: "150%" } : { x: "150%" };
  const enterInitial = isDown ? { y: "-150%" } : { x: "-150%" };
  const enterTarget = isDown ? { y: "0%" } : { x: "0%" };
  const restVariant = isDown ? { y: "0%" } : { x: "0%" };

  return (
    <motion.div whileHover="hover" initial="initial">
      <Link href={href} className={className}>
        <span>{label}</span>
        <div
          className={`relative overflow-hidden ${boxClass} flex items-center justify-center transition-colors duration-300`}
        >
          <motion.div
            variants={{
              initial: restVariant,
              hover: exitVariant,
            }}
            transition={{ duration: 0.3, ease: "anticipate" }}
            className="absolute flex items-center justify-center"
          >
            <Icon size={iconSize} />
          </motion.div>
          <motion.div
            variants={{
              initial: enterInitial,
              hover: enterTarget,
            }}
            transition={{
              duration: 0.3,
              ease: "easeOut",
              delay: isDown ? 0.05 : 0.1,
            }}
            className="absolute flex items-center justify-center"
          >
            <Icon size={iconSize} />
          </motion.div>
        </div>
      </Link>
    </motion.div>
  );
}
