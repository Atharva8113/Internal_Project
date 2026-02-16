const oracledb = require('oracledb');
const fs = require('fs');
require('dotenv').config();

async function forceFix() {
    let connection;

    try {
        console.log("🛠️ Attempting Force Fix on Oracle...");

        connection = await oracledb.getConnection({
            user: "campus_admin",
            password: "CampusPass123",
            connectString: process.env.ORACLE_CONN_STR
        });
        console.log("✅ Connected to Oracle.");

        // 1. DELETE EVERYTHING (Clean Slate)
        try { await connection.execute(`DROP TABLE buildings PURGE`); } catch (e) { }
        try { await connection.execute(`DELETE FROM USER_SDO_GEOM_METADATA WHERE TABLE_NAME = 'BUILDINGS'`); } catch (e) { }
        console.log("🧹 Cleaned old tables.");

        // 2. CREATE TABLE
        await connection.execute(`
            CREATE TABLE buildings (
                id NUMBER PRIMARY KEY,
                name VARCHAR2(100),
                type VARCHAR2(50),
                shape SDO_GEOMETRY
            )
        `);
        console.log("🏗️ Table Created.");

        // 3. INSERT METADATA (Key Step: Using SRID 4326)
        // Oracle 12c+ convention for WGS84 is [Long, Lat] IF you define bounds correctly
        await connection.execute(`
            INSERT INTO USER_SDO_GEOM_METADATA (TABLE_NAME, COLUMN_NAME, DIMINFO, SRID) 
            VALUES ('BUILDINGS', 'SHAPE', 
            SDO_DIM_ARRAY(
                SDO_DIM_ELEMENT('X', -180, 180, 0.005), 
                SDO_DIM_ELEMENT('Y', -90, 90, 0.005)
            ), 
            4326)
        `);
        console.log("📝 Metadata Fixed.");

        // 4. INSERT DATA (Using WKT - Well Known Text - safest way to avoid coordinate flip)
        // POINT(72.85 19.02) -> Longitude Latitude
        const shapes = [
            `MDSYS.SDO_GEOMETRY(2003, 4326, NULL, MDSYS.SDO_ELEM_INFO_ARRAY(1, 1003, 1), MDSYS.SDO_ORDINATE_ARRAY(72.8499, 19.0232, 72.8504, 19.0232, 72.8504, 19.0236, 72.8499, 19.0236, 72.8499, 19.0232))`,
            `MDSYS.SDO_GEOMETRY(2003, 4326, NULL, MDSYS.SDO_ELEM_INFO_ARRAY(1, 1003, 1), MDSYS.SDO_ORDINATE_ARRAY(72.8506, 19.0230, 72.8510, 19.0230, 72.8510, 19.0233, 72.8506, 19.0233, 72.8506, 19.0230))`
        ];

        await connection.execute(`INSERT INTO buildings VALUES (1, 'Main College', 'Academic', ${shapes[0]})`);
        await connection.execute(`INSERT INTO buildings VALUES (2, 'Sports Complex', 'Sports', ${shapes[1]})`);

        // 5. CREATE INDEX
        await connection.execute(`CREATE INDEX building_spatial_idx ON buildings(shape) INDEXTYPE IS MDSYS.SPATIAL_INDEX`);

        await connection.commit();
        console.log("✅ Data Inserted & Index Created.");
        console.log("🎉 SUCCESS! Restart Backend and Refresh Browser.");

    } catch (err) {
        console.error("❌ Error:", err);
    } finally {
        if (connection) {
            try { await connection.close(); } catch (e) { }
        }
    }
}

forceFix();
