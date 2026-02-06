import React, { useState } from 'react';
import { useShipment } from '../context/ShipmentContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import QRCode from 'qrcode.react';

const FactoryPanel = () => {
  const { createShipment, loading } = useShipment();
  const { user } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [generatedQR, setGeneratedQR] = useState(null);
  const [formData, setFormData] = useState({
    sku: '',
    quantity: '',
    name: '',
    description: '',
    manufacturer: '',
    batchNumber: ''
  });

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const result = await createShipment({
        sku: formData.sku,
        quantity: parseInt(formData.quantity),
        metadata: {
          name: formData.name,
          description: formData.description,
          manufacturer: formData.manufacturer || user?.organizationName,
          batchNumber: formData.batchNumber
        }
      });

      toast.success('Shipment created successfully!');
      setGeneratedQR({
        shipmentId: result.shipmentId,
        sku: formData.sku
      });
      
      // Reset form
      setFormData({
        sku: '',
        quantity: '',
        name: '',
        description: '',
        manufacturer: '',
        batchNumber: ''
      });
      setShowForm(false);
    } catch (error) {
      console.error('Error creating shipment:', error);
      toast.error('Failed to create shipment');
    }
  };

  const downloadQR = () => {
    const canvas = document.getElementById('generated-qr');
    const pngUrl = canvas
      .toDataURL('image/png')
      .replace('image/png', 'image/octet-stream');
    const downloadLink = document.createElement('a');
    downloadLink.href = pngUrl;
    downloadLink.download = `shipment-${generatedQR.shipmentId}-qr.png`;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Factory Panel</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn btn-primary"
        >
          {showForm ? 'Cancel' : 'Create Shipment'}
        </button>
      </div>

      {/* Create Shipment Form */}
      {showForm && (
        <div className="card mb-6">
          <h2 className="text-xl font-semibold mb-4">Create New Shipment</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">SKU *</label>
                <input
                  type="text"
                  name="sku"
                  value={formData.sku}
                  onChange={handleInputChange}
                  className="input"
                  required
                />
              </div>

              <div>
                <label className="label">Quantity *</label>
                <input
                  type="number"
                  name="quantity"
                  value={formData.quantity}
                  onChange={handleInputChange}
                  className="input"
                  min="1"
                  required
                />
              </div>

              <div>
                <label className="label">Product Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="input"
                  required
                />
              </div>

              <div>
                <label className="label">Batch Number</label>
                <input
                  type="text"
                  name="batchNumber"
                  value={formData.batchNumber}
                  onChange={handleInputChange}
                  className="input"
                />
              </div>
            </div>

            <div>
              <label className="label">Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                className="input"
                rows="3"
              />
            </div>

            <div className="flex justify-end space-x-4">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary"
              >
                {loading ? 'Creating...' : 'Create Shipment'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Generated QR Code */}
      {generatedQR && (
        <div className="card mb-6">
          <h2 className="text-xl font-semibold mb-4">QR Code Generated</h2>
          <div className="flex flex-col items-center">
            <div className="p-4 bg-white border-2 border-gray-200 rounded-lg mb-4">
              <QRCode
                id="generated-qr"
                value={JSON.stringify(generatedQR)}
                size={256}
                level="H"
                includeMargin
              />
            </div>
            <p className="text-gray-600 mb-4">
              Shipment ID: #{generatedQR.shipmentId} | SKU: {generatedQR.sku}
            </p>
            <button onClick={downloadQR} className="btn btn-primary">
              Download QR Code
            </button>
          </div>
        </div>
      )}

      {/* Recent Shipments */}
      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Recent Shipments</h2>
        <div className="text-center py-8 text-gray-600">
          <p>No shipments yet. Create your first shipment to get started.</p>
        </div>
      </div>
    </div>
  );
};

export default FactoryPanel;
