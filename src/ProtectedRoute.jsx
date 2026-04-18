import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ isAllowed, redirectPath = "/", children }) => {
  if (!isAllowed) {
    return (
      <div className="protected-route-message">
        <p>🚫 الوصول غير مسموح. جاري إعادة التوجيه...</p>
        <Navigate to={redirectPath} replace />
      </div>
    );
  }

  return <>{children}</>;
};

export default ProtectedRoute;