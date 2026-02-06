import React from 'react';

const WarehousePanel = () => (
  <div>
    <h1 className="text-3xl font-bold mb-6">Warehouse Panel</h1>
    <div className="card bg-white p-6 rounded-lg shadow">
      <p className="text-gray-700">Scan incoming shipments and manage inventory.</p>
      <p className="text-sm text-gray-500 mt-4">This panel is for WAREHOUSE role users to manage storage and shipment transitions.</p>
    </div>
  </div>
);

export default WarehousePanel;
