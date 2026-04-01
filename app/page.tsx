import FightingGame from '@/components/FightingGame';

export default function Home() {
  return (
    <main className="fixed inset-0 bg-black overflow-hidden flex flex-col items-center justify-center">
      <FightingGame />
    </main>
  );
}
