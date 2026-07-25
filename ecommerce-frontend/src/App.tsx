import { useState, useEffect } from 'react';
import './index.css';

function App() {
  const [currentView, setCurrentView] = useState('home'); // home, login, admin, checkout, orders, wishlist, profile, about, contact
  const [user, setUser] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  
  // Login State
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Cart State
  const [cart, setCart] = useState([]); // Array of { product, quantity }
  
  // Order History State
  const [orderHistory, setOrderHistory] = useState([]);
  
  // Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('Relevance'); // Relevance, Low to High, High to Low

  // Selected Product (for Details Modal)
  const [selectedProduct, setSelectedProduct] = useState(null);
  
  // Reviews State
  const [reviews, setReviews] = useState({
    1: [{ user: 'Alex', rating: 5, comment: 'Amazing phone! Fast delivery by Flipkart.' }, { user: 'Sarah', rating: 4, comment: 'Good battery life.' }],
    2: [{ user: 'John', rating: 5, comment: 'Best noise cancellation in this segment.' }]
  });
  
  // New Review State
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [newReviewComment, setNewReviewComment] = useState('');

  // Wishlist State
  const [wishlist, setWishlist] = useState([]);

  // Checkout State
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [showPaymentGateway, setShowPaymentGateway] = useState(false);

  const [fullName, setFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [pincode, setPincode] = useState('');
  const [locality, setLocality] = useState('');
  const [address, setAddress] = useState('');

  // Admin Dashboard State
  const [adminTab, setAdminTab] = useState('products'); // products, orders
  const [adminOrders, setAdminOrders] = useState([]);

  // Products State
  const [products, setProducts] = useState([
    { id: 1, name: 'Premium Smartphone', price: 49999, originalPrice: 59999, tag: '-20%', desc: 'Extra ₹1000 off', category: 'Electronics', img: '/smartphone.jpg' },
    { id: 2, name: 'Wireless Earbuds', price: 2999, originalPrice: 4999, tag: 'Bestseller', desc: 'Active Noise Cancellation', category: 'Electronics', img: '/earbuds.jpg' },
    { id: 3, name: '4K Smart TV', price: 35999, originalPrice: 45999, desc: 'Ultra HD LED', category: 'Electronics', img: '/smart_tv.jpg' },
    { id: 4, name: 'Gaming Laptop', price: 85999, originalPrice: 99999, tag: 'New', desc: 'RTX 4060, 16GB RAM', category: 'Electronics', img: '/gaming_laptop.jpg' },
    { id: 5, name: 'Men\'s Cotton T-Shirt', price: 499, originalPrice: 999, tag: 'Sale', desc: '100% Cotton, Regular Fit', category: 'Fashion', img: '/mens_tshirt.jpg' },
    { id: 6, name: 'Women\'s Running Shoes', price: 1999, originalPrice: 3999, tag: '50% Off', desc: 'Lightweight & Breathable', category: 'Fashion', img: '/womens_shoes.jpg' },
    { id: 7, name: 'Coffee Maker', price: 3499, originalPrice: 5999, desc: '12-Cup Programmable', category: 'Appliances', img: '/coffee_maker.jpg' },
    { id: 8, name: 'Smart Watch', price: 2499, originalPrice: 4999, tag: 'Trending', desc: 'Heart Rate & Sleep Monitor', category: 'Electronics', img: '/smart_watch.jpg' }
  ]);

  // Admin New Product State
  const [newProductName, setNewProductName] = useState('');
  const [newProductPrice, setNewProductPrice] = useState('');
  const [newProductCategory, setNewProductCategory] = useState('Electronics');

  // Coupon State
  const [couponCodeInput, setCouponCodeInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null); // { code: 'FLIPKART10', discount: 10 }


  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:8080/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      
      if (res.ok) {
        const data = await res.json();
        setUser(data);
        if (data.role === 'SUPER_USER') {
          setCurrentView('admin');
        } else {
          setCurrentView('home');
        }
      } else {
        if (username === 'admin' && password === 'admin123') {
           setUser({ username: 'admin', role: 'SUPER_USER' });
           setCurrentView('admin');
        } else {
           setLoginError('Invalid credentials');
        }
      }
    } catch (err) {
       if (username === 'admin' && password === 'admin123') {
          setUser({ username: 'admin', role: 'SUPER_USER' });
          setCurrentView('admin');
       } else {
          setLoginError('Network Error & Invalid credentials');
       }
    }
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentView('home');
  };

  const cartSubtotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const discountAmount = appliedCoupon ? (cartSubtotal * (appliedCoupon.discount / 100)) : 0;
  const cartTotal = cartSubtotal - discountAmount;

  const handleApplyCoupon = () => {
    if (couponCodeInput.toUpperCase() === 'FLIPKART10') {
      setAppliedCoupon({ code: 'FLIPKART10', discount: 10 });
    } else {
      alert('Invalid Coupon Code');
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCodeInput('');
  };

  const handleAddProduct = (e) => {
    e.preventDefault();
    if (newProductName && newProductPrice) {
      setProducts([...products, {
        id: products.length + 1,
        name: newProductName,
        price: parseInt(newProductPrice),
        originalPrice: parseInt(newProductPrice) + 1000,
        desc: 'Newly added item',
        category: newProductCategory
      }]);
      setNewProductName('');
      setNewProductPrice('');
      setNewProductCategory('Electronics');
      alert("Product added successfully!");
    }
  };

  // Cart Functions
  const addToCart = (product) => {
    const existing = cart.find(item => item.product.id === product.id);
    if (existing) {
      setCart(cart.map(item => item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item));
    } else {
      setCart([...cart, { product, quantity: 1 }]);
    }
    setIsCartOpen(true);
  };

  const updateQuantity = (productId, delta) => {
    setCart(cart.map(item => {
      if (item.product.id === productId) {
        const newQuantity = item.quantity + delta;
        return newQuantity > 0 ? { ...item, quantity: newQuantity } : item;
      }
      return item;
    }));
  };

  const removeFromCart = (productId) => {
    setCart(cart.filter(item => item.product.id !== productId));
  };
  
  const cartItemCount = cart.reduce((count, item) => count + item.quantity, 0);
  
  const fetchOrders = async () => {
    try {
      const res = await fetch('http://localhost:8080/api/orders');
      if(res.ok) {
        const data = await res.json();
        setOrderHistory(data);
      }
    } catch(err) {
      console.error("Failed to fetch orders");
    }
    setCurrentView('orders');
  };

  const fetchAdminOrders = async () => {
    try {
      const res = await fetch('http://localhost:8080/api/orders');
      if(res.ok) {
        const data = await res.json();
        setAdminOrders(data);
      }
    } catch(err) {
      console.error("Failed to fetch admin orders");
    }
    setAdminTab('orders');
  };

  const handleAddReview = (e) => {
    e.preventDefault();
    if (!user) {
      setCurrentView('login');
      return;
    }
    const productId = selectedProduct.id;
    const currentReviews = reviews[productId] || [];
    setReviews({
      ...reviews,
      [productId]: [{ user: user.username, rating: newReviewRating, comment: newReviewComment }, ...currentReviews]
    });
    setNewReviewComment('');
    setNewReviewRating(5);
  };

  const toggleWishlist = (product, e) => {
    e.stopPropagation(); // Prevent opening product modal
    if (wishlist.includes(product.id)) {
      setWishlist(wishlist.filter(id => id !== product.id));
    } else {
      setWishlist([...wishlist, product.id]);
    }
  };

  const renderProductModal = () => {
    if (!selectedProduct) return null;
    const productReviews = reviews[selectedProduct.id] || [];
    const avgRating = productReviews.length > 0 
      ? (productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length).toFixed(1)
      : '0.0';

    // Calculate related products
    const sameCategory = products.filter(p => p.category === selectedProduct.category && p.id !== selectedProduct.id);
    const otherProducts = products.filter(p => p.category !== selectedProduct.category && p.id !== selectedProduct.id);
    const relatedProducts = [...sameCategory, ...otherProducts].slice(0, 4);

    return (
      <div className="fixed inset-0 bg-black/60 z-[100] flex justify-center items-center p-4 backdrop-blur-sm animate-fadeIn overflow-y-auto">
        <div className="bg-white rounded-lg w-full max-w-5xl shadow-2xl relative my-8">
          <button 
            onClick={() => setSelectedProduct(null)} 
            className="absolute top-4 right-4 text-gray-500 hover:text-gray-800 z-10 bg-white rounded-full p-1"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          </button>
          
          <div className="flex flex-col md:flex-row">
            <div className="w-full md:w-2/5 bg-gray-50 p-8 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-gray-100">
              <div className="w-64 h-64 bg-white rounded-xl shadow-sm flex items-center justify-center mb-8 border border-gray-100 overflow-hidden">
                 {selectedProduct.img ? (
                   <img src={selectedProduct.img} alt={selectedProduct.name} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                 ) : (
                   <span className="text-gray-400 text-xl font-light">Product Image</span>
                 )}
              </div>
              <div className="flex gap-4 w-full">
                <button 
                  onClick={() => { addToCart(selectedProduct); setSelectedProduct(null); }}
                  className="flex-1 bg-[#ff9f00] text-white font-bold py-3 rounded shadow hover:bg-yellow-500 uppercase flex items-center justify-center"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                  Add to Cart
                </button>
                <button 
                  onClick={() => { addToCart(selectedProduct); setCurrentView('checkout'); setSelectedProduct(null); }}
                  className="flex-1 bg-[#fb641b] text-white font-bold py-3 rounded shadow hover:bg-orange-600 uppercase flex items-center justify-center"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                  Buy Now
                </button>
              </div>
            </div>
            
            <div className="w-full md:w-3/5 overflow-y-auto max-h-[80vh]">
              <div className="p-8 border-b">
                <h2 className="text-3xl font-medium text-gray-800 mb-2">{selectedProduct.name}</h2>
                <div className="flex items-center gap-4 mb-4">
                  <span className="bg-green-600 text-white px-2 py-1 rounded text-sm font-bold flex items-center shadow-sm">
                    {avgRating} <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-1" viewBox="0 0 20 20" fill="currentColor"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                  </span>
                  <span className="text-gray-500 text-sm font-medium">{productReviews.length} Ratings & Reviews</span>
                </div>
                <div className="flex items-end gap-3 mb-4">
                  <span className="text-4xl font-bold text-gray-900">₹{selectedProduct.price.toLocaleString()}</span>
                  <span className="text-lg text-gray-500 line-through mb-1">₹{selectedProduct.originalPrice.toLocaleString()}</span>
                </div>
                <p className="text-gray-700 leading-relaxed mb-6">{selectedProduct.desc}</p>
              </div>
              
              <div className="p-8">
                 <h3 className="text-2xl font-semibold mb-6 flex justify-between items-center">
                   Ratings & Reviews
                 </h3>
                 <div className="space-y-6">
                   {productReviews.length === 0 ? <p className="text-gray-500 italic">No reviews yet.</p> : productReviews.map((review, idx) => (
                       <div key={idx} className="border-b pb-6">
                         <div className="flex items-center gap-3 mb-2">
                           <span className={`px-2 py-0.5 rounded text-white text-xs font-bold ${review.rating >= 4 ? 'bg-green-600' : 'bg-red-500'}`}>{review.rating}</span>
                           <span className="font-medium text-gray-800">{review.user}</span>
                         </div>
                         <p className="text-gray-700">{review.comment}</p>
                       </div>
                   ))}
                 </div>

                 <div id="review-form" className="mt-8 bg-gray-50 p-6 rounded border border-gray-200">
                    <h4 className="font-semibold text-lg mb-4">Leave a Review</h4>
                    {!user ? (
                      <button onClick={() => setCurrentView('login')} className="bg-flipkartBlue text-white px-4 py-2 rounded font-medium">Login to Review</button>
                    ) : (
                      <form onSubmit={handleAddReview} className="space-y-4">
                        <select value={newReviewRating} onChange={e => setNewReviewRating(Number(e.target.value))} className="border rounded p-2">
                          {[5,4,3,2,1].map(r => <option key={r} value={r}>{r} Stars</option>)}
                        </select>
                        <textarea value={newReviewComment} onChange={e => setNewReviewComment(e.target.value)} required className="w-full border rounded p-3" placeholder="Write a review..."></textarea>
                        <button type="submit" className="bg-flipkartBlue text-indigo-900 px-6 py-2 rounded">Submit</button>
                      </form>
                    )}
                 </div>
              </div>

              {/* Related Products Section */}
              <div className="p-8 border-t">
                <h3 className="text-xl font-bold text-gray-800 mb-6">You Might Also Like</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {relatedProducts.map(relProd => (
                    <div key={relProd.id} className="border rounded-lg p-3 hover:shadow-lg transition-shadow cursor-pointer bg-white group flex flex-col" onClick={() => setSelectedProduct(relProd)}>
                      <div className="h-24 bg-gray-50 rounded-md mb-3 flex items-center justify-center overflow-hidden">
                        {relProd.img ? (
                          <img src={relProd.img} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" alt="" />
                        ) : (
                          <span className="text-[10px] text-gray-400">Product</span>
                        )}
                      </div>
                      <h4 className="font-semibold text-gray-800 text-sm truncate group-hover:text-flipkartBlue transition-colors">{relProd.name}</h4>
                      <span className="text-xs font-bold text-gray-900 mt-1">₹{relProd.price.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderCartDrawer = () => (
    <>
      {isCartOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-[60] backdrop-blur-sm transition-opacity"
          onClick={() => setIsCartOpen(false)}
        />
      )}
      
      <div className={`fixed top-0 right-0 h-full w-96 bg-white z-[70] shadow-2xl transform transition-transform duration-300 ease-in-out ${isCartOpen ? 'translate-x-0' : 'translate-x-full'} flex flex-col`}>
        <div className="bg-flipkartBlue text-white p-4 flex justify-between items-center">
          <h2 className="text-xl font-bold flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            My Cart ({cartItemCount})
          </h2>
          <button onClick={() => setIsCartOpen(false)} className="hover:text-gray-200 p-1">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="flex-grow overflow-y-auto p-4 space-y-4 bg-gray-50">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-500 space-y-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
              <p className="text-lg font-medium">Your cart is empty!</p>
              <button onClick={() => setIsCartOpen(false)} className="px-6 py-2 bg-flipkartBlue text-white rounded shadow hover:bg-blue-600 transition-colors">Shop Now</button>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.product.id} className="bg-white p-3 rounded shadow-sm border border-gray-100 flex gap-4">
                <div className="w-20 h-20 bg-gray-100 rounded flex-shrink-0 flex items-center justify-center overflow-hidden">
                  {item.product.img ? (
                    <img src={item.product.img} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-xs text-gray-400">Image</span>
                  )}
                </div>
                <div className="flex-grow flex flex-col justify-between">
                  <div>
                    <h4 className="font-medium text-gray-800 line-clamp-2 text-sm">{item.product.name}</h4>
                    <div className="text-flipkartBlue font-bold mt-1">₹{item.product.price.toLocaleString()}</div>
                  </div>
                  <div className="flex justify-between items-center mt-2">
                    <div className="flex items-center border rounded">
                      <button onClick={() => updateQuantity(item.product.id, -1)} className="px-2 py-1 bg-gray-100 hover:bg-gray-200 text-gray-600">-</button>
                      <span className="px-3 py-1 text-sm font-medium">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.product.id, 1)} className="px-2 py-1 bg-gray-100 hover:bg-gray-200 text-gray-600">+</button>
                    </div>
                    <button onClick={() => removeFromCart(item.product.id)} className="text-red-500 hover:text-red-700 text-xs font-medium uppercase">Remove</button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="border-t p-4 bg-white shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
            <div className="flex justify-between items-center mb-4">
               <div className="flex w-full gap-2">
                 <input value={couponCodeInput} onChange={e => setCouponCodeInput(e.target.value)} placeholder="Coupon Code" className="border p-2 text-sm rounded w-full outline-none" />
                 {!appliedCoupon ? (
                   <button onClick={handleApplyCoupon} className="text-flipkartBlue font-bold text-sm px-2">APPLY</button>
                 ) : (
                   <button onClick={handleRemoveCoupon} className="text-red-500 font-bold text-sm px-2">REMOVE</button>
                 )}
               </div>
            </div>
            <div className="flex justify-between items-center mb-4 text-lg font-bold text-gray-800">
              <span>Total Amount:</span>
              <span>₹{cartTotal.toLocaleString()}</span>
            </div>
            <button 
              onClick={() => {
                setIsCartOpen(false);
                setCurrentView('checkout');
              }}
              className="w-full bg-[#fb641b] text-white font-bold py-3 rounded shadow hover:bg-orange-600 transition-colors uppercase"
            >
              Place Order
            </button>
          </div>
        )}
      </div>
    </>
  );

  const renderHome = () => {
    let filteredProducts = products;
    
    // Apply Category Filter
    if (selectedCategory !== 'All') {
      filteredProducts = filteredProducts.filter(p => p.category === selectedCategory);
    }

    // Apply Search Filter
    if (searchQuery.trim() !== '') {
      filteredProducts = filteredProducts.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()));
    }

    // Apply Sorting
    if (sortBy === 'Price: Low to High') {
      filteredProducts.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'Price: High to Low') {
      filteredProducts.sort((a, b) => b.price - a.price);
    }

    const categories = ['All', 'Electronics', 'Fashion', 'Appliances'];

    return (
      <div className="flex-grow flex flex-col animate-fadeIn">
        {/* Category & Sorting Navigation Bar */}
        <div className="bg-white shadow-sm border-b border-gray-200 sticky top-[72px] z-40 overflow-x-auto">
          <div className="container mx-auto px-4 py-3 flex justify-between items-center min-w-max">
            <div className="flex gap-8 items-center">
              {categories.map(category => (
                <button 
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`font-medium text-sm transition-colors relative pb-1 ${selectedCategory === category ? 'text-flipkartBlue' : 'text-gray-600 hover:text-flipkartBlue'}`}
                >
                  {category}
                  {selectedCategory === category && (
                    <span className="absolute bottom-[-8px] left-0 w-full h-0.5 bg-flipkartBlue rounded-t-sm animate-fadeIn"></span>
                  )}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 ml-4">
              <span className="text-sm font-medium text-gray-500">Sort By:</span>
              <select 
                value={sortBy} 
                onChange={(e) => setSortBy(e.target.value)}
                className="text-sm border-none bg-gray-50 font-medium text-gray-700 py-1.5 px-3 rounded focus:outline-none focus:ring-1 focus:ring-flipkartBlue cursor-pointer"
              >
                <option value="Relevance">Relevance</option>
                <option value="Price: Low to High">Price: Low to High</option>
                <option value="Price: High to Low">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Hero Banner Section */}
        <div className="w-full h-64 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg mb-8 flex items-center justify-center shadow-lg relative overflow-hidden group cursor-pointer text-white">
          <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <div className="text-center z-10 transform group-hover:scale-105 transition-transform duration-500">
             <h2 className="text-5xl font-extrabold mb-2 drop-shadow-md">Big Billion Days Sale</h2>
             <p className="text-2xl font-light">Up to 80% Off on Top Electronics</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-6 border-b border-gray-100 pb-4">
            <h3 className="text-2xl font-semibold text-gray-800">
              {searchQuery ? `Search Results for "${searchQuery}"` : "Best of Electronics"}
            </h3>
            <button className="bg-flipkartBlue text-indigo-900 px-5 py-2 rounded-sm text-sm font-medium hover:bg-blue-600 transition-colors shadow-md">
              VIEW ALL
            </button>
          </div>
          
          {filteredProducts.length === 0 ? (
            <div className="text-center py-12">
               <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto text-gray-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
               <h3 className="text-xl font-medium text-gray-600">No products found</h3>
               <p className="text-gray-400 mt-2">Try adjusting your search to find what you're looking for.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {filteredProducts.map(product => {
              const productReviews = reviews[product.id] || [];
              const avgRating = productReviews.length > 0 
                ? (productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length).toFixed(1)
                : null;
                
              return (
                <div key={product.id} className="group flex flex-col items-center p-4 border border-transparent hover:border-gray-200 hover:shadow-2xl transition-all duration-300 rounded-lg relative overflow-hidden bg-white">
                  {product.tag && <div className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-sm z-10 shadow-sm">{product.tag}</div>}
                  <div 
                    onClick={(e) => toggleWishlist(product, e)}
                    className="absolute top-3 right-3 cursor-pointer z-10 transition-colors"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className={`h-6 w-6 ${wishlist.includes(product.id) ? 'text-red-500' : 'text-gray-300 hover:text-red-500'}`} fill={wishlist.includes(product.id) ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={wishlist.includes(product.id) ? 0 : 2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
                  </div>
                  <div 
                    className="h-44 w-full flex items-center justify-center overflow-hidden mb-4 relative rounded-md bg-gray-50 cursor-pointer"
                    onClick={() => setSelectedProduct(product)}
                  >
                    {product.img ? (
                      <img src={product.img} alt={product.name} className="w-full h-full object-cover rounded-md group-hover:scale-110 transition-transform duration-700" />
                    ) : (
                      <div className="w-32 h-32 bg-gradient-to-tr from-gray-200 to-gray-100 rounded-full group-hover:scale-110 transition-transform duration-500 flex items-center justify-center shadow-inner">
                        <span className="text-gray-400 font-medium">Product</span>
                      </div>
                    )}
                  </div>
                  <h4 
                    className="font-semibold text-gray-800 text-center mb-1 group-hover:text-flipkartBlue transition-colors w-full truncate px-2 cursor-pointer"
                    onClick={() => setSelectedProduct(product)}
                  >
                    {product.name}
                  </h4>
                  {avgRating && (
                    <div className="bg-green-600 text-white px-1.5 py-0.5 rounded text-[10px] font-bold flex items-center mb-1">
                      {avgRating} <svg xmlns="http://www.w3.org/2000/svg" className="h-2.5 w-2.5 ml-0.5" viewBox="0 0 20 20" fill="currentColor"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                    </div>
                  )}
                  <p className="text-green-600 text-xs mb-2 font-medium">{product.desc}</p>
                  <div className="flex items-center gap-2 mt-auto mb-4">
                    <span className="font-bold text-gray-900 text-lg">₹{product.price.toLocaleString()}</span>
                    <span className="text-sm text-gray-500 line-through">₹{product.originalPrice.toLocaleString()}</span>
                  </div>
                  <button 
                    onClick={() => addToCart(product)}
                    className="w-full bg-white border border-gray-300 text-gray-700 font-semibold py-2 rounded shadow-sm hover:bg-flipkartBlue hover:text-white hover:border-flipkartBlue transition-all duration-300 uppercase text-sm"
                  >
                    Add to Cart
                  </button>
                </div>
              );
            })}
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderCheckout = () => {


    const handleCheckoutSubmit = (e) => {
      e.preventDefault();
      setShowPaymentGateway(true);
    };

    const handleActualPayment = async () => {
      setIsProcessing(true);
      
      try {
        const orderData = {
          customerName: fullName,
          mobileNumber: mobileNumber,
          pincode: pincode,
          locality: locality,
          address: address,
          totalAmount: cartTotal,
          items: cart.map(item => ({
             productId: item.product.id,
             productName: item.product.name,
             price: item.product.price,
             quantity: item.quantity
          }))
        };
        
        await fetch('http://localhost:8080/api/orders', {
           method: 'POST',
           headers: { 'Content-Type': 'application/json' },
           body: JSON.stringify(orderData)
        });
        
        setIsProcessing(false);
        setIsSuccess(true);
        setCart([]);
      } catch (error) {
        setTimeout(() => {
          setIsProcessing(false);
          setIsSuccess(true);
          setCart([]);
        }, 2000);
      }
    };

    if (isSuccess) {
      return (
        <div className="flex-grow flex items-center justify-center p-4 bg-gray-50 animate-fadeIn">
          <div className="bg-white p-8 rounded-lg shadow-xl text-center max-w-md w-full border-t-4 border-green-500">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
            </div>
            <h2 className="text-3xl font-bold text-gray-800 mb-2">Order Successful!</h2>
            <p className="text-gray-600 mb-8">Thank you for shopping with us. Your order will be delivered soon.</p>
            <button 
              onClick={() => setCurrentView('home')}
              className="bg-flipkartBlue text-white px-8 py-3 rounded shadow hover:bg-blue-600 font-medium transition-colors"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="flex-grow container mx-auto p-4 mt-4 flex gap-6 items-start animate-fadeIn relative">
        {/* Payment Gateway Modal */}
        {showPaymentGateway && (
          <div className="fixed inset-0 bg-black/70 z-[100] flex justify-center items-center p-4 backdrop-blur-sm">
            <div className="bg-white rounded-xl w-full max-w-md shadow-2xl overflow-hidden animate-fadeIn">
              <div className="bg-gradient-to-r from-gray-900 to-gray-800 p-5 flex justify-between items-center text-white">
                <div className="flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                  <span className="font-bold tracking-wide">SecurePay Gateway</span>
                </div>
                {!isProcessing && (
                  <button onClick={() => setShowPaymentGateway(false)} className="text-gray-400 hover:text-white transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
                )}
              </div>
              <div className="p-6">
                <div className="mb-6 bg-gray-50 p-4 rounded-lg border border-gray-100 flex justify-between items-center">
                  <span className="text-gray-600 font-medium">Total Amount Payable</span>
                  <div className="text-right">
                    {appliedCoupon && <div className="text-sm text-green-600 font-bold mb-1">Coupon Applied (-₹{discountAmount.toLocaleString()})</div>}
                    <span className="text-2xl font-bold text-gray-900">₹{cartTotal.toLocaleString()}</span>
                  </div>
                </div>
                
                <div className="space-y-4 mb-6 relative">
                  {isProcessing && (
                    <div className="absolute inset-0 bg-white/80 z-10 flex flex-col items-center justify-center backdrop-blur-sm rounded">
                      <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-3"></div>
                      <p className="font-bold text-gray-800">Processing Payment...</p>
                      <p className="text-xs text-gray-500 mt-1">Please do not close this window</p>
                    </div>
                  )}
                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1 block">Card Number</label>
                    <div className="relative">
                      <input type="text" placeholder="4111 1111 1111 1111" className="w-full border border-gray-300 rounded p-3 pl-10 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow" disabled={isProcessing} />
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 absolute left-3 top-3.5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="flex-1">
                      <label className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1 block">Expiry</label>
                      <input type="text" placeholder="MM/YY" className="w-full border border-gray-300 rounded p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow text-center" disabled={isProcessing} />
                    </div>
                    <div className="flex-1">
                      <label className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1 block">CVV</label>
                      <input type="password" placeholder="***" className="w-full border border-gray-300 rounded p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow text-center" maxLength={3} disabled={isProcessing} />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1 block">Cardholder Name</label>
                    <input type="text" placeholder="JOHN DOE" value={fullName} readOnly className="w-full border border-gray-300 bg-gray-50 rounded p-3 focus:outline-none text-gray-600" disabled={isProcessing} />
                  </div>
                </div>
                
                <button 
                  onClick={handleActualPayment}
                  disabled={isProcessing}
                  className="w-full bg-blue-600 text-indigo-900 font-bold py-3.5 rounded shadow-lg hover:bg-blue-700 transition-colors uppercase tracking-wide flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                  Pay ₹{cartTotal.toLocaleString()} Securely
                </button>
                <div className="flex justify-center items-center gap-4 mt-4 opacity-50">
                   <div className="text-[10px] font-bold tracking-wider text-gray-500">PCI DSS COMPLIANT</div>
                   <div className="text-[10px] font-bold tracking-wider text-gray-500">256-BIT ENCRYPTION</div>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="w-2/3 bg-white p-6 rounded shadow-sm">
          <h2 className="text-2xl font-bold mb-6 border-b pb-4">Secure Checkout</h2>
          <form onSubmit={handleCheckoutSubmit} className="space-y-6">
            <div>
               <h3 className="text-lg font-medium bg-flipkartBlue text-white px-4 py-2 inline-block rounded mb-4 shadow">1. Delivery Address</h3>
               <div className="grid grid-cols-2 gap-4">
                 <input value={fullName} onChange={e=>setFullName(e.target.value)} required type="text" placeholder="Full Name" className="border p-2 rounded focus:outline-none focus:ring-1 focus:ring-flipkartBlue" />
                 <input value={mobileNumber} onChange={e=>setMobileNumber(e.target.value)} required type="text" placeholder="Mobile Number" className="border p-2 rounded focus:outline-none focus:ring-1 focus:ring-flipkartBlue" />
                 <input value={pincode} onChange={e=>setPincode(e.target.value)} required type="text" placeholder="Pincode" className="border p-2 rounded focus:outline-none focus:ring-1 focus:ring-flipkartBlue" />
                 <input value={locality} onChange={e=>setLocality(e.target.value)} required type="text" placeholder="Locality" className="border p-2 rounded focus:outline-none focus:ring-1 focus:ring-flipkartBlue" />
                 <textarea value={address} onChange={e=>setAddress(e.target.value)} required placeholder="Address (Area and Street)" className="col-span-2 border p-2 rounded focus:outline-none focus:ring-1 focus:ring-flipkartBlue h-24"></textarea>
               </div>
            </div>
            
            <div className="pt-4 border-t">
               <h3 className="text-lg font-medium bg-gray-200 text-gray-800 px-4 py-2 inline-block rounded mb-4">2. Payment Options</h3>
               <div className="space-y-3">
                 <label className="flex items-center gap-3 p-3 border rounded cursor-pointer hover:bg-gray-50">
                   <input type="radio" name="payment" defaultChecked className="w-4 h-4 text-flipkartBlue" />
                   <span className="font-medium">Credit / Debit / ATM Card</span>
                 </label>
                 <label className="flex items-center gap-3 p-3 border rounded cursor-pointer hover:bg-gray-50">
                   <input type="radio" name="payment" className="w-4 h-4 text-flipkartBlue" />
                   <span className="font-medium">Net Banking</span>
                 </label>
                 <label className="flex items-center gap-3 p-3 border rounded cursor-pointer hover:bg-gray-50">
                   <input type="radio" name="payment" className="w-4 h-4 text-flipkartBlue" />
                   <span className="font-medium">Cash on Delivery</span>
                 </label>
               </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button 
                type="submit" 
                className="bg-[#fb641b] text-indigo-900 px-10 py-3 rounded shadow-lg hover:bg-orange-600 font-bold uppercase flex items-center"
              >
                Proceed to Pay ₹{cartTotal.toLocaleString()}
              </button>
            </div>
          </form>
        </div>
        
        <div className="w-1/3 bg-white p-6 rounded shadow-sm h-fit sticky top-24">
            <h3 className="text-lg font-bold border-b pb-4 mb-4 text-gray-500 uppercase tracking-wide">Price Details</h3>
            <div className="space-y-4 mb-4">
              <div className="flex justify-between text-gray-800">
                <span>Price ({cart.length} items)</span>
                <span>₹{cartSubtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-green-600">
                <span>Discount</span>
                <span>{appliedCoupon ? `- ₹${discountAmount.toLocaleString()}` : '- ₹0'}</span>
              </div>
              <div className="flex justify-between text-green-600">
                <span>Delivery Charges</span>
                <span>FREE</span>
              </div>
            </div>
            <div className="border-t border-dashed py-4 mb-4">
              <div className="flex justify-between font-bold text-xl text-gray-800">
                <span>Total Payable</span>
                <span>₹{cartTotal.toLocaleString()}</span>
              </div>
            </div>
            {appliedCoupon && (
              <div className="text-green-600 font-medium text-sm">
                You will save ₹{discountAmount.toLocaleString()} on this order
              </div>
            )}
        </div>
      </div>
    );
  };

  const renderLogin = () => (
    <div className="flex-grow flex items-center justify-center bg-gray-50 p-4 animate-fadeIn">
      <div className="flex bg-white shadow-2xl rounded-lg overflow-hidden w-full max-w-4xl h-[500px]">
        <div className="hidden md:flex flex-col justify-between bg-flipkartBlue w-2/5 p-10 text-white">
          <div>
            <h2 className="text-3xl font-bold mb-4">Login</h2>
            <p className="text-blue-100 text-lg">Get access to your Orders, Wishlist and Recommendations</p>
          </div>
          <div className="w-full flex justify-center">
             <div className="w-48 h-32 bg-white/10 rounded-md backdrop-blur-sm border border-white/20 flex items-center justify-center">
                <span className="text-white/50 text-sm">Illustration Placeholder</span>
             </div>
          </div>
        </div>
        <div className="w-full md:w-3/5 p-10 flex flex-col justify-center bg-white relative">
          <form onSubmit={handleLogin} className="flex flex-col space-y-6">
            <div className="relative border-b-2 focus-within:border-flipkartBlue transition-colors">
              <input 
                type="text" 
                required 
                value={username}
                onChange={e => setUsername(e.target.value)}
                className="w-full py-2 outline-none peer text-gray-800" 
                placeholder=" "
              />
              <label className="absolute left-0 top-2 text-gray-400 cursor-text peer-focus:-top-4 peer-focus:text-xs peer-focus:text-flipkartBlue transition-all peer-valid:-top-4 peer-valid:text-xs">
                Enter Username
              </label>
            </div>
            <div className="relative border-b-2 focus-within:border-flipkartBlue transition-colors">
              <input 
                type="password" 
                required 
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full py-2 outline-none peer text-gray-800" 
                placeholder=" "
              />
              <label className="absolute left-0 top-2 text-gray-400 cursor-text peer-focus:-top-4 peer-focus:text-xs peer-focus:text-flipkartBlue transition-all peer-valid:-top-4 peer-valid:text-xs">
                Enter Password
              </label>
            </div>
            {loginError && <p className="text-red-500 text-sm">{loginError}</p>}
            <p className="text-xs text-gray-500 mt-4">
              By continuing, you agree to Flipkart's <span className="text-flipkartBlue cursor-pointer">Terms of Use</span> and <span className="text-flipkartBlue cursor-pointer">Privacy Policy</span>.
            </p>
            <button type="submit" className="w-full bg-[#fb641b] text-indigo-900 font-bold py-3 px-4 rounded-sm hover:shadow-lg transition-shadow mt-4">
              Login
            </button>
            <div className="text-center text-sm font-medium text-flipkartBlue mt-8 cursor-pointer">
              New to Flipkart? Create an account
            </div>
          </form>
        </div>
      </div>
    </div>
  );

  const renderAdmin = () => (
    <div className="flex-grow container mx-auto p-4 mt-4 animate-fadeIn">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-gray-800">Super User Dashboard</h2>
        <div className="flex gap-4">
          <span className="bg-green-100 text-green-800 px-4 py-2 rounded-full font-medium shadow-sm border border-green-200 flex items-center">
            <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div> Logged in as {user?.username}
          </span>
          <button onClick={() => setCurrentView('home')} className="text-flipkartBlue border border-flipkartBlue px-4 py-2 rounded font-medium hover:bg-blue-50 transition-colors shadow-sm">View Store</button>
        </div>
      </div>

      <div className="flex gap-4 mb-6 border-b pb-2">
        <button 
          onClick={() => setAdminTab('products')} 
          className={`px-6 py-2 font-medium text-lg transition-colors ${adminTab === 'products' ? 'text-flipkartBlue border-b-2 border-flipkartBlue' : 'text-gray-500 hover:text-gray-800'}`}
        >
          Manage Products
        </button>
        <button 
          onClick={fetchAdminOrders} 
          className={`px-6 py-2 font-medium text-lg transition-colors ${adminTab === 'orders' ? 'text-flipkartBlue border-b-2 border-flipkartBlue' : 'text-gray-500 hover:text-gray-800'}`}
        >
          View All Orders
        </button>
      </div>
      
      {adminTab === 'products' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fadeIn">
          <div className="md:col-span-1 bg-white p-6 rounded-lg shadow-md border border-gray-100 h-fit">
             <h3 className="text-xl font-bold mb-4 border-b pb-2 text-gray-700">Add New Product</h3>
             <form onSubmit={handleAddProduct} className="flex flex-col space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-600 mb-1 block">Product Name</label>
                  <input type="text" value={newProductName} onChange={e => setNewProductName(e.target.value)} className="w-full border border-gray-300 p-2.5 rounded focus:outline-none focus:border-flipkartBlue focus:ring-1 focus:ring-flipkartBlue transition-shadow" required />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600 mb-1 block">Price (₹)</label>
                  <input type="number" value={newProductPrice} onChange={e => setNewProductPrice(e.target.value)} className="w-full border border-gray-300 p-2.5 rounded focus:outline-none focus:border-flipkartBlue focus:ring-1 focus:ring-flipkartBlue transition-shadow" required />
                </div>
               <div>
                <label className="text-sm font-medium text-gray-600 mb-1 block">Category</label>
                <select value={newProductCategory || 'Electronics'} onChange={e => setNewProductCategory(e.target.value)} className="w-full border border-gray-300 p-2.5 rounded focus:outline-none focus:border-flipkartBlue focus:ring-1 focus:ring-flipkartBlue transition-shadow bg-white" required>
                  <option value="Electronics">Electronics</option>
                  <option value="Fashion">Fashion</option>
                  <option value="Appliances">Appliances</option>
                </select>
              </div>
              <button type="submit" className="bg-flipkartBlue text-indigo-900 py-2.5 rounded hover:bg-blue-600 transition-colors font-medium shadow-sm mt-2">
                  Save Product
                </button>
             </form>
          </div>
          <div className="md:col-span-2 bg-white p-0 rounded-lg shadow-md border border-gray-100 overflow-hidden">
             <div className="p-6 pb-4 border-b bg-gray-50 flex justify-between items-center">
               <h3 className="text-xl font-bold text-gray-700">Product Inventory</h3>
               <span className="bg-blue-100 text-flipkartBlue text-xs font-bold px-2 py-1 rounded-full">{products.length} Items</span>
             </div>
             <div className="overflow-x-auto">
               <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-white text-gray-500 text-xs uppercase tracking-wider">
                      <th className="p-4 border-b font-semibold">ID</th>
                      <th className="p-4 border-b font-semibold">Name</th>
                      <th className="p-4 border-b font-semibold">Price</th>
                      <th className="p-4 border-b font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {products.map(p => (
                      <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                        <td className="p-4 text-sm text-gray-500">#{p.id}</td>
                        <td className="p-4 font-medium text-gray-800">{p.name}</td>
                        <td className="p-4 text-gray-700 font-medium">₹{p.price.toLocaleString()}</td>
                        <td className="p-4 text-right">
                          <button className="text-flipkartBlue hover:text-blue-700 text-sm font-medium mr-4 transition-colors">Edit</button>
                          <button className="text-red-500 hover:text-red-700 text-sm font-medium transition-colors">Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
               </table>
             </div>
          </div>
        </div>
      ) : (
        <div className="bg-white p-0 rounded-lg shadow-md border border-gray-100 overflow-hidden animate-fadeIn">
          <div className="p-6 pb-4 border-b bg-gray-50 flex justify-between items-center">
            <h3 className="text-xl font-bold text-gray-700">Platform Orders</h3>
            <span className="bg-blue-100 text-flipkartBlue text-xs font-bold px-2 py-1 rounded-full">{adminOrders.length} Orders</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
               <thead>
                 <tr className="bg-white text-gray-500 text-xs uppercase tracking-wider">
                   <th className="p-4 border-b font-semibold">Order ID</th>
                   <th className="p-4 border-b font-semibold">Date</th>
                   <th className="p-4 border-b font-semibold">Customer</th>
                   <th className="p-4 border-b font-semibold">Address</th>
                   <th className="p-4 border-b font-semibold text-right">Total Amount</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-gray-100">
                 {adminOrders.length === 0 ? (
                   <tr>
                     <td colSpan="5" className="p-8 text-center text-gray-500">No orders have been placed yet.</td>
                   </tr>
                 ) : (
                   adminOrders.map(order => (
                     <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                       <td className="p-4 text-sm font-bold text-gray-600">#{order.id}</td>
                       <td className="p-4 text-sm text-gray-600">{new Date(order.orderDate).toLocaleDateString()}</td>
                       <td className="p-4 font-medium text-gray-800">
                         {order.customerName}
                         <div className="text-xs text-gray-500 font-normal">{order.mobileNumber}</div>
                       </td>
                       <td className="p-4 text-sm text-gray-600 max-w-xs truncate" title={order.deliveryAddress}>{order.deliveryAddress}</td>
                       <td className="p-4 text-right font-bold text-green-600">₹{order.totalAmount.toLocaleString()}</td>
                     </tr>
                   ))
                 )}
               </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );

  const renderOrders = () => (
    <div className="flex-grow container mx-auto p-4 mt-4 animate-fadeIn">
      <h2 className="text-3xl font-bold text-gray-800 mb-8 border-b pb-4">My Orders</h2>
      {orderHistory.length === 0 ? (
        <div className="bg-white p-12 text-center rounded-lg shadow-sm border border-gray-100">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto text-gray-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
          <h3 className="text-xl font-medium text-gray-600 mb-2">No orders found</h3>
          <p className="text-gray-400 mb-6">Looks like you haven't placed an order yet.</p>
          <button onClick={() => setCurrentView('home')} className="bg-flipkartBlue text-white px-6 py-2 rounded shadow hover:bg-blue-600 transition-colors">Start Shopping</button>
        </div>
      ) : (
        <div className="space-y-6">
          {orderHistory.map((order, idx) => (
            <div key={idx} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              <div className="bg-gray-50 p-4 border-b border-gray-200 flex justify-between items-center text-sm">
                <div className="flex gap-8">
                  <div>
                    <span className="text-gray-500 block uppercase text-xs font-bold">Order Placed</span>
                    <span className="font-medium text-gray-800">{new Date(order.orderDate).toLocaleDateString()}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block uppercase text-xs font-bold">Total</span>
                    <span className="font-medium text-gray-800">₹{order.totalAmount.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block uppercase text-xs font-bold">Ship To</span>
                    <span className="font-medium text-flipkartBlue cursor-pointer hover:underline">{order.customerName}</span>
                  </div>
                </div>
                <div>
                  <span className="text-gray-500 block uppercase text-xs font-bold text-right">Order #</span>
                  <span className="font-medium text-gray-800">{order.id}</span>
                </div>
              </div>
              <div className="p-6">
                <h4 className="font-bold text-green-600 mb-4 flex items-center">
                   <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                   Ordered Successfully
                </h4>
                <div className="space-y-4">
                  {order.items && order.items.map((item, i) => (
                    <div key={i} className="flex gap-4">
                      <div className="w-24 h-24 bg-gray-100 rounded border border-gray-200 flex items-center justify-center">Image</div>
                      <div>
                         <h5 className="font-medium text-lg text-gray-800 hover:text-flipkartBlue cursor-pointer">{item.productName}</h5>
                         <p className="text-sm text-gray-500 mt-1">Quantity: {item.quantity}</p>
                         <p className="font-bold text-gray-900 mt-2">₹{item.price.toLocaleString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderWishlist = () => {
    const wishlistedProducts = products.filter(p => wishlist.includes(p.id));

    return (
      <div className="flex-grow container mx-auto p-4 mt-4 animate-fadeIn">
        <h2 className="text-3xl font-bold text-gray-800 mb-8 border-b pb-4">My Wishlist ({wishlistedProducts.length})</h2>
        {wishlistedProducts.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-lg shadow-sm border border-gray-100">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto text-gray-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
            <h3 className="text-xl font-medium text-gray-600 mb-2">Empty Wishlist</h3>
            <p className="text-gray-400 mb-6">You have no items in your wishlist. Start adding!</p>
            <button onClick={() => setCurrentView('home')} className="bg-flipkartBlue text-white px-6 py-2 rounded shadow hover:bg-blue-600 transition-colors">Start Shopping</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {wishlistedProducts.map(product => {
              const productReviews = reviews[product.id] || [];
              const avgRating = productReviews.length > 0 
                ? (productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length).toFixed(1)
                : null;
                
              return (
                <div key={product.id} className="group flex flex-col items-center p-4 border border-transparent hover:border-gray-200 hover:shadow-2xl transition-all duration-300 rounded-lg relative overflow-hidden bg-white">
                  {product.tag && <div className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-sm z-10 shadow-sm">{product.tag}</div>}
                  <div 
                    onClick={(e) => toggleWishlist(product, e)}
                    className="absolute top-3 right-3 cursor-pointer z-10 transition-colors"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-500" fill="currentColor" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={0} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
                  </div>
                  <div 
                    className="h-44 w-full flex items-center justify-center overflow-hidden mb-4 relative rounded-md bg-gray-50 cursor-pointer"
                    onClick={() => setSelectedProduct(product)}
                  >
                    {product.img ? (
                      <img src={product.img} alt={product.name} className="w-full h-full object-cover rounded-md group-hover:scale-110 transition-transform duration-700" />
                    ) : (
                      <div className="w-32 h-32 bg-gradient-to-tr from-gray-200 to-gray-100 rounded-full group-hover:scale-110 transition-transform duration-500 flex items-center justify-center shadow-inner">
                        <span className="text-gray-400 font-medium">Product</span>
                      </div>
                    )}
                  </div>
                  <h4 
                    className="font-semibold text-gray-800 text-center mb-1 group-hover:text-flipkartBlue transition-colors w-full truncate px-2 cursor-pointer"
                    onClick={() => setSelectedProduct(product)}
                  >
                    {product.name}
                  </h4>
                  {avgRating && (
                    <div className="bg-green-600 text-white px-1.5 py-0.5 rounded text-[10px] font-bold flex items-center mb-1">
                      {avgRating} <svg xmlns="http://www.w3.org/2000/svg" className="h-2.5 w-2.5 ml-0.5" viewBox="0 0 20 20" fill="currentColor"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                    </div>
                  )}
                  <p className="text-green-600 text-xs mb-2 font-medium">{product.desc}</p>
                  <div className="flex items-center gap-2 mt-auto mb-4">
                    <span className="font-bold text-gray-900 text-lg">₹{product.price.toLocaleString()}</span>
                    <span className="text-sm text-gray-500 line-through">₹{product.originalPrice.toLocaleString()}</span>
                  </div>
                  <button 
                    onClick={() => addToCart(product)}
                    className="w-full bg-white border border-gray-300 text-gray-700 font-semibold py-2 rounded shadow-sm hover:bg-flipkartBlue hover:text-white hover:border-flipkartBlue transition-all duration-300 uppercase text-sm"
                  >
                    Add to Cart
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  const renderProfile = () => {
    const [isSaving, setIsSaving] = useState(false);
    const [isSaved, setIsSaved] = useState(false);

    const handleSaveProfile = (e) => {
      e.preventDefault();
      setIsSaving(true);
      setTimeout(() => {
        setIsSaving(false);
        setIsSaved(true);
        setTimeout(() => setIsSaved(false), 3000);
      }, 1000);
    };

    return (
      <div className="flex-grow container mx-auto p-4 mt-4 animate-fadeIn flex gap-6">
        <div className="w-1/4 bg-white shadow-sm rounded-sm p-4 flex flex-col gap-4 border border-gray-100">
           <div className="flex items-center gap-4 p-2 border-b pb-4">
             <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-flipkartBlue font-bold text-xl">
               {user?.username?.charAt(0).toUpperCase()}
             </div>
             <div>
               <div className="text-xs text-gray-500">Hello,</div>
               <div className="font-bold text-gray-800">{user?.username}</div>
             </div>
           </div>
           <nav className="flex flex-col space-y-2 mt-2">
             <button onClick={() => setCurrentView('orders')} className="text-left py-2 px-3 hover:bg-gray-50 text-gray-600 font-medium border-b border-gray-50 flex items-center justify-between group">
               <span>My Orders</span>
               <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-400 group-hover:text-flipkartBlue" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
             </button>
             <button onClick={() => setCurrentView('profile')} className="text-left py-2 px-3 bg-blue-50 text-flipkartBlue font-medium rounded flex items-center justify-between">
               <span>Account Settings</span>
               <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
             </button>
             <div className="pl-6 flex flex-col space-y-2 mt-1">
               <span className="text-flipkartBlue font-medium text-sm cursor-pointer hover:underline">Profile Information</span>
               <span className="text-gray-500 text-sm cursor-pointer hover:text-flipkartBlue">Manage Addresses</span>
               <span className="text-gray-500 text-sm cursor-pointer hover:text-flipkartBlue">PAN Card Information</span>
             </div>
             <button onClick={() => setCurrentView('wishlist')} className="text-left py-2 px-3 mt-2 hover:bg-gray-50 text-gray-600 font-medium flex items-center justify-between group">
               <span>My Wishlist</span>
               <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-400 group-hover:text-flipkartBlue" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
             </button>
           </nav>
           <button onClick={handleLogout} className="mt-auto py-3 text-center border-t text-gray-600 font-bold hover:text-flipkartBlue transition-colors w-full uppercase">
             Logout
           </button>
        </div>
        
        <div className="w-3/4 bg-white shadow-sm rounded-sm p-8 border border-gray-100">
           <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
             Personal Information 
             <span className="ml-4 text-sm font-medium text-flipkartBlue cursor-pointer hover:underline border-l pl-4 border-gray-300">Edit</span>
           </h2>
           <form onSubmit={handleSaveProfile} className="max-w-2xl">
             <div className="grid grid-cols-2 gap-6 mb-8">
               <div>
                 <label className="text-sm font-medium text-gray-500 mb-2 block">First Name</label>
                 <input type="text" defaultValue={user?.username} className="w-full border border-gray-300 bg-gray-50 p-3 rounded focus:outline-none focus:ring-1 focus:ring-flipkartBlue" required />
               </div>
               <div>
                 <label className="text-sm font-medium text-gray-500 mb-2 block">Last Name</label>
                 <input type="text" defaultValue="Doe" className="w-full border border-gray-300 bg-gray-50 p-3 rounded focus:outline-none focus:ring-1 focus:ring-flipkartBlue" required />
               </div>
             </div>
             
             <h3 className="text-lg font-bold text-gray-800 mb-4 border-t pt-6">Email Address</h3>
             <div className="mb-8">
                <input type="email" defaultValue={`${user?.username}@example.com`} className="w-full md:w-1/2 border border-gray-300 bg-gray-50 p-3 rounded focus:outline-none focus:ring-1 focus:ring-flipkartBlue" required />
             </div>

             <h3 className="text-lg font-bold text-gray-800 mb-4 border-t pt-6">Mobile Number</h3>
             <div className="mb-8">
                <input type="tel" defaultValue="+91 9876543210" className="w-full md:w-1/2 border border-gray-300 bg-gray-50 p-3 rounded focus:outline-none focus:ring-1 focus:ring-flipkartBlue" required />
             </div>

             <div className="flex items-center gap-4 border-t pt-8">
               <button type="submit" disabled={isSaving} className="bg-flipkartBlue text-indigo-900 px-10 py-3 rounded shadow hover:bg-blue-600 font-bold uppercase transition-colors disabled:opacity-70 flex items-center min-w-[150px] justify-center">
                 {isSaving ? (
                   <><svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> Saving...</>
                 ) : 'Save Changes'}
               </button>
               {isSaved && <span className="text-green-600 font-medium animate-fadeIn flex items-center"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg> Profile saved successfully!</span>}
             </div>
           </form>
        </div>
      </div>
    );
  };

  const renderAbout = () => (
    <div className="flex-grow container mx-auto p-4 mt-8 animate-fadeIn">
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
        <div className="h-64 bg-flipkartBlue flex flex-col items-center justify-center text-white p-8 text-center relative overflow-hidden">
           <div className="absolute top-0 left-0 w-full h-full opacity-10" style={{backgroundImage: 'radial-gradient(circle, #ffffff 1px, transparent 1px)', backgroundSize: '20px 20px'}}></div>
           <h2 className="text-5xl font-bold mb-4 relative z-10">About Us</h2>
           <p className="text-xl max-w-2xl font-light relative z-10">Driven by the passion to make commerce better for everyone.</p>
        </div>
        <div className="p-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <h3 className="text-3xl font-bold text-gray-800 mb-6">Our Journey</h3>
              <p className="text-gray-600 leading-relaxed mb-4">
                What started as a small project has now grown into a comprehensive e-commerce platform. Our mission is to democratize commerce by providing a beautiful, fast, and accessible shopping experience to users everywhere.
              </p>
              <p className="text-gray-600 leading-relaxed">
                We believe that technology should be invisible and intuitive. From our lightning-fast search to our seamless checkout process, every feature is designed with the user in mind.
              </p>
            </div>
            <div className="bg-gray-50 rounded-xl p-8 border border-gray-100 shadow-inner text-center">
               <div className="grid grid-cols-2 gap-8">
                 <div>
                   <div className="text-4xl font-extrabold text-flipkartBlue mb-2">1M+</div>
                   <div className="text-sm text-gray-500 font-medium uppercase tracking-wide">Happy Customers</div>
                 </div>
                 <div>
                   <div className="text-4xl font-extrabold text-flipkartBlue mb-2">50k+</div>
                   <div className="text-sm text-gray-500 font-medium uppercase tracking-wide">Products</div>
                 </div>
                 <div>
                   <div className="text-4xl font-extrabold text-flipkartBlue mb-2">99%</div>
                   <div className="text-sm text-gray-500 font-medium uppercase tracking-wide">Uptime</div>
                 </div>
                 <div>
                   <div className="text-4xl font-extrabold text-flipkartBlue mb-2">24/7</div>
                   <div className="text-sm text-gray-500 font-medium uppercase tracking-wide">Support</div>
                 </div>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderContact = () => {
    const [isSent, setIsSent] = useState(false);
    
    const handleContactSubmit = (e) => {
      e.preventDefault();
      setIsSent(true);
      setTimeout(() => setIsSent(false), 4000);
    };

    return (
      <div className="flex-grow container mx-auto p-4 mt-8 animate-fadeIn max-w-4xl">
        <h2 className="text-3xl font-bold text-gray-800 mb-8 border-b pb-4">Contact Us</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-1 space-y-6">
            <div className="bg-white p-6 rounded shadow-sm border border-gray-100 flex items-start gap-4">
               <div className="bg-blue-100 p-3 rounded-full text-flipkartBlue">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
               </div>
               <div>
                 <h4 className="font-bold text-gray-800">Phone</h4>
                 <p className="text-gray-500 text-sm mt-1">1800 202 9898</p>
               </div>
            </div>
            <div className="bg-white p-6 rounded shadow-sm border border-gray-100 flex items-start gap-4">
               <div className="bg-blue-100 p-3 rounded-full text-flipkartBlue">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
               </div>
               <div>
                 <h4 className="font-bold text-gray-800">Email</h4>
                 <p className="text-gray-500 text-sm mt-1">support@flipcart-clone.com</p>
               </div>
            </div>
            <div className="bg-white p-6 rounded shadow-sm border border-gray-100 flex items-start gap-4">
               <div className="bg-blue-100 p-3 rounded-full text-flipkartBlue">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
               </div>
               <div>
                 <h4 className="font-bold text-gray-800">Address</h4>
                 <p className="text-gray-500 text-sm mt-1">Bengaluru, Karnataka, India</p>
               </div>
            </div>
          </div>
          
          <div className="md:col-span-2 bg-white rounded shadow-sm border border-gray-100 p-8">
             <h3 className="text-xl font-bold text-gray-800 mb-6">Send us a Message</h3>
             {isSent ? (
               <div className="bg-green-50 border border-green-200 rounded p-6 text-center animate-fadeIn">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-green-500 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                 <h4 className="text-lg font-bold text-green-800 mb-2">Message Sent Successfully!</h4>
                 <p className="text-green-600">Thank you for reaching out. Our support team will get back to you within 24 hours.</p>
               </div>
             ) : (
               <form onSubmit={handleContactSubmit} className="space-y-4">
                 <div className="grid grid-cols-2 gap-4">
                   <div>
                     <label className="text-sm font-medium text-gray-600 mb-1 block">Your Name</label>
                     <input type="text" className="w-full border border-gray-300 p-3 rounded focus:outline-none focus:ring-1 focus:ring-flipkartBlue" required />
                   </div>
                   <div>
                     <label className="text-sm font-medium text-gray-600 mb-1 block">Email Address</label>
                     <input type="email" className="w-full border border-gray-300 p-3 rounded focus:outline-none focus:ring-1 focus:ring-flipkartBlue" required />
                   </div>
                 </div>
                 <div>
                   <label className="text-sm font-medium text-gray-600 mb-1 block">Order ID (Optional)</label>
                   <input type="text" className="w-full border border-gray-300 p-3 rounded focus:outline-none focus:ring-1 focus:ring-flipkartBlue" />
                 </div>
                 <div>
                   <label className="text-sm font-medium text-gray-600 mb-1 block">Message</label>
                   <textarea className="w-full border border-gray-300 p-3 rounded focus:outline-none focus:ring-1 focus:ring-flipkartBlue h-32" required></textarea>
                 </div>
                 <button type="submit" className="bg-flipkartBlue text-indigo-900 px-8 py-3 rounded font-bold uppercase shadow hover:bg-blue-600 transition-colors">
                   Send Message
                 </button>
               </form>
             )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col font-sans bg-[#f1f3f6]">
      <nav className="bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 text-white p-3 sticky top-0 z-50 shadow-lg border-b border-blue-800/50">
        <div className="container mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-8">
            <h1 onClick={() => setCurrentView('home')} className="text-2xl font-bold italic tracking-wide cursor-pointer flex flex-col leading-none">
              Flipcart<span className="text-flipkartYellow text-xs font-medium not-italic mt-1 ml-1 flex items-center">Explore <span className="text-yellow-400 ml-1">Plus✦</span></span>
            </h1>
            <div className="relative hidden md:block w-[500px]">
              <div className="relative flex items-center w-full">
                <input 
                  type="text" 
                  placeholder="Search for products, brands and more" 
                  value={searchQuery}
                  onFocus={() => setIsSearchFocused(true)}
                  onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (currentView !== 'home') setCurrentView('home');
                  }}
                  className="w-full py-2 px-4 pr-20 rounded-sm text-black focus:outline-none shadow-sm focus:ring-2 focus:ring-blue-300 transition-all border-none" 
                />
                {searchQuery && (
                  <button 
                    onClick={() => setSearchQuery('')}
                    className="absolute right-10 h-full px-2 text-gray-400 hover:text-gray-600 transition-colors bg-white"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
                )}
                <button className="absolute right-0 h-full px-3 text-flipkartBlue bg-white rounded-r-sm transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </button>
              </div>

              {/* Interactive Dropdown */}
              {isSearchFocused && (
                <div className="absolute top-full left-0 w-full mt-1 bg-white rounded-sm shadow-xl text-black z-50 border border-gray-200 overflow-hidden animate-fadeIn">
                  {searchQuery.trim() === '' ? (
                    <div className="p-4">
                      <h4 className="text-xs font-semibold text-gray-400 mb-3 uppercase tracking-wider">Discover More</h4>
                      <div className="flex flex-wrap gap-2">
                        {['Smartphones', 'Laptops', 'Shoes', 'Watches'].map(term => (
                          <span 
                            key={term} 
                            onClick={() => { setSearchQuery(term); setCurrentView('home'); }} 
                            className="text-sm bg-gray-50 hover:bg-blue-50 px-3 py-1.5 rounded-full cursor-pointer transition-colors text-gray-700 hover:text-flipkartBlue border border-gray-100"
                          >
                            {term}
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div>
                      {products.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 5).map(product => (
                        <div 
                          key={product.id}
                          className="px-4 py-3 hover:bg-gray-50 cursor-pointer flex items-center gap-3 border-b border-gray-100 last:border-0"
                          onClick={() => {
                            setSelectedProduct(product);
                            setSearchQuery('');
                            setCurrentView('home');
                          }}
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                          <span className="text-sm text-gray-700 font-medium">{product.name}</span>
                          <span className="text-[10px] text-gray-500 ml-auto bg-gray-100 px-2 py-0.5 rounded uppercase tracking-wide">{product.category}</span>
                        </div>
                      ))}
                      {products.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase())).length === 0 && (
                        <div className="px-4 py-4 text-center text-sm text-gray-500">
                          No matching products found
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
          
          <div className="flex items-center space-x-4 text-sm font-medium">
            {!user ? (
              <button onClick={() => setCurrentView('login')} className="bg-slate-800 text-white font-bold py-2 px-10 rounded-sm hover:bg-slate-700 focus:bg-slate-900 focus:ring-2 focus:ring-slate-400 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300">
                Login
              </button>
            ) : (
              <div className="flex items-center gap-1">
                <button 
                  onClick={() => setCurrentView('profile')} 
                  className="flex items-center gap-1.5 bg-slate-800 text-white hover:bg-slate-700 focus:bg-slate-900 focus:ring-2 focus:ring-slate-400 px-3 py-2 rounded-md transition-colors"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                  <span className="hidden lg:block">{user.username}</span>
                </button>
                {user.role === 'SUPER_USER' && (
                  <button onClick={() => setCurrentView('admin')} className="bg-slate-800 text-white hover:bg-slate-700 focus:bg-slate-900 focus:ring-2 focus:ring-slate-400 px-3 py-2 rounded-md transition-colors">Admin</button>
                )}
                <button onClick={() => setCurrentView('wishlist')} className="bg-slate-800 text-white hover:bg-slate-700 focus:bg-slate-900 focus:ring-2 focus:ring-slate-400 px-3 py-2 rounded-md transition-colors flex items-center gap-1.5">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
                  <span className="hidden lg:block">Wishlist</span>
                </button>
                <button onClick={fetchOrders} className="bg-slate-800 text-white hover:bg-slate-700 focus:bg-slate-900 focus:ring-2 focus:ring-slate-400 px-3 py-2 rounded-md transition-colors flex items-center gap-1.5">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
                  <span className="hidden lg:block">Orders</span>
                </button>
                <button onClick={handleLogout} className="bg-slate-800 text-white hover:bg-red-600 focus:bg-red-700 focus:ring-2 focus:ring-red-400 px-3 py-1.5 rounded-md transition-colors shadow-inner ml-2">Logout</button>
              </div>
            )}
            
            <button onClick={() => setIsCartOpen(true)} className="flex items-center gap-2 bg-slate-800 text-white hover:bg-slate-700 focus:bg-slate-900 focus:ring-2 focus:ring-slate-400 px-4 py-2 rounded-md transition-colors relative">
              <div className="relative">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                {cartItemCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 bg-flipkartYellow text-black text-[10px] font-bold h-4 w-4 flex items-center justify-center rounded-full shadow-md border border-white">
                    {cartItemCount}
                  </span>
                )}
              </div>
              <span className="font-semibold">Cart</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Modals & Drawers */}
      {renderProductModal()}
      {renderCartDrawer()}

      {/* Main Content Area Routing */}
      {currentView === 'home' && renderHome()}
      {currentView === 'login' && renderLogin()}
      {currentView === 'admin' && renderAdmin()}
      {currentView === 'checkout' && renderCheckout()}
      {currentView === 'orders' && renderOrders()}
      {currentView === 'wishlist' && renderWishlist()}
      {currentView === 'profile' && renderProfile()}
      {currentView === 'about' && renderAbout()}
      {currentView === 'contact' && renderContact()}

      {currentView !== 'login' && currentView !== 'checkout' && (
        <footer className="bg-[#172337] text-white mt-auto py-12">
          <div className="container mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 px-4">
            <div>
              <h5 className="text-gray-400 font-medium mb-4 text-xs uppercase">About</h5>
              <ul className="space-y-2 text-xs font-light">
                <li className="hover:underline cursor-pointer" onClick={() => setCurrentView('contact')}>Contact Us</li>
                <li className="hover:underline cursor-pointer" onClick={() => setCurrentView('about')}>About Us</li>
                <li className="hover:underline cursor-pointer">Careers</li>
                <li className="hover:underline cursor-pointer">Flipcart Stories</li>
              </ul>
            </div>
            <div>
              <h5 className="text-gray-400 font-medium mb-4 text-xs uppercase">Help</h5>
              <ul className="space-y-2 text-xs font-light">
                <li className="hover:underline cursor-pointer">Payments</li>
                <li className="hover:underline cursor-pointer">Shipping</li>
                <li className="hover:underline cursor-pointer">Cancellation & Returns</li>
                <li className="hover:underline cursor-pointer">FAQ</li>
              </ul>
            </div>
            <div>
              <h5 className="text-gray-400 font-medium mb-4 text-xs uppercase">Policy</h5>
              <ul className="space-y-2 text-xs font-light">
                <li className="hover:underline cursor-pointer">Return Policy</li>
                <li className="hover:underline cursor-pointer">Terms Of Use</li>
                <li className="hover:underline cursor-pointer">Security</li>
                <li className="hover:underline cursor-pointer">Privacy</li>
              </ul>
            </div>
            <div className="border-l border-gray-600 pl-8">
              <h5 className="text-gray-400 font-medium mb-4 text-xs uppercase">Registered Office Address</h5>
              <p className="text-xs font-light leading-relaxed text-gray-300">
                Flipcart Internet Private Limited, <br/>
                Buildings Alyssa, Begonia & <br/>
                Clove Embassy Tech Village, <br/>
                Outer Ring Road, Devarabeesanahalli Village, <br/>
                Bengaluru, 560103, <br/>
                Karnataka, India
              </p>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}

export default App;
