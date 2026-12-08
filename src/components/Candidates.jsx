import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  getCandidates,
  deleteCandidate,
} from "../services/candidateService";

function Candidates() {
  const [candidates, setCandidates] = useState([]);
  const [totalCandidates, setTotalCandidates] = useState(0);
const [currentPage, setCurrentPage] = useState(1);
const [totalPages, setTotalPages] = useState(1);
const limit = 10;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadCandidates() {
      try {
        const response = await getCandidates(currentPage, limit);
setCandidates(response.data);
setTotalCandidates(response.total);
setTotalPages(response.pagination.totalPages);
      } catch (err) {
        setError(err.message || "Failed to load candidates.");
      } finally {
        setLoading(false);
      }
    }

    loadCandidates();
  }, [currentPage]);

  async function handleDelete(candidateId) {
  const confirmed = window.confirm(
    "Are you sure you want to delete this candidate?"
  );

  if (!confirmed) {
    return;
  }

  try {
    await deleteCandidate(candidateId);

   const response = await getCandidates(currentPage, limit);

if (response.data.length === 0 && currentPage > 1) {
  setCurrentPage((page) => page - 1);
} else {
  setCandidates(response.data);
  setTotalCandidates(response.total);
  setTotalPages(response.pagination.totalPages);
}
  } catch (err) {
    setError(err.message || "Failed to delete candidate.");
  }
}

  if (loading) {
    return <p>Loading candidates...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  if (candidates.length === 0) {
    return <p>No candidates found.</p>;
  }

  return (
    <div>
      <h1>Candidates</h1>

      {candidates.map((candidate) => (
  <div key={candidate._id} className="candidate-card">
    <h2>{candidate.name}</h2>
    <p>Status: {candidate.status}</p>

    <Link to={`/candidates/${candidate._id}`}>
      View Details
    </Link>

    <button
  type="button"
  onClick={() => handleDelete(candidate._id)}
>
  Delete Candidate
</button>
  </div>
))}
<p>Total Candidates: {totalCandidates}</p>

<div>
  <button
    onClick={() => setCurrentPage((page) => page - 1)}
    disabled={currentPage === 1}
  >
    Previous
  </button>

  <span>
    {" "}Page {currentPage} of {totalPages}{" "}
  </span>

  <button
    onClick={() => setCurrentPage((page) => page + 1)}
    disabled={currentPage === totalPages}
  >
    Next
  </button>
</div>
    </div>
  );
}

export default Candidates;

