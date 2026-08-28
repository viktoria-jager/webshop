import { NavLink, useLocation } from 'react-router-dom';

interface HeaderProps {
  title: string;
  slogan: string;      
  imageBackground: string;
  totalItems: number; 
}

export default function Header({ title, slogan, imageBackground }: HeaderProps) {
  const location = useLocation();
  // Ellenőrizzük, hogy az admin felületen vagyunk-e
  const isAdminPage = location.pathname.startsWith('/admin');

  return (
    <>
      {/* HEADER SECTION - Grid elrendezés */}
      <header className="site-header" style={{ backgroundImage: `url(${imageBackground})` }}>
        <h1 className="down-header">{title}</h1>
        <p className="right-header">{slogan}</p>
      </header>

      {/* NAVIGATION BAR */}
      <nav>
        <input type="checkbox" id="menu-toggle" />
        
        {/* Hamburger ikon mobilra */}
        <label htmlFor="menu-toggle" className="hamburger">
          <span></span>
          <span></span>
          <span></span>
        </label>

        {/* Menüpontok */}
        <ul className="nav-menu">
          {isAdminPage ? (
            /* ADMIN nézet: Csak az Admin gomb látható */
            <li>
              <NavLink to="/admin">Admin</NavLink>
            </li>
          ) : (
            /* LÁTOGATÓI nézet: Az összes többi menüpont látható */
            <>
              <li>
                <NavLink to="/" end>Home</NavLink>
              </li>
              
              <li className="dropdown">
                <NavLink to="/webshop">Webshop</NavLink>
                <ul className="dropdown-webshop">
                  <li><NavLink to="/webshop?category=care">Hair Care</NavLink></li>
                  <li><NavLink to="/webshop?category=tools">Tools</NavLink></li>
                </ul>
              </li>
              
              <li>
                <NavLink to="/booking">Booking</NavLink>
              </li>
              
              <li>
                <span className="nav-disabled">About Us</span>
              </li>
              
              <li className="flex-right">
                <span className="nav-disabled">Contact</span>
              </li>
            </>
          )}
        </ul>
      </nav>
    </>
  );
}