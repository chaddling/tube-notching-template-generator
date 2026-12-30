import { jsPDF } from "jspdf";

function draw(doc, increments, perimeter, d, texts) {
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

  doc.setFontSize(6);
  for (const [i, t] of texts.entries()) {
    doc.text(t, box_u + (i + 1) * 3, box_v + box_size - 5, { angle: 90 });
  }
}

export function generate_texts(
  main_tube,
  cut_tube,
  intersection_angle,
  rotation_angle,
  offset,
) {
  const texts = [];
  texts.push(`MT (${main_tube.profile}): ${main_tube.info()}`);
  texts.push(`CT (${cut_tube.profile}): ${cut_tube.info()}`);
  if (cut_tube.profile == "ovalized") {
    texts.push(`(Note: CT length is perpendicular to MT cylinder axis)`);
  }
  texts.push(`Intersection=${intersection_angle} \u00B0`);
  texts.push(`Axial rotation (w.r.t MT)=${rotation_angle} \u00B0`);
  texts.push(`CL/CL offset=${offset}mm`);

  return texts;
}

export function generate_miter_curve(unrolled_curve, cut_tube, texts) {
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

  draw(doc, increments, cut_tube.perimeter, d, texts.slice(1));

  doc.setFontSize(10);
  // Template create time
  const now = new Date();
  doc.text(`Created at: ${now}`, 20, 180);
  // Add scale verification label
  doc.text(
    "Print at 100% scale (Actual Size) for exact mm dimensions.",
    20,
    190,
  );

  doc.save(`miter-template-${now.toISOString().slice(0, 19)}.pdf`);
}
