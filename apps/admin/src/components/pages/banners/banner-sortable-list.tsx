'use client';

import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type UniqueIdentifier,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { Notice } from '@repo/ui';

import { useSaveBannerOrder } from '@/hooks/banners';
import type { AdminBanner } from '@/lib/schema/banners';

import { BannerItem } from './banner-item';

// SPEC: 09 PM 결정(2026-12-23) 순서를 바꿀 때 스크린리더가 읽는 문구
const SCREEN_READER_INSTRUCTIONS = {
  draggable:
    '스페이스를 눌러 배너를 잡고, 방향키로 옮긴 뒤 스페이스로 놓습니다. Esc를 누르면 취소합니다.',
};

export const BannerSortableList = ({ banners }: { banners: AdminBanner[] }) => {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const { mutate, isPending, variables, error } = useSaveBannerOrder();
  // 저장이 끝날 때까지 놓은 순서를 먼저 보여 준다
  const shownBanners = isPending
    ? [...banners].sort((a, b) => variables.indexOf(a.id) - variables.indexOf(b.id))
    : banners;

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;

    const ids = shownBanners.map((banner) => banner.id);
    const from = ids.indexOf(String(active.id));
    const to = ids.indexOf(String(over.id));
    mutate(arrayMove(ids, from, to));
  };

  const getPosition = (id: UniqueIdentifier) =>
    shownBanners.findIndex((banner) => banner.id === id) + 1;
  const announcements: Announcements = {
    onDragStart: ({ active }) => `${getPosition(active.id)}번 배너를 잡았습니다.`,
    // 잡은 직후에도 제자리 위에 있다고 불려서, 그때는 잡았다는 문구를 유지한다
    onDragOver: ({ active, over }) => {
      if (!over) return undefined;
      const position = getPosition(over.id);
      return over.id === active.id
        ? `${position}번 배너를 잡았습니다.`
        : `${position}번 자리로 옮겼습니다.`;
    },
    onDragEnd: ({ active, over }) => `${getPosition(over?.id ?? active.id)}번 자리에 놓았습니다.`,
    onDragCancel: () => '순서 변경을 취소했습니다.',
  };

  return (
    <>
      {error && <Notice tone="error" title={error.message} />}
      <DndContext
        id="banner-order"
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
        accessibility={{
          announcements,
          screenReaderInstructions: SCREEN_READER_INSTRUCTIONS,
        }}
      >
        <SortableContext
          items={shownBanners.map((banner) => banner.id)}
          strategy={verticalListSortingStrategy}
        >
          <ol className="flex flex-col gap-12">
            {shownBanners.map((banner, index) => (
              <BannerItem key={banner.id} banner={banner} position={index + 1} />
            ))}
          </ol>
        </SortableContext>
      </DndContext>
    </>
  );
};
