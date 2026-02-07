import Disclaimer from '../components/Disclaimer';

export default function About() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="font-display text-3xl font-bold mb-6">About Prakriti</h1>

      <div className="prose prose-gray max-w-none space-y-6">
        <div className="card p-6">
          <h2 className="font-display text-xl font-semibold mb-3">Project Overview</h2>
          <p className="text-gray-700 leading-relaxed">
            <strong>Prakriti</strong> is an AI-powered ethnobotanical knowledge system designed to
            preserve and democratize India&apos;s rich heritage of traditional plant knowledge. The platform
            bridges the gap between ancient wisdom and modern science by providing a unified, interactive
            digital resource that connects traditional descriptions of plant properties with contemporary
            scientific understanding.
          </p>
        </div>

        <div className="card p-6">
          <h2 className="font-display text-xl font-semibold mb-3">Problem Statement</h2>
          <p className="text-gray-700 leading-relaxed">
            India possesses a rich and diverse repository of ethnobotanical knowledge, particularly
            concerning the medicinal properties of plants. This knowledge, deeply embedded within the
            cultural practices of tribal, fishing, and other folk communities, is traditionally passed
            down through oral traditions. However, this invaluable wisdom is actively disappearing due
            to the decline of these traditions, a lack of robust digital preservation, and the
            fragmentation of documented information across disparate sources.
          </p>
        </div>

        <div className="card p-6">
          <h2 className="font-display text-xl font-semibold mb-3">Key Features</h2>
          <ul className="space-y-2 text-gray-700">
            <li className="flex gap-2">
              <span className="text-leaf-600 flex-shrink-0">&#10003;</span>
              <span><strong>Comprehensive Plant Database</strong> &mdash; 50+ Indian medicinal plants with botanical, ethnobotanical, medicinal, and bioelectric data.</span>
            </li>
            <li className="flex gap-2">
              <span className="text-leaf-600 flex-shrink-0">&#10003;</span>
              <span><strong>AI Chatbot</strong> &mdash; Natural language interface for querying plant information, finding remedies, and exploring bioelectric properties.</span>
            </li>
            <li className="flex gap-2">
              <span className="text-leaf-600 flex-shrink-0">&#10003;</span>
              <span><strong>Bioelectric Integration</strong> &mdash; Unique dataset connecting traditional nervine descriptions with modern neuroscience concepts.</span>
            </li>
            <li className="flex gap-2">
              <span className="text-leaf-600 flex-shrink-0">&#10003;</span>
              <span><strong>Ethnobotanical Context</strong> &mdash; Documentation of traditional knowledge from Ayurvedic, Siddha, Unani, and tribal medicine systems.</span>
            </li>
          </ul>
        </div>

        <div className="card p-6">
          <h2 className="font-display text-xl font-semibold mb-3">Technology Stack</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <h3 className="font-semibold text-sm text-gray-500 uppercase tracking-wide mb-2">Frontend</h3>
              <ul className="text-sm text-gray-700 space-y-1">
                <li>React 18 with Vite</li>
                <li>Tailwind CSS</li>
                <li>React Router</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-sm text-gray-500 uppercase tracking-wide mb-2">Backend</h3>
              <ul className="text-sm text-gray-700 space-y-1">
                <li>Node.js with Express</li>
                <li>SQLite (better-sqlite3)</li>
                <li>Custom NLP Engine</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-sm text-gray-500 uppercase tracking-wide mb-2">AI/NLP</h3>
              <ul className="text-sm text-gray-700 space-y-1">
                <li>TF-IDF Vectorization</li>
                <li>Intent Classification</li>
                <li>Fuzzy Entity Extraction</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-sm text-gray-500 uppercase tracking-wide mb-2">Data</h3>
              <ul className="text-sm text-gray-700 space-y-1">
                <li>50+ Curated Indian Plants</li>
                <li>Multi-domain Schema</li>
                <li>Ethnobotanical Records</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="font-display text-xl font-semibold mb-3">Team</h2>
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-leaf-50 rounded-lg">
              <p className="font-semibold">Madhav Choudhary</p>
              <p className="text-sm text-gray-500">25BCE0431</p>
              <p className="text-xs text-gray-400 mt-1">SCOPE, VIT Vellore</p>
            </div>
            <div className="text-center p-4 bg-leaf-50 rounded-lg">
              <p className="font-semibold">Shruti Chaudhary</p>
              <p className="text-sm text-gray-500">25BCE2918</p>
              <p className="text-xs text-gray-400 mt-1">SCOPE, VIT Vellore</p>
            </div>
            <div className="text-center p-4 bg-leaf-50 rounded-lg">
              <p className="font-semibold">Avighna Mathur</p>
              <p className="text-sm text-gray-500">25BEE0054</p>
              <p className="text-xs text-gray-400 mt-1">SENSE, VIT Vellore</p>
            </div>
          </div>
          <p className="text-sm text-gray-500 mt-4 text-center">
            Submitted to Dr. Rajasekaran C, School of Bio Sciences and Technology, VIT Vellore
          </p>
        </div>
      </div>

      <div className="mt-8">
        <Disclaimer />
      </div>
    </div>
  );
}
