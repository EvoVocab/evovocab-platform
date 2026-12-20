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
import { isProduction } from '@evovocab/shared-utils';
import { Link, linkOptions, useMatchRoute } from '@tanstack/react-router';
import { Menu } from 'lucide-react';

type MainLayoutProps = {
  children?: React.ReactNode;
};

const ALL_NAV_ITEMS = linkOptions([
  { to: '/playground', label: 'Playground' },
  { to: '/test', label: 'Thử nghiệm' },
]);

const MainLayout = ({ children }: MainLayoutProps) => {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const { isMobile } = useBreakpoint();
  const matchRoute = useMatchRoute();

  const showRegister = !matchRoute({ to: '/register' });
  const showLogin = !matchRoute({ to: '/login' });
  const isProduction_ = isProduction(import.meta.env);

  const navItems = React.useMemo(
    () => ALL_NAV_ITEMS.filter((item) => !(isProduction_ && item.to === '/playground')),
    [isProduction_],
  );

  const isSheetOpen = isMobile && isMenuOpen;

  const handleOpenChange = (open: boolean) => {
    if (isMobile) {
      setIsMenuOpen(open);
    }
  };

  return (
    <div className="bg-background mx-auto grid min-h-dvh w-full max-w-360 min-w-80 grid-rows-[56px_1fr] sm:grid-rows-[64px_1fr]">
      <header className="border-border bg-background/95 sticky top-0 z-20 flex h-full w-full min-w-0 items-center justify-between gap-4 border-b px-4 backdrop-blur-md sm:px-8 lg:px-28">
        {/* Left: Mobile/Small-screen trigger + Logo + Tablet/Desktop nav */}
        <div className="flex min-w-0 items-center gap-2 md:gap-6 lg:gap-8">
          <Sheet open={isSheetOpen} onOpenChange={handleOpenChange}>
            <SheetTrigger
              render={
                <Button
                  aria-label="Mở menu điều hướng"
                  className="md:hidden"
                  size="icon-sm"
                  variant="ghost"
                >
                  <Menu className="size-5" />
                </Button>
              }
            />

            <SheetContent className="flex w-72 flex-col justify-between p-0" side="left">
              <div>
                <SheetHeader className="border-border border-b px-4 py-3.5 text-left">
                  <SheetTitle className="flex items-center gap-2">
                    <BrandIcon className="h-6 w-auto" />
                    <BrandName className="h-6 w-auto" />
                  </SheetTitle>
                </SheetHeader>

                <nav aria-label="Điều hướng di động" className="flex flex-col gap-1 p-3">
                  {navItems.map((item) => (
                    <SheetClose key={item.to}>
                      <Link
                        to={item.to}
                        activeProps={{
                          className: 'bg-accent text-accent-foreground font-semibold',
                        }}
                        className={cn(
                          buttonVariants({ variant: 'ghost', size: 'sm' }),
                          'h-10 w-full justify-start px-3 text-sm',
                        )}
                      >
                        {item.label}
                      </Link>
                    </SheetClose>
                  ))}
                </nav>
              </div>

              {(showRegister || showLogin) && (
                <div className="border-border flex flex-col gap-2 border-t p-3">
                  {showRegister && (
                    <SheetClose>
                      <Link
                        className={cn(buttonVariants({ size: 'sm' }), 'h-10 w-full')}
                        to="/register"
                      >
                        Đăng ký
                      </Link>
                    </SheetClose>
                  )}

                  {showLogin && (
                    <SheetClose>
                      <Link
                        to="/login"
                        className={cn(
                          buttonVariants({ size: 'sm', variant: 'outline' }),
                          'h-10 w-full',
                        )}
                      >
                        Đăng nhập
                      </Link>
                    </SheetClose>
                  )}
                </div>
              )}
            </SheetContent>
          </Sheet>

          {/* Logo */}
          <Link className="flex shrink-0 items-center gap-2" to="/">
            <BrandIcon className="h-6 w-auto sm:h-7" />
            <BrandName className="hidden h-6 w-auto min-[380px]:block sm:h-7" />
          </Link>

          {/* Tablet & Desktop Navigation (>= 768px) */}
          <nav aria-label="Điều hướng chính" className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeProps={{
                  className: 'bg-accent/70 text-foreground font-semibold',
                }}
                className={cn(
                  buttonVariants({ size: 'sm', variant: 'ghost' }),
                  'text-muted-foreground hover:text-foreground h-9 px-3.5 text-sm font-medium',
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Right: Auth actions + Theme toggle */}
        <div className="flex shrink-0 items-center gap-2">
          {showLogin && (
            <Link
              to="/login"
              className={cn(
                buttonVariants({ size: 'sm', variant: 'outline' }),
                'hidden h-9 px-4 text-sm md:inline-flex',
              )}
            >
              Đăng nhập
            </Link>
          )}

          {showRegister && (
            <Link
              to="/register"
              className={cn(
                buttonVariants({ size: 'sm' }),
                'hidden h-9 px-4 text-sm md:inline-flex',
              )}
            >
              Đăng ký
            </Link>
          )}

          <ModeToggle />
        </div>
      </header>

      <main className="grid min-w-0 grid-cols-4 gap-4 px-4 sm:grid-cols-6 sm:gap-8 sm:px-8 lg:grid-cols-12 lg:gap-8 lg:px-28">
        {children}
      </main>
    </div>
  );
};

export { MainLayout };
