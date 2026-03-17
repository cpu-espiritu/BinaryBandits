import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";

export default function Map() {
  // Placeholder data - replace with data pulled from supabase database
  const mainLibraryInfo = {
    wheelchairAccess: "yes",
    lift: "yes",
    accessibleToilet: "yes"
  }

  const tlbInfo = {
    wheelchairAccess: "yes",
    lift: "yes",
    accessibleToilet: "yes"
  }

  return (
    <div style={{ height: "100vh", width: "100vw" }}>
      <MapContainer
        center={[52.4508, -1.9305]}
        zoom={17}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

        <Marker position={[52.4508, -1.9305]}>
          <Popup>University of Birmingham</Popup>
        </Marker>

        <Marker position={[52.451637, -1.931483]}>
          <Popup>
            <b>Main Library</b><br/>
            Wheelchair access: {mainLibraryInfo.wheelchairAccess}<br/>
            Lift: {mainLibraryInfo.lift}<br/>
            Accessible toilet: {mainLibraryInfo.accessibleToilet}<br/>
          </Popup>
        </Marker>
        

        <Marker position={[52.452310, -1.931327]}>
          <Popup>
            <b>Teaching and Learning Building</b><br/>
            Wheelchair access: {tlbInfo.wheelchairAccess}<br/>
            Lift: {tlbInfo.lift}<br/>
            Accessible toilet: {tlbInfo.accessibleToilet}<br/>
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}