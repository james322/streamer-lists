import { ArrowLeftFromLine, ArrowRightFromLine } from 'lucide-react'
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarProvider,
  SidebarRail,
  useSidebar,
} from '@/components/ui/sidebar'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function SidebarToggle() {
  const { toggleSidebar, open } = useSidebar()

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleSidebar}
      className="shrink-0"
    >
      {open ? (
        <ArrowRightFromLine className="size-4" />
      ) : (
        <ArrowLeftFromLine className="size-4" />
      )}
    </Button>
  )
}

interface StreamerSidebarProps {
  children: React.ReactNode
  defaultOpen?: boolean
  className?: string
  contentClassName?: string
  topOffset?: number
}

export function StreamerSidebar({
  children,
  defaultOpen = true,
  className,
  contentClassName,
  topOffset = 64,
}: StreamerSidebarProps) {
  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <div
        className={cn('flex h-[calc(100vh-64px)] w-full relative', className)}
      >
        {children}

        <Sidebar
          side="right"
          variant="sidebar"
          collapsible="icon"
          topOffset={topOffset}
          className="z-30"
        >
          <SidebarHeader>
            <div className="py-3">
              <SidebarToggle />
            </div>
          </SidebarHeader>

          <SidebarContent
            className={cn(
              'group-data-[collapsible=icon]:hidden',
              contentClassName,
            )}
          >
            {children}
          </SidebarContent>

          <SidebarRail />
        </Sidebar>
      </div>
    </SidebarProvider>
  )
}

interface StreamerSidebarLayoutProps {
  mainContent: React.ReactNode
  sidebarContent: React.ReactNode
  defaultOpen?: boolean
  className?: string
  sidebarContentClassName?: string
  topOffset?: number
}

export function StreamerSidebarLayout({
  mainContent,
  sidebarContent,
  defaultOpen = true,
  className,
  sidebarContentClassName,
  topOffset = 64,
}: StreamerSidebarLayoutProps) {
  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <div
        className={cn('flex h-[calc(100vh-64px)] w-full relative', className)}
      >
        {mainContent}

        <Sidebar
          side="right"
          variant="sidebar"
          collapsible="icon"
          topOffset={topOffset}
          className="z-30"
        >
          <SidebarHeader>
            <div className="py-3">
              <SidebarToggle />
            </div>
          </SidebarHeader>

          <SidebarContent
            className={cn(
              'group-data-[collapsible=icon]:hidden',
              sidebarContentClassName,
            )}
          >
            {sidebarContent}
          </SidebarContent>

          <SidebarRail />
        </Sidebar>
      </div>
    </SidebarProvider>
  )
}
