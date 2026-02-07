import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { initializeSchema } from './db/schema.js';
import { getDb } from './db/connection.js';
import plantRoutes from './routes/plants.js';
import chatbotRoutes from './routes/chatbot.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Serve static files from client build in production
const clientDist = join(__dirname, '..', '..', 'client', 'dist');
app.use(express.static(clientDist));

// Initialize database
initializeSchema();

// Auto-seed if database is empty
const db = getDb();
const { count } = db.prepare('SELECT COUNT(*) as count FROM plants').get();
if (count === 0) {
  console.log('Database is empty. Running seed...');
  const { readFileSync } = await import('fs');
  const dataPath = join(__dirname, '..', 'data', 'plants.json');
  try {
    const plants = JSON.parse(readFileSync(dataPath, 'utf-8'));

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
          for (const e of plant.ethnobotanical) insertEthno.run({ plant_id: plantId, ...e });
        }
        if (plant.medicinal_uses) {
          for (const m of plant.medicinal_uses) insertMedicinal.run({ plant_id: plantId, ...m });
        }
        if (plant.bioelectric_properties) {
          for (const b of plant.bioelectric_properties) insertBioelectric.run({ plant_id: plantId, ...b });
        }
        if (plant.chemical_compounds) {
          for (const c of plant.chemical_compounds) insertCompound.run({ plant_id: plantId, ...c });
        }
      }
    });

    transaction(plants);
    console.log(`Auto-seeded ${plants.length} plants.`);
  } catch (err) {
    console.error('Failed to auto-seed:', err.message);
  }
}

// API routes
app.use('/api/plants', plantRoutes);
app.use('/api/chat', chatbotRoutes);

// SPA fallback
app.get('*', (req, res) => {
  res.sendFile(join(clientDist, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Prakriti server running on http://localhost:${PORT}`);
});
