-- Clean up first (in case of partial success)
BEGIN
    EXECUTE IMMEDIATE 'DROP TABLE campus_admin.buildings PURGE';
EXCEPTION
    WHEN OTHERS THEN NULL;
END;
/

-- Create Table specifically in the CAMPUS_ADMIN schema
CREATE TABLE campus_admin.buildings (
    id NUMBER PRIMARY KEY,
    name VARCHAR2(100),
    type VARCHAR2(50),
    shape SDO_GEOMETRY
);

-- Insert Metadata into ALL_SDO_GEOM_METADATA (Since USER_ view refers to logged in user)
-- Note: We must delete old metadata first to avoid duplicates
DELETE FROM ALL_SDO_GEOM_METADATA WHERE OWNER = 'CAMPUS_ADMIN' AND TABLE_NAME = 'BUILDINGS';

INSERT INTO ALL_SDO_GEOM_METADATA (
    OWNER, TABLE_NAME, COLUMN_NAME, DIMINFO, SRID
) VALUES (
    'CAMPUS_ADMIN',
    'BUILDINGS',
    'SHAPE',
    SDO_DIM_ARRAY(
        SDO_DIM_ELEMENT('X', 0, 100, 0.005),
        SDO_DIM_ELEMENT('Y', 0, 100, 0.005)
    ),
    NULL
);

COMMIT;

-- Create Index (Explicit schema)
CREATE INDEX campus_admin.building_spatial_idx ON campus_admin.buildings(shape) INDEXTYPE IS MDSYS.SPATIAL_INDEX;

-- Insert Data
INSERT INTO campus_admin.buildings VALUES (
    1,
    'Engineering Block',
    'Academic',
    SDO_GEOMETRY(
        2003, NULL, NULL,
        SDO_ELEM_INFO_ARRAY(1, 1003, 1),
        SDO_ORDINATE_ARRAY(10,10, 20,10, 20,20, 10,20, 10,10)
    )
);

INSERT INTO campus_admin.buildings VALUES (
    2,
    'Central Library',
    'Library',
    SDO_GEOMETRY(
        2003, NULL, NULL,
        SDO_ELEM_INFO_ARRAY(1, 1003, 1),
        SDO_ORDINATE_ARRAY(30,30, 40,30, 40,40, 30,40, 30,30)
    )
);

COMMIT;
