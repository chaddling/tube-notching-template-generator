import { jsPDF } from "jspdf";

function draw(doc, increments, perimeter, d) {
  const box_size = 100;
  const box_u = 50;
  const box_v = 50;
  const v_padding = 5;

  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.5); // 0.5mm stroke width

  doc.lines(increments, box_u, box_v + v_padding + d, [1, 1], "S", false);

  // Bounding box
  // Top
  doc.line(box_u, box_v, box_u + perimeter, box_v, "S");
  // Bottom
  doc.line(box_u, box_v + box_size, box_u + perimeter, box_v + box_size, "S");
  // Sides
  doc.line(box_u, box_v + v_padding + d, box_u, box_v + box_size, "S");
  doc.line(
    box_u + perimeter,
    box_v + v_padding + d,
    box_u + perimeter,
    box_v + box_size,
    "S",
  );

  // pi/4 interval indicators
  doc.line(
    box_u + 0.25 * perimeter,
    box_v + box_size,
    box_u + 0.25 * perimeter,
    box_v - 10,
    "S",
  );
  doc.line(
    box_u + 0.5 * perimeter,
    box_v + box_size,
    box_u + 0.5 * perimeter,
    box_v - 10,
    "S",
  );
  doc.line(
    box_u + 0.75 * perimeter,
    box_v + box_size,
    box_u + 0.75 * perimeter,
    box_v - 10,
    "S",
  );
}

export default function generate_miter_curve(unrolled_curve, cut_tube) {
  const increments = [];

  for (let i = 1; i < unrolled_curve.length; i++) {
    increments.push([
      unrolled_curve[i][0] - unrolled_curve[i - 1][0],
      -(unrolled_curve[i][1] - unrolled_curve[i - 1][1]), // Fixes orientation
    ]);
  }

  const v_max = Math.max(...unrolled_curve.map((x) => x[1]));
  const v_min = Math.min(...unrolled_curve.map((x) => x[1]));
  const d = v_max - v_min;

  // Initialize jsPDF in portrait mode, millimeters, A4 paper
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  draw(doc, increments, cut_tube.perimeter, d);

  // Add scale verification label
  doc.setFontSize(10);
  doc.text(
    "Print at 100% scale (Actual Size) for exact mm dimensions.",
    20,
    180,
  );

  doc.save("mm-scale-curve.pdf");
}
