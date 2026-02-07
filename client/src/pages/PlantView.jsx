import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Disclaimer from '../components/Disclaimer';
import { api } from '../services/api';

function Section({ title, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-gray-100 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-4 bg-white hover:bg-gray-50 transition-colors text-left"
      >
        <h3 className="font-display text-lg font-semibold">{title}</h3>
        <svg
          className={`w-5 h-5 text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`}
          fill="none" stroke="currentColor" viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {open && <div className="p-4 pt-0 bg-white">{children}</div>}
    </div>
  );
}

export default function PlantView() {
  const { id } = useParams();
  const [plant, setPlant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    api.getPlant(id)
      .then(setPlant)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <div className="typing-dot" /><div className="typing-dot" /><div className="typing-dot" />
        <p className="text-gray-500 mt-4">Loading plant details...</p>
      </div>
    );
  }

  if (error || !plant) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <p className="text-red-500 mb-4">Failed to load plant details</p>
        <Link to="/plants" className="btn-primary">Back to Plants</Link>
      </div>
    );
  }

  const regionalNames = plant.regional_names || {};

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Back link */}
      <Link to="/plants" className="text-leaf-700 hover:text-leaf-800 text-sm font-medium mb-6 inline-flex items-center gap-1">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back to Plants
      </Link>

      {/* Header */}
      <div className="bg-gradient-to-br from-leaf-100 to-leaf-200 rounded-2xl p-8 mb-6">
        <div className="flex items-start gap-6">
          <div className="w-24 h-24 bg-white/60 rounded-2xl flex items-center justify-center text-5xl flex-shrink-0">
            &#127807;
          </div>
          <div>
            <h1 className="font-display text-3xl font-bold text-leaf-900">{plant.common_name}</h1>
            <p className="text-lg text-leaf-700 italic mt-1">{plant.scientific_name}</p>
            <p className="text-sm text-leaf-600 mt-1">Family: {plant.family}</p>
            <div className="flex flex-wrap gap-2 mt-3">
              {plant.hindi_name && (
                <span className="text-xs bg-white/70 text-leaf-800 px-2.5 py-1 rounded-full">Hindi: {plant.hindi_name}</span>
              )}
              {plant.sanskrit_name && (
                <span className="text-xs bg-white/70 text-leaf-800 px-2.5 py-1 rounded-full">Sanskrit: {plant.sanskrit_name}</span>
              )}
              {Object.entries(regionalNames).map(([lang, name]) => (
                <span key={lang} className="text-xs bg-white/70 text-leaf-800 px-2.5 py-1 rounded-full">{lang}: {name}</span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Description */}
      <div className="card p-6 mb-4">
        <p className="text-gray-700 leading-relaxed">{plant.description}</p>
        <div className="grid sm:grid-cols-3 gap-4 mt-4 pt-4 border-t border-gray-100">
          {plant.habitat && (
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Habitat</p>
              <p className="text-sm text-gray-700">{plant.habitat}</p>
            </div>
          )}
          {plant.distribution && (
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Distribution</p>
              <p className="text-sm text-gray-700">{plant.distribution}</p>
            </div>
          )}
          {plant.parts_used && (
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Parts Used</p>
              <p className="text-sm text-gray-700">{plant.parts_used}</p>
            </div>
          )}
        </div>
      </div>

      {/* Sections */}
      <div className="space-y-3">
        {plant.medicinal_uses && plant.medicinal_uses.length > 0 && (
          <Section title="Medicinal Uses" defaultOpen={true}>
            <div className="space-y-3">
              {plant.medicinal_uses.map((use) => (
                <div key={use.id} className="bg-leaf-50 rounded-lg p-4">
                  <p className="font-semibold text-leaf-800">{use.ailment}</p>
                  <p className="text-sm text-gray-700 mt-1">{use.treatment_description}</p>
                  {use.plant_part_used && <p className="text-xs text-gray-500 mt-1">Part used: {use.plant_part_used}</p>}
                  {use.preparation && <p className="text-xs text-gray-500 mt-1">Preparation: {use.preparation}</p>}
                  {use.scientific_evidence && <p className="text-xs text-leaf-600 mt-1">Evidence: {use.scientific_evidence}</p>}
                </div>
              ))}
            </div>
          </Section>
        )}

        {plant.bioelectric_properties && plant.bioelectric_properties.length > 0 && (
          <Section title="Bioelectric &amp; Nervine Properties" defaultOpen={true}>
            <div className="space-y-3">
              {plant.bioelectric_properties.map((prop) => (
                <div key={prop.id} className="bg-blue-50 rounded-lg p-4 space-y-2">
                  {prop.nervine_action && (
                    <div><span className="text-xs text-blue-500 uppercase tracking-wide">Nervine Action</span><p className="text-sm text-gray-700">{prop.nervine_action}</p></div>
                  )}
                  {prop.effect_on_nervous_system && (
                    <div><span className="text-xs text-blue-500 uppercase tracking-wide">Effect on Nervous System</span><p className="text-sm text-gray-700">{prop.effect_on_nervous_system}</p></div>
                  )}
                  {prop.bioelectric_classification && (
                    <div><span className="text-xs text-blue-500 uppercase tracking-wide">Bioelectric Classification</span><p className="text-sm text-gray-700">{prop.bioelectric_classification}</p></div>
                  )}
                  {prop.traditional_description && (
                    <div><span className="text-xs text-blue-500 uppercase tracking-wide">Traditional Description</span><p className="text-sm text-gray-700">{prop.traditional_description}</p></div>
                  )}
                  {prop.modern_correlation && (
                    <div><span className="text-xs text-blue-500 uppercase tracking-wide">Modern Correlation</span><p className="text-sm text-gray-700">{prop.modern_correlation}</p></div>
                  )}
                  {prop.neurotransmitter_effects && (
                    <div><span className="text-xs text-blue-500 uppercase tracking-wide">Neurotransmitter Effects</span><p className="text-sm text-gray-700">{prop.neurotransmitter_effects}</p></div>
                  )}
                </div>
              ))}
            </div>
          </Section>
        )}

        {plant.ethnobotanical && plant.ethnobotanical.length > 0 && (
          <Section title="Ethnobotanical Knowledge">
            <div className="space-y-3">
              {plant.ethnobotanical.map((info) => (
                <div key={info.id} className="bg-bark-50 rounded-lg p-4 space-y-2">
                  {info.community_source && (
                    <div><span className="text-xs text-bark-500 uppercase tracking-wide">Community Source</span><p className="text-sm text-gray-700">{info.community_source}</p></div>
                  )}
                  {info.folk_name && (
                    <div><span className="text-xs text-bark-500 uppercase tracking-wide">Folk Name</span><p className="text-sm text-gray-700">{info.folk_name}</p></div>
                  )}
                  {info.traditional_context && (
                    <div><span className="text-xs text-bark-500 uppercase tracking-wide">Traditional Context</span><p className="text-sm text-gray-700">{info.traditional_context}</p></div>
                  )}
                  {info.cultural_significance && (
                    <div><span className="text-xs text-bark-500 uppercase tracking-wide">Cultural Significance</span><p className="text-sm text-gray-700">{info.cultural_significance}</p></div>
                  )}
                  {info.preparation_method && (
                    <div><span className="text-xs text-bark-500 uppercase tracking-wide">Traditional Preparation</span><p className="text-sm text-gray-700">{info.preparation_method}</p></div>
                  )}
                </div>
              ))}
            </div>
          </Section>
        )}

        {plant.chemical_compounds && plant.chemical_compounds.length > 0 && (
          <Section title="Chemical Compounds">
            <div className="grid sm:grid-cols-2 gap-2">
              {plant.chemical_compounds.map((c) => (
                <div key={c.id} className="bg-purple-50 rounded-lg p-3">
                  <p className="font-semibold text-sm text-purple-800">{c.compound_name}</p>
                  <p className="text-xs text-purple-600">{c.compound_type}</p>
                  <p className="text-xs text-gray-600 mt-1">{c.biological_activity}</p>
                </div>
              ))}
            </div>
          </Section>
        )}
      </div>

      {/* Disclaimer */}
      <div className="mt-8">
        <Disclaimer />
      </div>
    </div>
  );
}
