import React from "react";
import {
  Trophy,
  Lightbulb,
  Target,
  TrendingUp,
  Zap,
  Award,
  Star,
  Loader2,
  LucideIcon,
  RotateCcw,
} from "lucide-react";
import { AiInsight } from "../../types/quizzes-types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button-component";

interface QuizResultInsightsProps {
  insights?: AiInsight[];
  isLoading?: boolean;
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

const iconMap: Record<string, LucideIcon> = {
  Trophy,
  Lightbulb,
  Target,
  TrendingUp,
  Zap,
  Award,
  Star,
};

const typeStyles: Record<string, string> = {
  strongest: "border-amber-200 bg-amber-50/50 text-amber-900",
  solid: "border-emerald-200 bg-emerald-50/50 text-emerald-900",
  focus: "border-rose-200 bg-rose-50/50 text-rose-900",
  performance: "border-blue-200 bg-blue-50/50 text-blue-900",
};

const iconStyles: Record<string, string> = {
  strongest: "text-amber-600",
  solid: "text-emerald-600",
  focus: "text-rose-600",
  performance: "text-blue-600",
};

export const QuizResultInsights: React.FC<QuizResultInsightsProps> = ({
  insights,
  isLoading,
  onRefresh,
  isRefreshing,
}) => {
  if (isLoading) {
    return (
      <div className="space-y-4 py-4">
        <h3 className="text-lg font-semibold text-gray-900 tracking-tight flex items-center gap-2">
          <Zap className="w-5 h-5 text-indigo-500 animate-pulse" />
          AI INSIGHTS
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-32 rounded-xl border border-gray-100 bg-gray-50/50 animate-pulse flex items-center justify-center"
            >
              <Loader2 className="w-6 h-6 text-gray-300 animate-spin" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!insights || insights.length === 0) {
    return (
      <div className="space-y-4 py-4">
        <h3 className="text-lg font-semibold text-gray-900 tracking-tight flex items-center gap-2">
          <Zap className="w-5 h-5 text-indigo-500" />
          AI INSIGHTS
        </h3>
        <div className="p-8 rounded-xl border border-dashed border-gray-200 bg-gray-50/30 text-center">
          <p className="text-gray-500 text-sm">
            Generating insights to help you improve... Please refresh in a
            moment.
          </p>
          <Button
            onClick={onRefresh}
            disabled={isRefreshing || isLoading}
            variant="outline"
            size="sm"
            className="mt-4 gap-2 border-slate-200 hover:bg-white hover:text-indigo-600 transition-all font-semibold"
          >
            <RotateCcw
              className={cn("h-4 w-4", isRefreshing && "animate-spin")}
            />
            {isRefreshing ? "Refreshing..." : "Refresh Insights"}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 py-6">
      <h3 className="text-lg font-semibold text-gray-900 tracking-tight flex items-center gap-2 uppercase">
        <Zap className="w-5 h-5 text-indigo-500 fill-indigo-50" />
        Insights
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {insights.map((insight) => {
          const IconComponent = iconMap[insight.icon || "Star"] || Star;
          const containerStyle =
            typeStyles[insight.type] || "border-gray-200 bg-gray-50/50";
          const iconStyle = iconStyles[insight.type] || "text-gray-600";

          return (
            <div
              key={insight.id}
              className={cn(
                "group relative p-5 rounded-xl border transition-all duration-300 hover:shadow-md hover:-translate-y-0.5",
                containerStyle,
              )}
            >
              <div className="flex items-start gap-4">
                <div
                  className={cn(
                    "mt-1 p-2 rounded-lg bg-white shadow-sm shrink-0",
                    iconStyle,
                  )}
                >
                  <IconComponent className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-bold text-base leading-tight">
                    {insight.title}
                  </h4>
                  <p className="text-sm opacity-80 leading-relaxed font-medium">
                    {insight.content}
                  </p>
                </div>
              </div>


              <div className="absolute top-0 right-0 p-1 opacity-10 group-hover:opacity-20 transition-opacity">
                <IconComponent className="w-12 h-12 -mr-4 -mt-4 rotate-12" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
