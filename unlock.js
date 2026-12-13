"use strict";
(() => {
  // preview/unlock.ts
  async function unlock() {
    const info = document.getElementById("info");
    const fragment = location.hash.slice(1).split("/")[0];
    if (!/^[A-Za-z0-9_-]{43}$/.test(fragment)) return;
    info.textContent = "\u0E01\u0E33\u0E25\u0E31\u0E07\u0E40\u0E1B\u0E34\u0E14\u0E2B\u0E19\u0E49\u0E32\u0E40\u0E27\u0E47\u0E1A\u2026";
    try {
      const bytes = Uint8Array.from(
        atob(fragment.replaceAll("-", "+").replaceAll("_", "/") + "="),
        (c) => c.charCodeAt(0)
      );
      const key = await crypto.subtle.importKey("raw", bytes, "AES-GCM", false, ["decrypt"]);
      const response = await fetch("./site.bin", {
        cache: "no-store",
        credentials: "omit",
        referrerPolicy: "no-referrer"
      });
      if (!response.ok) throw new Error("Unavailable");
      const payload = await response.arrayBuffer();
      const program = await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: payload.slice(0, 12) },
        key,
        payload.slice(12)
      );
      const src = URL.createObjectURL(new Blob([program], { type: "text/javascript" }));
      const script = document.createElement("script");
      script.src = src;
      script.onload = () => URL.revokeObjectURL(src);
      document.head.append(script);
      removeEventListener("hashchange", retry);
    } catch {
      info.textContent = "\u0E40\u0E1B\u0E34\u0E14\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49 \u0E01\u0E23\u0E38\u0E13\u0E32\u0E15\u0E23\u0E27\u0E08\u0E2A\u0E2D\u0E1A\u0E25\u0E34\u0E07\u0E01\u0E4C\u0E40\u0E0A\u0E34\u0E0D\u0E2D\u0E35\u0E01\u0E04\u0E23\u0E31\u0E49\u0E07";
    }
  }
  function retry() {
    location.reload();
  }
  addEventListener("hashchange", retry);
  void unlock();
})();
