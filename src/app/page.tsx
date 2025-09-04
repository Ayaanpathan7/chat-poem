import PoemGeneratorPage from '@/components/poem-generator-page';

const Logo = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 256 256"
    aria-hidden="true"
    {...props}
  >
    <path
      fill="hsl(var(--primary))"
      d="M156.46 228.66a8 8 0 0 1-8.52-1.24L26.6 116.89a8 8 0 0 1-1.24-8.52l48.44-106.56a8 8 0 0 1 14.28 6.48L40.24 110.8l114.74 99.8a8 8 0 0 1-1.24 8.52l-1.74 2.15a8 8 0 0 1-1.73.91l-1.32.48Z"
    />
    <path
      fill="hsl(var(--primary))"
      d="M232.84 57.38c-17.3-13.3-60.5-25.32-83.17 19.14-4.88 9.57-4.88 24.3 2.15 32.55s19.8 8.68 31.8 8.68c17.65 0 45.42-7.23 45.42-26.65a23.49 23.49 0 0 0-1.89-9.14Z"
    />
  </svg>
);


export default function Home() {
  return (
    <div className="flex flex-col min-h-dvh bg-background font-body text-foreground">
      <header className="py-4 px-4 sm:px-6 lg:px-8 border-b bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto flex items-center gap-3">
          <Logo className="h-8 w-8" />
          <h1 className="text-3xl font-headline font-bold text-primary">
            PoemAI
          </h1>
          <p className="text-muted-foreground mt-1.5 hidden sm:block font-sans">
            Crafting verses from visuals.
          </p>
        </div>
      </header>
      <main className="flex-1">
        <PoemGeneratorPage />
      </main>
    </div>
  );
}
