import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import menuData from "./data/menu.json";
import type { MenuCategory, MenuItem, SelectedDish } from "./types/menu";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { CategoryNav } from "./components/CategoryNav";
import { MenuSection } from "./components/MenuSection";
import { DishDrawer } from "./components/DishDrawer";
import { ActionBar } from "./components/ActionBar";
import { Footer } from "./components/Footer";

const categories = menuData.categories as MenuCategory[];

function dishMatches(
  item: MenuItem,
  category: MenuCategory,
  groupTitle: string,
  query: string
): boolean {
  const haystack = [item.name, item.description, item.searchQuery, category.title, groupTitle]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return haystack.includes(query);
}

export default function App() {
  const [activeId, setActiveId] = useState(categories[0]?.id ?? "");
  const [selectedDish, setSelectedDish] = useState<SelectedDish | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});
  const observerRef = useRef<IntersectionObserver | null>(null);
  const pendingScroll = useRef<string | null>(null);

  const normalizedQuery = query.trim().toLowerCase();
  const visibleCategories = useMemo(() => {
    if (!normalizedQuery) return categories;
    return categories
      .map((category) => ({
        ...category,
        groups: category.groups
          .map((group) => ({
            ...group,
            items: group.items.filter((item) =>
              dishMatches(item, category, group.title, normalizedQuery)
            ),
          }))
          .filter((group) => group.items.length > 0),
      }))
      .filter((category) => category.groups.length > 0);
  }, [normalizedQuery]);

  const setSectionRef = useCallback(
    (id: string) => (el: HTMLElement | null) => {
      sectionRefs.current[id] = el;
    },
    []
  );

  useEffect(() => {
    observerRef.current?.disconnect();
    observerRef.current = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        const top = visible[0];
        if (top?.target.id) {
          const id = top.target.id.replace("category-", "");
          setActiveId(id);
        }
      },
      { rootMargin: "-40% 0px -45% 0px", threshold: [0, 0.25, 0.5] }
    );

    for (const cat of visibleCategories) {
      const el = sectionRefs.current[cat.id];
      if (el) observerRef.current.observe(el);
    }

    if (!normalizedQuery && pendingScroll.current) {
      const id = pendingScroll.current;
      pendingScroll.current = null;
      sectionRefs.current[id]?.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    return () => observerRef.current?.disconnect();
  }, [normalizedQuery, visibleCategories]);

  const scrollToCategory = (id: string) => {
    setActiveId(id);
    if (normalizedQuery) {
      pendingScroll.current = id;
      setQuery("");
      return;
    }
    sectionRefs.current[id]?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const toggleSearch = () => {
    setSearchOpen((open) => {
      if (open) setQuery("");
      return !open;
    });
  };

  const onSelectDish = (dish: SelectedDish) => {
    setSelectedDish(dish);
    setDrawerOpen(true);
  };

  return (
    <div className="min-h-screen">
      <Header />
      <Hero />
      <CategoryNav
        categories={categories}
        activeId={activeId}
        onSelect={scrollToCategory}
        searchOpen={searchOpen}
        onToggleSearch={toggleSearch}
        query={query}
        onQueryChange={setQuery}
      />
      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        {visibleCategories.length === 0 && (
          <p className="py-16 text-center text-sm text-choco-600">
            No dishes match “{query.trim()}”.
          </p>
        )}
        {visibleCategories.map((category) => (
          <MenuSection
            key={category.id}
            category={category}
            sectionRef={setSectionRef(category.id)}
            onSelectDish={onSelectDish}
          />
        ))}
      </main>
      <Footer />
      <ActionBar variant="fixed" />
      <DishDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        dish={selectedDish}
      />
    </div>
  );
}