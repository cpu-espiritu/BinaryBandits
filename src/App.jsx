import Map from "./pages/Map";

function App() {
  return (
    <div className="app-layout">
      
      <header className="topbar">
        Accessibility Map
      </header>

      <div className="main-content">

        <aside className="sidebar">
          <h2>Dashboard</h2>
          <p>Select a location on the map</p>

          <h3>Filters</h3>

          <label>
            <input type="checkbox" />
            Wheelchair access
          </label>
          <br />

          <label>
            <input type="checkbox" />
            Elevator
          </label>
          <br />

          <label>
            <input type="checkbox" />
            Accessible toilet
          </label>
        </aside>

        <main className="map-container">
          <Map />
        </main>

      </div>

    </div>
  );
}

export default App;