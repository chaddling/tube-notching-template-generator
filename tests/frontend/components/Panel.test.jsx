import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import TubeProfilePanel from "../../../src/components/Panel";

describe("test_TubeProfilePanel", () => {
  const cases = [
    {
      profile: "cylindrical",
      params: { Diameter: 28.6 },
      values: ["28.6"],
    },
    {
      profile: "ovalized",
      params: { Width: 5, Length: 12 },
      values: ["5", "12"],
    },
    {
      profile: "tapered",
      params: {
        "Diameter Top": 40,
        "Diameter Bottom": 60,
        "Taper Length": 70,
      },
      values: ["40", "60", "70"],
    },
  ];

  for (const { profile, params, values } of cases) {
    it(`renders the ${profile} parameter inputs`, () => {
      render(
        <TubeProfilePanel
          name="Main tube"
          profile={profile}
          setProfile={vi.fn()}
          params={params}
          setParams={vi.fn()}
          notAllowed={[]}
        />,
      );

      expect(
        screen.getAllByRole("spinbutton").map((input) => input.value),
      ).toEqual(values);
    });
  }

  it("forwards profile and parameter changes", () => {
    const setProfile = vi.fn();
    const setParams = vi.fn();
    const params = { Diameter: 28.6 };

    render(
      <TubeProfilePanel
        name="Main tube"
        profile="cylindrical"
        setProfile={setProfile}
        params={params}
        setParams={setParams}
        notAllowed={[]}
      />,
    );

    fireEvent.change(screen.getByRole("combobox"), {
      target: { value: "ovalized" },
    });
    expect(setProfile).toHaveBeenCalledWith("ovalized");

    fireEvent.change(screen.getByRole("spinbutton"), {
      target: { value: "30" },
    });
    expect(setParams).toHaveBeenCalledTimes(1);
    const updateParams = setParams.mock.calls[0][0];
    expect(updateParams(params)).toEqual({ Diameter: 30 });
  });
});
