interface HomeSectionProps {
  title: string;
  paragraphs: string[];
  imageClass: string;
}

function HomeSection({ title, paragraphs, imageClass }: HomeSectionProps) {
  return (
    <>
      {/*text-block*/}
      <section className="text-block">
        <div className="text-content">
          <h2>{title}</h2>
          {paragraphs.map((text, index) => (
            <p key={index}>{text}</p>
          ))}
        </div>
      </section>

      {/*image-block*/}
      <div className={`image-block ${imageClass}`}></div>
    </>
  );
}

export default HomeSection;