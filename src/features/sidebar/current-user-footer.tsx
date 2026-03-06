import {
  ChevronsUpDownIcon,
  LogOutIcon,
  PencilIcon,
  TrashIcon,
} from 'lucide-react'
import { useState } from 'react'

import { DeleteAccountDialog } from './delete-account-dialog'
import { LogoutDialog } from './logout-dialog'
import { UpdateProfileDialog } from './update-account-dialog'

import { Avatar, AvatarFallback } from '#/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '#/components/ui/dropdown-menu'
import { Separator } from '#/components/ui/separator'
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '#/components/ui/sidebar'

type CurrentDialog = null | 'update-profile' | 'logout' | 'delete-account'

export function CurrentUserSidebarFooter() {
  const { isMobile } = useSidebar()

  const [currentDialog, setCurrentDialog] = useState<CurrentDialog>(null)

  const closeDialogs = () => setCurrentDialog(null)

  return (
    <>
      <SidebarMenu>
        <SidebarMenuItem>
          <DropdownMenu>
            <DropdownMenuTrigger render={<SidebarMenuButton size={'lg'} />}>
              <Avatar>
                <AvatarFallback>MA</AvatarFallback>
              </Avatar>

              <span>maddock</span>

              <ChevronsUpDownIcon className="text-muted-foreground ml-auto" />
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" side={isMobile ? 'top' : 'right'}>
              <DropdownMenuGroup>
                <DropdownMenuLabel>Profile</DropdownMenuLabel>

                <DropdownMenuItem
                  onClick={() => setCurrentDialog('update-profile')}
                >
                  <PencilIcon />
                  Update your profile
                </DropdownMenuItem>
              </DropdownMenuGroup>

              <DropdownMenuSeparator />

              <DropdownMenuGroup>
                <DropdownMenuLabel>Account</DropdownMenuLabel>

                <DropdownMenuItem
                  className={'text-destructive'}
                  onClick={() => setCurrentDialog('logout')}
                >
                  <LogOutIcon />
                  Log out
                </DropdownMenuItem>
                <DropdownMenuItem
                  className={'text-destructive'}
                  onClick={() => setCurrentDialog('delete-account')}
                >
                  <TrashIcon />
                  Delete your account
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarMenuItem>
      </SidebarMenu>

      <UpdateProfileDialog
        open={currentDialog === 'update-profile'}
        onOpenChange={(open) => !open && closeDialogs()}
      />
      <LogoutDialog
        open={currentDialog === 'logout'}
        onOpenChange={(open) => !open && closeDialogs()}
      />
      <DeleteAccountDialog
        open={currentDialog === 'delete-account'}
        onOpenChange={(open) => !open && closeDialogs()}
      />
    </>
  )
}
