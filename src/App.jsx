import React, { useState, useEffect } from 'react';
import axios from 'axios';

function App() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortOption, setSortOption] = useState('default');
  const [priceRange, setPriceRange] = useState({ min: 0, max: 1000 });
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [cart, setCart] = useState([]);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Fetch products and categories
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [productsRes, categoriesRes] = await Promise.all([
          axios.get('https://fakestoreapi.com/products'),
          axios.get('https://fakestoreapi.com/products/categories')
        ]);
        setProducts(productsRes.data);
        setCategories(categoriesRes.data);
        setError(null);
      } catch (err) {
        setError('Gagal mengambil data produk. Silakan refresh halaman.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Filtered and sorted products
  const filteredProducts = React.useMemo(() => {
    let result = [...products];

    // Search
    if (searchTerm) {
      result = result.filter(product =>
        product.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Category filter
    if (selectedCategory !== 'all') {
      result = result.filter(product => product.category === selectedCategory);
    }

    // Price range
    result = result.filter(product =>
      product.price >= priceRange.min && product.price <= priceRange.max
    );

    // Sort
    if (sortOption === 'price-low') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortOption === 'price-high') {
      result.sort((a, b) => b.price - a.price);
    } else if (sortOption === 'rating') {
      result.sort((a, b) => b.rating.rate - a.rating.rate);
    }

    return result;
  }, [products, searchTerm, selectedCategory, sortOption, priceRange]);

  const addToCart = (product) => {
    setCart([...cart, product]);
    setToastMessage(`${product.title} ditambahkan ke keranjang!`);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const openModal = (product) => {
    setSelectedProduct(product);
  };

  const closeModal = () => {
    setSelectedProduct(null);
  };

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
        <p>Loading products...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.errorContainer}>
        <h2>⚠️ Error</h2>
        <p>{error}</p>
        <button onClick={() => window.location.reload()} style={styles.retryButton}>
          Coba Lagi
        </button>
      </div>
    );
  }

  return (
    <div style={styles.appContainer}>
      <header style={styles.header}>
        <h1>🛍️ Product Catalog</h1>
        <div style={styles.cartInfo}>
          🛒 Cart: {cart.length} items
        </div>
      </header>

      {/* Filters */}
      <div style={styles.filters}>
        <input
          type="text"
          placeholder="🔍 Search products..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={styles.searchInput}
        />

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          style={styles.select}
        >
          <option value="all">All Categories</option>
          {categories.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>

        <select
          value={sortOption}
          onChange={(e) => setSortOption(e.target.value)}
          style={styles.select}
        >
          <option value="default">Sort by Default</option>
          <option value="price-low">Price: Low to High</option>
          <option value="price-high">Price: High to Low</option>
          <option value="rating">Rating</option>
        </select>

        <div style={styles.priceRange}>
          <label>Price: ${priceRange.min} - ${priceRange.max}</label>
          <input
            type="range"
            min="0"
            max="1000"
            value={priceRange.max}
            onChange={(e) => setPriceRange({...priceRange, max: parseInt(e.target.value)})}
            style={styles.range}
          />
          <input
            type="range"
            min="0"
            max="1000"
            value={priceRange.min}
            onChange={(e) => setPriceRange({...priceRange, min: parseInt(e.target.value)})}
            style={styles.range}
          />
        </div>
      </div>

      {/* Products Grid */}
      <div style={styles.productsGrid}>
        {filteredProducts.length > 0 ? (
          filteredProducts.map(product => (
            <div key={product.id} style={styles.productCard}>
              <img
                src={product.image}
                alt={product.title}
                style={styles.productImage}
                onClick={() => openModal(product)}
              />
              <div style={styles.productInfo}>
                <h3 style={styles.productTitle} onClick={() => openModal(product)}>
                  {product.title}
                </h3>
                <p style={styles.productCategory}>{product.category}</p>
                <p style={styles.productPrice}>${product.price.toFixed(2)}</p>
                <div style={styles.rating}>
                  ⭐ {product.rating.rate} ({product.rating.count})
                </div>
                <div style={styles.actions}>
                  <button
                    onClick={() => openModal(product)}
                    style={styles.detailButton}
                  >
                    Detail
                  </button>
                  <button
                    onClick={() => addToCart(product)}
                    style={styles.addButton}
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <p style={styles.noResults}>No products found matching your criteria.</p>
        )}
      </div>

      {/* Product Detail Modal */}
      {selectedProduct && (
        <div style={styles.modalOverlay} onClick={closeModal}>
          <div style={styles.modalContent} onClick={e => e.stopPropagation()}>
            <button style={styles.closeButton} onClick={closeModal}>×</button>
            <img
              src={selectedProduct.image}
              alt={selectedProduct.title}
              style={styles.modalImage}
            />
            <h2>{selectedProduct.title}</h2>
            <p style={styles.modalCategory}>{selectedProduct.category}</p>
            <p style={styles.modalPrice}>${selectedProduct.price.toFixed(2)}</p>
            <div style={styles.modalRating}>
              ⭐ {selectedProduct.rating.rate} ({selectedProduct.rating.count} reviews)
            </div>
            <p style={styles.modalDescription}>{selectedProduct.description}</p>
            <button
              onClick={() => addToCart(selectedProduct)}
              style={styles.modalAddButton}
            >
              Add to Cart
            </button>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {showToast && (
        <div style={styles.toast}>
          {toastMessage}
        </div>
      )}

      <footer style={styles.footer}>
        <p>Built with React & Axios | Fake Store API</p>
      </footer>
    </div>
  );
}

const styles = {
  appContainer: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '20px',
    fontFamily: 'Arial, sans-serif',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '30px',
    borderBottom: '2px solid #eee',
    paddingBottom: '20px',
  },
  cartInfo: {
    fontSize: '18px',
    fontWeight: 'bold',
  },
  filters: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '15px',
    marginBottom: '30px',
    alignItems: 'center',
  },
  searchInput: {
    flex: '1',
    minWidth: '250px',
    padding: '12px',
    border: '1px solid #ddd',
    borderRadius: '8px',
    fontSize: '16px',
  },
  select: {
    padding: '12px',
    border: '1px solid #ddd',
    borderRadius: '8px',
    fontSize: '16px',
    minWidth: '180px',
  },
  priceRange: {
    display: 'flex',
    flexDirection: 'column',
    gap: '5px',
    minWidth: '200px',
  },
  range: {
    width: '100%',
  },
  productsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '25px',
  },
  productCard: {
    border: '1px solid #eee',
    borderRadius: '12px',
    overflow: 'hidden',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    transition: 'transform 0.3s, box-shadow 0.3s',
    cursor: 'pointer',
    backgroundColor: 'white',
  },
  productImage: {
    width: '100%',
    height: '220px',
    objectFit: 'contain',
    padding: '15px',
    backgroundColor: '#f8f9fa',
  },
  productInfo: {
    padding: '15px',
  },
  productTitle: {
    fontSize: '16px',
    margin: '0 0 8px 0',
    lineHeight: '1.3',
    cursor: 'pointer',
  },
  productCategory: {
    color: '#666',
    fontSize: '14px',
    textTransform: 'capitalize',
    marginBottom: '8px',
  },
  productPrice: {
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#e44d26',
    margin: '8px 0',
  },
  rating: {
    color: '#f5a623',
    marginBottom: '12px',
  },
  actions: {
    display: 'flex',
    gap: '10px',
  },
  detailButton: {
    flex: 1,
    padding: '10px',
    backgroundColor: '#6c757d',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
  },
  addButton: {
    flex: 1,
    padding: '10px',
    backgroundColor: '#28a745',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
  },
  noResults: {
    gridColumn: '1 / -1',
    textAlign: 'center',
    padding: '60px',
    fontSize: '18px',
    color: '#666',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  modalContent: {
    backgroundColor: 'white',
    maxWidth: '500px',
    width: '90%',
    maxHeight: '90vh',
    overflow: 'auto',
    borderRadius: '12px',
    padding: '25px',
    position: 'relative',
  },
  closeButton: {
    position: 'absolute',
    top: '15px',
    right: '15px',
    fontSize: '28px',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: '#999',
  },
  modalImage: {
    width: '100%',
    height: '250px',
    objectFit: 'contain',
    marginBottom: '20px',
  },
  modalCategory: {
    color: '#666',
    marginBottom: '10px',
  },
  modalPrice: {
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#e44d26',
    marginBottom: '15px',
  },
  modalRating: {
    marginBottom: '15px',
  },
  modalDescription: {
    lineHeight: '1.6',
    marginBottom: '25px',
  },
  modalAddButton: {
    width: '100%',
    padding: '14px',
    backgroundColor: '#28a745',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    cursor: 'pointer',
  },
  toast: {
    position: 'fixed',
    bottom: '30px',
    left: '50%',
    transform: 'translateX(-50%)',
    backgroundColor: '#28a745',
    color: 'white',
    padding: '15px 25px',
    borderRadius: '8px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
    zIndex: 1100,
    fontWeight: '500',
  },
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100vh',
  },
  spinner: {
    width: '50px',
    height: '50px',
    border: '5px solid #f3f3f3',
    borderTop: '5px solid #3498db',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
    marginBottom: '20px',
  },
  errorContainer: {
    textAlign: 'center',
    padding: '50px',
  },
  retryButton: {
    padding: '12px 24px',
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '16px',
  },
  footer: {
    textAlign: 'center',
    marginTop: '50px',
    padding: '20px',
    color: '#666',
    borderTop: '1px solid #eee',
  },
};

// Add animation
const styleSheet = document.createElement("style");
styleSheet.textContent = `
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
  .productCard:hover {
    transform: translateY(-8px);
    box-shadow: 0 12px 25px rgba(0,0,0,0.15);
  }
`;
document.head.appendChild(styleSheet);

export default App;
