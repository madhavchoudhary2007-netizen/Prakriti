// Response generation templates and formatters
import { getDb } from '../db/connection.js';

const DISCLAIMER = '\n\n**Disclaimer:** This information is for educational purposes only and is not a substitute for professional medical advice, diagnosis, or treatment. Always consult a qualified healthcare provider.';

export class ResponseGenerator {
  // Format plant overview response
  plantInfo(plantId) {
    const db = getDb();
    const plant = db.prepare('SELECT * FROM plants WHERE id = ?').get(plantId);
    if (!plant) return { text: "I couldn't find that plant in my database.", plants: [] };

    const regionalNames = JSON.parse(plant.regional_names || '{}');
    const regionalStr = Object.entries(regionalNames)
      .map(([lang, name]) => `${lang}: ${name}`)
      .join(', ');

    let text = `**${plant.common_name}** (*${plant.scientific_name}*)\n\n`;
    text += `**Family:** ${plant.family}\n`;
    if (plant.hindi_name) text += `**Hindi Name:** ${plant.hindi_name}\n`;
    if (plant.sanskrit_name) text += `**Sanskrit Name:** ${plant.sanskrit_name}\n`;
    if (regionalStr) text += `**Regional Names:** ${regionalStr}\n`;
    text += `\n${plant.description}\n`;
    if (plant.habitat) text += `\n**Habitat:** ${plant.habitat}`;
    if (plant.distribution) text += `\n**Distribution:** ${plant.distribution}`;
    if (plant.parts_used) text += `\n**Parts Used:** ${plant.parts_used}`;

    return { text, plants: [{ id: plant.id, name: plant.common_name }] };
  }

  // Format medicinal uses response
  medicinalUses(plantId) {
    const db = getDb();
    const plant = db.prepare('SELECT common_name, scientific_name FROM plants WHERE id = ?').get(plantId);
    if (!plant) return { text: "I couldn't find that plant.", plants: [] };

    const uses = db.prepare('SELECT * FROM medicinal_uses WHERE plant_id = ?').all(plantId);

    if (uses.length === 0) {
      return { text: `I don't have detailed medicinal use data for **${plant.common_name}** yet.`, plants: [] };
    }

    let text = `**Medicinal Uses of ${plant.common_name}** (*${plant.scientific_name}*):\n\n`;
    for (const use of uses) {
      text += `- **${use.ailment}**: ${use.treatment_description}`;
      if (use.plant_part_used) text += ` (Part used: ${use.plant_part_used})`;
      if (use.preparation) text += `\n  *Preparation:* ${use.preparation}`;
      text += '\n';
    }
    text += DISCLAIMER;

    return { text, plants: [{ id: plantId, name: plant.common_name }] };
  }

  // Format plants-for-ailment response
  plantsForAilment(ailment) {
    const db = getDb();
    const results = db.prepare(`
      SELECT DISTINCT p.id, p.common_name, p.scientific_name,
             mu.ailment, mu.treatment_description, mu.preparation, mu.plant_part_used
      FROM plants p
      JOIN medicinal_uses mu ON p.id = mu.plant_id
      WHERE mu.ailment LIKE ?
      ORDER BY p.common_name
    `).all(`%${ailment}%`);

    if (results.length === 0) {
      return {
        text: `I couldn't find specific plants for "${ailment}" in my database. Try asking about common ailments like fever, cough, digestion, stress, or skin problems.`,
        plants: [],
      };
    }

    let text = `**Plants traditionally used for ${ailment}:**\n\n`;
    const seen = new Set();
    const plants = [];
    for (const r of results) {
      if (seen.has(r.id)) continue;
      seen.add(r.id);
      plants.push({ id: r.id, name: r.common_name });
      text += `- **${r.common_name}** (*${r.scientific_name}*): ${r.treatment_description}`;
      if (r.preparation) text += `\n  *Preparation:* ${r.preparation}`;
      text += '\n';
    }
    text += DISCLAIMER;

    return { text, plants };
  }

  // Format bioelectric properties response
  bioelectricInfo(plantId) {
    const db = getDb();
    const plant = db.prepare('SELECT common_name, scientific_name FROM plants WHERE id = ?').get(plantId);
    if (!plant) return { text: "I couldn't find that plant.", plants: [] };

    const props = db.prepare('SELECT * FROM bioelectric_properties WHERE plant_id = ?').all(plantId);

    if (props.length === 0) {
      return { text: `I don't have bioelectric property data for **${plant.common_name}** yet.`, plants: [] };
    }

    let text = `**Bioelectric & Nervine Properties of ${plant.common_name}** (*${plant.scientific_name}*):\n\n`;
    for (const p of props) {
      if (p.nervine_action) text += `**Nervine Action:** ${p.nervine_action}\n`;
      if (p.effect_on_nervous_system) text += `**Effect on Nervous System:** ${p.effect_on_nervous_system}\n`;
      if (p.bioelectric_classification) text += `**Bioelectric Classification:** ${p.bioelectric_classification}\n`;
      if (p.traditional_description) text += `**Traditional Description:** ${p.traditional_description}\n`;
      if (p.modern_correlation) text += `**Modern Scientific Correlation:** ${p.modern_correlation}\n`;
      if (p.neurotransmitter_effects) text += `**Neurotransmitter Effects:** ${p.neurotransmitter_effects}\n`;
    }

    return { text, plants: [{ id: plantId, name: plant.common_name }] };
  }

  // Format nervine plants list
  nervineByAction(action) {
    const db = getDb();
    const results = db.prepare(`
      SELECT DISTINCT p.id, p.common_name, p.scientific_name,
             bp.nervine_action, bp.effect_on_nervous_system
      FROM plants p
      JOIN bioelectric_properties bp ON p.id = bp.plant_id
      WHERE bp.nervine_action LIKE ? OR bp.bioelectric_classification LIKE ?
      ORDER BY p.common_name
    `).all(`%${action}%`, `%${action}%`);

    if (results.length === 0) {
      return {
        text: `I couldn't find plants matching the nervine term "${action}". Try terms like "nervine tonic", "relaxant", "stimulant", "adaptogen", or "sedative".`,
        plants: [],
      };
    }

    let text = `**Plants classified as ${action}:**\n\n`;
    const plants = [];
    for (const r of results) {
      plants.push({ id: r.id, name: r.common_name });
      text += `- **${r.common_name}** (*${r.scientific_name}*): ${r.nervine_action}`;
      if (r.effect_on_nervous_system) text += ` — ${r.effect_on_nervous_system}`;
      text += '\n';
    }

    return { text, plants };
  }

  // Format ethnobotanical info response
  ethnobotanicalInfo(plantId) {
    const db = getDb();
    const plant = db.prepare('SELECT common_name, scientific_name FROM plants WHERE id = ?').get(plantId);
    if (!plant) return { text: "I couldn't find that plant.", plants: [] };

    const info = db.prepare('SELECT * FROM ethnobotanical_info WHERE plant_id = ?').all(plantId);

    if (info.length === 0) {
      return { text: `I don't have detailed ethnobotanical data for **${plant.common_name}** yet.`, plants: [] };
    }

    let text = `**Ethnobotanical Knowledge of ${plant.common_name}** (*${plant.scientific_name}*):\n\n`;
    for (const i of info) {
      if (i.community_source) text += `**Community Source:** ${i.community_source}\n`;
      if (i.folk_name) text += `**Folk Name:** ${i.folk_name}\n`;
      if (i.traditional_context) text += `**Traditional Context:** ${i.traditional_context}\n`;
      if (i.cultural_significance) text += `**Cultural Significance:** ${i.cultural_significance}\n`;
      if (i.preparation_method) text += `**Traditional Preparation:** ${i.preparation_method}\n`;
      text += '\n';
    }

    return { text, plants: [{ id: plantId, name: plant.common_name }] };
  }

  // Format chemical compounds response
  chemicalCompounds(plantId) {
    const db = getDb();
    const plant = db.prepare('SELECT common_name, scientific_name FROM plants WHERE id = ?').get(plantId);
    if (!plant) return { text: "I couldn't find that plant.", plants: [] };

    const compounds = db.prepare('SELECT * FROM chemical_compounds WHERE plant_id = ?').all(plantId);

    if (compounds.length === 0) {
      return { text: `I don't have chemical compound data for **${plant.common_name}** yet.`, plants: [] };
    }

    let text = `**Chemical Compounds in ${plant.common_name}** (*${plant.scientific_name}*):\n\n`;
    for (const c of compounds) {
      text += `- **${c.compound_name}** (${c.compound_type}): ${c.biological_activity}\n`;
    }

    return { text, plants: [{ id: plantId, name: plant.common_name }] };
  }

  // Format plant list response
  listPlants(page = 1, limit = 10) {
    const db = getDb();
    const offset = (page - 1) * limit;
    const plants = db.prepare('SELECT id, common_name, scientific_name, family FROM plants ORDER BY common_name LIMIT ? OFFSET ?')
      .all(limit, offset);
    const { total } = db.prepare('SELECT COUNT(*) as total FROM plants').get();

    let text = `**Plant Database** (showing ${offset + 1}-${Math.min(offset + limit, total)} of ${total}):\n\n`;
    const plantList = [];
    for (const p of plants) {
      plantList.push({ id: p.id, name: p.common_name });
      text += `- **${p.common_name}** (*${p.scientific_name}*) — ${p.family}\n`;
    }

    if (total > offset + limit) {
      text += `\nAsk me to "show more plants" to see the next page.`;
    }

    return { text, plants: plantList, total, page };
  }

  // Static responses
  greeting() {
    const greetings = [
      "Namaste! I'm **Prakriti**, your guide to Indian ethnobotanical knowledge. Ask me about medicinal plants, their traditional uses, bioelectric properties, or suggest a plant for an ailment!",
      "Hello! Welcome to **Prakriti** — the Indian Ethnobotanical Knowledge System. I can help you explore medicinal plants, traditional remedies, and the fascinating nervine properties of Indian flora. What would you like to know?",
      "Hi there! I'm **Prakriti**, here to share the ancient wisdom of Indian medicinal plants. You can ask me about specific plants, remedies for ailments, or the bioelectric properties of herbs. How can I help?",
    ];
    return { text: greetings[Math.floor(Math.random() * greetings.length)], plants: [] };
  }

  goodbye() {
    const byes = [
      "Goodbye! Stay healthy and stay curious about nature's pharmacy. Namaste!",
      "Take care! Remember, the wisdom of ancient plants is always here when you need it. Farewell!",
      "Bye! Thank you for exploring Indian ethnobotanical knowledge with me. Come back anytime!",
    ];
    return { text: byes[Math.floor(Math.random() * byes.length)], plants: [] };
  }

  thanks() {
    return { text: "You're welcome! Feel free to ask me anything else about Indian medicinal plants, traditional remedies, or bioelectric properties.", plants: [] };
  }

  help() {
    return {
      text: `**How to use Prakriti:**\n\nI can help you with:\n\n` +
        `- **Plant Information**: "Tell me about Ashwagandha" or "What is Tulsi?"\n` +
        `- **Medicinal Uses**: "What are the medicinal uses of Neem?"\n` +
        `- **Find Plants for Ailments**: "Which plants help with anxiety?" or "Herbs for digestion"\n` +
        `- **Bioelectric Properties**: "What are the nervine properties of Brahmi?" or "List nervine tonic plants"\n` +
        `- **Ethnobotanical Knowledge**: "Traditional uses of Ashwagandha" or "Which communities use Tulsi?"\n` +
        `- **Chemical Compounds**: "Chemical compounds in Turmeric"\n` +
        `- **Browse Plants**: "List all plants" or "Show me your plant database"\n\n` +
        `Try asking a question to get started!`,
      plants: [],
    };
  }

  fallback() {
    return {
      text: "I'm not sure I understood that. I specialize in Indian medicinal plants and ethnobotanical knowledge. Try asking me:\n\n" +
        '- "Tell me about [plant name]"\n' +
        '- "Which plants help with [ailment]?"\n' +
        '- "What are the nervine properties of [plant]?"\n' +
        '- "List all plants"\n\n' +
        'Type "help" for a full list of what I can do.',
      plants: [],
    };
  }
}
