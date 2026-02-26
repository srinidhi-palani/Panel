import AppsLauncher from "@/components/AppsLauncher";

export default function Home() {
  return (
    <main className="min-h-screen bg-purple-200">
      <div className="flex justify-end p-4">
        <AppsLauncher />
      </div>
    </main>
  );
}
