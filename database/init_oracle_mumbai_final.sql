-- Clean up first (in case of re-run)
BEGIN
    EXECUTE IMMEDIATE 'DROP TABLE campus_admin.buildings PURGE';
EXCEPTION
    WHEN OTHERS THEN NULL;
END;
/

-- Create Table in the CAMPUS_ADMIN schema
CREATE TABLE campus_admin.buildings (
    id NUMBER PRIMARY KEY,
    name VARCHAR2(100),
    type VARCHAR2(50),
    shape SDO_GEOMETRY
);

-- Delete Old Metadata
DELETE FROM USER_SDO_GEOM_METADATA WHERE TABLE_NAME = 'BUILDINGS';

-- Insert Metadata (Standard GeoJSON Convention: Longitude (X), Latitude (Y))
INSERT INTO USER_SDO_GEOM_METADATA (
    TABLE_NAME, COLUMN_NAME, DIMINFO, SRID
) VALUES (
    'BUILDINGS',
    'SHAPE',
    SDO_DIM_ARRAY(
        SDO_DIM_ELEMENT('Long', 72, 74, 0.005),  -- X
        SDO_DIM_ELEMENT('Lat', 18, 20, 0.005)    -- Y
    ),
    4326 -- SRID for WGS84
);

COMMIT;

-- Create Spatial Index
CREATE INDEX campus_admin.building_spatial_idx ON campus_admin.buildings(shape) INDEXTYPE IS MDSYS.SPATIAL_INDEX;

-- Insert Real Data (Longitude First: 72.xxx, 19.xxx)
-- College Building (Main Block) - A box around the marker
INSERT INTO campus_admin.buildings VALUES (
    1,
    'Main College Building',
    'Academic',
    SDO_GEOMETRY(
        2003, 4326, NULL,
        SDO_ELEM_INFO_ARRAY(1, 1003, 1),
        SDO_ORDINATE_ARRAY(
            72.8490, 19.0230, -- Bottom Left
            72.8510, 19.0230, -- Bottom Right
            72.8510, 19.0240, -- Top Right
            72.8490, 19.0240, -- Top Left
            72.8490, 19.0230  -- Close Loop
        )
    )
);

-- Canteen / Sports Complex (South of Main Block)
INSERT INTO campus_admin.buildings VALUES (
    2,
    'Sports Complex',
    'Sports',
    SDO_GEOMETRY(
        2003, 4326, NULL,
        SDO_ELEM_INFO_ARRAY(1, 1003, 1),
        SDO_ORDINATE_ARRAY(
            72.8515, 19.0220,
            72.8525, 19.0220,
            72.8525, 19.0230,
            72.8515, 19.0230,
            72.8515, 19.0220
        )
    )
);

COMMIT;
