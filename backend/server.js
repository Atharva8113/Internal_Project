const express = require('express');
const cors = require('cors');
const { connectMongo, connectOracle, getOracleConnection } = require('./db');
const oracledb = require('oracledb'); // Required for fetching data
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// --- MOCK DATA ---
const MOCK_BUILDINGS = {
    type: "FeatureCollection",
    features: [
        {
            type: "Feature",
            properties: { id: 1, name: "Engineering Block", type: "Academic" },
            geometry: {
                type: "Polygon",
                coordinates: [[[77.100, 28.100], [77.102, 28.100], [77.102, 28.102], [77.100, 28.102], [77.100, 28.100]]]
            }
        },
        {
            type: "Feature",
            properties: { id: 2, name: "Central Library", type: "Library" },
            geometry: {
                type: "Polygon",
                coordinates: [[[77.103, 28.100], [77.105, 28.100], [77.105, 28.102], [77.103, 28.102], [77.103, 28.100]]]
            }
        }
    ]
};

const MOCK_EVENTS = [
    { _id: "1", title: "Tech Symposium", date: "2023-11-15", description: "Annual Tech Meet", building_id: 1 },
    { _id: "2", title: "Book Fair", date: "2023-11-20", description: "Discounted books for students", building_id: 2 }
];

// --- ROUTES ---

// 1. Get Campus Map (Buildings) - Simulating GIS Data
app.get('/api/buildings', async (req, res) => {
    if (process.env.USE_MOCK_DATA === 'true') {
        return res.json(MOCK_BUILDINGS);
    }

    try {
        const connection = getOracleConnection();
        // Uses Oracle's SDO_UTIL.TO_GEOJSON to convert spatial data directly to GeoJSON
        const result = await connection.execute(
            `SELECT id, name, type, SDO_UTIL.TO_GEOJSON(shape) as geometry FROM buildings`
        );

        // Transform Oracle Rows to GeoJSON FeatureCollection
        const features = result.rows.map(row => {
            let geometry = row[3];
            // Check if geometry is already an object (Oracle driver might parse JSON automatically)
            if (typeof geometry === 'string') {
                try {
                    geometry = JSON.parse(geometry);
                } catch (e) {
                    console.error("Failed to parse geometry string:", geometry);
                    geometry = null;
                }
            }

            return {
                type: "Feature",
                properties: { id: row[0], name: row[1], type: row[2] },
                geometry: geometry
            };
        });

        res.json({ type: "FeatureCollection", features });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to fetch buildings" });
    }
});

// 2. Get Events (Linked to Buildings)
app.get('/api/events', async (req, res) => {
    if (process.env.USE_MOCK_DATA === 'true') {
        return res.json(MOCK_EVENTS);
    }

    try {
        const Event = require('./models/Event');
        // Filter by building_id if provided in query (e.g. ?building_id=1)
        const filter = req.query.building_id ? { building_id: req.query.building_id } : {};
        const events = await Event.find(filter);
        res.json(events);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to fetch events" });
    }
});

// --- SERVER START ---
const startServer = async () => {
    await connectMongo();
    await connectOracle();

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
        console.log(`🚀 Server running on http://localhost:${PORT}`);
        console.log(`📡 Mode: ${process.env.USE_MOCK_DATA === 'true' ? 'MOCK DATA' : 'PRODUCTION (DB Connected)'}`);
    });
};

startServer();
