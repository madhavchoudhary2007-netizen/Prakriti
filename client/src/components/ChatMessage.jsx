import { Link } from 'react-router-dom';

// Simple markdown-like renderer for chat messages
function renderMarkdown(text) {
  if (!text) return null;

  const lines = text.split('\n');
  const elements = [];
  let key = 0;

  for (const line of lines) {
    key++;
    if (line.trim() === '') {
      elements.push(<br key={key} />);
      continue;
    }

    // Process inline markdown
    const processed = processInline(line);

    if (line.startsWith('- ')) {
      elements.push(
        <div key={key} className="flex gap-2 ml-2 my-0.5">
          <span className="text-leaf-600 mt-1 flex-shrink-0">&#8226;</span>
          <span>{processed}</span>
        </div>
      );
    } else {
      elements.push(<p key={key} className="my-0.5">{processed}</p>);
    }
  }

  return elements;
}

function processInline(text) {
  const parts = [];
  let remaining = text;
  let key = 0;

  // Handle list prefix
  if (remaining.startsWith('- ')) {
    remaining = remaining.slice(2);
  }

  // Split on bold and italic markers
  const regex = /(\*\*(.+?)\*\*|\*(.+?)\*)/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(remaining)) !== null) {
    // Add text before match
    if (match.index > lastIndex) {
      parts.push(remaining.slice(lastIndex, match.index));
    }

    if (match[2]) {
      // Bold
      parts.push(<strong key={++key} className="font-semibold">{match[2]}</strong>);
    } else if (match[3]) {
      // Italic
      parts.push(<em key={++key} className="italic text-gray-600">{match[3]}</em>);
    }

    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < remaining.length) {
    parts.push(remaining.slice(lastIndex));
  }

  return parts.length > 0 ? parts : remaining;
}

export default function ChatMessage({ message }) {
  const isBot = message.role === 'bot';

  return (
    <div className={`flex gap-3 ${isBot ? '' : 'flex-row-reverse'}`}>
      {/* Avatar */}
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-sm ${
          isBot ? 'bg-leaf-100 text-leaf-700' : 'bg-bark-100 text-bark-700'
        }`}
      >
        {isBot ? '&#127807;' : '&#128100;'}
      </div>

      {/* Message bubble */}
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
          isBot
            ? 'bg-white border border-gray-100 shadow-sm text-gray-800'
            : 'bg-leaf-700 text-white'
        }`}
      >
        <div className="chat-markdown">{renderMarkdown(message.text)}</div>

        {/* Plant links */}
        {isBot && message.plants && message.plants.length > 0 && (
          <div className="mt-3 pt-2 border-t border-gray-100 flex flex-wrap gap-1.5">
            {message.plants.map((plant) => (
              <Link
                key={plant.id}
                to={`/plants/${plant.id}`}
                className="text-xs bg-leaf-50 text-leaf-700 px-2.5 py-1 rounded-full hover:bg-leaf-100 transition-colors border border-leaf-200"
              >
                {plant.name} &rarr;
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
