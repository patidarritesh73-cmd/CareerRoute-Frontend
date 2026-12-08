import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import {
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from "vitest";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let AuthProvider;
let useAuth;
let apiRequest;
let loginUser;
const roots = [];

beforeAll(async () => {
  vi.stubEnv("VITE_API_BASE_URL", "http://api.test/api");
  ({ AuthProvider } = await import("./AuthContext.jsx"));
  ({ useAuth } = await import("../hooks/useAuth.js"));
  ({ apiRequest } = await import("../services/apiClient.js"));
  ({ loginUser } = await import("../services/authService.js"));
});

afterEach(async () => {
  await act(async () => {
    roots.splice(0).forEach((root) => root.unmount());
  });
  document.body.replaceChildren();
  localStorage.clear();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function response(status, data) {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => JSON.stringify(data),
  };
}

function deferred() {
  let resolve;
  const promise = new Promise((resolvePromise) => {
    resolve = resolvePromise;
  });
  return { promise, resolve };
}

async function renderAuthProvider() {
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  roots.push(root);
  let auth;

  function AuthConsumer() {
    auth = useAuth();
    return createElement("span", null, auth.user?.role || "anonymous");
  }

  await act(async () => {
    root.render(
      createElement(
        AuthProvider,
        null,
        createElement(AuthConsumer)
      )
    );
  });

  return { getAuth: () => auth, container };
}

describe("AuthProvider session coordination", () => {
  it("does not restore a user after logout while /auth/me is pending", async () => {
    const pendingResponse = deferred();
    localStorage.setItem("careerconnect_token", "logout-token");
    vi.stubGlobal("fetch", vi.fn(() => pendingResponse.promise));
    const harness = await renderAuthProvider();

    expect(fetch).toHaveBeenCalledTimes(1);
    await act(async () => harness.getAuth().logout());
    pendingResponse.resolve(
      response(200, { data: { id: "stale-user", role: "admin" } })
    );
    await act(async () => new Promise((resolve) => setTimeout(resolve, 0)));

    expect(harness.getAuth().user).toBeNull();
    expect(localStorage.getItem("careerconnect_token")).toBeNull();
    expect(localStorage.getItem("careerconnect_user")).toBeNull();
  });

  it("keeps a new login user when an older /auth/me request completes later", async () => {
    const oldResponse = deferred();
    localStorage.setItem("careerconnect_token", "old-login-token");
    vi.stubGlobal(
      "fetch",
      vi.fn((url, options) => {
        if (options.headers.get("Authorization") === "Bearer old-login-token") {
          return oldResponse.promise;
        }
        return Promise.resolve(
          response(200, { data: { id: "new-user", role: "candidate" } })
        );
      })
    );
    const harness = await renderAuthProvider();

    await act(async () => {
      localStorage.setItem("careerconnect_token", "new-login-token");
      await harness.getAuth().refreshSession({ force: true });
    });

    oldResponse.resolve(
      response(200, { data: { id: "old-user", role: "admin" } })
    );
    await act(async () => new Promise((resolve) => setTimeout(resolve, 0)));

    expect(harness.getAuth().user).toMatchObject({
      id: "new-user",
      role: "candidate",
    });
    expect(JSON.parse(localStorage.getItem("careerconnect_user"))).toMatchObject({
      id: "new-user",
      role: "candidate",
    });
  });

  it("synchronizes cross-tab login and logout storage events", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() =>
        Promise.resolve(response(200, { data: { id: "tab-user", role: "candidate" } }))
      )
    );
    const harness = await renderAuthProvider();

    await act(async () => {
      localStorage.setItem("careerconnect_token", "cross-tab-token");
      window.dispatchEvent(
        new StorageEvent("storage", {
          key: "careerconnect_token",
          oldValue: null,
          newValue: "cross-tab-token",
          storageArea: localStorage,
          url: location.href,
        })
      );
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(harness.getAuth().user).toMatchObject({ role: "candidate" });

    await act(async () => {
      localStorage.removeItem("careerconnect_token");
      localStorage.removeItem("careerconnect_user");
      window.dispatchEvent(
        new StorageEvent("storage", {
          key: "careerconnect_token",
          oldValue: "cross-tab-token",
          newValue: null,
          storageArea: localStorage,
          url: location.href,
        })
      );
    });

    expect(harness.getAuth().user).toBeNull();
    expect(localStorage.getItem("careerconnect_user")).toBeNull();
  });

  it("preserves an existing session when an unauthenticated login fails", async () => {
    localStorage.setItem("careerconnect_token", "existing-token");
    vi.stubGlobal(
      "fetch",
      vi.fn((url) =>
        Promise.resolve(
          url.endsWith("/auth/me")
            ? response(200, { data: { id: "existing-user", role: "admin" } })
            : response(401, { message: "Invalid credentials" })
        )
      )
    );
    const harness = await renderAuthProvider();
    await act(async () => new Promise((resolve) => setTimeout(resolve, 0)));

    await expect(loginUser({ email: "invalid@example.test", password: "wrong" }))
      .rejects.toMatchObject({ status: 401 });

    expect(localStorage.getItem("careerconnect_token")).toBe("existing-token");
    expect(harness.getAuth().user).toMatchObject({ id: "existing-user" });
  });

  it("clears the current session on a protected-request 401", async () => {
    localStorage.setItem("careerconnect_token", "protected-token");
    vi.stubGlobal(
      "fetch",
      vi.fn((url) =>
        Promise.resolve(
          url.endsWith("/auth/me")
            ? response(200, { data: { id: "current-user", role: "recruiter" } })
            : response(401, { message: "Unauthorized" })
        )
      )
    );
    const harness = await renderAuthProvider();
    await act(async () => new Promise((resolve) => setTimeout(resolve, 0)));

    await act(async () => {
      await expect(apiRequest("/protected")).rejects.toMatchObject({
        status: 401,
      });
    });

    expect(harness.getAuth().user).toBeNull();
    expect(localStorage.getItem("careerconnect_token")).toBeNull();
    expect(localStorage.getItem("careerconnect_user")).toBeNull();
  });

  it("does not clear a replacement token for an older request's 401", async () => {
    const oldRequestResponse = deferred();
    localStorage.setItem("careerconnect_token", "old-request-token");
    vi.stubGlobal(
      "fetch",
      vi.fn((url, options) => {
        if (url.endsWith("/auth/me")) {
          return Promise.resolve(
            response(200, {
              data: {
                id: "new-user",
                role:
                  options.headers.get("Authorization") ===
                  "Bearer old-request-token"
                    ? "admin"
                    : "candidate",
              },
            })
          );
        }
        return oldRequestResponse.promise;
      })
    );
    const harness = await renderAuthProvider();
    await act(async () => new Promise((resolve) => setTimeout(resolve, 0)));

    let oldRequest;
    await act(async () => {
      oldRequest = apiRequest("/protected").catch(() => null);
      await Promise.resolve();
    });
    await act(async () => {
      localStorage.setItem("careerconnect_token", "replacement-token");
      await harness.getAuth().refreshSession({ force: true });
    });

    oldRequestResponse.resolve(response(401, { message: "Unauthorized" }));
    await act(async () => oldRequest);

    expect(localStorage.getItem("careerconnect_token")).toBe(
      "replacement-token"
    );
    expect(harness.getAuth().user).toMatchObject({ role: "candidate" });
  });

  it("coalesces concurrent 403-triggered session refreshes", async () => {
    const refreshResponse = deferred();
    let currentUserRequests = 0;
    localStorage.setItem("careerconnect_token", "forbidden-token");
    vi.stubGlobal(
      "fetch",
      vi.fn((url) => {
        if (url.endsWith("/auth/me")) {
          currentUserRequests += 1;
          if (currentUserRequests === 1) {
            return Promise.resolve(
              response(200, { data: { id: "current-user", role: "admin" } })
            );
          }
          return refreshResponse.promise;
        }
        return Promise.resolve(response(403, { message: "Forbidden" }));
      })
    );
    const harness = await renderAuthProvider();
    await act(async () => new Promise((resolve) => setTimeout(resolve, 0)));

    await act(async () => {
      await Promise.all([
        apiRequest("/restricted-a").catch(() => null),
        apiRequest("/restricted-b").catch(() => null),
      ]);
    });

    expect(currentUserRequests).toBe(2);
    refreshResponse.resolve(
      response(200, { data: { id: "current-user", role: "admin" } })
    );
    await act(async () => new Promise((resolve) => setTimeout(resolve, 0)));
    expect(harness.getAuth().user).toMatchObject({ role: "admin" });
  });
});
