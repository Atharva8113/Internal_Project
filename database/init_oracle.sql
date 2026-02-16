-- Create the Buildings Table
CREATE TABLE buildings (
    id NUMBER PRIMARY KEY,
    name VARCHAR2(100),
    type VARCHAR2(50),
    shape SDO_GEOMETRY
);

-- Insert Metadata into USER_SDO_GEOM_METADATA (Required for Spatial Index)
INSERT INTO USER_SDO_GEOM_METADATA (
    TABLE_NAME, COLUMN_NAME, DIMINFO, SRID
) VALUES (
    'BUILDINGS',
    'SHAPE',
    SDO_DIM_ARRAY(
        SDO_DIM_ELEMENT('X', 0, 100, 0.005),
        SDO_DIM_ELEMENT('Y', 0, 100, 0.005)
    ),
    NULL -- Using NULL for simple Cartesian, or use 4326 for WGS84 Lat/Lon
);

-- Create Spatial Index
CREATE INDEX building_spatial_idx ON buildings(shape) INDEXTYPE IS MDSYS.SPATIAL_INDEX;

-- Insert Sample Data (Engineering Block)
INSERT INTO buildings VALUES (
    1,
    'Engineering Block',
    'Academic',
    SDO_GEOMETRY(
        2003, -- 2D Polygon
        NULL,
        NULL,
        SDO_ELEM_INFO_ARRAY(1, 1003, 1), -- Exterior Ring
        SDO_ORDINATE_ARRAY(10,10, 20,10, 20,20, 10,20, 10,10) -- Coordinates
    )
);

-- Insert Sample Data (Library)
INSERT INTO buildings VALUES (
    2,
    'Central Library',
    'Library',
    SDO_GEOMETRY(
        2003,
        NULL,
        NULL,
        SDO_ELEM_INFO_ARRAY(1, 1003, 1),
        SDO_ORDINATE_ARRAY(30,30, 40,30, 40,40, 30,40, 30,30)
    )
);

COMMIT;
