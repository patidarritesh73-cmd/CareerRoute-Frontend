import { act } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import AuthContext from "../context/AuthContextValue";
import { getCompanies } from "../services/companyService";
import { getJobs } from "../services/jobService";
import Jobs from "./Jobs";

vi.mock("../services/companyService", () => ({
  getCompanies: vi.fn(),
}));
vi.mock("../services/jobService", () => ({
  deleteJob: vi.fn(),
  getJobs: vi.fn(),
}));

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const roots = [];

async function renderJobs() {
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  roots.push(root);
  await act(async () => {
    root.render(
      <AuthContext.Provider
        value={{
          user: null,
          loading: false,
          sessionError: "",
          refreshSession: vi.fn(),
          logout: vi.fn(),
        }}
      >
        <MemoryRouter>
          <Jobs />
        </MemoryRouter>
      </AuthContext.Provider>
    );
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
  return container;
}

describe("job search filters", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getCompanies.mockResolvedValue([
      { _id: "company-1", name: "Example Company" },
    ]);
    getJobs.mockResolvedValue({
      data: [],
      total: 0,
      pagination: { totalPages: 1 },
    });
  });

  afterEach(async () => {
    await act(async () => {
      roots.splice(0).forEach((root) => root.unmount());
    });
    document.body.replaceChildren();
  });

  it("requests company filtering and clears it when filters are reset", async () => {
    const container = await renderJobs();
    const companyFilter = container.querySelector("#company-filter");
    const setter = Object.getOwnPropertyDescriptor(
      HTMLSelectElement.prototype,
      "value"
    ).set;

    await act(async () => {
      setter.call(companyFilter, "company-1");
      companyFilter.dispatchEvent(new Event("change", { bubbles: true }));
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(getJobs.mock.calls.at(-1)).toEqual([
      1,
      10,
      expect.objectContaining({ companyId: "company-1" }),
    ]);

    await act(async () => {
      container.querySelector("button").click();
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(getJobs.mock.calls.at(-1)[2]).toEqual(
      expect.objectContaining({ companyId: "" })
    );
  });
});
