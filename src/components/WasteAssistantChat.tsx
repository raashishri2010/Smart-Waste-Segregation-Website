import {
  AlertCircle,
  Loader2,
  MessageSquare,
  RotateCcw,
  Send,
  X,
} from 'lucide-react';
import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  AssistantChatMessage,
  AssistantResponse,
  WasteCategoryMeta,
  getCategoryMeta,
} from '../data/wasteData';
import { askAssistantApi } from '../lib/api';
import { NavigateOptions, PageId } from '../types/navigation';

export interface ChatThreadItem {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  meta?: AssistantResponse;
}

const STARTER_PROMPTS = [
  'Where does a foil chip wrapper go?',
  'Is a greasy pizza box recyclable?',
  'How should I dispose of a dead battery?',
];

export function useWasteAssistantChat(geminiConfigured: boolean | null) {
  const [messages, setMessages] = useState<ChatThreadItem[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendMessage = async (rawText: string) => {
    const question = rawText.trim();
    if (question.length < 2) {
      setError('Please type at least 2 characters before sending.');
      return;
    }

    if (geminiConfigured === false) {
      setError(
        'AI Assistant service is not configured yet. Add GEMINI_API_KEY in Secrets to enable live Gemini responses.'
      );
      return;
    }

    const userMsg: ChatThreadItem = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: question,
    };

    const historyForApi: AssistantChatMessage[] = messages
      .slice(-6)
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setError(null);
    setLoading(true);

    try {
      const response = await askAssistantApi(question, historyForApi);
      const assistantMsg: ChatThreadItem = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: response.reply,
        meta: response,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to reach the AI Assistant right now.'
      );
    } finally {
      setLoading(false);
    }
  };

  const resetChat = () => {
    setMessages([]);
    setError(null);
  };

  return {
    messages,
    input,
    setInput,
    loading,
    error,
    sendMessage,
    resetChat,
  };
}

interface WasteAssistantChatPanelProps {
  categories: WasteCategoryMeta[];
  geminiConfigured: boolean | null;
  onNavigate: (page: PageId, options?: NavigateOptions) => void;
  variant?: 'inline' | 'drawer';
  onClose?: () => void;
}

export function WasteAssistantChatPanel({
  categories,
  geminiConfigured,
  onNavigate,
  variant = 'inline',
  onClose,
}: WasteAssistantChatPanelProps) {
  const {
    messages,
    input,
    setInput,
    loading,
    error,
    sendMessage,
    resetChat,
  } = useWasteAssistantChat(geminiConfigured);

  const listEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages, loading]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const isDrawer = variant === 'drawer';

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/15">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-[#2B3A33] text-[#9EE2B5] flex items-center justify-center shrink-0">
            <MessageSquare className="w-4 h-4" aria-hidden="true" />
          </div>
          <div>
            <h2
              className={`${
                isDrawer ? 'text-base' : 'text-lg sm:text-xl'
              } font-bold text-white leading-tight`}
            >
              EcoCampus AI Assistant
            </h2>
            <p className="text-[11px] text-[#A3B5AC]">
              Ask about categories, bin types, recycling &amp; disposal
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {messages.length > 0 && (
            <button
              type="button"
              onClick={resetChat}
              aria-label="Clear chat conversation"
              className="p-1.5 rounded-lg text-[#A3B5AC] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close AI Assistant chatbox"
              className="p-1.5 rounded-lg text-[#A3B5AC] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Service Not Configured Notice */}
      {geminiConfigured === false && (
        <div
          role="alert"
          className="mt-3 rounded-xl bg-[#78350F]/60 border border-[#FBBF24]/40 p-3 text-xs text-[#FEF3C7] flex items-start gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            AI Assistant is not configured yet. Add a server-side{' '}
            <code>GEMINI_API_KEY</code> in Secrets to enable Gemini responses.
          </span>
        </div>
      )}

      {/* Scrollable Message Thread */}
      <div
        aria-live="polite"
        className={`mt-3 flex-1 overflow-y-auto space-y-3 pr-1 ${
          isDrawer ? 'max-h-[300px] min-h-[210px]' : 'max-h-[260px] min-h-[160px]'
        }`}
      >
        {messages.length === 0 ? (
          <div className="rounded-xl bg-white/5 border border-white/10 p-3.5 space-y-2.5">
            <p className="text-xs text-[#D1DBD5] leading-relaxed">
              Ask any question about waste segregation, recycling preparation, or which bin type to use.
            </p>
            <div className="flex flex-col gap-1.5">
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={loading || geminiConfigured === false}
                  onClick={() => void sendMessage(prompt)}
                  className="text-left text-xs font-medium text-[#9EE2B5] hover:underline disabled:opacity-50 cursor-pointer"
                >
                  &ldquo;{prompt}&rdquo;
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) =>
            msg.role === 'user' ? (
              <div key={msg.id} className="flex justify-end">
                <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-[#2D7A53] text-white px-3.5 py-2 text-xs sm:text-sm leading-relaxed">
                  {msg.content}
                </div>
              </div>
            ) : (
              <div key={msg.id} className="flex justify-start">
                <div className="max-w-[92%] rounded-2xl rounded-bl-sm bg-white/10 border border-white/15 px-3.5 py-2.5 text-xs space-y-1.5">
                  {msg.meta && (
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-1 border-b border-white/10">
                      <span className="font-bold text-[#9EE2B5]">
                        {msg.meta.suggestedCategory === 'uncertain'
                          ? 'Needs Campus Verification'
                          : getCategoryMeta(
                              msg.meta.suggestedCategory,
                              categories
                            ).name}
                      </span>
                      <span className="text-[#D1DBD5]">
                        {msg.meta.binType}
                      </span>
                    </div>
                  )}
                  <p className="text-[#F1F6F3] leading-relaxed">{msg.content}</p>
                  {msg.meta?.confidenceNote && (
                    <p className="text-[11px] text-[#FDE68A]">
                      {msg.meta.confidenceNote}
                    </p>
                  )}
                  {msg.meta && msg.meta.matchingItemNames.length > 0 && (
                    <div className="pt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-[#A3B5AC]">
                      <span>Related:</span>
                      {msg.meta.matchingItemNames.map((itemName) => (
                        <button
                          key={itemName}
                          type="button"
                          onClick={() => {
                            onClose?.();
                            onNavigate('search', { searchQuery: itemName });
                          }}
                          className="font-semibold text-[#9EE2B5] hover:underline cursor-pointer"
                        >
                          {itemName}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )
          )
        )}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-[#9EE2B5] px-1">
            <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
            <span>Assistant is thinking...</span>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-xl bg-[#7F1D1D]/70 border border-[#FCA5A5]/40 p-2.5 text-xs text-[#FEE2E2]"
          >
            {error}
          </div>
        )}

        <div ref={listEndRef} />
      </div>

      {/* Chat Input + Send Button */}
      <form onSubmit={handleSubmit} className="mt-3 pt-3 border-t border-white/15">
        <label htmlFor={`assistant-chat-${variant}`} className="sr-only">
          Ask a waste segregation question
        </label>
        <div className="flex gap-2">
          <input
            id={`assistant-chat-${variant}`}
            type="text"
            maxLength={500}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about waste sorting, recycling, or bins..."
            className="flex-1 h-10 px-3.5 rounded-xl bg-white/10 border border-white/20 text-xs sm:text-sm text-white placeholder:text-[#A3B5AC] focus:outline-none focus:bg-white/15 focus:border-[#9EE2B5]"
          />
          <button
            type="submit"
            disabled={loading}
            className="h-10 px-4 rounded-xl bg-[#9EE2B5] text-[#112A1E] text-xs font-bold hover:bg-[#B8ECC9] disabled:opacity-60 inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            {loading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>Send</span>
          </button>
        </div>
      </form>
    </div>
  );
}

export function FloatingAssistantChatbox({
  categories,
  geminiConfigured,
  onNavigate,
}: {
  categories: WasteCategoryMeta[];
  geminiConfigured: boolean | null;
  onNavigate: (page: PageId, options?: NavigateOptions) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {open ? (
        <section
          aria-label="EcoCampus AI Assistant Chatbox"
          className="w-[min(calc(100vw-2.5rem),380px)] rounded-2xl bg-gradient-to-br from-[#1C2722] via-[#1B241F] to-[#132B20] text-white border border-[#2F4A3D] p-4 shadow-2xl"
        >
          <WasteAssistantChatPanel
            categories={categories}
            geminiConfigured={geminiConfigured}
            onNavigate={onNavigate}
            variant="drawer"
            onClose={() => setOpen(false)}
          />
        </section>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open EcoCampus AI Assistant Chatbox"
          className="h-12 px-4 rounded-2xl bg-gradient-to-br from-[#1D6D49] to-[#145337] text-white text-sm font-semibold shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all inline-flex items-center gap-2 border border-[#2C835B] cursor-pointer"
        >
          <MessageSquare className="w-4 h-4 text-[#9EE2B5]" aria-hidden="true" />
          <span>AI Assistant</span>
        </button>
      )}
    </div>
  );
}
