export interface MenuItem {
  id: string;
  name: string;
  description: string;
  searchQuery?: string;
}

export interface MenuGroup {
  title: string;
  items: MenuItem[];
}

export interface MenuCategory {
  id: string;
  title: string;
  description: string;
  emoji?: string;
  groups: MenuGroup[];
}

export interface MenuData {
  categories: MenuCategory[];
}

export interface SelectedDish {
  item: MenuItem;
  category: MenuCategory;
  groupTitle?: string;
}