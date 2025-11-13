import { Schema, model } from 'mongoose'

const feeSchema = new Schema(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
    amount: { type: Number, required: true },
    month: {
      type: String,
      required: true,
      enum: [
        'January',
        'February',
        'March',
        'April',
        'May',
        'June',
        'July',
        'August',
        'September',
        'October',
        'November',
        'December',
      ],
    },
    status: { type: String, enum: ['paid', 'pending'], default: 'pending' },
    receiptNumber: { type: String },
    paidAt: { type: Date },
  },
  { timestamps: true }
)

export const Fee = model('Fee', feeSchema)
