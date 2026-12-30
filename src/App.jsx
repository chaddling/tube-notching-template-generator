import { useState, useEffect, useRef } from "react";
import TubeProfilePanel from "./components/Panel";
import { IntersectionParamInput } from "./components/Input";
import "./App.css";
import { DEFAULT_PROFILE, PARAMS } from "./constants";
import { generate_texts, generate_miter_curve } from "./utils/pdf_generator";
import { surfaceFactory } from "./utils/factory";
import { project, unroll } from "./utils/transforms";
import { SpaceCurve, UnrolledCurve } from "./components/Visualization";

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

  const [intersectionCurve, setIntersectionCurve] = useState([]);
  const [unrolledCurve, setUnrolledCurve] = useState([]);
  const [worker, setWorker] = useState(null);
  const nextRequestId = useRef(0);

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

  function calculateIntersection(parameters) {
    const requestId = nextRequestId.current++;

    return new Promise((resolve, reject) => {
      const cleanup = () => {
        worker.removeEventListener("message", handleMessage);
        worker.removeEventListener("error", handleError);
        worker.removeEventListener("messageerror", handleMessageError);
      };

      const handleMessage = ({ data }) => {
        if (data.response !== "results" || data.requestId !== requestId) {
          return;
        }

        cleanup();
        resolve(data.intersection);
      };

      const handleError = (event) => {
        cleanup();
        reject(event.error ?? new Error(event.message));
      };

      const handleMessageError = () => {
        cleanup();
        reject(new Error("Could not read the worker response."));
      };

      worker.addEventListener("message", handleMessage);
      worker.addEventListener("error", handleError);
      worker.addEventListener("messageerror", handleMessageError);

      try {
        worker.postMessage({
          action: "calculate_intersection",
          requestId,
          parameters,
        });
      } catch (error) {
        cleanup();
        reject(error);
      }
    });
  }

  async function handleClick() {
    if (worker) {
      const main_tube = surfaceFactory(mainTubeProfile, mainTubeInputs);
      const cut_tube = surfaceFactory(cutTubeProfile, cutTubeInputs);

      let intersection;
      try {
        intersection = await calculateIntersection([
          main_tube.profile,
          cut_tube.profile,
          JSON.stringify(main_tube.toDict()),
          JSON.stringify(cut_tube.toDict()),
          String.raw`{"theta": ${intersectionAngle}, "phi": ${rotationAngle}, "d": [0.0, 0.0, ${offset}]}`,
        ]);
      } catch (error) {
        console.error("Failed to calculate intersection:", error);
        return;
      }

      const projected_curve = project(
        intersectionAngle,
        rotationAngle,
        offset,
        intersection,
      );
      const unrolled_curve = unroll(projected_curve, cut_tube);
      setUnrolledCurve(unrolled_curve);
    }
  }

  function handlePDF() {
    const main_tube = surfaceFactory(mainTubeProfile, mainTubeInputs);
    const cut_tube = surfaceFactory(cutTubeProfile, cutTubeInputs);

    const texts = generate_texts(
      main_tube,
      cut_tube,
      intersectionAngle,
      rotationAngle,
      offset,
    );

    generate_miter_curve(unrolledCurve, cut_tube, texts);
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
            disabled={unrolledCurve.length == 0}
          >
            {" "}
            Save To PDF{" "}
          </button>
        </aside>
        <main>
          <div className="miter-3d-visualization">
            <SpaceCurve
              mainTube={surfaceFactory(mainTubeProfile, mainTubeInputs)}
              cutTube={surfaceFactory(cutTubeProfile, cutTubeInputs)}
              intersectionAngle={intersectionAngle}
              rotationAngle={rotationAngle}
              offset={offset}
              intersectionCurve={intersectionCurve}
            />
          </div>
          <div className="miter-2d-visualization">
            <UnrolledCurve
              curve={unrolledCurve}
              xlim={surfaceFactory(cutTubeProfile, cutTubeInputs).perimeter}
            />
          </div>
        </main>
      </div>
    </>
  );
}

export default App;
