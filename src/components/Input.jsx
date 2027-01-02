export function TubeParamInput({ label, params, setParams }) {
  const handleChange = (event) => {
    const value = event.target.value;
    setParams((prev) => ({ ...prev, [label]: parseFloat(value) }));
  };

  return (
    <div>
      {label}:
      <input
        type="number"
        step="0.1"
        value={params[label]}
        onChange={handleChange}
      ></input>
      <input
        type="range"
        step="0.1"
        value={params[label]}
        min="0"
        max="100"
        onChange={handleChange}
      ></input>
    </div>
  );
}

export function IntersectionParamInput({
  name,
  label,
  params,
  setParams,
  step = "0.1",
  min = "0",
  max = "190",
}) {
  const handleChange = (event) => {
    const value = event.target.value;
    setParams((prev) => ({ ...prev, [label]: parseFloat(value) }));
  };

  return (
    <div>
      <p> {name} </p>
      <input
        type="number"
        step="0.1"
        value={params[label]}
        onChange={handleChange}
      />
      <input
        type="range"
        step={step}
        value={params[label]}
        min={min}
        max={max}
        onChange={handleChange}
      ></input>
    </div>
  );
}
