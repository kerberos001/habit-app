-- Habilitar extensión para UUIDs
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================================================
-- ESQUEMA: CORE (Microservicio de Configuración e Internacionalización)
-- =============================================================================
CREATE SCHEMA IF NOT EXISTS core;

CREATE TABLE core.parametric_configs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    config_key VARCHAR(100) UNIQUE NOT NULL,
    config_value NUMERIC(12,2) NOT NULL,
    description TEXT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE core.i18n_dictionary (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    key_path VARCHAR(150) NOT NULL,
    locale VARCHAR(10) NOT NULL,
    translation TEXT NOT NULL,
    CONSTRAINT uq_key_path_locale UNIQUE (key_path, locale)
);

-- Índices para optimizar las consultas del API Gateway y Frontend
CREATE INDEX idx_parametric_configs_key ON core.parametric_configs(config_key);
CREATE INDEX idx_i18n_dictionary_lookup ON core.i18n_dictionary(key_path, locale);

-- =============================================================================
-- ESQUEMA: AUTH (Microservicio de Autenticación y Permisos)
-- =============================================================================
CREATE SCHEMA IF NOT EXISTS auth;

CREATE TABLE auth.roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(50) UNIQUE NOT NULL,
    description VARCHAR(255)
);

CREATE TABLE auth.permissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    screen_key VARCHAR(100) NOT NULL,
    access_level VARCHAR(20) NOT NULL,
    CONSTRAINT uq_screen_access UNIQUE (screen_key, access_level)
);

CREATE TABLE auth.users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role_id UUID NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES auth.roles(id) ON DELETE RESTRICT
);

CREATE TABLE auth.role_permissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    role_id UUID NOT NULL,
    permission_id UUID NOT NULL,
    CONSTRAINT uq_role_permission UNIQUE (role_id, permission_id),
    CONSTRAINT fk_role_permissions_role FOREIGN KEY (role_id) REFERENCES auth.roles(id) ON DELETE CASCADE,
    CONSTRAINT fk_role_permissions_permission FOREIGN KEY (permission_id) REFERENCES auth.permissions(id) ON DELETE CASCADE
);

-- Índices para optimizar la validación de tokens y RBAC en el Gateway
CREATE INDEX idx_users_username ON auth.users(username);
CREATE INDEX idx_role_permissions_role ON auth.role_permissions(role_id);


-- =============================================================================
-- ESQUEMA: RESIDENTS (Microservicio de Unidades y Residentes)
-- =============================================================================
-- =============================================================================
-- 1. LIMPIEZA DEL MODELO ANTERIOR (DROP)
-- =============================================================================
-- Usamos CASCADE para eliminar automáticamente las llaves foráneas que dependen de estas tablas
DROP TABLE IF EXISTS residents.unit_residents CASCADE;
DROP TABLE IF EXISTS residents.residential_units CASCADE;
DROP TABLE IF EXISTS residents.residents CASCADE;

-- =============================================================================
-- 2. CREACIÓN DEL MODELO MODIFICADO (OPCIÓN 2: CASAS)
-- =============================================================================
CREATE SCHEMA IF NOT EXISTS residents;

-- Tabla modificada conceptualmente para Casas
CREATE TABLE residents.residential_units (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    block VARCHAR(50) NOT NULL,          -- Cambiado de 'tower' a 'block' (Manzana, Bloque o Calle)
    house_number VARCHAR(50) NOT NULL,   -- Cambiado de 'unit_number' a 'house_number' (Número de Casa)
    area_coefficient NUMERIC(5,4) NOT NULL, 
    is_habitated BOOLEAN DEFAULT FALSE,
    CONSTRAINT uq_block_house UNIQUE (block, house_number) -- Restricción única actualizada
);

-- Tabla de residentes (Permanece igual)
CREATE TABLE residents.residents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID, 
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    document_id VARCHAR(50) UNIQUE NOT NULL,
    phone VARCHAR(30),
    resident_type VARCHAR(20) NOT NULL 
);

-- Tabla relacional (Permanece igual, pero apunta a la nueva estructura)
CREATE TABLE residents.unit_residents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    unit_id UUID NOT NULL,
    resident_id UUID NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    start_date DATE NOT NULL DEFAULT CURRENT_DATE,
    end_date DATE,
    CONSTRAINT fk_unit_residents_unit FOREIGN KEY (unit_id) REFERENCES residents.residential_units(id) ON DELETE RESTRICT,
    CONSTRAINT fk_unit_residents_resident FOREIGN KEY (resident_id) REFERENCES residents.residents(id) ON DELETE RESTRICT
);

-- Índices de optimización actualizados para la nomenclatura de casas
CREATE INDEX idx_houses_lookup ON residents.residential_units(block, house_number);
CREATE INDEX idx_residents_document ON residents.residents(document_id);
CREATE INDEX idx_unit_residents_active ON residents.unit_residents(unit_id, resident_id) WHERE is_active = TRUE;

-- 1. Crear el esquema exclusivo para Auditoría
CREATE SCHEMA IF NOT EXISTS audit;

-- 2. Crear la tabla change_logs
CREATE TABLE audit.change_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    entity_name VARCHAR(100) NOT NULL,    -- Ej: 'residential_units', 'residents'
    entity_id VARCHAR(100) NOT NULL,      -- ID del registro afectado
    action VARCHAR(20) NOT NULL,          -- 'CREATE', 'UPDATE', 'DELETE'
    old_values JSONB,                     -- Datos previos a la modificación
    new_values JSONB,                     -- Datos nuevos registrados
    user_id VARCHAR(100),                 -- ID del usuario que ejecutó la acción
    ip_address VARCHAR(50),               -- IP desde donde se realizó la petición
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Índices para acelerar búsquedas en reportes de auditoría
CREATE INDEX idx_audit_entity ON audit.change_logs(entity_name, entity_id);
CREATE INDEX idx_audit_user ON audit.change_logs(user_id);
CREATE INDEX idx_audit_created_at ON audit.change_logs(created_at);