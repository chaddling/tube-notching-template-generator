import { PARAMS } from "../constants";

export default function TubeProfileSelector({
  name,
  profile,
  notAllowed,
  onChange,
}) {
  const allowed = PARAMS.filter((x) => !notAllowed.includes(x.profile));

  return (
    <div className="tube-profile-selector">
      {name} profile:
      <select value={profile} onChange={onChange}>
        {allowed.map((x) => (
          <option key={x.profile} value={x.profile}>
            {x.label}
          </option>
        ))}
      </select>
    </div>
  );
}
