import { useAuth } from '../context/AuthContext';

const DashboardPlaceholder = ({ title }) => {
  const { user, logout } = useAuth();

  return (
    <div style={{ maxWidth: 600, margin: '60px auto', fontFamily: 'sans-serif' }}>
      <h1>{title}</h1>
      <p>
        Logged in as <strong>{user?.name}</strong> ({user?.role}
        {user?.department ? ` - ${user.department}` : ''})
      </p>
      <button onClick={logout}>Logout</button>
    </div>
  );
};

export default DashboardPlaceholder;