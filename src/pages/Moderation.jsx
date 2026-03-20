import { useEffect , useState } from "react";
import { supabase } from "../lib/supabase";

export default function Moderation (){
    const [reports, setReports] = useState([]);

    useEffect(() => {
        fetchReports();
    }, []);

    async function fetchReports() {
        const { data, error } = await supabase
            .from("reports")
            .select(`
                *,
                accessibility_features (
                    type,
                    location_id,
                    locations (name))`)
            .order("date_submitted", { ascending: false });

        if (!error) setReports(data);
    }

    async function approveReport(id) {
        // find the report in local state so we have user_id
        const report = reports.find(r => r.id === id)

        // update the report status
        await supabase
            .from("reports")
            .update({ status: "approved" })
            .eq("id", id)

        // update the actual feature status
        await supabase
            .from("accessibility_features")
            .update({ status: "inaccessible" })
            .eq("id", report.feature_id)

        // notify the reporter
        if (report?.user_id) {
            await supabase.from("notifications").insert({
                user_id:   report.user_id,
                report_id: id,
                message:   "Your report has been approved and the feature status has been updated."
            })
        }
        fetchReports()
    }

async function rejectReport(id) {
    const report = reports.find(r => r.id === id)

    await supabase
        .from("reports")
        .update({ status: "rejected" })
        .eq("id", id)

    // notify the reporter
    if (report?.user_id) {
        await supabase.from("notifications").insert({
        user_id:   report.user_id,
        report_id: id,
        message:   "Your report was reviewed but could not be verified."
        })
    }
    fetchReports()
}

async function notifyAffectedUsers(featureId, featureType, newStatus, excludeUserId) {
    
    // map feature types to their preference column name
    const typeToPreference = {
        lift:             "lift_access",
        ramp:             "ramp_access",
        wide_path:        "wide_paths",
        tactile_paving:   "tactile_paving",
        automatic_door:   "lift_access",
    }
    
    const preferenceColumn = typeToPreference[featureType]
    if (!preferenceColumn) return  // no matching preference column, skip

}

return (
  <div style={{ maxWidth: "600px", margin: "0 auto", padding: "20px" }}>
    <h1>Moderation Platform</h1>
    {reports.map((r) => (
      <div key={r.id}
        style={{
          border: "1px solid #ccc",
          padding: "10px",
          marginBottom: "10px",
          borderRadius: "8px",
          borderLeft: r.status === "pending" ? "4px solid orange" : "1px solid #ccc"
        }}
      >
        <p><strong>Status:</strong> {r.status}</p>
        <p><strong>Description:</strong> {r.description}</p>
        <p><strong>Feature:</strong> {r.accessibility_features?.type ?? "Unknown"}</p>
        <p><strong>Location:</strong> {r.accessibility_features?.locations?.name ?? "Unknown"}</p>
        <p><strong>Submitted:</strong> {new Date(r.date_submitted).toLocaleDateString()}</p>

        {r.status === "pending" && (
          <>
            <button onClick={() => approveReport(r.id)}>
              Approve
            </button>
            <button
              onClick={() => rejectReport(r.id)}
              style={{ marginLeft: "10px", backgroundColor: "red", color: "white" }}
            >
              Reject
            </button>
          </>
        )}
      </div>
    ))}
  </div>
)};
