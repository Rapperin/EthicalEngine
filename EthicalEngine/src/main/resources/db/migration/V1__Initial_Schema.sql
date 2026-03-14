CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL
);

CREATE TABLE value_profile (
    id BIGSERIAL PRIMARY KEY,
    financial_weight DOUBLE PRECISION NOT NULL,
    mental_health_weight DOUBLE PRECISION NOT NULL,
    free_time_weight DOUBLE PRECISION NOT NULL,
    moral_weight DOUBLE PRECISION NOT NULL
);

CREATE TABLE decision (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    user_id BIGINT REFERENCES users(id),
    value_profile_id BIGINT REFERENCES value_profile(id)
);

CREATE TABLE outcome_node (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    financial_impact DOUBLE PRECISION NOT NULL,
    mental_health_impact DOUBLE PRECISION NOT NULL,
    free_time_impact DOUBLE PRECISION NOT NULL,
    moral_impact DOUBLE PRECISION NOT NULL,
    decision_id BIGINT REFERENCES decision(id),
    parent_id BIGINT REFERENCES outcome_node(id)
);
