import * as React from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Home } from "lucide-react";
import { cn } from "@/lib/utils";

export interface BreadcrumbItem {
  label: string;
  href?: string;
  active?: boolean;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
}

export function Breadcrumb({ items, className }: BreadcrumbProps) {
  return (
    <nav
      aria-label="Breadcrumb"
      className={cn("flex items-center space-x-2 text-sm text-slate-500", className)}
    >
      <Link
        to="/dashboard"
        className="flex items-center hover:text-slate-900 transition-colors"
      >
        <Home className="h-4 w-4" />
        <span className="sr-only">Dashboard</span>
      </Link>

      {items.map((item) => (
        <React.Fragment key={item.label}>
          <ChevronRight className="h-4 w-4 flex-shrink-0 text-slate-400" />
          {item.href && !item.active ? (
            <Link
              to={item.href}
              className="hover:text-slate-900 transition-colors font-medium truncate max-w-[150px] sm:max-w-[200px]"
            >
              {item.label}
            </Link>
          ) : (
            <span
              className={cn(
                "font-semibold truncate max-w-[150px] sm:max-w-[200px]",
                item.active ? "text-slate-900" : "text-slate-500"
              )}
              aria-current={item.active ? "page" : undefined}
            >
              {item.label}
            </span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
}
