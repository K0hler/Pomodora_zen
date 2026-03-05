import React from 'react';
import { View } from 'react-native';
import { Text } from '@/components/ui/text';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';

interface GroupedSectionProps {
  title: string;
  children: React.ReactNode;
  className?: string;
}

export function GroupedSection({ title, children, className }: GroupedSectionProps) {
  const childArray = React.Children.toArray(children).filter(Boolean);

  return (
    <View className={cn('mb-6', className)}>
      <Text className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {title}
      </Text>
      <View className="overflow-hidden rounded-xl bg-card">
        {childArray.map((child, index) => (
          <React.Fragment key={index}>
            {index > 0 && (
              <View className="px-4">
                <Separator />
              </View>
            )}
            <View className="px-4">{child}</View>
          </React.Fragment>
        ))}
      </View>
    </View>
  );
}
