import React, { useState } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
} from '@dnd-kit/sortable';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/lib/store/store';
import { reorderWidgets, removeWidget } from '@/lib/store/dashboardSlice';
import { Widget } from '@/lib/types/dashboard';

import { WidgetContainer } from '../widgets/WidgetContainer';
import { StockTable } from '../widgets/StockTable';
import { FinanceCard } from '../widgets/FinanceCard';
import { StockChart } from '../widgets/StockChart';
import { AddWidgetModal } from './AddWidgetModal';
import { WidgetConfigModal } from './WidgetConfigModal';
import { Settings } from 'lucide-react';


export function DashboardGrid() {
  const dispatch = useDispatch();
  const widgets = useSelector((state: RootState) => state.dashboard.widgets);
  const [configModalOpen, setConfigModalOpen] = useState(false);
  const [selectedWidget, setSelectedWidget] = useState<Widget | null>(null);
  
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: any) => {
    const { active, over } = event;
    if (active.id !== over.id) {
      const oldIndex = widgets.findIndex((w) => w.id === active.id);
      const newIndex = widgets.findIndex((w) => w.id === over.id);
      dispatch(reorderWidgets(arrayMove(widgets, oldIndex, newIndex)));
    }
  };

  const handleRemoveWidget = (id: string) => {
    dispatch(removeWidget(id));
  };

  const handleConfigureWidget = (id: string) => {
    const widget = widgets.find(w => w.id === id);
    if (widget) {
      setSelectedWidget(widget);
      setConfigModalOpen(true);
    }
  };

  const renderWidget = (widget: any) => {
    switch (widget.type) {
      case 'table':
        return <StockTable symbols={widget.config.symbols} config={widget.config} />;
      case 'card':
        return (
          <FinanceCard
            type={widget.config.cardType}
            apiUrl={widget.apiEndpoint}
            config={widget.config}
          />
        );
      case 'chart':
        return (
          <StockChart
            symbol={widget.config.symbol || 'AAPL'}
            chartType={widget.config.chartType || 'line'}
            timeInterval={widget.config.timeInterval || 'daily'}
            config={widget.config}
            apiUrl={widget.apiEndpoint}
          />
        );
      default:
        return <div>Unknown widget type</div>;
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Finance Dashboard</h1>
        <AddWidgetModal />
      </div>
      
      {widgets.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-500 mb-4">
            <Settings className="h-16 w-16 mx-auto mb-4" />
            <h3 className="text-lg font-medium">No widgets yet</h3>
            <p className="text-sm">Add your first widget to get started</p>
          </div>
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext items={widgets.map(w => w.id)} strategy={rectSortingStrategy}>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {widgets.map((widget) => (
                <WidgetContainer
                  key={widget.id}
                  widget={widget}
                  onRemove={handleRemoveWidget}
                  onConfigure={handleConfigureWidget}
                >
                  {renderWidget(widget)}
                </WidgetContainer>
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}
      
      {/* Configuration Modal */}
      {selectedWidget && (
        <WidgetConfigModal
          widget={selectedWidget}
          open={configModalOpen}
          onOpenChange={setConfigModalOpen}
        />
      )}
    </div>
  );
}