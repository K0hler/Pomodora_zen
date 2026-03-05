import React from 'react';
import { View } from 'react-native';
import { Text } from '@/components/ui/text';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  type Option,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';

interface SelectRowProps<T extends string> {
  label: string;
  value: T;
  onValueChange: (value: T) => void;
  options: { value: T; label: string }[];
  className?: string;
}

export function SelectRow<T extends string>({
  label,
  value,
  onValueChange,
  options,
  className,
}: SelectRowProps<T>) {
  const selectedOption: Option | undefined = options.find((o) => o.value === value)
    ? { value, label: options.find((o) => o.value === value)!.label }
    : undefined;

  return (
    <View className={cn('flex-row items-center justify-between py-3', className)}>
      <Text className="text-base text-foreground">{label}</Text>
      <Select
        value={selectedOption}
        onValueChange={(option) => {
          if (option) onValueChange(option.value as T);
        }}
      >
        <SelectTrigger className="min-w-[120px] border-0 bg-transparent px-0 justify-end">
          <SelectValue
            className="text-sm native:text-base text-muted-foreground"
            placeholder="Select..."
          />
        </SelectTrigger>
        <SelectContent>
          {options.map((opt) => (
            <SelectItem key={opt.value} value={opt.value} label={opt.label}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </View>
  );
}
