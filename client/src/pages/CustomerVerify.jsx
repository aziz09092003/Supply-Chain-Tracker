import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useShipment } from '../context/ShipmentContext';
import QRCode from 'qrcode.react';
import toast from 'react-hot-toast';

const CustomerVerify = () => {
  const { shipmentId } = useParams();
  const { getShipment, getShipmentHistory } = useShipment();
  const [shipment, setShipment] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadShipmentData();
  }, [shipmentId]);

  const loadShipmentData = async () => {
    try {
      setLoading(true);
      const [shipmentData, historyData] = await Promise.all([
        getShipment(shipmentId),
        getShipmentHistory(shipmentId)
      ]);
      setShipment(shipmentData);
      setHistory(historyData);
    } catch (error) {
      console.error('Error loading shipment:', error);
      toast.error('Failed to load shipment data');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      0: 'badge-created',
      1: 'badge-stored',
      2: 'badge-intransit',
      3: 'badge-delivered',
      4: 'badge-onsale',
      5: 'badge-sold',
      6: 'badge-recalled'
    };
    return colors[status] || 'badge-created';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!shipment) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Shipment Not Found</h2>
          <p className="text-gray-600">The shipment ID you provided doesn't exist.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="card mb-6">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-3xl font-bold mb-2">Product Verification</h1>
              <p className="text-gray-600">Shipment ID: #{shipmentId}</p>
            </div>
            {shipment.isRecalled && (
              <span className="badge badge-recalled">RECALLED</span>
            )}
          </div>

          {/* QR Code */}
          <div className="flex justify-center mb-6">
            <div className="p-4 bg-white border-2 border-gray-200 rounded-lg">
              <QRCode
                value={JSON.stringify({ shipmentId: shipment.id })}
                size={200}
                level="H"
                includeMargin
              />
            </div>
          </div>

          {/* Shipment Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold mb-2">Product Details</h3>
              <dl className="space-y-2">
                <div>
                  <dt className="text-sm text-gray-600">SKU</dt>
                  <dd className="font-medium">{shipment.sku}</dd>
                </div>
                <div>
                  <dt className="text-sm text-gray-600">Quantity</dt>
                  <dd className="font-medium">{shipment.quantity} units</dd>
                </div>
                <div>
                  <dt className="text-sm text-gray-600">Status</dt>
                  <dd>
                    <span className={`badge ${getStatusColor(shipment.status)}`}>
                      {shipment.statusText}
                    </span>
                  </dd>
                </div>
              </dl>
            </div>

            <div>
              <h3 className="font-semibold mb-2">Tracking Information</h3>
              <dl className="space-y-2">
                <div>
                  <dt className="text-sm text-gray-600">Created</dt>
                  <dd className="font-medium">
                    {new Date(shipment.createdAt * 1000).toLocaleDateString()}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-gray-600">Last Updated</dt>
                  <dd className="font-medium">
                    {new Date(shipment.updatedAt * 1000).toLocaleDateString()}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-gray-600">Current Owner</dt>
                  <dd className="font-mono text-sm">
                    {shipment.currentOwner.slice(0, 6)}...{shipment.currentOwner.slice(-4)}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Authenticity Badge */}
          <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center">
              <svg className="w-6 h-6 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <div>
                <p className="font-semibold text-green-800">Verified Authentic</p>
                <p className="text-sm text-green-700">
                  This product is registered on the blockchain and verified.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Timeline */}
        <div className="card">
          <h2 className="text-2xl font-bold mb-6">Shipment Timeline</h2>
          <div className="space-y-4">
            {history.map((entry, index) => (
              <div key={index} className="flex">
                <div className="flex-shrink-0 w-12">
                  <div className="w-10 h-10 bg-primary-600 text-white rounded-full flex items-center justify-center font-bold">
                    {history.length - index}
                  </div>
                </div>
                <div className="flex-1 ml-4">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="font-medium mb-2">{entry.metadata.status || 'Update'}</p>
                    <p className="text-sm text-gray-600">
                      {new Date(entry.metadata.timestamp).toLocaleString()}
                    </p>
                    {entry.metadata.notes && (
                      <p className="text-sm mt-2">{entry.metadata.notes}</p>
                    )}
                    {entry.metadata.location && (
                      <p className="text-sm text-gray-600 mt-1">
                        📍 {entry.metadata.location}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerVerify;
