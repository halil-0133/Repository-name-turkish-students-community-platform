const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Event title is required'],
        trim: true,
        maxlength: [100, 'Title cannot be more than 100 characters']
    },
    description: {
        type: String,
        required: [true, 'Event description is required'],
        trim: true,
        minlength: [10, 'Description must be at least 10 characters'],
        maxlength: [1000, 'Description cannot be more than 1000 characters']
    },
    category: {
        type: String,
        required: [true, 'Event category is required'],
        enum: ['Social', 'Education', 'Sports', 'Other'],
        default: 'Other'
    },
    date: {
        type: Date,
        required: [true, 'Event date is required'],
        validate: {
            validator: function(value) {
                return value > new Date();
            },
            message: 'Event date must be in the future'
        }
    },
    location: {
        name: {
            type: String,
            required: [true, 'Location name is required'],
            trim: true
        },
        coordinates: {
            lat: {
                type: Number,
                required: [true, 'Latitude is required']
            },
            lng: {
                type: Number,
                required: [true, 'Longitude is required']
            }
        },
        address: {
            type: String,
            required: [true, 'Address is required'],
            trim: true
        }
    },
    creator: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    participants: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        joinedAt: {
            type: Date,
            default: Date.now
        }
    }],
    maxParticipants: {
        type: Number,
        min: [1, 'Maximum participants must be at least 1'],
        default: 50
    },
    isActive: {
        type: Boolean,
        default: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Virtual for participant count
eventSchema.virtual('participantCount').get(function() {
    return this.participants.length;
});

// Virtual for checking if event is full
eventSchema.virtual('isFull').get(function() {
    return this.participants.length >= this.maxParticipants;
});

// Method to check if user is already a participant
eventSchema.methods.isParticipant = function(userId) {
    return this.participants.some(participant => 
        participant.user.toString() === userId.toString()
    );
};

// Method to add participant
eventSchema.methods.addParticipant = function(userId) {
    if (this.isParticipant(userId)) {
        throw new Error('User is already a participant');
    }
    if (this.isFull) {
        throw new Error('Event is full');
    }
    this.participants.push({ user: userId });
    return this.save();
};

// Method to remove participant
eventSchema.methods.removeParticipant = function(userId) {
    this.participants = this.participants.filter(participant => 
        participant.user.toString() !== userId.toString()
    );
    return this.save();
};

// Ensure virtuals are included in JSON output
eventSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Event', eventSchema);
