"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

export type BrandLockupProps = {
  className?: string;
  imageClassName?: string;
  textClassName?: string;
  textVisible?: boolean;
  animateText?: boolean;
  priority?: boolean;
};

export function BrandLockup({
  className,
  imageClassName,
  textClassName,
  textVisible = true,
  animateText = false,
  priority = true,
}: BrandLockupProps) {
  return (
    <span className={cn("brand-lockup inline-flex shrink-0 items-center gap-2.5", className)}>
      <Image
        src="/images/packwise-tray-logo.png"
        alt="PackWise"
        width={640}
        height={420}
        className={cn("h-7 w-auto shrink-0 object-contain drop-shadow-sm", imageClassName)}
        priority={priority}
      />
      {animateText ? (
        <motion.span
          animate={{
            display: textVisible ? "inline-flex" : "none",
            opacity: textVisible ? 1 : 0,
          }}
          transition={{ duration: 0.15 }}
          className={cn(
            "brand-wordmark inline-flex items-center font-bold text-[21px] tracking-[-0.03em] leading-none whitespace-nowrap text-fg",
            textClassName
          )}
        >
          Pack<span className="ml-0.5 text-accent">Wise</span>
        </motion.span>
      ) : textVisible ? (
        <span
          className={cn(
            "brand-wordmark inline-flex items-center font-bold text-[21px] tracking-[-0.03em] leading-none whitespace-nowrap text-fg",
            textClassName
          )}
        >
          Pack<span className="ml-0.5 text-accent">Wise</span>
        </span>
      ) : null}
    </span>
  );
}
