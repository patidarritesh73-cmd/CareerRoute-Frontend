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
import { createCandidate } from "../services/candidateService";
import { getCompanies } from "../services/companyService";
import { createJob } from "../services/jobService";
import AddJob from "./AddJob";
import NewCandidate from "./NewCandidate";

vi.mock("../services/candidateService", () => ({
  createCandidate: vi.fn(),
}));
vi.mock("../services/companyService", () => ({
  getCompanies: vi.fn(),
}));
vi.mock("../services/jobService", () => ({
  createJob: vi.fn(),
}));

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const roots = [];
const company = { _id: "company-1", name: "Example Company" };

function deferred() {
  let resolve;
  const promise = new Promise((resolvePromise) => {
    resolve = resolvePromise;
  });
  return { promise, resolve };
}

async function renderRoute(initialEntry) {
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  roots.push(root);

  await act(async () => {
    root.render(
      <AuthContext.Provider
        value={{
          user: { id: "recruiter-1", role: "recruiter" },
          loading: false,
          sessionError: "",
          refreshSession: vi.fn(),
          logout: vi.fn(),
        }}
      >
        <MemoryRouter initialEntries={[initialEntry]}>
          <Routes>
            <Route path="/jobs/new" element={<AddJob />} />
            <Route path="/jobs" element={<p>Jobs page</p>} />
            <Route path="/candidates/new" element={<NewCandidate />} />
            <Route path="/candidates" element={<p>Candidates page</p>} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>
    );
    await new Promise((resolve) => setTimeout(resolve, 0));
  });

  return container;
}

function changeField(container, name, value) {
  const field = container.querySelector(`[name="${name}"]`);
  const prototype =
    field.tagName === "SELECT"
      ? HTMLSelectElement.prototype
      : field.tagName === "TEXTAREA"
        ? HTMLTextAreaElement.prototype
        : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(prototype, "value").set;

  setter.call(field, value);
  field.dispatchEvent(
    new Event(field.tagName === "SELECT" ? "change" : "input", {
      bubbles: true,
    })
  );
}

async function fillJobForm(container, overrides = {}) {
  const values = {
    title: "Frontend Engineer",
    companyId: company._id,
    location: "Bhopal",
    experienceMin: "1",
    experienceMax: "4",
    salaryMin: "50000",
    salaryMax: "100000",
    skills: "React, Node.js",
    description: "Build and maintain web applications.",
    ...overrides,
  };

  await act(async () => {
    for (const [name, value] of Object.entries(values)) {
      changeField(container, name, value);
    }
  });
}

async function fillCandidateForm(container, overrides = {}) {
  const values = {
    name: "Test Candidate",
    email: "candidate@example.test",
    phone: "5551234567",
    experience: "3",
    location: "Bhopal",
    ...overrides,
  };

  await act(async () => {
    for (const [name, value] of Object.entries(values)) {
      changeField(container, name, value);
    }
  });
}

async function submitForm(container) {
  await act(async () => {
    container.querySelector("form").dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true })
    );
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
}

describe("job and candidate creation forms", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getCompanies.mockResolvedValue([company]);
  });

  afterEach(async () => {
    await act(async () => {
      roots.splice(0).forEach((root) => root.unmount());
    });
    document.body.replaceChildren();
  });

  it("creates a job, shows the saving state, and navigates on success", async () => {
    const pendingCreate = deferred();
    createJob.mockReturnValue(pendingCreate.promise);
    const container = await renderRoute("/jobs/new");
    await fillJobForm(container);
    await submitForm(container);

    const submitButton = container.querySelector('button[type="submit"]');
    expect(submitButton.disabled).toBe(true);
    expect(submitButton.textContent).toContain("Saving Job...");
    expect(createJob).toHaveBeenCalledWith({
      title: "Frontend Engineer",
      companyId: company._id,
      location: "Bhopal",
      employmentType: "Full-time",
      experienceMin: 1,
      experienceMax: 4,
      salaryMin: 50000,
      salaryMax: 100000,
      skills: ["React", "Node.js"],
      description: "Build and maintain web applications.",
    });

    await act(async () => {
      pendingCreate.resolve({});
      await pendingCreate.promise;
    });

    expect(container.textContent).toContain("Jobs page");
  });

  it("shows a job API error and keeps the form available", async () => {
    createJob.mockRejectedValue(new Error("Job could not be saved."));
    const container = await renderRoute("/jobs/new");
    await fillJobForm(container);
    await submitForm(container);

    expect(container.querySelector('[role="alert"]').textContent).toBe(
      "Job could not be saved."
    );
    expect(container.querySelector('button[type="submit"]').disabled).toBe(
      false
    );
  });

  it("rejects an invalid job experience range without calling the API", async () => {
    const container = await renderRoute("/jobs/new");
    await fillJobForm(container, {
      experienceMin: "5",
      experienceMax: "2",
    });
    await submitForm(container);

    expect(container.querySelector('[role="alert"]').textContent).toContain(
      "valid experience range"
    );
    expect(createJob).not.toHaveBeenCalled();
  });

  it("creates a candidate, shows the saving state, and navigates on success", async () => {
    const pendingCreate = deferred();
    createCandidate.mockReturnValue(pendingCreate.promise);
    const container = await renderRoute("/candidates/new");
    await fillCandidateForm(container);
    await submitForm(container);

    const submitButton = container.querySelector('button[type="submit"]');
    expect(submitButton.disabled).toBe(true);
    expect(submitButton.textContent).toContain("Adding Candidate...");
    expect(createCandidate).toHaveBeenCalledWith({
      name: "Test Candidate",
      email: "candidate@example.test",
      phone: "5551234567",
      experience: 3,
      location: "Bhopal",
    });

    await act(async () => {
      pendingCreate.resolve({});
      await pendingCreate.promise;
    });

    expect(container.textContent).toContain("Candidates page");
  });

  it("shows a candidate API error and keeps the form available", async () => {
    createCandidate.mockRejectedValue(new Error("Candidate could not be saved."));
    const container = await renderRoute("/candidates/new");
    await fillCandidateForm(container);
    await submitForm(container);

    expect(container.querySelector('[role="alert"]').textContent).toBe(
      "Candidate could not be saved."
    );
    expect(container.querySelector('button[type="submit"]').disabled).toBe(
      false
    );
  });

  it("rejects an invalid candidate phone number without calling the API", async () => {
    const container = await renderRoute("/candidates/new");
    await fillCandidateForm(container, { phone: "555" });
    await submitForm(container);

    expect(container.querySelector('[role="alert"]').textContent).toContain(
      "exactly 10 digits"
    );
    expect(createCandidate).not.toHaveBeenCalled();
  });
});
