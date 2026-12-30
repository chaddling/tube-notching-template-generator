let modulePromise;

async function getModule() {
  if (!modulePromise) {
    const wasmUrl = new URL(
      `${import.meta.env.BASE_URL}marching_algo.js`,
      self.location.origin,
    );
    importScripts(wasmUrl.href);
    modulePromise = self.createMyApp();
  }
  return modulePromise;
}

self.addEventListener("message", async ({ data }) => {
  if (data.action === "load") {
    await getModule();
    self.postMessage({ response: "loaded" });
  } else if (data.action === "calculate_intersection") {
    const module = await getModule();

    const pts = module.march(
      data.parameters[0],
      data.parameters[1],
      data.parameters[2],
      data.parameters[3],
      data.parameters[4],
      20000,
      1e-9,
    );

    const parsedPts = [];
    for (let i = 0; i < pts.size(); i++) {
      const pt = pts.get(i);
      parsedPts.push([pt.get(0), pt.get(1), pt.get(2)]);
      pt.delete();
    }
    self.postMessage({
      response: "results",
      requestId: data.requestId,
      intersection: parsedPts,
    });
  }
});
