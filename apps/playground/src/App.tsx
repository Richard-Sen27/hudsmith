import { Component, lazy, Suspense, type ComponentType, type ReactNode } from "react";

const groups = ["frames", "gauges", "reticles", "controls"];
const modules = import.meta.glob<{ default: ComponentType }>("./demos/*.tsx");

const demos = groups.map((name) => {
  const load = modules[`./demos/${name}.tsx`];
  return { name, Demo: load && lazy(load) };
});

export function App() {
  // ?demo=<group> shows a single group.
  const selected = new URLSearchParams(window.location.search).get("demo");
  const visible = demos.filter(({ name }) => !selected || name === selected);

  return (
    <>
      <nav>
        <a href="?">all</a>
        {groups.map((name) => (
          <a
            key={name}
            href={`?demo=${name}`}
            aria-current={name === selected ? "page" : undefined}
          >
            {name}
          </a>
        ))}
      </nav>
      <main>
        {visible.map(({ name, Demo }) => (
          <section key={name}>
            <h2>{name}</h2>
            {Demo ? (
              <DemoBoundary>
                <Suspense>
                  <Demo />
                </Suspense>
              </DemoBoundary>
            ) : (
              <p>No demo yet.</p>
            )}
          </section>
        ))}
        {visible.length === 0 && <p>There is no demo called {selected}.</p>}
      </main>
    </>
  );
}

/** Keeps one broken demo from taking down the others. */
class DemoBoundary extends Component<{ children: ReactNode }, { error: unknown }> {
  override state = { error: undefined as unknown };

  static getDerivedStateFromError(error: unknown) {
    return { error };
  }

  override render() {
    if (this.state.error === undefined) return this.props.children;
    return <p role="alert">This demo failed: {String(this.state.error)}</p>;
  }
}
