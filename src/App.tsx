import { useState, useEffect } from 'react';
import { Copy, Sparkles, Loader2, Check, MessageSquare, ImageIcon, Wand2, Clock, X } from 'lucide-react';

type HistoryItem = {
  id: string;
  mode: 'text' | 'image';
  topic: string;
  prompt: string;
  timestamp: number;
};

export default function App() {
  const [mode, setMode] = useState<'text' | 'image'>('image');

  // Text Form State
  const [topic, setTopic] = useState('');
  const [role, setRole] = useState('Expert Assistant');
  const [tone, setTone] = useState('Professional');
  const [length, setLength] = useState('Comprehensive');
  const [constraints, setConstraints] = useState('');
  
  // Image Form State
  const [imageSubject, setImageSubject] = useState('');
  const [artStyle, setArtStyle] = useState('');
  const [lighting, setLighting] = useState('');
  const [colors, setColors] = useState('');
  const [texture, setTexture] = useState('');
  const [composition, setComposition] = useState('');
  const [mood, setMood] = useState('');
  const [aspectRatio, setAspectRatio] = useState('16:9');

  const [generatedPrompt, setGeneratedPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  
  // History State
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('prompt_history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  const addToHistory = (historyMode: 'text' | 'image', historyTopic: string, promptText: string) => {
    const newItem: HistoryItem = {
      id: crypto.randomUUID(),
      mode: historyMode,
      topic: historyTopic,
      prompt: promptText,
      timestamp: Date.now()
    };
    
    setHistory((prev) => {
      const newHistory = [newItem, ...prev].slice(0, 10);
      localStorage.setItem('prompt_history', JSON.stringify(newHistory));
      return newHistory;
    });
  };

  const loadMelancholicStyle = () => {
    setArtStyle('digital oil painting, impasto, thick brushstrokes, painterly, melancholic illustration, stylized realism, Lo-fi aesthetic');
    setLighting('chiaroscuro, dramatic lighting, warm glow, atmospheric lighting, long shadows, backlit silhouettes, moonlight, single light source');
    setColors('muted color palette, deep navy blue, burnt umber, vibrant red accent, warm amber light, dark tones');
    setTexture('canvas texture, visible paint strokes, grainy paper texture, tactile');
    setComposition('minimalist composition, wide shot, sense of isolation, symmetrical, vast landscape, characters separated by distance, sparse background');
    setMood('sad, nostalgic, lonely, quiet, reflective, dreamlike, atmospheric');
    setAspectRatio('16:9');
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'text' && !topic.trim()) {
      setError('Please enter a topic or task.');
      return;
    }
    if (mode === 'image' && !imageSubject.trim()) {
      setError('Please enter an image subject.');
      return;
    }

    setIsGenerating(true);
    setError('');
    setGeneratedPrompt('');

    const payload = mode === 'text' 
      ? { mode, topic, role, tone, length, constraints }
      : { 
          mode, 
          imageOptions: { 
            subject: imageSubject, 
            artStyle, 
            lighting, 
            colorPalette: colors, 
            texture, 
            composition, 
            mood,
            aspectRatio
          } 
        };

    try {
      const response = await fetch('/api/generate-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate prompt');
      }

      setGeneratedPrompt(data.prompt);
      addToHistory(mode, mode === 'text' ? topic : imageSubject, data.prompt);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = () => {
    if (!generatedPrompt) return;
    navigator.clipboard.writeText(generatedPrompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-100 selection:text-indigo-900 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10 shadow-sm shrink-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">Prompt Studio</h1>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex bg-slate-100 p-1 rounded-lg">
              <button
                onClick={() => { setMode('text'); setError(''); }}
                className={`flex items-center px-3 sm:px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${
                  mode === 'text' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <MessageSquare className="w-4 h-4 mr-2" />
                <span className="hidden sm:inline">Text Prompts</span>
                <span className="sm:hidden">Text</span>
              </button>
              <button
                onClick={() => { setMode('image'); setError(''); }}
                className={`flex items-center px-3 sm:px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${
                  mode === 'image' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ImageIcon className="w-4 h-4 mr-2" />
                <span className="hidden sm:inline">Image Prompts</span>
                <span className="sm:hidden">Image</span>
              </button>
            </div>
            
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition-colors flex items-center"
              title="Prompt History"
            >
              <Clock className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 overflow-y-auto relative">
        {/* History Sidebar */}
        <div className={`fixed inset-0 z-50 overflow-hidden ${isSidebarOpen ? 'pointer-events-auto' : 'pointer-events-none'}`}>
          <div 
            className={`absolute inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity duration-300 ${isSidebarOpen ? 'opacity-100' : 'opacity-0'}`} 
            onClick={() => setIsSidebarOpen(false)} 
          />
          <div className={`fixed inset-y-0 right-0 w-full max-w-sm bg-white shadow-xl flex flex-col transition-transform duration-300 transform ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full'}`}>
            <div className="px-4 py-6 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <h2 className="text-lg font-medium text-slate-900 flex items-center">
                <Clock className="w-5 h-5 mr-2 text-indigo-600" /> 
                Prompt History
              </h2>
              <button onClick={() => setIsSidebarOpen(false)} className="text-slate-400 hover:text-slate-600 p-1 rounded-md hover:bg-slate-200 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {history.length === 0 ? (
                <div className="text-center py-12 px-4">
                  <div className="bg-slate-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Clock className="w-6 h-6 text-slate-400" />
                  </div>
                  <p className="text-sm font-medium text-slate-900 mb-1">No history yet</p>
                  <p className="text-xs text-slate-500">Your last 10 generated prompts will appear here.</p>
                </div>
              ) : history.map(item => (
                <div 
                  key={item.id} 
                  className="bg-slate-50 border border-slate-200 rounded-xl p-4 hover:border-indigo-300 hover:shadow-sm transition-all cursor-pointer group" 
                  onClick={() => { 
                    setGeneratedPrompt(item.prompt); 
                    setMode(item.mode);
                    setIsSidebarOpen(false); 
                  }}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold bg-indigo-100 text-indigo-700 px-2.5 py-1 rounded-full flex items-center">
                      {item.mode === 'text' ? <MessageSquare className="w-3 h-3 mr-1" /> : <ImageIcon className="w-3 h-3 mr-1" />}
                      {item.mode === 'text' ? 'Text' : 'Image'}
                    </span>
                    <span className="text-xs text-slate-500 font-medium">
                      {new Date(item.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-slate-800 line-clamp-2 mb-2">{item.topic}</p>
                  <div className="bg-slate-100 rounded-lg p-2 flex overflow-hidden">
                    <p className="text-xs text-slate-600 font-mono line-clamp-3 leading-relaxed break-all">{item.prompt}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column - Form */}
          <div className="lg:col-span-5 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-6 sm:p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-medium text-slate-800">
                  {mode === 'text' ? 'Text Prompt Configuration' : 'Image Prompt Configuration'}
                </h2>
                {mode === 'image' && (
                  <button
                    type="button"
                    onClick={loadMelancholicStyle}
                    className="text-xs font-medium text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1.5 flex items-center rounded-md transition-colors"
                    title="Apply Melancholic & Evocative Video Style"
                  >
                    <Wand2 className="w-3.5 h-3.5 mr-1" />
                    Load Melancholic Style
                  </button>
                )}
              </div>
              
              <form onSubmit={handleGenerate} className="space-y-6">
                {mode === 'text' ? (
                  <>
                    <div>
                      <label htmlFor="topic" className="block text-sm font-medium text-slate-700 mb-2">
                        What do you want the AI to do? <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        id="topic"
                        rows={4}
                        className="w-full rounded-xl border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm resize-none p-3 border bg-slate-50"
                        placeholder="e.g. Write a cover letter for a Senior Frontend Developer role at Google..."
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        required={mode === 'text'}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="role" className="block text-sm font-medium text-slate-700 mb-2">Role / Persona</label>
                        <select
                          id="role"
                          className="w-full rounded-xl border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-3 border bg-slate-50"
                          value={role}
                          onChange={(e) => setRole(e.target.value)}
                        >
                          <option value="Expert Assistant">Expert Assistant</option>
                          <option value="Senior Software Engineer">Senior Software Engineer</option>
                          <option value="Creative Copywriter">Creative Copywriter</option>
                          <option value="Data Analyst">Data Analyst</option>
                          <option value="Product Manager">Product Manager</option>
                          <option value="Academic Researcher">Academic Researcher</option>
                          <option value="Marketing Strategist">Marketing Strategist</option>
                          <option value="Executive Coach">Executive Coach</option>
                        </select>
                      </div>

                      <div>
                        <label htmlFor="tone" className="block text-sm font-medium text-slate-700 mb-2">Tone</label>
                        <select
                          id="tone"
                          className="w-full rounded-xl border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-3 border bg-slate-50"
                          value={tone}
                          onChange={(e) => setTone(e.target.value)}
                        >
                          <option value="Professional">Professional</option>
                          <option value="Conversational & Friendly">Friendly</option>
                          <option value="Academic & Formal">Academic</option>
                          <option value="Humorous & Witty">Humorous</option>
                          <option value="Direct & Concise">Direct</option>
                          <option value="Persuasive">Persuasive</option>
                          <option value="Empathetic">Empathetic</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="length" className="block text-sm font-medium text-slate-700 mb-2">Output Length</label>
                        <select
                          id="length"
                          className="w-full rounded-xl border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-3 border bg-slate-50"
                          value={length}
                          onChange={(e) => setLength(e.target.value)}
                        >
                          <option value="Comprehensive">Comprehensive</option>
                          <option value="Concise">Concise</option>
                          <option value="Standard">Standard</option>
                          <option value="Detailed Step-by-Step">Step-by-Step</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="constraints" className="block text-sm font-medium text-slate-700 mb-2">Additional Constraints (Optional)</label>
                      <textarea
                        id="constraints"
                        rows={2}
                        className="w-full rounded-xl border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-3 border bg-slate-50 resize-none"
                        placeholder="e.g. Use bullet points only, do not use jargon..."
                        value={constraints}
                        onChange={(e) => setConstraints(e.target.value)}
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <label htmlFor="imageSubject" className="block text-sm font-medium text-slate-700 mb-2">
                        Subject / Scene Description <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        id="imageSubject"
                        rows={2}
                        className="w-full rounded-xl border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm resize-none p-3 border bg-slate-50"
                        placeholder="e.g. A solitary figure waiting by a train station in the rain..."
                        value={imageSubject}
                        onChange={(e) => setImageSubject(e.target.value)}
                        required={mode === 'image'}
                      />
                    </div>

                    <div className="space-y-4">
                      <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-2">Style Attributes</h3>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-medium text-slate-600 mb-1">Art Style</label>
                          <input
                            type="text"
                            list="artStyles"
                            className="w-full rounded-lg border-slate-200 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2.5 border bg-white"
                            placeholder="e.g. digital oil painting..."
                            value={artStyle}
                            onChange={(e) => setArtStyle(e.target.value)}
                          />
                        </div>
                        
                        <div>
                          <label className="block text-xs font-medium text-slate-600 mb-1">Lighting</label>
                          <input
                            type="text"
                            list="lightingStyles"
                            className="w-full rounded-lg border-slate-200 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2.5 border bg-white"
                            placeholder="e.g. chiaroscuro..."
                            value={lighting}
                            onChange={(e) => setLighting(e.target.value)}
                          />
                        </div>
                        
                        <div>
                          <label className="block text-xs font-medium text-slate-600 mb-1">Color Palette</label>
                          <input
                            type="text"
                            list="colorPalettes"
                            className="w-full rounded-lg border-slate-200 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2.5 border bg-white"
                            placeholder="e.g. muted, deep navy..."
                            value={colors}
                            onChange={(e) => setColors(e.target.value)}
                          />
                        </div>
                        
                        <div>
                          <label className="block text-xs font-medium text-slate-600 mb-1">Texture</label>
                          <input
                            type="text"
                            list="textureStyles"
                            className="w-full rounded-lg border-slate-200 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2.5 border bg-white"
                            placeholder="e.g. canvas texture..."
                            value={texture}
                            onChange={(e) => setTexture(e.target.value)}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-medium text-slate-600 mb-1">Composition</label>
                          <input
                            type="text"
                            list="compositionStyles"
                            className="w-full rounded-lg border-slate-200 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2.5 border bg-white"
                            placeholder="e.g. wide shot..."
                            value={composition}
                            onChange={(e) => setComposition(e.target.value)}
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-slate-600 mb-1">Mood</label>
                          <input
                            type="text"
                            list="moodStyles"
                            className="w-full rounded-lg border-slate-200 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2.5 border bg-white"
                            placeholder="e.g. nostalgic..."
                            value={mood}
                            onChange={(e) => setMood(e.target.value)}
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">Aspect Ratio</label>
                        <select
                          className="w-full rounded-lg border-slate-200 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2.5 border bg-white"
                          value={aspectRatio}
                          onChange={(e) => setAspectRatio(e.target.value)}
                        >
                          <option value="">None (Default Square 1:1)</option>
                          <option value="16:9">16:9 (Widescreen Landscape)</option>
                          <option value="9:16">9:16 (Vertical Portrait)</option>
                          <option value="4:3">4:3 (Standard Photo)</option>
                          <option value="3:4">3:4 (Standard Portrait)</option>
                          <option value="21:9">21:9 (Cinematic Ultrawide)</option>
                        </select>
                      </div>
                    </div>
                  </>
                )}

                {error && (
                  <div className="p-4 bg-red-50 rounded-xl border border-red-100 flex items-start">
                    <p className="text-sm text-red-600">{error}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isGenerating || (mode === 'text' ? !topic.trim() : !imageSubject.trim())}
                  className="w-full flex items-center justify-center py-3.5 px-4 border border-transparent rounded-xl shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Engineering Prompt...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5 mr-2" />
                      Generate {mode === 'text' ? 'Text' : 'Image'} Prompt
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* Right Column - Result */}
          <div className="lg:col-span-7 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-full min-h-[600px] lg:sticky lg:top-24">
             <div className="p-4 sm:px-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50 shrink-0">
              <h2 className="text-lg font-medium text-slate-800">Generated Prompt</h2>
              <button
                onClick={copyToClipboard}
                disabled={!generatedPrompt}
                className="inline-flex items-center px-3 py-1.5 border border-slate-200 shadow-sm text-sm font-medium rounded-lg text-slate-700 bg-white hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 mr-2 text-green-500" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 mr-2 text-slate-400" />
                    Copy
                  </>
                )}
              </button>
            </div>
            
            <div className="flex-1 relative bg-slate-900 group">
              {isGenerating && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-900/60 backdrop-blur-sm text-white">
                    <Loader2 className="w-8 h-8 animate-spin mb-4 text-indigo-400" />
                    <p className="text-sm font-medium text-slate-300">Summoning the AI...</p>
                </div>
              )}
              
              <textarea
                readOnly
                className="w-full h-full min-h-[400px] lg:min-h-[500px] p-6 sm:p-8 bg-transparent text-slate-100 font-mono text-sm resize-none focus:outline-none focus:ring-0 whitespace-pre-wrap leading-relaxed selection:bg-indigo-500/30"
                placeholder={isGenerating ? "" : "Your engineered prompt will appear here..."}
                value={generatedPrompt}
              />
            </div>
          </div>
          
        </div>
      </main>

      <datalist id="artStyles">
        <option value="Photorealistic" />
        <option value="Digital Illustration" />
        <option value="Watercolor" />
        <option value="Cyberpunk" />
        <option value="Anime Style" />
        <option value="3D Render (Unreal Engine 5)" />
        <option value="Minimalist Line Art" />
        <option value="Vintage Poster" />
        <option value="digital oil painting" />
        <option value="impasto" />
        <option value="thick brushstrokes" />
        <option value="painterly" />
        <option value="melancholic illustration" />
        <option value="stylized realism" />
        <option value="Lo-fi aesthetic" />
      </datalist>

      <datalist id="lightingStyles">
        <option value="Cinematic Lighting" />
        <option value="Golden Hour" />
        <option value="Cyberpunk Neon" />
        <option value="Chiaroscuro (High Contrast)" />
        <option value="Soft Diffused Lighting" />
        <option value="Atmospheric Volumetric Light" />
        <option value="Harsh Studio Flash" />
        <option value="Bioluminescent Glow" />
        <option value="chiaroscuro" />
        <option value="dramatic lighting" />
        <option value="warm glow" />
        <option value="atmospheric lighting" />
        <option value="long shadows" />
        <option value="backlit silhouettes" />
        <option value="moonlight" />
        <option value="single light source" />
      </datalist>

      <datalist id="colorPalettes">
        <option value="Muted & Melancholy" />
        <option value="Vibrant & High Saturation" />
        <option value="Monochromatic (Black & White)" />
        <option value="Neon Cyberpunk (Pink/Cyan)" />
        <option value="Warm Earth Tones" />
        <option value="Pastel Dreamy" />
        <option value="Cool Blues & Cyans" />
        <option value="muted color palette" />
        <option value="deep navy blue" />
        <option value="burnt umber" />
        <option value="vibrant red accent" />
        <option value="warm amber light" />
        <option value="dark tones" />
      </datalist>

      <datalist id="textureStyles">
        <option value="Highly Detailed & Sharp" />
        <option value="Painterly Canvas" />
        <option value="Film Grain / 35mm" />
        <option value="Smooth & Glossy" />
        <option value="Rough & Gritty" />
        <option value="Imperfect Polaroid" />
        <option value="canvas texture" />
        <option value="visible paint strokes" />
        <option value="grainy paper texture" />
        <option value="tactile" />
      </datalist>

      <datalist id="compositionStyles">
        <option value="Extreme Close-Up (Macro)" />
        <option value="Portrait / Headshot" />
        <option value="Medium Shot" />
        <option value="Wide Angle Landscape" />
        <option value="Isometric 3D" />
        <option value="Symmetrical" />
        <option value="Low Angle / Heroic" />
        <option value="minimalist composition" />
        <option value="wide shot" />
        <option value="sense of isolation" />
        <option value="symmetrical" />
        <option value="vast landscape" />
        <option value="characters separated by distance" />
        <option value="sparse background" />
      </datalist>

      <datalist id="moodStyles">
        <option value="Epic & Cinematic" />
        <option value="Dark & Eerie" />
        <option value="Calm & Peaceful" />
        <option value="Sad & Melancholy" />
        <option value="Energetic & Dynamic" />
        <option value="Nostalgic & Dreamlike" />
        <option value="Surreal & Mind-bending" />
        <option value="sad" />
        <option value="nostalgic" />
        <option value="lonely" />
        <option value="quiet" />
        <option value="reflective" />
        <option value="dreamlike" />
        <option value="atmospheric" />
      </datalist>

    </div>
  );
}
