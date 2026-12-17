export default function Home() {
  return (
    <main className="p-10">
      <h1 className="text-4xl font-bold">Waste pickup at your door</h1>
      <p className="mt-3">Theme test page.</p>
      <div className="mt-6 flex gap-3">
        <button className="btn btn-primary">Request Waste Pickup</button>
        <button className="btn btn-accent">Explore Services</button>
      </div>
    </main>
  );
}
