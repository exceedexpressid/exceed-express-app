import React, { useState, useEffect } from 'react';
import { 
  Package, PlusCircle, Truck, Clock, Wallet, BarChart2, 
  MapPin, Phone, MessageCircle, CheckCircle, Search, 
  ArrowLeft, Send, Lock, User
} from 'lucide-react';

export default function App() {
  // --- STATE APLIKASI ---
  const [userProfile, setUserProfile] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('jemput');
  const [adminTab, setAdminTab] = useState('dashboard');
  const [currentTime, setCurrentTime] = useState(new Date());
  
  // State khusus form login
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Data State (Disimpan sementara di memori layar)
  const [pickups, setPickups] = useState<any[]>([
    { id: '1', olshopName: 'Toko Contoh', address: 'Jl. Merdeka No. 1', packageCount: 2, phone: '08123456789', status: 'pending' }
  ]);
  const [packages, setPackages] = useState<any[]>([]);
  const [couriers, setCouriers] = useState<any[]>([
    { id: 'k1', kode: 'K-001', nama: 'Kurir Andi', phone: '08111' }
  ]);
  const [olshops, setOlshops] = useState<any[]>([
    { id: 'o1', nama: 'Toko Contoh', alamat: 'Jl. Merdeka No. 1', phone: '08123456789' }
  ]);
  const [zones, setZones] = useState<any[]>([
    { id: 'z1', nama: 'Dalam Kota', harga: 15000 },
    { id: 'z2', nama: 'Luar Kota', harga: 25000 }
  ]);
  
  const kurirName = userProfile ? userProfile.name : "";
  const kurirId = userProfile ? userProfile.id : "";

  // Jam berjalan
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // --- FUNGSI INTEGRASI SPREADSHEET (URL ANDA SUDAH MASUK) ---
  const simpanKeSpreadsheet = async (tipeData: string, data: any) => {
    console.log(`Menyimpan ${tipeData} ke Spreadsheet...`, data);
    
    // URL Google Script Anda yang asli
    const url = "https://script.google.com/macros/s/AKfycby--MhCFPleW9ILJAqXuEnMRDXtCXWfs0mjZp76pi7k6zTmC3DbxJNsF57x5yDj9RI/exec"; 

    try {
      // Mengirim data ke Google Sheets secara otomatis (di latar belakang)
      fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: tipeData, ...data })
      });
    } catch (error) {
      console.error("Gagal mengirim data ke spreadsheet", error);
    }
  };

  // --- LOGIC LOGIN ---
  const handleLogin = (e: any) => {
    e.preventDefault();
    setLoginError('');

    const uname = loginUsername.trim();
    const pass = loginPassword.trim();

    // Cek jika yang login adalah Admin
    if (uname.toLowerCase() === 'admin' && pass === 'admin123') {
      setUserProfile({ role: 'admin', id: 'ADM-01', name: 'Admin Pusat' });
      setLoginUsername('');
      setLoginPassword('');
    } else {
      // Cek ke database kurir
      const kurirDitemukan = couriers.find(k => k.kode.toLowerCase() === uname.toLowerCase() && k.phone === pass);
      
      if (kurirDitemukan) {
        setUserProfile({ role: 'kurir', id: kurirDitemukan.kode, name: kurirDitemukan.nama });
        setLoginUsername('');
        setLoginPassword('');
      } else {
        setLoginError('Username atau Password salah!');
      }
    }
  };

  // --- HELPERS ---
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount || 0);
  };
  const formatTime = (dateObj: Date) => {
    return dateObj.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  };
  const getTodayDateString = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };
  const generateId = () => Math.random().toString(36).substr(2, 9);
 
  // --- MENU COMPONENTS (KURIR) ---
  const TugasJemput = () => {
    const [selectedPickup, setSelectedPickup] = useState<any>(null);

    const handleUpdateStatus = (id: string, newStatus: string) => {
      setPickups(prev => prev.map(p => p.id === id ? { ...p, status: newStatus } : p));
      setSelectedPickup(null);
    };

    return (
      <div className="p-4 pb-24">
        <h2 className="text-xl font-bold mb-4 text-gray-800">Tugas Jemput Hari Ini</h2>
        {selectedPickup ? (
          <div className="bg-white p-5 rounded-xl shadow-md border border-gray-100">
            <button onClick={() => setSelectedPickup(null)} className="flex items-center text-blue-600 mb-4">
              <ArrowLeft size={18} className="mr-1" /> Kembali
            </button>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">{selectedPickup.olshopName}</h3>
            <div className="space-y-3 text-sm text-gray-600 mb-6">
              <p className="flex items-start"><MapPin size={18} className="mr-2 text-red-500 mt-0.5" /> {selectedPickup.address}</p>
              <p className="flex items-center"><Package size={18} className="mr-2 text-blue-500" /> {selectedPickup.packageCount} Paket</p>
              <p className="flex items-center"><Phone size={18} className="mr-2 text-green-500" /> {selectedPickup.phone}</p>
            </div>
            {selectedPickup.status === 'pending' ? (
              <button onClick={() => handleUpdateStatus(selectedPickup.id, 'taken')} className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700">Ambil Tugas</button>
            ) : selectedPickup.status === 'taken' ? (
              <div className="flex gap-2">
                <button onClick={() => handleUpdateStatus(selectedPickup.id, 'picked_up')} className="flex-1 bg-green-600 text-white font-bold py-3 rounded-lg hover:bg-green-700">Sudah Dijemput</button>
                <button onClick={() => handleUpdateStatus(selectedPickup.id, 'pending')} className="flex-1 bg-red-100 text-red-600 font-bold py-3 rounded-lg hover:bg-red-200">Batalkan</button>
              </div>
            ) : (
               <div className="w-full bg-gray-100 text-green-600 font-bold py-3 rounded-lg text-center flex items-center justify-center"><CheckCircle size={18} className="mr-2" /> Selesai Dijemput</div>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {pickups.filter(p => p.status !== 'picked_up').length === 0 && <p className="text-gray-500 text-center mt-10">Tidak ada tugas jemput saat ini.</p>}
            {pickups.filter(p => p.status !== 'picked_up').map(pickup => (
              <div key={pickup.id} onClick={() => setSelectedPickup(pickup)} className={`p-4 rounded-xl shadow-sm border cursor-pointer transition-all ${pickup.status === 'taken' ? 'bg-blue-50 border-blue-200' : 'bg-white border-gray-200'}`}>
                <div className="flex justify-between items-center"><h3 className="font-bold text-gray-800 text-lg">{pickup.olshopName}</h3>{pickup.status === 'taken' && <span className="text-xs bg-blue-500 text-white px-2 py-1 rounded-full font-medium">Diambil</span>}</div>
                <p className="text-sm text-gray-500 mt-1 truncate">{pickup.address}</p>
                <p className="text-sm text-gray-600 mt-2 font-medium">{pickup.packageCount} Paket</p>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  const InputPaket = () => {
    const defaultOngkir = zones.length > 0 ? zones[0].harga.toString() : "15000";
    const [formData, setFormData] = useState({
      olshopName: '', customerName: '', address: '', customerPhone: '',
      hargaPaket: '', ongkir: defaultOngkir, tambahanOngkir: '', adaTambahan: false
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const totalTagihan = (Number(formData.hargaPaket) || 0) + (Number(formData.ongkir) || 0) + (formData.adaTambahan ? (Number(formData.tambahanOngkir) || 0) : 0);

    const handleSubmit = async (e: any) => {
      e.preventDefault();
      setIsSubmitting(true);
      const newId = `EXC${Math.floor(100000 + Math.random() * 900000)}`;
      const newPackage = {
        id: generateId(),
        packageId: newId, olshopName: formData.olshopName, customerName: formData.customerName,
        address: formData.address, customerPhone: formData.customerPhone, hargaPaket: Number(formData.hargaPaket) || 0,
        ongkir: Number(formData.ongkir) || 0, tambahanOngkir: formData.adaTambahan ? (Number(formData.tambahanOngkir) || 0) : 0,
        totalTagihan: totalTagihan, kurirId: kurirId, status: 'siap_antar', timestamp: Date.now(),
        dateString: getTodayDateString(), metodeBayar: '', catatan: ''
      };

      setPackages(prev => [newPackage, ...prev]);
      
      // Mengirim data ke Google Sheet tab "InputPaket"
      simpanKeSpreadsheet('InputPaket', newPackage); 
      
      alert(`Paket ${newId} berhasil diinput!\nData sedang dikirim ke Spreadsheet Anda.`);
      
      setFormData({ olshopName: '', customerName: '', address: '', customerPhone: '', hargaPaket: '', ongkir: defaultOngkir, tambahanOngkir: '', adaTambahan: false });
      setIsSubmitting(false);
      setActiveTab('antar');
    };

    return (
      <div className="p-4 pb-24">
        <h2 className="text-xl font-bold mb-4 text-gray-800 flex items-center"><PlusCircle className="mr-2 text-blue-600" /> Input Paket Baru</h2>
        <form onSubmit={handleSubmit} className="space-y-4 bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <div><label className="block text-xs font-bold text-gray-500 mb-1">ID PAKET</label><input type="text" value="(Otomatis)" disabled className="w-full p-3 bg-gray-100 rounded-lg text-gray-500 text-sm border border-gray-200" /></div>
          <div>
            <label className="block text-xs font-bold text-gray-500 mb-1">Nama Olshop</label>
            <input type="text" list="olshops_list" required value={formData.olshopName} onChange={(e) => setFormData({...formData, olshopName: e.target.value})} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Ketik atau pilih olshop" />
            <datalist id="olshops_list">{olshops.map(o => <option key={o.id} value={o.nama} />)}</datalist>
          </div>
          <div><label className="block text-xs font-bold text-gray-500 mb-1">Nama Customer</label><input type="text" required value={formData.customerName} onChange={(e) => setFormData({...formData, customerName: e.target.value})} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" /></div>
          <div><label className="block text-xs font-bold text-gray-500 mb-1">Alamat Lengkap</label><textarea required rows={2} value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" /></div>
          <div><label className="block text-xs font-bold text-gray-500 mb-1">Nomor HP Customer</label><input type="tel" required value={formData.customerPhone} onChange={(e) => setFormData({...formData, customerPhone: e.target.value})} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="08..." /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-xs font-bold text-gray-500 mb-1">Harga Paket (Rp)</label><input type="number" required value={formData.hargaPaket} onChange={(e) => setFormData({...formData, hargaPaket: e.target.value})} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="0" /></div>
            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1">Ongkir Dasar</label>
              <select value={formData.ongkir} onChange={(e) => setFormData({...formData, ongkir: e.target.value})} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white">
                {zones.map(z => <option key={z.id} value={z.harga}>{z.nama} (Rp {z.harga.toLocaleString('id-ID')})</option>)}
                {zones.length === 0 && <option value="15000">Default (Rp 15.000)</option>}
              </select>
            </div>
          </div>
          <div className="border border-gray-200 p-3 rounded-lg">
            <label className="flex items-center text-sm font-bold text-gray-700 mb-2 cursor-pointer">
              <input type="checkbox" className="mr-2 w-4 h-4 text-blue-600" checked={formData.adaTambahan} onChange={(e) => setFormData({...formData, adaTambahan: e.target.checked})} /> Ada Tambahan Ongkir / Volume?
            </label>
            {formData.adaTambahan && <input type="number" placeholder="Nominal (Rp)" required={formData.adaTambahan} value={formData.tambahanOngkir} onChange={(e) => setFormData({...formData, tambahanOngkir: e.target.value})} className="w-full p-3 mt-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />}
          </div>
          <div className="bg-blue-50 p-4 rounded-lg flex justify-between items-center"><span className="font-bold text-blue-800">Total Tagihan:</span><span className="text-xl font-black text-blue-700">{formatCurrency(totalTagihan)}</span></div>
          <button type="submit" disabled={isSubmitting} className="w-full bg-blue-600 text-white font-bold py-4 rounded-lg shadow-lg hover:bg-blue-700 flex justify-center items-center">{isSubmitting ? 'Menyimpan...' : 'Submit (Siap Antar)'} <Send size={18} className="ml-2" /></button>
        </form>
      </div>
    );
  };

  const ListAntar = () => {
    const [selectedPkg, setSelectedPkg] = useState<any>(null);
    const [updateForm, setUpdateForm] = useState({ status: 'Sukses', metodeBayar: 'Cash', catatan: '' });
    const antaran = packages.filter(p => (p.status === 'siap_antar' || p.status === 'pending') && p.kurirId === kurirId);

    const openModal = (pkg: any) => { setSelectedPkg(pkg); setUpdateForm({ status: 'Sukses', metodeBayar: pkg.metodeBayar || 'Cash', catatan: pkg.catatan || '' }); };

    const handleUpdate = () => {
      const updatedData = { status: updateForm.status.toLowerCase(), metodeBayar: updateForm.metodeBayar, catatan: updateForm.catatan, updatedAt: Date.now() };
      setPackages(prev => prev.map(p => p.id === selectedPkg.id ? { ...p, ...updatedData } : p));
      
      // Mengirim data ke Google Sheet tab "UpdateStatus"
      simpanKeSpreadsheet('UpdateStatus', { packageId: selectedPkg.packageId, ...updatedData }); 
      
      alert(`Status diupdate!\n(Data dikirim ke Spreadsheet)`);
      setSelectedPkg(null);
    };

    if (selectedPkg) {
      return (
        <div className="p-4 pb-24">
          <button onClick={() => setSelectedPkg(null)} className="flex items-center text-blue-600 mb-4 bg-white px-3 py-2 rounded-lg shadow-sm"><ArrowLeft size={18} className="mr-1" /> Kembali</button>
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="bg-gray-800 p-4 text-white flex justify-between items-center"><div><p className="text-xs text-gray-400">ID PAKET</p><p className="font-mono font-bold text-lg">{selectedPkg.packageId}</p></div><div className="text-right"><p className="text-xs text-gray-400">TAGIHAN</p><p className="font-bold text-lg text-green-400">{formatCurrency(selectedPkg.totalTagihan)}</p></div></div>
            <div className="p-4 space-y-3">
              <div className="grid grid-cols-2 gap-2 text-sm border-b pb-3 border-gray-100">
                <div><span className="text-gray-500 block text-xs">Olshop</span> <span className="font-semibold">{selectedPkg.olshopName}</span></div>
                <div><span className="text-gray-500 block text-xs">Customer</span> <span className="font-semibold">{selectedPkg.customerName}</span></div>
                <div className="col-span-2"><span className="text-gray-500 block text-xs">Alamat</span> {selectedPkg.address}</div>
              </div>
              <div className="pt-2 space-y-4">
                <h4 className="font-bold text-gray-800 border-l-4 border-blue-500 pl-2">Update Status</h4>
                <select value={updateForm.status} onChange={(e) => setUpdateForm({...updateForm, status: e.target.value})} className="w-full p-3 border border-gray-300 rounded-lg bg-gray-50 font-bold outline-none"><option value="Sukses">Sukses Diantar</option><option value="Pending">Pending (Reschedule)</option><option value="Cancel">Cancel (Retur)</option></select>
                {updateForm.status === 'Sukses' && (
                  <div className="grid grid-cols-3 gap-2">{['Cash', 'TF Kantor', 'TF Olshop'].map(m => <button key={m} onClick={() => setUpdateForm({...updateForm, metodeBayar: m})} className={`p-2 text-sm rounded-lg border ${updateForm.metodeBayar === m ? 'bg-blue-100 border-blue-500 text-blue-700 font-bold' : 'bg-white'}`}>{m}</button>)}</div>
                )}
                {(updateForm.status === 'Pending' || updateForm.status === 'Cancel') && <textarea required value={updateForm.catatan} onChange={(e) => setUpdateForm({...updateForm, catatan: e.target.value})} placeholder="Alasan..." className="w-full p-3 border border-red-300 rounded-lg outline-none" />}
                <button onClick={handleUpdate} className={`w-full font-bold py-4 rounded-lg text-white ${updateForm.status === 'Sukses' ? 'bg-green-600' : 'bg-orange-500'}`}>Submit Status</button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="p-4 pb-24">
        <h2 className="text-xl font-bold text-gray-800 flex items-center mb-4"><Truck className="mr-2 text-blue-600" /> List Antar</h2>
        <div className="space-y-4">
          {antaran.length === 0 && <p className="text-center py-10 text-gray-500">Tidak ada paket siap antar.</p>}
          {antaran.map(pkg => (
            <div key={pkg.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="p-4 cursor-pointer flex items-start" onClick={() => openModal(pkg)}>
                <div className="bg-blue-100 p-3 rounded-lg mr-4"><Package className="text-blue-600" size={24} /></div>
                <div className="flex-1"><p className="font-mono font-bold text-gray-800 text-sm">{pkg.packageId}</p><h3 className="font-bold text-lg leading-tight mt-1">{pkg.customerName}</h3><p className="text-xs text-gray-500 mt-1 line-clamp-1">{pkg.address}</p><p className="text-sm font-bold text-blue-600 mt-2">{formatCurrency(pkg.totalTagihan)}</p></div>
              </div>
              <div className="flex border-t border-gray-100">
                <a href={`https://wa.me/${pkg.customerPhone}`} target="_blank" rel="noreferrer" className="flex-1 py-3 text-center text-green-600 flex justify-center font-medium border-r"><MessageCircle size={18} className="mr-2" /> WhatsApp</a>
                <a href={`tel:${pkg.customerPhone}`} className="flex-1 py-3 text-center text-blue-600 flex justify-center font-medium"><Phone size={18} className="mr-2" /> Telepon</a>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const Riwayat = () => {
    const [filterDate, setFilterDate] = useState(getTodayDateString());
    const riwayatList = packages.filter(p => (p.status === 'sukses' || p.status === 'cancel' || p.status === 'pending') && p.dateString === filterDate && p.kurirId === kurirId);
    return (
      <div className="p-4 pb-24">
        <h2 className="text-xl font-bold mb-4 text-gray-800 flex items-center"><Clock className="mr-2 text-blue-600" /> Riwayat Paket</h2>
        <input type="date" value={filterDate} onChange={(e) => setFilterDate(e.target.value)} className="w-full bg-white p-3 rounded-lg shadow-sm border border-gray-100 mb-4 font-medium outline-none" />
        <div className="space-y-3">
          {riwayatList.map(pkg => (
            <div key={pkg.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
              <div className="flex justify-between items-start mb-2"><div><p className="font-mono text-xs text-gray-500">{pkg.packageId}</p><p className="font-bold text-gray-800">{pkg.customerName}</p></div><span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase ${pkg.status==='sukses'?'bg-green-100 text-green-600':pkg.status==='cancel'?'bg-red-100 text-red-600':'bg-orange-100 text-orange-600'}`}>{pkg.status}</span></div>
              <div className="flex justify-between items-end mt-3 text-sm"><div className="text-gray-500 text-xs"><p>{pkg.olshopName}</p></div><p className="font-bold">{formatCurrency(pkg.totalTagihan)}</p></div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const Setoran = () => {
    const todaysPackages = packages.filter(p => p.dateString === getTodayDateString() && p.status === 'sukses' && p.kurirId === kurirId);
    let totalCashCOD = todaysPackages.filter(p => p.metodeBayar === 'Cash').reduce((acc, curr) => acc + curr.totalTagihan, 0);
    return (
      <div className="p-4 pb-24">
        <h2 className="text-xl font-bold mb-4 text-gray-800 flex items-center"><Wallet className="mr-2 text-blue-600" /> Setoran Hari Ini</h2>
        <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-2xl p-6 text-white shadow-lg mb-6"><p className="text-blue-100 text-sm mb-1">Total Setoran Tunai (Cash)</p><h1 className="text-4xl font-black mb-4">{formatCurrency(totalCashCOD)}</h1></div>
        <div className="space-y-2">
          {todaysPackages.filter(p => p.metodeBayar === 'Cash').map(pkg => (
            <div key={pkg.id} className="bg-white p-3 rounded-lg border border-gray-100 flex justify-between items-center"><div><p className="font-mono text-xs text-gray-500">{pkg.packageId}</p><p className="text-sm font-bold text-gray-800">{pkg.customerName}</p></div><p className="font-bold text-green-600">{formatCurrency(pkg.totalTagihan)}</p></div>
          ))}
        </div>
      </div>
    );
  };

  const Dashboard = () => {
    const todaysPackages = packages.filter(p => p.dateString === getTodayDateString() && p.kurirId === kurirId);
    const [totalAntar, totalSukses] = [todaysPackages.length, todaysPackages.filter(p => p.status === 'sukses').length];
    return (
      <div className="p-4 pb-24">
        <h2 className="text-xl font-bold mb-4 text-gray-800 flex items-center"><BarChart2 className="mr-2 text-blue-600" /> Performa Hari Ini</h2>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-4 text-center">
          <p className="text-gray-500 text-sm font-bold mb-2">Total Paket Dipegang: {totalAntar}</p>
          <p className="text-3xl font-black text-blue-600">{totalSukses} Sukses</p>
        </div>
      </div>
    );
  };

  // --- RENDERING TAMPILAN LOGIN ---
  if (!userProfile) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-6 relative overflow-hidden">
        {/* Dekorasi background */}
        <div className="absolute top-0 left-0 w-full h-64 bg-blue-600 rounded-b-[40px] shadow-lg"></div>

        <div className="bg-white p-8 rounded-3xl shadow-xl w-full max-w-sm text-center relative z-10 border border-gray-100">
          <div className="w-20 h-20 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-4 text-blue-600 shadow-inner">
             <Truck size={40} />
          </div>
          <h1 className="text-3xl font-black text-gray-800 mb-1 tracking-tight">Exceed Express</h1>
          <p className="text-sm text-gray-500 mb-8 font-medium">Portal Operasional Logistik</p>
          
          <form onSubmit={handleLogin} className="space-y-4">
            {/* Muncul jika login gagal */}
            {loginError && (
              <div className="bg-red-50 text-red-600 text-sm py-3 px-4 rounded-xl border border-red-100 font-bold mb-4">
                {loginError}
              </div>
            )}

            <div className="relative">
              <User size={20} className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input 
                type="text" 
                required
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
                placeholder="Kode Kurir (ex: K-001) / Admin" 
                className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-blue-500 focus:bg-white transition-all font-medium" 
              />
            </div>
            
            <div className="relative">
              <Lock size={20} className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input 
                type="password" 
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Nomor WA Kurir / Password" 
                className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-blue-500 focus:bg-white transition-all font-medium" 
              />
            </div>

            <button type="submit" className="w-full bg-blue-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-600/30 hover:bg-blue-700 hover:shadow-blue-700/40 transition-all transform active:scale-95 mt-2">
              Masuk ke Portal
            </button>
          </form>

          {/* Kotak Info Petunjuk Penggunaan untuk Testing */}
          <div className="mt-8 text-left text-xs text-gray-500 bg-gray-50 p-4 rounded-xl border border-gray-100">
            <p className="font-bold text-gray-700 mb-2 border-b border-gray-200 pb-2">Informasi Login Default:</p>
            <div className="grid grid-cols-2 gap-2 mt-2">
              <div>
                <p className="font-bold text-blue-600">Admin</p>
                <p>User: <span className="font-mono text-gray-800">admin</span></p>
                <p>Pass: <span className="font-mono text-gray-800">admin123</span></p>
              </div>
              <div>
                <p className="font-bold text-green-600">Kurir</p>
                <p>User: <span className="font-mono text-gray-800">K-001</span></p>
                <p>Pass: <span className="font-mono text-gray-800">08111</span></p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- RENDERING TAMPILAN ADMIN ---
  if (userProfile.role === 'admin') {
    return (
      <div className="min-h-screen bg-gray-50 font-sans max-w-md mx-auto shadow-2xl relative flex flex-col">
        <header className="bg-gray-800 px-5 py-4 shadow-sm text-white flex justify-between items-center z-10">
          <div><h1 className="text-sm text-gray-400">Portal</h1><p className="text-lg font-black">Admin Pusat</p></div>
          <button onClick={() => setUserProfile(null)} className="text-xs bg-red-500 text-white px-3 py-1.5 rounded-lg font-bold">Logout</button>
        </header>
        <div className="flex bg-white shadow-sm border-b overflow-x-auto z-10">
          {['dashboard', 'kurir', 'olshop', 'zona'].map(tab => (
            <button key={tab} onClick={() => setAdminTab(tab)} className={`flex-1 px-4 py-3 text-sm font-bold whitespace-nowrap border-b-2 ${adminTab === tab ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500'}`}>{tab.toUpperCase()}</button>
          ))}
        </div>
        <div className="flex-1 overflow-y-auto p-4 pb-10">
          {adminTab === 'dashboard' && (
            <div>
              <h2 className="text-xl font-bold mb-4 text-gray-800">Data Global Hari Ini</h2>
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-white p-4 rounded-xl border text-center"><p className="text-3xl font-black text-blue-600">{packages.length}</p><p className="text-xs text-gray-500 font-bold mt-1">TOTAL INPUT</p></div>
                <div className="bg-white p-4 rounded-xl border text-center"><p className="text-3xl font-black text-green-600">{packages.filter(p=>p.status==='sukses').length}</p><p className="text-xs text-gray-500 font-bold mt-1">TOTAL SUKSES</p></div>
              </div>
              <div className="space-y-3">
                {packages.map(pkg => (
                   <div key={pkg.id} className="bg-white p-4 rounded-xl border flex justify-between items-center shadow-sm">
                     <div><p className="font-bold text-sm">{pkg.packageId}</p><p className="text-xs text-blue-600 font-bold">{pkg.kurirId}</p></div>
                     <div className="text-right"><p className="text-sm font-bold mb-1">{formatCurrency(pkg.totalTagihan)}</p><span className="text-[10px] font-bold px-2 py-1 bg-gray-100 rounded-full">{pkg.status.toUpperCase()}</span></div>
                   </div>
                ))}
              </div>
            </div>
          )}
          {adminTab === 'kurir' && (
            <div>
              <form onSubmit={(e:any) => { e.preventDefault(); const fd = new FormData(e.target); const data = { id: generateId(), kode: fd.get('kode'), nama: fd.get('nama'), phone: fd.get('phone') }; setCouriers([...couriers, data]); simpanKeSpreadsheet('Kurir', data); e.target.reset(); alert('Kurir baru berhasil dibuat! Data dikirim ke Spreadsheet.'); }} className="bg-white p-5 rounded-xl shadow-sm border mb-6 space-y-4">
                <p className="font-bold text-sm text-blue-600 bg-blue-50 p-2 text-center rounded">Tambah Kurir</p>
                <input name="kode" required placeholder="Kode Username (contoh: K-003)" className="w-full p-3 border rounded-lg text-sm" />
                <input name="nama" required placeholder="Nama Lengkap Kurir" className="w-full p-3 border rounded-lg text-sm" />
                <input name="phone" required placeholder="No. WA (Gunakan sebagai Password)" className="w-full p-3 border rounded-lg text-sm" />
                <button type="submit" className="w-full bg-gray-800 text-white font-bold py-3 rounded-lg text-sm">Simpan Kurir</button>
              </form>
              <div className="space-y-3">{couriers.map(k => <div key={k.id} className="bg-white p-4 rounded-xl border"><p className="font-bold text-lg">{k.nama}</p><p className="text-xs text-gray-600">User: <span className="font-mono font-bold text-blue-600">{k.kode}</span> | Pass: <span className="font-mono font-bold text-gray-800">{k.phone}</span></p></div>)}</div>
            </div>
          )}
          {adminTab === 'olshop' && (
            <div>
              <form onSubmit={(e:any) => { e.preventDefault(); const fd = new FormData(e.target); const data = { id: generateId(), nama: fd.get('nama'), alamat: fd.get('alamat'), phone: fd.get('phone') }; setOlshops([...olshops, data]); simpanKeSpreadsheet('Olshop', data); e.target.reset(); alert('Data Olshop dikirim ke Spreadsheet!'); }} className="bg-white p-5 rounded-xl shadow-sm border mb-6 space-y-4">
                <p className="font-bold text-sm text-blue-600 bg-blue-50 p-2 text-center rounded">Tambah Olshop</p>
                <input name="nama" required placeholder="Nama" className="w-full p-3 border rounded-lg text-sm" />
                <textarea name="alamat" required placeholder="Alamat" className="w-full p-3 border rounded-lg text-sm" />
                <input name="phone" required placeholder="No. WA" className="w-full p-3 border rounded-lg text-sm" />
                <button type="submit" className="w-full bg-gray-800 text-white font-bold py-3 rounded-lg text-sm">Simpan</button>
              </form>
              <div className="space-y-3">{olshops.map(o => <div key={o.id} className="bg-white p-4 rounded-xl border"><p className="font-bold">{o.nama}</p><p className="text-xs">{o.alamat}</p></div>)}</div>
            </div>
          )}
          {adminTab === 'zona' && (
            <div>
              <form onSubmit={(e:any) => { e.preventDefault(); const fd = new FormData(e.target); const data = { id: generateId(), nama: fd.get('nama'), harga: Number(fd.get('harga')) }; setZones([...zones, data]); simpanKeSpreadsheet('Zona', data); e.target.reset(); alert('Data Zona dikirim ke Spreadsheet!'); }} className="bg-white p-5 rounded-xl shadow-sm border mb-6 space-y-4">
                <p className="font-bold text-sm text-blue-600 bg-blue-50 p-2 text-center rounded">Tambah Zona</p>
                <input name="nama" required placeholder="Nama Zona" className="w-full p-3 border rounded-lg text-sm" />
                <input name="harga" type="number" required placeholder="Harga (15000)" className="w-full p-3 border rounded-lg text-sm" />
                <button type="submit" className="w-full bg-gray-800 text-white font-bold py-3 rounded-lg text-sm">Simpan</button>
              </form>
              <div className="space-y-3">{zones.map(z => <div key={z.id} className="bg-white p-4 rounded-xl border flex justify-between"><p className="font-bold">{z.nama}</p><p className="font-black text-blue-600">{formatCurrency(z.harga)}</p></div>)}</div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // --- RENDERING TAMPILAN KURIR ---
  return (
    <div className="min-h-screen bg-gray-50 font-sans max-w-md mx-auto shadow-2xl relative overflow-hidden">
      <header className="bg-white px-5 py-4 shadow-sm z-10 relative flex justify-between items-center">
        <div><h1 className="text-sm text-gray-500">Hello,</h1><p className="text-lg font-black text-blue-800">{kurirName}</p></div>
        <div className="text-right flex flex-col items-end">
          <p className="text-xl font-bold text-gray-800 font-mono">{formatTime(currentTime)}</p>
          <button onClick={() => setUserProfile(null)} className="text-[10px] font-bold text-red-500 bg-red-50 px-2 py-0.5 rounded mt-1">Logout</button>
        </div>
      </header>
      <main className="h-[calc(100vh-140px)] overflow-y-auto">
        {activeTab === 'jemput' && <TugasJemput />}
        {activeTab === 'input' && <InputPaket />}
        {activeTab === 'antar' && <ListAntar />}
        {activeTab === 'riwayat' && <Riwayat />}
        {activeTab === 'setoran' && <Setoran />}
        {activeTab === 'dashboard' && <Dashboard />}
      </main>
      <nav className="fixed bottom-0 w-full max-w-md bg-white border-t flex justify-between px-2 py-2 shadow z-50">
        {[
          { id: 'jemput', icon: <MapPin size={20} />, label: 'Jemput' },
          { id: 'input', icon: <PlusCircle size={20} />, label: 'Input' },
          { id: 'antar', icon: <Truck size={20} />, label: 'Antar', badge: packages.filter(p => (p.status === 'siap_antar' || p.status === 'pending') && p.kurirId === kurirId).length },
          { id: 'riwayat', icon: <Clock size={20} />, label: 'Riwayat' },
          { id: 'setoran', icon: <Wallet size={20} />, label: 'Setoran' },
          { id: 'dashboard', icon: <BarChart2 size={20} />, label: 'Stats' }
        ].map(btn => (
          <button key={btn.id} onClick={() => setActiveTab(btn.id)} className={`flex flex-col items-center justify-center w-full py-2 relative rounded-lg ${activeTab === btn.id ? 'text-blue-600 bg-blue-50' : 'text-gray-400'}`}>
            <div className="relative">{btn.icon}{btn.badge ? <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full">{btn.badge}</span> : null}</div>
            <span className={`text-[10px] mt-1 ${activeTab === btn.id ? 'font-bold' : 'font-medium'}`}>{btn.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}