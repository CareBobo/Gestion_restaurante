import { useState, useEffect } from 'react';
import { getProducts, createOrder, getTables, createReservation, getMyReservations, cancelReservation } from '../services/api';

export default function ClientMenu() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [tables, setTables] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [tab, setTab] = useState('menu'); // menu | cart | reservations
  const [selectedTable, setSelectedTable] = useState('');
  const [resDate, setResDate] = useState('');
  const [resTime, setResTime] = useState('');
  const [msg, setMsg] = useState('');
  const [showPayment, setShowPayment] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const prods = await getProducts();
      setProducts(prods);
      const tbls = await getTables();
      setTables(tbls);
      const res = await getMyReservations();
      setReservations(res);
    } catch (err) {
      console.error(err);
    }
  };

  const addToCart = (product) => {
    const pid = Number(product.id);
    const existing = cart.find(i => Number(i.product_id) === pid);
    if (existing) {
      setCart(cart.map(i => Number(i.product_id) === pid ? { ...i, quantity: i.quantity + 1 } : i));
    } else {
      setCart([...cart, { product_id: pid, name: product.name, price: Number(product.price), quantity: 1 }]);
    }
    setMsg(`✅ ${product.name} agregado al carrito`);
    setTimeout(() => setMsg(''), 3000);
  };

  const removeFromCart = (productId) => {
    setCart(cart.filter(i => i.product_id !== productId));
  };

  const cartTotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const simulatePayment = () => {
    if (!paymentMethod) return;
    setIsProcessing(true);
    // Simular tiempo de procesamiento de la pasarela
    setTimeout(() => {
      setIsProcessing(false);
      setShowPayment(false);
      handleOrder(); // Una vez pagado, creamos el pedido
    }, 2500);
  };

  const handleOrder = async () => {
    if (cart.length === 0) return;
    try {
      const items = cart.map(i => ({ product_id: i.product_id, quantity: i.quantity }));
      const res = await createOrder(selectedTable || null, items);
      setMsg(`✅ ¡Pedido #${res.orderId} creado! Total: $${res.total.toLocaleString()}`);
      setCart([]);
      setSelectedTable('');
      loadData();
    } catch (err) {
      setMsg(`❌ ${err.message}`);
    }
  };

  const handleReservation = async (e) => {
    e.preventDefault();
    try {
      await createReservation(selectedTable, resDate, resTime);
      setMsg('✅ ¡Reserva creada con éxito!');
      setResDate('');
      setResTime('');
      setSelectedTable('');
      loadData();
    } catch (err) {
      setMsg(`❌ ${err.message}`);
    }
  };

  const handleCancelReservation = async (id) => {
    try {
      await cancelReservation(id);
      setMsg('Reserva cancelada.');
      loadData();
    } catch (err) {
      setMsg(`❌ ${err.message}`);
    }
  };

  const categories = [...new Set(products.map(p => p.category))];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>🍽️ Menú del Restaurante</h1>
          <div className="subtitle">Explora nuestros platos y realiza tu pedido</div>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className={`btn ${tab === 'menu' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTab('menu')}>
            Menú
          </button>
          <button className={`btn ${tab === 'cart' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTab('cart')}>
            🛒 Carrito ({cart.length})
          </button>
          <button className={`btn ${tab === 'reservations' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTab('reservations')}>
            📅 Reservas
          </button>
        </div>
      </div>

      {msg && <div className="card" style={{ marginBottom: '20px', padding: '14px' }}>{msg}</div>}

      {tab === 'menu' && (
        <>
          {categories.map(cat => (
            <div key={cat}>
              <h2 style={{ margin: '20px 0 12px', fontSize: '1.1rem', color: 'var(--primary-light)' }}>{cat || 'General'}</h2>
              <div className="menu-grid">
                {products.filter(p => p.category === cat).map(product => (
                  <div className="menu-item" key={product.id}>
                    <div className="item-image">
                      {product.image_url ? <img src={product.image_url} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : '🍽️'}
                    </div>
                    <div className="item-info">
                      <h3>{product.name}</h3>
                      <div className="category">{product.description}</div>
                      <div className="price">${product.price?.toLocaleString()}</div>
                      <div className="stock">Stock: {product.stock}</div>
                    </div>
                    <div className="item-actions">
                      <button className="btn btn-primary btn-sm" onClick={() => addToCart(product)} disabled={product.stock <= 0}>
                        {product.stock > 0 ? '+ Agregar' : 'Agotado'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
          {products.length === 0 && <div className="card" style={{ textAlign: 'center', padding: '40px' }}>No hay productos en el menú aún.</div>}
        </>
      )}

      {tab === 'cart' && (
        <div className="card">
          <h2 style={{ marginBottom: '20px' }}>🛒 Tu Pedido</h2>
          {cart.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>Tu carrito está vacío. Agrega platos desde el menú.</p>
          ) : (
            <>
              <table className="data-table">
                <thead>
                  <tr><th>Producto</th><th>Cant.</th><th>Precio</th><th>Subtotal</th><th></th></tr>
                </thead>
                <tbody>
                  {cart.map(item => (
                    <tr key={item.product_id}>
                      <td>{item.name}</td>
                      <td>
                        <input type="number" min="1" value={item.quantity} style={{ width: '60px', padding: '6px', background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '6px', color: 'var(--text-primary)' }}
                          onChange={e => setCart(cart.map(i => i.product_id === item.product_id ? { ...i, quantity: parseInt(e.target.value) || 1 } : i))}
                        />
                      </td>
                      <td>${item.price?.toLocaleString()}</td>
                      <td style={{ fontWeight: '700', color: 'var(--accent)' }}>${(item.price * item.quantity).toLocaleString()}</td>
                      <td><button className="btn btn-danger btn-sm" onClick={() => removeFromCart(item.product_id)}>✕</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px', paddingTop: '16px', borderTop: '1px solid var(--border)' }}>
                <div>
                  <div className="form-group" style={{ marginBottom: '0' }}>
                    <label>Mesa (opcional)</label>
                    <select value={selectedTable} onChange={e => setSelectedTable(e.target.value)} style={{ padding: '8px 12px', background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text-primary)' }}>
                      <option value="">Sin mesa</option>
                      {tables.filter(t => t.status === 'available').map(t => (
                        <option key={t.id} value={t.id}>Mesa {t.number} ({t.capacity} personas)</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Total</div>
                  <div style={{ fontSize: '1.8rem', fontWeight: '800', color: 'var(--accent)' }}>${cartTotal.toLocaleString()}</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <button className="btn btn-primary" onClick={() => setShowPayment(true)}>Pagar con Tarjeta (Pasarela)</button>
                    <button className="btn btn-success" onClick={handleOrder}>Pago en Efectivo (Local / Simulado)</button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* MODAL DE PAGO (WOMPI / PAYU) */}
      {showPayment && (
        <div className="modal-overlay" onClick={() => setShowPayment(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '450px' }}>
            <h2 style={{ textAlign: 'center' }}>💳 Pasarela de Pago</h2>
            <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Monto a pagar: <strong style={{ color: 'var(--accent)' }}>${cartTotal.toLocaleString()}</strong></p>
            
            {!isProcessing ? (
              <>
                <div className="payment-options">
                  <div className={`payment-method ${paymentMethod === 'wompi' ? 'active' : ''}`} onClick={() => setPaymentMethod('wompi')}>
                    <div style={{ fontSize: '2rem', marginBottom: '8px' }}>🟣</div>
                    <span className="method-name">Wompi</span>
                    <span className="method-desc">Visa, MasterCard, PSE</span>
                  </div>
                  <div className={`payment-method ${paymentMethod === 'payu' ? 'active' : ''}`} onClick={() => setPaymentMethod('payu')}>
                    <div style={{ fontSize: '2rem', marginBottom: '8px' }}>🟢</div>
                    <span className="method-name">PayU</span>
                    <span className="method-desc">Efecty, Baloto, Crédito</span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button className="btn btn-primary" style={{ flex: 1 }} onClick={simulatePayment} disabled={!paymentMethod}>Realizar Pago</button>
                  <button className="btn btn-secondary" onClick={() => setShowPayment(false)}>Cancelar</button>
                </div>
              </>
            ) : (
              <div className="processing-payment">
                <div className="spinner"></div>
                <h3>Procesando pago con {paymentMethod === 'wompi' ? 'Wompi' : 'PayU'}...</h3>
                <p>Por favor, no cierres esta ventana.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'reservations' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <div className="card">
            <h2 style={{ marginBottom: '20px' }}>📅 Nueva Reserva</h2>
            <form onSubmit={handleReservation}>
              <div className="form-group">
                <label>Mesa</label>
                <select value={selectedTable} onChange={e => setSelectedTable(e.target.value)} required>
                  <option value="">Seleccionar mesa</option>
                  {tables.filter(t => t.status === 'available').map(t => (
                    <option key={t.id} value={t.id}>Mesa {t.number} ({t.capacity} personas)</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Fecha</label>
                <input type="date" value={resDate} onChange={e => setResDate(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Hora</label>
                <input type="time" value={resTime} onChange={e => setResTime(e.target.value)} required />
              </div>
              <button className="btn btn-primary" type="submit">Reservar</button>
            </form>
          </div>
          <div className="card">
            <h2 style={{ marginBottom: '20px' }}>Mis Reservas</h2>
            {reservations.length === 0 ? <p style={{ color: 'var(--text-muted)' }}>No tienes reservas.</p> : (
              <table className="data-table">
                <thead><tr><th>Mesa</th><th>Fecha</th><th>Hora</th><th>Estado</th><th></th></tr></thead>
                <tbody>
                  {reservations.map(r => (
                    <tr key={r.id}>
                      <td>Mesa {r.table_number}</td>
                      <td>{r.reservation_date}</td>
                      <td>{r.reservation_time}</td>
                      <td><span className={`badge badge-${r.status}`}>{r.status}</span></td>
                      <td>{r.status !== 'cancelled' && <button className="btn btn-danger btn-sm" onClick={() => handleCancelReservation(r.id)}>Cancelar</button>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
