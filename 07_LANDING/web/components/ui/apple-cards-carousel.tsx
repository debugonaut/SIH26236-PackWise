"use client";
import React, {
  useEffect,
  useRef,
  useState,
  createContext,
  useContext,
} from "react";
import {
  IconArrowNarrowLeft,
  IconArrowNarrowRight,
  IconX,
  IconChevronRight,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "motion/react";
import type { ImageProps } from "next/image";
import { useOutsideClick } from "@/hooks/use-outside-click";
import { ENTER, FLUID } from "@/components/ui/reveal";

interface CarouselProps {
  items: React.ReactElement[];
  initialScroll?: number;
}

export type CarouselCard = {
  src: string;
  title: string;
  category: string;
  description?: string;
  tags?: string[];
  productCount?: string;
  content: React.ReactNode;
};

export const CarouselContext = createContext<{
  onCardClose: (index: number) => void;
  currentIndex: number;
}>({
  onCardClose: () => {},
  currentIndex: 0,
});

export const Carousel = ({ items, initialScroll = 0 }: CarouselProps) => {
  const carouselRef = React.useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = React.useState(false);
  const [canScrollRight, setCanScrollRight] = React.useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (carouselRef.current) {
      carouselRef.current.scrollLeft = initialScroll;
      checkScrollability();
    }
  }, [initialScroll]);

  const checkScrollability = () => {
    if (carouselRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = carouselRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth);
    }
  };

  const scrollLeft = () => {
    if (carouselRef.current) {
      carouselRef.current.scrollBy({ left: -400, behavior: "smooth" });
    }
  };

  const scrollRight = () => {
    if (carouselRef.current) {
      carouselRef.current.scrollBy({ left: 400, behavior: "smooth" });
    }
  };

  const isMobile = () => {
    return typeof window !== "undefined" && window.innerWidth < 768;
  };

  const handleCardClose = (index: number) => {
    if (carouselRef.current) {
      const cardWidth = isMobile() ? 224 : 320; // w-56 / md:w-80
      const gap = 16; // gap-4
      const scrollPosition = (cardWidth + gap) * (index + 1);
      carouselRef.current.scrollTo({
        left: scrollPosition,
        behavior: "smooth",
      });
      setCurrentIndex(index);
    }
  };

  return (
    <CarouselContext.Provider
      value={{ onCardClose: handleCardClose, currentIndex }}
    >
      <div className="relative w-full">
        <div
          className="flex w-full overflow-x-scroll overscroll-x-auto scroll-smooth py-10 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden md:py-14"
          ref={carouselRef}
          onScroll={checkScrollability}
        >
          <div className={cn("group/track flex flex-row items-stretch justify-start gap-4 pl-4 pr-4")}>
            {items.map((item, index) => (
              <motion.div
                initial={{
                  opacity: 0,
                  y: 28,
                  scale: 0.98,
                }}
                whileInView={{
                  opacity: 1,
                  y: 0,
                  scale: 1,
                }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{
                  duration: 0.65,
                  delay: 0.08 * index,
                  ease: FLUID,
                }}
                key={"card" + index}
                className="rounded-3xl shrink-0"
              >
                {item}
              </motion.div>
            ))}
          </div>
        </div>
        <div className="mr-10 flex justify-end gap-2">
          <button
            className="relative z-40 flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            onClick={scrollLeft}
            aria-label="Scroll left"
            disabled={!canScrollLeft}
          >
            <IconArrowNarrowLeft className="h-6 w-6 text-[#ff0000]" />
          </button>
          <button
            className="relative z-40 flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            onClick={scrollRight}
            aria-label="Scroll right"
            disabled={!canScrollRight}
          >
            <IconArrowNarrowRight className="h-6 w-6 text-[#ff0000]" />
          </button>
        </div>
      </div>
    </CarouselContext.Provider>
  );
};

export const Card = ({
  card,
  index,
  layout = false,
  revealTextOnHover = false,
}: {
  card: CarouselCard;
  index: number;
  layout?: boolean;
  revealTextOnHover?: boolean;
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const { onCardClose, currentIndex } = useContext(CarouselContext);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        handleClose();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  useOutsideClick(containerRef, () => handleClose());

  const handleOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    onCardClose(index);
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <div data-lenis-prevent className="fixed inset-0 z-50 h-screen overflow-auto">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 h-full w-full bg-black/80 backdrop-blur-lg"
            />
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              transition={{ duration: 0.35, ease: ENTER }}
              ref={containerRef}
              role="dialog"
              aria-modal="true"
              layoutId={layout ? `card-${card.title}` : undefined}
              className="relative z-[60] mx-auto my-10 h-fit max-w-5xl rounded-3xl border border-line bg-surface p-4 font-sans shadow-2xl md:p-10"
            >
              <button
                className="sticky top-4 right-0 ml-auto flex h-8 w-8 items-center justify-center rounded-full bg-fg transition-colors duration-300 hover:bg-accent"
                onClick={handleClose}
                aria-label="Close"
              >
                <IconX className="h-5 w-5 text-surface" />
              </button>
              <motion.p
                layoutId={layout ? `category-${card.title}` : undefined}
                className="num text-xs font-bold tracking-[0.18em] text-accent uppercase"
              >
                {card.category}
              </motion.p>
              <motion.p
                layoutId={layout ? `title-${card.title}` : undefined}
                className="mt-3 text-2xl font-bold tracking-[-0.025em] text-fg md:text-4xl"
              >
                {card.title}
              </motion.p>
              <div className="py-8 md:py-10">{card.content}</div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      <motion.button
        layoutId={layout ? `card-${card.title}` : undefined}
        onClick={handleOpen}
        aria-label={card.title}
        className={cn(
          "group/card relative z-10 flex h-80 w-60 flex-col items-start justify-between overflow-hidden rounded-3xl bg-surface-2 text-left",
          "md:h-[32rem] md:w-72 md:hover:w-[460px] md:group-hover/track:not-[&:hover]:w-[220px]",
          "transition-[width,transform,box-shadow] duration-500 ease-[cubic-bezier(0.25,1,0.5,1)] will-change-[width] shadow-md hover:shadow-2xl cursor-pointer",
          "after:absolute after:inset-0 after:bg-black/40 after:opacity-0 md:group-hover/track:not-[&:hover]:after:opacity-100 after:transition-opacity after:duration-500 after:pointer-events-none",
          "border border-line/60"
        )}
      >
        {/* Top Header Scrim & Pills (only shown if not in revealTextOnHover mode) */}
        {!revealTextOnHover && (
          <>
            <div className="pointer-events-none absolute inset-x-0 top-0 z-30 h-1/3 bg-gradient-to-b from-black/80 via-black/25 to-transparent transition-opacity duration-400 ease-out" />
            <div className="relative z-40 p-5 md:p-6 w-full flex items-center justify-between">
              <span className="inline-flex text-left font-sans text-xs font-semibold tracking-wide text-white/95 uppercase px-2.5 py-1 rounded-full bg-black/40 backdrop-blur-md border border-white/20">
                {card.category}
              </span>
              {card.productCount && (
                <span className="text-[11px] font-medium text-white/80 px-2 py-0.5 rounded-full bg-white/10 backdrop-blur-xs">
                  {card.productCount}
                </span>
              )}
            </div>
          </>
        )}

        {/* Bottom Content Scrim & Labels */}
        <div
          className={cn(
            "pointer-events-none absolute inset-x-0 bottom-0 z-30 transition-all duration-300 ease-out",
            revealTextOnHover
              ? "h-1/3 bg-gradient-to-t from-black/85 via-black/35 to-transparent group-hover/card:h-2/5 group-hover/card:from-black/90 group-hover/card:via-black/50"
              : "h-3/4 bg-gradient-to-t from-black/95 via-black/60 to-transparent"
          )}
        />
        <div className="relative z-40 p-5 md:p-6 w-full text-white flex flex-col justify-end mt-auto">
          {/* Line 1: Product Category Name */}
          <h3 className="text-left font-sans text-xl md:text-2xl font-bold tracking-tight text-white drop-shadow-md">
            {card.title}
          </h3>

          {/* Line 2: Revealed exclusively on hover */}
          {revealTextOnHover ? (
            <div className="mt-2 flex items-center gap-1.5 text-xs md:text-sm font-semibold text-accent-light opacity-0 group-hover/card:opacity-100 translate-y-2 group-hover/card:translate-y-0 transition-all duration-300 ease-out">
              <span>Inspect physical model and items</span>
              <IconChevronRight className="w-4 h-4 transition-transform group-hover/card:translate-x-1" />
            </div>
          ) : (
            // Default card layout
            <>
              {card.description && (
                <p className="mt-1.5 text-xs md:text-sm font-medium text-white/85 line-clamp-2">
                  {card.description}
                </p>
              )}
              {card.tags && card.tags.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {card.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md bg-white/20 backdrop-blur-md text-white border border-white/20"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        <BlurImage
          src={card.src}
          alt={card.title}
          fill
          className="absolute inset-0 z-10 object-cover"
        />
      </motion.button>
    </>
  );
};

export const BlurImage = ({
  height,
  width,
  src,
  className,
  alt,
  // `fill` is next/image-only; strip it so it never reaches the DOM <img>.
  fill: _fill,
  ...rest
}: ImageProps) => {
  const [isLoading, setLoading] = useState(true);
  const imgRef = React.useRef<HTMLImageElement>(null);

  // Cached images can finish loading before React attaches onLoad.
  const syncLoaded = (node: HTMLImageElement | null) => {
    if (node && node.complete && node.naturalWidth > 0) {
      setLoading(false);
    }
  };

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={(node) => {
        imgRef.current = node;
        syncLoaded(node);
      }}
      className={cn(
        "h-full w-full transition duration-300",
        isLoading ? "blur-sm" : "blur-0",
        className,
      )}
      onLoad={() => setLoading(false)}
      src={src as string}
      width={width}
      height={height}
      loading="lazy"
      decoding="async"
      alt={alt ? alt : "Background of a beautiful view"}
      {...rest}
    />
  );
};
