const nodemailer = require('nodemailer');
const admin = require('firebase-admin');

// Configuración SMTP (Nodemailer)
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.ethereal.email',
  port: process.env.SMTP_PORT || 587,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

// Configuración Firebase (FCM)
// Nota: Requiere archivo serviceAccountKey.json para producción
try {
  if (process.env.FIREBASE_PROJECT_ID) {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n')
      })
    });
    console.log('✅ Firebase Admin inicializado');
  }
} catch (err) {
  console.warn('⚠️ Firebase no configurado:', err.message);
}

const sendEmail = async (to, subject, text, html) => {
  try {
    const info = await transporter.sendMail({
      from: '"SGPR Restaurante" <notificaciones@sgpr.com>',
      to,
      subject,
      text,
      html
    });
    console.log('📧 Correo enviado:', info.messageId);
    return info;
  } catch (err) {
    console.error('❌ Error enviando correo:', err.message);
  }
};

const sendPushNotification = async (token, title, body) => {
  try {
    if (!admin.apps.length) return;
    const message = {
      notification: { title, body },
      token: token
    };
    const response = await admin.messaging().send(message);
    console.log('🔔 Notificación push enviada:', response);
    return response;
  } catch (err) {
    console.error('❌ Error enviando push:', err.message);
  }
};

module.exports = { sendEmail, sendPushNotification };
