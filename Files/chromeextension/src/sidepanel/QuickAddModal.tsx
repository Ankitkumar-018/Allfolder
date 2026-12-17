import { Modal } from '@/components/ui/Modal';
import { QuickAddBar } from '@/features/tasks/QuickAddBar';
import { useUIStore } from '@/store/uiStore';

export function QuickAddModal() {
  const isQuickAddOpen = useUIStore((s) => s.isQuickAddOpen);
  const closeQuickAdd = useUIStore((s) => s.closeQuickAdd);

  return (
    <Modal
      open={isQuickAddOpen}
      onClose={closeQuickAdd}
      title="Add task"
      className="max-w-md"
    >
      <div className="p-4">
        <QuickAddBar autoFocus onCreated={closeQuickAdd} />
      </div>
    </Modal>
  );
}
