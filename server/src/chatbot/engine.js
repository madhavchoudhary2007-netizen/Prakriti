// Main Chatbot Engine - orchestrates NLP pipeline
import { IntentClassifier } from './classifier.js';
import { TRAINING_DATA } from './intents.js';
import { EntityExtractor } from './entities.js';
import { ResponseGenerator } from './responses.js';

const CONFIDENCE_THRESHOLD = 0.15;

export class ChatbotEngine {
  constructor() {
    this.classifier = new IntentClassifier();
    this.entityExtractor = new EntityExtractor();
    this.responseGenerator = new ResponseGenerator();
    this.initialized = false;
  }

  initialize() {
    console.log('Training chatbot classifier...');
    this.classifier.train(TRAINING_DATA);
    this.entityExtractor.initialize();
    this.initialized = true;
    console.log('Chatbot engine ready.');
  }

  processMessage(message, context = {}) {
    if (!this.initialized) this.initialize();

    // Classify intent
    const classification = this.classifier.classify(message);
    const { intent, confidence } = classification;

    // Extract entities
    const plants = this.entityExtractor.extractPlants(message);
    const ailments = this.entityExtractor.extractAilments(message);
    const nervineTerms = this.entityExtractor.extractNervineTerms(message);

    // Route to appropriate response generator
    let response;

    // If confidence is too low, use entity-based fallback
    if (confidence < CONFIDENCE_THRESHOLD) {
      response = this.entityBasedFallback(plants, ailments, nervineTerms);
    } else {
      response = this.routeIntent(intent, plants, ailments, nervineTerms, context);
    }

    return {
      ...response,
      intent,
      confidence: Math.round(confidence * 100) / 100,
      entities: {
        plants: plants.map(p => p.primary),
        ailments: ailments.map(a => a.ailment),
        nervineTerms: nervineTerms.map(n => n.term),
      },
    };
  }

  routeIntent(intent, plants, ailments, nervineTerms, context) {
    switch (intent) {
      case 'greeting':
        return this.responseGenerator.greeting();

      case 'goodbye':
        return this.responseGenerator.goodbye();

      case 'help':
        return this.responseGenerator.help();

      case 'thanks':
        return this.responseGenerator.thanks();

      case 'plant_info':
        if (plants.length > 0) {
          return this.responseGenerator.plantInfo(plants[0].id);
        }
        return { text: 'Which plant would you like to know about? You can ask about any Indian medicinal plant by name.', plants: [] };

      case 'medicinal_use':
        if (plants.length > 0) {
          return this.responseGenerator.medicinalUses(plants[0].id);
        }
        if (ailments.length > 0) {
          return this.responseGenerator.plantsForAilment(ailments[0].ailment);
        }
        return { text: 'Which plant\'s medicinal uses would you like to know about? You can mention a plant name or an ailment.', plants: [] };

      case 'plant_for_ailment':
        if (ailments.length > 0) {
          return this.responseGenerator.plantsForAilment(ailments[0].ailment);
        }
        if (plants.length > 0) {
          return this.responseGenerator.medicinalUses(plants[0].id);
        }
        return { text: 'What ailment or health concern are you looking for a plant remedy for? For example: fever, cough, stress, digestion, skin problems.', plants: [] };

      case 'bioelectric_query':
        if (plants.length > 0) {
          return this.responseGenerator.bioelectricInfo(plants[0].id);
        }
        if (nervineTerms.length > 0) {
          return this.responseGenerator.nervineByAction(nervineTerms[0].term);
        }
        // Default: list all nervine actions
        return this.responseGenerator.nervineByAction('nervine');

      case 'ethnobotanical_query':
        if (plants.length > 0) {
          return this.responseGenerator.ethnobotanicalInfo(plants[0].id);
        }
        return { text: 'Which plant\'s ethnobotanical or traditional knowledge would you like to explore? Mention a plant name.', plants: [] };

      case 'chemical_compound':
        if (plants.length > 0) {
          return this.responseGenerator.chemicalCompounds(plants[0].id);
        }
        return { text: 'Which plant\'s chemical compounds would you like to know about? Please mention a plant name.', plants: [] };

      case 'list_plants':
        return this.responseGenerator.listPlants(context.page || 1);

      default:
        return this.entityBasedFallback(plants, ailments, nervineTerms);
    }
  }

  // When intent classification is uncertain, use detected entities to form a response
  entityBasedFallback(plants, ailments, nervineTerms) {
    if (plants.length > 0 && ailments.length > 0) {
      return this.responseGenerator.medicinalUses(plants[0].id);
    }
    if (ailments.length > 0) {
      return this.responseGenerator.plantsForAilment(ailments[0].ailment);
    }
    if (plants.length > 0 && nervineTerms.length > 0) {
      return this.responseGenerator.bioelectricInfo(plants[0].id);
    }
    if (nervineTerms.length > 0) {
      return this.responseGenerator.nervineByAction(nervineTerms[0].term);
    }
    if (plants.length > 0) {
      return this.responseGenerator.plantInfo(plants[0].id);
    }
    return this.responseGenerator.fallback();
  }
}
