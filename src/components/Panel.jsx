import TubeProfileSelector from "./Selector";
import { TubeParamInput } from "./Input";
import { surfaceFactory } from "../utils/factory";

export default function TubeProfilePanel({
  name,
  profile,
  setProfile,
  inputs,
  setInputs,
  notAllowed,
}) {
  return (
    <div>
      <TubeProfileSelector
        name={name}
        profile={profile}
        notAllowed={notAllowed}
        onChange={(e) => setProfile(e.target.value)}
      />
      {surfaceFactory(profile, inputs)
        .toLabels()
        .map((x) => (
          <TubeParamInput
            key={x}
            label={x}
            inputs={inputs}
            setInputs={setInputs}
          />
        ))}
    </div>
  );
}
