import React, { useState, useEffect } from 'react';
import { useAuth } from '../lib/AuthContext';
import { collection, query, where, onSnapshot, serverTimestamp, setDoc, doc, updateDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage, handleFirestoreError, OperationType } from '../lib/firebase';
import { Property, Favorite, Inquiry, PropertyType } from '../types';
import PropertyCard from '../components/PropertyCard';
import { Plus, Building, Heart, MessageSquare, Image, X, BadgeCheck, ShieldAlert, MapPin, BedDouble, Bath } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  const [properties, setProperties] = useState<Property[]>([]);
  const [favorites, setFavorites] = useState<Property[]>([]); // Resolved properties
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);

  // Landlord form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [newProperty, setNewProperty] = useState<Partial<Property>>({
    title: '', description: '', price: 0, type: 'apartment', bedrooms: 1, bathrooms: 1, size: 500, address: '', lat: 51.505, lng: -0.09, amenities: [], images: [], status: 'available'
  });

  useEffect(() => {
    if (!user) return;

    if (user.role === 'landlord') {
      const q = query(collection(db, 'properties'), where('landlordId', '==', user.uid));
      const unsub = onSnapshot(q, (snapshot) => {
        setProperties(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Property)));
      }, err => handleFirestoreError(err, OperationType.LIST, 'properties'));

      const qInq = query(collection(db, 'inquiries'), where('landlordId', '==', user.uid));
      const unsubInq = onSnapshot(qInq, (snapshot) => {
        setInquiries(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Inquiry)));
      }, err => handleFirestoreError(err, OperationType.LIST, 'inquiries'));

      return () => { unsub(); unsubInq(); };
    } else {
      const qFav = query(collection(db, 'favorites'), where('tenantId', '==', user.uid));
      const unsubFav = onSnapshot(qFav, async (snapshot) => {
      }, err => handleFirestoreError(err, OperationType.LIST, 'favorites'));

      const qInq = query(collection(db, 'inquiries'), where('tenantId', '==', user.uid));
      const unsubInq = onSnapshot(qInq, (snapshot) => {
        setInquiries(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Inquiry)));
      }, err => handleFirestoreError(err, OperationType.LIST, 'inquiries'));

      return () => { unsubFav(); unsubInq(); };
    }
  }, [user]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setImageFiles(prev => [...prev, ...Array.from(e.target.files!)]);
    }
  };

  const removeImage = (index: number) => {
    setImageFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleAddProperty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      setIsSubmitting(true);
      
      const imageUrls: string[] = [];
      
      // Upload images to Firebase Storage
      for (const file of imageFiles) {
        const fileRef = ref(storage, `properties/${user.uid}/${Date.now()}_${file.name}`);
        const snapshot = await uploadBytes(fileRef, file);
        const url = await getDownloadURL(snapshot.ref);
        imageUrls.push(url);
      }
      
      // Provide a fallback image if none uploaded
      if (imageUrls.length === 0) {
        imageUrls.push('https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80');
      }

      const propData: Omit<Property, 'id'> = {
        ...(newProperty as Property),
        images: imageUrls,
        landlordId: user.uid,
        createdAt: serverTimestamp() as any,
        updatedAt: serverTimestamp() as any,
      };
      
      const newRef = doc(collection(db, 'properties'));
      await setDoc(newRef, propData);
      
      setShowAddForm(false);
      setImageFiles([]);
      setNewProperty({
        title: '', description: '', price: 0, type: 'apartment', bedrooms: 1, bathrooms: 1, size: 500, address: '', lat: 51.505, lng: -0.09, amenities: [], images: [], status: 'available'
      });
    } catch (err) {
      console.error(err);
      alert('Failed to add property');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleStatus = async (propertyId: string, currentStatus: string) => {
    if (!propertyId) return;
    try {
      const newStatus = currentStatus === 'available' ? 'rented' : 'available';
      await updateDoc(doc(db, 'properties', propertyId), {
        status: newStatus,
        updatedAt: serverTimestamp()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, 'properties');
    }
  };

  const handleVerify = async () => {
    if (!user) return;
    try {
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, { isVerified: true });
      alert('Your account is now verified! (Demo)');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, 'users');
    }
  };

  if (loading) return <div className="p-8 text-gray-400">Loading...</div>;
  if (!user) {
    return (
      <div className="flex-grow flex items-center justify-center p-6">
        <div className="bg-gray-900 p-8 rounded-2xl shadow-sm border border-gray-800 text-center max-w-md w-full">
          <h2 className="text-2xl font-bold mb-4 text-gray-50">Please Sign In</h2>
          <p className="text-gray-400 mb-6">You need to sign in to view your dashboard.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-50 flex items-center gap-3">
            Welcome back, {user.name}
            {user.role === 'landlord' && (
              <div className="flex gap-2">
                {user.isVerified ? (
                  <span className="flex items-center gap-1 bg-green-900/50 text-green-400 text-sm font-bold px-2 py-1 rounded">
                    <BadgeCheck className="w-4 h-4" /> Verified
                  </span>
                ) : (
                  <span className="flex items-center gap-1 bg-yellow-900/50 text-yellow-500 text-sm font-bold px-2 py-1 rounded">
                     Unverified
                  </span>
                )}
              </div>
            )}
          </h1>
          <p className="text-gray-400 mt-1 capitalize">{user.role} Dashboard</p>
          {user.role === 'landlord' && !user.isVerified && (
            <button onClick={handleVerify} className="mt-4 flex items-center gap-2 bg-gray-800 text-gray-200 hover:text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-700 transition">
              <ShieldAlert className="w-4 h-4 text-yellow-500" /> Verify Identity (Demo)
            </button>
          )}
        </div>
        {user.role === 'landlord' && (
          <button 
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition"
          >
            <Plus className="w-5 h-5" /> Add Listing
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left Column Area */}
        <div className="md:col-span-2 space-y-8">
          
          {showAddForm && user.role === 'landlord' && (
            <div className="bg-gray-900 p-6 rounded-2xl shadow-sm border border-gray-800 text-gray-200">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><Building className="w-5 h-5 text-gray-400" /> Create New Listing</h2>
              <form onSubmit={handleAddProperty} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-300 mb-1">Title</label>
                    <input type="text" required className="w-full bg-gray-800 border border-gray-700 rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500 outline-none text-gray-100" value={newProperty.title} onChange={e => setNewProperty({...newProperty, title: e.target.value})} />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-300 mb-1">Description</label>
                    <textarea required rows={3} className="w-full bg-gray-800 border border-gray-700 rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500 outline-none text-gray-100" value={newProperty.description} onChange={e => setNewProperty({...newProperty, description: e.target.value})}></textarea>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Price (/mo)</label>
                    <input type="number" required className="w-full bg-gray-800 border border-gray-700 rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500 outline-none text-gray-100" value={newProperty.price} onChange={e => setNewProperty({...newProperty, price: Number(e.target.value)})} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Type</label>
                    <select className="w-full bg-gray-800 border border-gray-700 rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500 outline-none text-gray-100" value={newProperty.type} onChange={e => setNewProperty({...newProperty, type: e.target.value as PropertyType})}>
                      <option value="apartment">Apartment</option>
                      <option value="house">House</option>
                      <option value="room">Room</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Bedrooms</label>
                    <input type="number" required className="w-full bg-gray-800 border border-gray-700 rounded-lg p-2.5 outline-none text-gray-100" value={newProperty.bedrooms} onChange={e => setNewProperty({...newProperty, bedrooms: Number(e.target.value)})} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Bathrooms</label>
                    <input type="number" required className="w-full bg-gray-800 border border-gray-700 rounded-lg p-2.5 outline-none text-gray-100" value={newProperty.bathrooms} onChange={e => setNewProperty({...newProperty, bathrooms: Number(e.target.value)})} />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-300 mb-1">Address</label>
                    <input type="text" required className="w-full bg-gray-800 border border-gray-700 rounded-lg p-2.5 outline-none text-gray-100" value={newProperty.address} onChange={e => setNewProperty({...newProperty, address: e.target.value})} />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-300 mb-1">Images</label>
                    <div className="border-2 border-dashed border-gray-700 rounded-xl p-6 text-center hover:bg-gray-800 transition relative">
                      <input 
                        type="file" 
                        multiple 
                        accept="image/*"
                        onChange={handleImageChange}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      />
                      <Image className="w-8 h-8 text-indigo-500 mx-auto mb-2" />
                      <p className="text-sm font-medium text-indigo-400">Click or drag images to upload</p>
                      <p className="text-xs text-gray-500 mt-1">PNG, JPG, WEBP up to 5MB</p>
                    </div>
                    {imageFiles.length > 0 && (
                      <div className="flex gap-2 flex-wrap mt-4">
                        {imageFiles.map((file, i) => (
                          <div key={i} className="relative w-20 h-20 rounded-lg overflow-hidden border border-gray-700">
                            <img src={URL.createObjectURL(file)} alt="" className="w-full h-full object-cover" />
                            <button type="button" onClick={() => removeImage(i)} className="absolute top-1 right-1 bg-gray-900/90 rounded-full p-1 shadow-sm hover:bg-red-900/50 hover:text-red-400 transition">
                              <X className="w-3 h-3 text-gray-300" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex gap-2 justify-end mt-4">
                  <button type="button" onClick={() => setShowAddForm(false)} className="px-4 py-2 text-gray-400 font-medium hover:bg-gray-800 hover:text-gray-200 rounded-lg" disabled={isSubmitting}>Cancel</button>
                  <button type="submit" className="px-4 py-2 bg-indigo-600 text-white font-medium hover:bg-indigo-700 rounded-lg shadow-sm disabled:opacity-50" disabled={isSubmitting}>
                    {isSubmitting ? 'Saving...' : 'Save Property'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {user.role === 'landlord' ? (
            <div className="bg-gray-950 p-6 md:p-8 rounded-3xl border border-gray-800">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold flex items-center gap-3 text-gray-50">
                  <Building className="w-6 h-6 text-indigo-500"/> My Listings
                </h2>
                {!showAddForm && (
                  <button 
                    onClick={() => setShowAddForm(true)}
                    className="hidden sm:flex items-center gap-2 bg-indigo-600/10 text-indigo-400 px-4 py-2 rounded-lg font-bold hover:bg-indigo-600/20 transition"
                  >
                    <Plus className="w-4 h-4" /> Add Listing
                  </button>
                )}
              </div>
              {properties.length === 0 ? (
                <div className="bg-gray-900 p-8 flex flex-col items-center justify-center rounded-2xl border border-gray-800 border-dashed text-center min-h-[200px]">
                  <Building className="w-10 h-10 text-gray-700 mb-3" />
                  <p className="text-gray-400 mb-4 font-medium">You haven't added any properties yet.</p>
                  <button onClick={() => setShowAddForm(true)} className="bg-indigo-600 text-white px-5 py-2 rounded-lg font-bold hover:bg-indigo-700 transition">Add your first listing</button>
                </div>
              ) : (
                <div className="flex flex-col gap-6">
                  {properties.map(p => (
                    <div key={p.id} className="flex flex-col lg:flex-row bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden shadow-lg transition-all hover:border-gray-700 relative">
                       <div className="w-full lg:w-[320px] h-56 lg:h-auto relative shrink-0">
                         <img src={p.images?.[0] || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'} className="w-full h-full object-cover" alt={p.title} />
                         <div className="absolute top-4 left-4 bg-gray-900/90 backdrop-blur px-3 py-1.5 rounded-lg text-xs font-bold text-white uppercase tracking-wider shadow-sm">
                           {p.type}
                         </div>
                       </div>
                       <div className="w-full p-6 flex flex-col justify-between">
                         <div>
                           <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 mb-2">
                             <div>
                               <h3 className="font-extrabold text-2xl text-gray-50 mb-1 leading-tight">{p.title}</h3>
                               <p className="flex items-center text-gray-400 text-sm font-medium">
                                 <MapPin className="w-4 h-4 mr-1.5 text-gray-500" /> {p.address}
                               </p>
                             </div>
                             <div className="sm:text-right mt-2 sm:mt-0">
                               <div className="text-2xl font-extrabold text-indigo-400">${p.price}</div>
                               <div className="text-sm font-medium text-gray-500">per month</div>
                             </div>
                           </div>
                           <p className="text-gray-400 text-sm line-clamp-2 mt-4 hidden sm:block">
                             {p.description}
                           </p>
                         </div>
                         
                         <div className="flex flex-col sm:flex-row sm:items-center justify-between mt-6 pt-5 border-t border-gray-800 gap-4">
                           <div className="flex items-center gap-6 text-gray-300 text-sm font-medium">
                             <div className="flex items-center gap-2"><BedDouble className="w-4 h-4 text-gray-500" /> {p.bedrooms} Beds</div>
                             <div className="flex items-center gap-2"><Bath className="w-4 h-4 text-gray-500" /> {p.bathrooms} Baths</div>
                           </div>
                           
                           <div className="flex items-center gap-3 bg-gray-950 px-4 py-2 rounded-xl border border-gray-800">
                             <span className="text-sm text-gray-400 font-semibold mr-1">Status</span>
                             <button 
                               type="button"
                               onClick={(e) => { e.preventDefault(); p.id && handleToggleStatus(p.id, p.status); }}
                               className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors focus:outline-none ${p.status === 'available' ? 'bg-green-500' : 'bg-gray-700'}`}
                             >
                               <span className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${p.status === 'available' ? 'translate-x-6' : 'translate-x-1'}`} />
                             </button>
                             <span className={`text-sm font-bold uppercase tracking-wider w-20 ${p.status === 'available' ? 'text-green-400' : 'text-gray-500'}`}>
                               {p.status}
                             </span>
                           </div>
                         </div>
                       </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div>
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-gray-50"><Heart className="w-5 h-5 text-gray-400"/> Saved Favorites</h2>
              <div className="bg-gray-900 p-8 rounded-2xl border border-gray-800 text-center">
                  <p className="text-gray-400">You haven't saved any properties yet.</p>
                  <button onClick={() => navigate('/')} className="mt-2 text-indigo-400 font-semibold hover:underline">Browse Listings</button>
              </div>
            </div>
          )}
        </div>

        {/* Right Column Area */}
        <div className="space-y-8">
          <div className="bg-gray-900 p-6 rounded-2xl shadow-sm border border-gray-800">
             <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-gray-50"><MessageSquare className="w-5 h-5 text-gray-400"/> Inquiries</h2>
             {inquiries.length === 0 ? (
                <p className="text-gray-400 text-sm">No recent inquiries.</p>
             ) : (
                <ul className="space-y-4">
                  {inquiries.map(inq => (
                    <li key={inq.id} className="pb-4 border-b border-gray-800 last:border-0 last:pb-0">
                      <div className="flex justify-between items-start mb-1">
                        <span className="font-semibold text-sm text-gray-200">Property Setup</span>
                        <span className="text-xs bg-indigo-900/50 text-indigo-300 px-2 py-0.5 rounded-full font-medium tracking-wide">{inq.status}</span>
                      </div>
                      <p className="text-sm text-gray-400 line-clamp-2">{inq.message}</p>
                    </li>
                  ))}
                </ul>
             )}
          </div>
        </div>
      </div>
    </div>
  );
}
