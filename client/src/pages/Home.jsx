import { Link } from 'react-router-dom';
import Disclaimer from '../components/Disclaimer';

const FEATURES = [
  {
    title: 'Plant Database',
    desc: 'Explore 50+ curated Indian medicinal plants with detailed botanical, ethnobotanical, and pharmacological information.',
    icon: '&#127793;',
    link: '/plants',
    action: 'Browse Plants',
  },
  {
    title: 'AI Chatbot',
    desc: 'Ask natural language questions about plants, ailments, traditional remedies, and bioelectric properties.',
    icon: '&#129302;',
    link: '/chat',
    action: 'Start Chat',
  },
  {
    title: 'Bioelectric Data',
    desc: 'Discover the unique nervine actions and bioelectric classifications that bridge traditional wisdom with modern neuroscience.',
    icon: '&#9889;',
    link: '/chat',
    action: 'Explore',
  },
];

export default function Home() {
  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-leaf-800 via-leaf-700 to-leaf-900 text-white">
        <div className="max-w-6xl mx-auto px-4 py-20 md:py-28">
          <div className="max-w-3xl">
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
              Ancient Wisdom,<br />
              <span className="text-leaf-300">Modern Interface</span>
            </h1>
            <p className="mt-6 text-lg md:text-xl text-leaf-100 leading-relaxed max-w-2xl">
              Prakriti is an AI-powered platform that preserves and democratizes India&apos;s rich
              ethnobotanical heritage &mdash; connecting traditional plant knowledge with modern
              science through an intelligent, conversational interface.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/chat" className="btn-primary bg-white text-leaf-800 hover:bg-leaf-50">
                Ask the AI Chatbot
              </Link>
              <Link to="/plants" className="btn-primary bg-leaf-600 hover:bg-leaf-500 border border-leaf-500">
                Explore Plants
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <h2 className="font-display text-2xl md:text-3xl font-semibold text-center mb-12">
          What Prakriti Offers
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          {FEATURES.map((f) => (
            <div key={f.title} className="card p-6 text-center">
              <div className="text-4xl mb-4" dangerouslySetInnerHTML={{ __html: f.icon }} />
              <h3 className="font-display text-xl font-semibold mb-2">{f.title}</h3>
              <p className="text-gray-600 text-sm leading-relaxed mb-4">{f.desc}</p>
              <Link to={f.link} className="text-leaf-700 font-medium text-sm hover:text-leaf-800">
                {f.action} &rarr;
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Knowledge domains */}
      <section className="bg-white py-16">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="font-display text-2xl md:text-3xl font-semibold text-center mb-4">
            Bridging Traditions and Science
          </h2>
          <p className="text-gray-600 text-center max-w-2xl mx-auto mb-12">
            Each plant in our database is documented across four interdisciplinary domains,
            creating a holistic knowledge resource.
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { title: 'Botanical Identity', desc: 'Scientific classification, morphology, habitat, and distribution across India.' },
              { title: 'Ethnobotanical Heritage', desc: 'Traditional knowledge from tribal, Ayurvedic, Siddha, and folk medicine systems.' },
              { title: 'Medicinal Applications', desc: 'Documented therapeutic uses, preparations, and relevant scientific evidence.' },
              { title: 'Bioelectric Properties', desc: 'Nervine actions, neurotransmitter effects, and bioelectric classifications.' },
            ].map((d) => (
              <div key={d.title} className="p-5 rounded-xl bg-leaf-50 border border-leaf-100">
                <h3 className="font-semibold text-leaf-800 mb-2">{d.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{d.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Disclaimer */}
      <section className="max-w-4xl mx-auto px-4 py-12">
        <Disclaimer />
      </section>
    </div>
  );
}
