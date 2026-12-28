import React, { useState } from 'react';
import { Droppable, Draggable } from '@hello-pangea/dnd';
import ProjectCard from './ProjectCard';
import { createProjectCard, updateProjectColumn, deleteProjectColumn } from '../../api/project.api';
import { confirmDialog } from '../../utils/confirmDialog';

const BoardColumn = ({ title, issues, onCardClick, id, projectId, onBoardUpdate }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newCardTitle, setNewCardTitle] = useState('');
  const [newCardDescription, setNewCardDescription] = useState('');
  
  const [isEditingCol, setIsEditingCol] = useState(false);
  const [editColTitle, setEditColTitle] = useState(title || '');

  const handleAddCard = async () => {
    if (!newCardTitle.trim()) return;
    try {
      await createProjectCard(projectId, id, { title: newCardTitle, description: newCardDescription });
      setNewCardTitle('');
      setNewCardDescription('');
      setIsAdding(false);
      if (onBoardUpdate) onBoardUpdate();
    } catch (error) {
      console.error("Failed to add card", error);
    }
  };
  
  const handleEditColumn = async () => {
    if (!editColTitle.trim() || editColTitle === title) {
      setIsEditingCol(false);
      return;
    }
    try {
      await updateProjectColumn(id, { name: editColTitle });
      setIsEditingCol(false);
      if (onBoardUpdate) onBoardUpdate();
    } catch (error) {
      console.error("Failed to update column", error);
    }
  };

  const handleDeleteColumn = async () => {
    if (!await confirmDialog(`Are you sure you want to delete column "${title}" and ALL its cards?`)) return;
    try {
      await deleteProjectColumn(id);
      if (onBoardUpdate) onBoardUpdate();
    } catch (error) {
      console.error("Failed to delete column", error);
    }
  };

  return (
    <div className="board-column glass-panel">
      <div className="column-header">
        {isEditingCol ? (
          <input 
            className="modern-input" 
            value={editColTitle}
            onChange={e => setEditColTitle(e.target.value)}
            onBlur={handleEditColumn}
            onKeyDown={e => e.key === 'Enter' && handleEditColumn()}
            autoFocus
            style={{ width: '150px', padding: '4px 8px', fontSize: '14px' }}
          />
        ) : (
          <span onDoubleClick={() => setIsEditingCol(true)} style={{ cursor: 'pointer' }}>{title}</span>
        )}
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span className="badge">
            {issues.length}
          </span>
          <div className="column-actions">
            <button className="col-action-btn" title="Edit Column" onClick={() => setIsEditingCol(true)}>✎</button>
            <button className="col-action-btn" title="Delete Column" onClick={handleDeleteColumn}>🗑</button>
          </div>
        </div>
      </div>
      <Droppable droppableId={id}>
        {(provided, snapshot) => (
          <div 
            className="column-body" 
            ref={provided.innerRef} 
            {...provided.droppableProps}
            style={{ 
              backgroundColor: snapshot.isDraggingOver ? 'rgba(88, 166, 255, 0.1)' : 'transparent',
              transition: 'background-color 0.2s ease'
            }}
          >
            {issues.map((issue, index) => {
              const cardId = String(issue.id || issue._id);
              return (
              <Draggable key={cardId} draggableId={cardId} index={index}>
                {(provided) => (
                  <ProjectCard 
                    issue={issue} 
                    onClick={onCardClick} 
                    provided={provided} 
                  />
                )}
              </Draggable>
            )})}
            {provided.placeholder}
            
            {isAdding ? (
              <div style={{ marginTop: '8px', padding: '12px', background: 'rgba(22, 27, 34, 0.8)', borderRadius: '8px', border: '1px solid #30363d' }}>
                <input 
                  className="modern-input"
                  type="text" 
                  placeholder="Card Title" 
                  value={newCardTitle} 
                  onChange={e => setNewCardTitle(e.target.value)}
                  style={{ width: '100%', marginBottom: '8px' }}
                />
                <textarea 
                  className="modern-input"
                  placeholder="Description (optional)" 
                  value={newCardDescription} 
                  onChange={e => setNewCardDescription(e.target.value)}
                  style={{ width: '100%', marginBottom: '12px', resize: 'vertical' }}
                />
                <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                  <button onClick={() => setIsAdding(false)} className="btn-cancel">Cancel</button>
                  <button onClick={handleAddCard} className="btn-submit">Add Card</button>
                </div>
              </div>
            ) : (
              <div 
                style={{ marginTop: '4px', padding: '12px 8px', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', borderRadius: '6px', transition: 'background 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(48, 54, 61, 0.4)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                onClick={() => setIsAdding(true)}
              >
                <span>+</span> Add a card
              </div>
            )}
          </div>
        )}
      </Droppable>
    </div>
  );
};

export default BoardColumn;
