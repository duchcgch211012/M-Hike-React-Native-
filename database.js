// PHẦN F: PERSISTENCE (SQLite Database)

import * as SQLite from 'expo-sqlite';

const db = SQLite.openDatabaseSync('hikes.db');

// ============= KHỞI TẠO DATABASE =============
export const init = async () => {
  try {
    await db.execAsync(
      `CREATE TABLE IF NOT EXISTS hikes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        location TEXT NOT NULL,
        date TEXT NOT NULL,
        parking TEXT NOT NULL,
        length REAL NOT NULL,
        difficulty TEXT NOT NULL,
        description TEXT,
        estimatedTime TEXT NOT NULL,
        equipmentNeeded TEXT NOT NULL,
        photoUri TEXT
      );`
    );
    console.log("✅ Database initialized successfully");
  } catch (err) {
    console.error("❌ Error initializing database:", err);
    throw err;
  }
};

// ============= CREATE =============
export const insertHike = async (
  name, location, date, parking, length, 
  difficulty, description, estimatedTime, 
  equipmentNeeded, photoUri = null
) => {
  try {
    const result = await db.runAsync(
      `INSERT INTO hikes (name, location, date, parking, length, difficulty, description, estimatedTime, equipmentNeeded, photoUri) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      [name, location, date, parking, length, difficulty, description, estimatedTime, equipmentNeeded, photoUri]
    );
    console.log("✅ Inserted hike with ID:", result.lastInsertRowId);
    return result;
  } catch (err) {
    console.error("❌ Error inserting hike:", err);
    throw err;
  }
};

// ============= READ =============
export const fetchHikes = async () => {
  try {
    const allRows = await db.getAllAsync('SELECT * FROM hikes ORDER BY date DESC');
    return allRows;
  } catch (err) {
    console.error("❌ Error fetching hikes:", err);
    throw err;
  }
};

export const fetchHikeById = async (id) => {
  try {
    const result = await db.getFirstAsync('SELECT * FROM hikes WHERE id = ?', [id]);
    return result;
  } catch (err) {
    console.error("❌ Error fetching hike by id:", err);
    throw err;
  }
};

// ============= UPDATE =============
export const updateHike = async (
  id, name, location, date, parking, length, 
  difficulty, description, estimatedTime, 
  equipmentNeeded, photoUri = null
) => {
  try {
    const result = await db.runAsync(
      `UPDATE hikes SET name = ?, location = ?, date = ?, parking = ?, length = ?, difficulty = ?, description = ?, estimatedTime = ?, equipmentNeeded = ?, photoUri = ? 
       WHERE id = ?;`,
      [name, location, date, parking, length, difficulty, description, estimatedTime, equipmentNeeded, photoUri, id]
    );
    console.log("✅ Updated hike with ID:", id);
    return result;
  } catch (err) {
    console.error("❌ Error updating hike:", err);
    throw err;
  }
};

// ============= DELETE =============
export const deleteHike = async (id) => {
  try {
    const result = await db.runAsync('DELETE FROM hikes WHERE id = ?;', [id]);
    console.log("✅ Deleted hike with ID:", id);
    return result;
  } catch (err) {
    console.error("❌ Error deleting hike:", err);
    throw err;
  }
};

export const deleteAllHikes = async () => {
  try {
    const result = await db.runAsync('DELETE FROM hikes;');
    console.log("✅ All hikes deleted (database reset)");
    return result;
  } catch (err) {
    console.error("❌ Error deleting all hikes:", err);
    throw err;
  }
};

// ============= SEARCH =============
export const searchHikesByName = async (searchTerm) => {
  try {
    const allRows = await db.getAllAsync(
      'SELECT * FROM hikes WHERE name LIKE ? ORDER BY date DESC',
      [`%${searchTerm}%`]
    );
    return allRows;
  } catch (err) {
    console.error("❌ Error searching hikes:", err);
    throw err;
  }
};