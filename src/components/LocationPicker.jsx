import React, { useState, useCallback } from 'react';
import { useJsApiLoader, GoogleMap, Marker, StandaloneSearchBox } from '@react-google-maps/api';
import { Search, Navigation } from 'lucide-react';
import { GOOGLE_MAPS_API_KEY } from '../firebase';
import { toast } from 'react-toastify';

const libraries = ['places'];
const mapContainerStyle = { width: '100%', height: '250px', borderRadius: '12px', marginTop: '8px' };
const defaultCenter = { lat: 12.9716, lng: 77.5946 };

const LocationPicker = ({ onLocationSelect }) => {
  const [location, setLocation] = useState(defaultCenter);
  const [address, setAddress] = useState('');
  const [searchBox, setSearchBox] = useState(null);
  
  const { isLoaded, loadError } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: GOOGLE_MAPS_API_KEY,
    libraries
  });

  const geocodeLocation = (latLng) => {
    if (window.google) {
      const geocoder = new window.google.maps.Geocoder();
      geocoder.geocode({ location: latLng }, (results, status) => {
        if (status === 'OK' && results[0]) {
          setAddress(results[0].formatted_address);
          onLocationSelect({ address: results[0].formatted_address, lat: latLng.lat, lng: latLng.lng });
        } else {
          const fallback = `${latLng.lat.toFixed(4)}° N, ${latLng.lng.toFixed(4)}° E`;
          setAddress(fallback);
          onLocationSelect({ address: fallback, lat: latLng.lat, lng: latLng.lng });
        }
      });
    }
  };

  const onMapClick = useCallback((e) => {
    const lat = e.latLng.lat();
    const lng = e.latLng.lng();
    setLocation({ lat, lng });
    geocodeLocation({ lat, lng });
  }, [onLocationSelect]);

  const onLoadSearchBox = ref => {
    setSearchBox(ref);
  };

  const onPlacesChanged = () => {
    if (searchBox) {
      const places = searchBox.getPlaces();
      if (places.length > 0) {
        const place = places[0];
        const newLocation = {
          lat: place.geometry.location.lat(),
          lng: place.geometry.location.lng()
        };
        setLocation(newLocation);
        const newAddress = place.formatted_address || place.name;
        setAddress(newAddress);
        onLocationSelect({ address: newAddress, lat: newLocation.lat, lng: newLocation.lng });
      }
    }
  };

  const handleCurrentLocation = () => {
    if (navigator.geolocation) {
      toast.info('Fetching your location...', { autoClose: 1500 });
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const newLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setLocation(newLocation);
          geocodeLocation(newLocation);
        },
        (error) => {
          toast.error('Unable to retrieve your location');
        }
      );
    } else {
      toast.error('Geolocation is not supported by your browser');
    }
  };

  if (loadError) return <div style={{ color: 'var(--danger-color)' }}>Error loading maps</div>;
  if (!isLoaded) return <div style={{ padding: '20px', color: 'var(--text-muted)' }}>Loading Location Picker...</div>;

  return (
    <div style={{ marginBottom: '16px' }}>
      <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>Location (Search, Pin, or Use GPS)</label>
      
      <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
        <div style={{ flex: 1 }}>
          <StandaloneSearchBox onLoad={onLoadSearchBox} onPlacesChanged={onPlacesChanged}>
            <div style={{ position: 'relative' }}>
              <Search size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: '#9ca3af', zIndex: 10 }} />
              <input
                type="text"
                placeholder="Search area or landmark..."
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="glass-input"
                style={{ width: '100%', paddingLeft: '40px', paddingRight: '12px', height: '42px', boxSizing: 'border-box' }}
              />
            </div>
          </StandaloneSearchBox>
        </div>
        <button type="button" onClick={handleCurrentLocation} className="glass-button-outline" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '42px', width: '42px', padding: 0 }} title="Use current location">
          <Navigation size={18} color="var(--primary-color)" />
        </button>
      </div>

      <div style={{ position: 'relative' }}>
        <GoogleMap mapContainerStyle={mapContainerStyle} center={location} zoom={14} onClick={onMapClick} options={{ disableDefaultUI: true, zoomControl: true }}>
          <Marker position={location} />
        </GoogleMap>
      </div>
    </div>
  );
};

export default LocationPicker;
