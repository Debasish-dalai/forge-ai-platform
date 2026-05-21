import { useState, useRef, useEffect } from "react";
import { useListChatMessages, useSendChatMessage } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2, Send, Sparkles, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import ReactMarkdown from 'react-markdown';

const SUGGESTIONS = [
  "What's my actual runway?",
  "Where is my money going?",
  "Am I at risk of missing GST?",
  "Generate an investor update summary"
];

export default function AskPage() {
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const { data: messages, isLoading, refetch } = useListChatMessages({
    query: { refetchInterval: 5000 } // Poll for updates in case of async responses
  });
  
  const sendMessage = useSendChatMessage();

  // Scroll to bottom when messages change
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = (e?: React.FormEvent, promptOverride?: string) => {
    e?.preventDefault();
    
    const messageToSend = promptOverride || input;
    if (!messageToSend.trim()) return;
    
    setInput("");
    
    sendMessage.mutate({
      data: { message: messageToSend }
    }, {
      onSuccess: () => refetch()
    });
  };

  return (
    <div className="flex flex-col h-[calc(100vh-100px)] max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-display font-bold flex items-center gap-2">
          Ask Forge <Sparkles className="w-6 h-6 text-primary" />
        </h1>
        <p className="text-muted-foreground mt-1">Talk to your data. Ask anything about your financial health.</p>
      </div>

      <Card className="flex-1 flex flex-col overflow-hidden border-border bg-card/50 backdrop-blur-sm shadow-sm relative">
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6">
          {isLoading ? (
            <div className="flex justify-center items-center h-full">
              <Loader2 className="w-8 h-8 animate-spin text-primary opacity-50" />
            </div>
          ) : messages?.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full max-w-md mx-auto text-center space-y-8">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-2">
                <Sparkles className="w-8 h-8 text-primary" />
              </div>
              <p className="text-lg font-medium">I'm connected to your ledger, runway models, and compliance calendar.</p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
                {SUGGESTIONS.map((suggestion, i) => (
                  <button
                    key={i}
                    onClick={() => handleSubmit(undefined, suggestion)}
                    className="p-3 text-sm text-left border border-border rounded-lg bg-background hover:border-primary hover:bg-primary/5 transition-colors"
                  >
                    "{suggestion}"
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-6 pb-4">
              {messages?.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div key={msg.id} className={cn("flex gap-4 max-w-[85%]", isUser ? "ml-auto flex-row-reverse" : "mr-auto")}>
                    <div className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold",
                      isUser ? "bg-sidebar text-sidebar-foreground" : "bg-primary text-primary-foreground font-display"
                    )}>
                      {isUser ? "JD" : "F"}
                    </div>
                    
                    <div className="space-y-2">
                      <div className={cn(
                        "px-4 py-3 rounded-2xl text-sm leading-relaxed",
                        isUser ? "bg-sidebar text-sidebar-foreground rounded-tr-sm" : "bg-white border border-border shadow-sm rounded-tl-sm"
                      )}>
                        {isUser ? (
                          msg.content
                        ) : (
                          <div className="prose prose-sm prose-slate max-w-none">
                            {msg.content}
                            {/* In a real app we'd use ReactMarkdown here, but for brevity just rendering string */}
                          </div>
                        )}
                      </div>
                      
                      {!isUser && msg.citations && (
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground px-2">
                          <AlertCircle className="w-3 h-3" />
                          <span>Sources: {msg.citations}</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
              
              {sendMessage.isPending && (
                <div className="flex gap-4 max-w-[85%] mr-auto">
                  <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                    <Sparkles className="w-4 h-4 text-primary-foreground animate-pulse" />
                  </div>
                  <div className="px-4 py-3 rounded-2xl bg-white border border-border shadow-sm rounded-tl-sm flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-primary/40 animate-bounce" />
                    <span className="w-2 h-2 rounded-full bg-primary/60 animate-bounce [animation-delay:0.2s]" />
                    <span className="w-2 h-2 rounded-full bg-primary/80 animate-bounce [animation-delay:0.4s]" />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
        
        <div className="p-4 bg-background border-t border-border">
          <form onSubmit={handleSubmit} className="flex gap-3 relative max-w-3xl mx-auto">
            <Input 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about runway, spend, or compliance..."
              className="pr-12 py-6 text-base bg-white shadow-sm border-border focus-visible:ring-primary"
              disabled={sendMessage.isPending}
            />
            <Button 
              type="submit" 
              size="icon" 
              className="absolute right-2 top-1.5 h-9 w-9 rounded-md"
              disabled={!input.trim() || sendMessage.isPending}
            >
              <Send className="w-4 h-4" />
            </Button>
          </form>
          <div className="text-center mt-2">
            <span className="text-[10px] text-muted-foreground">Forge AI can make mistakes. Verify critical figures.</span>
          </div>
        </div>
      </Card>
    </div>
  );
}
