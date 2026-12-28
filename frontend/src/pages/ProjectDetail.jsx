import React, { useState, useEffect } from 'react';
import Navbar from '../components/common/Navbar';
import { useParams, Link } from 'react-router-dom';
import ProjectBoard from '../components/project/ProjectBoard';
import ProjectAnalytics from '../components/project/ProjectAnalytics';
import CardModal from '../components/project/CardModal';
import { getProjectBoard, createProjectColumn } from '../api/project.api';
import '../styles/project.css';

const ProjectDetail = () => {
  const { id } = useParams();
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [columns, setColumns] = useState([]);
  const [project, setProject] = useState(null);
  const [newColumnName, setNewColumnName] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const loadBoard = async () => {
    setIsLoading(true);
    try {
      const res = await getProjectBoard(id);
      if (res.data.success) {
        const payload = res.data.data || res.data;
        setProject(payload.project);
        setColumns(payload.columns || []);
      }
    } catch (error) {
      console.error("Failed to load project board", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadBoard();
  }, [id]);

  const handleAddColumn = async (e) => {
    e?.preventDefault();
    if (!newColumnName.trim()) return;
    try {
      await createProjectColumn(id, { name: newColumnName });
      setNewColumnName('');
      loadBoard();
    } catch (error) {
      console.error("Failed to add column", error);
    }
  };

  const total = columns.reduce((acc, col) => acc + (col.cards ? col.cards.length : col.issues ? col.issues.length : 0), 0);
  const inProgress = columns.find(c => c.name === 'In Progress' || c.title === 'In Progress')?.cards?.length || columns.find(c => c.name === 'In Progress' || c.title === 'In Progress')?.issues?.length || 0;
  const done = columns.find(c => c.name === 'Done' || c.title === 'Done')?.cards?.length || columns.find(c => c.name === 'Done' || c.title === 'Done')?.issues?.length || 0;

  const metrics = { total, inProgress, done };

  return (
    <div className="modern-layout">
      <Navbar />
      
      {isLoading ? (
        <div className="loading-state" style={{ marginTop: '100px' }}>
          <div className="spinner"></div>
          <p>Loading project board...</p>
        </div>
      ) : (
        <div className="project-detail-container">
          <div className="board-header">
            <div className="board-header-left">
              <Link to="/projects" className="back-link">← Back to Projects</Link>
              <h1>{project ? project.name : `Project #${id}`}</h1>
              {project && <p className="board-desc">{project.description}</p>}
            </div>
            
            <div className="board-header-right">
              <form onSubmit={handleAddColumn} className="add-col-form">
                <input 
                  type="text" 
                  placeholder="New List Name..." 
                  value={newColumnName}
                  onChange={(e) => setNewColumnName(e.target.value)}
                  className="modern-input"
                />
                <button type="submit" className="btn-create" disabled={!newColumnName.trim()}>
                  Add List
                </button>
              </form>
            </div>
          </div>
          
          {columns.length > 0 && <ProjectAnalytics metrics={metrics} columns={columns} />}
          
          <div className="board-canvas-wrapper">
            <ProjectBoard 
              projectId={id} 
              columns={columns} 
              setColumns={setColumns} 
              onCardClick={setSelectedIssue} 
              onBoardUpdate={loadBoard} 
            />
            {columns.length === 0 && (
              <div className="empty-board-state">
                <div className="empty-icon">📝</div>
                <h3>Your board is empty</h3>
                <p>Start by adding some columns like "To Do", "In Progress", and "Done" using the input above.</p>
              </div>
            )}
          </div>
          
          {selectedIssue && (
            <CardModal
              issue={selectedIssue}
              onClose={() => setSelectedIssue(null)}
              onUpdated={loadBoard}
            />
          )}
        </div>
      )}
    </div>
  );
};

export default ProjectDetail;
