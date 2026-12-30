import { useState, useEffect } from "react";
import TubeProfilePanel from "./components/Panel";
import { IntersectionParamInput } from "./components/Input";
import Scene from "./components/Scene";
import "./App.css";
import { DEFAULT_PROFILE, PARAMS } from "./constants";
import solve_intersection from "./utils/solver";
import generate_miter_curve from "./utils/pdf_generator";
import { surfaceFactory } from "./utils/factory";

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
    const intersection_curve = solve_intersection(
      surfaceFactory(mainTubeProfile, mainTubeInputs),
      surfaceFactory(cutTubeProfile, cutTubeInputs),
      intersectionAngle,
      rotationAngle,
      offset,
    );
    // Add here, do the required post-processing that is currently done
    // in pdf_generator.js

    // This might depend on the un-processed curve?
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
    // this should be the post-processed curve!
    generate_miter_curve(
      intersectionCurve,
      surfaceFactory(cutTubeProfile, cutTubeInputs),
    );
  }

  return (
    <>
      <h1> Tube Notcher Tool </h1>

      <div className="container">
        <aside className="side-menu">
          <div className="tube-profile-panel">
            <TubeProfilePanel
              name="Main tube"
              profile={mainTubeProfile}
              setProfile={setMainTubeProfile}
              inputs={mainTubeInputs}
              setInputs={setMainTubeInputs}
              notAllowed={["ovalized"]}
            />
          </div>
          <div className="tube-profile-panel">
            <TubeProfilePanel
              name="Cut tube"
              profile={cutTubeProfile}
              setProfile={setCutTubeProfile}
              inputs={cutTubeInputs}
              setInputs={setCutTubeInputs}
              notAllowed={["tapered"]}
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
          <button
            className="save-button"
            onClick={handlePDF}
            disabled={intersectionCurve.length == 0}
          >
            {" "}
            Save To PDF{" "}
          </button>
        </aside>
        <main>
          <div className="tube-visualization">
            <Scene
              mainTube={surfaceFactory(mainTubeProfile, mainTubeInputs)}
              cutTube={surfaceFactory(cutTubeProfile, cutTubeInputs)}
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
