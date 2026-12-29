import { useState, useEffect } from "react";
import TubeProfilePanel from "./components/Panel";
import { IntersectionParamInput } from "./components/Input";
import Scene from "./components/Scene";
import "./App.css";
import { DEFAULT_PROFILE, PARAMS } from "./constants";
import { solve_intersection } from "./tool/solver";
import generate_miter_curve from "./tool/pdf_generator";

// FOCUS ON NOW (Functionality complete)
// 0. Better handling of branches of solutions (include both +/- parts for certain intersection scenarios)
// 1. Make the app look better, add appropriate divs - a new section for
// 2. Add tests
// 3. Add explainers for how the app works
// 4. Publishing to github

// TODOS
// - Refresh persistence
// - Improve initial render (per-tube profile)
// - the unrolled curve of intersection in an area on the screen
// - Parameter: thickness, traces an additional curve
// - Disallow certain tube profile combination

function parseDefaults(params) {
  return params.reduce((accumulator, paramGroup) => {
    if (paramGroup.defaults && Array.isArray(paramGroup.defaults)) {
      paramGroup.defaults.forEach((param) => {
        accumulator[param.label] = param.value;
      });
    }
    return accumulator;
  }, {});
}

// Pretty terrible!
function parseProfile(profile, inputs, params) {
  const ks = params
    .filter((p) => p.profile == profile)[0]
    .defaults.map((x) => x.label);
  const parsed = Object.fromEntries(ks.map((x) => [x, inputs[x]]));

  return JSON.stringify(parsed);
}

function App() {
  const [mainTubeProfile, setMainTubeProfile] = useState(DEFAULT_PROFILE);
  const [cutTubeProfile, setCutTubeProfile] = useState(DEFAULT_PROFILE);

  const defaults = parseDefaults(PARAMS);
  const [mainTubeInputs, setMainTubeInputs] = useState(defaults);
  const [cutTubeInputs, setCutTubeInputs] = useState(defaults);

  const [intersectionAngle, setIntersectionAngle] = useState(90);
  const [rotationAngle, setRotationAngle] = useState(0);
  const [offset, setOffset] = useState(0);

  const [intersectionCurve, setIntersectionCurve] = useState([[0, 0, 0]]);
  const [worker, setWorker] = useState(null);

  useEffect(() => {
    const createWorker = () => {
      const worker = new Worker(
        new URL("./workers/worker.js", import.meta.url),
      );

      worker.onmessage = ({ data }) => {
        if (data.response == "results") {
          setIntersectionCurve(data.intersection);
        } else if (data.response == "loaded") {
          console.log("Loaded");
        }
      };

      return worker;
    };

    const worker = createWorker();
    worker.postMessage({ action: "load" });

    setWorker(worker);

    return () => {
      worker.terminate();
    };
  }, []);

  function handleClick() {
    // PARAMETRIC EQUATIONS
    const intersection_curve = solve_intersection(
      cutTubeProfile,
      mainTubeInputs,
      cutTubeInputs,
      intersectionAngle,
      rotationAngle,
      offset,
    );
    setIntersectionCurve(intersection_curve);

    // MARCHING ALGORITHM SOLVER
    // if (worker) {
    //   worker.postMessage({
    //     action: "calculate_intersection",
    //     parameters: [
    //       mainTubeProfile,
    //       cutTubeProfile,
    //       parseProfile(mainTubeProfile, mainTubeInputs, PARAMS),
    //       parseProfile(cutTubeProfile, cutTubeInputs, PARAMS),
    //       String.raw`{"theta": ${intersectionAngle}, "phi": ${rotationAngle}, "d": [0.0, 0.0, ${offset}]}`,
    //     ],
    //   });
    // }
  }

  function handlePDF() {
    generate_miter_curve(
      intersectionCurve,
      cutTubeProfile,
      cutTubeInputs
    )
  }

  return (
    <>
      <h1> Tube Notcher Tool </h1>

      <div className="container">
        <aside className="side-menu">
          <div className="tube-profile-panel">
            <TubeProfilePanel
              name="Main tube"
              params={PARAMS}
              profile={mainTubeProfile}
              setProfile={setMainTubeProfile}
              inputs={mainTubeInputs}
              setInputs={setMainTubeInputs}
            />
          </div>
          <div className="tube-profile-panel">
            <TubeProfilePanel
              name="Cut tube"
              params={PARAMS}
              profile={cutTubeProfile}
              setProfile={setCutTubeProfile}
              inputs={cutTubeInputs}
              setInputs={setCutTubeInputs}
            />
          </div>
          <div className="intersection-panel">
            <IntersectionParamInput
              intersectionAngle={intersectionAngle}
              setIntersectionAngle={setIntersectionAngle}
              rotationAngle={rotationAngle}
              setRotationAngle={setRotationAngle}
              offset={offset}
              setOffset={setOffset}
            />
          </div>
          <button className="calculate-button" onClick={handleClick}>
            {" "}
            Visualize Miter{" "}
          </button>
          <button className="save-button" onClick={handlePDF} disabled={JSON.stringify(intersectionCurve) === "[[0,0,0]]"}>
            {" "}
            Save To PDF{" "}
          </button>
        </aside>
        <main>
          <div className="tube-visualization">
            <Scene
              mainTubeProfile={mainTubeProfile}
              cutTubeProfile={cutTubeProfile}
              mainTubeInputs={mainTubeInputs}
              cutTubeInputs={cutTubeInputs}
              intersectionAngle={intersectionAngle}
              rotationAngle={rotationAngle}
              offset={offset}
              intersectionCurve={intersectionCurve}
            />
          </div>
          <div className="miter-curve-visualization">
            <p> HELLO </p>
          </div>
        </main>
      </div>
    </>
  );
}

export default App;
