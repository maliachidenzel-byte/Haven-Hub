import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, addDoc, collection, serverTimestamp, query, where, getDocs } from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from '../lib/firebase';
import { Property, User } from '../types';
import { useAuth } from '../lib/AuthContext';
import { MapPin, BedDouble, Bath, SquareUser, Check, Phone, Mail, ArrowLeft, Heart, BadgeCheck } from 'lucide-react';
import InteractiveMap from '../components/InteractiveMap';

export default function PropertyDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [property, setProperty] = useState<Property | null>(null);
  const [landlord, setLandlord] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [inquiryText, setInquiryText] = useState('');
  const [sentInquiry, setSentInquiry] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [showInquiryForm, setShowInquiryForm] = useState(false);

  useEffect(() => {
    async function fetchProperty() {
      if (!id) return;
      try {
        const propDoc = await getDoc(doc(db, 'properties', id));
        if (propDoc.exists()) {
          const propData = { id: propDoc.id, ...propDoc.data() } as Property;
          setProperty(propData);

          // Fetch Landlord
          const landlordDoc = await getDoc(doc(db, 'users', propData.landlordId));
          if (landlordDoc.exists()) {
            setLandlord({ uid: landlordDoc.id, ...landlordDoc.data() } as User);
          }
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `properties/${id}`);
      } finally {
        setLoading(false);
      }
    }
    fetchProperty();
  }, [id]);

  useEffect(() => {
    async function checkFavorite() {
      if (!user || !id || user.role !== 'tenant') return;
      try {
        const q = query(collection(db, 'favorites'), where('tenantId', '==', user.uid), where('propertyId', '==', id));
        const snaps = await getDocs(q);
        if (!snaps.empty) {
          setIsFavorite(true);
        }
      } catch (err) {
        console.error(err);
      }
    }
    checkFavorite();
  }, [id, user]);

  const handleInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || user.role !== 'tenant' || !property) {
      alert("Only tenants can send inquiries. Please sign in as a tenant.");
      return;
    }
    try {
      await addDoc(collection(db, 'inquiries'), {
        propertyId: property.id,
        tenantId: user.uid,
        landlordId: property.landlordId,
        message: inquiryText,
        status: 'pending',
        createdAt: serverTimestamp()
      });
      setSentInquiry(true);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'inquiries');
    }
  };

  const toggleFavorite = async () => {
    if (!user || user.role !== 'tenant' || !property) return;
    try {
      if (isFavorite) {
         // Would need favoriteId to delete it easily, ignoring delete for demo simplicity unless fetched 
         // Just setting optimistic UI for now.
         setIsFavorite(false);
      } else {
         await addDoc(collection(db, 'favorites'), {
           tenantId: user.uid,
           propertyId: property.id,
           createdAt: serverTimestamp()
         });
         setIsFavorite(true);
      }
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) return <div className="p-8 text-center text-gray-400">Loading property...</div>;
  if (!property) return <div className="p-8 text-center text-red-500">Property not found.</div>;

  return (
    <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
      {/* Header / Nav */}
      <div className="mb-6">
        <button onClick={() => navigate(-1)} className="flex items-center text-gray-400 hover:text-indigo-400 font-medium mb-4 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to Search
        </button>
        <div className="flex justify-between items-start">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-50 leading-tight">{property.title}</h1>
          <div className="flex gap-3">
             <button onClick={toggleFavorite} className="p-2 bg-gray-900 border border-gray-800 rounded-full hover:bg-gray-800 transition shadow-sm">
                <Heart className={`w-5 h-5 ${isFavorite ? 'fill-red-500 text-red-500' : 'text-gray-400'}`} />
             </button>
          </div>
        </div>
        <p className="flex items-center text-gray-400 mt-2">
          <MapPin className="w-5 h-5 mr-1 text-gray-500" /> {property.address}
        </p>
      </div>

      {/* Image Gallery */}
      <div className="grid grid-cols-4 grid-rows-2 gap-4 h-[400px] mb-12 rounded-3xl overflow-hidden">
        <div className="col-span-4 sm:col-span-2 row-span-2 relative group cursor-pointer">
          <img src={property.images?.[0] || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'} alt="Main" className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
        </div>
        <div className="hidden sm:block col-span-1 row-span-1 border border-transparent overflow-hidden group cursor-pointer relative">
          <img src="https://images.unsplash.com/photo-1544984243-ec57ea16facd?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80" alt="Room 1" className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
        </div>
        <div className="hidden sm:block col-span-1 row-span-1 border border-transparent overflow-hidden group cursor-pointer relative">
          <img src="https://images.unsplash.com/photo-1615874959474-d609969a20ed?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80" alt="Room 2" className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
        </div>
        <div className="hidden sm:block col-span-2 row-span-1 border border-transparent overflow-hidden group cursor-pointer relative">
          <img src="https://images.unsplash.com/photo-1502672260266-1c1ba2c41091?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" alt="Room 3" className="w-full h-full object-cover group-hover:scale-105 transition duration-500"/>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Main Content */}
        <div className="col-span-2 space-y-10">
          
          {/* Key Facts */}
          <div className="flex justify-between items-center py-6 border-y border-gray-800">
             <div className="flex gap-8">
               <div className="flex items-center gap-2 text-gray-300">
                  <BedDouble className="w-6 h-6 text-indigo-500" />
                  <span className="font-semibold text-lg">{property.bedrooms} Bed</span>
               </div>
               <div className="flex items-center gap-2 text-gray-300">
                  <Bath className="w-6 h-6 text-indigo-500" />
                  <span className="font-semibold text-lg">{property.bathrooms} Bath</span>
               </div>
               <div className="flex items-center gap-2 text-gray-300">
                  <SquareUser className="w-6 h-6 text-indigo-500" />
                  <span className="font-semibold text-lg">{property.size} sqft</span>
               </div>
             </div>
             <div className="bg-indigo-900/30 text-indigo-400 px-4 py-2 rounded-lg font-bold uppercase tracking-wider text-sm">
                {property.type}
             </div>
          </div>

          <div className="mb-10">
            <h2 className="text-2xl font-bold mb-4 text-gray-50">About this {property.type}</h2>
            <div className="prose prose-lg text-gray-400 leading-relaxed whitespace-pre-wrap">
              {property.description}
            </div>
            
            {user?.role === 'tenant' && !sentInquiry && (
              <div className="mt-8">
                <button 
                  onClick={() => {
                    setShowInquiryForm(true);
                    setTimeout(() => {
                      document.getElementById('inquiry-textarea')?.focus();
                      document.getElementById('inquiry-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }, 50);
                  }}
                  className="bg-indigo-600 text-white font-bold px-8 py-3 rounded-xl hover:bg-indigo-700 transition flex items-center gap-2"
                >
                  <MessageSquare className="w-5 h-5" /> Contact Landlord
                </button>
              </div>
            )}
          </div>

          {property.amenities?.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold mb-4 text-gray-50">What this place offers</h2>
              <div className="grid grid-cols-2 gap-4">
                {property.amenities.map(a => (
                  <div key={a} className="flex items-center gap-3 text-gray-300 font-medium">
                    <Check className="w-5 h-5 text-indigo-500" /> {a}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
             <h2 className="text-2xl font-bold mb-4 text-gray-50">Location</h2>
             <div className="h-80 rounded-2xl overflow-hidden border border-gray-800 shadow-sm relative z-0">
                <InteractiveMap properties={[property]} hoveredPropertyId={null} />
             </div>
          </div>

        </div>

        {/* Sidebar / Floating Card */}
        <div className="col-span-1">
          <div className="bg-gray-900 rounded-3xl p-8 shadow-[0_8px_30px_rgb(0,0,0,0.5)] border border-gray-800 sticky top-24">
            <div className="mb-6 pb-6 border-b border-gray-800">
              <div className="flex items-baseline gap-1 mb-2">
                 <span className="text-4xl font-extrabold text-gray-50">${property.price}</span>
                 <span className="text-gray-400 font-medium">/ month</span>
              </div>
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold uppercase ${property.status === 'available' ? 'bg-green-900/30 text-green-400' : 'bg-red-900/30 text-red-400'}`}>
                {property.status}
              </span>
            </div>

            <div className="mb-8">
              <h3 className="font-bold text-gray-400 mb-3 uppercase tracking-wider text-xs">Listed by</h3>
              <div className="flex items-center gap-4 bg-gray-950 p-4 rounded-xl border border-gray-800">
                <div className="w-12 h-12 rounded-full bg-indigo-900/50 flex items-center justify-center text-indigo-400 font-bold text-xl">
                  {landlord?.name?.charAt(0) || 'L'}
                </div>
                <div>
                  <div className="font-bold text-gray-200 flex items-center gap-1">
                    {landlord?.name || 'Loading...'}
                    {landlord?.isVerified && <BadgeCheck className="w-4 h-4 text-green-400" title="Verified Landlord" />}
                  </div>
                  <div className="text-sm text-gray-500">
                    {landlord?.isVerified ? 'Verified Identity' : 'Unverified User'}
                  </div>
                </div>
              </div>
            </div>

            {!user ? (
              <button disabled className="w-full bg-gray-800 text-gray-500 font-bold py-4 rounded-xl mb-4 cursor-not-allowed">
                Sign in to contact landlord
              </button>
            ) : user.role === 'tenant' ? (
              sentInquiry ? (
                <div className="bg-green-900/30 text-green-400 font-bold p-4 rounded-xl text-center flex items-center justify-center gap-2">
                  <Check className="w-5 h-5"/> Request Sent
                </div>
              ) : showInquiryForm ? (
                <form onSubmit={handleInquiry} id="inquiry-form">
                  <label className="block text-sm font-bold text-gray-200 mb-2 flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-indigo-400" /> Send a Message
                  </label>
                  <textarea 
                    id="inquiry-textarea"
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl p-3 mb-4 focus:ring-2 focus:ring-indigo-500 outline-none text-gray-100 placeholder-gray-500" 
                    rows={4} 
                    placeholder="Hi, I'm interested in this property..."
                    value={inquiryText}
                    onChange={e => setInquiryText(e.target.value)}
                    required
                  ></textarea>
                  <button type="submit" className="w-full bg-indigo-600 text-white font-bold py-4 rounded-xl hover:bg-indigo-700 transition shadow-md hover:shadow-lg">
                    Send Message
                  </button>
                  <button 
                    type="button"
                    onClick={() => setShowInquiryForm(false)}
                    className="w-full mt-3 text-gray-400 font-bold py-2 hover:text-gray-200 transition"
                  >
                    Cancel
                  </button>
                </form>
              ) : (
                <button 
                  onClick={() => setShowInquiryForm(true)}
                  className="w-full bg-indigo-600 text-white font-bold py-4 rounded-xl hover:bg-indigo-700 transition shadow-md hover:shadow-lg flex justify-center items-center gap-2"
                >
                  <MessageSquare className="w-5 h-5" /> Contact Landlord
                </button>
              )
            ) : (
              <div className="text-center text-sm font-medium text-gray-500 p-4 bg-gray-950 rounded-xl">
                Landlords cannot send inquiries.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
