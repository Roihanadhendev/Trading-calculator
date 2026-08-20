export default function BackgroundOrbs() {
  return (
    <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none -z-10">
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-600/10 blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[30%] h-[40%] rounded-full bg-emerald-600/10 blur-[120px]" />
      <div className="absolute top-[30%] right-[20%] w-[20%] h-[30%] rounded-full bg-amber-600/[0.06] blur-[120px]" />
    </div>
  );
}