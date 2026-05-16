import initDB from "../db"

export async function createUser(email, password) {
    const db = await initDB();
    const result = await db.run(
        "INSERT INTO users(email, password) VALUES (?, ?)",
        [email, password]
    );
    
    // Get the inserted user
    const user = await db.get(
        "SELECT * FROM users WHERE id = ?",
        [result.lastID]
    );
    return user;
}

export async function getUserByEmail(email) {
    const db = await initDB();
    const user = await db.get(
        "SELECT * FROM users WHERE email = ?",
        [email]
    );
    return user;
}

