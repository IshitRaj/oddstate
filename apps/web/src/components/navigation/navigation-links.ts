export type NavSection = "explore" | "tools" | "guides";

export interface NavigationLink {
  id: NavSection;
  title: string;
  href: string;
  external: boolean;
}

export const navigationLinks: readonly NavigationLink[] = [
  { id: "explore", title: "Explore", href: "/explore", external: false },
  { id: "tools", title: "Tools", href: "/tools", external: false },
  { id: "guides", title: "Guides", href: "/guides", external: false },
];
