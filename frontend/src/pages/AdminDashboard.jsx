import { useState, useEffect } from 'react';
import { getSummary, getDailySales, getTopProducts, getLowStock, getAllOrders, updateOrderStatus, generateInvoice, getProducts, createProduct, updateProduct, deleteProduct, createTable, getTables } from '../services/api';

export default function AdminDashboard() {
  const [tab, setTab] = useState('dashboard');
  const [summary, setSummary] = useState({});
  const [sales, setSales] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [tables, setTables] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showTableModal, setShowTableModal] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [editUser, setEditUser] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', price: '', category: '', stock: '', image_url: '' });
  const [users, setUsers] = useState([]);
  const [userForm, setUserForm] = useState({ name: '', email: '', password: '', role: 'waiter' });
  const [tableForm, setTableForm] = useState({ number: '', capacity: '' });
  const [msg, setMsg] = useState('');

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      setSummary(await getSummary());
      setSales(await getDailySales());
      setTopProducts(await getTopProducts());
      setLowStock(await getLowStock());
      setOrders(await getAllOrders());
      setProducts(await getProducts());
      setTables(await getTables());
      const res = await fetch('http://localhost:5000/api/auth/users', { 
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } 
      });
      if (res.ok) setUsers(await res.json());
    } catch (err) { console.error(err); }
  };

  const handleTableStatus = async (id, status) => {
    try {
      const { updateTableStatus } = await import('../services/api');
      await updateTableStatus(id, status);
      setMsg('✅ Estado de mesa actualizado');
      loadData();
    } catch (err) { setMsg(`❌ ${err.message}`); }
  };

  const [showInvoice, setShowInvoice] = useState(null);
  const handleInvoiceDetails = async (orderId) => {
    try {
      const { getInvoiceByOrder } = await import('../services/api');
      const inv = await getInvoiceByOrder(orderId);
      setShowInvoice(inv);
    } catch (err) { setMsg(`❌ ${err.message}`); }
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = { ...form, price: parseFloat(form.price), stock: parseInt(form.stock) };
      if (editProduct) {
        await updateProduct(editProduct.id, data);
        setMsg('✅ Producto actualizado');
      } else {
        await createProduct(data);
        setMsg('✅ Producto creado');
      }
      setShowModal(false); setEditProduct(null);
      setForm({ name: '', description: '', price: '', category: '', stock: '', image_url: '' });
      loadData();
    } catch (err) { setMsg(`❌ ${err.message}`); }
  };

  const handleDeleteProduct = async (id) => {
    if (!confirm('¿Eliminar este producto?')) return;
    try { await deleteProduct(id); setMsg('Producto eliminado'); loadData(); }
    catch (err) { setMsg(`❌ ${err.message}`); }
  };

  const handleInvoice = async (orderId) => {
    try {
      const inv = await generateInvoice(orderId, 10);
      setMsg(`✅ Factura #${inv.invoice.id} generada. Total: $${inv.invoice.total.toLocaleString()}`);
      loadData();
    } catch (err) { setMsg(`❌ ${err.message}`); }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}` 
        },
        body: JSON.stringify(userForm)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setMsg('✅ Usuario registrado con éxito');
      setUserForm({ name: '', email: '', password: '', role: 'waiter' });
      loadData();
    } catch (err) { setMsg(`❌ ${err.message}`); }
  };

  const handleUpdateUser = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`http://localhost:5000/api/auth/users/${editUser.id}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}` 
        },
        body: JSON.stringify(userForm)
      });
      if (!res.ok) throw new Error('Error al actualizar usuario');
      setMsg('✅ Usuario actualizado');
      setEditUser(null);
      setUserForm({ name: '', email: '', password: '', role: 'waiter' });
      loadData();
    } catch (err) { setMsg(`❌ ${err.message}`); }
  };

  const handleDeleteUser = async (id) => {
    if (!confirm('¿Eliminar este usuario?')) return;
    try {
      const res = await fetch(`http://localhost:5000/api/auth/users/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setMsg('✅ Usuario eliminado');
      loadData();
    } catch (err) { setMsg(`❌ ${err.message}`); }
  };

  const handleAddTable = async (e) => {
    e.preventDefault();
    try {
      await createTable(parseInt(tableForm.number), parseInt(tableForm.capacity));
      setMsg('✅ Mesa creada'); setShowTableModal(false);
      setTableForm({ number: '', capacity: '' });
      loadData();
    } catch (err) { setMsg(`❌ ${err.message}`); }
  };

  const orderStatusLabels = { pending: 'Pendiente', cooking: 'En cocina', ready: 'Listo', served: 'Servido', paid: 'Pagado' };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>📊 Panel de Administración</h1>
          <div className="subtitle">Supervisa ventas, inventario y operación general</div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', flexWrap: 'wrap' }}>
        {['dashboard', 'orders', 'products', 'tables', 'users', 'reports'].map(t => (
          <button key={t} className={`btn ${tab === t ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTab(t)}>
            {t === 'dashboard' ? '📊 Resumen' : t === 'orders' ? '📋 Pedidos' : t === 'products' ? '🍽️ Menú' : t === 'tables' ? '🪑 Mesas' : t === 'users' ? '👥 Usuarios' : '📈 Reportes'}
          </button>
        ))}
      </div>

      {msg && <div className="card" style={{ marginBottom: '20px', padding: '14px' }}>{msg}</div>}

      {/* DASHBOARD */}
      {tab === 'dashboard' && (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon orange">📦</div>
              <div><div className="stat-value">{summary.totalOrders || 0}</div><div className="stat-label">Total Pedidos</div></div>
            </div>
            <div className="stat-card">
              <div className="stat-icon green">💰</div>
              <div><div className="stat-value">${parseFloat(summary.totalRevenue || 0).toLocaleString()}</div><div className="stat-label">Ingresos Totales</div></div>
            </div>
            <div className="stat-card">
              <div className="stat-icon blue">👥</div>
              <div><div className="stat-value">{summary.totalClients || 0}</div><div className="stat-label">Clientes</div></div>
            </div>
            <div className="stat-card">
              <div className="stat-icon yellow">🍽️</div>
              <div><div className="stat-value">{summary.totalProducts || 0}</div><div className="stat-label">Productos</div></div>
            </div>
            <div className="stat-card">
              <div className="stat-icon red">⚠️</div>
              <div><div className="stat-value">{summary.lowStockCount || 0}</div><div className="stat-label">Stock Bajo</div></div>
            </div>
            <div className="stat-card">
              <div className="stat-icon blue">📅</div>
              <div><div className="stat-value">{summary.activeReservations || 0}</div><div className="stat-label">Reservas Activas</div></div>
            </div>
          </div>

          {lowStock.length > 0 && (
            <div className="card" style={{ borderColor: 'rgba(239,68,68,0.3)', marginBottom: '20px' }}>
              <h3 style={{ color: 'var(--danger)', marginBottom: '12px' }}>⚠️ Alertas de Stock Bajo</h3>
              <table className="data-table">
                <thead><tr><th>Producto</th><th>Categoría</th><th>Stock</th></tr></thead>
                <tbody>
                  {lowStock.map(p => (
                    <tr key={p.id}><td>{p.name}</td><td>{p.category}</td><td style={{ color: 'var(--danger)', fontWeight: '700' }}>{p.stock}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {/* PEDIDOS */}
      {tab === 'orders' && (
        <div className="card">
          <h2 style={{ marginBottom: '20px' }}>📋 Todos los Pedidos</h2>
          <table className="data-table">
            <thead><tr><th>#</th><th>Cliente</th><th>Mesero</th><th>Mesa</th><th>Total</th><th>Estado</th><th>Acciones</th></tr></thead>
            <tbody>
              {orders.map(o => (
                <tr key={o.id}>
                  <td style={{ fontWeight: '700' }}>#{o.id}</td>
                  <td>{o.client_name || 'N/A'}</td>
                  <td>{o.waiter_name || 'N/A'}</td>
                  <td>{o.table_number ? `Mesa ${o.table_number}` : '—'}</td>
                  <td style={{ fontWeight: '700', color: 'var(--accent)' }}>${parseFloat(o.total).toLocaleString()}</td>
                  <td><span className={`badge badge-${o.status}`}>{orderStatusLabels[o.status]}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      {o.status === 'served' && <button className="btn btn-success btn-sm" onClick={() => handleInvoice(o.id)}>Facturar</button>}
                      {o.status === 'paid' && <button className="btn btn-primary btn-sm" onClick={() => handleInvoiceDetails(o.id)}>Ver Factura (DIAN)</button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* PRODUCTOS */}
      {tab === 'products' && (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
            <h2>🍽️ Gestión del Menú</h2>
            <button className="btn btn-primary" onClick={() => { setEditProduct(null); setForm({ name: '', description: '', price: '', category: '', stock: '', image_url: '' }); setShowModal(true); }}>+ Nuevo Producto</button>
          </div>
          <div className="card">
            <table className="data-table">
              <thead><tr><th>Nombre</th><th>Categoría</th><th>Precio</th><th>Stock</th><th>Acciones</th></tr></thead>
              <tbody>
                {products.map(p => (
                  <tr key={p.id}>
                    <td style={{ fontWeight: '600' }}>{p.name}</td>
                    <td>{p.category}</td>
                    <td style={{ color: 'var(--accent)' }}>${parseFloat(p.price).toLocaleString()}</td>
                    <td><span className={`badge ${p.stock <= 5 ? 'badge-occupied' : 'badge-available'}`}>{p.stock}</span></td>
                    <td style={{ display: 'flex', gap: '6px' }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => { setEditProduct(p); setForm({ name: p.name, description: p.description, price: p.price, category: p.category, stock: p.stock, image_url: p.image_url || '' }); setShowModal(true); }}>Editar</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDeleteProduct(p.id)}>Eliminar</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* MESAS */}
      {tab === 'tables' && (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
            <h2>🪑 Gestión de Mesas</h2>
            <button className="btn btn-primary" onClick={() => setShowTableModal(true)}>+ Nueva Mesa</button>
          </div>
          <div className="tables-grid">
            {tables.map(t => (
              <div className="table-card" key={t.id}>
                <div className="table-number">{t.number}</div>
                <div className="table-capacity">{t.capacity} personas</div>
                <span className={`badge badge-${t.status}`}>{t.status === 'available' ? 'Disponible' : t.status === 'reserved' ? 'Reservada' : 'Ocupada'}</span>
                <div style={{ marginTop: '12px' }}>
                  {t.status !== 'available' && (
                    <button className="btn btn-success btn-sm" style={{ width: '100%' }} onClick={() => handleTableStatus(t.id, 'available')}>Liberar</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* USUARIOS */}
      {tab === 'users' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '20px' }}>
          <div className="card">
            <h3 style={{ marginBottom: '16px' }}>➕ Registrar Empleado</h3>
            <form onSubmit={handleAddUser}>
              <div className="form-group"><label>Nombre</label><input value={userForm.name} onChange={e => setUserForm({ ...userForm, name: e.target.value })} required /></div>
              <div className="form-group"><label>Email</label><input type="email" value={userForm.email} onChange={e => setUserForm({ ...userForm, email: e.target.value })} required /></div>
              <div className="form-group"><label>Contraseña</label><input type="password" value={userForm.password} onChange={e => setUserForm({ ...userForm, password: e.target.value })} required /></div>
              <div className="form-group">
                <label>Rol</label>
                <select value={userForm.role} onChange={e => setUserForm({ ...userForm, role: e.target.value })}>
                  <option value="waiter">Mesero</option>
                  <option value="admin">Administrador</option>
                </select>
              </div>
              <button className="btn btn-primary" type="submit" style={{ width: '100%' }}>Registrar</button>
            </form>
          </div>
          <div className="card">
            <h3 style={{ marginBottom: '16px' }}>👥 Personal del Restaurante</h3>
            <table className="data-table">
              <thead><tr><th>Nombre</th><th>Email</th><th>Rol</th><th>Acciones</th></tr></thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td><span className={`badge ${u.role === 'admin' ? 'badge-occupied' : 'badge-reserved'}`}>{u.role}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => { setEditUser(u); setUserForm({ name: u.name, email: u.email, password: '', role: u.role }); }}>Editar</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDeleteUser(u.id)}>Eliminar</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* REPORTES */}
      {tab === 'reports' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <div className="card">
            <h3 style={{ marginBottom: '16px' }}>📈 Ventas por Día</h3>
            <table className="data-table">
              <thead><tr><th>Fecha</th><th>Pedidos</th><th>Total</th></tr></thead>
              <tbody>
                {sales.map((s, i) => (
                  <tr key={i}><td>{s.fecha}</td><td>{s.total_pedidos}</td><td style={{ color: 'var(--accent)', fontWeight: '700' }}>${parseFloat(s.total_ventas).toLocaleString()}</td></tr>
                ))}
                {sales.length === 0 && <tr><td colSpan="3" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Sin datos</td></tr>}
              </tbody>
            </table>
          </div>
          <div className="card">
            <h3 style={{ marginBottom: '16px' }}>🏆 Platos Más Vendidos</h3>
            <table className="data-table">
              <thead><tr><th>Producto</th><th>Vendidos</th><th>Ingresos</th></tr></thead>
              <tbody>
                {topProducts.map((p, i) => (
                  <tr key={i}><td>{p.name}</td><td>{p.total_vendido}</td><td style={{ color: 'var(--accent)', fontWeight: '700' }}>${parseFloat(p.ingresos).toLocaleString()}</td></tr>
                ))}
                {topProducts.length === 0 && <tr><td colSpan="3" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Sin datos</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL PRODUCTO */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>{editProduct ? 'Editar Producto' : 'Nuevo Producto'}</h2>
            <form onSubmit={handleProductSubmit}>
              <div className="form-group"><label>Nombre</label><input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required /></div>
              <div className="form-group"><label>Descripción</label><textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows="2" /></div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group"><label>Precio</label><input type="number" step="0.01" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} required /></div>
                <div className="form-group"><label>Stock</label><input type="number" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} required /></div>
              </div>
              <div className="form-group"><label>Categoría</label><input value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} placeholder="Ej: Entradas, Platos fuertes, Bebidas" /></div>
              <div className="form-group"><label>URL de imagen (opcional)</label><input value={form.image_url} onChange={e => setForm({ ...form, image_url: e.target.value })} placeholder="https://..." /></div>
              <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
                <button type="submit" className="btn btn-primary">Guardar</button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancelar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL MESA */}
      {showTableModal && (
        <div className="modal-overlay" onClick={() => setShowTableModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Nueva Mesa</h2>
            <form onSubmit={handleAddTable}>
              <div className="form-group"><label>Número de mesa</label><input type="number" value={tableForm.number} onChange={e => setTableForm({ ...tableForm, number: e.target.value })} required /></div>
              <div className="form-group"><label>Capacidad (personas)</label><input type="number" value={tableForm.capacity} onChange={e => setTableForm({ ...tableForm, capacity: e.target.value })} required /></div>
              <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
                <button type="submit" className="btn btn-primary">Crear Mesa</button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowTableModal(false)}>Cancelar</button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* MODAL SIMULACIÓN FACTURA (DIAN) */}
      {showInvoice && (
        <div className="modal-overlay" onClick={() => setShowInvoice(null)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ background: '#fff', color: '#1a1a1a', maxWidth: '400px', padding: '24px' }}>
            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
              <h2 style={{ margin: '0', color: '#000' }}>RESTAURANTE SGPR S.A.S.</h2>
              <p style={{ margin: '4px 0', fontSize: '0.9rem' }}>NIT: 900.123.456-7</p>
              <p style={{ margin: '4px 0', fontSize: '0.9rem' }}>Factura Electrónica de Venta</p>
              <p style={{ margin: '4px 0', fontWeight: 'bold' }}>N° {showInvoice.id}</p>
            </div>
            
            <div style={{ fontSize: '0.85rem', marginBottom: '16px', borderBottom: '1px dashed #ccc', pb: '10px' }}>
              <p>Fecha: {new Date(showInvoice.created_at).toLocaleString()}</p>
              <p>Cliente: {showInvoice.client_name || 'Consumidor Final'}</p>
              <p>Mesa: {showInvoice.table_number || 'N/A'}</p>
            </div>

            <table style={{ width: '100%', fontSize: '0.85rem', borderCollapse: 'collapse', marginBottom: '16px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #eee' }}>
                  <th style={{ textAlign: 'left', padding: '8px 0' }}>Item</th>
                  <th style={{ textAlign: 'center', padding: '8px 0' }}>Cant</th>
                  <th style={{ textAlign: 'right', padding: '8px 0' }}>Total</th>
                </tr>
              </thead>
              <tbody>
                {showInvoice.items?.map((item, idx) => (
                  <tr key={idx}>
                    <td style={{ padding: '6px 0' }}>{item.product_name}</td>
                    <td style={{ textAlign: 'center' }}>{item.quantity}</td>
                    <td style={{ textAlign: 'right' }}>${(item.quantity * item.unit_price).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div style={{ borderTop: '1px solid #eee', paddingTop: '12px', fontSize: '0.9rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span>Subtotal:</span>
                <span>${parseFloat(showInvoice.subtotal).toLocaleString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span>IVA (19%):</span>
                <span>${parseFloat(showInvoice.taxes).toLocaleString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span>Propina sugerida:</span>
                <span>${parseFloat(showInvoice.tip).toLocaleString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px', fontWeight: 'bold', fontSize: '1.1rem', borderTop: '2px solid #000', pt: '8px' }}>
                <span>TOTAL:</span>
                <span>${parseFloat(showInvoice.total).toLocaleString()}</span>
              </div>
            </div>

            <div style={{ marginTop: '24px', textAlign: 'center', fontSize: '0.75rem', color: '#666' }}>
              <p>Representación gráfica de factura electrónica.</p>
              <p>Autorización DIAN N° 187640000001</p>
              <button className="btn btn-primary" style={{ width: '100%', marginTop: '20px' }} onClick={() => setShowInvoice(null)}>Cerrar</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL EDITAR USUARIO */}
      {editUser && (
        <div className="modal-overlay" onClick={() => setEditUser(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Editar Empleado</h2>
            <form onSubmit={handleUpdateUser}>
              <div className="form-group"><label>Nombre</label><input value={userForm.name} onChange={e => setUserForm({ ...userForm, name: e.target.value })} required /></div>
              <div className="form-group"><label>Email</label><input type="email" value={userForm.email} onChange={e => setUserForm({ ...userForm, email: e.target.value })} required /></div>
              <div className="form-group"><label>Contraseña (dejar en blanco para no cambiar)</label><input type="password" value={userForm.password} onChange={e => setUserForm({ ...userForm, password: e.target.value })} /></div>
              <div className="form-group">
                <label>Rol</label>
                <select value={userForm.role} onChange={e => setUserForm({ ...userForm, role: e.target.value })}>
                  <option value="waiter">Mesero</option>
                  <option value="admin">Administrador</option>
                  <option value="client">Cliente</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
                <button type="submit" className="btn btn-primary">Guardar Cambios</button>
                <button type="button" className="btn btn-secondary" onClick={() => setEditUser(null)}>Cancelar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
