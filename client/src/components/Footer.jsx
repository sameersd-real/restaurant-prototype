import { Link } from 'react-router-dom';
import { ChefHat, Facebook, Instagram, Twitter, Youtube, MapPin, Phone, Mail } from 'lucide-react';
import './Footer.css';

export default function Footer({ settings }) {
  const s = settings || {};
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <div className="footer-logo">
            <ChefHat size={26} />
            <span>{s.restaurantName || 'Restaurant Name'}</span>
          </div>
          <p>{s.description || 'Experience the finest dining crafted with passion, premium ingredients, and authentic flavors.'}</p>
          <div className="footer-social">
            {s.socialLinks?.facebook && <a href={s.socialLinks.facebook} target="_blank" rel="noreferrer" aria-label="Facebook"><Facebook size={18} /></a>}
            {s.socialLinks?.instagram && <a href={s.socialLinks.instagram} target="_blank" rel="noreferrer" aria-label="Instagram"><Instagram size={18} /></a>}
            {s.socialLinks?.twitter && <a href={s.socialLinks.twitter} target="_blank" rel="noreferrer" aria-label="Twitter"><Twitter size={18} /></a>}
            {s.socialLinks?.youtube && <a href={s.socialLinks.youtube} target="_blank" rel="noreferrer" aria-label="YouTube"><Youtube size={18} /></a>}
          </div>
        </div>

        <div className="footer-links">
          <h4>Quick Links</h4>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/menu">Menu</Link></li>
            <li><Link to="/book-table">Book a Table</Link></li>
            <li><Link to="/gallery">Gallery</Link></li>
            <li><Link to="/reviews">Reviews</Link></li>
            <li><Link to="/location">Location</Link></li>
          </ul>
        </div>

        <div className="footer-contact">
          <h4>Contact</h4>
          <ul>
            {s.address && <li><MapPin size={15} /><span>{s.address}</span></li>}
            {s.phone && <li><Phone size={15} /><a href={`tel:${s.phone}`}>{s.phone}</a></li>}
            {s.email && <li><Mail size={15} /><a href={`mailto:${s.email}`}>{s.email}</a></li>}
          </ul>
        </div>

        <div className="footer-hours">
          <h4>Opening Hours</h4>
          {s.openingHours?.length > 0 ? (
            <ul>
              {s.openingHours.map((h, i) => (
                <li key={i}>
                  <span>{h.day}</span>
                  <span>{h.isClosed ? 'Closed' : `${h.open} – ${h.close}`}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p style={{ fontSize: 'var(--text-sm)' }}>Open daily — check Location page for details.</p>
          )}
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container">
          <p>© {new Date().getFullYear()} {s.restaurantName || 'Restaurant Name'}. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
