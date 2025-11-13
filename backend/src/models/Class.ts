import { Schema, model, Types } from 'mongoose'

const classSchema = new Schema({
    className: { type: String, required: true }, // e.g., "10th", "9th"
    section: { type: String, required: true },   // e.g., "A", "B"
    classTeacher: { type: Types.ObjectId, ref: 'User' }, // reference to teacher
    schedule: {
        monday: [{ subject: String, time: String }],
        tuesday: [{ subject: String, time: String }],
        wednesday: [{ subject: String, time: String }],
        thursday: [{ subject: String, time: String }],
        friday: [{ subject: String, time: String }],
        saturday: [{ subject: String, time: String }],
    },
}, { timestamps: true })

export const ClassModel = model('Class', classSchema)
