// Maps Module
class Maps {
    constructor() {
        this.map = null;
        this.markers = [];
        this.currentLocation = null;
    }

    // Initialize map
    initMap(containerId, options = {}) {
        const container = document.getElementById(containerId);
        if (!container) return;

        // Default center (Warsaw, Poland)
        const defaultCenter = [52.2297, 21.0122];
        
        // Map options
        const mapOptions = {
            center: options.center || defaultCenter,
            zoom: options.zoom || 10,
            ...options
        };

        // Create map
        this.map = L.map(containerId).setView(mapOptions.center, mapOptions.zoom);

        // Add OpenStreetMap tiles
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 19
        }).addTo(this.map);

        // Add zoom control
        this.map.zoomControl.setPosition('bottomright');

        setTimeout(() => {
            if (this.map) this.map.invalidateSize();
        }, 200);

        return this.map;
    }

    // Get user's current location
    getUserLocation() {
        if (!this.map) {
            Utils.showAlert('Map is still loading. Please try again in a moment.', 'info');
            return;
        }
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;
                    this.currentLocation = [latitude, longitude];
                    this.addUserLocationMarker(latitude, longitude);
                    this.map.setView([latitude, longitude], 13);
                },
                (error) => {
                    console.log('Geolocation error:', error);
                    // Keep default center (Warsaw)
                },
                {
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 300000
                }
            );
        }
    }

    // Add user location marker
    addUserLocationMarker(lat, lng) {
        if (!this.map) return;
        const userIcon = L.divIcon({
            className: 'user-location-marker',
            html: '<div style="background-color: #3b82f6; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>',
            iconSize: [20, 20],
            iconAnchor: [10, 10]
        });

        const marker = L.marker([lat, lng], { icon: userIcon })
            .addTo(this.map)
            .bindPopup('Your Location')
            .openPopup();

        return marker;
    }

    // Update events on map
    updateEvents(events) {
        if (!this.map) return;

        this.clearMarkers();

        (events || []).forEach(event => {
            this.addEventMarker(event);
        });

        if (this.markers.length > 0) {
            const group = new L.featureGroup(this.markers);
            this.map.fitBounds(group.getBounds().pad(0.1));
        }

        setTimeout(() => this.map.invalidateSize(), 150);
    }

    refreshSize() {
        if (this.map) {
            this.map.invalidateSize();
        }
    }

    // Add event marker to map
    addEventMarker(event) {
        if (!event.location || !event.location.coordinates) return;

        const { lat, lng } = event.location.coordinates;
        
        // Create custom icon based on category
        const icon = this.createEventIcon(event.category);
        
        // Create marker
        const marker = L.marker([lat, lng], { icon })
            .addTo(this.map)
            .bindPopup(this.createEventPopup(event));

        this.markers.push(marker);
        return marker;
    }

    // Create event icon based on category
    createEventIcon(category) {
        const iconColors = {
            'Social': '#f59e0b',
            'Education': '#3b82f6',
            'Sports': '#10b981',
            'Other': '#8b5cf6'
        };

        const color = iconColors[category] || '#8b5cf6';

        return L.divIcon({
            className: 'event-marker',
            html: `<div style="background-color: ${color}; width: 16px; height: 16px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>`,
            iconSize: [16, 16],
            iconAnchor: [8, 8]
        });
    }

    // Create event popup content
    createEventPopup(event) {
        const isAuthenticated = Utils.isAuthenticated();
        const currentUser = Utils.getCurrentUser();
        const isCreator = currentUser && event.creator._id === currentUser._id;
        const participants = event.participants || [];
        const isParticipant = participants.some(p => p.user && p.user._id === currentUser?._id);
        const isFull = event.participantCount >= event.maxParticipants;
        const isPast = new Date(event.date) <= new Date();

        let actionButton = '';
        
        if (!isAuthenticated) {
            actionButton = '<a href="/login" class="btn btn-primary btn-sm">Login to Join</a>';
        } else if (isCreator) {
            actionButton = '<span class="btn btn-secondary btn-sm" disabled>Your Event</span>';
        } else if (isPast) {
            actionButton = '<span class="btn btn-secondary btn-sm" disabled>Event Ended</span>';
        } else if (isFull) {
            actionButton = '<span class="btn btn-warning btn-sm" disabled>Full</span>';
        } else if (isParticipant) {
            actionButton = `<button class="btn btn-danger btn-sm leave-event-btn" data-event-id="${event._id}">Leave</button>`;
        } else {
            actionButton = `<button class="btn btn-success btn-sm join-event-btn" data-event-id="${event._id}">Join</button>`;
        }

        return `
            <div class="event-popup" style="color: #000; font-size: 14px;">
                <h4 style="color: #1e3a5f; font-size: 1.2rem; font-weight: 700; margin: 0 0 10px 0;">${event.title}</h4>
                <p style="color: #000; font-size: 14px; margin: 8px 0; line-height: 1.5;"><strong style="color: #1e3a5f; font-weight: 600;">Category:</strong> ${Utils.getCategoryDisplayName(event.category)}</p>
                <p style="color: #000; font-size: 14px; margin: 8px 0; line-height: 1.5;"><strong style="color: #1e3a5f; font-weight: 600;">Date:</strong> ${Utils.formatDate(event.date)}</p>
                <p style="color: #000; font-size: 14px; margin: 8px 0; line-height: 1.5;"><strong style="color: #1e3a5f; font-weight: 600;">Location:</strong> ${event.location.name}</p>
                <p style="color: #000; font-size: 14px; margin: 8px 0; line-height: 1.5;"><strong style="color: #1e3a5f; font-weight: 600;">Participants:</strong> ${event.participantCount}/${event.maxParticipants}</p>
                <p style="color: #000; font-size: 14px; margin: 8px 0; line-height: 1.5;">${Utils.truncateText(event.description, 100)}</p>
                <div class="popup-actions">
                    <a href="/event/${event._id}" class="btn btn-outline btn-sm">View Details</a>
                    ${actionButton}
                </div>
            </div>
        `;
    }

    // Clear all markers
    clearMarkers() {
        this.markers.forEach(marker => {
            this.map.removeLayer(marker);
        });
        this.markers = [];
    }

    // Add click handler for map (used in create event form)
    addMapClickHandler(callback) {
        if (!this.map) return;

        this.map.on('click', (e) => {
            const { lat, lng } = e.latlng;
            callback(lat, lng);
        });
    }

    // Set map center
    setCenter(lat, lng, zoom = 13) {
        if (this.map) {
            this.map.setView([lat, lng], zoom);
        }
    }

    // Add marker at specific location
    addMarker(lat, lng, popup = null) {
        if (!this.map) return;

        const marker = L.marker([lat, lng]).addTo(this.map);
        
        if (popup) {
            marker.bindPopup(popup);
        }

        return marker;
    }

    // Remove specific marker
    removeMarker(marker) {
        if (marker && this.map) {
            this.map.removeLayer(marker);
        }
    }

    // Get map bounds
    getBounds() {
        if (this.map) {
            return this.map.getBounds();
        }
        return null;
    }

    // Search for location using Nominatim (OpenStreetMap geocoding)
    async searchLocation(query) {
        try {
            const response = await fetch(
                `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5&countrycodes=pl`
            );
            const data = await response.json();
            return data;
        } catch (error) {
            console.error('Location search error:', error);
            return [];
        }
    }

    // Reverse geocoding (get address from coordinates)
    async getAddressFromCoords(lat, lng) {
        try {
            const response = await fetch(
                `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`
            );
            const data = await response.json();
            return data;
        } catch (error) {
            console.error('Reverse geocoding error:', error);
            return null;
        }
    }

    // Calculate distance between two points
    calculateDistance(lat1, lng1, lat2, lng2) {
        const R = 6371; // Earth's radius in kilometers
        const dLat = this.deg2rad(lat2 - lat1);
        const dLng = this.deg2rad(lng2 - lng1);
        const a = 
            Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) * 
            Math.sin(dLng/2) * Math.sin(dLng/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        const distance = R * c; // Distance in kilometers
        return distance;
    }

    // Convert degrees to radians
    deg2rad(deg) {
        return deg * (Math.PI/180);
    }

    // Get events within radius of a point
    getEventsInRadius(events, centerLat, centerLng, radiusKm) {
        return events.filter(event => {
            if (!event.location || !event.location.coordinates) return false;
            
            const distance = this.calculateDistance(
                centerLat, 
                centerLng, 
                event.location.coordinates.lat, 
                event.location.coordinates.lng
            );
            
            return distance <= radiusKm;
        });
    }

    // Add custom controls to map
    addCustomControls() {
        if (!this.map) return;

        // Add fullscreen control
        const fullscreenControl = L.Control.extend({
            options: {
                position: 'topleft'
            },
            onAdd: function() {
                const container = L.DomUtil.create('div', 'leaflet-bar leaflet-control');
                container.innerHTML = '<a href="#" title="Tam Ekran" style="padding: 8px;">⛶</a>';
                
                container.onclick = function() {
                    const mapContainer = this.map.getContainer();
                    if (mapContainer.requestFullscreen) {
                        mapContainer.requestFullscreen();
                    }
                }.bind(this);
                
                return container;
            }
        });

        this.map.addControl(new fullscreenControl());
    }

    // Export map as image
    exportMap() {
        if (!this.map) return;

        // This would require additional libraries like html2canvas
        // For now, just show a message
        Utils.showAlert('Map export feature coming soon', 'info');
    }

    // Destroy map
    destroy() {
        if (this.map) {
            this.map.remove();
            this.map = null;
            this.markers = [];
        }
    }
}

window.Maps = Maps;
