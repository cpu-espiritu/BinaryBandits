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
                    locations (name)
                )
            `)
            .order("date_submitted", { ascending: false });

        if (!error) setReports(data);
    }

    async function approveReport(id) {
    await supabase
        .from("reports")
        .update({ status: "approved" })
        .eq("id", id);
    fetchReports();
}

    async function rejectReport(id) {
    await supabase
        .from("reports")
        .update({ status: "rejected" })
        .eq("id", id);
    fetchReports();
}

return(
    <div style={{ maxWidth: "600px", margin: "0 auto", padding: "20px" }}>
        <h1>Moderation Platform</h1>

        {reports.map((r) => (
        <div key={r.id} 
             style={{
            border: "1px solid #ccc",
            padding: "10px",
            marginBottom: "10px",
            borderRadius: "8px"
        }}

        >
          <p><strong>Status:</strong> {r.status}</p>
          <p><strong>Description:</strong> {r.description}</p>
          <p><strong>Description:</strong> {r.description}</p>
          <p><strong>Description:</strong> {r.description}</p>
          <p><strong>Description:</strong> {r.description}</p>
          <p><strong>Description:</strong> {r.description}</p> 


         <button onClick={() => approveReport(r.id)}>
        Approve
         </button>  

         <button onClick={() => rejectReport(r.id)}
        style={{ marginLeft: "10px",
        backgroundColor: "red" ,
        color: "white" }}
        >
        Delete
        </button>
        </div>
))}

   </div>
)};
