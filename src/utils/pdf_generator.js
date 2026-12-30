import { jsPDF } from "jspdf";

function ellipseArcLength(a, b, startAngle, endAngle, segments = 10000) {
  if (segments % 2 !== 0) segments += 1; // Simpson's rule requires an even count

  const speed = (t) => Math.hypot(a * Math.sin(t), b * Math.cos(t));
  const h = (endAngle - startAngle) / segments;

  let sum = speed(startAngle) + speed(endAngle);
  for (let i = 1; i < segments; i++) {
    const t = startAngle + i * h;
    sum += (i % 2 === 0 ? 2 : 4) * speed(t);
  }
  return (h / 3) * sum;
}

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

export default function generate_miter_curve(intersection_curve, cut_tube) {
  let perimeter;

  const increments = [];
  let transformed = [];

  if (cut_tube.profile == "cylindrical") {
    perimeter = 2 * Math.PI * cut_tube.r;

    transformed = intersection_curve.map((x) => [
      cut_tube.r * Math.atan2(x[2], x[0]),
      x[1],
    ]);
  } else if (cut_tube.profile == "ovalized") {
    perimeter = ellipseArcLength(cut_tube.a, cut_tube.b, 0, 2 * Math.PI);

    // Geometric angle
    let u = Array.from(
      { length: intersection_curve.length },
      (_, i) => (2 * Math.PI * i) / intersection_curve.length,
    );

    // Parametric angle
    u = u.map((x) =>
      Math.atan2(cut_tube.a * Math.sin(x), cut_tube.b * Math.cos(x)),
    );

    // Now the computated array of arclengths will correspond to
    // 0..2*pi geometric angles
    for (let i = 0; i < intersection_curve.length; i++) {
      transformed.push([
        ellipseArcLength(cut_tube.a, cut_tube.b, u[0], u[i]),
        intersection_curve[i][1],
      ]);
    }
  }

  transformed.sort((a, b) => a[0] - b[0]);

  for (let i = 1; i < transformed.length; i++) {
    increments.push([
      transformed[i][0] - transformed[i - 1][0],
      -(transformed[i][1] - transformed[i - 1][1]), // Fixes orientation
    ]);
  }

  const v_max = Math.max(...transformed.map((x) => x[1]));
  const v_min = Math.min(...transformed.map((x) => x[1]));
  const d = v_max - v_min;

  // Initialize jsPDF in portrait mode, millimeters, A4 paper
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });


  draw(doc, increments, perimeter, d);

  // Add scale verification label
  doc.setFontSize(10);
  doc.text(
    "Print at 100% scale (Actual Size) for exact mm dimensions.",
    20,
    180,
  );

  doc.save("mm-scale-curve.pdf");
}
