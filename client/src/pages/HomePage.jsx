import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import api from '../api/client';
import { optimizeImage } from '../utils/cloudinary';
import ProductGrid from '../components/ProductGrid';

const toHeroSlide = (product) => ({
  label: (product.category || 'FEATURED').toUpperCase(),
  headline: product.title,
  tagline: 'Curated in the TainySells Vault.',
  description: product.description,
  price: `₹${Number(product.price).toLocaleString('en-IN')}`,
  unit: `${product.weightInGrams}g Hand-Finished`,
  image: product.images?.[0],
});

const HomePage = () => {
  const [slides, setSlides] = useState([]);
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    let active = true;
    api
      .get('/api/products?featured=true')
      .then(async (res) => {
        if (!active) return;
        let list = Array.isArray(res.data) ? res.data.filter((p) => p.images?.[0]) : [];
        if (list.length === 0) {
          const allRes = await api.get('/api/products');
          if (!active) return;
          list = Array.isArray(allRes.data)
            ? allRes.data.filter((p) => p.images?.[0]).slice(0, 3)
            : [];
        }
        if (list.length > 0) {
          setSlides(list.slice(0, 5).map(toHeroSlide));
          setCurrentSlide(0);
        }
      })
      .catch(() => {
        // Keep clean branded hero shell when API is waking up or unavailable
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const scrollToProducts = () => {
    const el = document.getElementById('products');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div>
      {/* SPLIT HERO CAROUSEL */}
      <section className="hero-carousel">
        {slides.length === 0 ? (
          <div className="carousel-slide active">
            <div className="carousel-vignette" />
            <div className="carousel-content-split">
              <div className="hero-top-left">
                <p className="carousel-label">TAINYSELLS VAULT</p>
                <h1 className="carousel-headline">Dark Craft &amp; Silver</h1>
                <p className="carousel-tagline">
                  Shadow-cast silhouettes &amp; hand-finished gothic accessories.
                </p>
              </div>
              <div className="hero-bottom-right">
                <p className="carousel-description">
                  Explore gothic rings, keychains, bracelets, pendants, and phone charms curated for
                  bold everyday wear.
                </p>
                <button className="btn-primary" onClick={scrollToProducts}>
                  Enter The Vault <ArrowRight size={16} />
                </button>
              </div>
            </div>
          </div>
        ) : (
          slides.map((slide, index) => (
            <div
              key={`${slide.headline}-${index}`}
              className={`carousel-slide ${index === currentSlide ? 'active' : ''}`}
            >
              <img
                src={optimizeImage(slide.image, 1400)}
                alt={slide.headline}
                className="carousel-bg-image"
                loading={index === 0 ? 'eager' : 'lazy'}
                decoding="async"
              />
              <div className="carousel-vignette" />
              <div className="carousel-content-split">
                <div className="hero-top-left">
                  <p className="carousel-label">{slide.label}</p>
                  <h1 className="carousel-headline">{slide.headline}</h1>
                  <p className="carousel-tagline">{slide.tagline}</p>
                </div>
                <div className="hero-bottom-right">
                  <p className="carousel-description">{slide.description}</p>
                  <div className="carousel-price">
                    <span className="price-amount">{slide.price}</span>
                    <span className="price-unit">{slide.unit}</span>
                  </div>
                  <button className="btn-primary" onClick={scrollToProducts}>
                    Enter The Vault <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}

        {slides.length > 1 && (
          <>
            <button
              className="carousel-nav carousel-nav--prev"
              onClick={() =>
                setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length)
              }
              aria-label="Previous Slide"
            >
              <ChevronLeft size={22} />
            </button>
            <button
              className="carousel-nav carousel-nav--next"
              onClick={() => setCurrentSlide((prev) => (prev + 1) % slides.length)}
              aria-label="Next Slide"
            >
              <ChevronRight size={22} />
            </button>

            <div className="carousel-pagination">
              {slides.map((slide, index) => (
                <button
                  key={`${slide.headline}-dot-${index}`}
                  className={`pagination-dot ${index === currentSlide ? 'active' : ''}`}
                  onClick={() => setCurrentSlide(index)}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>
          </>
        )}
      </section>

      {/* THE COLLECTION */}
      <section className="editorial-section">
        <img
          src={optimizeImage(
            'https://res.cloudinary.com/e0phogle/image/upload/v1797785011/goth-jewelry/products/imamby4qbk2tmnv2mblc.jpg',
            1200
          )}
          alt="TainySells gothic craft"
          className="editorial-bg"
          loading="lazy"
          decoding="async"
        />
        <div className="editorial-overlay" />
        <div className="editorial-content">
          <span className="section-label">THE COLLECTION</span>
          <h2 className="section-headline">
            Dark Silhouettes &amp; <em>Hand-Finished Detail</em>
          </h2>
          <p className="section-description">
            From statement pendants, bracelets, rings, and earrings to gothic keychains, phone
            charms, and carry pouches—every TainySells piece is curated for bold everyday wear with
            shadow-rich contrast and tactile weight.
          </p>
        </div>
      </section>

      {/* PRODUCT VAULT */}
      <ProductGrid title="Curated Gothic Creations" subtitle="TAINYSELLS VAULT" />

      {/* DETAIL & WEIGHT */}
      <section className="editorial-section">
        <img
          src={optimizeImage(
            'https://res.cloudinary.com/e0phogle/image/upload/v1797785013/goth-jewelry/products/jppaueit0zhdkn3bulkx.jpg',
            1200
          )}
          alt="TainySells craftsmanship"
          className="editorial-bg"
          loading="lazy"
          decoding="async"
        />
        <div className="editorial-overlay" />
        <div className="editorial-content">
          <span className="section-label">DETAIL &amp; WEIGHT</span>
          <h2 className="section-headline">
            Artisan Craft. <em>Uncompromising Mass.</em>
          </h2>
          <p className="section-description">
            Transparent gram weights, sculptural silhouettes, and hand-finished gothic pieces
            designed for everyday statement wear.
          </p>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
