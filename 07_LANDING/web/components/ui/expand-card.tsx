"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { IconX } from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { useOutsideClick } from "@/hooks/use-outside-click";

interface ExpandCardContextType {
  openId: string | null;
  open: (id: string) => void;
  close: () => void;
  isOpen: (id: string) => boolean;
  scrimOpacity: number;
}

const ExpandCardContext = React.createContext<ExpandCardContextType | null>(null);

const CurrentCardIdContext = React.createContext<string | null>(null);

export function useExpandCard() {
  const context = React.useContext(ExpandCardContext);
  if (!context) {
    throw new Error("useExpandCard must be used within an <ExpandCards> provider");
  }
  return context;
}

export function useCurrentCardId() {
  return React.useContext(CurrentCardIdContext);
}

export interface ExpandCardsProps {
  children?: React.ReactNode;
  scrimOpacity?: number;
  openId?: string | null;
  onOpenChange?: (id: string | null) => void;
}

export function ExpandCards({
  children,
  scrimOpacity = 0.72,
  openId: controlledOpenId,
  onOpenChange,
}: ExpandCardsProps) {
  const [uncontrolledOpenId, setUncontrolledOpenId] = React.useState<string | null>(null);
  const openId = controlledOpenId !== undefined ? controlledOpenId : uncontrolledOpenId;

  const open = React.useCallback(
    (id: string) => {
      if (onOpenChange) {
        onOpenChange(id);
      } else {
        setUncontrolledOpenId(id);
      }
    },
    [onOpenChange]
  );

  const close = React.useCallback(() => {
    if (onOpenChange) {
      onOpenChange(null);
    } else {
      setUncontrolledOpenId(null);
    }
  }, [onOpenChange]);

  const isOpen = React.useCallback((id: string) => openId === id, [openId]);

  return (
    <ExpandCardContext.Provider value={{ openId, open, close, isOpen, scrimOpacity }}>
      {children}
    </ExpandCardContext.Provider>
  );
}

export interface ExpandCardTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  id: string;
  className?: string;
  children?: React.ReactNode;
}

export function ExpandCardTrigger({
  id,
  className,
  children,
  ...props
}: ExpandCardTriggerProps) {
  const { open, isOpen } = useExpandCard();

  return (
    <CurrentCardIdContext.Provider value={id}>
      <motion.button
        type="button"
        layoutId={`expand-card-surface-${id}`}
        onClick={() => open(id)}
        aria-expanded={isOpen(id)}
        className={cn(
          "relative overflow-hidden text-left focus:outline-hidden cursor-pointer",
          className
        )}
        {...(props as any)}
      >
        {children}
      </motion.button>
    </CurrentCardIdContext.Provider>
  );
}

export interface ExpandCardSharedProps {
  part: string;
  id?: string;
  as?: "span" | "div";
  layout?: "position" | "size" | boolean;
  className?: string;
  children?: React.ReactNode;
}

export function ExpandCardShared({
  part,
  id: explicitId,
  as: Component = "span",
  layout = true,
  className,
  children,
}: ExpandCardSharedProps) {
  const inheritedId = useCurrentCardId();
  const id = explicitId ?? inheritedId;

  if (!id) {
    return <span className={className}>{children}</span>;
  }

  const MotionComponent = Component === "div" ? motion.div : motion.span;

  return (
    <MotionComponent
      layout={layout}
      layoutId={`expand-card-shared-${part}-${id}`}
      className={className}
    >
      {children}
    </MotionComponent>
  );
}

export interface ExpandCardPanelProps {
  children: ((card: { id: string }) => React.ReactNode) | React.ReactNode;
  className?: string;
  contentClassName?: string;
  labelledBy?: (id: string) => string;
  describedBy?: (id: string) => string;
  initialFocusRef?: React.RefObject<HTMLElement | null>;
}

export function ExpandCardPanel({
  children,
  className,
  contentClassName,
  labelledBy,
  describedBy,
  initialFocusRef,
}: ExpandCardPanelProps) {
  const { openId, close, scrimOpacity } = useExpandCard();
  const panelRef = React.useRef<HTMLDivElement>(null);

  useOutsideClick(panelRef, () => {
    if (openId) close();
  });

  React.useEffect(() => {
    if (!openId) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    if (initialFocusRef?.current) {
      initialFocusRef.current.focus();
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        close();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [openId, close, initialFocusRef]);

  return (
    <AnimatePresence>
      {openId && (
        <CurrentCardIdContext.Provider value={openId}>
          <div
            data-lenis-prevent
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          >
            {/* Scrim Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: scrimOpacity }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={close}
              className="fixed inset-0 bg-black/80 backdrop-blur-md"
              aria-hidden="true"
            />

            {/* Expanded Card Surface */}
            <motion.div
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={labelledBy ? labelledBy(openId) : undefined}
              aria-describedby={describedBy ? describedBy(openId) : undefined}
              layoutId={`expand-card-surface-${openId}`}
              data-lenis-prevent
              className={cn(
                "relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-2xl font-sans",
                className
              )}
            >
              <button
                type="button"
                onClick={close}
                aria-label="Close detail panel"
                className="absolute top-4 right-4 sm:top-5 sm:right-5 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-surface-2/90 text-fg hover:bg-surface-3 transition-colors border border-line/80 backdrop-blur-md cursor-pointer focus:outline-hidden shadow-xs"
              >
                <IconX className="h-4 w-4" />
              </button>

              <div className={cn("w-full", contentClassName)}>
                {typeof children === "function" ? children({ id: openId }) : children}
              </div>
            </motion.div>
          </div>
        </CurrentCardIdContext.Provider>
      )}
    </AnimatePresence>
  );
}

export interface ExpandCardBodyProps {
  children?: React.ReactNode;
  className?: string;
}

export function ExpandCardBody({ children, className }: ExpandCardBodyProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 16 }}
      transition={{ duration: 0.35, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
