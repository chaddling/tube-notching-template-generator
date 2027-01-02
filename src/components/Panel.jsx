import TubeProfileSelector from "./Selector";
import { TubeParamInput } from "./Input";
import { surfaceFactory } from "../utils/factory";

export default function TubeProfilePanel({
  name,
  profile,
  setProfile,
  params,
  setParams,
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
      {surfaceFactory(profile, params)
        .toLabels()
        .map((x) => (
          <TubeParamInput
            key={x}
            label={x}
            params={params}
            setParams={setParams}
          />
        ))}
    </div>
  );
}
