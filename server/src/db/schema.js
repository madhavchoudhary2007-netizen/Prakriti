import { getDb } from './connection.js';

export function initializeSchema() {
  const db = getDb();

  db.exec(`
    CREATE TABLE IF NOT EXISTS plants (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      common_name TEXT NOT NULL,
      scientific_name TEXT NOT NULL UNIQUE,
      family TEXT,
      hindi_name TEXT,
      sanskrit_name TEXT,
      regional_names TEXT, -- JSON string
      description TEXT,
      habitat TEXT,
      distribution TEXT,
      parts_used TEXT,
      image_url TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS ethnobotanical_info (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      plant_id INTEGER NOT NULL,
      community_source TEXT,
      traditional_context TEXT,
      cultural_significance TEXT,
      preparation_method TEXT,
      folk_name TEXT,
      FOREIGN KEY (plant_id) REFERENCES plants(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS medicinal_uses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      plant_id INTEGER NOT NULL,
      ailment TEXT NOT NULL,
      treatment_description TEXT,
      plant_part_used TEXT,
      preparation TEXT,
      dosage_notes TEXT,
      scientific_evidence TEXT,
      FOREIGN KEY (plant_id) REFERENCES plants(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS bioelectric_properties (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      plant_id INTEGER NOT NULL,
      nervine_action TEXT,
      effect_on_nervous_system TEXT,
      bioelectric_classification TEXT,
      traditional_description TEXT,
      modern_correlation TEXT,
      neurotransmitter_effects TEXT,
      FOREIGN KEY (plant_id) REFERENCES plants(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS chemical_compounds (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      plant_id INTEGER NOT NULL,
      compound_name TEXT NOT NULL,
      compound_type TEXT,
      biological_activity TEXT,
      FOREIGN KEY (plant_id) REFERENCES plants(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_plants_common_name ON plants(common_name);
    CREATE INDEX IF NOT EXISTS idx_plants_scientific_name ON plants(scientific_name);
    CREATE INDEX IF NOT EXISTS idx_medicinal_uses_ailment ON medicinal_uses(ailment);
    CREATE INDEX IF NOT EXISTS idx_bioelectric_nervine ON bioelectric_properties(nervine_action);
    CREATE INDEX IF NOT EXISTS idx_ethnobotanical_plant ON ethnobotanical_info(plant_id);
    CREATE INDEX IF NOT EXISTS idx_medicinal_plant ON medicinal_uses(plant_id);
    CREATE INDEX IF NOT EXISTS idx_bioelectric_plant ON bioelectric_properties(plant_id);
    CREATE INDEX IF NOT EXISTS idx_compounds_plant ON chemical_compounds(plant_id);
  `);

  console.log('Database schema initialized.');
}
