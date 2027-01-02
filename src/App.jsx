import { useState, useEffect, useRef } from "react";
import TubeProfilePanel from "./components/Panel";
import { IntersectionParamInput } from "./components/Input";
import "./App.css";
import { DEFAULT_PROFILE, INTERSECTION_PARAMS, PARAMS } from "./constants";
import { generateTexts, generateTemplate } from "./utils/pdf_generator";
import { surfaceFactory } from "./utils/factory";
import { project, unroll } from "./utils/transforms";
import { SpaceCurve, UnrolledCurve } from "./components/Visualization";

function getWasmUrl() {
  return new URL(
    `${import.meta.env.BASE_URL}marching_algo.js`,
    window.location.href,
  ).href;
}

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
  const [mainTubeParams, setMainTubeParams] = useState(defaults);
  const [cutTubeParams, setCutTubeParams] = useState(defaults);
  const [intersectionParams, setIntersectionParams] =
    useState(INTERSECTION_PARAMS);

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
    worker.postMessage({ action: "load", wasmUrl: getWasmUrl() });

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
          wasmUrl: getWasmUrl(),
        });
      } catch (error) {
        cleanup();
        reject(error);
      }
    });
  }

  async function handleClick() {
    if (worker) {
      const mainTube = surfaceFactory(mainTubeProfile, mainTubeParams);
      const cutTube = surfaceFactory(cutTubeProfile, cutTubeParams);

      let intersection;
      try {
        intersection = await calculateIntersection([
          mainTube.profile,
          cutTube.profile,
          JSON.stringify(mainTube.toDict()),
          JSON.stringify(cutTube.toDict()),
          String.raw`{"theta": 0.0, "phi": 0.0, "d": [0.0, 0.0, 0.0]}`,
          String.raw`{"theta": ${intersectionParams.intersectionAngle}, "phi": ${intersectionParams.rotationAngle}, "d": [0.0, 0.0, ${intersectionParams.clOffset}]}`,
        ]);
      } catch (error) {
        console.error("Failed to calculate intersection:", error);
        return;
      }

      const projectedCurve = project(
        intersectionParams.intersectionAngle,
        intersectionParams.rotationAngle,
        intersectionParams.clOffset,
        intersection,
      );
      const unrolled = unroll(projectedCurve, cutTube);
      setUnrolledCurve(unrolled);
    }
  }

  function handlePDF() {
    const mainTube = surfaceFactory(mainTubeProfile, mainTubeParams);
    const cutTube = surfaceFactory(cutTubeProfile, cutTubeParams);

    const texts = generateTexts(
      mainTube,
      cutTube,
      intersectionParams.intersectionAngle,
      intersectionParams.rotationAngle,
      intersectionParams.clOffset,
    );

    generateTemplate(unrolledCurve, cutTube, texts);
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
              params={mainTubeParams}
              setParams={setMainTubeParams}
              notAllowed={["ovalized"]}
            />
          </div>
          <div className="tube-profile-panel">
            <TubeProfilePanel
              name="Cut tube"
              profile={cutTubeProfile}
              setProfile={setCutTubeProfile}
              params={cutTubeParams}
              setParams={setCutTubeParams}
              notAllowed={["tapered"]}
            />
          </div>
          <div className="intersection-panel">
            <IntersectionParamInput
              name={"Intersection angle \u03B8:"}
              label="intersectionAngle"
              params={intersectionParams}
              setParams={setIntersectionParams}
              step="0.1"
              min="0"
              max="180"
            />
            <IntersectionParamInput
              name={"Rotation angle \u03C6:"}
              label="rotationAngle"
              params={intersectionParams}
              setParams={setIntersectionParams}
              step="0.1"
              min="-90"
              max="90"
            />
            <IntersectionParamInput
              name={"CL Offset:"}
              label="clOffset"
              params={intersectionParams}
              setParams={setIntersectionParams}
              step="0.1"
              min="-20"
              max="20"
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
              mainTube={surfaceFactory(mainTubeProfile, mainTubeParams)}
              cutTube={surfaceFactory(cutTubeProfile, cutTubeParams)}
              intersectionParams={intersectionParams}
              intersectionCurve={intersectionCurve}
            />
          </div>
          <div className="miter-2d-visualization">
            <UnrolledCurve
              curve={unrolledCurve}
              xlim={surfaceFactory(cutTubeProfile, cutTubeParams).perimeter}
            />
          </div>
        </main>
      </div>
    </>
  );
}

export default App;
