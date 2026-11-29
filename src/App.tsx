import { useCallback, useEffect, useRef, useState } from "react";
import menuData from "./data/menu.json";
import type { MenuCategory, SelectedDish } from "./types/menu";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { CategoryNav } from "./components/CategoryNav";
import { MenuSection } from "./components/MenuSection";
import { DishDrawer } from "./components/DishDrawer";
import { ActionBar } from "./components/ActionBar";
import { Footer } from "./components/Footer";

const categories = menuData.categories as MenuCategory[];

export default function App() {
  const [activeId, setActiveId] = useState(categories[0]?.id ?? "");
  const [selectedDish, setSelectedDish] = useState<SelectedDish | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});
  const observerRef = useRef<IntersectionObserver | null>(null);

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

    for (const cat of categories) {
      const el = sectionRefs.current[cat.id];
      if (el) observerRef.current.observe(el);
    }

    return () => observerRef.current?.disconnect();
  }, []);

  const scrollToCategory = (id: string) => {
    setActiveId(id);
    sectionRefs.current[id]?.scrollIntoView({ behavior: "smooth", block: "start" });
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
      />
      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        {categories.map((category) => (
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