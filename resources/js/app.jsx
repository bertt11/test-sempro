import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';
import { db, firestore } from './firebase';
import { ref, onValue, update, set } from 'firebase/database';
import {
  doc,
  setDoc,
  collection,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot
} from 'firebase/firestore';
import axios from 'axios';

/* ================= UTIL ================= */

function formatDuration(ms) {
  if (!ms || ms < 0) return '00:00:00';
  const totalSeconds = Math.floor(ms / 1000);
  const hours = String(Math.floor(totalSeconds / 3600)).padStart(2, '0');
  const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  return `${hours}:${minutes}:${seconds}`;
}

/* ================= LOGIN ================= */

function LoginPage({ onLoginSuccess }) {
  const [email, setEmail] = useState('owner@example.com');
  const [password, setPassword] = useState('owner123');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await axios.post('/api/login', { email, password });
      if (res.data.success) onLoginSuccess(res.data.user);
      else setError('Login gagal');
    } catch (err) {
      setError(err.response?.data?.message || 'Login gagal / offline');
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>Login</h1>
      <form onSubmit={handleSubmit} style={{ maxWidth: 300 }}>
        <input value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" required /><br /><br />
        <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" required /><br /><br />
        {error && <p style={{ color: 'red' }}>{error}</p>}
        <button>Login</button>
      </form>
    </div>
  );
}

/* ================= ROOM TABLE (KASIR) ================= */

function RoomTable() {
  const [rooms, setRooms] = useState({});
  const [now, setNow] = useState(Date.now());
  const [newRoomId, setNewRoomId] = useState('');
  const [online, setOnline] = useState(navigator.onLine);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  useEffect(() => {
    const roomsRef = ref(db, 'rooms');
    return onValue(roomsRef, snap => setRooms(snap.val() || {}));
  }, []);

  const handleDoorAction = async (roomId) => {
    const room = rooms[roomId];
    if (!room) return;

    const isOccupied = room.status === 'occupied';

    // ===== UI OPTIMISTIC UPDATE =====
    setRooms(prev => ({
      ...prev,
      [roomId]: {
        ...room,
        status: isOccupied ? 'empty' : 'occupied',
        startedAt: isOccupied ? null : Date.now(),
      }
    }));

    // ===== KIRIM PERINTAH KE ESP =====
    try {
      if (isOccupied) {
        await axios.post('/api/door/close'); // tutup pintu
      } else {
        await axios.post('/api/door/open'); // buka pintu
      }
    } catch {
      console.warn('ESP tidak merespon (offline LAN)');
    }

    // ===== SIMPAN HISTORY =====
    if (isOccupied && room.startedAt) {
      const endTime = Date.now();
      const durationMs = endTime - room.startedAt;
      const durationHours = Math.ceil(durationMs / (1000 * 60 * 60));
      const totalCost = durationHours * 100000;

      await addDoc(collection(firestore, 'history_room'), {
        roomId,
        startedAt: new Date(room.startedAt).toISOString(),
        endedAt: new Date(endTime).toISOString(),
        durationMs,
        durationHours,
        totalCost,
        createdAt: serverTimestamp(),
      });
    }

    // ===== SYNC STATUS RUANGAN =====
    await update(ref(db, `rooms/${roomId}`), {
      status: isOccupied ? 'empty' : 'occupied',
      startedAt: isOccupied ? null : Date.now(),
    });
  };

  const handleAddRoom = async (e) => {
    e.preventDefault();
    const id = newRoomId.trim().toUpperCase();
    if (!id) return;

    const data = { id, status: 'empty', startedAt: null };
    await set(ref(db, `rooms/${id}`), data);
    await setDoc(doc(firestore, 'rooms', id), data);

    setNewRoomId('');
  };

  return (
    <div>
      <h2>
        Monitoring Ruangan
        <span style={{ marginLeft: 10, fontSize: 12 }}>
          {online ? '🟢 Online' : '🔴 Offline (LAN aktif)'}
        </span>
      </h2>

      <form onSubmit={handleAddRoom}>
        <input value={newRoomId} onChange={e => setNewRoomId(e.target.value)} placeholder="ID Ruangan" required />
        <button>Tambah</button>
      </form>

      <table border="1" cellPadding="6" style={{ marginTop: 10 }}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Status</th>
            <th>Durasi</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          {Object.values(rooms).map(r => (
            <tr key={r.id}>
              <td>{r.id}</td>
              <td>{r.status}</td>
              <td>{r.status === 'occupied' ? formatDuration(now - r.startedAt) : '00:00:00'}</td>
              <td>
                <button onClick={() => handleDoorAction(r.id)}>
                  {r.status === 'occupied' ? 'Tutup Pintu' : 'Buka Pintu'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ================= HISTORY PAGE (OWNER) ================= */

function HistoryPage() {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const q = query(collection(firestore, 'history_room'), orderBy('createdAt', 'desc'));
    return onSnapshot(q, snap => {
      setHistory(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
  }, []);

  return (
    <div style={{ marginTop: 30 }}>
      <h2>History Pemakaian</h2>
      <table border="1" cellPadding="6">
        <thead>
          <tr>
            <th>Ruangan</th>
            <th>Durasi (jam)</th>
            <th>Total Biaya</th>
            <th>Waktu</th>
          </tr>
        </thead>
        <tbody>
          {history.map(h => (
            <tr key={h.id}>
              <td>{h.roomId}</td>
              <td>{h.durationHours}</td>
              <td>Rp {h.totalCost?.toLocaleString()}</td>
              <td>{h.createdAt?.toDate ? h.createdAt.toDate().toLocaleString() : '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ================= DASHBOARD ================= */

function Dashboard({ user, onLogout }) {
  return (
    <div style={{ padding: 20 }}>
      <h1>Dashboard {user.role}</h1>
      <p>{user.name} ({user.email})</p>
      <button onClick={onLogout}>Logout</button>

      {user.role === 'kasir' && <RoomTable />}
      {user.role === 'owner' && <HistoryPage />}
    </div>
  );
}

/* ================= ROOT ================= */

function App() {
  const [user, setUser] = useState(null);

  const logout = async () => {
    try { await axios.post('/api/logout'); } catch {}
    setUser(null);
  };

  return user
    ? <Dashboard user={user} onLogout={logout} />
    : <LoginPage onLoginSuccess={setUser} />;
}

ReactDOM.createRoot(document.getElementById('app')).render(<App />);
