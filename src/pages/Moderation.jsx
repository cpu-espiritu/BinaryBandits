import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export default function Moderation() {
  const [reports, setReports] = useState([]);

    useEffect(() => {
        fetchReports();

        // Real-time subscription for new reports
        const channel = supabase
            .channel("moderation-reports")
            .on("postgres_changes", {
                event: "INSERT",        // new report submitted
                schema: "public",
                table: "reports",
            },
            (payload) => {
                console.log("New report received:", payload.new)
                // Fetch full report with joins since payload.new won't have joined data
                fetchSingleReport(payload.new.id)
            })
            .on("postgres_changes", {
                event: "UPDATE",        // report status changed
                schema: "public",
                table: "reports",
            },
            (payload) => {
                console.log("Report updated:", payload.new)
                // Update the specific report in local state
                setReports(prev =>
                prev.map(r => r.id === payload.new.id ? { ...r, status: payload.new.status } : r)
                )
            })
            .subscribe((status) => {
                console.log("Moderation subscription status:", status)
            })

        return () => channel.unsubscribe()
    }, []);

    async function fetchReports() {
        const { data, error } = await supabase
            .from("reports")
            .select(`
            *,
            accessibility_features (
                type,
                description,
                locations ( name )
            )
            `)
            .order("date_submitted", { ascending: false });

        if (!error) setReports(data);
    }

    // Fetch a single report with joins and prepend to list
    async function fetchSingleReport(reportId) {
        const { data, error } = await supabase
            .from("reports")
            .select(`
            *,
            accessibility_features (
                type,
                description,
                locations ( name )
            )
            `)
            .eq("id", reportId)
            .single()

        if (!error && data) {
            setReports(prev => [data, ...prev])  // add to top of list
        }
    }

    async function approveReport(id) {
        const report = reports.find(r => r.id === id)

        await supabase
            .from("reports")
            .update({ status: "approved" })
            .eq("id", id)

        await supabase
            .from("accessibility_features")
            .update({ status: "inaccessible" })
            .eq("id", report.feature_id)

        if (report?.user_id) {
            await supabase.from("notifications").insert({
                user_id:   report.user_id,
                report_id: id,
                message:   "Your report has been approved and the feature status has been updated."
            })
        }

        await notifyAffectedUsers(
            report.feature_id,
            report.accessibility_features?.type,
            "inaccessible",
            report.user_id
        )
        // No need to call fetchReports() — the UPDATE subscription handles it
    }

    async function rejectReport(id) {
        const report = reports.find(r => r.id === id)

    await supabase
        .from("reports")
        .update({ status: "rejected" })
        .eq("id", id)

    if (report?.user_id) {
        await supabase.from("notifications").insert({
            user_id:   report.user_id,
            report_id: id,
            message:   "Your report was reviewed but could not be verified."
        })
    }
    // No need to call fetchReports() — the UPDATE subscription handles it
  }

  async function notifyAffectedUsers(featureId, featureType, newStatus, excludeUserId) {
    const typeToPreference = {
        lift:           "lift_access",
        ramp:           "ramp_access",
        wide_path:      "wide_paths",
        tactile_paving: "tactile_paving",
        automatic_door: "automatic_doors",
    }

    const preferenceColumn = typeToPreference[featureType]
    if (!preferenceColumn) return

    const { data: featureData } = await supabase
        .from("accessibility_features")
        .select(`type, description, locations ( name )`)
        .eq("id", featureId)
        .single()

    if (!featureData) return

    const locationName = featureData.locations?.name || "Unknown location"
    const featureDescription = featureData.description || featureType

    const statusMessages = {
        inaccessible: `The ${featureType} at ${locationName} is now inaccessible. (${featureDescription})`,
        under_repair: `The ${featureType} at ${locationName} is under repair. (${featureDescription})`,
        operational:  `The ${featureType} at ${locationName} has been restored. (${featureDescription})`,
    }

    const message = statusMessages[newStatus]
    if (!message) return

    const { data: affectedUsers } = await supabase
        .from("accessibility_preferences")
        .select("user_id")
        .eq(preferenceColumn, true)

    if (!affectedUsers?.length) return

    const notifications = affectedUsers
        .filter(u => u.user_id !== excludeUserId)
        .map(u => ({ user_id: u.user_id, report_id: null, message }))

    if (notifications.length > 0) {
      await supabase.from("notifications").insert(notifications)
    }
  }

  const pendingReports  = reports.filter(r => r.status === "pending")
  const actionedReports = reports.filter(r => r.status !== "pending")

  return (
    <div style={{ maxWidth: "600px", margin: "0 auto", padding: "20px" }}>
      <h1>Moderation Platform</h1>

      <h2>Pending ({pendingReports.length})</h2>
      {pendingReports.length === 0 ? (
        <p style={{ color: "#999" }}>No pending reports.</p>
      ) : (
        pendingReports.map((r) => (
          <div key={r.id} style={{
            border: "1px solid #ccc",
            borderLeft: "4px solid orange",
            padding: "10px",
            marginBottom: "10px",
            borderRadius: "8px"
          }}>
            <p><strong>Status:</strong> {r.status}</p>
            <p><strong>Location:</strong> {r.accessibility_features?.locations?.name ?? "Unknown"}</p>
            <p><strong>Feature:</strong> {r.accessibility_features?.type ?? "Unknown"}</p>
            <p><strong>Description:</strong> {r.description}</p>
            <p><strong>Submitted:</strong> {new Date(r.date_submitted).toLocaleString()}</p>
            <button onClick={() => approveReport(r.id)}>Approve</button>
            <button
              onClick={() => rejectReport(r.id)}
              style={{ marginLeft: "10px", backgroundColor: "red", color: "white" }}
            >
              Reject
            </button>
          </div>
        ))
      )}

      <h2>Actioned ({actionedReports.length})</h2>
      {actionedReports.map((r) => (
        <div key={r.id} style={{
          border: "1px solid #eee",
          padding: "10px",
          marginBottom: "10px",
          borderRadius: "8px",
          opacity: 0.7
        }}>
          <p><strong>Status:</strong> {r.status}</p>
          <p><strong>Location:</strong> {r.accessibility_features?.locations?.name ?? "Unknown"}</p>
          <p><strong>Feature:</strong> {r.accessibility_features?.type ?? "Unknown"}</p>
          <p><strong>Description:</strong> {r.description}</p>
        </div>
      ))}
    </div>
  );
}