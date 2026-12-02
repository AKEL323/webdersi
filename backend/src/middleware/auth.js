
import jwt from "jsonwebtoken";

// JWT token doğrulama middleware'i.
export function authMiddleware(req, res, next) {
  const authorization = req.headers.authorization;

  // Authorization başlığı yoksa veya Bearer biçiminde değilse 401.
  if (typeof authorization !== "string") {
    return res.status(401).json({
      error: {
        message: "Unauthorized",
      },
    });
  }

  const match = authorization.match(/^Bearer\s+(\S+)$/i);

  if (!match) {
    return res.status(401).json({
      error: {
        message: "Unauthorized",
      },
    });
  }

  try {
    // Token imzasını ve geçerlilik süresini doğrula.
    const payload = jwt.verify(
      match[1],
      process.env.JWT_SECRET
    );

    // Token içindeki kullanıcı kimliğini kontrol et.
    if (
      !payload ||
      typeof payload !== "object" ||
      typeof payload.sub !== "string" ||
      !payload.sub
    ) {
      return res.status(401).json({
        error: {
          message: "Unauthorized",
        },
      });
    }

    // Doğrulanan kullanıcı kimliğini isteğe ekle.
    req.user = {
      id: payload.sub,
    };

    return next();
  } catch (error) {
    // Bozuk, süresi dolmuş veya imzası geçersiz token.
    return res.status(401).json({
      error: {
        message: "Unauthorized",
      },
    });
  }
}
