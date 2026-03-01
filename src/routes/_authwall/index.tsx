import { ScrollArea, ScrollBar } from '#/components/ui/scroll-area'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from '#/components/ui/sidebar'
import { CurrentUserSidebarFooter } from '#/features/sidebar/current-user-footer'
import { authenticatedFetch } from '#/server/session/authenticated-fetch'
import { queryOptions, useQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { MapIcon, RouteIcon } from 'lucide-react'

export const Route = createFileRoute('/_authwall/')({
  beforeLoad: async (c) => {
    await c.context.queryClient.ensureQueryData(query)
  },
  component: RouteComponent,
})

const f = createServerFn({ method: 'GET' }).handler(async () => {
  const r = await authenticatedFetch('/api/users/me')

  const j = await r.json()

  return j
})

const query = queryOptions({
  queryKey: ['users', 'me'],
  queryFn: () => f(),
  staleTime: 5 * 60,
})

function RouteComponent() {
  const { data, error } = useQuery(query)

  const menus = [
    {
      name: 'Maps',
      redirect: '/',
      icon: <MapIcon />
    }
  ]

  return (
    <SidebarProvider>
      <Sidebar variant='floating'>
        <SidebarHeader>
          <span className="text-accent-foreground text-sm items-center flex gap-2 p-2">
            <RouteIcon size={16} />
            Pathfinder
          </span>
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup>

          <SidebarMenu>

            {menus.map(m => (
              <SidebarMenuItem>
                <SidebarMenuButton>
                  {m.icon}
                  {m.name}
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}

          </SidebarMenu>
            </SidebarGroup>
        </SidebarContent>

        <SidebarFooter>
          <CurrentUserSidebarFooter />
        </SidebarFooter>
      </Sidebar>
      <main>MCA</main>
    </SidebarProvider>
  )
}
