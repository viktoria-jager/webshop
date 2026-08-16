function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer>
      <div className="footer-content">
        
        {/* ABOUT SECTION */}
        <div className="footer-section">
          <h3>StyleLine Salon</h3>
          <p>
            Where Passion Meets Professional Style. Premium hair care, professional 
            styling tools, and luxury treatment tailored to your needs.
          </p>
        </div>

        {/* CONTACT INFORMATION */}
        <div className="footer-section-contact">
          <h3>Contact Us</h3>
          <p>📍 1051 Budapest, Fashion Street 12.</p>
          <p>📞 +36 30 123 4567</p>
          <p>✉️ info@styleline.com</p>
        </div>

        {/* OPENING HOURS */}
        <div className="footer-section">
          <h3>Opening Hours</h3>
          <p>Monday - Friday: 9:00 - 19:00</p>
          <p>Saturday: Closed</p>
          <p>Sunday: Closed</p>
        </div>

      </div>

      {/* COPYRIGHT NOTIFICATION */}
      <div className="footer-bottom">
        <p>&copy; {currentYear} StyleLine. All rights reserved.</p>
      </div>
    </footer>
  );
}

export default Footer;