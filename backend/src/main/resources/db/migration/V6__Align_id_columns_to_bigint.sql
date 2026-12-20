-- Alinear columnas PK/FK y secuencias de INT/SERIAL (int4) a BIGINT (int8)
-- para coincidir con los tipos Long de las entidades JPA bajo Hibernate validate.

-- 1. Proyectos
ALTER TABLE projects ALTER COLUMN id TYPE BIGINT;
ALTER SEQUENCE projects_id_seq AS BIGINT;

-- 2. Tareas
ALTER TABLE tasks ALTER COLUMN id TYPE BIGINT;
ALTER SEQUENCE tasks_id_seq AS BIGINT;
ALTER TABLE tasks ALTER COLUMN project_id TYPE BIGINT;

-- 3. Tags y tablas intermedias
ALTER TABLE tags ALTER COLUMN id TYPE BIGINT;
ALTER SEQUENCE tags_id_seq AS BIGINT;
ALTER TABLE project_tags ALTER COLUMN project_id TYPE BIGINT;
ALTER TABLE project_tags ALTER COLUMN tag_id TYPE BIGINT;
ALTER TABLE task_tags ALTER COLUMN task_id TYPE BIGINT;
ALTER TABLE task_tags ALTER COLUMN tag_id TYPE BIGINT;
