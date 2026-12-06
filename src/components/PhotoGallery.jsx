import FlexCarousel from './FlexCarousel';

const galleryItems = [
  {
    src: '/uploads/exp-gsa.jpg',
    alt: 'Google Student Ambassador',
    title: 'Google Student Ambassador',
    subtitle: 'Experience'
  },
  {
    src: '/uploads/proj-hology.jpg',
    alt: 'Hology 9.0',
    title: 'Hology 9.0',
    subtitle: 'Innovation'
  },
  {
    src: '/uploads/exp-raion.png',
    alt: 'Raion Community',
    title: 'Raion Community',
    subtitle: 'Design Team'
  },
  {
    src: '/uploads/proj-risetin.png',
    alt: 'RisetIn',
    title: 'RisetIn',
    subtitle: 'AI Product'
  },
  {
    src: '/uploads/proj-oceancart.png',
    alt: 'OceanCart',
    title: 'OceanCart',
    subtitle: 'Marketplace'
  },
  {
    src: '/uploads/proj-luma.png',
    alt: 'Luma Apps',
    title: 'Luma Apps',
    subtitle: 'Campus Assistant'
  },
  {
    src: '/uploads/proj-meetra.png',
    alt: 'MEETRA',
    title: 'MEETRA',
    subtitle: 'Learning Platform'
  },
  {
    src: '/uploads/exp-filkom.jpg',
    alt: 'FILKOM UB',
    title: 'FILKOM UB',
    subtitle: 'Academic Journey'
  }
];

export default function PhotoGallery() {
  return (
    <section id="Portofolio-Gallery" className="photo-gallery">
      <header className="photo-gallery__header">
        <h2>PHOTO GALLERY</h2>
        <p>
          Potret dokumentasi kegiatan seminar, pengajaran, komunitas pengembang, dan kompetisi.
        </p>
      </header>

      <div className="photo-gallery__carousel">
        <FlexCarousel
          items={galleryItems}
          preset="liquid"
          intro="rise"
          cardHeight={0.62}
          gap={18}
          radius={18}
          fit="natural"
          squeeze={0.2}
          focusOnClick
          captions
          captureWheel
          className="photo-gallery__flex"
          style={{ height: '610px' }}
        />
      </div>
    </section>
  );
}
