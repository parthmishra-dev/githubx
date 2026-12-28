import React from 'react';
import '../../styles/skeleton.css';

const Skeleton = ({ type }) => {
  if (type === 'repo') {
    return (
      <div className="skeleton-repo">
        <div className="skeleton-title"></div>
        <div className="skeleton-desc"></div>
        <div className="skeleton-footer"></div>
      </div>
    );
  }

  if (type === 'profile') {
    return (
      <div className="skeleton-profile">
        <div className="skeleton-avatar"></div>
        <div className="skeleton-line"></div>
        <div className="skeleton-line short"></div>
      </div>
    );
  }

  return <div className="skeleton-box"></div>;
};

export default Skeleton;
