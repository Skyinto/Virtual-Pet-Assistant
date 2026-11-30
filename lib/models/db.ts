import mongoose, { Schema, Document } from "mongoose";


export interface VPet extends Document {
    ownerId?: string;
    hunger?: number;
    health?: number;
    happiness?: number;
    sleep?: boolean;
    lastActive?:Date;
}

const VPetSchema: Schema = new Schema({
    ownerId: { type: String, required: true },
    hunger: { type: Number, required: false },
    health: { type: Number, required: false },
    happiness: { type: Number, required: false },
    sleep: { type: Boolean, required: false },
    lastActive:{type:Date, expires: 60*60*24, default: Date.now}
}, { collection: 'vpet' });

if (mongoose.models.VPet) {
    delete mongoose.models.VPet;
}

const Pet = mongoose.models.VPet || mongoose.model<VPet>('VPet', VPetSchema);

export default Pet;