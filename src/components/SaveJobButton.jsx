import { useEffect, useState } from "react";
import {
  getSavedJobs,
  removeSavedJob,
  saveJob,
} from "../services/savedJobService";

function SaveJobButton({ jobId }) {
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getSavedJobs()
      .then((jobs) => {
        if (active) {
          setSaved(
            jobs.some((item) => String(item.jobId) === String(jobId))
          );
        }
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || "Unable to load saved jobs.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [jobId]);

  async function handleToggle() {
    try {
      setUpdating(true);
      setError("");
      if (saved) {
        await removeSavedJob(jobId);
        setSaved(false);
      } else {
        await saveJob(jobId);
        setSaved(true);
      }
    } catch (saveError) {
      setError(saveError.message || "Unable to update saved jobs.");
    } finally {
      setUpdating(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        disabled={loading || updating}
        onClick={handleToggle}
      >
        {loading
          ? "Loading saved status..."
          : updating
            ? "Updating..."
            : saved
              ? "Remove from saved jobs"
              : "Save job"}
      </button>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}

export default SaveJobButton;
