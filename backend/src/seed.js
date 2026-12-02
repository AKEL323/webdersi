
import dns from "node:dns";
import { randomBytes } from "node:crypto";

// MongoDB Atlas SRV DNS çözümleme ayarı.
dns.setServers(["1.1.1.1", "1.0.0.1"]);

// Ortam değişkenlerini yükle.
await import("dotenv/config");

// DNS ayarından sonra gerekli modülleri yükle.
const { default: mongoose } = await import("mongoose");
const { default: bcrypt } = await import("bcryptjs");

const { seedEvents } = await import("./data/seed-events.js");
const { connectDatabase } = await import("./config/database.js");
const { default: User } = await import("./models/user-model.js");
const { default: Event } = await import("./models/event-model.js");

// Veritabanını temizleyip yeniden oluşturur.
async function seedDatabase() {
  try {
    // MongoDB bağlantısı.
    await connectDatabase();

    // Eski etkinlikleri ve kullanıcıları temizle.
    await Event.deleteMany({});
    await User.deleteMany({});

    console.log("Eski kullanıcılar ve etkinlikler temizlendi.");

    // Rastgele bir parola oluştur.
    const randomPassword = randomBytes(32).toString("hex");

    // Parolayı bcrypt ile hash'le.
    const passwordHash = await bcrypt.hash(randomPassword, 10);

    // Seed kullanıcısını oluştur.
    const seedUser = await User.create({
      name: "Seed User",
      email: "seed@kampus.local",
      passwordHash,
    });

    console.log(`Seed kullanıcısı oluşturuldu: ${seedUser.email}`);

    // Her etkinliğe seed kullanıcısının ID değerini ata.
    const eventsWithOwner = seedEvents.map((event) => ({
      ...event,
      owner: seedUser._id,
    }));

    // Etkinlikleri MongoDB'ye kaydet.
    const insertedEvents = await Event.insertMany(eventsWithOwner);

    console.log(
      `Başarılı: ${insertedEvents.length} etkinlik eklendi.`
    );

    // Eklenen etkinlikleri listele.
    insertedEvents.forEach((event) => {
      console.log(`${event.title}: ${event._id}`);
    });

    console.log("Bütün etkinlikler seed kullanıcısına atandı.");
  } catch (error) {
    console.error("Seed işlemi başarısız:", error.message);
    process.exitCode = 1;
  } finally {
    // MongoDB bağlantısını kapat.
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }

    console.log("MongoDB bağlantısı kapatıldı.");
  }
}

await seedDatabase();
