import { describe, expect, it } from "vitest";

import { PAGE_PATHS, normalizePathname, routeForPath } from "../lib/routes";

describe("page routes", () => {
  it("normalizes trailing slashes and resolves every navigation destination", () => {
    expect(normalizePathname("/features/")).toBe("/features");
    for (const [route, path] of Object.entries(PAGE_PATHS)) {
      expect(routeForPath(path), path).toBe(route);
      expect(routeForPath(`${path}/`), `${path}/`).toBe(route);
    }
  });

  it("returns not found for unknown paths", () => {
    expect(routeForPath("/not-a-page")).toBe("notFound");
  });
});
