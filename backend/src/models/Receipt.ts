import { Schema, model } from 'mongoose'

const receiptSchema = new Schema(
    {
        // Reference to whoever the payment belongs to
        payerType: {
            type: String,
            enum: ['student', 'teacher', 'driver', 'staff'],
            required: true
        },
        payerId: { type: Schema.Types.ObjectId, required: true }, // can link to Student, Teacher, Driver, etc.

        // Linked fee if applicable
        feeId: { type: Schema.Types.ObjectId, ref: 'Fee' },

        // Payment details
        receiptNumber: { type: String, required: true, unique: true },
        amount: { type: Number, required: true },
        paymentMethod: {
            type: String,
            enum: ['cash', 'card', 'upi', 'bank'],
            default: 'cash'
        },
        paymentPurpose: { type: String, required: true }, // e.g., "Monthly Fee", "Salary", "Transport"

        paidAt: { type: Date, default: Date.now },
        issuedBy: { type: Schema.Types.ObjectId, ref: 'User' }, // admin/accountant issuing the receipt
    },
    { timestamps: true }
)

export const Receipt = model('Receipt', receiptSchema)
