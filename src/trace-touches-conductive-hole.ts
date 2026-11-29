import type { CircuitJson } from "circuit-json"

type PcbTrace = Extract<CircuitJson[number], { type: "pcb_trace" }>

export const traceTouchesConductiveHole = (
  trace: PcbTrace,
  target: {
    holeX: number
    holeY: number
    holeLayers: readonly string[]
    tolerance: number
  },
): boolean => {
  const { holeX, holeY, holeLayers, tolerance } = target

  for (let index = 0; index < trace.route.length; index += 1) {
    const point = trace.route[index]
    if (!point) continue

    if (point.route_type === "wire") {
      const wireLayerMatches =
        holeLayers.length === 0 || holeLayers.includes(point.layer)
      if (!wireLayerMatches) continue

      if (
        Math.abs(point.x - holeX) <= tolerance &&
        Math.abs(point.y - holeY) <= tolerance
      ) {
        return true
      }

      const previous = index > 0 ? trace.route[index - 1] : undefined
      if (
        previous &&
        previous.route_type === "wire" &&
        previous.layer === point.layer
      ) {
        const deltaX = point.x - previous.x
        const deltaY = point.y - previous.y
        const lengthSquared = deltaX * deltaX + deltaY * deltaY
        const dist =
          lengthSquared <= 1e-24
            ? Math.hypot(holeX - previous.x, holeY - previous.y)
            : Math.hypot(
                holeX -
                  (previous.x +
                    Math.max(
                      0,
                      Math.min(
                        1,
                        ((holeX - previous.x) * deltaX +
                          (holeY - previous.y) * deltaY) /
                          lengthSquared,
                      ),
                    ) *
                      deltaX),
                holeY -
                  (previous.y +
                    Math.max(
                      0,
                      Math.min(
                        1,
                        ((holeX - previous.x) * deltaX +
                          (holeY - previous.y) * deltaY) /
                          lengthSquared,
                      ),
                    ) *
                      deltaY),
              )
        if (dist <= tolerance) return true
      }
      continue
    }

    if (point.route_type === "via") {
      const viaLayerMatches =
        holeLayers.length === 0 ||
        holeLayers.includes(point.from_layer) ||
        holeLayers.includes(point.to_layer)
      if (
        viaLayerMatches &&
        Math.abs(point.x - holeX) <= tolerance &&
        Math.abs(point.y - holeY) <= tolerance
      ) {
        return true
      }
      continue
    }

    if (point.route_type === "through_pad") {
      if (
        point.start &&
        (holeLayers.length === 0 || holeLayers.includes(point.start_layer)) &&
        Math.abs(point.start.x - holeX) <= tolerance &&
        Math.abs(point.start.y - holeY) <= tolerance
      ) {
        return true
      }
      if (
        point.end &&
        (holeLayers.length === 0 || holeLayers.includes(point.end_layer)) &&
        Math.abs(point.end.x - holeX) <= tolerance &&
        Math.abs(point.end.y - holeY) <= tolerance
      ) {
        return true
      }
    }
  }

  return false
}
