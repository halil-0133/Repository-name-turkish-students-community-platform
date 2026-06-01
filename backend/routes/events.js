const express = require('express');
const { body, validationResult } = require('express-validator');
const Event = require('../models/Event');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Get all events (public)
router.get('/', async (req, res) => {
    try {
        const { category, search, sort = 'date' } = req.query;
        
        let query = { isActive: true, date: { $gt: new Date() } };
        
        // Filter by category
        if (category && category !== 'All') {
            query.category = category;
        }
        
        // Search by title
        if (search) {
            query.title = { $regex: search, $options: 'i' };
        }
        
        let events = await Event.find(query)
            .populate('creator', 'name university city')
            .populate('participants.user', 'name')
            .sort(sort === 'date' ? { date: 1 } : { createdAt: -1 });
        
        res.json({ events });
    } catch (error) {
        console.error('Get events error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get single event (public)
router.get('/:id', async (req, res) => {
    try {
        const event = await Event.findById(req.params.id)
            .populate('creator', 'name university city')
            .populate('participants.user', 'name university city');
        
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }
        
        res.json({ event });
    } catch (error) {
        console.error('Get event error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Create event (protected)
router.post('/', auth, [
    body('title').trim().isLength({ min: 3, max: 100 }).withMessage('Title must be between 3 and 100 characters'),
    body('description').trim().isLength({ min: 10, max: 1000 }).withMessage('Description must be between 10 and 1000 characters'),
    body('category').isIn(['Social', 'Education', 'Sports', 'Other']).withMessage('Invalid category'),
    body('date').isISO8601().withMessage('Invalid date format'),
    body('location.name').trim().notEmpty().withMessage('Location name is required'),
    body('location.address').trim().notEmpty().withMessage('Address is required'),
    body('location.coordinates.lat').isFloat({ min: -90, max: 90 }).withMessage('Invalid latitude'),
    body('location.coordinates.lng').isFloat({ min: -180, max: 180 }).withMessage('Invalid longitude'),
    body('maxParticipants').optional().isInt({ min: 1, max: 1000 }).withMessage('Max participants must be between 1 and 1000')
], async (req, res) => {
    try {
        // Check for validation errors
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ 
                message: 'Validation failed', 
                errors: errors.array() 
            });
        }

        const {
            title,
            description,
            category,
            date,
            location,
            maxParticipants = 50
        } = req.body;

        // Check if date is in the future
        if (new Date(date) <= new Date()) {
            return res.status(400).json({ message: 'Event date must be in the future' });
        }

        const event = new Event({
            title,
            description,
            category,
            date,
            location,
            maxParticipants,
            creator: req.user._id
        });

        await event.save();

        // Add event to user's created events
        await User.findByIdAndUpdate(req.user._id, {
            $push: { createdEvents: event._id }
        });

        // Populate creator info
        await event.populate('creator', 'name university city');

        res.status(201).json({
            message: 'Event created successfully',
            event
        });

    } catch (error) {
        console.error('Create event error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Join event (protected)
router.post('/:id/join', auth, async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);
        
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        if (!event.isActive) {
            return res.status(400).json({ message: 'Event is not active' });
        }

        if (event.date <= new Date()) {
            return res.status(400).json({ message: 'Event has already passed' });
        }

        // Check if user is the creator
        if (event.creator.toString() === req.user._id.toString()) {
            return res.status(400).json({ message: 'You cannot join your own event' });
        }

        // Check if user is already a participant
        if (event.isParticipant(req.user._id)) {
            return res.status(400).json({ message: 'You are already a participant' });
        }

        // Check if event is full
        if (event.isFull) {
            return res.status(400).json({ message: 'Event is full' });
        }

        await event.addParticipant(req.user._id);

        // Add event to user's joined events
        await User.findByIdAndUpdate(req.user._id, {
            $push: { joinedEvents: event._id }
        });

        // Populate event data
        await event.populate('creator', 'name university city');
        await event.populate('participants.user', 'name university city');

        res.json({
            message: 'Successfully joined the event',
            event
        });

    } catch (error) {
        console.error('Join event error:', error);
        if (error.message.includes('already a participant') || error.message.includes('Event is full')) {
            return res.status(400).json({ message: error.message });
        }
        res.status(500).json({ message: 'Server error' });
    }
});

// Leave event (protected)
router.delete('/:id/join', auth, async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);
        
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        // Check if user is a participant
        if (!event.isParticipant(req.user._id)) {
            return res.status(400).json({ message: 'You are not a participant of this event' });
        }

        await event.removeParticipant(req.user._id);

        // Remove event from user's joined events
        await User.findByIdAndUpdate(req.user._id, {
            $pull: { joinedEvents: event._id }
        });

        // Populate event data
        await event.populate('creator', 'name university city');
        await event.populate('participants.user', 'name university city');

        res.json({
            message: 'Successfully left the event',
            event
        });

    } catch (error) {
        console.error('Leave event error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get user's events (protected)
router.get('/user/created', auth, async (req, res) => {
    try {
        const events = await Event.find({ creator: req.user._id })
            .populate('creator', 'name university city')
            .populate('participants.user', 'name')
            .sort({ date: 1 });
        
        res.json({ events });
    } catch (error) {
        console.error('Get user events error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get user's joined events (protected)
router.get('/user/joined', auth, async (req, res) => {
    try {
        const events = await Event.find({
            'participants.user': req.user._id
        })
        .populate('creator', 'name university city')
        .populate('participants.user', 'name')
        .sort({ date: 1 });
        
        res.json({ events });
    } catch (error) {
        console.error('Get joined events error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
