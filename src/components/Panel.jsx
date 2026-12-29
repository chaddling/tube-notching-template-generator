import TubeProfileSelector from "./Selector";
import { TubeParamInput } from "./Input";

export default function TubeProfilePanel({
  name,
  params,
  profile,
  setProfile,
  inputs,
  setInputs,
}) {
  return (
    <div>
      <TubeProfileSelector
        name={name}
        params={params}
        value={profile}
        onChange={(e) => setProfile(e.target.value)}
      />
      {params
        .filter((x) => x.profile == profile)[0]
        .defaults.map((x) => (
          <TubeParamInput
            key={x.label}
            label={x.label}
            inputs={inputs}
            setInputs={setInputs}
          />
        ))}
    </div>
  );
}
