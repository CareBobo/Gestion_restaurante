const escpos = require('escpos');
// Intentar cargar el adaptador USB, si falla usamos un mock
let device = null;
try {
  escpos.USB = require('escpos-usb');
  // device = new escpos.USB(); // Esto requeriría una impresora conectada físicamente
} catch (err) {
  console.warn('⚠️ No se detectó driver USB ESC/POS nativo. Usando modo simulación.');
}

const printComanda = (order, items) => {
  console.log('--- SIMULACIÓN DE IMPRESIÓN ESC/POS ---');
  console.log('COMANDO: ESC @ (Initialize)');
  console.log('COMANDO: ESC a 1 (Center Align)');
  console.log(`TEXTO:   *** COMANDA DE COCINA ***`);
  console.log(`TEXTO:   Orden #${order.id}`);
  console.log(`TEXTO:   Mesa: ${order.table_number || 'N/A'}`);
  console.log('---------------------------------------');
  items.forEach(item => {
    console.log(`TEXTO:   ${item.quantity} x ${item.name}`);
  });
  console.log('---------------------------------------');
  console.log('COMANDO: GS V 66 0 (Cut Paper)');
  console.log('--- FIN DE SIMULACIÓN ---');
  
  // En producción con impresora real:
  /*
  const printer = new escpos.Printer(device);
  device.open(() => {
    printer
      .font('a')
      .align('ct')
      .size(1, 1)
      .text('*** COMANDA DE COCINA ***')
      .text(`Orden #${order.id}`)
      .text(`Mesa: ${order.table_number}`)
      .tableCustom([
        { text:"Cant", align:"LEFT", width:0.2 },
        { text:"Producto", align:"LEFT", width:0.8 }
      ]);
      items.forEach(i => printer.text(`${i.quantity} x ${i.name}`));
      printer.cut().close();
  });
  */
  return true;
};

module.exports = { printComanda };
