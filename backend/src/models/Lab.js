import mongoose from 'mongoose'

const Vector2Schema = new mongoose.Schema({
  x: Number, y: Number
}, { _id: false })

const BodySnapshotSchema = new mongoose.Schema({
  id: String,
  type: { type: String, enum: ['rectangle','circle','polygon'] },
  x: Number,
  y: Number,
  angle: Number,
  width: Number,
  height: Number,
  radius: Number,
  sides: Number,
  mass: Number,
  friction: Number,
  restitution: Number,
  isStatic: Boolean,
  fillStyle: String,
  label: String,
}, { _id: false })

const ConstraintSnapshotSchema = new mongoose.Schema({
  id: String,
  bodyAId: String,
  bodyBId: String,
  pointA: Vector2Schema,
  pointB: Vector2Schema,
  stiffness: Number,
  damping: Number,
  length: Number,
  type: String,
}, { _id: false })

const LabSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  tags: [String],
  isTemplate: { type: Boolean, default: false },

  world: {
    gravity: Vector2Schema,
    bodies: [BodySnapshotSchema],
    constraints: [ConstraintSnapshotSchema],
  },

  createdBy: { type: String, default: 'anonymous' },
}, {
  timestamps: true
})

export const Lab = mongoose.model('Lab', LabSchema)