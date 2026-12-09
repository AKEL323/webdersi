
import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import axios from "axios";

import { useAuth } from "../context/AuthContext";
import { register } from "../api/auth-service";
import { getApiErrorMessage } from "../api/client";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const registrationMessage = (
    location.state as { message?: string } | null
  )?.message ?? "";

  const [message, setMessage] = useState(registrationMessage);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submitting) return;

    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "");
    const password = String(form.get("password") ?? "");

    setSubmitting(true);
    setMessage("");

    try {
      await login({ email, password });
      navigate("/yonetim");
    } catch (error) {
      if (
        axios.isAxiosError(error) &&
        error.response?.status === 401
      ) {
        setMessage("E-posta ya da şifre hatalı.");
      } else {
        setMessage(getApiErrorMessage(error));
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <h2>Giriş Yap</h2>

      <form className="form" onSubmit={handleSubmit}>
        <div className="form-row">
          <label htmlFor="email">E-posta</label>
          <input
            id="email"
            name="email"
            type="email"
            required
          />
        </div>

        <div className="form-row">
          <label htmlFor="password">Şifre</label>
          <input
            id="password"
            name="password"
            type="password"
            minLength={6}
            required
          />
        </div>

        <button type="submit" disabled={submitting}>
          {submitting ? "Giriş yapılıyor..." : "Giriş Yap"}
        </button>
      </form>

      {message && <p role="alert">{message}</p>}

      <p>
        <Link to="/kayit">Hesap oluştur</Link>
      </p>

      <p>
        <Link to="/sifremi-unuttum">Şifremi unuttum</Link>
      </p>
    </>
  );
}

export function RegisterPage() {
  const navigate = useNavigate();

  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submitting) return;

    const form = new FormData(event.currentTarget);

    const name = String(form.get("name") ?? "");
    const email = String(form.get("email") ?? "");
    const password = String(form.get("password") ?? "");
    const confirmation = String(
      form.get("confirmation") ?? ""
    );

    if (password !== confirmation) {
      setMessage("Şifreler birbiriyle eşleşmiyor.");
      return;
    }

    setSubmitting(true);
    setMessage("");

    try {
      await register({ name, email, password });

      navigate("/giris", {
        state: {
          message: "Kayıt başarılı. Şimdi giriş yapabilirsiniz.",
        },
      });
    } catch (error) {
      if (
        axios.isAxiosError(error) &&
        error.response?.status === 409
      ) {
        setMessage("Bu e-posta zaten kayıtlı.");
      } else {
        setMessage(getApiErrorMessage(error));
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <h2>Kayıt Ol</h2>

      <form className="form" onSubmit={handleSubmit}>
        <div className="form-row">
          <label htmlFor="name">Ad Soyad</label>
          <input
            id="name"
            name="name"
            required
          />
        </div>

        <div className="form-row">
          <label htmlFor="email">E-posta</label>
          <input
            id="email"
            name="email"
            type="email"
            required
          />
        </div>

        <div className="form-row">
          <label htmlFor="password">Şifre</label>
          <input
            id="password"
            name="password"
            type="password"
            minLength={6}
            required
          />
        </div>

        <div className="form-row">
          <label htmlFor="confirmation">Şifre Tekrar</label>
          <input
            id="confirmation"
            name="confirmation"
            type="password"
            minLength={6}
            required
          />
        </div>

        <button type="submit" disabled={submitting}>
          {submitting ? "Kayıt yapılıyor..." : "Kayıt Ol"}
        </button>
      </form>

      {message && <p role="alert">{message}</p>}

      <p>
        <Link to="/giris">Giriş sayfasına dön</Link>
      </p>
    </>
  );
}

export function ForgotPasswordPage() {
  const [message, setMessage] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setMessage(
      "E-posta alanı doğrulandı. Gerçek şifre sıfırlama için sunucu ve e-posta hizmeti gerekir."
    );
  }

  return (
    <>
      <h2>Şifremi Unuttum</h2>

      <form className="form" onSubmit={handleSubmit}>
        <div className="form-row">
          <label htmlFor="forgot-email">E-posta</label>
          <input
            id="forgot-email"
            name="email"
            type="email"
            required
          />
        </div>

        <button type="submit">Gönder</button>
      </form>

      {message && <p role="status">{message}</p>}

      <p>
        <Link to="/giris">Giriş sayfasına dön</Link>
      </p>
    </>
  );
}

export function AboutPage() {
  return (
    <>
      <h2>Hakkımızda</h2>
      <p>
        Kampüs Etkinlikleri, öğrencilerin kampüste düzenlenen
        etkinlikleri takip edebilmeleri için hazırlanmış bir projedir.
      </p>
    </>
  );
}

export function ContactPage() {
  const [message, setMessage] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setMessage(
      "Form alanları doğrulandı. Mesajın gönderilmesi için sunucu bağlantısı gerekir."
    );
  }

  return (
    <>
      <h2>İletişim</h2>

      <form className="form" onSubmit={handleSubmit}>
        <div className="form-row">
          <label htmlFor="contact-name">Ad Soyad</label>
          <input
            id="contact-name"
            name="name"
            required
          />
        </div>

        <div className="form-row">
          <label htmlFor="contact-email">E-posta</label>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
          />
        </div>

        <div className="form-row">
          <label htmlFor="contact-message">Mesaj</label>
          <textarea
            id="contact-message"
            name="message"
            rows={5}
            required
          />
        </div>

        <button type="submit">Mesajı gönder</button>
      </form>

      {message && <p role="status">{message}</p>}
    </>
  );
}

export function NotFoundPage() {
  return (
    <div className="hata">
      <h2>404 - Sayfa Bulunamadı</h2>
      <p>Aradığınız sayfa mevcut değil.</p>
      <Link to="/">Ana sayfaya dön</Link>
    </div>
  );
}
