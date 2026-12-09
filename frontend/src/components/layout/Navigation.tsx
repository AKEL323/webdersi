
import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const publicMenuItems: {
  label: string;
  to: string;
  end?: boolean;
}[] = [
  { label: "Ana Sayfa", to: "/", end: true },
  { label: "Etkinlikler", to: "/etkinlikler" },
  { label: "Hakkımızda", to: "/hakkimizda" },
  { label: "İletişim", to: "/iletisim" },
];

function Navigation() {
  const { user, loading, logout } = useAuth();

  return (
    <nav className="menu" aria-label="Ana menü">
      {publicMenuItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
        >
          {item.label}
        </NavLink>
      ))}

      {!loading && user && (
        <>
          <NavLink to="/etkinlik-ekle">
            Ekle
          </NavLink>

          <NavLink to="/yonetim">
            Yönetim
          </NavLink>

          <span className="menu-user">
            {user.name}
          </span>

          <NavLink
            to="/"
            onClick={() => logout()}
          >
            Çıkış
          </NavLink>
        </>
      )}

      {!loading && !user && (
        <>
          <NavLink to="/giris">
            Giriş
          </NavLink>

          <NavLink to="/kayit">
            Kayıt
          </NavLink>
        </>
      )}
    </nav>
  );
}

export default Navigation;
