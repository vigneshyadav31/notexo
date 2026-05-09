"use client";

import { NodeViewWrapper } from "@tiptap/react";
import { useState } from "react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Settings, GripVertical } from "lucide-react";
import ChartConfigPanel from "./ChartConfigPanel";

const CHART_COLORS = [
  "#7c3aed",
  "#2563eb",
  "#059669",
  "#d97706",
  "#dc2626",
  "#8b5cf6",
  "#0891b2",
  "#65a30d",
];

/*
 * Recharts style objects — these are library API requirements.
 * Recharts Tooltip/Legend/Axis components only accept `style` or
 * `contentStyle`/`wrapperStyle` props; no className alternative exists.
 */
const TOOLTIP_STYLE = {
  background: "#fff",
  border: "1px solid #e2e8f0",
  borderRadius: "8px",
  fontSize: "13px",
};
const LEGEND_STYLE = { fontSize: "12px" };
const TICK_STYLE = { fontSize: 12, fill: "#9ca3af" };
const GRID_STROKE = "#e2e8f0";


export default function ChartRenderer({ node, updateAttributes, editor }) {
  const [showConfig, setShowConfig] = useState(false);
  const config = node.attrs.chartConfig;
  const isEditable = editor?.isEditable;

  const chartData = config.labels.map((label, i) => {
    const point = { name: label };
    config.datasets.forEach((ds, dsIdx) => {
      point[ds.label || `series${dsIdx}`] = ds.data[i] || 0;
    });
    return point;
  });

  const pieData = config.labels.map((label, i) => ({
    name: label,
    value: config.datasets[0]?.data[i] || 0,
  }));

  const renderChart = () => {
    switch (config.type) {
      case "line":
        return (
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} />
              <XAxis dataKey="name" tick={TICK_STYLE} />
              <YAxis tick={TICK_STYLE} />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Legend wrapperStyle={LEGEND_STYLE} />
              {config.datasets.map((ds, i) => (
                <Line
                  key={i}
                  type="monotone"
                  dataKey={ds.label || `series${i}`}
                  stroke={ds.color || CHART_COLORS[i % CHART_COLORS.length]}
                  strokeWidth={2}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        );

      case "pie":
        return (
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={2}
                dataKey="value"
                label={({ name, percent }) =>
                  `${name} ${(percent * 100).toFixed(0)}%`
                }
                labelLine={false}
              >
                {pieData.map((_, i) => (
                  <Cell
                    key={i}
                    fill={CHART_COLORS[i % CHART_COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Legend wrapperStyle={LEGEND_STYLE} />
            </PieChart>
          </ResponsiveContainer>
        );

      default:
        return (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} />
              <XAxis dataKey="name" tick={TICK_STYLE} />
              <YAxis tick={TICK_STYLE} />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Legend wrapperStyle={LEGEND_STYLE} />
              {config.datasets.map((ds, i) => (
                <Bar
                  key={i}
                  dataKey={ds.label || `series${i}`}
                  fill={ds.color || CHART_COLORS[i % CHART_COLORS.length]}
                  radius={[4, 4, 0, 0]}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        );
    }
  };

  return (
    <NodeViewWrapper className="my-4">
      <div className="rounded-xl border border-border-default bg-surface shadow-sm overflow-hidden">
        {/* Chart header */}
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-border-default bg-subtle">
          <div className="flex items-center gap-2">
            <GripVertical
              className="w-4 h-4 text-text-tertiary cursor-grab"
              data-drag-handle=""
            />
            <span className="text-sm font-medium text-text-primary">
              {config.title || "Chart"}
            </span>
            <span className="text-xs px-1.5 py-0.5 bg-hover rounded text-text-tertiary capitalize">
              {config.type}
            </span>
          </div>
          {isEditable && (
            <button
              onClick={() => setShowConfig(true)}
              className="p-1.5 rounded-md hover:bg-hover transition-colors duration-fast text-text-tertiary hover:text-text-primary"
              aria-label="Edit chart"
            >
              <Settings className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Chart body */}
        <div className="p-4">{renderChart()}</div>
      </div>

      {/* Config Panel */}
      {showConfig && (
        <ChartConfigPanel
          config={config}
          onSave={(newConfig) => {
            updateAttributes({ chartConfig: newConfig });
            setShowConfig(false);
          }}
          onClose={() => setShowConfig(false)}
        />
      )}
    </NodeViewWrapper>
  );
}
