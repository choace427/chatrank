import React, { useState, useRef, useEffect, createContext, useContext, forwardRef } from "react";
import { styled } from '@chatrank/styled'
import dedent from "dedent";
import { DropdownMenu } from "radix-ui";
import { NavArrowDown, NavArrowRight } from 'iconoir-react'

const menuContext = createContext<{
  bodyWidth: number | string | undefined
  setBodyWidth: (w: number | string | undefined) => void
  open: boolean
}>({
  bodyWidth: undefined,
  setBodyWidth: () => { },
  open: false
})

type MenuProps = {
  trigger: React.ReactNode;
  children: React.ReactNode;
  open?: boolean
  onOpenChange?: (open: boolean) => void
}
const MenuCmp = ({ trigger, children, open: openProp, onOpenChange: onOpenChangeProp }: MenuProps) => {
  const [openInternal, setOpenInternal] = useState(false)
  const open = openProp ?? openInternal
  const setOpen = onOpenChangeProp ?? setOpenInternal
  const [bodyWidth, setBodyWidth] = useState<number | string | undefined>(200)
  return (
    <menuContext.Provider value={{ bodyWidth, setBodyWidth, open }}>
      <DropdownMenu.Root open={open} onOpenChange={setOpen}>
        {trigger}
        <DropdownMenu.Portal>
          {children}
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
    </menuContext.Provider>
  )
}

const bodyClasses = "z-50 mt-2 overflow-hidden rounded-md bg-white shadow-lg py-2 px-1 border-[1px] border-gray-300"
const BodyCmp = styled(DropdownMenu.Content)(bodyClasses)
const Body = forwardRef<HTMLDivElement, React.ComponentProps<typeof DropdownMenu.Content>>((props, ref) => {
  const { bodyWidth } = useContext(menuContext)
  return <BodyCmp {...props} ref={ref} style={{ minWidth: bodyWidth }} />
})
Body.displayName = 'Body'

const ButtonCmp = styled.button<ButtonProps & { open: boolean }>((props) => ({
  'select-none flex flex-row gap-2 items-center justify-between outline-none cursor-pointer': true,
  "bg-orange-500 hover:bg-orange-600 focus:bg-orange-600 text-orange-50 font-medium py-1.5 px-3 transition-colors rounded-sm": props.variant === "primary",
  "bg-white hover:bg-gray-50 focus:bg-gray-50 text-gray-700 font-medium border border-gray-200": !props.variant || props.variant === "secondary",
  "hover:bg-gray-100 focus:bg-gray-100 text-gray-600 font-normal": props.variant === "tertiary",
  "bg-orange-600 text-orange-50": props.variant === "primary" && props.open,
  "bg-gray-50 text-gray-700 border-gray-200": !props.variant || props.variant === "secondary" && props.open,
  "bg-gray-100 text-gray-600": props.variant === "tertiary" && props.open,
  "py-1 px-2 text-sm rounded-sm": props.size === "sm",
  "py-1.5 px-3 text-sm rounded-md": !props.size || props.size === "md",
  "py-2 px-4 text-base rounded-lg": props.size === "lg",
}), ['variant', 'size', 'open'])

type ButtonProps = {
  variant?: "primary" | "secondary" | "tertiary"
  size?: "sm" | "md" | "lg"
}
const Button = ButtonCmp

type ButtonTriggerProps = {
  icon?: React.ReactNode
  downChevron?: boolean
  disabled?: boolean
} & ButtonProps & React.HTMLAttributes<HTMLButtonElement>
const ButtonTrigger = (props: ButtonTriggerProps) => {
  const { variant, size, icon, className, children, downChevron, disabled, ...rest } = props
  const { setBodyWidth, open } = useContext(menuContext)
  const triggerRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!triggerRef?.current) return
    const triggerWidth = triggerRef.current.offsetWidth
    setBodyWidth(triggerWidth)
  }, [open, triggerRef])
  return (
    <DropdownMenu.Trigger asChild>
      <Button
        ref={triggerRef}
        open={open}
        className={className}
        aria-label="Menu"
        variant={variant}
        size={size}
        disabled={disabled}
        {...rest}
      >
        {children}
        {icon}
        {downChevron && <NavArrowDown className="w-4 h-4" />}
      </Button>
    </DropdownMenu.Trigger>
  )
}

const itemClasses = dedent`
  text-xs text-gray-700 rounded-md transition-colors border
  border-transparent
  px-3 py-2 text-sm outline-none
  cursor-pointer select-none font-medium
  min-w-32
  data-[disabled]:pointer-events-none data-[disabled]:opacity-50
  flex flex-row items-center justify-between gap-2
  hover:border-orange-400 focus:border-orange-400
  hover:bg-orange-50 focus:bg-orange-50
  hover:text-orange-700 focus:text-orange-700
`

const itemActiveClasses = dedent`
  bg-orange-500 text-orange-50
`

type ItemProps = React.ComponentProps<typeof DropdownMenu.Item> & {
  inset?: boolean;
}

const Item = styled(DropdownMenu.Item)<ItemProps>((props) => ({
  [itemClasses]: true,
  "pl-6": props.inset
}))

const Separator = styled(DropdownMenu.Separator)(
  "h-[1px] my-1 bg-gray-200"
)

const Label = styled(DropdownMenu.Label)(
  "px-3 pt-1.5 text-xs font-medium text-gray-400"
)

const SubContent = styled(DropdownMenu.SubContent)(bodyClasses)

type SubItemProps = {
  subProps?: React.ComponentProps<typeof DropdownMenu.Sub>
  trigger: React.ReactNode
  active?: boolean
  children: React.ReactNode | React.ReactNode[]
}
const SubTriggerButton = styled(DropdownMenu.SubTrigger)<{ active?: boolean }>((props) => ({
  [itemClasses]: true,
  [itemActiveClasses]: props.active
}), ['active'])
const TriggerIcon = styled(NavArrowRight)('w-4 h-4')
const SubItem = ({ subProps, trigger, children, active }: SubItemProps) => {
  return (
    <DropdownMenu.Sub {...subProps}>
      <SubTriggerButton active={active}>
        {trigger}
        <TriggerIcon />
      </SubTriggerButton>
      <DropdownMenu.Portal>
        <SubContent
          sideOffset={2}
          alignOffset={-5}
        >
          {children}
        </SubContent>
      </DropdownMenu.Portal>
    </DropdownMenu.Sub>
  )
}

const CheckboxItem = styled(DropdownMenu.CheckboxItem)(() => ({
  "relative flex cursor-default select-none items-center py-1.5 px-3 text-sm text-gray-700 data-[disabled]:pointer-events-none data-[disabled]:opacity-50": true,
  [itemClasses]: true,
}))

const RadioItem = styled(DropdownMenu.RadioItem)(() => ({
  "relative flex cursor-default select-none items-center py-1.5 px-3 text-sm text-gray-700 data-[disabled]:pointer-events-none data-[disabled]:opacity-50": true,
  [itemClasses]: true,
}))

const RadioGroup = styled(DropdownMenu.RadioGroup)(
  "flex flex-col gap-0.5"
)

const ItemIndicator = styled(DropdownMenu.ItemIndicator)(
  "absolute left-1.5 inline-flex items-center justify-center"
)

export const Menu = Object.assign(MenuCmp, {
  Body,
  Button,
  ButtonTrigger,
  CheckboxItem,
  Item,
  ItemIndicator,
  Label,
  RadioGroup,
  RadioItem,
  Separator,
  SubItem,
})
