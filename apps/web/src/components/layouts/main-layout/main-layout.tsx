import { ModeToggle, BrandIcon, BrandName, buttonVariants } from '@evovocab/ui';
import { isProduction } from '@evovocab/shared-utils';
import { Link, useMatchRoute } from '@tanstack/react-router';
import { cn } from 'cn';

type MainLayoutProps = {
  children?: React.ReactNode;
};

const MainLayout = ({ children }: MainLayoutProps) => {
  const matchRoute = useMatchRoute();

  const showRegister = !matchRoute({ to: '/register' });

  return (
    <div className="bg-background container mx-auto grid w-full max-w-360 min-w-[320px] grid-rows-[56px_1fr] sm:grid-rows-[96px_1fr]">
      <header className="border-border bg-background/95 sticky top-0 z-10 flex h-full w-full items-center justify-between border-b px-4 sm:px-8 lg:px-28">
        <div className="flex items-center">
          <Link className="flex items-center gap-2" to="/">
            <BrandIcon className="h-6 w-auto sm:h-7 lg:h-8" />
            <BrandName className="hidden w-auto sm:block sm:h-7 lg:h-8" />
          </Link>

          <Link
            to="/playground"
            className={cn(
              'sm:h-10 sm:px-3 sm:text-sm lg:h-11 lg:px-8 lg:text-base',
              buttonVariants({ size: 'sm', variant: 'link' }),
              {
                hidden: isProduction(import.meta.env),
              },
            )}
          >
            Playground
          </Link>
          <Link
            to="/test"
            className={cn(
              buttonVariants({ size: 'sm', variant: 'link' }),
              'sm:inline-flex sm:h-10 sm:px-3 sm:text-sm lg:h-11 lg:px-8 lg:text-base',
            )}
          >
            Thử nghiệm
          </Link>
        </div>

        <div className="flex items-center gap-2">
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
      <main className="grid grid-cols-4 gap-4 px-4 sm:grid-cols-6 sm:gap-8 sm:px-8 lg:grid-cols-12 lg:gap-8 lg:px-28">
        {children}
      </main>
    </div>
  );
};

export { MainLayout };
