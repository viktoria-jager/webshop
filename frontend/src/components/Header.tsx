import { NavLink } from 'react-router-dom';

interface HeaderProps {
  title: string;
  slogan: string;      
  imageBackground: string;
  totalItems: number; // A kosárban lévő termékek száma
}

export default function Header({ title, slogan, imageBackground, totalItems }: HeaderProps) {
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
          {/* 1. HOME: Csak akkor aktív, ha pontosan a főoldalon vagyunk (end) */}
          <li>
            <NavLink to="/" end>Home</NavLink>
          </li>
          
          {/* 2. WEBSHOP: Dropdown menüvel */}
          <li className="dropdown">
            <NavLink to="/webshop">Webshop</NavLink>
            <ul className="dropdown-webshop">
              <li><NavLink to="/webshop?category=care">Hair Care</NavLink></li>
              <li><NavLink to="/webshop?category=tools">Tools</NavLink></li>
            </ul>
          </li>
          
          {/* 3. BOOKING: Ezt is élesítettük, mert a Booking.tsx már készen van! */}
          <li>
            <NavLink to="/booking">Booking</NavLink>
          </li>
          
          {/* 4. ABOUT US: Átmenetileg hatástalanítva, hogy ne színeződjön be a főoldalon */}
          <li>
            <span className="nav-disabled">About Us</span>
          </li>
          
          {/* 5. CONTACT: Átmenetileg szintén hatástalanítva */}
          <li className="flex-right">
            <span className="nav-disabled">Contact</span>
          </li>

         
      
        </ul>
      </nav>
    </>
  );
}