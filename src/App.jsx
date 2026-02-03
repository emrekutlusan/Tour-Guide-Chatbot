import React, { useState, useRef, useEffect } from 'react';
import { Send, MapPin, Volume2, Square, Play, Pause } from 'lucide-react';
import './App.css'


const TourGuideBot = () => {
  const [messages, setMessages] = useState([
    { 
      type: 'bot', 
      text: 'Welcome! I\'m your audio tour guide. Select a location below or ask me anything about these places.',
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const speechRef = useRef(null);
  const messagesEndRef = useRef(null);

  const places = {
    eiffel: {
      name: 'Eiffel Tower',
      location: 'Paris, France',
      description: 'The Eiffel Tower is a wrought-iron lattice tower on the Champ de Mars in Paris. Named after engineer Gustave Eiffel, it was built from 1887 to 1889 as the entrance arch for the 1889 World\'s Fair. Standing 330 meters tall, it was the tallest man-made structure in the world until 1930.',
      facts: [
        'It takes 20,000 light bulbs to make it sparkle at night',
        'The tower sways about 6-7 cm in the wind',
        'It was almost demolished in 1909',
        'Over 7 million people visit annually'
      ]
    },
    colosseum: {
      name: 'Colosseum',
      location: 'Rome, Italy',
      description: 'The Colosseum is an oval amphitheatre in the center of Rome. Built of travertine limestone, tuff, and brick-faced concrete, it was the largest amphitheatre ever built at the time and held 50,000 to 80,000 spectators. Construction began under Emperor Vespasian in AD 72 and was completed in AD 80.',
      facts: [
        'It could be filled or drained of water for mock naval battles',
        'A massive awning protected spectators from the sun',
        'Gladiatorial games lasted for 100 days during its opening',
        'Two-thirds of the original structure has been destroyed'
      ]
    },
    liberty: {
      name: 'Statue of Liberty',
      location: 'New York, USA',
      description: 'The Statue of Liberty is a colossal neoclassical sculpture on Liberty Island in New York Harbor. Designed by French sculptor Frédéric Auguste Bartholdi and built by Gustave Eiffel, it was a gift from France to the United States, dedicated on October 28, 1886. The statue represents Libertas, the Roman goddess of liberty.',
      facts: [
        'The statue is 151 feet tall, but with the pedestal it reaches 305 feet',
        'It was shipped to the US in 350 pieces packed in 214 crates',
        'The copper exterior is only 3/32 of an inch thick',
        'Lightning strikes the statue about 600 times per year'
      ]
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const speak = (text) => {
    if ('speechSynthesis' in window) {
      stopSpeaking();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      utterance.onend = () => {
        setIsSpeaking(false);
        setIsPaused(false);
      };
      speechRef.current = utterance;
      window.speechSynthesis.speak(utterance);
      setIsSpeaking(true);
      setIsPaused(false);
    }
  };

  const pauseSpeaking = () => {
    if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
      window.speechSynthesis.pause();
      setIsPaused(true);
    }
  };

  const resumeSpeaking = () => {
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
    }
  };

  const stopSpeaking = () => {
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      setIsPaused(false);
    }
  };

  const handlePlaceSelect = (placeKey) => {
    const place = places[placeKey];
    setSelectedPlace(placeKey);
    
    const response = `Now exploring ${place.name} in ${place.location}. ${place.description} Would you like to hear some interesting facts?`;
    
    const newMessage = {
      type: 'bot',
      text: response,
      timestamp: new Date(),
      audio: true
    };
    
    setMessages(prev => [...prev, newMessage]);
    speak(response);
  };

  const generateResponse = (userInput) => {
    const input = userInput.toLowerCase();
    
    if (input.includes('fact') || input.includes('tell me more') || input.includes('interesting')) {
      if (selectedPlace) {
        const place = places[selectedPlace];
        const factsList = place.facts.map((fact, i) => `${i + 1}. ${fact}`).join('. ');
        return `Here are some fascinating facts about ${place.name}: ${factsList}`;
      }
      return 'Please select a location first to hear interesting facts!';
    }
    
    if (input.includes('where') || input.includes('location')) {
      if (selectedPlace) {
        return `${places[selectedPlace].name} is located in ${places[selectedPlace].location}.`;
      }
      return 'Which place would you like to know about? Please select one from above.';
    }
    
    if (input.includes('when') || input.includes('built') || input.includes('history')) {
      if (selectedPlace) {
        return places[selectedPlace].description;
      }
      return 'Please select a location to learn about its history!';
    }

    if (input.includes('hello') || input.includes('hi')) {
      return 'Hello! I\'m here to guide you through amazing historical places. Select a location or ask me anything!';
    }
    
    return 'That\'s a great question! You can ask me about the history, location, or interesting facts about any selected place. Feel free to select a location above to get started!';
  };

  const handleSend = () => {
    if (!input.trim()) return;
    
    const userMessage = {
      type: 'user',
      text: input,
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, userMessage]);
    
    const response = generateResponse(input);
    const botMessage = {
      type: 'bot',
      text: response,
      timestamp: new Date(),
      audio: true
    };
    
    setTimeout(() => {
      setMessages(prev => [...prev, botMessage]);
      speak(response);
    }, 500);
    
    setInput('');
  };

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <div className="bg-indigo-600 text-white p-4 shadow-lg">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <MapPin size={28} />
          Audio Tour Guide
        </h1>
        <p className="text-sm text-indigo-100 mt-1">Explore the world's wonders</p>
      </div>

      {/* Places Selection */}
      <div className="bg-white p-4 shadow-md overflow-x-auto">
        <div className="flex gap-3 min-w-max">
          {Object.entries(places).map(([key, place]) => (
            <button
              key={key}
              onClick={() => handlePlaceSelect(key)}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                selectedPlace === key
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {place.name}
            </button>
          ))}
        </div>
      </div>

      {/* Audio Controls */}
      {isSpeaking && (
        <div className="bg-indigo-50 p-3 border-b border-indigo-100">
          <div className="flex items-center justify-center gap-4">
            <span className="text-sm text-indigo-700 font-medium flex items-center gap-2">
              <Volume2 size={18} className="animate-pulse" />
              Audio playing
            </span>
            <div className="flex gap-2">
              {!isPaused ? (
                <button
                  onClick={pauseSpeaking}
                  className="p-2 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 transition"
                  title="Pause"
                >
                  <Pause size={16} />
                </button>
              ) : (
                <button
                  onClick={resumeSpeaking}
                  className="p-2 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 transition"
                  title="Resume"
                >
                  <Play size={16} />
                </button>
              )}
              <button
                onClick={stopSpeaking}
                className="p-2 bg-red-600 text-white rounded-full hover:bg-red-700 transition"
                title="Stop"
              >
                <Square size={16} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-xs md:max-w-md lg:max-w-lg px-4 py-3 rounded-2xl ${
                msg.type === 'user'
                  ? 'bg-indigo-600 text-white rounded-br-none'
                  : 'bg-white text-gray-800 shadow-md rounded-bl-none'
              }`}
            >
              <p className="text-sm leading-relaxed">{msg.text}</p>
              {msg.audio && msg.type === 'bot' && (
                <button
                  onClick={() => speak(msg.text)}
                  className="mt-2 text-xs flex items-center gap-1 text-indigo-600 hover:text-indigo-800"
                >
                  <Volume2 size={14} />
                  Play audio
                </button>
              )}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="bg-white p-4 shadow-lg border-t">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask about the selected place..."
            className="flex-1 px-4 py-3 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            onClick={handleSend}
            className="bg-indigo-600 text-white p-3 rounded-full hover:bg-indigo-700 transition shadow-md"
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default TourGuideBot;