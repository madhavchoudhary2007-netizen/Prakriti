import { Router } from 'express';
import { getDb } from '../db/connection.js';

const router = Router();

// GET /api/plants - List all plants with optional search
router.get('/', (req, res) => {
  const db = getDb();
  const { q, family, nervine_action, page = 1, limit = 20 } = req.query;
  const offset = (page - 1) * limit;

  let query = 'SELECT * FROM plants';
  let countQuery = 'SELECT COUNT(*) as total FROM plants';
  const conditions = [];
  const params = {};

  if (q) {
    conditions.push(`(common_name LIKE @q OR scientific_name LIKE @q OR hindi_name LIKE @q OR sanskrit_name LIKE @q OR description LIKE @q)`);
    params.q = `%${q}%`;
  }
  if (family) {
    conditions.push('family = @family');
    params.family = family;
  }

  if (conditions.length > 0) {
    const where = ' WHERE ' + conditions.join(' AND ');
    query += where;
    countQuery += where;
  }

  query += ' ORDER BY common_name ASC LIMIT @limit OFFSET @offset';
  params.limit = parseInt(limit);
  params.offset = parseInt(offset);

  const plants = db.prepare(query).all(params);
  const { total } = db.prepare(countQuery).get(
    Object.fromEntries(Object.entries(params).filter(([k]) => k !== 'limit' && k !== 'offset'))
  );

  // If nervine_action filter, join with bioelectric_properties
  if (nervine_action) {
    const filtered = db.prepare(`
      SELECT p.* FROM plants p
      JOIN bioelectric_properties bp ON p.id = bp.plant_id
      WHERE bp.nervine_action LIKE @nervine_action
      ORDER BY p.common_name ASC
      LIMIT @limit OFFSET @offset
    `).all({ nervine_action: `%${nervine_action}%`, limit: parseInt(limit), offset: parseInt(offset) });

    const filteredCount = db.prepare(`
      SELECT COUNT(*) as total FROM plants p
      JOIN bioelectric_properties bp ON p.id = bp.plant_id
      WHERE bp.nervine_action LIKE @nervine_action
    `).get({ nervine_action: `%${nervine_action}%` });

    return res.json({
      plants: filtered.map(p => ({ ...p, regional_names: JSON.parse(p.regional_names || '{}') })),
      total: filteredCount.total,
      page: parseInt(page),
      totalPages: Math.ceil(filteredCount.total / limit),
    });
  }

  res.json({
    plants: plants.map(p => ({ ...p, regional_names: JSON.parse(p.regional_names || '{}') })),
    total,
    page: parseInt(page),
    totalPages: Math.ceil(total / limit),
  });
});

// GET /api/plants/families - Get all plant families
router.get('/families', (req, res) => {
  const db = getDb();
  const families = db.prepare('SELECT DISTINCT family FROM plants WHERE family IS NOT NULL ORDER BY family').all();
  res.json(families.map(f => f.family));
});

// GET /api/plants/search/ailment/:ailment - Search plants by ailment
router.get('/search/ailment/:ailment', (req, res) => {
  const db = getDb();
  const plants = db.prepare(`
    SELECT DISTINCT p.*, mu.ailment, mu.treatment_description, mu.preparation
    FROM plants p
    JOIN medicinal_uses mu ON p.id = mu.plant_id
    WHERE mu.ailment LIKE @ailment
    ORDER BY p.common_name
  `).all({ ailment: `%${req.params.ailment}%` });

  res.json(plants.map(p => ({ ...p, regional_names: JSON.parse(p.regional_names || '{}') })));
});

// GET /api/plants/:id - Get full plant details
router.get('/:id', (req, res) => {
  const db = getDb();
  const plant = db.prepare('SELECT * FROM plants WHERE id = ?').get(req.params.id);

  if (!plant) {
    return res.status(404).json({ error: 'Plant not found' });
  }

  plant.regional_names = JSON.parse(plant.regional_names || '{}');

  const ethnobotanical = db.prepare('SELECT * FROM ethnobotanical_info WHERE plant_id = ?').all(req.params.id);
  const medicinal_uses = db.prepare('SELECT * FROM medicinal_uses WHERE plant_id = ?').all(req.params.id);
  const bioelectric_properties = db.prepare('SELECT * FROM bioelectric_properties WHERE plant_id = ?').all(req.params.id);
  const chemical_compounds = db.prepare('SELECT * FROM chemical_compounds WHERE plant_id = ?').all(req.params.id);

  res.json({
    ...plant,
    ethnobotanical,
    medicinal_uses,
    bioelectric_properties,
    chemical_compounds,
  });
});

export default router;
