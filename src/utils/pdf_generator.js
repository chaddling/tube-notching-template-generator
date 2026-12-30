import { jsPDF } from "jspdf";

function draw(doc, increments, perimeter, curveHeight, texts) {
  const boxSize = 100;
  const boxU = 50;
  const boxV = 50;
  const vPadding = 5;

  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.5); // 0.5mm stroke width

  doc.lines(
    increments,
    boxU,
    boxV + vPadding + curveHeight,
    [1, 1],
    "S",
    false,
  );

  // Bounding box
  // Top
  doc.line(boxU, boxV, boxU + perimeter, boxV, "S");
  // Bottom
  doc.line(boxU, boxV + boxSize, boxU + perimeter, boxV + boxSize, "S");
  // Sides
  doc.line(boxU, boxV + vPadding + curveHeight, boxU, boxV + boxSize, "S");
  doc.line(
    boxU + perimeter,
    boxV + vPadding + curveHeight,
    boxU + perimeter,
    boxV + boxSize,
    "S",
  );

  // pi/4 interval indicators
  doc.line(
    boxU + 0.25 * perimeter,
    boxV + boxSize,
    boxU + 0.25 * perimeter,
    boxV - 10,
    "S",
  );
  doc.line(
    boxU + 0.5 * perimeter,
    boxV + boxSize,
    boxU + 0.5 * perimeter,
    boxV - 10,
    "S",
  );
  doc.line(
    boxU + 0.75 * perimeter,
    boxV + boxSize,
    boxU + 0.75 * perimeter,
    boxV - 10,
    "S",
  );

  doc.setFontSize(6);
  for (const [i, t] of texts.entries()) {
    doc.text(t, boxU + (i + 1) * 3, boxV + boxSize - 5, { angle: 90 });
  }
}

export function generateTexts(
  mainTube,
  cutTube,
  intersectionAngle,
  rotationAngle,
  offset,
) {
  const texts = [];
  texts.push(`MT (${mainTube.profile}): ${mainTube.info()}`);
  texts.push(`CT (${cutTube.profile}): ${cutTube.info()}`);
  if (cutTube.profile == "ovalized") {
    texts.push(`(Note: CT length is perpendicular to MT cylinder axis)`);
  }
  texts.push(`Intersection=${intersectionAngle} \u00B0`);
  texts.push(`Axial rotation (w.r.t MT)=${rotationAngle} \u00B0`);
  texts.push(`CL/CL offset=${offset}mm`);

  return texts;
}

export function generateTemplate(unrolledCurve, cutTube, texts) {
  const increments = [];

  for (let i = 1; i < unrolledCurve.length; i++) {
    increments.push([
      unrolledCurve[i][0] - unrolledCurve[i - 1][0],
      -(unrolledCurve[i][1] - unrolledCurve[i - 1][1]), // Fixes orientation
    ]);
  }

  const vMax = Math.max(...unrolledCurve.map((x) => x[1]));
  const vMin = Math.min(...unrolledCurve.map((x) => x[1]));
  const curveHeight = vMax - vMin;

  // Initialize jsPDF in portrait mode, millimeters, A4 paper
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  draw(doc, increments, cutTube.perimeter, curveHeight, texts.slice(1));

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
