# Socket.IO "Invalid namespace" Error - Debug Guide

## ✅ Fixes Applied

### 1. Fixed Socket.IO Connection URL

**Issue**: Frontend was trying to connect to `http://localhost:4000/api` but Socket.IO server runs on root.

**Fix**: Updated `chatSocketService.ts` to properly handle API URL:

```typescript
// Socket.IO connects to server root, not /api endpoint
const socketUrl = process.env.NEXT_PUBLIC_API_URL
  ? process.env.NEXT_PUBLIC_API_URL.replace("/api", "")
  : "http://localhost:4000";
```

### 2. Enhanced Error Logging

**Added detailed error logging** to better identify connection issues:

```typescript
console.error("❌ Error conectando al chat:", error.message);
console.error("❌ Detalles del error:", error);
console.error("❌ Tipo de error:", error.type);
console.error("❌ Descripción:", error.description);
```

### 3. Added Token Debug Logging

**Added token verification logging** to ensure proper authentication:

```typescript
console.log(
  "🔑 Token a enviar:",
  token ? `${token.substring(0, 20)}...` : "NO TOKEN"
);
```

### 4. Fixed Backend Logging Bug

**Fixed**: Corrected variable reference in backend socket authentication.

## 🔍 Steps to Debug

### Step 1: Verify Backend is Running

```bash
cd "Backend/crud"
npm start
```

**Expected output:**

- `🚀 Servidor HTTP corriendo en http://localhost:4000/api`
- `💬 Servidor Socket.io corriendo en ws://localhost:4000`
- `🔌 Configurando handlers de Socket.io para chat...`

### Step 2: Check Environment Variables

**Frontend**: Verify `.env.local` exists with:

```bash
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

### Step 3: Verify Frontend Connection

Open browser dev tools and check for:

- `🔌 Conectando Socket.IO a: http://localhost:4000`
- `🔑 Token a enviar: eyJ...` (should show token)

### Step 4: Check Backend Logs

Backend console should show:

- `🔐 Nuevo intento de conexión Socket.io: [socket-id]`
- `🔑 Token recibido, verificando...`
- `✅ Token verificado para usuario: [user-data]`
- `✅ Usuario autenticado: [nombre] (client|admin)`

## 🚨 Common Issues & Solutions

### Issue 1: "Invalid namespace"

**Cause**: Wrong connection URL or missing Socket.IO server
**Solution**: Ensure backend is running and frontend connects to correct URL

### Issue 2: "Token no proporcionado"

**Cause**: Token not being sent from frontend
**Solution**: Check that user is logged in and token exists in AuthContext

### Issue 3: "Token inválido" ✅ **SOLVED**

**Root Cause**: Backend was not generating JWT tokens for clients, only fake tokens like `cliente_authenticated`

**Solutions Applied**:

1. ✅ **Backend Fix**: Modified `auth_controller.js` to generate real JWT tokens for clients
2. ✅ **Frontend Fix**: Updated `login/page.tsx` to save client JWT tokens
3. ✅ **AuthContext Fix**: Fixed to preserve real JWT tokens instead of fake ones
4. ✅ **Enhanced logging**: Better error messages for JWT debugging

**Technical Details**:

- Backend now generates JWT with `{ id, usuario, rol: 'cliente', tabla: 'cliente' }`
- Frontend saves JWT token for clients same as admins/root
- AuthContext preserves real JWT tokens instead of creating fake ones like `cliente_authenticated`

### Issue 4: "Chat flotante desaparecido" 🔍 **INVESTIGATING**

**Symptoms**: Chat floating button not visible on screen  
**Possible Causes**:

1. User role not detected correctly
2. ChatProvider conditions too restrictive
3. Token/authentication issues preventing chat render

**Debug Steps Applied**:

1. ✅ Added extensive logging to ChatProvider
2. ✅ Temporarily removed role restrictions
3. ✅ Added fallback debug display

**To Debug**: Check browser console for `🔍 ChatProvider Debug:` and `🎨 ChatProvider Render:` logs

### Issue 5: "Usuario no encontrado"

**Cause**: User ID from token doesn't exist in database
**Solution**: Verify user exists in cliente/administrador/root tables

## 🛠️ Testing Commands

### Test Backend API Connection:

```bash
curl http://localhost:4000/api/test
```

### Test Socket.IO Connection (from browser console):

```javascript
// Open browser dev tools on your frontend page
const io = require("socket.io-client");
const socket = io("http://localhost:4000", {
  auth: { token: "your-jwt-token-here" },
});
socket.on("connect", () => console.log("Connected!"));
socket.on("connect_error", (err) => console.error("Error:", err));
```

### Check Database Tables:

Ensure these tables exist:

- `chat_conversations`
- `chat_messages`
- `chat_online_users`
- `chat_automated_responses`

## 📋 Environment Checklist

- [ ] Backend server running on port 4000
- [ ] Frontend .env.local has correct NEXT_PUBLIC_API_URL
- [ ] Database connection working
- [ ] Chat tables exist in database
- [ ] JWT_SECRET configured in backend
- [ ] User is logged in with valid token
- [ ] No firewall blocking port 4000

## 🔧 Quick Fixes to Try for "Token inválido"

### IMMEDIATE ACTIONS:

1. **Open browser DevTools (F12)** on your app
2. **Execute debug script**: Copy and paste content of `debug-token.js` into console
3. **Check token status**: Look for "TOKEN EXPIRADO" or "Token mal formado"

### SOLUTIONS:

1. **If token expired**: Logout and login again
2. **If token malformed**: Clear localStorage with:
   ```javascript
   localStorage.removeItem("vuelavuela_token");
   ```
3. **If no token**: Make sure you're logged in
4. **If token looks good**: Check backend JWT_SECRET matches

### GENERAL FIXES:

1. **Restart both servers** (backend and frontend)
2. **Clear browser cache** and localStorage
3. **Check browser console** for detailed error messages
4. **Verify user authentication** - logout and login again
5. **Test with different user accounts** (admin vs client)

## 📝 Next Steps

If the issue persists after applying these fixes:

1. Check browser dev tools Network tab for failed requests
2. Look for CORS errors in console
3. Verify database connectivity
4. Test with a simple Socket.IO client script
5. Check if antivirus/firewall is blocking connections

## 🎯 Expected Working Flow

1. User logs in → Token stored in AuthContext
2. FloatingChat receives user with token
3. Socket service connects to `http://localhost:4000`
4. Backend verifies JWT token
5. Socket joins appropriate rooms
6. Chat functionality works

---

**After applying these fixes, restart both frontend and backend servers for changes to take effect.**
