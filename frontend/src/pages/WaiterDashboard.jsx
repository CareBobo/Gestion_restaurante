import { useState, useEffect } from 'react';
import { getTables, updateTableStatus, getAllOrders, updateOrderStatus, getAllReservations, generateInvoice, getInvoiceByOrder } from '../services/api';

export default function WaiterDashboard() {
  const [tables, setTables] = useState([]);
  const [orders, setOrders] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [tab, setTab] = useState('tables'); // tables | orders | reservations
  const [msg, setMsg] = useState('');
  const [showComanda, setShowComanda] = useState(null);
  const [showInvoice, setShowInvoice] = useState(null);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      setTables(await getTables());
      setOrders(await getAllOrders());
      setReservations(await getAllReservations());
    } catch (err) { console.error(err); }
  };

  const handleTableStatus = async (id, status) => {
    try {
      await updateTableStatus(id, status);
      setMsg('Estado de mesa actualizado');
      loadData();
    } catch (err) { setMsg(`❌ ${err.message}`); }
  };

  const handleOrderStatus = async (id, status) => {
    try {
      await updateOrderStatus(id, status);
      setMsg(`📧 Notificación enviada. Pedido #${id} actualizado a "${status}"`);
      loadData();
    } catch (err) { setMsg(`❌ ${err.message}`); }
  };

  const handleInvoice = async (orderId) => {
    try {
      const inv = await generateInvoice(orderId, 10);
      setMsg(`✅ Factura #${inv.invoice.id} generada y pedido pagado.`);
      
      // Obtener el detalle completo de la factura para mostrarla
      const fullInvoice = await getInvoiceByOrder(orderId);
      setShowInvoice(fullInvoice);
      
      loadData();
    } catch (err) { setMsg(`❌ ${err.message}`); }
  };

  const statusLabels = { available: 'Disponible', reserved: 'Reservada', occupied: 'Ocupada' };
  const orderStatusLabels = { pending: 'Pendiente', cooking: 'En cocina', ready: 'Listo', served: 'Servido', paid: 'Pagado' };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>👨‍🍳 Panel del Mesero</h1>
          <div className="subtitle">Gestiona mesas, pedidos y servicio en salón</div>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className={`btn ${tab === 'tables' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTab('tables')}>Mesas</button>
          <button className={`btn ${tab === 'orders' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTab('orders')}>Pedidos</button>
          <button className={`btn ${tab === 'reservations' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTab('reservations')}>Reservas</button>
        </div>
      </div>

      {msg && <div className="card" style={{ marginBottom: '20px', padding: '14px' }}>{msg}</div>}

      {tab === 'tables' && (
        <>
          <h2 style={{ marginBottom: '16px', fontSize: '1.1rem' }}>Estado de Mesas</h2>
          <div className="tables-grid">
            {tables.map(table => (
              <div className="table-card" key={table.id}>
                <div className="table-number">{table.number}</div>
                <div className="table-capacity">{table.capacity} personas</div>
                <span className={`badge badge-${table.status}`}>{statusLabels[table.status]}</span>
                <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {table.status !== 'available' && (
                    <button className="btn btn-success btn-sm" onClick={() => handleTableStatus(table.id, 'available')}>Liberar</button>
                  )}
                  {table.status === 'available' && (
                    <button className="btn btn-sm" style={{ background: 'rgba(239,68,68,0.15)', color: 'var(--danger)' }} onClick={() => handleTableStatus(table.id, 'occupied')}>Ocupar</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {tab === 'orders' && (
        <div className="card">
          <h2 style={{ marginBottom: '20px' }}>📋 Pedidos Activos</h2>
          <table className="data-table">
            <thead>
              <tr><th>#</th><th>Cliente</th><th>Mesa</th><th>Total</th><th>Estado</th><th>Acciones</th></tr>
            </thead>
            <tbody>
              {orders.map(order => (
                <tr key={order.id}>
                  <td style={{ fontWeight: '700' }}>#{order.id}</td>
                  <td>{order.client_name || 'N/A'}</td>
                  <td>{order.table_number ? `Mesa ${order.table_number}` : '—'}</td>
                  <td style={{ fontWeight: '700', color: 'var(--accent)' }}>${parseFloat(order.total).toLocaleString()}</td>
                  <td><span className={`badge badge-${order.status}`}>{orderStatusLabels[order.status]}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => setShowComanda(order)}>🖨️ Ver Comanda</button>
                      {order.status === 'pending' && <button className="btn btn-sm" style={{ background: 'rgba(232,93,4,0.15)', color: 'var(--primary)' }} onClick={() => handleOrderStatus(order.id, 'cooking')}>→ Cocina 📧</button>}
                      {order.status === 'cooking' && <button className="btn btn-success btn-sm" onClick={() => handleOrderStatus(order.id, 'ready')}>→ Listo 📧</button>}
                      {order.status === 'ready' && <button className="btn btn-sm" style={{ background: 'rgba(59,130,246,0.15)', color: 'var(--info)' }} onClick={() => handleOrderStatus(order.id, 'served')}>→ Servido 📧</button>}
                      {order.status === 'served' && <button className="btn btn-primary btn-sm" onClick={() => handleInvoice(order.id)}>📄 Facturar (DIAN)</button>}
                    </div>
                  </td>
                </tr>
              ))}
              {orders.length === 0 && <tr><td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No hay pedidos</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {/* MODAL SIMULACIÓN COMANDA (ESC/POS) */}
      {showComanda && (
        <div className="modal-overlay" onClick={() => setShowComanda(null)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ background: '#f8f9fa', color: '#333', fontFamily: 'monospace', maxWidth: '300px' }}>
            <h2 style={{ textAlign: 'center', marginBottom: '10px' }}>*** COMANDA ***</h2>
            <div style={{ borderTop: '1px dashed #333', borderBottom: '1px dashed #333', padding: '10px 0', margin: '10px 0' }}>
              <p>Orden: #{showComanda.id}</p>
              <p>Mesa: {showComanda.table_number || 'N/A'}</p>
              <p>Cliente: {showComanda.client_name || 'Particular'}</p>
              <p>Fecha: {new Date(showComanda.created_at).toLocaleString()}</p>
            </div>
            <div style={{ marginBottom: '10px' }}>
              <p><strong>Detalle:</strong></p>
              <p style={{ color: '#666' }}>Vea la consola del servidor para los comandos binarios ESC/POS.</p>
            </div>
            <div style={{ textAlign: 'center', fontSize: '0.8rem', marginTop: '20px' }}>[ GS V 66 0 (Cut Paper) ]</div>
            <button className="btn btn-secondary btn-sm" style={{ width: '100%', marginTop: '15px' }} onClick={() => setShowComanda(null)}>Cerrar</button>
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
              <button className="btn btn-primary" style={{ width: '100%', marginTop: '20px' }} onClick={() => setShowInvoice(null)}>Cerrar e Imprimir</button>
            </div>
          </div>
        </div>
      )}

      {tab === 'reservations' && (
        <div className="card">
          <h2 style={{ marginBottom: '20px' }}>📅 Reservas del Día</h2>
          <table className="data-table">
            <thead><tr><th>Cliente</th><th>Mesa</th><th>Fecha</th><th>Hora</th><th>Estado</th></tr></thead>
            <tbody>
              {reservations.map(r => (
                <tr key={r.id}>
                  <td>{r.user_name}</td>
                  <td>Mesa {r.table_number}</td>
                  <td>{r.reservation_date}</td>
                  <td>{r.reservation_time}</td>
                  <td><span className={`badge badge-${r.status}`}>{r.status}</span></td>
                </tr>
              ))}
              {reservations.length === 0 && <tr><td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No hay reservas</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
