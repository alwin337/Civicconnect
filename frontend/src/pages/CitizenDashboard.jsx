import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth, API_URL } from '../context/AuthContext';
import LocationPicker from '../components/LocationPicker';

const SERVER_URL = 'http://localhost:5000';

const CitizenDashboard = () => {
  const { user, logout } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'roads',
    address: '',
    latitude: 9.9312,
    longitude: 76.2673,
  });
  const [image, setImage] = useState(null);
  const [message, setMessage] = useState('');

  const authHeaders = { headers: { Authorization: `Bearer ${user.token}` } };

  const fetchComplaints = async () => {
    const { data } = await axios.get(`${API_URL}/complaints`, authHeaders);
    setComplaints(data);
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) return alert('Geolocation not supported');
    navigator.geolocation.getCurrentPosition((pos) => {
      setForm((prev) => ({
        ...prev,
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      }));
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    const formData = new FormData();
    Object.entries(form).forEach(([key, val]) => formData.append(key, val));
    if (image) formData.append('beforeImage', image);

    try {
      await axios.post(`${API_URL}/complaints`, formData, {
        headers: {
          Authorization: `Bearer ${user.token}`,
          'Content-Type': 'multipart/form-data',
        },
      });
      setMessage('Complaint submitted successfully!');
      setForm((prev) => ({ ...prev, title: '', description: '', address: '' }));
      setImage(null);
      fetchComplaints();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Submission failed');
    }
  };

  return (
    <div style={{ maxWidth: 900, margin: '30px auto', fontFamily: 'sans-serif', padding: '0 16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Citizen Dashboard — {user.name}</h2>
        <button onClick={logout}>Logout</button>
      </div>

      <section style={{ border: '1px solid #ddd', padding: 20, borderRadius: 8, marginBottom: 30 }}>
        <h3>Report a Civic Issue</h3>
        {message && <p style={{ color: 'green' }}>{message}</p>}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <input
            placeholder="Title (e.g., Large pothole near MG Road)"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />
          <textarea
            placeholder="Describe the issue..."
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            required
          />
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          >
            <option value="roads">Roads</option>
            <option value="waste">Waste Management</option>
            <option value="streetlights">Streetlights</option>
            <option value="water">Water Supply</option>
            <option value="drainage">Drainage</option>
            <option value="other">Other</option>
          </select>
          <input
            placeholder="Landmark / Address (optional)"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span>Click map to set exact location ({form.latitude.toFixed(4)}, {form.longitude.toFixed(4)})</span>
              <button type="button" onClick={handleUseMyLocation}>Use My GPS</button>
            </div>
            <LocationPicker
              latitude={form.latitude}
              longitude={form.longitude}
              onSelect={(lat, lng) => setForm({ ...form, latitude: lat, longitude: lng })}
            />
          </div>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setImage(e.target.files[0])}
          />
          <button type="submit">Submit Grievance</button>
        </form>
      </section>

      <section>
        <h3>My Submitted Complaints ({complaints.length})</h3>
        {complaints.length === 0 && <p>No complaints submitted yet.</p>}
        {complaints.map((c) => (
          <div key={c._id} style={{ border: '1px solid #ddd', padding: 15, borderRadius: 8, marginBottom: 12 }}>
            <h4>{c.title} <small>({c.category} | {c.status.toUpperCase()})</small></h4>
            <p>{c.description}</p>
            <p><strong>Priority:</strong> {c.priority} | <strong>Address:</strong> {c.address || 'Pinned on map'}</p>
            <div style={{ display: 'flex', gap: 16 }}>
              {c.beforeImage && (
                <div>
                  <small>Before</small><br />
                  <img src={`${SERVER_URL}${c.beforeImage}`} alt="before" style={{ width: 160, borderRadius: 6 }} />
                </div>
              )}
              {c.afterImage && (
                <div>
                  <small>After Resolution</small><br />
                  <img src={`${SERVER_URL}${c.afterImage}`} alt="after" style={{ width: 160, borderRadius: 6 }} />
                </div>
              )}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
};

export default CitizenDashboard;