import { act } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import AuthContext from "../context/AuthContextValue";
import {
  getMyApplications,
} from "../services/applicationService";
import {
  getMyCandidateProfile,
  saveMyCandidateProfile,
} from "../services/candidateService";
import { getSavedJobs } from "../services/savedJobService";
import CandidateDashboard from "./CandidateDashboard";

vi.mock("../services/applicationService", () => ({
  getMyApplications: vi.fn(),
}));
vi.mock("../services/candidateService", () => ({
  getMyCandidateProfile: vi.fn(),
  saveMyCandidateProfile: vi.fn(),
}));
vi.mock("../services/savedJobService", () => ({
  getSavedJobs: vi.fn(),
}));

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const roots = [];

async function renderDashboard() {
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  roots.push(root);
  await act(async () => {
    root.render(
      <AuthContext.Provider
        value={{
          user: {
            id: "candidate-1",
            role: "candidate",
            name: "Test Candidate",
            email: "candidate@example.test",
          },
          loading: false,
          sessionError: "",
          refreshSession: vi.fn(),
          logout: vi.fn(),
        }}
      >
        <MemoryRouter>
          <CandidateDashboard />
        </MemoryRouter>
      </AuthContext.Provider>
    );
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
  return container;
}

describe("candidate dashboard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getMyCandidateProfile.mockResolvedValue(null);
    getMyApplications.mockResolvedValue({
      data: [],
      total: 0,
      statusCounts: {},
    });
    getSavedJobs.mockResolvedValue([
      {
        _id: "saved-1",
        job: { _id: "job-1", title: "Frontend Engineer" },
      },
    ]);
  });

  afterEach(async () => {
    await act(async () => {
      roots.splice(0).forEach((root) => root.unmount());
    });
    document.body.replaceChildren();
  });

  it("loads saved jobs and saves the candidate profile through the API", async () => {
    saveMyCandidateProfile.mockResolvedValue({
      name: "Test Candidate",
      email: "candidate@example.test",
      location: "Bhopal",
      experience: 3,
      skills: ["React", "Node.js"],
    });
    const container = await renderDashboard();

    expect(container.textContent).toContain("Frontend Engineer");

    await act(async () => {
      const location = container.querySelector("#candidate-location");
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value"
      ).set;
      setter.call(location, "Bhopal");
      location.dispatchEvent(new Event("input", { bubbles: true }));

      const experience = container.querySelector("#candidate-experience");
      setter.call(experience, "3");
      experience.dispatchEvent(new Event("input", { bubbles: true }));

      const skills = container.querySelector("#candidate-skills");
      setter.call(skills, "React, Node.js");
      skills.dispatchEvent(new Event("input", { bubbles: true }));

      container.querySelector("form").dispatchEvent(
        new Event("submit", { bubbles: true, cancelable: true })
      );
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(saveMyCandidateProfile).toHaveBeenCalledWith({
      phone: "",
      location: "Bhopal",
      experience: 3,
      skills: ["React", "Node.js"],
    });
    expect(container.textContent).toContain("Profile saved.");
  });
});
