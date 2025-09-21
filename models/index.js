import mongoose from 'mongoose';

// Submission Schema - for both stories and photos
const submissionSchema = new mongoose.Schema({
  type: {
    type: String,
    required: true,
    enum: ['story', 'photography']
  },
  title: {
    type: String,
    required: function() {
      return this.type === 'photography';
    },
    trim: true
  },
  ownerName: {
    type: String,
    required: true,
    trim: true
  },
  age: {
    type: Number,
    required: true,
    min: 1,
    max: 120
  },
  content: {
    type: String,
    required: function() {
      return this.type === 'story';
    }
  },
  imageUrl: {
    type: String,
    required: function() {
      return this.type === 'photography';
    }
    // Google Drive hosted image links will be stored here
    // Example: https://drive.google.com/uc?id=FILE_ID
  },
  voteCount: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Vote Schema - to track votes by category (one story vote + one photo vote per voter)
const voteSchema = new mongoose.Schema({
  voterIp: {
    type: String,
    required: true,
    // This field now stores either IP address or unique voter ID (IP + browser fingerprint hash)
  },
  storyVote: {
    submissionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Submission',
      required: false
    },
    votedAt: {
      type: Date,
      required: false
    }
  },
  photographyVote: {
    submissionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Submission',
      required: false
    },
    votedAt: {
      type: Date,
      required: false
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Create unique index on voterIp to ensure one vote record per voter (IP or unique ID)
voteSchema.index({ voterIp: 1 }, { unique: true });

// Competition Schema - to manage different competitions
const competitionSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  type: {
    type: String,
    required: true,
    enum: ['story', 'photography']
  },
  description: {
    type: String,
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  startDate: {
    type: Date,
    default: Date.now
  },
  endDate: {
    type: Date,
    required: false
  }
});

// Create models
const Submission = mongoose.models.Submission || mongoose.model('Submission', submissionSchema);
const Vote = mongoose.models.Vote || mongoose.model('Vote', voteSchema);
const Competition = mongoose.models.Competition || mongoose.model('Competition', competitionSchema);

export { Submission, Vote, Competition };