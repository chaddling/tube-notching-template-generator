import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import {
  Cylinder,
  IntersectionCurve,
  OvalizedCylinder,
  TaperedCylinder,
} from "../../../src/components/Geometry";

vi.mock("@react-three/drei", () => ({
  Line: ({ points, color, lineWidth }) => (
    <div
      data-testid="intersection-line"
      data-points={JSON.stringify(points)}
      data-color={color}
      data-line-width={lineWidth}
    />
  ),
}));

beforeEach(() => {
  // Three.js elements are not valid DOM elements in jsdom.
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("test_Geometry", () => {
  it("configures a cylindrical mesh", () => {
    const { container } = render(
      <Cylinder
        inputs={{ r: 14 }}
        length={200}
        intersectionAngle={45}
        rotationAngle={30}
        position={[1, 2, 3]}
        color="blue"
        show_axes={true}
      />,
    );

    const mesh = container.querySelector("mesh");
    expect(mesh).toHaveAttribute("position", "1,2,3");
    const rotation = mesh.getAttribute("rotation").split(",").map(Number);
    expect(rotation[0]).toBe(0);
    expect(rotation[1]).toBeCloseTo(Math.PI / 6);
    expect(rotation[2]).toBeCloseTo(Math.PI / 4);
    expect(container.querySelector("cylindergeometry")).toHaveAttribute(
      "args",
      "14,14,200,32",
    );
    expect(container.querySelector("meshstandardmaterial")).toHaveAttribute(
      "color",
      "blue",
    );
    expect(container.querySelector("axeshelper")).toHaveAttribute(
      "args",
      "100",
    );
  });

  it("scales an ovalized cylinder and its axes", () => {
    const { container } = render(
      <OvalizedCylinder
        inputs={{ a: 2, b: 4 }}
        length={200}
        intersectionAngle={45}
        rotationAngle={30}
        position={[0, 0, 5]}
        color="red"
        show_axes={true}
      />,
    );

    expect(container.querySelector("mesh")).toHaveAttribute("scale", "2,1,4");
    expect(container.querySelector("cylindergeometry")).toHaveAttribute(
      "args",
      "1,1,200,32",
    );
    const axes = container.querySelector("axeshelper");
    expect(axes).toHaveAttribute("args", "100");
    expect(axes).toHaveAttribute("scale", "0.5,1,0.25");
  });

  it("builds the bottom, taper, and top meshes of a tapered cylinder", () => {
    const { container } = render(
      <TaperedCylinder
        inputs={{ r_bot: 30, r_top: 20, l_taper: 10 }}
        color="blue"
        length={20}
        show_axes={true}
      />,
    );

    const meshes = container.querySelectorAll("mesh");
    expect(meshes).toHaveLength(3);
    expect(meshes[0]).toHaveAttribute("position", "0,-10,0");
    expect(meshes[1]).toHaveAttribute("position", "0,5,0");
    expect(meshes[2]).toHaveAttribute("position", "0,15,0");

    const geometries = container.querySelectorAll("cylindergeometry");
    expect(geometries[0]).toHaveAttribute("args", "30,30,20,32");
    expect(geometries[1]).toHaveAttribute("args", "20,30,10,32");
    expect(geometries[2]).toHaveAttribute("args", "20,20,20,32");
    expect(container.querySelector("axeshelper")).toHaveAttribute(
      "args",
      "100",
    );
  });

  it("passes intersection points and styling to the line", () => {
    const points = [
      [0, 0, 0],
      [1, 2, 3],
    ];
    render(<IntersectionCurve inputs={points} color="green" />);

    const line = screen.getByTestId("intersection-line");
    expect(line).toHaveAttribute("data-points", JSON.stringify(points));
    expect(line).toHaveAttribute("data-color", "green");
    expect(line).toHaveAttribute("data-line-width", "3");
  });
});
