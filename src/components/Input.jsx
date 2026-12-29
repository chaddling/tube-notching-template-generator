export function TubeParamInput({ label, inputs, setInputs }) {
  const handleInputsChange = (event) => {
    const value = event.target.value;
    setInputs((prev) => ({ ...prev, [label]: parseFloat(value) }));
  };

  return (
    <div>
      {label}:
      <input
        type="number"
        step="0.1"
        value={inputs[label]}
        onChange={handleInputsChange}
      ></input>
      <input
        type="range"
        step="0.1"
        value={inputs[label]}
        min="0"
        max="100"
        onChange={handleInputsChange}
      ></input>
    </div>
  );
}

export function IntersectionParamInput({
  intersectionAngle,
  setIntersectionAngle,
  rotationAngle,
  setRotationAngle,
  offset,
  setOffset,
}) {
  const intersection_angle = "Intersection angle \u03B8:";
  const rotation_angle = "Rotation angle \u03C6:";

  return (
    <div className="interesction-param-input">
      <div>
        <p> {intersection_angle}</p>
        <input
          type="number"
          step="0.1"
          value={intersectionAngle}
          onChange={(e) => setIntersectionAngle(parseFloat(e.target.value))}
        />
        <input
          type="range"
          step="0.1"
          value={intersectionAngle}
          min="0"
          max="180"
          onChange={(e) => setIntersectionAngle(parseFloat(e.target.value))}
        ></input>
      </div>
      <div>
        <p> {rotation_angle}</p>
        <input
          type="number"
          step="0.1"
          value={rotationAngle}
          onChange={(e) => setRotationAngle(parseFloat(e.target.value))}
        />
        <input
          type="range"
          step="0.1"
          value={rotationAngle}
          min="-180"
          max="180"
          onChange={(e) => setRotationAngle(parseFloat(e.target.value))}
        ></input>
      </div>
      <div>
        Offset:
        <input
          type="number"
          step="0.1"
          value={offset}
          onChange={(e) => setOffset(parseFloat(e.target.value))}
        />
        <input
          type="range"
          step="0.1"
          value={offset}
          min="-100"
          max="100"
          onChange={(e) => setOffset(parseFloat(e.target.value))}
        ></input>
      </div>
    </div>
  );
}
