import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { ShoppingCart, PackageOpen, AlertCircle, Loader2, Plus, X, User } from 'lucide-react';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showBuyModal, setShowBuyModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  
  // Form state
  const [newProduct, setNewProduct] = useState({ name: '', price: '', description: '', image: '', brand: '', category: '', countInStock: '' });
  const [orderUserId, setOrderUserId] = useState('');
  
  const navigate = useNavigate();
  const userInfo = localStorage.getItem('userInfo') ? JSON.parse(localStorage.getItem('userInfo')) : null;

  const fetchProducts = async () => {
    try {
      const { data } = await api.get('/products');
      setProducts(data);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    }
  };

  const fetchUsers = async () => {
    if (!userInfo) return;
    try {
      const { data } = await api.get('/users');
      setUsers(data);
    } catch (err) {
      console.error('Could not fetch users', err);
    }
  };

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await fetchProducts();
      await fetchUsers();
      setLoading(false);
    };
    init();
  }, []);

  const openBuyModal = (product) => {
    if (!userInfo) {
      navigate('/login');
      return;
    }
    setSelectedProduct(product);
    setOrderUserId(userInfo._id);
    setShowBuyModal(true);
  };

  const handlePlaceOrder = async () => {
    try {
      const orderData = {
        userId: orderUserId, // Sends selected user id
        orderItems: [
          {
            name: selectedProduct.name,
            qty: 1,
            image: selectedProduct.image,
            price: selectedProduct.price,
            product: selectedProduct._id
          }
        ],
        shippingAddress: { address: '123 Main St', city: 'Anytown', postalCode: '12345', country: 'USA' },
        paymentMethod: 'PayPal',
        itemsPrice: selectedProduct.price,
        taxPrice: selectedProduct.price * 0.1,
        shippingPrice: 10,
        totalPrice: selectedProduct.price + (selectedProduct.price * 0.1) + 10
      };
      
      await api.post('/orders', orderData);
      setShowBuyModal(false);
      navigate('/orders');
    } catch (err) {
      alert('Error placing order: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    try {
      await api.post('/products', {
        ...newProduct,
        price: Number(newProduct.price),
        countInStock: Number(newProduct.countInStock)
      });
      setShowAddModal(false);
      setNewProduct({ name: '', price: '', description: '', image: '', brand: '', category: '', countInStock: '' });
      fetchProducts(); // Refresh list
    } catch (err) {
      alert('Error adding product: ' + (err.response?.data?.message || err.message));
    }
  };

  if (loading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-emerald-500" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative">
      {error && (
        <div className="bg-red-50 text-red-500 p-4 rounded-xl mb-6 flex items-center gap-3 border border-red-100">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <p>{error}</p>
        </div>
      )}

      <div className="flex items-center justify-between mb-10">
        <div className="flex items-center gap-3">
          <PackageOpen className="w-8 h-8 text-slate-800" />
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Latest Products</h1>
        </div>
        
        {userInfo?.isAdmin && (
          <button 
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl transition shadow-md font-medium"
          >
            <Plus className="w-5 h-5" /> Add Product
          </button>
        )}
      </div>

      {products.length === 0 ? (
        <div className="text-center py-20 bg-slate-50 rounded-2xl border border-slate-100">
          <PackageOpen className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-slate-900">No products found</h3>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {products.map((product) => (
            <div key={product._id} className="group bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-100 overflow-hidden flex flex-col">
              <div className="relative aspect-square overflow-hidden bg-slate-100">
                <img 
                  src={product.image} 
                  alt={product.name} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  onError={(e) => { e.target.src = 'https://via.placeholder.com/400?text=No+Image' }}
                />
                <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-semibold text-slate-800 shadow-sm">
                  {product.category}
                </div>
              </div>
              
              <div className="p-6 flex flex-col flex-grow">
                <div className="text-sm text-emerald-600 font-medium mb-1">{product.brand}</div>
                <h3 className="text-lg font-bold text-slate-900 mb-2 line-clamp-1">{product.name}</h3>
                <p className="text-slate-500 text-sm mb-4 line-clamp-2 flex-grow">{product.description}</p>
                
                <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-100">
                  <span className="text-2xl font-bold text-slate-900">${product.price.toFixed(2)}</span>
                  <button 
                    onClick={() => openBuyModal(product)}
                    className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-xl transition-colors font-medium shadow-md shadow-slate-900/20"
                  >
                    <ShoppingCart className="w-4 h-4" /> Buy
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Buy Modal */}
      {showBuyModal && selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="text-lg font-bold text-slate-900">Checkout</h3>
              <button onClick={() => setShowBuyModal(false)} className="text-slate-400 hover:text-slate-600 transition"><X className="w-5 h-5"/></button>
            </div>
            <div className="p-6">
              <div className="flex gap-4 mb-6 pb-6 border-b border-slate-100">
                <img src={selectedProduct.image} alt={selectedProduct.name} className="w-20 h-20 rounded-lg object-cover" />
                <div>
                  <h4 className="font-bold text-slate-900">{selectedProduct.name}</h4>
                  <p className="text-slate-500 text-sm">{selectedProduct.brand}</p>
                  <p className="text-emerald-600 font-bold mt-1">${selectedProduct.price.toFixed(2)}</p>
                </div>
              </div>

              {/* User Selection */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-1">
                  <User className="w-4 h-4" /> Order For:
                </label>
                <select 
                  className="w-full border-slate-300 rounded-lg shadow-sm focus:ring-emerald-500 focus:border-emerald-500 p-2 border"
                  value={orderUserId}
                  onChange={(e) => setOrderUserId(e.target.value)}
                >
                  {users.map(u => (
                    <option key={u._id} value={u._id}>
                      {u.name} {u._id === userInfo?._id ? '(You)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <button 
                onClick={handlePlaceOrder}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl font-bold transition shadow-md"
              >
                Confirm Purchase
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Product Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="text-lg font-bold text-slate-900">Add New Product</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600 transition"><X className="w-5 h-5"/></button>
            </div>
            <form onSubmit={handleAddProduct} className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Name</label>
                <input required type="text" className="w-full border-slate-300 rounded-lg shadow-sm p-2 border" value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Price</label>
                  <input required type="number" min="0" step="0.01" className="w-full border-slate-300 rounded-lg shadow-sm p-2 border" value={newProduct.price} onChange={e => setNewProduct({...newProduct, price: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Stock</label>
                  <input required type="number" min="0" className="w-full border-slate-300 rounded-lg shadow-sm p-2 border" value={newProduct.countInStock} onChange={e => setNewProduct({...newProduct, countInStock: e.target.value})} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Image URL</label>
                <input required type="text" className="w-full border-slate-300 rounded-lg shadow-sm p-2 border" placeholder="https://..." value={newProduct.image} onChange={e => setNewProduct({...newProduct, image: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Brand</label>
                  <input required type="text" className="w-full border-slate-300 rounded-lg shadow-sm p-2 border" value={newProduct.brand} onChange={e => setNewProduct({...newProduct, brand: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                  <input required type="text" className="w-full border-slate-300 rounded-lg shadow-sm p-2 border" value={newProduct.category} onChange={e => setNewProduct({...newProduct, category: e.target.value})} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                <textarea required rows="3" className="w-full border-slate-300 rounded-lg shadow-sm p-2 border" value={newProduct.description} onChange={e => setNewProduct({...newProduct, description: e.target.value})}></textarea>
              </div>
              <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl font-bold transition shadow-md mt-4">
                Save Product
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Products;
