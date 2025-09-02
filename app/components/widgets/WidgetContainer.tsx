import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Card, CardContent, CardHeader } from '../ui/card';
import { Button } from '../ui/button';
import { X, Settings } from 'lucide-react';
import { Widget } from '@/lib/types/dashboard';

interface WidgetContainerProps {
  widget: Widget;
  children: React.ReactNode;
  onRemove: (id: string) => void;
  onConfigure: (id: string) => void;
}

export function WidgetContainer({
  widget,
  children,
  onRemove,
  onConfigure,
}: WidgetContainerProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: widget.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes}>
      <Card className="h-full">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <h3
            className="text-sm font-medium cursor-grab"
            {...listeners}
          >
            {widget.title}
          </h3>
          <div className="flex space-x-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onConfigure(widget.id)}
            >
              <Settings className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onRemove(widget.id)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {children}
        </CardContent>
      </Card>
    </div>
  );
}