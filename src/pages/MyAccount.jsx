import React, { useState, useEffect } from 'react';
import { Navigate, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import StudioPageLayout from '../components/StudioPageLayout';
import {
  User, Shield, ShoppingBag, Settings, Lock, MapPin, CreditCard,
  Mail, Users, HelpCircle, ChevronRight, Check, Trash2, Calendar,
  AlertTriangle, Upload, Eye, EyeOff, Plus
} from 'lucide-react';
import { motion } from 'framer-motion';

export default function MyAccount() {
  const { user, token, logout, updateProfile } = useAuth();
  const navigate = useNavigate();
  
  // Set tab view state
  const [activeTab, setActiveTab] = useState('overview');

  // Overview edit states
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState('Male');
  const [avatar, setAvatar] = useState('');
  const [avatarPreview, setAvatarPreview] = useState('');
  const [overviewMsg, setOverviewMsg] = useState({ type: '', text: '' });
  const [overviewLoading, setOverviewLoading] = useState(false);

  // Change password states
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [passMsg, setPassMsg] = useState({ type: '', text: '' });
  const [passLoading, setPassLoading] = useState(false);

  // Change password - Forgot password sub-flow states
  const [forgotSubStep, setForgotSubStep] = useState('none'); // 'none', 'precheck', 'select-target', 'verify-code', 'reset-form', 'success'
  const [forgotTargetInput, setForgotTargetInput] = useState('');
  const [precheckData, setPrecheckData] = useState(null);
  const [selectedMedium, setSelectedMedium] = useState('email'); // 'email' or 'phone'
  const [verificationCode, setVerificationCode] = useState('');
  const [forgotNewPass, setForgotNewPass] = useState('');
  const [forgotConfirmPass, setForgotConfirmPass] = useState('');
  const [forgotMsg, setForgotMsg] = useState({ type: '', text: '' });
  const [forgotLoading, setForgotLoading] = useState(false);

  // Orders states
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  // Address book states (Loaded dynamically from LocalStorage)
  const [addresses, setAddresses] = useState([]);
  const [newManualAddress, setNewManualAddress] = useState('');
  const [addressMsg, setAddressMsg] = useState('');

  // Payment methods states (Mock matching Pic 1)
  const [paymentCards, setPaymentCards] = useState([
    {
      id: '1',
      type: 'VISA Debit',
      last4: '9332',
      exp: '08/29',
      name: user?.name || 'John Newman',
      isDefault: true,
      expired: false
    },
    {
      id: '2',
      type: 'VISA Debit',
      last4: '3207',
      exp: '06/24',
      name: user?.name || 'John Newman',
      isDefault: false,
      expired: true
    }
  ]);
  const [showAddCard, setShowAddCard] = useState(false);
  const [newCardData, setNewCardData] = useState({ number: '', exp: '', name: '' });

  // Load user data on mount
  useEffect(() => {
    if (user) {
      setName(user.name || user.username || '');
      setUsername(user.username || '');
      setPhone(user.phone || '');
      setGender(user.gender || 'Male');
      setAvatar(user.avatar || user.image || '');
      setAvatarPreview(user.avatar || user.image || '');
      setForgotTargetInput(user.email || '');
    }
  }, [user]);

  // Fetch orders from API
  useEffect(() => {
    if ((activeTab === 'orders' || activeTab === 'details') && token) {
      setOrdersLoading(true);
      fetch('/api/orders/my', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
        .then(res => res.json())
        .then(data => {
          if (data.status === 'success' || data.success) {
            setOrders(data.data || []);
          }
        })
        .catch(err => console.error('Fetch orders error:', err))
        .finally(() => setOrdersLoading(false));
    }
  }, [activeTab, token]);

  // Load address book on mount
  useEffect(() => {
    try {
      const book = localStorage.getItem('ali_address_book');
      if (book) {
        setAddresses(JSON.parse(book));
      } else {
        // Mock default address
        const defaults = [
          { id: 'def1', address: 'Gulistan-e-Johar Block 11, Karachi', createdAt: new Date().toISOString() }
        ];
        setAddresses(defaults);
        localStorage.setItem('ali_address_book', JSON.stringify(defaults));
      }
    } catch {
      setAddresses([]);
    }
  }, [activeTab]);

  if (!user) {
    return <Navigate to="/login" replace state={{ from: '/account' }} />;
  }

  // Handle avatar upload
  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatar(reader.result);
        setAvatarPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Submit profile changes
  const handleOverviewSubmit = async (e) => {
    e.preventDefault();
    setOverviewMsg({ type: '', text: '' });
    setOverviewLoading(true);

    const result = await updateProfile({
      name,
      username,
      phone,
      gender,
      image: avatar
    });

    setOverviewLoading(false);
    if (result.success) {
      setOverviewMsg({ type: 'success', text: 'Account details updated successfully.' });
    } else {
      setOverviewMsg({ type: 'error', text: result.message || 'Failed to update details.' });
    }
  };

  // Submit password change
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPassMsg({ type: '', text: '' });

    if (newPassword !== confirmPassword) {
      setPassMsg({ type: 'error', text: 'New passwords do not match.' });
      return;
    }

    if (newPassword.length < 6) {
      setPassMsg({ type: 'error', text: 'Password must be at least 6 characters.' });
      return;
    }

    setPassLoading(true);
    try {
      const res = await fetch('/api/user/update-password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ currentPassword, newPassword })
      });
      const data = await res.json();
      setPassLoading(false);

      if (res.ok) {
        setPassMsg({ type: 'success', text: 'Password updated successfully!' });
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        setPassMsg({ type: 'error', text: data.message || 'Failed to update password.' });
      }
    } catch (err) {
      setPassLoading(false);
      setPassMsg({ type: 'error', text: 'Network error. Please try again.' });
    }
  };

  // --- FORGOT PASSWORD SUB-FLOW LOGIC ---
  const handleForgotPrecheck = async (e) => {
    e.preventDefault();
    setForgotMsg({ type: '', text: '' });
    setForgotLoading(true);

    try {
      const res = await fetch('/api/user/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: forgotTargetInput, action: 'precheck' })
      });
      const data = await res.json();
      setForgotLoading(false);

      if (res.ok && data.status === 'success') {
        setPrecheckData(data);
        // Default selection logic
        if (data.hasPhone) {
          setSelectedMedium('phone');
        } else {
          setSelectedMedium('email');
        }
        setForgotSubStep('select-target');
      } else {
        setForgotMsg({ type: 'error', text: data.message || 'Identity verification failed.' });
      }
    } catch (err) {
      setForgotLoading(false);
      setForgotMsg({ type: 'error', text: 'Network error occurred. Try again.' });
    }
  };

  const handleSendVerificationCode = async () => {
    setForgotMsg({ type: '', text: '' });
    setForgotLoading(true);

    try {
      const res = await fetch('/api/user/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: forgotTargetInput,
          selectedMedium: selectedMedium
        })
      });
      const data = await res.json();
      setForgotLoading(false);

      if (res.ok && data.status === 'success') {
        setForgotMsg({ type: 'success', text: `A 6-digit code has been sent to your ${selectedMedium}.` });
        // Dev helper alert
        if (data.devCode) {
          console.log(`[DEV ONLY] Code generated: ${data.devCode}`);
        }
        setForgotSubStep('verify-code');
      } else {
        setForgotMsg({ type: 'error', text: data.message || 'Could not send verification code.' });
      }
    } catch (err) {
      setForgotLoading(false);
      setForgotMsg({ type: 'error', text: 'Network error. Please try again.' });
    }
  };

  const handleVerifyResetCode = async (e) => {
    e.preventDefault();
    setForgotMsg({ type: '', text: '' });
    setForgotLoading(true);

    try {
      const res = await fetch('/api/user/verify-forgot-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: precheckData?.userEmail || forgotTargetInput,
          code: verificationCode.trim()
        })
      });
      const data = await res.json();
      setForgotLoading(false);

      if (res.ok && data.status === 'success') {
        setForgotMsg({ type: 'success', text: 'Code verified successfully. Set your new password.' });
        setForgotSubStep('reset-form');
      } else {
        setForgotMsg({ type: 'error', text: data.message || 'Invalid or expired code.' });
      }
    } catch (err) {
      setForgotLoading(false);
      setForgotMsg({ type: 'error', text: 'Network error. Please try again.' });
    }
  };

  const handleResetPasswordSubmit = async (e) => {
    e.preventDefault();
    setForgotMsg({ type: '', text: '' });

    if (forgotNewPass !== forgotConfirmPass) {
      setForgotMsg({ type: 'error', text: 'Passwords do not match.' });
      return;
    }

    if (forgotNewPass.length < 6) {
      setForgotMsg({ type: 'error', text: 'Password must be at least 6 characters.' });
      return;
    }

    setForgotLoading(true);
    try {
      const res = await fetch('/api/user/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: precheckData?.userEmail || forgotTargetInput,
          forgotpasswordcode: verificationCode.trim(),
          newPassword: forgotNewPass
        })
      });
      const data = await res.json();
      setForgotLoading(false);

      if (res.ok && data.status === 'success') {
        setForgotSubStep('success');
      } else {
        setForgotMsg({ type: 'error', text: data.message || 'Could not reset password.' });
      }
    } catch (err) {
      setForgotLoading(false);
      setForgotMsg({ type: 'error', text: 'Network error occurred.' });
    }
  };

  // Add address manual handler
  const handleAddManualAddress = (e) => {
    e.preventDefault();
    const addr = newManualAddress.trim();
    if (!addr) return;

    const newAddr = {
      id: Date.now().toString(),
      address: addr,
      createdAt: new Date().toISOString()
    };

    const updated = [newAddr, ...addresses];
    setAddresses(updated);
    localStorage.setItem('ali_address_book', JSON.stringify(updated));
    setNewManualAddress('');
    setAddressMsg('New address added to book.');
    setTimeout(() => setAddressMsg(''), 3000);
  };

  // Delete address handler
  const handleDeleteAddress = (id) => {
    const updated = addresses.filter(item => item.id !== id);
    setAddresses(updated);
    localStorage.setItem('ali_address_book', JSON.stringify(updated));
    setAddressMsg('Address removed successfully.');
    setTimeout(() => setAddressMsg(''), 3000);
  };

  // Add mock payment card
  const handleAddCardSubmit = (e) => {
    e.preventDefault();
    if (!newCardData.number || !newCardData.exp || !newCardData.name) return;

    const last4 = newCardData.number.slice(-4) || '9999';
    const newCard = {
      id: Date.now().toString(),
      type: 'VISA Debit',
      last4,
      exp: newCardData.exp,
      name: newCardData.name,
      isDefault: paymentCards.length === 0,
      expired: false
    };

    setPaymentCards([...paymentCards, newCard]);
    setNewCardData({ number: '', exp: '', name: '' });
    setShowAddCard(false);
  };

  // Delete payment card
  const handleDeleteCard = (cardId) => {
    setPaymentCards(paymentCards.filter(c => c.id !== cardId));
  };

  // Sidebar item list (Contact preferences, Social accounts & Premier Delivery completely removed!)
  const sidebarItems = [
    { id: 'overview', label: 'Account overview', icon: User },
    { id: 'orders', label: 'My orders', icon: ShoppingBag },
    { id: 'details', label: 'My details', icon: Settings },
    { id: 'password', label: 'Change password', icon: Lock },
    { id: 'address', label: 'Address book', icon: MapPin },
    { id: 'payment', label: 'Payment methods', icon: CreditCard },
    { id: 'giftcards', label: 'Gift cards & vouchers', icon: CreditCard },
  ];

  const infoLinks = [
    { label: 'Need help?', to: '/help-center', icon: HelpCircle },
    { label: "Where's my order?", to: '/help-center', icon: HelpCircle },
    { label: 'How do I make a return?', to: '/help-center', icon: HelpCircle },
    { label: 'I need a new returns note', to: '/help-center', icon: HelpCircle }
  ];

  return (
    <StudioPageLayout maxWidth="1100px">
      <div className="myaccount-layout-container">
        
        {/* Left Sidebar */}
        <aside className="myaccount-sidebar-panel">
          {/* User Badge */}
          <div className="myaccount-user-card glass" style={{ padding: '24px', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div className="myaccount-avatar-circle" style={{ width: '60px', height: '60px', borderRadius: '50%', overflow: 'hidden', border: '2px solid var(--accent-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.4)', flexShrink: 0 }}>
              {avatarPreview ? (
                <img src={avatarPreview} alt="User Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <span style={{ fontSize: '20px', fontWeight: 'bold', color: 'var(--accent-gold)' }}>
                  {user.name?.slice(0, 2).toUpperCase() || 'US'}
                </span>
              )}
            </div>
            <div style={{ minWidth: 0 }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '11px', display: 'block' }}>Hi,</span>
              <strong style={{ color: '#fff', fontSize: '16px', display: 'block', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                {user.name || user.username}
              </strong>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="myaccount-nav-list glass" style={{ borderRadius: '16px', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            {sidebarItems.map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setForgotSubStep('none'); // Reset password flow when switching tabs
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '14px 20px',
                    width: '100%',
                    background: isActive ? 'rgba(175, 133, 80, 0.08)' : 'none',
                    border: 'none',
                    borderLeft: isActive ? '3px solid var(--accent-gold)' : '3px solid transparent',
                    color: isActive ? 'var(--accent-gold)' : 'var(--text-primary)',
                    textAlign: 'left',
                    cursor: 'pointer',
                    fontSize: '13px',
                    fontWeight: isActive ? '600' : '400',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <Icon size={16} style={{ color: isActive ? 'var(--accent-gold)' : 'var(--text-muted)' }} />
                  <span style={{ flex: 1 }}>{item.label}</span>
                  <ChevronRight size={14} style={{ opacity: isActive ? 1 : 0.3 }} />
                </button>
              );
            })}
          </nav>

          {/* Info Links */}
          <div className="myaccount-nav-list glass" style={{ borderRadius: '16px', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            {infoLinks.map((link, idx) => (
              <Link
                key={idx}
                to={link.to}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px 20px',
                  color: 'var(--text-primary)',
                  fontSize: '13px',
                  borderBottom: idx < infoLinks.length - 1 ? '1px solid rgba(255,255,255,0.03)' : 'none',
                  transition: 'all 0.2s ease'
                }}
              >
                <link.icon size={15} style={{ color: 'var(--text-muted)' }} />
                <span style={{ flex: 1 }}>{link.label}</span>
                <ChevronRight size={14} style={{ opacity: 0.3 }} />
              </Link>
            ))}
          </div>

          {/* Sign Out Button */}
          <button
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="btn-outline"
            style={{
              padding: '14px',
              borderRadius: '12px',
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              cursor: 'pointer',
              fontWeight: '600',
              fontSize: '13px'
            }}
          >
            Sign out
          </button>
        </aside>

        {/* Right Content Panel */}
        <main className="myaccount-content-panel glass">
          
          {/* Tab: Overview / Profile Edit */}
          {activeTab === 'overview' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ width: '100%' }}>
              <h2 className="font-serif" style={{ color: '#fff', fontSize: '24px', marginBottom: '24px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '12px' }}>
                Account Overview
              </h2>

              {overviewMsg.text && (
                <div style={{
                  padding: '12px 16px',
                  borderRadius: '8px',
                  marginBottom: '20px',
                  fontSize: '13px',
                  backgroundColor: overviewMsg.type === 'success' ? 'rgba(52, 211, 153, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                  color: overviewMsg.type === 'success' ? '#34d399' : '#ef4444',
                  border: `1px solid ${overviewMsg.type === 'success' ? 'rgba(52, 211, 153, 0.2)' : 'rgba(239, 68, 68, 0.2)'}`
                }}>
                  {overviewMsg.text}
                </div>
              )}

              <form onSubmit={handleOverviewSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
                {/* Profile Pic Upload */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '24px', marginBottom: '10px' }}>
                  <div style={{ width: '90px', height: '90px', borderRadius: '50%', overflow: 'hidden', border: '2px solid var(--accent-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.3)', position: 'relative' }}>
                    {avatarPreview ? (
                      <img src={avatarPreview} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <User size={36} style={{ color: 'rgba(255,255,255,0.2)' }} />
                    )}
                  </div>
                  <div>
                    <label className="btn-gold" style={{ padding: '10px 20px', borderRadius: '8px', fontSize: '12px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: 'bold' }}>
                      <Upload size={14} /> Upload Picture
                      <input type="file" accept="image/*" onChange={handleAvatarChange} style={{ display: 'none' }} />
                    </label>
                    <span style={{ display: 'block', fontSize: '11px', color: 'var(--text-muted)', marginTop: '8px' }}>
                      Recommended: Square JPG or PNG, max 1MB.
                    </span>
                  </div>
                </div>

                {/* Input Fields (Separated from form-underlined-group labels to avoid overlapping!) */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ color: 'var(--text-muted)', fontSize: '12px', fontWeight: '600' }}>Full Name</label>
                    <div className="form-underlined-group" style={{ margin: 0 }}>
                      <input type="text" value={name} onChange={(e) => setName(e.target.value)} required style={{ width: '100%' }} />
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ color: 'var(--text-muted)', fontSize: '12px', fontWeight: '600' }}>Username</label>
                    <div className="form-underlined-group" style={{ margin: 0 }}>
                      <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} style={{ width: '100%' }} />
                    </div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ color: 'var(--text-muted)', fontSize: '12px', fontWeight: '600' }}>Email Address (read-only)</label>
                    <div className="form-underlined-group" style={{ margin: 0, opacity: 0.7 }}>
                      <input type="email" value={user.email} disabled style={{ width: '100%', color: 'var(--text-muted)', cursor: 'not-allowed' }} />
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ color: 'var(--text-muted)', fontSize: '12px', fontWeight: '600' }}>Phone Number</label>
                    <div className="form-underlined-group" style={{ margin: 0 }}>
                      <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} style={{ width: '100%' }} />
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '50%' }}>
                  <label style={{ color: 'var(--text-muted)', fontSize: '12px', fontWeight: '600' }}>Gender</label>
                  <div className="form-underlined-group" style={{ margin: 0 }}>
                    <select value={gender} onChange={(e) => setGender(e.target.value)} style={{ width: '100%', cursor: 'pointer' }}>
                      <option value="Male" style={{ background: '#1c1c1e' }}>Male</option>
                      <option value="Female" style={{ background: '#1c1c1e' }}>Female</option>
                      <option value="Other" style={{ background: '#1c1c1e' }}>Other</option>
                    </select>
                  </div>
                </div>

                <button type="submit" className="btn-gold" style={{ padding: '14px 36px', borderRadius: '10px', marginTop: '16px', alignSelf: 'flex-start', fontWeight: 'bold' }} disabled={overviewLoading}>
                  {overviewLoading ? 'Saving...' : 'Save Changes'}
                </button>
              </form>
            </motion.div>
          )}

          {/* Tab: Orders */}
          {activeTab === 'orders' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ width: '100%' }}>
              <h2 className="font-serif" style={{ color: '#fff', fontSize: '24px', marginBottom: '24px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '12px' }}>
                My Orders
              </h2>

              {ordersLoading ? (
                <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '40px 0' }}>Loading your orders...</div>
              ) : orders.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px 24px', color: 'var(--text-muted)' }}>
                  <ShoppingBag size={48} style={{ opacity: 0.3, marginBottom: '16px' }} />
                  <p>You haven't placed any orders yet.</p>
                  <Link to="/" className="btn-gold" style={{ display: 'inline-block', padding: '10px 24px', borderRadius: '10px', marginTop: '16px' }}>Shop Now</Link>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  {orders.map(order => (
                    <div key={order._id} className="glass" style={{ padding: '24px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', background: 'rgba(255,255,255,0.015)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
                        <div>
                          <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block' }}>Order Tracking ID</span>
                          <strong style={{ color: 'var(--accent-gold)', fontSize: '14px' }}>{order.trackingId}</strong>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block' }}>Date</span>
                          <span style={{ color: '#fff', fontSize: '13px' }}>{new Date(order.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '14px', paddingBottom: '14px', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                        {order.items?.map((item, idx) => (
                          <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
                            <span style={{ color: '#fff' }}>
                              {item.title || item.product?.title || 'Premium Furniture'} <span style={{ color: 'var(--text-muted)' }}>x {item.quantity}</span>
                            </span>
                            <span style={{ color: 'var(--text-secondary)' }}>${(item.price * item.quantity).toLocaleString()}</span>
                          </div>
                        ))}
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                        <div style={{ display: 'flex', gap: '16px' }}>
                          <div>
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block' }}>Payment Method</span>
                            <span style={{ color: '#fff', fontSize: '12px' }}>{order.paymentMethod === 'Card' ? 'Credit/Debit Card' : order.paymentMethod}</span>
                          </div>
                          <div>
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block' }}>Status</span>
                            <span style={{
                              fontSize: '11px',
                              fontWeight: '600',
                              color: order.paymentStatus === 'Paid' ? '#34d399' : '#af8550'
                            }}>{order.paymentStatus}</span>
                          </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block' }}>Total</span>
                          <strong style={{ color: 'var(--accent-gold)', fontSize: '16px' }}>${order.totalAmount?.toLocaleString() || order.totalPrice?.toLocaleString()}</strong>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* Tab: My Details */}
          {activeTab === 'details' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ width: '100%' }}>
              <h2 className="font-serif" style={{ color: '#fff', fontSize: '24px', marginBottom: '24px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '12px' }}>
                My Details
              </h2>

              {/* Personal Information Summary Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '32px' }}>
                <div className="glass" style={{ padding: '20px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', background: 'rgba(255,255,255,0.01)' }}>
                  <span style={{ color: 'var(--text-muted)', fontSize: '11px', display: 'block', marginBottom: '4px' }}>FULL NAME</span>
                  <span style={{ color: '#fff', fontSize: '14px', fontWeight: '600' }}>{user.name || 'Not provided'}</span>
                </div>
                <div className="glass" style={{ padding: '20px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', background: 'rgba(255,255,255,0.01)' }}>
                  <span style={{ color: 'var(--text-muted)', fontSize: '11px', display: 'block', marginBottom: '4px' }}>USERNAME</span>
                  <span style={{ color: '#fff', fontSize: '14px', fontWeight: '600' }}>{user.username || 'Not provided'}</span>
                </div>
                <div className="glass" style={{ padding: '20px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', background: 'rgba(255,255,255,0.01)' }}>
                  <span style={{ color: 'var(--text-muted)', fontSize: '11px', display: 'block', marginBottom: '4px' }}>EMAIL ADDRESS</span>
                  <span style={{ color: '#fff', fontSize: '14px', fontWeight: '600' }}>{user.email}</span>
                </div>
                <div className="glass" style={{ padding: '20px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', background: 'rgba(255,255,255,0.01)' }}>
                  <span style={{ color: 'var(--text-muted)', fontSize: '11px', display: 'block', marginBottom: '4px' }}>PHONE NUMBER</span>
                  <span style={{ color: '#fff', fontSize: '14px', fontWeight: '600' }}>{user.phone || 'Not provided'}</span>
                </div>
                <div className="glass" style={{ padding: '20px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', background: 'rgba(255,255,255,0.01)' }}>
                  <span style={{ color: 'var(--text-muted)', fontSize: '11px', display: 'block', marginBottom: '4px' }}>DATE OF BIRTH</span>
                  <span style={{ color: '#fff', fontSize: '14px', fontWeight: '600' }}>December 14, 1998</span>
                </div>
                <div className="glass" style={{ padding: '20px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', background: 'rgba(255,255,255,0.01)' }}>
                  <span style={{ color: 'var(--text-muted)', fontSize: '11px', display: 'block', marginBottom: '4px' }}>GENDER</span>
                  <span style={{ color: '#fff', fontSize: '14px', fontWeight: '600' }}>{gender}</span>
                </div>
                <div className="glass" style={{ gridColumn: 'span 2', padding: '20px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', background: 'rgba(255,255,255,0.01)' }}>
                  <span style={{ color: 'var(--text-muted)', fontSize: '11px', display: 'block', marginBottom: '4px' }}>CURRENT SHIPPING LOCATION</span>
                  <span style={{ color: '#fff', fontSize: '14px', fontWeight: '600' }}>
                    {addresses[0]?.address || 'No shipping address recorded yet.'}
                  </span>
                </div>
              </div>

              {/* Historical Orders section */}
              <h3 className="font-serif" style={{ color: '#fff', fontSize: '18px', marginBottom: '16px' }}>Order History</h3>
              {ordersLoading ? (
                <div style={{ color: 'var(--text-muted)', fontSize: '13px' }}>Loading...</div>
              ) : orders.length === 0 ? (
                <div style={{ padding: '20px', color: 'var(--text-muted)', background: 'rgba(255,255,255,0.01)', borderRadius: '12px', border: '1px dashed rgba(255,255,255,0.05)' }}>
                  No historical order purchases found.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {orders.map(order => (
                    <div key={order._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)', borderRadius: '10px' }}>
                      <div>
                        <strong style={{ color: '#fff', fontSize: '13px', display: 'block' }}>
                          {order.items?.map(i => i.title).join(', ') || 'Premium Products'}
                        </strong>
                        <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>
                          ID: {order.trackingId} &bull; {new Date(order.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <span style={{ color: 'var(--accent-gold)', fontWeight: 'bold', fontSize: '14px', display: 'block' }}>
                          ${(order.totalAmount || order.totalPrice)?.toLocaleString()}
                        </span>
                        <span style={{ color: order.paymentStatus === 'Paid' ? '#34d399' : '#af8550', fontSize: '11px', fontWeight: '600' }}>
                          {order.paymentStatus}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* Tab: Change Password */}
          {activeTab === 'password' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ width: '100%' }}>
              <h2 className="font-serif" style={{ color: '#fff', fontSize: '24px', marginBottom: '24px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '12px' }}>
                Change Password
              </h2>

              {/* Standard Password Form (Sub step: 'none') */}
              {forgotSubStep === 'none' && (
                <>
                  {passMsg.text && (
                    <div style={{
                      padding: '12px 16px',
                      borderRadius: '8px',
                      marginBottom: '20px',
                      fontSize: '13px',
                      backgroundColor: passMsg.type === 'success' ? 'rgba(52, 211, 153, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                      color: passMsg.type === 'success' ? '#34d399' : '#ef4444',
                      border: `1px solid ${passMsg.type === 'success' ? 'rgba(52, 211, 153, 0.2)' : 'rgba(239, 68, 68, 0.2)'}`
                    }}>
                      {passMsg.text}
                    </div>
                  )}

                  <form onSubmit={handlePasswordSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '450px' }}>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', position: 'relative' }}>
                      <label style={{ color: 'var(--text-muted)', fontSize: '12px', fontWeight: '600' }}>Current Password</label>
                      <div className="form-underlined-group" style={{ margin: 0 }}>
                        <input
                          type={showCurrentPass ? 'text' : 'password'}
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          required
                          style={{ paddingRight: '36px' }}
                        />
                        <button type="button" onClick={() => setShowCurrentPass(!showCurrentPass)} style={{ position: 'absolute', right: 0, bottom: '8px', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                          {showCurrentPass ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', position: 'relative' }}>
                      <label style={{ color: 'var(--text-muted)', fontSize: '12px', fontWeight: '600' }}>New Password</label>
                      <div className="form-underlined-group" style={{ margin: 0 }}>
                        <input
                          type={showNewPass ? 'text' : 'password'}
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          required
                          style={{ paddingRight: '36px' }}
                        />
                        <button type="button" onClick={() => setShowNewPass(!showNewPass)} style={{ position: 'absolute', right: 0, bottom: '8px', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                          {showNewPass ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', position: 'relative' }}>
                      <label style={{ color: 'var(--text-muted)', fontSize: '12px', fontWeight: '600' }}>Confirm New Password</label>
                      <div className="form-underlined-group" style={{ margin: 0 }}>
                        <input
                          type={showConfirmPass ? 'text' : 'password'}
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          required
                          style={{ paddingRight: '36px' }}
                        />
                        <button type="button" onClick={() => setShowConfirmPass(!showConfirmPass)} style={{ position: 'absolute', right: 0, bottom: '8px', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                          {showConfirmPass ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
                      <button type="submit" className="btn-gold" style={{ padding: '12px 32px', borderRadius: '10px', fontWeight: 'bold' }} disabled={passLoading}>
                        {passLoading ? 'Saving...' : 'Update Password'}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setForgotMsg({ type: '', text: '' });
                          setForgotSubStep('precheck');
                        }}
                        style={{ background: 'none', border: 'none', color: 'var(--accent-gold)', fontSize: '13px', cursor: 'pointer', textDecoration: 'underline' }}
                      >
                        Forgot password?
                      </button>
                    </div>
                  </form>
                </>
              )}

              {/* Forgot password step 1: Identity verification precheck */}
              {forgotSubStep === 'precheck' && (
                <div style={{ maxWidth: '450px' }}>
                  <h3 style={{ color: '#fff', fontSize: '16px', marginBottom: '14px' }}>Verify Identity</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '20px' }}>
                    Enter your registered email address or phone number to select your verification code channel.
                  </p>

                  {forgotMsg.text && (
                    <div style={{
                      padding: '12px 16px',
                      borderRadius: '8px',
                      marginBottom: '20px',
                      fontSize: '13px',
                      backgroundColor: 'rgba(239, 68, 68, 0.1)',
                      color: '#ef4444',
                      border: '1px solid rgba(239, 68, 68, 0.2)'
                    }}>
                      {forgotMsg.text}
                    </div>
                  )}

                  <form onSubmit={handleForgotPrecheck} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <label style={{ color: 'var(--text-muted)', fontSize: '12px' }}>Email Address or Phone Number</label>
                      <div className="form-underlined-group" style={{ margin: 0 }}>
                        <input
                          type="text"
                          value={forgotTargetInput}
                          onChange={(e) => setForgotTargetInput(e.target.value)}
                          required
                          placeholder="e.g. alistudio09990@gmail.com"
                        />
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '12px' }}>
                      <button type="submit" className="btn-gold" style={{ padding: '10px 24px', borderRadius: '8px', fontWeight: 'bold' }} disabled={forgotLoading}>
                        {forgotLoading ? 'Verifying...' : 'Next'}
                      </button>
                      <button type="button" onClick={() => setForgotSubStep('none')} className="btn-outline" style={{ padding: '10px 24px', borderRadius: '8px' }}>
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Forgot password step 2: Target selection choice */}
              {forgotSubStep === 'select-target' && (
                <div style={{ maxWidth: '450px' }}>
                  <h3 style={{ color: '#fff', fontSize: '16px', marginBottom: '14px' }}>Verification Channel</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '20px' }}>
                    Select where you would like to receive your 6-digit password reset verification code.
                  </p>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '24px' }}>
                    {precheckData?.hasEmail && (
                      <label style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px', borderRadius: '10px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', cursor: 'pointer' }}>
                        <input
                          type="radio"
                          name="reset-medium"
                          checked={selectedMedium === 'email'}
                          onChange={() => setSelectedMedium('email')}
                          style={{ accentColor: 'var(--accent-gold)' }}
                        />
                        <div>
                          <span style={{ color: '#fff', fontSize: '14px', fontWeight: '600', display: 'block' }}>Email Address</span>
                          <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>Send to {precheckData.email}</span>
                        </div>
                      </label>
                    )}

                    {precheckData?.hasPhone && (
                      <label style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px', borderRadius: '10px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', cursor: 'pointer' }}>
                        <input
                          type="radio"
                          name="reset-medium"
                          checked={selectedMedium === 'phone'}
                          onChange={() => setSelectedMedium('phone')}
                          style={{ accentColor: 'var(--accent-gold)' }}
                        />
                        <div>
                          <span style={{ color: '#fff', fontSize: '14px', fontWeight: '600', display: 'block' }}>Phone Number</span>
                          <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>Send to {precheckData.phone}</span>
                        </div>
                      </label>
                    )}
                  </div>

                  <div style={{ display: 'flex', gap: '12px' }}>
                    <button type="button" onClick={handleSendVerificationCode} className="btn-gold" style={{ padding: '10px 24px', borderRadius: '8px', fontWeight: 'bold' }} disabled={forgotLoading}>
                      {forgotLoading ? 'Sending...' : 'Send Code'}
                    </button>
                    <button type="button" onClick={() => setForgotSubStep('precheck')} className="btn-outline" style={{ padding: '10px 24px', borderRadius: '8px' }}>
                      Back
                    </button>
                  </div>
                </div>
              )}

              {/* Forgot password step 3: Enter verification code */}
              {forgotSubStep === 'verify-code' && (
                <div style={{ maxWidth: '450px' }}>
                  <h3 style={{ color: '#fff', fontSize: '16px', marginBottom: '14px' }}>Verify Code</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '20px' }}>
                    Enter the 6-digit verification code sent to your {selectedMedium === 'phone' ? 'Phone number' : 'Email address'}.
                  </p>

                  {forgotMsg.text && (
                    <div style={{
                      padding: '12px 16px',
                      borderRadius: '8px',
                      marginBottom: '20px',
                      fontSize: '13px',
                      backgroundColor: forgotMsg.type === 'success' ? 'rgba(52, 211, 153, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                      color: forgotMsg.type === 'success' ? '#34d399' : '#ef4444',
                      border: `1px solid ${forgotMsg.type === 'success' ? 'rgba(52, 211, 153, 0.2)' : 'rgba(239, 68, 68, 0.2)'}`
                    }}>
                      {forgotMsg.text}
                    </div>
                  )}

                  <form onSubmit={handleVerifyResetCode} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <label style={{ color: 'var(--text-muted)', fontSize: '12px' }}>6-Digit Verification Code</label>
                      <div className="form-underlined-group" style={{ margin: 0 }}>
                        <input
                          type="text"
                          value={verificationCode}
                          onChange={(e) => setVerificationCode(e.target.value.slice(0, 6))}
                          required
                          placeholder="e.g. 123456"
                          style={{ letterSpacing: '0.2em', fontWeight: 'bold' }}
                        />
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '12px' }}>
                      <button type="submit" className="btn-gold" style={{ padding: '10px 24px', borderRadius: '8px', fontWeight: 'bold' }} disabled={forgotLoading}>
                        {forgotLoading ? 'Verifying...' : 'Verify Code'}
                      </button>
                      <button type="button" onClick={handleSendVerificationCode} className="btn-outline" style={{ padding: '10px 24px', borderRadius: '8px' }} disabled={forgotLoading}>
                        Resend Code
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Forgot password step 4: Enter new password */}
              {forgotSubStep === 'reset-form' && (
                <div style={{ maxWidth: '450px' }}>
                  <h3 style={{ color: '#fff', fontSize: '16px', marginBottom: '14px' }}>Reset Password</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '20px' }}>
                    Set your new account password credentials.
                  </p>

                  {forgotMsg.text && (
                    <div style={{
                      padding: '12px 16px',
                      borderRadius: '8px',
                      marginBottom: '20px',
                      fontSize: '13px',
                      backgroundColor: 'rgba(239, 68, 68, 0.1)',
                      color: '#ef4444',
                      border: '1px solid rgba(239, 68, 68, 0.2)'
                    }}>
                      {forgotMsg.text}
                    </div>
                  )}

                  <form onSubmit={handleResetPasswordSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <label style={{ color: 'var(--text-muted)', fontSize: '12px' }}>New Password</label>
                      <div className="form-underlined-group" style={{ margin: 0 }}>
                        <input
                          type="password"
                          value={forgotNewPass}
                          onChange={(e) => setForgotNewPass(e.target.value)}
                          required
                        />
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <label style={{ color: 'var(--text-muted)', fontSize: '12px' }}>Confirm New Password</label>
                      <div className="form-underlined-group" style={{ margin: 0 }}>
                        <input
                          type="password"
                          value={forgotConfirmPass}
                          onChange={(e) => setForgotConfirmPass(e.target.value)}
                          required
                        />
                      </div>
                    </div>

                    <button type="submit" className="btn-gold" style={{ padding: '10px 24px', borderRadius: '8px', fontWeight: 'bold', alignSelf: 'flex-start' }} disabled={forgotLoading}>
                      {forgotLoading ? 'Updating...' : 'Reset Password'}
                    </button>
                  </form>
                </div>
              )}

              {/* Forgot password step 5: Success message */}
              {forgotSubStep === 'success' && (
                <div style={{ maxWidth: '450px', textAlign: 'center', padding: '30px 10px' }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: 'rgba(52, 211, 153, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', border: '1px solid rgba(52, 211, 153, 0.2)' }}>
                    <Check size={24} style={{ color: '#34d399' }} />
                  </div>
                  <h3 style={{ color: '#fff', fontSize: '18px', marginBottom: '8px' }}>Password Reset Successful</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '24px' }}>
                    Your password has been updated. You can now use your new password.
                  </p>
                  <button type="button" onClick={() => setForgotSubStep('none')} className="btn-gold" style={{ padding: '10px 24px', borderRadius: '8px', fontWeight: 'bold' }}>
                    Return to Login/Form
                  </button>
                </div>
              )}
            </motion.div>
          )}

          {/* Tab: Address Book */}
          {activeTab === 'address' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ width: '100%' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '12px' }}>
                <h2 className="font-serif" style={{ color: '#fff', fontSize: '24px', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <MapPin size={22} style={{ color: 'var(--accent-gold)' }} /> ADDRESS BOOK
                </h2>
              </div>

              {addressMsg && (
                <div style={{
                  padding: '10px 14px',
                  borderRadius: '8px',
                  marginBottom: '20px',
                  fontSize: '13px',
                  backgroundColor: 'rgba(175, 133, 80, 0.1)',
                  color: 'var(--accent-gold)',
                  border: '1px solid rgba(175, 133, 80, 0.2)'
                }}>
                  {addressMsg}
                </div>
              )}

              {/* Add manual address form */}
              <form onSubmit={handleAddManualAddress} style={{
                background: 'rgba(255,255,255,0.015)',
                padding: '20px',
                borderRadius: '12px',
                border: '1px solid rgba(255,255,255,0.05)',
                marginBottom: '24px',
                display: 'flex',
                gap: '12px',
                alignItems: 'flex-end'
              }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
                  <label style={{ color: 'var(--text-muted)', fontSize: '11px', fontWeight: '600' }}>ADD NEW ADDRESS</label>
                  <div className="form-underlined-group" style={{ margin: 0 }}>
                    <input
                      type="text"
                      placeholder="e.g. Gulistan-e-Johar Block 11, Karachi"
                      value={newManualAddress}
                      onChange={(e) => setNewManualAddress(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <button type="submit" className="btn-gold" style={{ padding: '10px 20px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 'bold' }}>
                  <Plus size={14} /> Add Address
                </button>
              </form>

              {/* Saved Locations List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {addresses.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)', fontSize: '13px' }}>
                    No addresses saved yet. Locations set during checkout will appear here.
                  </div>
                ) : (
                  addresses.map((item, idx) => (
                    <div
                      key={item.id || idx}
                      style={{
                        background: 'rgba(255,255,255,0.01)',
                        border: '1px solid rgba(255,255,255,0.04)',
                        borderRadius: '12px',
                        padding: '20px 24px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}
                    >
                      <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: idx === 0 ? 'var(--accent-gold)' : 'rgba(255,255,255,0.2)' }} />
                        <div>
                          <strong style={{ color: '#fff', fontSize: '14px', display: 'block', marginBottom: '4px' }}>
                            {item.address}
                          </strong>
                          <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>
                            {idx === 0 ? 'Latest / Primary Address' : `Added on ${new Date(item.createdAt || Date.now()).toLocaleDateString()}`}
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => handleDeleteAddress(item.id)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'rgba(255,255,255,0.25)',
                          cursor: 'pointer',
                          padding: '6px',
                          borderRadius: '6px',
                          transition: 'all 0.2s'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.color = '#ef4444'}
                        onMouseLeave={(e) => e.currentTarget.style.color = 'rgba(255,255,255,0.25)'}
                        title="Remove Address"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          )}

          {/* Tab: Payment methods (Pic 1 design) */}
          {activeTab === 'payment' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ width: '100%' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '12px', flexWrap: 'wrap', gap: '12px' }}>
                <h2 className="font-serif" style={{ color: '#fff', fontSize: '24px', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CreditCard size={22} style={{ color: 'var(--accent-gold)' }} /> PAYMENT METHODS
                </h2>
                <button
                  onClick={() => setShowAddCard(!showAddCard)}
                  className="btn-outline"
                  style={{ padding: '8px 16px', borderRadius: '8px', fontSize: '11px', fontWeight: 'bold', textTransform: 'uppercase' }}
                >
                  {showAddCard ? 'Cancel' : 'ADD NEW PAYMENT METHOD'}
                </button>
              </div>

              {/* Add Mock Card Form */}
              {showAddCard && (
                <motion.form
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  onSubmit={handleAddCardSubmit}
                  style={{
                    background: 'rgba(255,255,255,0.02)',
                    padding: '20px',
                    borderRadius: '12px',
                    border: '1px solid rgba(255,255,255,0.05)',
                    marginBottom: '24px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '16px'
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ color: 'var(--text-muted)', fontSize: '11px' }}>Card Number</label>
                    <div className="form-underlined-group" style={{ margin: 0 }}>
                      <input
                        type="text"
                        placeholder="1234 5678 1234 5678"
                        value={newCardData.number}
                        onChange={(e) => setNewCardData({ ...newCardData, number: e.target.value.replace(/\D/g, '').slice(0, 16) })}
                        required
                      />
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <label style={{ color: 'var(--text-muted)', fontSize: '11px' }}>Expiry Date</label>
                      <div className="form-underlined-group" style={{ margin: 0 }}>
                        <input
                          type="text"
                          placeholder="MM/YY"
                          value={newCardData.exp}
                          onChange={(e) => setNewCardData({ ...newCardData, exp: e.target.value.slice(0, 5) })}
                          required
                        />
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <label style={{ color: 'var(--text-muted)', fontSize: '11px' }}>Name on Card</label>
                      <div className="form-underlined-group" style={{ margin: 0 }}>
                        <input
                          type="text"
                          placeholder="John Newman"
                          value={newCardData.name}
                          onChange={(e) => setNewCardData({ ...newCardData, name: e.target.value })}
                          required
                        />
                      </div>
                    </div>
                  </div>
                  <button type="submit" className="btn-gold" style={{ padding: '10px 20px', borderRadius: '8px', fontSize: '12px', alignSelf: 'flex-start', fontWeight: 'bold' }}>
                    Save Method
                  </button>
                </motion.form>
              )}

              {/* Cards List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {paymentCards.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
                    No payment methods saved.
                  </div>
                ) : (
                  paymentCards.map(card => (
                    <div
                      key={card.id}
                      style={{
                        background: 'rgba(255,255,255,0.015)',
                        border: '1px solid rgba(255,255,255,0.04)',
                        borderRadius: '12px',
                        overflow: 'hidden'
                      }}
                    >
                      <div style={{ padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                          {/* VISA Chip */}
                          <div style={{ background: 'rgba(255,255,255,0.04)', padding: '6px 12px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', color: 'var(--accent-gold)', border: '1px solid rgba(255,255,255,0.05)' }}>
                            {card.type.split(' ')[0]}
                          </div>
                          <div>
                            <strong style={{ color: '#fff', fontSize: '15px', display: 'block' }}>
                              {card.type} (•••• {card.last4})
                            </strong>
                            <span style={{ color: card.expired ? '#ef4444' : 'var(--text-muted)', fontSize: '13px', display: 'block', margin: '4px 0' }}>
                              Exp: {card.exp}
                            </span>
                            <span style={{ color: 'var(--text-secondary)', fontSize: '13px', display: 'block' }}>
                              {card.name}
                            </span>
                            {card.isDefault && (
                              <span style={{ display: 'block', color: 'var(--text-muted)', fontSize: '12px', marginTop: '12px', fontStyle: 'italic' }}>
                                This is your default payment method
                              </span>
                            )}
                          </div>
                        </div>

                        <button
                          onClick={() => handleDeleteCard(card.id)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: 'rgba(255,255,255,0.3)',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            fontSize: '11px',
                            fontWeight: 'bold',
                            textTransform: 'uppercase',
                            transition: 'color 0.2s'
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.color = '#ef4444'}
                          onMouseLeave={(e) => e.currentTarget.style.color = 'rgba(255,255,255,0.3)'}
                        >
                          <Trash2 size={14} /> DELETE
                        </button>
                      </div>

                      {/* Expiry Banner warning matching Pic 1 */}
                      {card.expired && (
                        <div style={{
                          backgroundColor: 'rgba(175, 133, 80, 0.1)',
                          borderTop: '1px solid rgba(175, 133, 80, 0.15)',
                          padding: '12px 24px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          color: 'var(--accent-gold)',
                          fontSize: '12px'
                        }}>
                          <AlertTriangle size={14} />
                          <span>This card has expired.</span>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          )}

          {/* Tab: Gift cards & vouchers */}
          {activeTab === 'giftcards' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ width: '100%' }}>
              <h2 className="font-serif" style={{ color: '#fff', fontSize: '24px', marginBottom: '24px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '12px' }}>
                Gift cards & vouchers
              </h2>

              <div style={{ padding: '40px 20px', textAlign: 'center', border: '1px dashed rgba(255,255,255,0.08)', borderRadius: '12px', background: 'rgba(255,255,255,0.01)' }}>
                <Settings size={40} style={{ color: 'var(--accent-gold)', opacity: 0.5, marginBottom: '16px' }} />
                <h4 style={{ color: '#fff', marginBottom: '8px', fontSize: '15px' }}>Gift Voucher Feature</h4>
                <p style={{ color: 'var(--text-muted)', fontSize: '13px', maxWidth: '400px', margin: '0 auto' }}>
                  No active vouchers or gift cards linked to this account. You can apply gift codes during the checkout process.
                </p>
              </div>
            </motion.div>
          )}

        </main>
      </div>
    </StudioPageLayout>
  );
}
