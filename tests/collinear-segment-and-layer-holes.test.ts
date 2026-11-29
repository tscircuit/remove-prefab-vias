import { expect, test } from "bun:test"
import type { CircuitJson } from "circuit-json"
import { removeUnusedPrefabHoles } from "../src/index"

test("preserves conductive holes touched along interior wire segments only when layers overlap", () => {
  const clad: CircuitJson = [
    {
      type: "pcb_via",
      pcb_via_id: "clad_through_via",
      x: 5,
      y: 0,
      hole_diameter: 0.3,
      outer_diameter: 0.6,
      layers: ["top", "bottom"],
    },
    {
      type: "pcb_via",
      pcb_via_id: "clad_buried_via",
      x: 5,
      y: 2,
      hole_diameter: 0.3,
      outer_diameter: 0.6,
      layers: ["inner1", "inner2"],
    },
  ]
  const final: CircuitJson = [
    ...clad,
    {
      type: "pcb_trace",
      pcb_trace_id: "collinear_top_trace",
      route: [
        { route_type: "wire", x: 0, y: 0, width: 0.15, layer: "top" },
        { route_type: "wire", x: 10, y: 0, width: 0.15, layer: "top" },
      ],
    },
    {
      type: "pcb_trace",
      pcb_trace_id: "disjoint_layer_top_trace",
      route: [
        { route_type: "wire", x: 0, y: 2, width: 0.15, layer: "top" },
        { route_type: "wire", x: 5, y: 2, width: 0.15, layer: "top" },
        { route_type: "wire", x: 10, y: 2, width: 0.15, layer: "top" },
      ],
    },
  ]

  const result = removeUnusedPrefabHoles(clad, final)

  expect(result.preservedUsedCladHoleCount).toBe(1)
  expect(result.removedUnusedCladHoleCount).toBe(1)
  expect(
    result.circuitJson.flatMap((el) =>
      el.type === "pcb_via" ? [el.pcb_via_id] : [],
    ),
  ).toEqual(["clad_through_via"])
})
