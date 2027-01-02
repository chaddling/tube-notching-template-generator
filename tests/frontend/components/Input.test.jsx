import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import {
  IntersectionParamInput,
  TubeParamInput,
} from "../../../src/components/Input";

describe("test_IntersectionParamInput", () => {
  it("renders custom range limits and updates the labeled parameter", () => {
    const params = { rotationAngle: 0, other: 5 };
    const setParams = vi.fn();

    render(
      <IntersectionParamInput
        name="Rotation angle"
        label="rotationAngle"
        params={params}
        setParams={setParams}
        step="0.5"
        min="-90"
        max="90"
      />,
    );

    expect(screen.getByText(/Rotation angle/)).toBeInTheDocument();
    expect(screen.getByRole("spinbutton")).toHaveValue(0);
    const range = screen.getByRole("slider");
    expect(range).toHaveValue("0");
    expect(range).toHaveAttribute("step", "0.5");
    expect(range).toHaveAttribute("min", "-90");
    expect(range).toHaveAttribute("max", "90");

    fireEvent.change(range, { target: { value: "45" } });

    expect(setParams).toHaveBeenCalledTimes(1);
    const updateParams = setParams.mock.calls[0][0];
    expect(updateParams(params)).toEqual({ rotationAngle: 45, other: 5 });
    expect(params).toEqual({ rotationAngle: 0, other: 5 });
  });
});

describe("test_TubeParamInput", () => {
  it("renders the current value and updates the labeled parameter", () => {
    const params = { Diameter: 28.6, Length: 12 };
    const setParams = vi.fn();

    render(
      <TubeParamInput
        label="Diameter"
        params={params}
        setParams={setParams}
      />,
    );

    const input = screen.getByRole("spinbutton");
    expect(input).toHaveValue(28.6);

    fireEvent.change(input, { target: { value: "30" } });

    expect(setParams).toHaveBeenCalledTimes(1);
    const updateParams = setParams.mock.calls[0][0];
    expect(updateParams(params)).toEqual({ Diameter: 30, Length: 12 });
    expect(params).toEqual({ Diameter: 28.6, Length: 12 });
  });
});
