"use client";

import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import type { Track } from "@/lib/types";
import { TrackItem } from "./TrackItem";

interface TrackListProps {
  tracks: Track[];
  stationId: string;
  onReorder: (tracks: Track[]) => void;
  onRemove: (index: number) => void;
  onVoiceDropUpdate: (index: number, url: string | null, duration: number | null) => void;
}

export function TrackList({ tracks, stationId, onReorder, onRemove, onVoiceDropUpdate }: TrackListProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = tracks.findIndex((t) => t.id === active.id);
    const newIndex = tracks.findIndex((t) => t.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const newTracks = [...tracks];
    const [removed] = newTracks.splice(oldIndex, 1);
    newTracks.splice(newIndex, 0, removed);
    onReorder(newTracks);
  }

  if (tracks.length === 0) return null;

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={tracks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-2">
          {tracks.map((track, index) => (
            <TrackItem
              key={track.id}
              track={track}
              index={index}
              stationId={stationId}
              onRemove={() => onRemove(index)}
              onVoiceDropUpdate={(url, duration) => onVoiceDropUpdate(index, url, duration)}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
