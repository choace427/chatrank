import { Link } from '@remix-run/react';
import { Dialog } from '~/rocket-pack/dialog';
import { Dialog as RadixDialog } from 'radix-ui'
import { Xmark } from 'iconoir-react';
import { navOptions } from './options';
import { styled } from '@chatrank/styled';
import { useTransitionValue } from '~/util/useTransitionValue';

const DialogContent = styled(RadixDialog.Content)<{ open: boolean, transitionOpen: boolean }>((props) => ({
  'w-[80vw] z-50 bg-white fixed transition-all top-0 h-full max-w-md rounded-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right duration-200': true,
  'right-0': props.transitionOpen,
  '-right-[80vw]': !props.transitionOpen,
}))

interface NavLinkOption {
  kind: 'link';
  title: string;
  href: string;
  external?: boolean;
}

interface HamburgerMenuProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

export function HamburgerMenu({ isOpen, setIsOpen }: HamburgerMenuProps) {
  const transitionValue = useTransitionValue(isOpen, 200);
  return (
    <Dialog open={isOpen || transitionValue.current} onOpenChange={setIsOpen}>
      <Dialog.Portal>
        <Dialog.Overlay />
        <DialogContent open={isOpen || transitionValue.current} transitionOpen={transitionValue.current}>
          <Dialog.Body>
            <RadixDialog.Close
              onClick={() => setIsOpen(false)}
              asChild
            >              
              <button className="grid grid-cols-5 items-center group cursor-pointer">
                <div className="col-span-1" />
                <div className="col-span-3 justify-self-center text-xl font-medium text-gray-900">
                  <div
                    className="transition h-full flex items-center"
                  >
                    <img src="/favicon.svg" alt="ChatRank logo" className="size-4" />
                    <span className="ml-2 mt-0.5 text-sm font-medium">ChatRank</span>
                  </div>
                </div>
                <div
                  className="col-span-1 justify-self-end inline-flex h-10 items-center justify-end p-2 rounded-md text-gray-500 group-hover:text-gray-600 grou-hover:bg-gray-100 group-focus:outline-none group-focus:ring-2 group-focus:ring-inset group-focus:ring-orange-500"
                >
                  <span className="sr-only">Close menu</span>
                  <Xmark />
                </div>
              </button>
            </RadixDialog.Close>
            <div className="flex justify-between items-center">
              <Dialog.Title className='sr-only'>
                <div>Menu</div>
              </Dialog.Title>
            </div>
              <nav className="mt-6">
                <ul className="space-y-4">
                {navOptions.filter(opt => opt.kind === 'link').map((option) => {
                  const navLink = option as NavLinkOption;
                  return (
                    <li key={navLink.title}>
                      <Link
                        to={navLink.href}
                        className="block py-2 text-lg text-gray-700 hover:text-orange-500 transition-colors"
                        target={navLink.external ? '_blank' : undefined}
                        rel={navLink.external ? 'noopener noreferrer' : undefined}
                        onClick={() => setIsOpen(false)} // Close menu on link click
                      >
                        {navLink.title}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="mt-auto pt-6 border-t border-gray-200">
              <p className="text-sm text-gray-500 text-center">
                &copy; {new Date().getFullYear()} ChatRank
              </p>
            </div>
          </Dialog.Body>
        </DialogContent>
      </Dialog.Portal>
    </Dialog>
  );
}


