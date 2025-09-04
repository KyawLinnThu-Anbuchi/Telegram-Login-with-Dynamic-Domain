import { useEffect } from "react";

export default function TelegramLogin() {
  useEffect(() => {
    // Define the global callback function so Telegram can call it
    (window as any).onTelegramAuth = (user: any) => {
      const params = new URLSearchParams(window.location.search);
      const store_id = params.get("store_id");
      const origin = params.get("origin");
      
      alert(
        `Logged in as ${user.first_name} ${user.last_name || ""} (${user.id}${
          user.username ? ", @" + user.username : ""
        })`
      );

      // https://consumer-api.oscart.click/consumer/api/v1/auth/telegram-auth?store_id=abc&origin=https://shwemandalay.space
      // 👉 If you want, also call your backend here:
      fetch("http://consumer-api.oscart.click/consumer/api/v1/auth/telegram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...user, store_id, origin }),
      })
        .then((res) => res.json())
        .then((data) => console.log("Backend response:", data))
        .catch((err) => console.error("API error:", err));
    };

    // Dynamically create and inject the Telegram script
    const script = document.createElement("script");
    script.src = "https://telegram.org/js/telegram-widget.js?22";
    script.async = true;
    script.setAttribute("data-telegram-login", "onesite_cart_bot"); // 👈 your bot username
    script.setAttribute("data-size", "large");
    script.setAttribute("data-onauth", "onTelegramAuth(user)");
    script.setAttribute("data-request-access", "write");

    document.getElementById("telegram-button")?.appendChild(script);

    // Cleanup when component unmounts
    return () => {
      script.remove();
    };
  }, []);

  return <div id="telegram-button"></div>;
}
