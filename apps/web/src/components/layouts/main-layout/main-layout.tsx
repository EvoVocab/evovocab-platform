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
import { Link, useMatchRoute } from '@tanstack/react-router';
import { Menu } from 'lucide-react';

type MainLayoutProps = {
  children?: React.ReactNode;
};

const MainLayout = ({ children }: MainLayoutProps) => {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const { isMobile } = useBreakpoint();
  const matchRoute = useMatchRoute();

  const showRegister = !matchRoute({ to: '/register' });
  const isProduction_ = isProduction(import.meta.env);

  const isSheetOpen = isMobile && isMenuOpen;

  const handleOpenChange = (open: boolean) => {
    if (isMobile) {
      setIsMenuOpen(open);
    }
  };

  return (
    <div className="bg-background mx-auto grid min-h-dvh w-full max-w-360 min-w-80 grid-rows-[56px_1fr] sm:grid-rows-[96px_1fr]">
      <header className="border-border bg-background/95 sticky top-0 z-10 flex h-full w-full min-w-0 items-center justify-between border-b px-4 sm:px-8 lg:px-28">
        <div className="flex min-w-0 items-center gap-2 sm:gap-0">
          <Sheet open={isSheetOpen} onOpenChange={handleOpenChange}>
            <SheetTrigger>
              <Button
                aria-label="Mở menu điều hướng"
                className="sm:hidden"
                size="icon-sm"
                variant="ghost"
              >
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>

            <SheetContent className="flex w-72 flex-col justify-between" side="left">
              <div>
                <SheetHeader className="border-border border-b pb-4 text-left">
                  <SheetTitle className="flex items-center gap-2">
                    <BrandIcon className="h-6 w-auto" />
                    <BrandName className="h-6 w-auto" />
                  </SheetTitle>
                </SheetHeader>

                <nav className="mt-4 flex flex-col gap-1 px-2">
                  {!isProduction_ && (
                    <SheetClose>
                      <Link
                        className={cn(buttonVariants({ variant: 'ghost' }), 'w-full')}
                        to="/playground"
                      >
                        Playground
                      </Link>
                    </SheetClose>
                  )}

                  <SheetClose>
                    <Link className={cn(buttonVariants({ variant: 'ghost' }), 'w-full')} to="/test">
                      Thử nghiệm
                    </Link>
                  </SheetClose>
                </nav>
              </div>

              {showRegister && (
                <SheetClose className="border-border border-t p-2">
                  <Link className={cn(buttonVariants(), 'w-full')} to="/register">
                    Đăng ký
                  </Link>
                </SheetClose>
              )}
            </SheetContent>
          </Sheet>

          {/* Logo */}
          <Link className="flex shrink-0 items-center gap-2" to="/">
            <BrandIcon className="h-6 w-auto sm:h-7 lg:h-8" />
            <BrandName className="hidden w-auto sm:block sm:h-7 lg:h-8" />
          </Link>

          <nav className="hidden items-center sm:flex">
            {!isProduction_ && (
              <Link
                to="/playground"
                className={cn(
                  'sm:h-10 sm:px-3 sm:text-sm lg:h-11 lg:px-8 lg:text-base',
                  buttonVariants({ size: 'sm', variant: 'link' }),
                )}
              >
                Playground
              </Link>
            )}
            <Link
              to="/test"
              className={cn(
                buttonVariants({ size: 'sm', variant: 'link' }),
                'sm:inline-flex sm:h-10 sm:px-3 sm:text-sm lg:h-11 lg:px-8 lg:text-base',
              )}
            >
              Thử nghiệm
            </Link>
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {showRegister && (
            <Link
              to="/register"
              className={cn(
                buttonVariants({ size: 'sm' }),
                'sm:inline-flex sm:h-10 sm:px-3 sm:text-sm lg:h-11 lg:px-8 lg:text-base',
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
