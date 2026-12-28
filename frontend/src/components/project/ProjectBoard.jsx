import React from 'react';
import { DragDropContext } from '@hello-pangea/dnd';
import BoardColumn from './BoardColumn';
import { moveProjectCard } from '../../api/project.api';

const ProjectBoard = ({ projectId, columns, setColumns, onCardClick, onBoardUpdate }) => {

  const onDragEnd = async (result) => {
    if (!result.destination) return;

    const { source, destination } = result;

    if (source.droppableId === destination.droppableId) {
      const colIndex = columns.findIndex(c => c.id === source.droppableId || c._id === source.droppableId);
      const newCol = { ...columns[colIndex] };
      const items = Array.from(newCol.cards || newCol.issues || []);
      const [reorderedItem] = items.splice(source.index, 1);
      items.splice(destination.index, 0, reorderedItem);
      
      if (newCol.cards) newCol.cards = items;
      else newCol.issues = items;

      const newColumns = [...columns];
      newColumns[colIndex] = newCol;
      setColumns(newColumns);
      
      try {
        await moveProjectCard(reorderedItem.id || reorderedItem._id, { 
          columnId: newCol.id || newCol._id, 
          order: destination.index 
        });
      } catch (error) {
        console.error("Failed to move card", error);
        if (onBoardUpdate) onBoardUpdate();
      }
    } else {
      const sourceColIndex = columns.findIndex(c => c.id === source.droppableId || c._id === source.droppableId);
      const destColIndex = columns.findIndex(c => c.id === destination.droppableId || c._id === destination.droppableId);
      
      const sourceCol = { ...columns[sourceColIndex] };
      const destCol = { ...columns[destColIndex] };
      
      const sourceItems = Array.from(sourceCol.cards || sourceCol.issues || []);
      const destItems = Array.from(destCol.cards || destCol.issues || []);
      
      const [movedItem] = sourceItems.splice(source.index, 1);
      
      // Update status if needed
      movedItem.status = destCol.name || destCol.title;
      
      destItems.splice(destination.index, 0, movedItem);
      
      if (sourceCol.cards) sourceCol.cards = sourceItems;
      else sourceCol.issues = sourceItems;
      
      if (destCol.cards) destCol.cards = destItems;
      else destCol.issues = destItems;
      
      const newColumns = [...columns];
      newColumns[sourceColIndex] = sourceCol;
      newColumns[destColIndex] = destCol;
      
      setColumns(newColumns);

      try {
        await moveProjectCard(movedItem.id || movedItem._id, { 
          columnId: destCol.id || destCol._id, 
          order: destination.index 
        });
      } catch (error) {
        console.error("Failed to move card across columns", error);
        if (onBoardUpdate) onBoardUpdate();
      }
    }
  };

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="project-board">
        {columns.map((col) => (
          <BoardColumn 
            key={col.id || col._id}
            id={col.id || col._id}
            title={col.name || col.title} 
            issues={col.cards || col.issues || []} 
            onCardClick={onCardClick}
            projectId={projectId}
            onBoardUpdate={onBoardUpdate}
          />
        ))}
      </div>
    </DragDropContext>
  );
};

export default ProjectBoard;
