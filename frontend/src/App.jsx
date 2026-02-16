import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Polygon, Popup, Marker } from 'react-leaflet';
import { Calendar, MapPin, X, Info } from 'lucide-react';
import axios from 'axios';

// "Smart Campus" Center Coordinate  (Mumbai)
const DEFAULT_CENTER = [19.023403995992233, 72.85019716614731];

function App() {
    const [buildings, setBuildings] = useState(null);
    const [selectedBuilding, setSelectedBuilding] = useState(null);
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);

    // Fetch Buildings (GeoJSON)
    useEffect(() => {
        axios.get('/api/buildings')
            .then(res => {
                // Handle FeatureCollection
                if (res.data.type === 'FeatureCollection') {
                    setBuildings(res.data.features);
                } else {
                    console.error("Unexpected GeoJSON format", res.data);
                    setBuildings(res.data.features || []); // Fallback
                }
                setLoading(false);
            })
            .catch(err => {
                console.error("Failed to load map data", err);
                setLoading(false);
            });
    }, []);

    // Fetch Events (All or Specific)
    useEffect(() => {
        const url = selectedBuilding
            ? `/api/events?building_id=${selectedBuilding.properties.id}`
            : '/api/events'; // Fetch all if nothing selected

        axios.get(url)
            .then(res => setEvents(res.data))
            .catch(console.error);
    }, [selectedBuilding]);

    return (
        <div className="flex h-screen w-screen bg-slate-100 font-sans text-slate-800 overflow-hidden">

            {/* 1. Sidebar (Left Panel) - Always Visible */}
            <div className={`
        fixed z-[1000] top-4 left-4 bottom-4 w-96 
        bg-white/95 backdrop-blur shadow-2xl rounded-2xl border border-slate-200
        flex flex-col
      `}>
                {/* Header */}
                <div className="p-6 border-b border-slate-100 flex justify-between items-start">
                    <div>
                        <span className="text-xs font-bold tracking-widest text-blue-600 uppercase">
                            {selectedBuilding ? (selectedBuilding.properties.type || 'Building') : 'Overview'}
                        </span>
                        <h2 className="text-2xl font-bold mt-1 text-slate-900 leading-tight">
                            {selectedBuilding ? selectedBuilding.properties.name : 'Campus Dashboard'}
                        </h2>
                    </div>
                </div>

                {/* Content (Scrollable) */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6">

                    {/* NEW: Analytics Dashboard */}
                    <div className="grid grid-cols-2 gap-3 mb-6">
                        <div className="bg-blue-50 p-3 rounded-lg border border-blue-100 text-center">
                            <span className="block text-2xl font-bold text-blue-600">Active</span>
                            <span className="text-xs text-blue-400 uppercase tracking-widest">Status</span>
                        </div>
                        <div className="bg-green-50 p-3 rounded-lg border border-green-100 text-center">
                            <span className="block text-2xl font-bold text-green-600">High</span>
                            <span className="text-xs text-green-400 uppercase tracking-widest">Traffic</span>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-slate-500 border-t pt-4">
                        <MapPin size={16} />
                        <span>Geo-Coordinates: {selectedBuilding?.geometry?.coordinates?.[0]?.[0]?.[1]?.toFixed(4)}, {selectedBuilding?.geometry?.coordinates?.[0]?.[0]?.[0]?.toFixed(4)}</span>
                    </div>

                    <div className="space-y-4 pt-2">
                        <h3 className="text-sm font-semibold text-slate-900 border-b pb-2 flex items-center gap-2">
                            <Calendar size={16} className="text-blue-500" />
                            Upcoming Events
                        </h3>

                        {events.length === 0 ? (
                            <p className="text-slate-400 text-sm italic">No events scheduled.</p>
                        ) : (
                            events.map(event => (
                                <div key={event._id} className="bg-slate-50 p-4 rounded-lg border border-slate-100 hover:border-blue-200 transition-colors">
                                    <div className="flex justify-between items-start mb-2">
                                        <h4 className="font-semibold text-blue-900">{event.title}</h4>
                                        <span className="text-xs bg-white px-2 py-1 rounded border text-slate-500">
                                            {new Date(event.date).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <p className="text-sm text-slate-600 leading-relaxed">{event.description}</p>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Footer */}
                <div className="p-4 bg-slate-50 border-t text-center text-xs text-slate-400">
                    Smart Campus System v1.0
                </div>
            </div>

            {/* 2. Map Container (Full Screen) */}
            <div className="flex-1 relative z-0">
                {loading && (
                    <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/80 backdrop-blur-sm">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                    </div>
                )}

                <MapContainer
                    center={DEFAULT_CENTER}
                    zoom={16}
                    scrollWheelZoom={true}
                    className="h-full w-full"
                    style={{ background: '#e2e8f0' }}
                >
                    {/* Base Map: OpenStreetMap */}
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                    />

                    {/* ALWAYS Show a Marker at the Center (College Location) */}
                    <Marker position={DEFAULT_CENTER}>
                        <Popup>
                            <div className="text-center">
                                <h3 className="font-bold text-blue-600">Ramnarain Ruia College</h3>
                                <p className="text-xs">Main Campus</p>
                            </div>
                        </Popup>
                    </Marker>

                    {/* Render Buildings as Polygons */}
                    {buildings && buildings.map((feature, idx) => {
                        let positions = [];

                        // Robust Coordinate Parsing
                        // GeoJSON uses [Longitude, Latitude] (e.g., [72.85, 19.02])
                        // Leaflet uses [Latitude, Longitude] (e.g., [19.02, 72.85])

                        if (feature.geometry.type === 'Polygon') {
                            // Extract outer ring coordinates
                            const coords = feature.geometry.coordinates[0];
                            // Flip them for Leaflet
                            positions = coords.map(coord => [coord[1], coord[0]]);
                        }

                        // Debugging: clear log to see if positions are valid
                        console.log(`Building ${feature.properties.name} coords:`, positions);

                        return (
                            <Polygon
                                key={idx}
                                positions={positions}
                                pathOptions={{
                                    // Dynamic Styling based on Type
                                    color: feature.properties.type === 'Academic' ? '#ef4444' : '#10b981', // Red for Academic, Green for Sports
                                    fillColor: feature.properties.type === 'Academic' ? '#fee2e2' : '#d1fae5',
                                    fillOpacity: 0.8, // Make it very visible
                                    weight: 4
                                }}
                                eventHandlers={{
                                    click: () => {
                                        setSelectedBuilding(feature);
                                    }
                                }}
                            >
                                <Popup>
                                    <div className="font-bold">{feature.properties.name}</div>
                                    <div className="text-xs text-slate-500">{feature.properties.type} Zone</div>
                                </Popup>
                            </Polygon>
                        );
                    })}
                </MapContainer>

                {/* Branding Overlay */}
                <div className="absolute bottom-6 right-6 z-[400] bg-white/90 px-4 py-2 rounded-lg shadow-lg backdrop-blur border border-slate-200 pointer-events-none">
                    <h1 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                        <MapPin className="text-blue-600" size={20} />
                        Smart<span className="text-blue-600">Campus</span>
                    </h1>
                    <p className="text-xs text-slate-500 mt-1">Interactive GIS Map</p>
                </div>
            </div>
        </div>
    )
}

export default App
