import { Home, BookOpen, LineChart, MessageSquare, Beaker, Atom, Dna, User } from "lucide-react";
import { Link, useLocation } from "wouter";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";

const mainItems = [
  { title: "Dashboard", url: "/", icon: Home, testId: "link-dashboard" },
  { title: "Courses", url: "/courses", icon: BookOpen, testId: "link-courses" },
  { title: "Progress", url: "/progress", icon: LineChart, testId: "link-progress" },
  { title: "AI Assistant", url: "/chat", icon: MessageSquare, testId: "link-chat" },
];

const subjects = [
  { title: "Biology", url: "/courses?subject=Biology", icon: Dna, testId: "link-biology" },
  { title: "Chemistry", url: "/courses?subject=Chemistry", icon: Beaker, testId: "link-chemistry" },
  { title: "Physics", url: "/courses?subject=Physics", icon: Atom, testId: "link-physics" },
  { title: "Anatomy", url: "/courses?subject=Anatomy", icon: User, testId: "link-anatomy" },
];

export function AppSidebar() {
  const [location] = useLocation();

  return (
    <Sidebar>
      <SidebarHeader className="p-6 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Dna className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-sidebar-foreground">PreMed Journey</h2>
            <p className="text-xs text-muted-foreground">Your path to medical school</p>
          </div>
        </div>
      </SidebarHeader>
      
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Main Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={location === item.url}
                    data-testid={item.testId}
                  >
                    <Link href={item.url}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Subjects</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {subjects.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    data-testid={item.testId}
                  >
                    <Link href={item.url}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4 border-t border-sidebar-border">
        <div className="text-xs text-muted-foreground">
          © 2025 PreMed Journey
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
