export default function Footer() {
  return (
    <footer className="w-full border-t border-white/[0.03] backdrop-blur-2xl" role="contentinfo">
      <div className="max-w-400 w-full mx-auto px-3 md:px-5 h-10 flex items-center justify-between text-[11px] text-text-dim">
        <small>&copy; {new Date().getFullYear()} Illia Movchko</small>
        <small>Powered by FACEIT Data API</small>
      </div>
    </footer>
  );
}
