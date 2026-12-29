export default function TubeProfileSelector({
  name,
  params,
  profile,
  onChange,
}) {
  return (
    <div className="tube-profile-selector">
      {name} profile:
      <select value={profile} onChange={onChange}>
        {params.map((x) => (
          <option key={x.profile} value={x.profile}>
            {x.label}
          </option>
        ))}
      </select>
    </div>
  );
}
