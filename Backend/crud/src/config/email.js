import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

// Modo desarrollo: detectar si las credenciales están correctamente configuradas
const isDevelopment = !process.env.EMAIL_PASSWORD || process.env.EMAIL_PASSWORD.length < 10;

let transporter;

if (isDevelopment) {
  console.log('🔧 === MODO DESARROLLO: Los códigos se mostrarán en consola ===');
  // Configuración que no falla para desarrollo
  transporter = {
    sendMail: async (mailOptions) => {
      console.log('📧 === EMAIL SIMULADO ===');
      console.log('Para:', mailOptions.to);
      console.log('Asunto:', mailOptions.subject);
      
      // Extraer código del HTML
      const codigoMatch = mailOptions.html.match(/font-size: 32px[^>]*>([^<]+)<\/p>/);
      const codigo = codigoMatch ? codigoMatch[1].trim() : 'N/A';
      
      console.log('🔑 CÓDIGO DE RECUPERACIÓN:', codigo);
      console.log('⏰ Válido por: 15 minutos');
      console.log('=============================');
      
      return { messageId: 'dev-' + Date.now() };
    }
  };
} else {
  console.log('📧 === MODO PRODUCCIÓN: Enviando emails reales ===');
  transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD
    }
  });
}

// Verificar la configuración del transporter
export const verifyEmailConfig = async () => {
  try {
    if (isDevelopment) {
      console.log('✅ Configuración de email (modo desarrollo) lista');
      return true;
    }
    await transporter.verify();
    console.log('✅ Configuración de email verificada correctamente');
    return true;
  } catch (error) {
    console.error('❌ Error en configuración de email:', error);
    return false;
  }
};

// Función para enviar email con código de recuperación
export const sendRecoveryCode = async (email, codigo, nombre) => {
  try {
    console.log(`📧 Enviando código de recuperación a: ${email}`);
    
    const mailOptions = {
      from: {
        name: 'VuelaVuela Support',
        address: process.env.EMAIL_USER
      },
      to: email,
      subject: 'Código de Recuperación - VuelaVuela',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
          <div style="background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="margin: 0; font-size: 24px;">🛡️ VuelaVuela</h1>
            <p style="margin: 10px 0 0 0; font-size: 16px;">Recuperación de Contraseña</p>
          </div>
          
          <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
            <p style="font-size: 16px; color: #333; margin-bottom: 20px;">
              Hola <strong>${nombre}</strong>,
            </p>
            
            <p style="font-size: 14px; color: #666; margin-bottom: 30px;">
              Recibiste este email porque solicitaste un código de recuperación para tu cuenta en VuelaVuela.
            </p>
            
            <div style="background: #f3f4f6; border-left: 4px solid #dc2626; padding: 20px; margin: 20px 0;">
              <p style="margin: 0; font-size: 14px; color: #666;">Tu código de recuperación es:</p>
              <p style="margin: 10px 0 0 0; font-size: 32px; font-weight: bold; color: #dc2626; letter-spacing: 3px;">
                ${codigo}
              </p>
            </div>
            
            <p style="font-size: 14px; color: #666; margin: 20px 0;">
              <strong>Importante:</strong> Este código es válido por <strong>15 minutos</strong> y solo puede usarse una vez.
            </p>
            
            <p style="font-size: 14px; color: #666;">
              Si no solicitaste este código, puedes ignorar este email de forma segura.
            </p>
            
            <hr style="border: none; border-top: 1px solid #e5e5e5; margin: 30px 0;">
            
            <p style="font-size: 12px; color: #999; text-align: center; margin: 0;">
              © 2025 VuelaVuela. Todos los derechos reservados.<br>
              Este es un email automático, por favor no respondas a este mensaje.
            </p>
          </div>
        </div>
      `,
      text: `
        Hola ${nombre},
        
        Tu código de recuperación de VuelaVuela es: ${codigo}
        
        Este código es válido por 15 minutos y solo puede usarse una vez.
        
        Si no solicitaste este código, puedes ignorar este email.
        
        © 2025 VuelaVuela
      `
    };

    const result = await transporter.sendMail(mailOptions);
    console.log('✅ Email enviado exitosamente:', result.messageId);
    return { success: true, messageId: result.messageId };
    
  } catch (error) {
    console.error('❌ Error enviando email:', error);
    throw new Error('Error al enviar el código de recuperación por email');
  }
};

export default transporter;