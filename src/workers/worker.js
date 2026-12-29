let modulePromise;

async function getModule() {
  if (!modulePromise) {
    importScripts("/wasm/my_app.js");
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

    // args needed to pass to "march" will come from data
    // And it will return the results via a postMessage
    const pts = module.march(
      data.parameters[0],
      data.parameters[1],
      String.raw`{"r": 14.3}`,
      String.raw`{"r": 14.299}`,
      data.parameters[4],
      20000,
      1e-9,
    );

    const parsed_pts = [];
    console.log(pts.size());
    for (let i = 0; i < pts.size(); i++) {
      const pt = pts.get(i);
      parsed_pts.push([pt.get(0), pt.get(1), pt.get(2)]);
      pt.delete();
    }
    self.postMessage({ response: "results", intersection: parsed_pts });
  }
});
