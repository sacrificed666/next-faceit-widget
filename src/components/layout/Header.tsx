export default function Header() {
  return (
    <header
      className="sticky top-0 w-full z-10 border-b border-white/[0.04] backdrop-blur-2xl"
      role="banner"
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:p-2 focus:bg-primary focus:text-white focus:rounded"
      >
        Skip to content
      </a>
      <nav
        className="max-w-400 w-full mx-auto px-3 md:px-5 h-11 flex items-center gap-2.5"
        aria-label="Main navigation"
      >
        <img src="/faceit/faceit.svg" alt="" className="size-6 rounded-md" aria-hidden="true" />
        <span className="text-sm font-semibold text-white/80 tracking-tight">
          <span className="hidden sm:inline">FACEIT </span>Widget
        </span>
        <div id="header-actions" className="ml-auto flex items-center gap-2" />
      </nav>
    </header>
  );
}
