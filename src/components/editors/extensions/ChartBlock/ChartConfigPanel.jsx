"use client";

import { useState } from "react";
import { X, Plus, Trash2, BarChart3, TrendingUp, PieChart as PieIcon } from "lucide-react";

const CHART_TYPES = [
  { value: "bar", label: "Bar", icon: BarChart3 },
  { value: "line", label: "Line", icon: TrendingUp },
  { value: "pie", label: "Pie", icon: PieIcon },
];

const DEFAULT_COLORS = [
  "#7c3aed", "#2563eb", "#059669", "#d97706", "#dc2626",
  "#8b5cf6", "#0891b2", "#65a30d",
];

export default function ChartConfigPanel({ config, onSave, onClose }) {
  const [type, setType] = useState(config.type || "bar");
  const [title, setTitle] = useState(config.title || "");
  const [labels, setLabels] = useState(config.labels?.join(", ") || "");
  const [datasets, setDatasets] = useState(
    config.datasets?.map((ds) => ({
      label: ds.label || "",
      data: ds.data?.join(", ") || "",
      color: ds.color || DEFAULT_COLORS[0],
    })) || [{ label: "Series 1", data: "", color: DEFAULT_COLORS[0] }]
  );

  const addDataset = () => {
    setDatasets([
      ...datasets,
      {
        label: `Series ${datasets.length + 1}`,
        data: "",
        color: DEFAULT_COLORS[datasets.length % DEFAULT_COLORS.length],
      },
    ]);
  };

  const removeDataset = (index) => {
    if (datasets.length <= 1) return;
    setDatasets(datasets.filter((_, i) => i !== index));
  };

  const updateDataset = (index, field, value) => {
    const updated = [...datasets];
    updated[index] = { ...updated[index], [field]: value };
    setDatasets(updated);
  };

  const handleSave = () => {
    const parsedLabels = labels
      .split(",")
      .map((l) => l.trim())
      .filter(Boolean);

    const parsedDatasets = datasets.map((ds) => ({
      label: ds.label || "Series",
      data: ds.data
        .split(",")
        .map((v) => parseFloat(v.trim()))
        .filter((v) => !isNaN(v)),
      color: ds.color,
    }));

    if (parsedLabels.length === 0) {
      return;
    }

    onSave({
      type,
      title: title || "Chart",
      labels: parsedLabels,
      datasets: parsedDatasets,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" onClick={onClose} />

      {/* Panel */}
      <div className="relative w-full max-w-lg bg-surface rounded-xl border border-border-default shadow-xl max-h-[80vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-4 border-b border-border-default bg-surface">
          <h3 className="text-base font-semibold text-text-primary">
            Configure Chart
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md hover:bg-hover transition-colors duration-fast text-text-tertiary"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Chart Type */}
          <div>
            <label className="block text-xs font-medium text-text-secondary mb-2">
              Chart Type
            </label>
            <div className="flex gap-2">
              {CHART_TYPES.map((ct) => {
                const Icon = ct.icon;
                return (
                  <button
                    key={ct.value}
                    onClick={() => setType(ct.value)}
                    className={`flex-1 flex items-center justify-center gap-2 px-3 py-2.5 text-sm font-medium rounded-lg border transition-colors duration-fast ${
                      type === ct.value
                        ? "border-accent bg-accent-light text-accent"
                        : "border-border-default bg-subtle text-text-secondary hover:bg-hover"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {ct.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1.5">
              Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Chart title"
              className="w-full px-3 py-2 text-sm bg-subtle border border-border-default rounded-lg outline-none focus:border-accent focus:ring-2 focus:ring-focus-ring text-text-primary placeholder:text-text-tertiary"
            />
          </div>

          {/* Labels */}
          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1.5">
              Labels (comma separated)
            </label>
            <input
              type="text"
              value={labels}
              onChange={(e) => setLabels(e.target.value)}
              placeholder="Jan, Feb, Mar, Apr, May"
              className="w-full px-3 py-2 text-sm bg-subtle border border-border-default rounded-lg outline-none focus:border-accent focus:ring-2 focus:ring-focus-ring text-text-primary placeholder:text-text-tertiary"
            />
          </div>

          {/* Datasets */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-medium text-text-secondary">
                Datasets
              </label>
              <button
                onClick={addDataset}
                className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:text-accent-hover transition-colors duration-fast"
              >
                <Plus className="w-3 h-3" />
                Add
              </button>
            </div>
            <div className="space-y-3">
              {datasets.map((ds, i) => (
                <div
                  key={i}
                  className="p-3 bg-subtle rounded-lg border border-border-default space-y-2"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={ds.label}
                      onChange={(e) =>
                        updateDataset(i, "label", e.target.value)
                      }
                      placeholder="Series name"
                      className="flex-1 px-3 py-1.5 text-sm bg-surface border border-border-default rounded-md outline-none focus:border-accent text-text-primary placeholder:text-text-tertiary"
                    />
                    <input
                      type="color"
                      value={ds.color}
                      onChange={(e) =>
                        updateDataset(i, "color", e.target.value)
                      }
                      className="w-8 h-8 rounded-md border border-border-default cursor-pointer bg-surface"
                    />
                    {datasets.length > 1 && (
                      <button
                        onClick={() => removeDataset(i)}
                        className="p-1.5 rounded-md hover:bg-error-light text-text-tertiary hover:text-error transition-colors duration-fast"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={ds.data}
                    onChange={(e) => updateDataset(i, "data", e.target.value)}
                    placeholder="Values: 40, 30, 45, 25, 55"
                    className="w-full px-3 py-1.5 text-sm bg-surface border border-border-default rounded-md outline-none focus:border-accent text-text-primary placeholder:text-text-tertiary"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 flex items-center justify-end gap-2 px-5 py-4 border-t border-border-default bg-surface">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-text-secondary bg-subtle border border-border-default rounded-lg hover:bg-hover transition-colors duration-fast"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 text-sm font-medium bg-primary-btn text-text-inverted rounded-lg hover:bg-primary-btn-hover transition-colors duration-fast"
          >
            Save chart
          </button>
        </div>
      </div>
    </div>
  );
}
