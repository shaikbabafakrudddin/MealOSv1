import React, { useEffect, useState } from 'react';
import { X, Trash2, FileText, Clock, ChevronLeft } from 'lucide-react';
import { SavedRecipe } from '../types';
import ReactMarkdown from 'react-markdown';

interface SavedRecipesPanelProps {
  onClose: () => void;
}

const SavedRecipesPanel: React.FC<SavedRecipesPanelProps> = ({ onClose }) => {
  const [recipes, setRecipes] = useState<SavedRecipe[]>([]);
  const [selectedRecipe, setSelectedRecipe] = useState<SavedRecipe | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('chefos_saved_recipes');
    if (saved) {
      try {
        setRecipes(JSON.parse(saved).reverse()); // Newest first
      } catch (e) {
        console.error("Failed to load recipes", e);
      }
    }
  }, []);

  const deleteRecipe = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = recipes.filter(r => r.id !== id);
    setRecipes(updated);
    localStorage.setItem('chefos_saved_recipes', JSON.stringify(updated.reverse())); // Store usually chronological
    if (selectedRecipe?.id === id) setSelectedRecipe(null);
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-[60] flex justify-end backdrop-blur-sm transition-opacity animate-in fade-in">
      <div className="w-full max-w-md bg-chef-900 h-full border-l border-chef-800 shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
        {/* Header */}
        <div className="p-4 border-b border-chef-800 flex items-center justify-between bg-chef-800/50">
          <h2 className="font-mono font-bold text-white flex items-center gap-2">
            <FileText size={18} className="text-chef-accent" />
            TACTICAL ARCHIVES
          </h2>
          <button onClick={onClose} className="text-chef-muted hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden flex flex-col">
            {selectedRecipe ? (
                <div className="flex-1 overflow-y-auto p-4 bg-chef-900 custom-scrollbar">
                    <button 
                        onClick={() => setSelectedRecipe(null)} 
                        className="mb-4 text-xs font-mono text-chef-accent hover:text-white transition-colors flex items-center gap-1"
                    >
                        <ChevronLeft size={14} /> BACK TO INDEX
                    </button>
                    <h3 className="text-xl font-bold text-white mb-4 border-b border-chef-800 pb-2">{selectedRecipe.title}</h3>
                    <div className="prose prose-invert prose-sm max-w-none font-mono text-gray-300">
                         <ReactMarkdown 
                            components={{
                                h1: ({node, ...props}) => <h1 className="text-lg font-bold text-chef-accent mb-2" {...props} />,
                                h2: ({node, ...props}) => <h2 className="text-md font-bold text-white mb-2 mt-4 uppercase" {...props} />,
                                strong: ({node, ...props}) => <strong className="text-chef-success" {...props} />,
                            }}
                         >
                             {selectedRecipe.content}
                         </ReactMarkdown>
                    </div>
                </div>
            ) : (
                <div className="flex-1 overflow-y-auto p-2 custom-scrollbar">
                    {recipes.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-64 text-chef-muted gap-2">
                            <FileText size={48} className="opacity-20" />
                            <p className="font-mono text-sm">No tactical plans archived.</p>
                        </div>
                    ) : (
                        recipes.map(recipe => (
                            <div 
                                key={recipe.id}
                                onClick={() => setSelectedRecipe(recipe)}
                                className="p-4 mb-2 rounded border border-chef-800 bg-chef-800/30 hover:bg-chef-800 hover:border-chef-accent/50 cursor-pointer group transition-all"
                            >
                                <div className="flex justify-between items-start">
                                    <h3 className="font-bold text-gray-200 text-sm mb-1 group-hover:text-chef-accent transition-colors line-clamp-1">
                                        {recipe.title}
                                    </h3>
                                    <button 
                                        onClick={(e) => deleteRecipe(recipe.id, e)}
                                        className="text-chef-muted hover:text-chef-alert p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                        title="Delete Archive"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                                <div className="flex items-center gap-1 text-[10px] text-chef-muted font-mono">
                                    <Clock size={10} />
                                    {new Date(recipe.timestamp).toLocaleDateString()} &bull; {new Date(recipe.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default SavedRecipesPanel;