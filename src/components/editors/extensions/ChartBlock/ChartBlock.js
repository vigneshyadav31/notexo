import { Node, mergeAttributes } from "@tiptap/core";
import { ReactNodeViewRenderer } from "@tiptap/react";
import ChartRenderer from "./ChartRenderer";

const DEFAULT_CHART_CONFIG = {
  type: "bar",
  title: "Chart",
  labels: ["Jan", "Feb", "Mar", "Apr", "May"],
  datasets: [
    {
      label: "Series 1",
      data: [40, 30, 45, 25, 55],
      color: "#7c3aed",
    },
  ],
};

const ChartBlock = Node.create({
  name: "chartBlock",
  group: "block",
  atom: true,

  addAttributes() {
    return {
      chartConfig: {
        default: DEFAULT_CHART_CONFIG,
        parseHTML: (element) => {
          const raw = element.getAttribute("data-chart-config");
          try {
            return JSON.parse(raw);
          } catch {
            return DEFAULT_CHART_CONFIG;
          }
        },
        renderHTML: (attributes) => ({
          "data-chart-config": JSON.stringify(attributes.chartConfig),
        }),
      },
    };
  },

  parseHTML() {
    return [{ tag: 'div[data-type="chart-block"]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "div",
      mergeAttributes(HTMLAttributes, { "data-type": "chart-block" }),
    ];
  },

  addNodeView() {
    return ReactNodeViewRenderer(ChartRenderer);
  },
});

export default ChartBlock;
export { DEFAULT_CHART_CONFIG };
