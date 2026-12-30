'use client';

import { useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import { motion, AnimatePresence } from 'framer-motion';
import { Moon, Sun, Menu, X, ArrowUpRight } from 'lucide-react';
import { Button } from './ui/button';
import { Logo } from './ui/logo';
import { cn } from '@/lib/utils';

const menuItems = [
  { name: 'Work', href: '/projects' },
  { name: 'About', href: '/about' },
  { name: 'Journal', href: '/blog' },
];

const subscribe = () => () => {};

export default function Navigation() {
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const theme = mounted ? resolvedTheme : 'light';
  const [isOpen, setIsOpen] = useState(false);

  const linkClass = (href: string) =>
    cn(
      'font-display text-sm font-semibold uppercase tracking-[0.18em] transition-colors hover:text-primary',
      pathname === href || (href !== '/' && pathname?.startsWith(href)) ? 'text-primary' : 'text-foreground/80'
    );

  return (
    <nav className="fixed inset-x-0 top-0 z-50 border-b border-border/60 bg-background/70 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" aria-label="Efosa — home" className="transition-opacity hover:opacity-80">
          <Logo />
        </Link>

        {/* Desktop Menu */}
        <div className="hidden items-center gap-8 md:flex">
          {menuItems.map((item) => (
            <Link key={item.name} href={item.href} className={linkClass(item.href)}>
              {item.name}
            </Link>
          ))}
          <Button
            variant="ghost"
            size="icon"
            aria-label="Toggle colour theme"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          <Button asChild size="sm" className="font-display uppercase tracking-[0.14em]">
            <Link href="/contact">
              Start a project
              <ArrowUpRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </div>

        {/* Mobile Menu Button */}
        <div className="md:hidden">
          <Button
            variant="ghost"
            size="icon"
            aria-label={isOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isOpen}
            aria-controls="mobile-navigation"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </Button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t border-border/60 bg-background md:hidden"
            id="mobile-navigation"
          >
            <div className="space-y-1 px-4 py-4">
              {menuItems.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(linkClass(item.href), 'block rounded-md px-3 py-3 text-base hover:bg-accent')}
                  onClick={() => setIsOpen(false)}
                >
                  {item.name}
                </Link>
              ))}
              <div className="flex items-center justify-between px-3 pt-3">
                <Button asChild className="font-display uppercase tracking-[0.14em]">
                  <Link href="/contact" onClick={() => setIsOpen(false)}>
                    Start a project
                    <ArrowUpRight className="ml-1 h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Toggle colour theme"
                  onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                >
                  {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
