import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuBadge,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarProvider,
    SidebarRail,
    SidebarTrigger,
} from '#/components/ui/sidebar'
import { CurrentUserSidebarFooter } from '#/features/sidebar/current-user-footer'
import { authenticatedFetch } from '#/server/session/authenticated-fetch'
import { queryOptions, useQuery } from '@tanstack/react-query'
import { createFileRoute, Link, Outlet, useMatchRoute } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import {
    ChartLineIcon,
    CircleIcon,
    CpuIcon,
    FileCodeIcon,
    MapIcon,
    RouteIcon,
} from 'lucide-react'

export const Route = createFileRoute('/_authwall/_sidebar')({
    beforeLoad: async (c) => {
        await c.context.queryClient.ensureQueryData(query)
    },
    component: SidebarLayout,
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

function SidebarLayout() {
    const { data, error } = useQuery(query)
    const matchRoute = useMatchRoute()

    const groups = [
        {
            name: 'Pathfinder',
            menus: [
                {
                    name: 'Maps',
                    redirect: '/maps',
                    icon: <MapIcon />,
                },
                {
                    name: 'Algorithm registry',
                    redirect: '/algorithms',
                    icon: <FileCodeIcon />,
                },
            ],
        },
        {
            name: 'Server',
            menus: [
                {
                    name: 'Processing queue',
                    redirect: '/processing-queue',
                    icon: <CpuIcon />,
                },
                {
                    name: 'Server statistics',
                    redirect: '/server-stats',
                    icon: <ChartLineIcon />,
                },
            ],
        },
    ]

    return (
        <SidebarProvider>
            <Sidebar variant="floating">
                <SidebarHeader>
                    <span className="text-accent-foreground text-sm items-center flex gap-2 p-2">
                        <RouteIcon size={16} />
                        Pathfinder
                    </span>
                </SidebarHeader>

                <SidebarContent>
                    {groups.map((group, groupIndex) => (
                        <SidebarGroup key={`group-${groupIndex}`}>
                            <SidebarGroupLabel>{group.name}</SidebarGroupLabel>
                            <SidebarGroupContent>
                                {group.menus.map((menu, menuIndex) => {
                                    const isActive = !!matchRoute({ to: menu.redirect, fuzzy: true })

                                    return (
                                        <SidebarMenuItem key={`menu-${menuIndex}`}>
                                            <SidebarMenuButton
                                                isActive={isActive}
                                                render={<Link to={menu.redirect} />}
                                            >
                                                {menu.icon}
                                                {menu.name}
                                            </SidebarMenuButton>

                                            {isActive && (
                                                <SidebarMenuBadge>
                                                    <CircleIcon size={8} className="fill-current" />
                                                </SidebarMenuBadge>
                                            )}
                                        </SidebarMenuItem>
                                    )
                                })}
                            </SidebarGroupContent>
                        </SidebarGroup>
                    ))}
                </SidebarContent>

                <SidebarFooter>
                    <CurrentUserSidebarFooter />
                </SidebarFooter>
            </Sidebar>
            <main className="flex-1">
                <Outlet />
            </main>
        </SidebarProvider>
    )
}
