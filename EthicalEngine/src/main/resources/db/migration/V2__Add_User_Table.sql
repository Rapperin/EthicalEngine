-- V2__Add_User_Table.sql

CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(255)
);

-- Associate decisions with a user
ALTER TABLE decision ADD COLUMN user_id BIGINT;
ALTER TABLE decision ADD CONSTRAINT fk_decision_user FOREIGN KEY (user_id) REFERENCES users (id);

-- Associate value profiles with a user
ALTER TABLE value_profile ADD COLUMN user_id BIGINT;
ALTER TABLE value_profile ADD CONSTRAINT fk_profile_user FOREIGN KEY (user_id) REFERENCES users (id);
