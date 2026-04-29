import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, setDoc, doc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { Property } from '../types';
import PropertyCard from '../components/PropertyCard';
import InteractiveMap from '../components/InteractiveMap';
import { Search, SlidersHorizontal } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Home() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [hoveredProperty, setHoveredProperty] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [maxPrice, setMaxPrice] = useState<number | ''>('');

  useEffect(() => {
    const q = query(collection(db, 'properties'));
    const unsubscribe = onSnapshot(q, 
      (snapshot) => {
        const props: Property[] = [];
        snapshot.forEach((doc) => {
          props.push({ id: doc.id, ...doc.data() } as Property);
        });
        setProperties(props);
        setLoading(false);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'properties');
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const filteredProperties = properties.filter(p => {
    if (searchTerm && !p.title.toLowerCase().includes(searchTerm.toLowerCase()) && !p.address.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    if (typeFilter && p.type !== typeFilter) return false;
    if (maxPrice !== '' && p.price > Number(maxPrice)) return false;
    return true;
  });

  return (
    <div className="flex-grow flex flex-col md:flex-row h-[calc(100vh-64px)] overflow-hidden bg-gray-950">
      {/* Left Column: Property List */}
      <div className="w-full md:w-1/2 lg:w-[55%] flex flex-col h-full bg-gray-950 border-r border-gray-800">
        
        {/* Search Bar & Filters */}
        <div className="p-6 bg-gray-900 border-b border-gray-800 shadow-sm z-10 sticky top-0">
          <h1 className="text-3xl font-extrabold text-gray-50 tracking-tight mb-4 text-balance">
            Find your perfect stay.
          </h1>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-grow">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
              <input 
                type="text" 
                placeholder="Search by location..." 
                className="w-full pl-10 pr-4 py-3 bg-gray-800 border-none rounded-xl focus:ring-2 focus:ring-indigo-500 focus:bg-gray-700 transition-all text-sm font-medium text-gray-100 placeholder-gray-500 outline-none"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex gap-3 overflow-x-auto pb-1 sm:pb-0">
              <div className="relative min-w-[120px]">
                <select 
                  className="w-full pl-4 pr-10 py-3 bg-gray-800 border border-gray-700 text-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all text-sm font-medium appearance-none outline-none"
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                >
                  <option value="">All Types</option>
                  <option value="apartment">Apartment</option>
                  <option value="house">House</option>
                  <option value="room">Room</option>
                </select>
                <SlidersHorizontal className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4 pointer-events-none" />
              </div>
              <div className="relative min-w-[140px]">
                <input 
                  type="number"
                  placeholder="Max Price"
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 text-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all text-sm font-medium placeholder-gray-500 outline-none"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value ? Number(e.target.value) : '')}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Scrollable Grid */}
        <div className="flex-grow overflow-y-auto p-6 scroll-smooth">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500"></div>
            </div>
          ) : filteredProperties.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center px-4">
              <div className="bg-gray-900 p-6 rounded-2xl shadow-sm border border-gray-800 mb-4 inline-block">
                 <Search className="w-10 h-10 text-gray-600 mx-auto" />
              </div>
              <h3 className="text-xl font-bold text-gray-50 mb-2">No properties found</h3>
              <p className="text-gray-400 max-w-sm">Try adjusting your filters or search terms. Landlords might not have listed here yet!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <AnimatePresence>
                {filteredProperties.map(property => (
                  <motion.div
                    key={property.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                  >
                    <PropertyCard 
                      property={property} 
                      onHover={setHoveredProperty}
                      isHovered={hoveredProperty === property.id}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>

      {/* Right Column: Map */}
      <div className="hidden md:block w-1/2 lg:w-[45%] h-full p-4 bg-gray-950">
        <InteractiveMap properties={filteredProperties} hoveredPropertyId={hoveredProperty} />
      </div>
    </div>
  );
}
