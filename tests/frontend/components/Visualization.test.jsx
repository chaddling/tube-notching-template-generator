import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { SpaceCurve, UnrolledCurve } from "../../../src/components/Visualization";

vi.mock("@react-three/fiber", () => ({
  Canvas: ({ children }) => <div data-testid="canvas">{children}</div>,
}));

vi.mock("@react-three/drei", () => ({
  PerspectiveCamera: () => <div data-testid="perspective-camera" />,
  OrbitControls: () => <div data-testid="orbit-controls" />,
}));

vi.mock("../../../src/components/Geometry", () => ({
  Cylinder: (props) => (
    <div
      data-testid={`cylinder-${props.color}`}
      data-length={props.length}
      data-position={JSON.stringify(props.position)}
      data-intersection-angle={props.intersectionAngle}
      data-rotation-angle={props.rotationAngle}
      data-show-axes={String(props.show_axes)}
    />
  ),
  OvalizedCylinder: (props) => (
    <div
      data-testid={`ovalized-${props.color}`}
      data-length={props.length}
      data-position={JSON.stringify(props.position)}
      data-intersection-angle={props.intersectionAngle}
      data-rotation-angle={props.rotationAngle}
      data-show-axes={String(props.show_axes)}
    />
  ),
  TaperedCylinder: (props) => (
    <div
      data-testid={`tapered-${props.color}`}
      data-length={props.length}
      data-show-axes={String(props.show_axes)}
    />
  ),
  IntersectionCurve: (props) => (
    <div
      data-testid={`intersection-${props.color}`}
      data-points={JSON.stringify(props.inputs)}
    />
  ),
}));

vi.mock("recharts", () => ({
  CartesianGrid: () => <div data-testid="cartesian-grid" />,
  XAxis: (props) => (
    <div
      data-testid="x-axis"
      data-ticks={JSON.stringify(props.ticks)}
      data-domain={JSON.stringify(props.domain)}
    />
  ),
  YAxis: () => <div data-testid="y-axis" />,
  Line: (props) => <div data-testid="line" data-data-key={props.dataKey} />,
  LineChart: ({ children, data }) => (
    <div data-testid="line-chart" data-chart-data={JSON.stringify(data)}>
      {children}
    </div>
  ),
}));

beforeEach(() => {
  // The mocked canvas renders Three.js light elements into jsdom.
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("test_SpaceCurve", () => {
  const intersectionParams = {
    intersectionAngle: 45,
    rotationAngle: 30,
    clOffset: 7,
  };

  it("renders the selected tubes and intersection curve", () => {
    const curve = [
      [0, 0, 0],
      [1, 2, 3],
    ];
    render(
      <SpaceCurve
        mainTube={{ profile: "cylindrical", r: 10 }}
        cutTube={{ profile: "ovalized", a: 2, b: 4 }}
        intersectionParams={intersectionParams}
        intersectionCurve={curve}
      />,
    );

    expect(screen.getByTestId("canvas")).toBeInTheDocument();
    expect(screen.getByTestId("cylinder-blue")).toHaveAttribute(
      "data-show-axes",
      "true",
    );
    const cutTube = screen.getByTestId("ovalized-red");
    expect(cutTube).toHaveAttribute("data-length", "200");
    expect(cutTube).toHaveAttribute("data-position", "[0,0,7]");
    expect(cutTube).toHaveAttribute("data-intersection-angle", "45");
    expect(cutTube).toHaveAttribute("data-rotation-angle", "30");
    expect(cutTube).toHaveAttribute("data-show-axes", "true");
    expect(screen.getByTestId("intersection-green")).toHaveAttribute(
      "data-points",
      JSON.stringify(curve),
    );
    expect(screen.queryByTestId("tapered-blue")).not.toBeInTheDocument();
  });

  it("renders a tapered main tube and omits an empty curve", () => {
    render(
      <SpaceCurve
        mainTube={{ profile: "tapered", r_top: 20, r_bot: 30 }}
        cutTube={{ profile: "cylindrical", r: 10 }}
        intersectionParams={intersectionParams}
      />,
    );

    expect(screen.getByTestId("tapered-blue")).toHaveAttribute(
      "data-length",
      "20",
    );
    expect(screen.getByTestId("cylinder-red")).toHaveAttribute(
      "data-show-axes",
      "false",
    );
    expect(screen.queryByTestId("intersection-green")).not.toBeInTheDocument();
  });
});

describe("test_UnrolledCurve", () => {
  it("normalizes and samples curve data for the chart", () => {
    const curve = Array.from({ length: 21 }, (_, index) => [
      index + 10,
      index * 2 + 20,
    ]);
    render(<UnrolledCurve curve={curve} xlim={100} />);

    const chartData = JSON.parse(
      screen.getByTestId("line-chart").getAttribute("data-chart-data"),
    );
    expect(chartData).toEqual([
      { x: 0, y: 0 },
      { x: 10, y: 20 },
      { x: 20, y: 40 },
    ]);
    expect(screen.getByTestId("x-axis")).toHaveAttribute(
      "data-ticks",
      "[0,25,50,75,100]",
    );
    expect(screen.getByTestId("x-axis")).toHaveAttribute(
      "data-domain",
      "[0,100]",
    );
    expect(screen.getByTestId("line")).toHaveAttribute("data-data-key", "y");
  });

  it("renders an empty chart for an empty curve", () => {
    render(<UnrolledCurve curve={[]} xlim={50} />);

    expect(
      JSON.parse(
        screen.getByTestId("line-chart").getAttribute("data-chart-data"),
      ),
    ).toEqual([]);
  });
});
