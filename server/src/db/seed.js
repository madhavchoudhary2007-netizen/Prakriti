import { getDb, closeDb } from './connection.js';
import { initializeSchema } from './schema.js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

function seed() {
  initializeSchema();
  const db = getDb();

  const dataPath = join(__dirname, '..', '..', 'data', 'plants.json');
  const plants = JSON.parse(readFileSync(dataPath, 'utf-8'));

  const existingCount = db.prepare('SELECT COUNT(*) as count FROM plants').get().count;
  if (existingCount > 0) {
    console.log(`Database already has ${existingCount} plants. Skipping seed.`);
    closeDb();
    return;
  }

  const insertPlant = db.prepare(`
    INSERT INTO plants (common_name, scientific_name, family, hindi_name, sanskrit_name, regional_names, description, habitat, distribution, parts_used, image_url)
    VALUES (@common_name, @scientific_name, @family, @hindi_name, @sanskrit_name, @regional_names, @description, @habitat, @distribution, @parts_used, @image_url)
  `);

  const insertEthno = db.prepare(`
    INSERT INTO ethnobotanical_info (plant_id, community_source, traditional_context, cultural_significance, preparation_method, folk_name)
    VALUES (@plant_id, @community_source, @traditional_context, @cultural_significance, @preparation_method, @folk_name)
  `);

  const insertMedicinal = db.prepare(`
    INSERT INTO medicinal_uses (plant_id, ailment, treatment_description, plant_part_used, preparation, dosage_notes, scientific_evidence)
    VALUES (@plant_id, @ailment, @treatment_description, @plant_part_used, @preparation, @dosage_notes, @scientific_evidence)
  `);

  const insertBioelectric = db.prepare(`
    INSERT INTO bioelectric_properties (plant_id, nervine_action, effect_on_nervous_system, bioelectric_classification, traditional_description, modern_correlation, neurotransmitter_effects)
    VALUES (@plant_id, @nervine_action, @effect_on_nervous_system, @bioelectric_classification, @traditional_description, @modern_correlation, @neurotransmitter_effects)
  `);

  const insertCompound = db.prepare(`
    INSERT INTO chemical_compounds (plant_id, compound_name, compound_type, biological_activity)
    VALUES (@plant_id, @compound_name, @compound_type, @biological_activity)
  `);

  const transaction = db.transaction((plants) => {
    for (const plant of plants) {
      const result = insertPlant.run({
        common_name: plant.common_name,
        scientific_name: plant.scientific_name,
        family: plant.family,
        hindi_name: plant.hindi_name || null,
        sanskrit_name: plant.sanskrit_name || null,
        regional_names: JSON.stringify(plant.regional_names || {}),
        description: plant.description,
        habitat: plant.habitat || null,
        distribution: plant.distribution || null,
        parts_used: plant.parts_used || null,
        image_url: plant.image_url || null,
      });

      const plantId = result.lastInsertRowid;

      if (plant.ethnobotanical) {
        for (const ethno of plant.ethnobotanical) {
          insertEthno.run({ plant_id: plantId, ...ethno });
        }
      }

      if (plant.medicinal_uses) {
        for (const med of plant.medicinal_uses) {
          insertMedicinal.run({ plant_id: plantId, ...med });
        }
      }

      if (plant.bioelectric_properties) {
        for (const bio of plant.bioelectric_properties) {
          insertBioelectric.run({ plant_id: plantId, ...bio });
        }
      }

      if (plant.chemical_compounds) {
        for (const compound of plant.chemical_compounds) {
          insertCompound.run({ plant_id: plantId, ...compound });
        }
      }
    }
  });

  transaction(plants);
  console.log(`Seeded ${plants.length} plants into the database.`);
  closeDb();
}

seed();
