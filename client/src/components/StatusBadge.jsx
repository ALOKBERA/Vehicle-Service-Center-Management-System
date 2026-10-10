import React from 'react';

const StatusBadge = ({ status }) => {
  if (!status) return null;

  const normalized = status.toLowerCase().replace(/\s+/g, '-');
  const isPulse = ['in-progress', 'assigned'].includes(normalized);

  return (
    <span className={`badge badge-${normalized}`}>
      {isPulse && <span className="badge-pulse"></span>}
      {status}
    </span>
  );
};

export default StatusBadge;
