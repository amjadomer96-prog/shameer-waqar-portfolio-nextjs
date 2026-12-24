// Builds a Theatre.js project state from plain keys, so a sheet written here
// opens in Theatre Studio like one drawn by hand.
let n = 0;
const id = (p) => `${p}${(n++).toString(36).padStart(5, "0")}`;

// keys: [position, value, slope]. The handles are set so each piece of the
// curve leaves and arrives at the slopes given (0 when left out: an ease).
function track(name, keys) {
  const handle = (k, other) => {
    const rise = other[1] - k[1];
    return Math.abs(rise) < 1e-6 ? 0 : ((k[2] ?? 0) * (other[0] - k[0])) / 3 / rise;
  };
  return {
    type: "BasicKeyframedTrack",
    __debugName: name,
    keyframes: keys.map((k, i) => {
      const [before, after] = [keys[i - 1], keys[i + 1]];
      return { id: id("k"), position: k[0], connectedRight: true, handles: [2 / 3, before ? 1 - handle(k, before) : 1, 1 / 3, after ? handle(k, after) : 0], type: "bezier", value: k[1] };
    }),
  };
}

// objects: { Camera: { x: keys, "eye.y": keys } }
export function theatreState(sheet, length, objects) {
  const tracksByObject = {};
  for (const [name, props] of Object.entries(objects)) {
    const o = (tracksByObject[name] = { trackData: {}, trackIdByPropPath: {} });
    for (const [path, keys] of Object.entries(props)) {
      const t = id("t");
      o.trackData[t] = track(`${name}:${path}`, keys);
      o.trackIdByPropPath[JSON.stringify(path.split("."))] = t;
    }
  }
  return {
    sheetsById: { [sheet]: { staticOverrides: { byObject: {} }, sequence: { subUnitsPerUnit: 30, length, type: "PositionalSequence", tracksByObject } } },
    definitionVersion: "0.4.0",
    revisionHistory: ["start"],
  };
}
