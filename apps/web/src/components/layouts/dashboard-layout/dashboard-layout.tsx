import * as React from 'react';
import {
  ModeToggle,
  BrandIcon,
  BrandName,
  Button,
  buttonVariants,
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
  useBreakpoint,
  cn,
} from '@evovocab/ui';
import { Link, linkOptions, useRouter } from '@tanstack/react-router';
import { Menu, Sparkles, Notebook, FolderSearch } from 'lucide-react';
import { UserProfileDropdown } from './user-profile-dropdown';
import { useAuthStore } from '@evovocab/store';
import { useGetMe } from '@/features/user/hooks/use-get-me';

type DashboardLayoutProps = {
  children?: React.ReactNode;
};

const PRIMARY_NAV_ITEMS = linkOptions([
  {
    label: 'Tra cứu từ vựng',
    to: '/dashboard/vocab-lookup',
    icon: FolderSearch,
    activeOptions: { exact: true },
  },
  {
    label: 'Sổ tay',
    to: '/dashboard/notebook',
    icon: Notebook,
  },
  {
    label: 'Phiên ôn tập',
    to: '/dashboard/session-study',
    icon: Sparkles,
  },
]);

const SECONDARY_NAV_ITEMS = linkOptions([]);

const REVIEW_CTA_LINK = linkOptions({
  to: '..',
});

// eslint-disable-next-line @typescript-eslint/no-redundant-type-constituents
type NavItem = (typeof PRIMARY_NAV_ITEMS)[number] | (typeof SECONDARY_NAV_ITEMS)[number];

const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const { isMobile } = useBreakpoint();
  const { data: me } = useGetMe({});
  const clearAccessToken = useAuthStore((state) => state.clearAccessToken);
  const router = useRouter();

  React.useEffect(() => {
    if (!isMobile) {
      setIsMenuOpen(false);
    }
  }, [isMobile]);

  const renderNavLinks = (items: ReadonlyArray<NavItem>, closeOnSelect = false) =>
    items.map((item) => {
      const { icon: Icon, label, ...linkProps } = item;
      const itemKey = `${item.to}-${item.label}`;

      const linkElement = (
        <Link
          key={itemKey}
          {...linkProps}
          className={cn(
            buttonVariants({ variant: 'ghost', size: 'sm' }),
            'text-muted-foreground hover:text-foreground h-10 w-full justify-start gap-3 px-3',
            'data-[status=active]:bg-accent data-[status=active]:text-accent-foreground data-[status=active]:font-medium',
          )}
        >
          <Icon className="size-4 shrink-0" />
          <span className="truncate">{label}</span>
        </Link>
      );
      if (closeOnSelect) {
        return <SheetClose key={itemKey} nativeButton={false} render={linkElement} />;
      }

      return linkElement;
    });

  const handleLogout = () => {
    clearAccessToken();
    void router.navigate({
      to: '/login',
      replace: true,
    });
  };

  return (
    <div className="bg-background mx-auto grid min-h-dvh w-full max-w-360 min-w-80 grid-rows-[56px_1fr] lg:grid-cols-[260px_1fr] lg:grid-rows-[64px_1fr]">
      <aside className="border-border bg-background hidden lg:sticky lg:top-0 lg:row-span-2 lg:flex lg:h-dvh lg:flex-col lg:justify-between lg:border-r">
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="border-border flex h-16 shrink-0 items-center border-b px-6">
            <Link className="flex shrink-0 items-center gap-2.5" to="/dashboard">
              <BrandIcon className="h-7 w-auto" />
              <BrandName className="h-7 w-auto" />
            </Link>
          </div>

          <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-4">
            <nav aria-label="Điều hướng chính" className="flex flex-col gap-1">
              {renderNavLinks(PRIMARY_NAV_ITEMS)}
            </nav>
          </div>
        </div>

        <div className="border-border flex shrink-0 flex-col gap-2 border-t p-3">
          <Link {...REVIEW_CTA_LINK} className={cn(buttonVariants({ size: 'sm' }), 'h-10 w-full')}>
            <Sparkles className="size-4" />
            <span>Bắt đầu ôn tập</span>
          </Link>
        </div>
      </aside>

      <header className="border-border bg-background/95 sticky top-0 z-10 flex h-full w-full min-w-0 items-center justify-between border-b px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
            <SheetTrigger
              render={
                <Button
                  aria-label="Mở menu điều hướng"
                  className="lg:hidden"
                  size="icon-sm"
                  variant="ghost"
                >
                  <Menu className="size-5" />
                </Button>
              }
            />

            <SheetContent className="flex w-72 flex-col justify-between p-0" side="left">
              <div className="flex flex-col">
                <SheetHeader className="border-border border-b px-5 py-4 text-left">
                  <SheetTitle className="flex items-center gap-2">
                    <BrandIcon className="h-6 w-auto" />
                    <BrandName className="h-6 w-auto" />
                  </SheetTitle>
                </SheetHeader>

                <div className="flex flex-col gap-4 p-3">
                  <nav aria-label="Điều hướng di động" className="flex flex-col gap-1">
                    {renderNavLinks(PRIMARY_NAV_ITEMS, true)}
                  </nav>

                  {SECONDARY_NAV_ITEMS.length > 0 && (
                    <div className="border-border flex flex-col gap-1 border-t pt-3">
                      {renderNavLinks(SECONDARY_NAV_ITEMS, true)}
                    </div>
                  )}
                </div>
              </div>

              <div className="border-border flex flex-col gap-2 border-t p-3">
                <SheetClose
                  nativeButton={false}
                  render={
                    <Link
                      {...REVIEW_CTA_LINK}
                      className={cn(buttonVariants({ size: 'sm' }), 'h-10 w-full')}
                    />
                  }
                >
                  <Sparkles className="size-4" />
                  <span>Bắt đầu ôn tập</span>
                </SheetClose>
              </div>
            </SheetContent>
          </Sheet>

          <Link className="flex shrink-0 items-center gap-2 lg:hidden" to="/dashboard">
            <BrandIcon className="h-6 w-auto sm:h-7" />
            <BrandName className="hidden w-auto sm:block sm:h-7" />
          </Link>

          <span className="bg-border hidden h-5 w-px sm:block lg:hidden" />
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          <ModeToggle />
          <span aria-hidden="true" className="bg-border h-5 w-px" />
          <UserProfileDropdown
            user={{
              email: me?.email || 'john.doe@gmail.com',
              name: me?.fullname || 'John Doe',
            }}
            onLogout={() => {
              handleLogout();
            }}
          />
        </div>
      </header>

      <main className="min-w-0 p-4 sm:p-6 lg:p-8">
        <div className="grid min-w-0 grid-cols-4 gap-4 sm:grid-cols-6 sm:gap-6 lg:grid-cols-12">
          {children}
        </div>
      </main>
    </div>
  );
};

export { DashboardLayout };
