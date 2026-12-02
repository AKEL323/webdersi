
import dns from "node:dns";

// MongoDB Atlas SRV sorguları için DNS sunucuları.
dns.setServers(["1.1.1.1", "1.0.0.1"]);

// Önce ortam değişkenlerini yükle.
await import("dotenv/config");

// DNS ayarından sonra uygulama ve veritabanı modüllerini yükle.
const { default: app } = await import("./app.js");
const { connectDatabase } = await import("./config/database.js");

const PORT = Number(process.env.PORT) || 3000;

try {
  // JWT secret zorunlu. Yedek secret kullanılmaz.
  if (!process.env.JWT_SECRET?.trim()) {
    throw new Error("JWT_SECRET tanımlı değil.");
  }

  // Token geçerlilik süresi zorunlu.
  if (!process.env.JWT_EXPIRES_IN?.trim()) {
    throw new Error("JWT_EXPIRES_IN tanımlı değil.");
  }

  // Önce MongoDB bağlantısını kur.
  await connectDatabase();

  // Bağlantı başarılıysa sunucuyu başlat.
  app.listen(PORT, () => {
    console.log(`API: http://localhost:${PORT}`);
  });
} catch (error) {
  console.error(`Sunucu başlatılamadı: ${error.message}`);
  process.exit(1);
}
