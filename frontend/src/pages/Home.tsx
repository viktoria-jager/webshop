import HomeSection from '../components/HomeSection';

function Home() {
  return (
    <div className="home-page">
      
      {/* WELCOME */}
      <HomeSection 
        title="Welcome to Style Line"
        paragraphs={[
          "Our mission is to empower and inspire everyone who works with passion and dedication in the beauty industry. At Style Line, professional growth and premium quality are our highest priorities.",
          "Step into our world and discover everything you need to elevate your craft and take the next step in your professional journey."
        ]}
        imageClass="image-block1"
      />

      {/*  WEBSHOP  */}
      <HomeSection 
        title="Explore Our Premium Products"
        paragraphs={[
          "Our exclusive webshop features everything required for flawless salon results. From professional hair care formulas and vibrant color systems to precision styling tools, we have you covered.",
          "We carefully select top-tier, industry-trusted brands to ensure your clients always receive the ultimate experience."
        ]}
        imageClass="image-block2"
      />

      {/* BOOKING */}
      <HomeSection 
        title="Book Your Appointment"
        paragraphs={[
          "Ready for a transformation? Experience luxury salon care tailored specifically to your hair's needs. Our expert stylists are dedicated to bringing your unique vision to life.",
          "Secure your spot today through our quick and seamless online booking system. We look forward to welcoming you to the Style Line salon."
        ]}
        imageClass="image-block3"
      />

    </div>
  );
}

export default Home;