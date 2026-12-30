import { CartesianGrid, XAxis, YAxis, Line, LineChart } from "recharts";

export default function MiterCurvePlot({ curve, xlim }) {
  let data = [];
  if (curve.length > 0) {
    const x0 = curve[0][0];
    const y0 = curve[0][1];
    data = curve
      .filter((_, idx) => idx % 10 == 0)
      .map((x) => [x[0] - x0, x[1] - y0])
      .map((x) => ["x", x[0], "y", x[1]])
      .map((subArray) => {
        const obj = {};
        for (let i = 0; i < subArray.length; i += 2) {
          obj[subArray[i]] = subArray[i + 1];
        }
        return obj;
      });
  }

  return (
    <LineChart
      style={{ width: "100%", height: "100%", maxWidth: 800 }}
      margin={{ top: 30, right: 30, left: 10, bottom: 20 }}
      data={data}
    >
      <CartesianGrid strokeDasharray="5 5" />
      <XAxis
        type="number"
        label={{
          value: "Arclength (mm)",
          position: "insideBottom",
          offset: -8,
          fontSize: 14,
          style: { textAnchor: "middle" },
        }}
        tick={{ fontSize: 12, fill: "#666" }}
        ticks={[0, 0.25 * xlim, 0.5 * xlim, 0.75 * xlim, xlim]}
        tickFormatter={(value) => Number(value).toFixed(2)}
        strokeWidth={0.1}
        domain={[0, xlim]}
        dataKey="x"
      />
      <YAxis
        type="number"
        label={{
          value: "Miter curve height (mm)",
          angle: -90,
          position: "insideLeft",
          fontSize: 14,
          style: { textAnchor: "middle" },
        }}
        tick={{ fontSize: 12, fill: "#666" }}
      />
      <Line type="monotone" dataKey="y" isAnimationActive={false} />
    </LineChart>
  );
}
