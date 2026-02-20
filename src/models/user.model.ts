export async function createUser(db: any, id: string, name: string, email: string, password: string) {
  return await db
    .prepare(`
      INSERT INTO users (id, name, email, password)
      VALUES (?, ?, ?, ?)
    `)
    .bind(id, name, email, password)
    .run();
}

export async function getUserByEmail(db: any, email: string) {
  return await db
    .prepare(`SELECT * FROM users WHERE email = ?`)
    .bind(email)
    .first();
}

export async function getAllUsers(db: any) {
  return await db.prepare(`SELECT id, name, email FROM users`).all();
}