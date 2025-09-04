import ChatPage from '@/components/chat-page';

export default function Home() {
  return (
    <div className="flex flex-col min-h-dvh bg-background text-foreground">
      <header className="py-4 px-4 sm:px-6 lg:px-8 border-b bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto flex items-center gap-3">
          <h1 className="text-3xl font-bold text-primary">
            ChatBot
          </h1>
        </div>
      </header>
      <main className="flex-1">
        <ChatPage />
      </main>
    </div>
  );
}
