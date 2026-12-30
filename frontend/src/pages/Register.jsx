import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const roleRedirect = {
  citizen: '/citizen',
  admin: '/admin',
  officer: '/officer',
  worker: '/worker',
};

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'citizen',
    department: '',
  });
  const [error, setError] = useState('');
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = {
        ...formData,
        department: ['officer', 'worker'].includes(formData.role)
          ? formData.department || 'other'
          : null,
      };
      const data = await register(payload);
      navigate(roleRedirect[data.role] || '/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: '60px auto', fontFamily: 'sans-serif' }}>
      <h2>Register for CivicConnect</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <input name="name" placeholder="Full Name" onChange={handleChange} required />
        <input name="email" type="email" placeholder="Email" onChange={handleChange} required />
        <input name="phone" placeholder="Phone" onChange={handleChange} />
        <input name="password" type="password" placeholder="Password" onChange={handleChange} required />

        <select name="role" value={formData.role} onChange={handleChange}>
          <option value="citizen">Citizen</option>
          <option value="admin">Admin</option>
          <option value="officer">Department Officer</option>
          <option value="worker">Field Worker</option>
        </select>

        {['officer', 'worker'].includes(formData.role) && (
          <select name="department" value={formData.department} onChange={handleChange} required>
            <option value="">Select Department</option>
            <option value="roads">Roads</option>
            <option value="waste">Waste Management</option>
            <option value="streetlights">Streetlights</option>
            <option value="water">Water Supply</option>
            <option value="drainage">Drainage</option>
            <option value="other">Other</option>
          </select>
        )}

        <button type="submit">Register</button>
      </form>
      <p style={{ marginTop: 12 }}>
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </div>
  );
};

export default Register;