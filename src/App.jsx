import Applications from "./components/Applications";
import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

import Navigation from "./components/Navigation";
import { AuthProvider } from "./context/AuthContext";
import AddJob from "./components/AddJob";
import EditJob from "./components/EditJob";
import Home from "./components/Home";
import Dashboard from "./components/Dashboard";
import Jobs from "./components/Jobs";
import JobDetails from "./components/JobDetails";
import Candidates from "./components/Candidates";
import CandidateDetails from "./components/CandidateDetails";
import NewCandidate from "./components/NewCandidate";
import Login from "./components/Login";
import Register from "./components/Register";
import NotFound from "./components/NotFound";
import ProtectedRoute from "./components/ProtectedRoute";
import CandidateDashboard from "./components/CandidateDashboard";
import SavedJobs from "./components/SavedJobs";
import ApplyForJob from "./components/ApplyForJob";
function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Navigation />

        <Routes>
        {/* Home and Dashboard */}
        <Route path="/" element={<Home />} />
        <Route
  path="/dashboard"
  element={
    <ProtectedRoute allowedRoles={["recruiter", "admin"]}>
      <Dashboard />
    </ProtectedRoute>
  }
/>

        {/* Jobs */}
        <Route path="/jobs" element={<Jobs />} />
        <Route
  path="/jobs/new"
  element={
    <ProtectedRoute allowedRoles={["recruiter", "admin"]}>
      <AddJob />
    </ProtectedRoute>
  }
/>
        <Route
  path="/jobs/:jobId/edit"
  element={
    <ProtectedRoute allowedRoles={["recruiter", "admin"]}>
      <EditJob />
    </ProtectedRoute>
  }
/>
        <Route path="/jobs/:jobId" element={<JobDetails />} />
        <Route
          path="/jobs/:jobId/apply"
          element={
            <ProtectedRoute allowedRoles={["candidate"]}>
              <ApplyForJob />
            </ProtectedRoute>
          }
        />
        
        
        {/* Candidates */}
       <Route
  path="/candidates"
  element={
    <ProtectedRoute allowedRoles={["recruiter", "admin"]}>
      <Candidates />
    </ProtectedRoute>
  }
/>
{/* Applications */}
<Route
  path="/applications"
  element={
    <ProtectedRoute allowedRoles={["recruiter", "admin"]}>
      <Applications />
    </ProtectedRoute>
  }
/>
        <Route
          path="/candidates/new"
          element={<NewCandidate />}
        />
        <Route
  path="/candidates/:candidateId"
  element={
    <ProtectedRoute allowedRoles={["recruiter", "admin"]}>
      <CandidateDetails />
    </ProtectedRoute>
  }
/>

        {/* Authentication */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/candidate"
          element={
            <ProtectedRoute allowedRoles={["candidate"]}>
              <CandidateDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/saved-jobs"
          element={
            <ProtectedRoute allowedRoles={["candidate"]}>
              <SavedJobs />
            </ProtectedRoute>
          }
        />

        {/* Unknown URL */}
        <Route path="*" element={<NotFound />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
