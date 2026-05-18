import React, { useState, useMemo, useRef, useCallback } from "react";
import { Menu } from "../menu/Menu";
import { Pill } from "../pill";
import { Square, CheckSquareSolid } from 'iconoir-react';
import { styled } from '@chatrank/styled';

const CheckedIcon = styled(CheckSquareSolid)<{ checked: boolean }>((props) => ({
  'text-primary transition-opacity absolute top-0 left-0 size-4 text-orange-500': true,
  'opacity-100': props.checked,
  'opacity-0': !props.checked,
}), ['checked'])
const UncheckedIcon = styled(Square)<{ checked: boolean }>((props) => ({
  'text-content absolute top-0 left-0 size-4 transition-opacity text-gray-400': true,
  'opacity-0': props.checked,
  'opacity-100': !props.checked,
}), ['checked'])

const CheckContainer = styled('div')('flex items-center gap-2 relative size-4')

export interface MultiSelectOption {
  label: any;
  value: string;
  description?: string;
  disabled?: boolean;
}

interface MultiSelectProps<T extends string[] = string[]> {
  options: MultiSelectOption[];
  value: T;
  title: React.ReactNode;
  dropdownTitle?: React.ReactNode;
  onChange: (newValues: T) => void;
  className?: string;
  disabled?: boolean;
}

type CheckIconProps = {
  checked: boolean;
}
const CheckIcon = ({ checked }: CheckIconProps) => (
  <CheckContainer>
    <CheckedIcon checked={checked} />
    <UncheckedIcon checked={checked} />
  </CheckContainer>
)

const MultiSelectCore = <T extends string[]>({
  options,
  value,
  title,
  dropdownTitle,
  onChange,
  className = "",
  disabled = false,
}: MultiSelectProps<T>) => {
  const [open, setOpen] = useState(false);
  const lastRenderOpen = useRef(open);
  const checked = useMemo(() => new Set(value), [value]);
  const checkedAtTimeOfOpen = useRef(checked);
  if (lastRenderOpen.current !== open) {
    lastRenderOpen.current = open;
    checkedAtTimeOfOpen.current = new Set(value);
  }

  // Sort selected items to top only when opening, but keep stable order while selecting
  const sortedOptions = useMemo(() => {
    const selected = options.filter((opt) => checkedAtTimeOfOpen.current.has(opt.value));
    const unselected = options.filter((opt) => !checkedAtTimeOfOpen.current.has(opt.value));
    return [...selected, ...unselected];
  }, [options, value, open]);

  const handleToggleValue = useCallback((optionValue: string) => {
    const newChecked = new Set(value);
    if (newChecked.has(optionValue)) {
      newChecked.delete(optionValue);
    } else {
      newChecked.add(optionValue);
    }
    onChange(Array.from(newChecked) as T);
  }, [onChange, value]);

  return (
    <Menu
      open={open}
      onOpenChange={(v) => { setOpen(v) }}
      trigger={
        <Menu.ButtonTrigger
          className={className}
          variant="secondary"
          downChevron
          disabled={disabled}
        >
          {title}
          {value.length > 0 && <Pill size="xs" color="gray">{value.length}</Pill>}
        </Menu.ButtonTrigger>
      }
    >
      <Menu.Body className="overflow-y-scroll max-h-96">
        {dropdownTitle && (
          <Menu.Label>
            {dropdownTitle}
          </Menu.Label>
        )}
        {sortedOptions.map((opt) => (
          <Menu.CheckboxItem
            key={opt.value}
            checked={checked.has(opt.value)}
            disabled={opt.disabled}
            onSelect={(e) => { e.preventDefault(); handleToggleValue(opt.value) }}
            onClick={(e) => { e.stopPropagation(); return false}}
            className="flex items-center gap-1 justify-start"
          >
            <CheckIcon checked={checked.has(opt.value)} />
            <span className="flex flex-col">
              <span className="text-left">{opt.label}</span>
              {opt.description && <span className="text-left text-xs text-gray-500 font-normal">{opt.description}</span>}
            </span>
          </Menu.CheckboxItem>
        ))}
      </Menu.Body>
    </Menu>
  );
};

export const MultiSelect = Object.assign(MultiSelectCore, {});
