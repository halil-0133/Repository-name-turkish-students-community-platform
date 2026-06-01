// Events Module
class Events {
    constructor() {
        this.events = [];
        this.currentFilters = {
            search: '',
            category: 'All',
            sort: 'date'
        };
    }

    // Load events from API
    async loadEvents() {
        try {
            this.showLoading();
            this.updateFilters();

            const queryParams = new URLSearchParams();
            if (this.currentFilters.search) queryParams.append('search', this.currentFilters.search);
            if (this.currentFilters.category !== 'All') queryParams.append('category', this.currentFilters.category);
            if (this.currentFilters.sort) queryParams.append('sort', this.currentFilters.sort);

            try {
                const response = await Utils.apiRequest(`/events?${queryParams.toString()}`);
                this.events = response.events || [];
            } catch (error) {
                console.error('Error fetching events:', error);
                // For testing purposes, create some sample events
                this.events = [
                    {
                        _id: '1',
                        title: 'International Student Networking',
                        description: 'Join us for an exciting networking event where students from all around the world can meet and connect.',
                        category: 'Social',
                        date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
                        maxParticipants: 50,
                        participantCount: 0,
                        location: {
                            name: 'University of Warsaw Library',
                            address: 'Dobra 56/66, 00-312 Warsaw',
                            coordinates: {
                                lat: 52.2419,
                                lng: 21.0258
                            }
                        },
                        creator: {
                            _id: '1',
                            name: 'Michael Brown',
                            university: 'University of Warsaw'
                        },
                        participants: []
                    },
                    {
                        _id: '2',
                        title: 'Tech Innovation Workshop',
                        description: 'Join our weekly workshop focusing on the latest technologies and programming practices.',
                        category: 'Education',
                        date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days from now
                        maxParticipants: 20,
                        participantCount: 5,
                        location: {
                            name: 'SGH Warsaw School of Economics',
                            address: 'al. Niepodleglosci 162, 02-554 Warsaw',
                            coordinates: {
                                lat: 52.2089,
                                lng: 21.0118
                            }
                        },
                        creator: {
                            _id: '2',
                            name: 'Emily Parker',
                            university: 'SGH Warsaw School of Economics'
                        },
                        participants: []
                    }
                ];
            }

            this.renderEvents();
            this.updateEventsCount();
            this.updateMap();

        } catch (error) {
            Utils.showAlert('Error loading events: ' + error.message, 'error');
        } finally {
            this.hideLoading();
        }
    }

    // Show loading state
    showLoading() {
        const loadingSpinner = document.getElementById('loadingSpinner');
        const eventsGrid = document.getElementById('eventsGrid');
        const noEventsMessage = document.getElementById('noEventsMessage');

        if (loadingSpinner) loadingSpinner.classList.remove('d-none');
        if (eventsGrid) eventsGrid.classList.add('d-none');
        if (noEventsMessage) noEventsMessage.classList.add('d-none');
    }

    // Hide loading state
    hideLoading() {
        const loadingSpinner = document.getElementById('loadingSpinner');
        const eventsGrid = document.getElementById('eventsGrid');

        if (loadingSpinner) loadingSpinner.classList.add('d-none');
        if (eventsGrid) eventsGrid.classList.remove('d-none');
    }

    // Update current filters from form
    updateFilters() {
        const searchInput = document.getElementById('searchInput');
        const categoryFilter = document.getElementById('categoryFilter');
        const sortFilter = document.getElementById('sortFilter');

        if (searchInput) this.currentFilters.search = searchInput.value.trim();
        if (categoryFilter) this.currentFilters.category = categoryFilter.value;
        if (sortFilter) this.currentFilters.sort = sortFilter.value;
    }

    // Render events in the grid
    renderEvents() {
        const eventsGrid = document.getElementById('eventsGrid');
        const noEventsMessage = document.getElementById('noEventsMessage');

        if (!eventsGrid) return;

        if (this.events.length === 0) {
            eventsGrid.innerHTML = '';
            if (noEventsMessage) noEventsMessage.classList.remove('d-none');
            return;
        }

        if (noEventsMessage) noEventsMessage.classList.add('d-none');

        eventsGrid.innerHTML = this.events.map(event => this.createEventCard(event)).join('');
        
        // Add event listeners to buttons
        this.addEventListeners();
    }

    // Create event card HTML
    createEventCard(event) {
        const isAuthenticated = Utils.isAuthenticated();
        const currentUser = Utils.getCurrentUser();
        const isCreator = currentUser && event.creator._id === currentUser._id;
        const isParticipant = (event.participants || []).some(p => p.user && p.user._id === currentUser?._id);
        const isFull = event.participantCount >= event.maxParticipants;
        const isPast = new Date(event.date) <= new Date();

        const joinButton = this.getJoinButton(event, isAuthenticated, isCreator, isParticipant, isFull, isPast);

        return `
            <div class="card event-card" data-event-id="${event._id}">
                <div class="card-header">
                    <div class="d-flex justify-between align-center">
                        <span class="event-category ${Utils.getCategoryClass(event.category)}">
                            ${Utils.getCategoryDisplayName(event.category)}
                        </span>
                        <span class="event-date">${Utils.formatDate(event.date)}</span>
                    </div>
                    <h3 class="event-title">${event.title}</h3>
                </div>
                <div class="card-body">
                    <p class="event-description">${Utils.truncateText(event.description, 150)}</p>
                    <div class="event-meta">
                        <span><i>📍</i> ${event.location.name}</span>
                        <span><i>👤</i> ${event.creator.name}</span>
                        <span><i>🎓</i> ${event.creator.university}</span>
                    </div>
                    <div class="event-participants">
                        <span><i>👥</i> ${event.participantCount}/${event.maxParticipants} participants</span>
                    </div>
                </div>
                <div class="card-footer">
                    <div class="d-flex justify-between align-center">
                        <a href="/event/${event._id}" class="btn btn-outline">View Details</a>
                        ${joinButton}
                    </div>
                </div>
            </div>
        `;
    }

    // Get appropriate join button based on event state
    getJoinButton(event, isAuthenticated, isCreator, isParticipant, isFull, isPast) {
        if (!isAuthenticated) {
            return '<a href="/login" class="btn btn-primary">Login to Join</a>';
        }

        if (isCreator) {
            return '<span class="btn btn-secondary" disabled>Your Event</span>';
        }

        if (isPast) {
            return '<span class="btn btn-secondary" disabled>Event Ended</span>';
        }

        if (isFull) {
            return '<span class="btn btn-warning" disabled>Full</span>';
        }

        if (isParticipant) {
            return `<button class="btn btn-danger leave-event-btn" data-event-id="${event._id}">Leave</button>`;
        }

        return `<button class="btn btn-success join-event-btn" data-event-id="${event._id}">Join</button>`;
    }

    // Add event listeners to buttons
    addEventListeners() {
        // Join event buttons
        document.querySelectorAll('.join-event-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.handleJoinEvent(e));
        });

        // Leave event buttons
        document.querySelectorAll('.leave-event-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.handleLeaveEvent(e));
        });
    }

    // Handle joining an event
    async handleJoinEvent(e) {
        const eventId = e.target.dataset.eventId;
        const button = e.target;
        const originalText = button.textContent;

        try {
            Utils.showLoading(button);

            const response = await Utils.apiRequest(`/events/${eventId}/join`, {
                method: 'POST'
            });

            // Update the event in our list
            const eventIndex = this.events.findIndex(e => e._id === eventId);
            if (eventIndex !== -1) {
                this.events[eventIndex] = response.event;
            }

            Utils.showAlert('Successfully joined the event!', 'success');
            
            // Re-render the specific card
            this.updateEventCard(eventId, response.event);

        } catch (error) {
            Utils.showAlert(error.message, 'error');
        } finally {
            Utils.hideLoading(button, originalText);
        }
    }

    // Handle leaving an event
    async handleLeaveEvent(e) {
        const eventId = e.target.dataset.eventId;
        const button = e.target;
        const originalText = button.textContent;

        try {
            Utils.showLoading(button);

            const response = await Utils.apiRequest(`/events/${eventId}/join`, {
                method: 'DELETE'
            });

            // Update the event in our list
            const eventIndex = this.events.findIndex(e => e._id === eventId);
            if (eventIndex !== -1) {
                this.events[eventIndex] = response.event;
            }

            Utils.showAlert('You have left the event', 'info');
            
            // Re-render the specific card
            this.updateEventCard(eventId, response.event);

        } catch (error) {
            Utils.showAlert(error.message, 'error');
        } finally {
            Utils.hideLoading(button, originalText);
        }
    }

    // Update a specific event card
    updateEventCard(eventId, updatedEvent) {
        const eventCard = document.querySelector(`[data-event-id="${eventId}"]`);
        if (eventCard) {
            const newCardHTML = this.createEventCard(updatedEvent);
            eventCard.outerHTML = newCardHTML;
            
            // Re-add event listeners to the new card
            const newCard = document.querySelector(`[data-event-id="${eventId}"]`);
            if (newCard) {
                const joinBtn = newCard.querySelector('.join-event-btn');
                const leaveBtn = newCard.querySelector('.leave-event-btn');
                
                if (joinBtn) {
                    joinBtn.addEventListener('click', (e) => this.handleJoinEvent(e));
                }
                if (leaveBtn) {
                    leaveBtn.addEventListener('click', (e) => this.handleLeaveEvent(e));
                }
            }
        }
    }

    // Update events count
    updateEventsCount() {
        const eventsCount = document.getElementById('eventsCount');
        if (eventsCount) {
            eventsCount.textContent = this.events.length;
        }
    }

    // Update map with events
    updateMap() {
        if (window.mapsInstance && this.events.length > 0) {
            window.mapsInstance.updateEvents(this.events);
        }
    }

    // Create a new event
    async createEvent(eventData) {
        try {
            const response = await Utils.apiRequest('/events', {
                method: 'POST',
                body: JSON.stringify(eventData)
            });

            Utils.showAlert('Event created successfully!', 'success');
            
            // Redirect to event details
            setTimeout(() => {
                Utils.navigateTo(`/event/${response.event._id}`);
            }, 1000);

            return response.event;

        } catch (error) {
            Utils.showAlert('Etkinlik oluşturulurken hata oluştu: ' + error.message, 'error');
            throw error;
        }
    }

    // Get event by ID
    async getEventById(eventId) {
        try {
            const response = await Utils.apiRequest(`/events/${eventId}`);
            return response.event;
        } catch (error) {
            Utils.showAlert('Error loading event: ' + error.message, 'error');
            throw error;
        }
    }

    // Get user's created events
    async getUserCreatedEvents() {
        try {
            const response = await Utils.apiRequest('/events/user/created');
            return response.events;
        } catch (error) {
            Utils.showAlert('Error loading your created events: ' + error.message, 'error');
            throw error;
        }
    }

    // Get user's joined events
    async getUserJoinedEvents() {
        try {
            const response = await Utils.apiRequest('/events/user/joined');
            return response.events;
        } catch (error) {
            Utils.showAlert('Error loading your joined events: ' + error.message, 'error');
            throw error;
        }
    }

    // Search events
    searchEvents(query) {
        this.currentFilters.search = query;
        return this.loadEvents();
    }

    // Filter events by category
    filterByCategory(category) {
        this.currentFilters.category = category;
        return this.loadEvents();
    }

    // Sort events
    sortEvents(sortBy) {
        this.currentFilters.sort = sortBy;
        return this.loadEvents();
    }

    // Get events for a specific location
    async getEventsByLocation(lat, lng, radius = 10) {
        try {
            const response = await Utils.apiRequest(`/events/nearby?lat=${lat}&lng=${lng}&radius=${radius}`);
            return response.events;
        } catch (error) {
            Utils.showAlert('Error loading nearby events: ' + error.message, 'error');
            throw error;
        }
    }
}

window.Events = Events;
