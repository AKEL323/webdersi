
import mongoose from "mongoose";
import Event from "../models/event-model.js";
import { todayStart } from "../utils/date.js";

const allowedUpdateFields = [
  "title",
  "category",
  "capacity",
  "date",
  "time",
  "location",
  "description",
];

const protectedFields = [
  "_id",
  "createdAt",
  "updatedAt",
  "__v",
  "owner",
];

// Arama metnindeki özel regex karakterlerini güvenli hale getirir.
function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Mongoose doğrulama hatalarını yönetir.
function handleValidationError(error, res) {
  if (
    error.name === "ValidationError" ||
    error.name === "CastError"
  ) {
    const details = error.errors
      ? Object.values(error.errors).map((item) => item.message)
      : [error.message];

    return res.status(400).json({
      error: {
        message: "Geçersiz etkinlik verisi",
        details,
      },
    });
  }

  return null;
}

// Etkinliğin mevcut kullanıcıya ait olup olmadığını kontrol eder.
function isOwner(event, userId) {
  return event.owner &&
    event.owner.toString() === userId.toString();
}

// GET /events
// Etkinlikleri arama ve kategori filtresiyle getirir.
export async function getEvents(req, res, next) {
  try {
    const filter = {};

    const category =
      typeof req.query.category === "string"
        ? req.query.category.trim()
        : "";

    if (category) {
      filter.category = category;
    }

    const search =
      typeof req.query.search === "string"
        ? req.query.search.trim()
        : "";

    if (search) {
      filter.title = {
        $regex: escapeRegex(search),
        $options: "i",
      };
    }

    const events = await Event.find(filter).sort({
      date: 1,
      time: 1,
    });

    return res.status(200).json(events);
  } catch (error) {
    return next(error);
  }
}

// GET /events/upcoming
// Bugünkü ve gelecekteki etkinlikleri getirir.
export async function getUpcomingEvents(req, res, next) {
  try {
    const events = await Event.find({
      date: {
        $gte: todayStart(),
      },
    }).sort({
      date: 1,
      time: 1,
    });

    return res.status(200).json(events);
  } catch (error) {
    return next(error);
  }
}

// GET /events/:id
// ID ile tek etkinliği getirir.
export async function getEventById(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({
        error: {
          message: "Event not found",
        },
      });
    }

    const event = await Event.findById(id);

    if (!event) {
      return res.status(404).json({
        error: {
          message: "Event not found",
        },
      });
    }

    return res.status(200).json(event);
  } catch (error) {
    return next(error);
  }
}

// POST /events
// Yalnızca giriş yapmış kullanıcı etkinlik oluşturabilir.
// Owner bilgisi token'dan alınır.
export async function createEvent(req, res, next) {
  try {
    const body = req.body;

    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body)
    ) {
      return res.status(400).json({
        error: {
          message: "Geçersiz etkinlik verisi",
        },
      });
    }

    // Body'deki sahte owner değerinin üzerine token sahibi yazılır.
    const newEvent = await Event.create({
      ...body,
      owner: req.user.id,
    });

    return res.status(201).json(newEvent);
  } catch (error) {
    const validationResponse = handleValidationError(error, res);

    if (validationResponse) {
      return validationResponse;
    }

    return next(error);
  }
}

// PATCH /events/:id
// Yalnızca etkinliğin sahibi güncelleme yapabilir.
export async function updateEvent(req, res, next) {
  try {
    const { id } = req.params;

    // 1. ID biçimini kontrol et.
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({
        error: {
          message: "Event not found",
        },
      });
    }

    // 2. Etkinliği bul.
    const event = await Event.findById(id);

    if (!event) {
      return res.status(404).json({
        error: {
          message: "Event not found",
        },
      });
    }

    // 3. Sahiplik kontrolü.
    if (!isOwner(event, req.user.id)) {
      return res.status(403).json({
        error: {
          message: "Forbidden",
        },
      });
    }

    const updates = req.body;

    // Boş veya geçersiz gövde kontrolü.
    if (
      !updates ||
      typeof updates !== "object" ||
      Array.isArray(updates) ||
      Object.keys(updates).length === 0
    ) {
      return res.status(400).json({
        error: {
          message: "Güncellenecek alan bulunamadı",
        },
      });
    }

    const fields = Object.keys(updates);

    // Owner dahil korunan alanların değiştirilmesini engelle.
    const attemptedProtectedFields = fields.filter((field) =>
      protectedFields.includes(field)
    );

    if (attemptedProtectedFields.length > 0) {
      return res.status(400).json({
        error: {
          message: "Korunan alanlar güncellenemez",
          details: attemptedProtectedFields,
        },
      });
    }

    // İzin verilmeyen alanları reddet.
    const invalidFields = fields.filter(
      (field) => !allowedUpdateFields.includes(field)
    );

    if (invalidFields.length > 0) {
      return res.status(400).json({
        error: {
          message: "Geçersiz güncelleme alanı",
          details: invalidFields,
        },
      });
    }

    // 4. Sahiplik doğrulandı, etkinliği güncelle.
    const updatedEvent = await Event.findByIdAndUpdate(
      id,
      updates,
      {
        runValidators: true,
        returnDocument: "after",
      }
    );

    if (!updatedEvent) {
      return res.status(404).json({
        error: {
          message: "Event not found",
        },
      });
    }

    return res.status(200).json(updatedEvent);
  } catch (error) {
    const validationResponse = handleValidationError(error, res);

    if (validationResponse) {
      return validationResponse;
    }

    return next(error);
  }
}

// DELETE /events/:id
// Yalnızca etkinliğin sahibi silebilir.
export async function deleteEvent(req, res, next) {
  try {
    const { id } = req.params;

    // 1. ID biçimini kontrol et.
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({
        error: {
          message: "Event not found",
        },
      });
    }

    // 2. Etkinliği bul.
    const event = await Event.findById(id);

    if (!event) {
      return res.status(404).json({
        error: {
          message: "Event not found",
        },
      });
    }

    // 3. Sahiplik kontrolü.
    if (!isOwner(event, req.user.id)) {
      return res.status(403).json({
        error: {
          message: "Forbidden",
        },
      });
    }

    // 4. Sahiplik doğrulandı, etkinliği sil.
    const deletedEvent = await Event.findByIdAndDelete(id);

    if (!deletedEvent) {
      return res.status(404).json({
        error: {
          message: "Event not found",
        },
      });
    }

    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
}
