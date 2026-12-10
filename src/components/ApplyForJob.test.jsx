import { act } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createApplication } from "../services/applicationService";
import { getMyCandidateProfile } from "../services/candidateService";
import { getJobById } from "../services/jobService";
import ApplyForJob from "./ApplyForJob";

vi.mock("../services/applicationService", () => ({
  createApplication: vi.fn(),
}));
vi.mock("../services/candidateService", () => ({
  getMyCandidateProfile: vi.fn(),
}));
vi.mock("../services/jobService", () => ({
  getJobById: vi.fn(),
}));

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const roots = [];

async function renderApplyPage() {
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  roots.push(root);
  await act(async () => {
    root.render(
      <MemoryRouter initialEntries={["/jobs/job-123/apply"]}>
        <Routes>
          <Route path="/jobs/:jobId/apply" element={<ApplyForJob />} />
          <Route path="/jobs/:jobId" element={<p>Job details</p>} />
          <Route path="/candidate" element={<p>Candidate dashboard</p>} />
        </Routes>
      </MemoryRouter>
    );
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
  return container;
}

describe("candidate job application form", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getJobById.mockResolvedValue({
      _id: "job-123",
      title: "Frontend Developer",
      companyId: { name: "CareerConnect" },
      status: "Open",
    });
    getMyCandidateProfile.mockResolvedValue({
      name: "Test Candidate",
      email: "candidate@example.test",
      location: "Test City",
    });
  });

  afterEach(async () => {
    await act(async () => {
      roots.splice(0).forEach((root) => root.unmount());
    });
    document.body.replaceChildren();
  });

  it("reports success only after the application API request succeeds", async () => {
    createApplication.mockResolvedValue({ success: true });
    const container = await renderApplyPage();

    await act(async () => {
      container.querySelector('button[type="submit"]').click();
    });

    expect(createApplication).toHaveBeenCalledWith({ jobId: "job-123" });
    expect(container.textContent).toContain("Application submitted");
    expect(container.textContent).toContain("saved successfully");
  });

  it("shows duplicate and server errors without reporting success", async () => {
    createApplication.mockRejectedValue(
      new Error("You have already applied for this job.")
    );
    const container = await renderApplyPage();

    await act(async () => {
      container.querySelector('button[type="submit"]').click();
    });

    expect(container.querySelector('[role="alert"]').textContent).toContain(
      "already applied"
    );
    expect(container.textContent).not.toContain("Application submitted");
  });
});
