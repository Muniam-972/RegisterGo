import { query } from "../db";

export async function createUser(email, password) {
    const result = await query(
        "INSERT INTO users(email, password) VALUES ($1, $2) RETURNING *",
        [email, password]
    );
    return result.rows[0];
}

export async function getUserByEmail(email) {
    const result = await query(
        "SELECT * FROM users WHERE email = $1",
        [email]
    );
    return result.rows[0];
}

