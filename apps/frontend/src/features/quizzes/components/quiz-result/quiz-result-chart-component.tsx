import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { PieChart as PieChartIcon } from "lucide-react";
import { CategoryPerformance } from "../../types/quizzes-types";

interface QuizResultChartProps {
  categoryPerformance: CategoryPerformance[];
}

export function QuizResultChart({ categoryPerformance }: QuizResultChartProps) {
  if (!categoryPerformance || categoryPerformance.length === 0) return null;

  return (
    <div className="bg-white rounded-3xl border border-slate-100 p-6 mb-12 shadow-sm">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <PieChartIcon className="h-5 w-5 text-indigo-500" />
          Performance by Category
        </h2>
        <div className="flex items-center gap-4 text-sm font-medium">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-indigo-500" />
            <span className="text-slate-600">Your Score</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-slate-200" />
            <span className="text-slate-600">Max Possible</span>
          </div>
        </div>
      </div>
      <div className="h-[350px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={categoryPerformance}
            margin={{ top: 20, right: 30, left: 0, bottom: 20 }}
            barGap={8}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#f1f5f9"
            />
            <XAxis
              dataKey="categoryName"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#64748b", fontSize: 12, fontWeight: 500 }}
              dy={10}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#64748b", fontSize: 12 }}
              allowDecimals={false}
            />
            <Tooltip
              cursor={{ fill: "#f8fafc" }}
              contentStyle={{
                borderRadius: "16px",
                border: "none",
                boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)",
                padding: "12px",
              }}
              formatter={(value, name) => {
                const actualValue = Array.isArray(value) ? value[0] : value;
                const label =
                  String(name) === "score" ? "Your Score" : "Max Possible";
                return [actualValue ?? 0, label];
              }}
            />
            <Bar
              name="score"
              dataKey="score"
              fill="#6366f1"
              radius={[4, 4, 0, 0]}
              barSize={32}
            />
            <Bar
              name="totalPossibleScore"
              dataKey="totalPossibleScore"
              fill="#e2e8f0"
              radius={[4, 4, 0, 0]}
              barSize={32}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
