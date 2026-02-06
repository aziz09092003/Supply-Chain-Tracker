import React from 'react';
import { useParams } from 'react-router-dom';

const ShipmentDetails = () => {
  const { id } = useParams();

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Shipment Details</h1>
      <div className="card bg-white p-6 rounded-lg shadow">
        <p className="text-gray-700">Detailed information for Shipment #{id}</p>
        <p className="text-sm text-gray-500 mt-4">View complete shipment history, status updates, and tracking information.</p>
      </div>
    </div>
  );
};

export default ShipmentDetails;
