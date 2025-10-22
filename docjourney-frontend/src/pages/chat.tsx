import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Brain, Send, Loader2, Sparkles, BookOpen } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { ChatMessage } from "@shared/schema";

const suggestedPrompts = [
  "Explain the process of photosynthesis",
  "What are the key differences between mitosis and meiosis?",
  "Help me understand chemical bonding",
  "Explain Newton's laws of motion",
  "What are the major organ systems in the human body?",
];

export default function Chat() {
  const [input, setInput] = useState("");
  const [subject, setSubject] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const { data: messages, isLoading } = useQuery<ChatMessage[]>({
    queryKey: ["/api/chat/messages"],
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (message: string) => {
      return apiRequest<ChatMessage>("POST", "/api/chat/send", {
        message,
        subject,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/chat/messages"] });
      setInput("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = () => {
    if (input.trim() && !sendMessageMutation.isPending) {
      sendMessageMutation.mutate(input.trim());
    }
  };

  const handlePromptClick = (prompt: string) => {
    setInput(prompt);
  };

  const subjects = ["Biology", "Chemistry", "Physics", "Anatomy"];

  return (
    <div className="h-screen bg-background flex flex-col">
      <div className="border-b border-border">
        <div className="max-w-5xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <Brain className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">AI Study Assistant</h1>
                <p className="text-sm text-muted-foreground">
                  Get help understanding complex premed concepts
                </p>
              </div>
            </div>
          </div>
          
          {/* Subject Filter */}
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant={!subject ? "default" : "outline"}
              onClick={() => setSubject(null)}
              data-testid="filter-all-subjects"
            >
              All Topics
            </Button>
            {subjects.map((s) => (
              <Button
                key={s}
                size="sm"
                variant={subject === s ? "default" : "outline"}
                onClick={() => setSubject(s)}
                data-testid={`filter-subject-${s.toLowerCase()}`}
              >
                {s}
              </Button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-hidden">
        <div className="max-w-5xl mx-auto h-full flex flex-col">
          {/* Messages */}
          <ScrollArea className="flex-1 px-6" ref={scrollRef}>
            <div className="py-6 space-y-6">
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              ) : messages && messages.length > 0 ? (
                messages.map((message, index) => (
                  <div
                    key={message.id}
                    className={`flex ${
                      message.role === "user" ? "justify-end" : "justify-start"
                    }`}
                    data-testid={`message-${index}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-lg px-4 py-3 ${
                        message.role === "user"
                          ? "bg-primary text-primary-foreground ml-12"
                          : "bg-muted text-foreground mr-12"
                      }`}
                    >
                      {message.role === "assistant" && (
                        <div className="flex items-center gap-2 mb-2">
                          <Sparkles className="h-4 w-4 text-primary" />
                          <span className="text-xs font-medium text-muted-foreground">
                            AI Assistant
                          </span>
                          {message.subject && (
                            <Badge variant="secondary" className="text-xs">
                              {message.subject}
                            </Badge>
                          )}
                        </div>
                      )}
                      <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-12">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 mb-6">
                    <Brain className="h-8 w-8 text-primary" />
                  </div>
                  <h2 className="text-xl font-semibold text-foreground mb-2">
                    Welcome to AI Study Assistant
                  </h2>
                  <p className="text-muted-foreground text-center mb-8 max-w-md">
                    Ask me anything about Biology, Chemistry, Physics, or Anatomy. I'm here to
                    help you understand complex concepts and prepare for medical school.
                  </p>
                  
                  {/* Suggested Prompts */}
                  <div className="w-full max-w-2xl">
                    <p className="text-sm font-medium text-foreground mb-3 flex items-center gap-2">
                      <BookOpen className="h-4 w-4" />
                      Try asking:
                    </p>
                    <div className="grid grid-cols-1 gap-2">
                      {suggestedPrompts.map((prompt, index) => (
                        <button
                          key={index}
                          onClick={() => handlePromptClick(prompt)}
                          className="text-left p-3 rounded-md border border-border hover-elevate active-elevate-2 text-sm text-muted-foreground"
                          data-testid={`suggested-prompt-${index}`}
                        >
                          {prompt}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {sendMessageMutation.isPending && (
                <div className="flex justify-start">
                  <div className="max-w-[80%] rounded-lg px-4 py-3 bg-muted">
                    <div className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin text-primary" />
                      <span className="text-sm text-muted-foreground">Thinking...</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          {/* Input */}
          <div className="border-t border-border p-6">
            <div className="flex gap-3">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="Ask a question about premed subjects..."
                className="flex-1"
                disabled={sendMessageMutation.isPending}
                data-testid="input-message"
              />
              <Button
                onClick={handleSend}
                disabled={!input.trim() || sendMessageMutation.isPending}
                data-testid="button-send"
              >
                {sendMessageMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </div>
            {subject && (
              <p className="text-xs text-muted-foreground mt-2">
                Context: {subject}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
