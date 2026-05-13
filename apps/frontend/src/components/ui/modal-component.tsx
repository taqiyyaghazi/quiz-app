import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children?: React.ReactNode;
  className?: string;
  size?: "sm" | "md" | "lg";
  showCloseButton?: boolean;
}

export function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  className,
  size = "md",
  showCloseButton = true,
}: ModalProps) {
  const [shouldRender, setShouldRender] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 10);
      return () => clearTimeout(timer);
    } else {
      setIsVisible(false);
      const timer = setTimeout(() => {
        setShouldRender(false);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Lock body scroll and register Esc key press when visible
  useEffect(() => {
    if (shouldRender) {
      document.body.style.overflow = "hidden";
      const handleEscape = (e: KeyboardEvent) => {
        if (e.key === "Escape") onClose();
      };
      window.addEventListener("keydown", handleEscape);
      return () => {
        document.body.style.overflow = "";
        window.removeEventListener("keydown", handleEscape);
      };
    }
  }, [shouldRender, onClose]);

  if (!shouldRender) return null;

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const sizeClasses = {
    sm: "sm:max-w-sm",
    md: "sm:max-w-md",
    lg: "sm:max-w-lg",
  };

  return (
    <div
      onClick={handleBackdropClick}
      className={cn(
        "fixed inset-0 z-50 flex justify-center p-0 transition-all duration-300 ease-out items-end sm:items-center sm:p-4",
        isVisible
          ? "bg-slate-900/40 backdrop-blur-sm opacity-100 pointer-events-auto"
          : "bg-slate-900/0 backdrop-blur-none opacity-0 pointer-events-none",
      )}
    >
      <div
        className={cn(
          "relative flex w-full flex-col bg-white shadow-xl transition-all duration-300 ease-out overflow-hidden",
          // Mobile styles: bottom sheet sliding up
          "max-h-[90vh] rounded-t-3xl rounded-b-none border-t border-slate-100/80",
          isVisible
            ? "translate-y-0 opacity-100"
            : "translate-y-full opacity-0",
          // Desktop styles: centered dialog popping and scaling
          "sm:max-h-[85vh] sm:rounded-2xl sm:border sm:border-slate-100",
          isVisible
            ? "sm:scale-100 sm:translate-y-0 sm:opacity-100"
            : "sm:scale-95 sm:translate-y-4 sm:opacity-0",
          sizeClasses[size],
          className,
        )}
      >
        {/* Mobile slide-up drag bar */}
        <div className="flex justify-center py-2 bg-slate-50/50 sm:hidden">
          <div className="h-1.5 w-12 rounded-full bg-slate-200" />
        </div>

        {/* Modal header */}
        {(title || showCloseButton) && (
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
            <div>
              {title && (
                <h3 className="text-base font-bold text-slate-900 tracking-tight">
                  {title}
                </h3>
              )}
              {description && (
                <p className="mt-0.5 text-[11px] text-slate-400 font-medium">
                  {description}
                </p>
              )}
            </div>
            {showCloseButton && (
              <button
                onClick={onClose}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        )}

        {/* Modal main content */}
        <div className="flex-1 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
