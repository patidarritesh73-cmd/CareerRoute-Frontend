import { act } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import AuthContext from "../context/AuthContextValue";
import { createApplication } from "../services/applicationService";
import { createCandidate } from "../services/candidateService";
import { getJobById } from "../services/jobService";
import JobDetails from "./JobDetails";
import NewCandidate from "./NewCandidate";

vi.mock("../services/applicationService", () => ({
  createApplication: vi.fn(),
}));
vi.mock("../services/candidateService", () => ({
  createCandidate: vi.fn(),
}));
vi.mock("../services/jobService", () => ({
  getJobById: vi.fn(),
}));

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const roots = [];

async function renderRoute(initialEntry, user = null) {
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  roots.push(root);

  await act(async () => {
    root.render(
      <AuthContext.Provider
        value={{ user, loading: false, sessionError: "", refreshSession: vi.fn(), logout: vi.fn() }}
      >
        <MemoryRouter initialEntries={[initialEntry]}>
          <Routes>
            <Route path="/jobs/:jobId" element={<JobDetails />} />
            <Route path="/login" element={<p>Sign in to continue</p>} />
            <Route path="/candidates/new" element={<NewCandidate />} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>
    );
    await new Promise((resolve) => setTimeout(resolve, 0));
  });

  return container;
}

describe("candidate job application entry points", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getJobById.mockResolvedValue({
      _id: "job-123",
      title: "Frontend Developer",
      companyId: { name: "CareerConnect" },
      location: "Remote",
      employmentType: "Full-time",
      experienceMin: 0,
      experienceMax: 2,
      salaryMin: 0,
      salaryMax: 0,
      skills: ["React"],
      description: "Build user interfaces.",
      status: "Open",
    });
  });

  afterEach(async () => {
    await act(async () => {
      roots.splice(0).forEach((root) => root.unmount());
    });
    document.body.replaceChildren();
  });

  it("keeps job details public and directs visitors to sign in before applying", async () => {
    const container = await renderRoute("/jobs/job-123");

    expect(container.textContent).toContain("Frontend Developer");
    expect(container.textContent).toContain("Sign in as a candidate to apply");
    expect(container.querySelector('a[href="/login"]')).not.toBeNull();
    expect(container.textContent).toContain("Back to Jobs");
    expect(getJobById).toHaveBeenCalledWith("job-123");
    expect(createApplication).not.toHaveBeenCalled();
  });

  it("redirects direct application-form links to login without submitting", async () => {
    const container = await renderRoute(
      "/candidates/new?jobId=job-123",
    );

    expect(container.textContent).toContain("Sign in to continue");
    expect(createApplication).not.toHaveBeenCalled();
    expect(createCandidate).not.toHaveBeenCalled();
  });

  it("preserves the recruiter candidate-creation form when no job is selected", async () => {
    const container = await renderRoute("/candidates/new", {
      role: "recruiter",
    });

    expect(container.querySelector("form")).not.toBeNull();
    expect(container.textContent).toContain("Add Candidate");
    expect(container.textContent).not.toContain(
      "Online applications temporarily unavailable"
    );
  });
});
