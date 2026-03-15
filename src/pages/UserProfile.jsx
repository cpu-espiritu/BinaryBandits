import { useAuth } from '../hooks/useAuth';

export default function UserProfile() {
  const { user, signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <div style={{ padding: '20px' }}>
      <h2>User Profile</h2>
      {user && (
        <div>
          <p><strong>Email:</strong> {user.email}</p>
          <p><strong>User ID:</strong> {user.id}</p>
          <button onClick={handleSignOut} style={{ padding: '8px 16px', marginTop: '10px' }}>
            Sign Out
          </button>
        </div>
      )}
    </div>
  );
}