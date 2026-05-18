import { Menu } from 'iconoir-react';
import { useState } from 'react';
import { Portal } from 'radix-ui';
import { HamburgerMenu } from './HamburgerMenu';
import { navOptions } from './options'
import { styled } from '@chatrank/styled';
import { NavLink } from '@remix-run/react'

const SpaceHolder = styled.div('h-20')
const NavBar = styled.nav('h-20 fixed top-0 w-full')
const BlurBar = styled.div('relative h-full rounded-lg transition-all backdrop-blur-sm bg-white/80 md:m-2')

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <>
      <HamburgerMenu isOpen={isMenuOpen} setIsOpen={setIsMenuOpen} />
      <SpaceHolder />
      <Portal.Root>
        <NavBar>
          <BlurBar>
            <div className="h-20 mx-auto">
              <div className="relative flex justify-between h-full">
                <div className="max-w-[1512px] mx-auto px-5 flex-1 flex items-center justify-between">
                  <div className="hidden flex-1 lg:flex items-stretch justify-center h-full grow absolute inset-x-0">
                    <div className="relative">
                      <ul
                        data-orientation="horizontal"
                        className="h-full flex items-stretch justify-center gap-0 font-medium"
                        dir="ltr"
                      >
                        {navOptions.filter(option => !option.mobileOnly).map((option) => {
                          switch (option.kind) {
                            case 'link':
                                return (
                                  <li key={option.title}>
                                    <NavLink
                                      className={({ isActive }) =>  styled.cx(({
                                        'relative font-medium border-transparent inline-flex items-center leading-none whitespace-nowrap transition-colors outline-0 focus-visible:text-orange-600 hover:text-orange-600 text-gray-600 px-3 py-2 h-full': true,
                                        'text-orange-600': isActive,
                                      }))}
                                      data-radix-collection-item=""
                                      to={option.href}
                                    >
                                      {option.title}
                                    </NavLink>
                                  </li>
                                )
                            case 'hover-menu':
                              return (
                                <li key={option.title}>
                                  <button
                                    className="relative font-regular border-transparent inline-flex items-center leading-none whitespace-nowrap transition-colors outline-0 focus-visible:text-orange-600 hover:text-orange-600 text-gray-600 px-3 py-2 h-full group data-[state=open]:text-orange-600"
                                    data-radix-collection-item=""
                                  >
                                    {option.title}
                                  </button>
                                </li>
                              )
                            default:
                              const exhaustiveCheck: never = option
                              throw new Error(`Unknown nav option: ${exhaustiveCheck}`)
                          }
                        })}
                      </ul>
                    </div>
                  </div>
                  <div className="flex-shrink-0 flex items-center relative transition">
                    <a
                      className="transition hover:opacity-80 relative h-full flex items-center cursor-pointer"
                      href="/"
                    >
                      <img src="/favicon.svg" alt="ChatRank logo" className="size-4" />
                      <span className="ml-2 text-md font-medium">ChatRank</span>
                    </a>
                  </div>
                  <div className="h-full hidden lg:flex flex-shrink-0 items-center relative">
                    <div className="ml-auto flex flex-col lg:flex-row gap-2 lg:gap-2 flex-shrink-0 transition duration-500 text-gray-600">
                      <a
                        href="https://cal.com/chatrank/chatrank-demo"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="relative inline-flex gap-2 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-60 group cursor-pointer bg-alarmalade-500 text-content-invert hover:bg-alarmalade-600 active:bg-alarmalade-700 text-body-sm-emphasis h-[38px] px-4 py-2 opacity-0 pointer-events-none transition-all duration-500"
                      >
                        Book a demo
                      </a>
                      <a
                        href="/login"
                        className="relative inline-flex gap-2 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-60 group cursor-pointer transition bg-orange-50 hover:bg-orange-100 active:bg-orange-200 text-content-primary text-body-sm-emphasis h-[38px] px-4 py-2"
                      >
                        Login
                      </a>
                    </div>
                  </div>
                </div>
                <div className="absolute inset-y-0 right-5 flex lg:hidden items-center lg:static lg:inset-auto lg:ml-6 lg:pr-0">
                  <div className="relative h-10">
                    <button 
                      onClick={() => setIsMenuOpen(true)}
                      className="inline-flex items-center justify-center p-2 -mr-2 rounded-md text-gray-500 hover:text-gray-600 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-orange-500 h-10"
                    >
                      <span className="sr-only">Open main menu</span>
                      <Menu />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </BlurBar>
        </NavBar>
      </Portal.Root>
    </>
  );
};
