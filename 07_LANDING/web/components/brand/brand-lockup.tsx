import Image from "next/image";
import { cn } from "@/lib/utils";

type BrandLockupProps = {
  className?: string;
  imageClassName?: string;
  textClassName?: string;
};

export function BrandLockup({
  className,
  imageClassName,
  textClassName,
}: BrandLockupProps) {
  return (
    <span className={cn("brand-lockup inline-flex shrink-0 items-center gap-2", className)}>
      <Image
        src="/images/packwise-tray-logo.png"
        alt=""
        width={640}
        height={420}
        className={cn("h-7 w-auto shrink-0 object-contain", imageClassName)}
      />
      <span className={cn("brand-wordmark font-bold tracking-[-0.03em] leading-none text-fg", textClassName)}>
        Pack<span className="ml-0.5 text-accent">Wise</span>
      </span>
    </span>
  );
}
