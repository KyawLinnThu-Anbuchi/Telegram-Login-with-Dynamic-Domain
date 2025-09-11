// import { useEffect } from "react";

// export default function TelegramLogin() {
//   useEffect(() => {
//     // Define the global callback function so Telegram can call it
//     (window as any).onTelegramAuth = (user: any) => {
//       const params = new URLSearchParams(window.location.search);
//       const store_id = params.get("store_id");
//       const origin = params.get("origin");
      
//       alert(
//         `Logged in as ${user.first_name} ${user.last_name || ""} (${user.id}${
//           user.username ? ", @" + user.username : ""
//         })`
//       );

//       // https://consumer-api.oscart.click/consumer/api/v1/auth/telegram-auth?store_id=abc&origin=https://shwemandalay.space
//       // 👉 If you want, also call your backend here:
//       fetch("http://localhost:8004/consumer/api/v1/auth/telegram", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ ...user, store_id, origin }),
//       })
//         .then((res) => res.json())
//         .then((data) => console.log("Backend response:", data))
//         .catch((err) => console.error("API error:", err));
//     };

//     // Dynamically create and inject the Telegram script
//     const script = document.createElement("script");
//     script.src = "https://telegram.org/js/telegram-widget.js?22";
//     script.async = true;
//     script.setAttribute("data-telegram-login", "onesite_cart_bot"); // 👈 your bot username
//     script.setAttribute("data-size", "large");
//     script.setAttribute("data-onauth", "onTelegramAuth(user)");
//     script.setAttribute("data-request-access", "write");

//     document.getElementById("telegram-button")?.appendChild(script);

//     // Cleanup when component unmounts
//     return () => {
//       script.remove();
//     };
//   }, []);

//   return <div id="telegram-button"></div>;
// }



// import { useEffect, useState } from "react";
// import { QRCodeSVG } from "qrcode.react";

// type LoginState = "pending" | "success" | "expired";

// export default function TelegramQrLogin() {
//   const [qrToken, setQrToken] = useState<string | null>(null);
//   const [loginState, setLoginState] = useState<LoginState>("pending");
//   const [user, setUser] = useState<any>(null);

//   // Step 1: fetch QR token from backend
//   const fetchQrToken = async () => {
//     try {
//       const res = await fetch("http://localhost:8004/consumer/api/v1/auth/generate");
//       const data = await res.json();
//       console.log("QR Token Response:", data); // 👈 check this in browser devtools

//       if (data.body?.token) {
//         setQrToken(data.body.token);
//         setLoginState("pending");
//       } else {
//         console.error("No token received:", data);
//       }
//     } catch (err) {
//       console.error("Error fetching QR token:", err);
//     }
//   };

//   // Step 2: poll login status
//   useEffect(() => {
//     let interval: ReturnType<typeof setInterval>;

//     if (qrToken) {
//       interval = setInterval(async () => {
//         try {
//           const res = await fetch(
//             `http://localhost:8004/consumer/api/v1/auth/check?token=${qrToken}`
//           );
//           const data = await res.json();

//           if (data.meta?.success) {
//             setLoginState("success");
//             setUser(data.body.user);
//             clearInterval(interval);
//           } else if (data?.expired) {
//             setLoginState("expired");
//             clearInterval(interval);
//           }
//           // else still pending → keep polling
//         } catch (err) {
//           console.error("Error checking login status:", err);
//         }
//       }, 3000); // every 3s
//     }

//     return () => {
//       if (interval) clearInterval(interval);
//     };
//   }, [qrToken]);

//   // Step 3: auto-refresh if expired
//   useEffect(() => {
//     if (loginState === "expired") {
//       fetchQrToken();
//     }
//   }, [loginState]);

//   // Fetch first QR on mount
//   useEffect(() => {
//     fetchQrToken();
//   }, []);

//   return (
//     <div className="flex flex-col items-center space-y-4">
//       {loginState === "pending" && qrToken && (
//         <>
//           <p className="text-lg font-medium">📱 Scan with Telegram to login</p>
//           <QRCodeSVG value={`tg://login?token=${qrToken}`} size={220} />
//         </>
//       )}

//       {loginState === "success" && user && (
//         <div className="p-4 bg-green-100 rounded-xl">
//           <h2 className="text-xl font-bold">✅ Welcome {user.firstName}</h2>
//           <p>Logged in with Telegram</p>
//         </div>
//       )}

//       {loginState === "expired" && (
//         <p className="text-red-500">⏳ Token expired, fetching new QR…</p>
//       )}
//     </div>
//   );
// }
// import { useEffect, useState } from "react";
// import { QRCodeSVG } from "qrcode.react";

// type LoginState = "pending" | "success" | "expired";

// export default function TelegramQrLogin() {
//   const [qrToken, setQrToken] = useState<string | null>(null);
//   const [loginState, setLoginState] = useState<LoginState>("pending");
//   const [user, setUser] = useState<any>(null);

//   async function fetchQrToken() {
//     const res = await fetch("http://localhost:8004/consumer/api/v1/auth/telegram-qr");
//     const data = await res.json();
//     setQrToken(data.body.validateToken);
//     setLoginState("pending");
//   }

//   // Poll login status
//   useEffect(() => {
//     if (!qrToken) return;
//     const interval = setInterval(async () => {
//       const res = await fetch(`http://localhost:8004/consumer/api/v1/auth/validate-telegram-qr?token=${qrToken}`);
//       const data = await res.json();

//       if (data.status === "success") {
//         setLoginState("success");
//         setUser(data.user);
//         clearInterval(interval);
//       } else if (data.status === "expired") {
//         setLoginState("expired");
//         clearInterval(interval);
//       }
//     }, 3000);
//     return () => clearInterval(interval);
//   }, [qrToken]);

//   // Auto-refresh QR when expired
//   useEffect(() => {
//     if (loginState === "expired") {
//       fetchQrToken();
//     }
//   }, [loginState]);

//   // First load
//   useEffect(() => {
//     fetchQrToken();
//   }, []);

//   return (
//     <div className="flex flex-col items-center space-y-4">
//       {loginState === "pending" && qrToken && (
//         <>
//           <p>📱 Scan with Telegram to login</p>
//           <QRCodeSVG value={`tg://login?token=${qrToken}`} size={220} />
//         </>
//       )}

//       {loginState === "success" && user && (
//         <div className="p-4 bg-green-100 rounded-xl">
//           <h2 className="text-xl font-bold">✅ Welcome {user.firstName}</h2>
//           <p>Logged in with Telegram</p>
//         </div>
//       )}

//       {loginState === "expired" && <p>⏳ Expired, refreshing QR…</p>}
//     </div>
//   );
// }

import { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';

type LoginState = 'pending' | 'success' | 'expired' | '2fa_required' | 'error';

interface TelegramUser {
  id: string;
  firstName?: string;
  lastName?: string;
  username?: string;
  phone?: string;
}

interface ApiResponse {
  meta?: {
    success?: boolean;
    message?: string;
    devMessage?: { message?: string };
  };
  body?: {
    data: {
      status?: string;
      user?: TelegramUser;
      jwt?: string;
      newToken?: string;
      qrImage?: string;
      validateToken?: string;
    }
  };
  cause?: {
    status?: string;
    newToken?: string;
    qrImage?: string;
  };
  message?: string;
  statusCode?: number;
}

export default function TelegramQrLogin() {
  const [qrToken, setQrToken] = useState<string | null>(null);
  const [loginState, setLoginState] = useState<LoginState>('pending');
  const [user, setUser] = useState<TelegramUser | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [twoFactorHint, setTwoFactorHint] = useState<string | null>(null);
  const [twoFactorPassword, setTwoFactorPassword] = useState<string>('');
  const [pollAttempts, setPollAttempts] = useState<number>(0);
  const maxPollAttempts = 10; // Stop polling after ~30 seconds

  async function fetchQrToken() {
    try {
      const res = await fetch(' https://consumer-api.oscart.click/consumer/api/v1/auth/telegram-qr');
      const data: ApiResponse = await res.json();
      if (res.ok && data.body?.data?.validateToken) {
        setQrToken(data.body?.data.validateToken);
        setLoginState('pending');
        setPollAttempts(0);
      } else {
        setLoginState('error');
        setErrorMessage(data.meta?.message || 'Failed to fetch QR code');
      }
    } catch (error) {
      setLoginState('error');
      setErrorMessage('Network error during QR fetch');
    }
  }

  // Poll login status
  useEffect(() => {
    if (!qrToken || pollAttempts >= maxPollAttempts) return;
    const interval = setInterval(async () => {
      try {
        const res = await fetch('https://consumer-api.oscart.click/consumer/api/v1/auth/validate-telegram-qr', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token: qrToken, password: twoFactorPassword, origin: 'https://shwemandalay.space', store_id: 'abc12345' }),
        });
        const data: ApiResponse = await res.json();
        console.log('API response:', data); // Debug response

        if (data.body?.data?.status === 'success') {
          setLoginState('success');
          setUser(data.body?.data?.user || null);
          alert(`Login successful! Welcome ${data.body.data.user?.firstName || 'User'}`);
          clearInterval(interval);
        } else if (data.body?.data.status === 'new_token' && data.body.data.newToken && data.body.data.qrImage) {
          setQrToken(data.body.data.newToken);
          setLoginState('pending');
          setPollAttempts(0);
          clearInterval(interval);
        } else if (res.status === 410 && data.cause?.status === 'new_token' && data.cause.newToken && data.cause.qrImage) {
          setQrToken(data.cause.newToken);
          setLoginState('pending');
          setPollAttempts(0);
          clearInterval(interval);
        } else if (res.status === 410 || data.meta?.message === 'error.telegram.qr_expired') {
          setLoginState('expired');
          clearInterval(interval);
        } else if (res.status === 400 || res.status === 500) {
          setLoginState('error');
          setErrorMessage(data.meta?.message || 'Authentication failed');
          clearInterval(interval);
        } else if (data.body?.data.status === '2fa_required') {
          setLoginState('2fa_required');
          setTwoFactorHint(data.meta?.message || '2FA required');
          clearInterval(interval);
        }
      } catch (error) {
        setLoginState('error');
        setErrorMessage('Network error during validation');
        clearInterval(interval);
      }
      setPollAttempts((prev) => prev + 1);
    }, 3000);
    return () => clearInterval(interval);
  }, [qrToken]);

  // Auto-refresh QR when expired or error
  useEffect(() => {
    if (loginState === 'expired' || loginState === 'error') {
      fetchQrToken();
    }
  }, [loginState]);

  // Handle 2FA submission
  async function handle2FASubmit() {
    try {
      const res = await fetch('https://consumer-api.oscart.click/consumer/api/v1/auth/validate-telegram-qr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: qrToken, password: twoFactorPassword, origin: 'https://shwemandalay.space', store_id: 'abc12345' }),
      });

      const data: ApiResponse = await res.json();
      console.log('API response:', data); // Debug response

      if (data.body?.data.status === 'success') {
        setLoginState('success');
        setUser(data.body.data.user || null);
        alert(`Login successful! Welcome ${data.body.data.user?.firstName || 'User'}`);
      } else {
        setLoginState('error');
        setErrorMessage(data.meta?.message || 'Invalid 2FA password');
      }
    } catch (error) {
      setLoginState('error');
      setErrorMessage('Network error during 2FA submission');
    }
  }

  // First load
  useEffect(() => {
    fetchQrToken();
  }, []);

  return (
    <div className="flex flex-col items-center space-y-4">
      {loginState === 'pending' && qrToken && (
        <>
          <p>📱 Scan with Telegram to login</p>
          <QRCodeSVG value={`tg://login?token=${qrToken}`} size={220} />
        </>
      )}

      {loginState === 'success' && user && (
        <div className="p-4 bg-green-100 rounded-xl">
          <h2 className="text-xl font-bold">✅ Welcome {user.firstName}</h2>
          <p>Logged in with Telegram</p>
        </div>
      )}

      {loginState === 'expired' && <p>⏳ QR code expired, refreshing...</p>}

      {loginState === 'error' && (
        <div className="p-4 bg-red-100 rounded-xl">
          <p>Error: {errorMessage}</p>
          <button
            onClick={fetchQrToken}
            className="mt-2 px-4 py-2 bg-blue-500 text-white rounded"
          >
            Try Again
          </button>
        </div>
      )}

      {loginState === '2fa_required' && (
        <div className="p-4 bg-yellow-100 rounded-xl">
          <p>2FA Required: {twoFactorHint}</p>
          <input
            type="password"
            value={twoFactorPassword}
            onChange={(e) => setTwoFactorPassword(e.target.value)}
            placeholder="Enter 2FA password"
            className="mt-2 px-4 py-2 border rounded"
          />
          <button
            onClick={handle2FASubmit}
            className="mt-2 px-4 py-2 bg-blue-500 text-white rounded"
          >
            Submit
          </button>
        </div>
      )}
    </div>
  );
}